import type { BlastNode, BlastRadius, SourceFile } from "./types";
import { basename, dirname, isGenerated, isSource, isTest, joinPath, langOf } from "./paths";

export interface GraphNode {
  path: string;
  /** Files this file imports. */
  out: number[];
  /** Files that import this file. */
  in: number[];
  /** The part of `out` that runs at load time: no type-only, lazy or function-level imports. */
  eager: number[];
  rank: number;
  lines: number;
}
export interface RepoGraph {
  nodes: GraphNode[];
  index: Map<string, number>;
  edges: number;
}

const JS_EXT = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".d.ts", ".vue", ".svelte", "/index.ts", "/index.tsx", "/index.js", "/index.jsx", "/index.mjs"];

const matchAll = (src: string, re: RegExp) => [...src.matchAll(re)].map((m) => m[1] ?? m[2]).filter(Boolean);

const JS_IMPORT = /(?:^|[;}])[ \t]*(import|export)\s*(type\s+)?(?:[\w*{}\s,$]+?from\s*)?["']([^"'\n]+)["']|\b(require|import)\(\s*["']([^"'\n]+)["']/gm;

/**
 * Import specifiers by regex; a full parse of every file is too slow for a request.
 * `eager` is false for imports that do not run at load time (type-only, lazy, or
 * inside a function), because those cannot form a load-time cycle.
 */
export function importsOf(path: string, src: string): { spec: string; eager: boolean }[] {
  const lang = langOf(path);
  if (lang === "js")
    return [...src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "").matchAll(JS_IMPORT)].map((m) => ({ spec: m[3] ?? m[5], eager: !m[2] && !(m[4] === "import") }));
  const specs = specifiers(path, src);
  if (lang !== "py") return specs.map((spec) => ({ spec, eager: true }));
  // Indented means inside a function or an `if TYPE_CHECKING:` block.
  const atLoad = new Set(specifiers(path, src.replace(/^[ \t]+(from|import)\s.*$/gm, "")));
  return specs.map((spec) => ({ spec, eager: atLoad.has(spec) }));
}

function specifiers(path: string, src: string): string[] {
  switch (langOf(path)) {
    case "py": {
      const out: string[] = [];
      for (const m of src.matchAll(/^\s*from\s+([.\w]+)\s+import\s+(\([^)]*\)|[^\n#]+)/gm)) {
        out.push(m[1]);
        // `from pkg import module` may name a file rather than an attribute.
        for (const name of m[2].replace(/[()\n]/g, " ").split(",")) {
          const id = name.trim().split(/\s+/)[0];
          if (/^\w+$/.test(id)) out.push(m[1].endsWith(".") ? m[1] + id : `${m[1]}.${id}`);
        }
      }
      for (const m of src.matchAll(/^\s*import\s+([\w.]+(?:\s*,\s*[\w.]+)*)/gm)) out.push(...m[1].split(",").map((s) => s.trim()));
      return out;
    }
    case "go": {
      const block = [...src.matchAll(/^import\s*\(([\s\S]*?)\)/gm)].map((m) => m[1]).join("\n");
      return [...matchAll(block, /"([^"]+)"/g), ...matchAll(src, /^import\s+(?:\w+\s+)?"([^"]+)"/gm)];
    }
    case "java":
      return matchAll(src, /^\s*import\s+(?:static\s+)?([\w.]+)/gm);
    case "c":
      return matchAll(src, /^\s*#\s*include\s*"([^"]+)"/gm);
    case "rust":
      return [...matchAll(src, /^\s*(?:pub\s+)?mod\s+(\w+)\s*;/gm).map((m) => `mod:${m}`), ...matchAll(src, /\buse\s+crate::([\w:]+)/g).map((m) => `crate:${m}`)];
    case "ruby":
      return matchAll(src, /^\s*require_relative\s+["']([^"']+)["']/gm);
    case "php":
      return matchAll(src, /^\s*use\s+([\w\\]+)/gm);
    default:
      return [];
  }
}

const parseJson = (text: string | undefined): any => {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    try {
      // tsconfig.json allows comments and trailing commas.
      return JSON.parse(text.replace(/("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "$1").replace(/,(\s*[}\]])/g, "$1"));
    } catch {
      return null;
    }
  }
};

function makeResolver(files: Map<string, string>) {
  const has = (p: string | null): p is string => p !== null && files.has(p);
  interface Alias {
    prefix: string;
    exact: boolean;
    targets: string[];
  }
  /** By the folder of the tsconfig: in a monorepo "@/*" means something else in every package. */
  const aliases = new Map<string, Alias[]>();
  const packages = new Map<string, string>();
  let goModules: { module: string; dir: string }[] = [];
  const goDirs = new Map<string, string[]>();
  const bySuffix = new Map<string, string[]>();

  for (const [path, content] of files) {
    const base = basename(path);
    const dir = dirname(path);
    if (/^(tsconfig|jsconfig)(\.\w+)?\.json$/.test(base)) {
      const opts = parseJson(content)?.compilerOptions;
      const baseDir = joinPath(dir, opts?.baseUrl ?? ".") ?? dir;
      const own = Object.entries(opts?.paths ?? {})
        .filter(([, targets]) => Array.isArray(targets))
        .map(([key, targets]) => ({ prefix: key.replace(/\*$/, ""), exact: !key.endsWith("*"), targets: (targets as string[]).map((t) => joinPath(baseDir, String(t).replace(/\*$/, "")) ?? "") }));
      if (own.length) aliases.set(dir, [...(aliases.get(dir) ?? []), ...own].sort((a, b) => b.prefix.length - a.prefix.length));
    } else if (base === "package.json" && dir) {
      const name = parseJson(content)?.name;
      if (typeof name === "string") packages.set(name, dir);
    } else if (base === "go.mod") {
      const m = /^module\s+(\S+)/m.exec(content);
      if (m) goModules.push({ module: m[1], dir });
    } else if (path.endsWith(".go") && !isTest(path)) goDirs.set(dir, [...(goDirs.get(dir) ?? []), path]);
    if (/\.(py|java|kt|php)$/.test(path)) {
      const key = base;
      bySuffix.set(key, [...(bySuffix.get(key) ?? []), path]);
    }
  }
  goModules = goModules.sort((a, b) => b.module.length - a.module.length);

  const js = (p: string | null): string | null => {
    if (p === null) return null;
    for (const e of JS_EXT) if (has(p + e) && isSource(p + e)) return p + e;
    // TypeScript ESM writes "./x.js" for x.ts.
    const swapped = p.replace(/\.([mc]?)jsx?$/, ".$1ts");
    if (swapped !== p) for (const c of [swapped, `${swapped}x`]) if (has(c)) return c;
    return null;
  };
  const suffix = (rel: string, from: string): string | null => {
    const hits = (bySuffix.get(basename(rel)) ?? []).filter((p) => p === rel || p.endsWith(`/${rel}`));
    if (hits.length <= 1) return hits[0] ?? null;
    // Several roots match: take the one closest to the importing file.
    const shared = (p: string) => p.split("/").findIndex((s, i) => s !== from.split("/")[i]);
    return hits.sort((a, b) => shared(b) - shared(a) || a.length - b.length)[0];
  };

  const cache = new Map<string, string[]>();
  return (from: string, spec: string): string[] => {
    const key = `${dirname(from)}\0${langOf(from)}\0${spec}`;
    // Rust `mod` lines depend on the file name, not only its folder.
    let hit = langOf(from) === "rust" ? undefined : cache.get(key);
    if (!hit) cache.set(key, (hit = locate(from, spec)));
    return hit;
  };

  function locate(from: string, spec: string): string[] {
    const dir = dirname(from);
    const one = (p: string | null) => (p ? [p] : []);
    switch (langOf(from)) {
      case "js": {
        const clean = spec.replace(/[?#].*$/, "");
        if (clean.startsWith(".")) return one(js(joinPath(dir, clean)));
        // The nearest tsconfig above the file decides, then the ones further up.
        for (let at = dir, more = true; more; at = dirname(at)) {
          more = at !== "";
          for (const a of aliases.get(at) ?? [])
            if (a.exact ? clean === a.prefix : clean.startsWith(a.prefix) && a.prefix !== "")
              for (const t of a.targets) {
                const hit = js(joinPath(t, clean.slice(a.prefix.length)));
                if (hit) return [hit];
              }
        }
        const pkg = clean.startsWith("@") ? clean.split("/").slice(0, 2).join("/") : clean.split("/")[0];
        const root = packages.get(pkg);
        if (root !== undefined) {
          const rest = clean.slice(pkg.length + 1);
          return one(rest ? js(joinPath(root, rest)) ?? js(joinPath(root, `src/${rest}`)) : js(`${root}/src/index`) ?? js(`${root}/index`) ?? js(`${root}/src/main`));
        }
        return [];
      }
      case "py": {
        const dots = /^\.+/.exec(spec)?.[0].length ?? 0;
        const rest = spec.slice(dots).replace(/\./g, "/");
        if (dots) {
          let base: string | null = dir;
          for (let i = 1; i < dots; i++) base = base ? dirname(base) : null;
          if (base === null) return [];
          const p = rest ? joinPath(base, rest) : base;
          return one([`${p}.py`, `${p}/__init__.py`].find((c) => has(c)) ?? null);
        }
        return one(suffix(`${rest}.py`, from) ?? suffixDir(rest));
      }
      case "go": {
        const mod = goModules.find((m) => spec === m.module || spec.startsWith(`${m.module}/`));
        return mod ? goDirs.get(joinPath(mod.dir, spec.slice(mod.module.length)) ?? "") ?? [] : [];
      }
      case "java": {
        const p = spec.replace(/\./g, "/");
        return one(suffix(`${p}.java`, from) ?? suffix(`${p}.kt`, from));
      }
      case "php":
        return one(suffix(`${spec.split("\\").slice(1).join("/")}.php`, from));
      case "c":
        return one([joinPath(dir, spec), spec, `include/${spec}`, `src/${spec}`].find((c) => has(c)) ?? null);
      case "ruby":
        return one([joinPath(dir, `${spec}.rb`), joinPath(dir, spec)].find((c) => has(c)) ?? null);
      case "rust": {
        const root = /^(.*?src)\//.exec(from)?.[1] ?? "src";
        const [kind, value] = spec.split(/:(.*)/s);
        if (kind === "mod") {
          const own = /(^|\/)(mod|lib|main)\.rs$/.test(from) ? dir : from.replace(/\.rs$/, "");
          return one([`${own}/${value}.rs`, `${own}/${value}/mod.rs`].find((c) => has(c)) ?? null);
        }
        const parts = value.split("::").filter(Boolean);
        for (let n = parts.length; n > 0; n--) {
          const p = `${root}/${parts.slice(0, n).join("/")}`;
          const hit = [`${p}.rs`, `${p}/mod.rs`].find((c) => has(c));
          if (hit) return [hit];
        }
        return [];
      }
      default:
        return [];
    }
  }
  function suffixDir(rel: string): string | null {
    return (bySuffix.get("__init__.py") ?? []).find((p) => p === `${rel}/__init__.py` || p.endsWith(`/${rel}/__init__.py`)) ?? null;
  }
}

export function buildGraph(files: SourceFile[]): RepoGraph {
  const contents = new Map(files.map((f) => [f.path, f.content]));
  const resolve = makeResolver(contents);
  const nodes: GraphNode[] = [];
  const index = new Map<string, number>();
  for (const f of files)
    if (isSource(f.path) && !isGenerated(f.path)) {
      index.set(f.path, nodes.length);
      nodes.push({ path: f.path, out: [], in: [], eager: [], rank: 0, lines: f.content.split("\n").length });
    }
  let edges = 0;
  nodes.forEach((node, i) => {
    const seen = new Set<number>([i]);
    // Eager first, so a file imported both ways counts as eager.
    const found = importsOf(node.path, contents.get(node.path)!).sort((a, b) => Number(b.eager) - Number(a.eager));
    for (const { spec, eager } of found)
      for (const target of resolve(node.path, spec)) {
        const j = index.get(target);
        if (j === undefined || seen.has(j)) continue;
        seen.add(j);
        node.out.push(j);
        nodes[j].in.push(i);
        if (eager) node.eager.push(j);
        edges++;
      }
  });
  pageRank(nodes);
  return { nodes, index, edges };
}

/** PageRank over "imports": a file is important when important files depend on it. */
function pageRank(nodes: GraphNode[], damping = 0.85, rounds = 30): void {
  const n = nodes.length;
  if (!n) return;
  let rank = new Float64Array(n).fill(1 / n);
  for (let r = 0; r < rounds; r++) {
    const next = new Float64Array(n);
    let dangling = 0;
    nodes.forEach((node, i) => {
      if (!node.out.length) dangling += rank[i];
      for (const j of node.out) next[j] += rank[i] / node.out.length;
    });
    for (let i = 0; i < n; i++) next[i] = (1 - damping) / n + damping * (next[i] + dangling / n);
    rank = next;
  }
  const max = Math.max(...rank);
  nodes.forEach((node, i) => (node.rank = rank[i] / max));
}

/** Everything that could notice a change: files that import the changed ones, directly or through others. */
export function blastRadius(graph: RepoGraph, changed: string[], maxDepth = 3, limit = 120): BlastRadius {
  const depth = new Map<number, { d: number; via?: number }>();
  let frontier: number[] = [];
  for (const p of changed) {
    const i = graph.index.get(p);
    if (i !== undefined) {
      depth.set(i, { d: 0 });
      frontier.push(i);
    }
  }
  for (let d = 1; d <= maxDepth && frontier.length; d++) {
    const next: number[] = [];
    for (const i of frontier)
      for (const j of graph.nodes[i].in)
        if (!depth.has(j)) {
          depth.set(j, { d, via: i });
          next.push(j);
        }
    frontier = next;
  }
  const nodes: BlastNode[] = [...depth]
    .sort((a, b) => a[1].d - b[1].d || graph.nodes[b[0]].rank - graph.nodes[a[0]].rank)
    .map(([i, v]) => ({ path: graph.nodes[i].path, depth: v.d, via: v.via === undefined ? undefined : graph.nodes[v.via].path }));
  return { indexedFiles: graph.nodes.length, nodes: nodes.slice(0, limit), total: nodes.filter((x) => x.depth > 0).length };
}

/** Import cycles: strongly connected components with more than one file (Tarjan, iterative). */
export function findCycles(graph: RepoGraph): string[][] {
  const n = graph.nodes.length;
  const order = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const onStack = new Uint8Array(n);
  const stack: number[] = [];
  const out: string[][] = [];
  let counter = 0;
  for (let root = 0; root < n; root++) {
    if (order[root] !== -1) continue;
    const work: [number, number][] = [[root, 0]];
    while (work.length) {
      const frame = work[work.length - 1];
      const [v, edge] = frame;
      if (edge === 0) {
        order[v] = low[v] = counter++;
        stack.push(v);
        onStack[v] = 1;
      }
      const next = graph.nodes[v].eager[edge];
      if (next !== undefined) {
        frame[1]++;
        if (order[next] === -1) work.push([next, 0]);
        else if (onStack[next]) low[v] = Math.min(low[v], order[next]);
        continue;
      }
      work.pop();
      if (work.length) {
        const parent = work[work.length - 1][0];
        low[parent] = Math.min(low[parent], low[v]);
      }
      if (low[v] === order[v]) {
        const group: string[] = [];
        let w: number;
        do {
          w = stack.pop()!;
          onStack[w] = 0;
          group.push(graph.nodes[w].path);
        } while (w !== v);
        if (group.length > 1) out.push(group.reverse());
      }
    }
  }
  return out.sort((a, b) => b.length - a.length);
}
