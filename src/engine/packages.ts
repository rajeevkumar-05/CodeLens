import type { SourceFile } from "./types";
import { basename, isExample, isTest } from "./paths";

export interface Package {
  ecosystem: "npm" | "PyPI" | "Go" | "crates.io";
  name: string;
  version: string;
  dev: boolean;
  /** Named in a manifest, rather than pulled in by something else. */
  direct: boolean;
  license?: string;
  source: string;
}

const PURL: Record<Package["ecosystem"], string> = { npm: "npm", PyPI: "pypi", Go: "golang", "crates.io": "cargo" };
export const purl = (p: Pick<Package, "ecosystem" | "name" | "version">) =>
  `pkg:${PURL[p.ecosystem]}/${p.ecosystem === "npm" ? p.name.replace(/^@/, "%40") : p.name}@${encodeURIComponent(p.version)}`;

function reachable(roots: Iterable<string>, links: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const queue = [...roots];
  for (let n = queue.pop(); n; n = queue.pop()) if (!seen.has(n)) (seen.add(n), queue.push(...(links.get(n) ?? [])));
  return seen;
}

/** Lockfiles of benchmarks, examples and test projects describe code that is never shipped. */
const support = (path: string) => isTest(path) || isExample(path);

/** Read the exact versions a repository locks. Manifests with ranges are not guessed at. */
export function readPackages(files: SourceFile[]): Package[] {
  const out = new Map<string, Package>();
  const add = (p: Package) => {
    if (support(p.source)) p.dev = true;
    const id = purl(p);
    const old = out.get(id);
    if (!old) out.set(id, p);
    else {
      old.direct ||= p.direct;
      old.dev &&= p.dev;
    }
  };
  const direct = new Set<string>();
  const runtimeRoots = new Set<string>();
  for (const f of files)
    if (basename(f.path) === "package.json") {
      const pkg = safeJson(f.content);
      const runtime = Object.keys({ ...pkg?.dependencies, ...pkg?.optionalDependencies });
      for (const n of [...runtime, ...Object.keys(pkg?.devDependencies ?? {})]) direct.add(n);
      if (!support(f.path)) for (const n of runtime) runtimeRoots.add(n);
    }
  const npm = (name: string, version: string, source: string, extra: Partial<Package> = {}) => {
    if (!/^\d/.test(version)) return;
    add({ ecosystem: "npm", name, version, dev: false, direct: direct.has(name), source, ...extra });
  };
  /** For lockfiles that do not say which packages are development only: follow the links from the runtime dependencies. */
  const npmGraph = (path: string, locked: [name: string, version: string][], links: Map<string, string[]>) => {
    const runtime = reachable(runtimeRoots, links);
    for (const [name, version] of locked) npm(name, version, path, { dev: !runtime.has(name) });
  };

  for (const { path, content } of files) {
    const name = basename(path);
    if (name === "package-lock.json" || name === "npm-shrinkwrap.json") {
      const lock = safeJson(content);
      if (lock?.packages) {
        for (const [key, v] of Object.entries<any>(lock.packages)) {
          const at = key.lastIndexOf("node_modules/");
          if (at < 0 || v.link || !v.version) continue;
          const pkgName = v.name ?? key.slice(at + 13);
          npm(pkgName, v.version, path, { dev: !!v.dev || !!v.devOptional, license: typeof v.license === "string" ? v.license : undefined, direct: direct.has(pkgName) && at === 0 });
        }
      } else {
        const visit = (deps: any) => {
          for (const [n, v] of Object.entries<any>(deps ?? {})) {
            npm(n, String(v.version ?? ""), path, { dev: !!v.dev });
            visit(v.dependencies);
          }
        };
        visit(lock?.dependencies);
      }
    } else if (name === "yarn.lock") {
      const locked: [string, string][] = [];
      const links = new Map<string, string[]>();
      for (const block of content.split(/\n(?=\S)/)) {
        const head = /^"?(@?[^@"\s]+)@/.exec(block);
        const version = /^\s+version:?\s+"?([^"\s]+)"?/m.exec(block)?.[1];
        if (!head || !version || /^__metadata/.test(block)) continue;
        const deps = [...block.matchAll(/\n {2}(?:optionalD|d)ependencies:((?:\n {4}.*)+)/g)].flatMap((m) => [...m[1].matchAll(/\n {4}"?(@?[^"\s:]+)/g)].map((x) => x[1]));
        links.set(head[1], [...(links.get(head[1]) ?? []), ...deps]);
        if (!/@workspace:/.test(block)) locked.push([head[1], version]);
      }
      npmGraph(path, locked, links);
    } else if (name === "bun.lock") {
      const lock = safeJson(content.replace(/,(\s*[}\]])/g, "$1")); // JSON with trailing commas
      const locked: [string, string][] = [];
      const links = new Map<string, string[]>();
      for (const entry of Object.values<any>(lock?.packages ?? {})) {
        const m = /^(@?[^@]+)@(\d.*)$/.exec(entry?.[0] ?? "");
        if (!m) continue;
        const meta = entry.find((x: unknown) => x && typeof x === "object");
        locked.push([m[1], m[2]]);
        links.set(m[1], [...(links.get(m[1]) ?? []), ...Object.keys({ ...meta?.dependencies, ...meta?.optionalDependencies })]);
      }
      npmGraph(path, locked, links);
    } else if (name === "pnpm-lock.yaml") {
      // These files reach 50,000 lines and only two sections matter. Reading them line
      // by line is hundreds of times faster than a YAML parse.
      const locked: [string, string][] = [];
      const links = new Map<string, string[]>();
      let section = "";
      let current = "";
      let inDeps = false;
      for (const line of content.split("\n")) {
        if (/^\S/.test(line)) section = line;
        else if (/^(packages|snapshots):/.test(section)) {
          const m = /^ {2}['"]?\/?(@?[^@/'"\s]+(?:\/[^@/'"\s]+)?)[@/](\d[^('":\s]*)/.exec(line);
          if (m) {
            current = m[1];
            inDeps = false;
            if (section.startsWith("packages")) locked.push([m[1], m[2]]);
          } else if (/^ {4}\S/.test(line)) inDeps = /^ {4}(optionalD|d)ependencies:/.test(line);
          else if (inDeps) {
            const dep = /^ {6}['"]?(@?[^'":\s]+)/.exec(line)?.[1];
            if (dep) links.set(current, [...(links.get(current) ?? []), dep]);
          }
        }
      }
      npmGraph(path, locked, links);
    } else if (/^requirements[\w.-]*\.txt$/.test(name)) {
      for (const line of content.split("\n")) {
        const m = /^\s*([A-Za-z0-9][\w.-]*)(?:\[[^\]]*\])?\s*==\s*([\w.!+-]+)/.exec(line);
        if (m) add({ ecosystem: "PyPI", name: m[1].toLowerCase().replace(/[._]/g, "-"), version: m[2], dev: /dev|test/.test(name), direct: true, source: path });
      }
    } else if (name === "uv.lock") {
      const locked: [string, string][] = [];
      const links = new Map<string, string[]>();
      const own: string[] = [];
      for (const block of content.split("[[package]]").slice(1)) {
        const n = /^name = "([^"]+)"/m.exec(block)?.[1];
        const v = /^version = "([^"]+)"/m.exec(block)?.[1];
        if (!n) continue;
        // Everything up to the development groups: dependencies, then optional extras.
        const shipped = block.split(/^\[package\.(?:dev-dependencies|metadata)/m)[0];
        links.set(n, [...shipped.slice(shipped.indexOf(`"${n}"`) + n.length).matchAll(/\{ name = "([^"]+)"/g)].map((m) => m[1]));
        if (/^source = \{ (editable|virtual|directory) = /m.test(block)) own.push(n);
        else if (v) locked.push([n, v]);
      }
      const runtime = reachable(own, links);
      for (const [n, v] of locked) add({ ecosystem: "PyPI", name: n, version: v, dev: own.length > 0 && !runtime.has(n), direct: own.some((o) => links.get(o)!.includes(n)), source: path });
    } else if (name === "poetry.lock" || name === "Cargo.lock") {
      const eco = name === "Cargo.lock" ? "crates.io" : "PyPI";
      for (const block of content.split("[[package]]").slice(1)) {
        const n = /^name = "([^"]+)"/m.exec(block)?.[1];
        const v = /^version = "([^"]+)"/m.exec(block)?.[1];
        // A Cargo workspace member has no source line; it is this repository's own code.
        if (n && v && (eco === "PyPI" || /^source = /m.test(block))) add({ ecosystem: eco, name: n, version: v, dev: /^category = "dev"/m.test(block) || (/^groups = \[/m.test(block) && !/^groups = \[[^\]]*"main"/m.test(block)), direct: false, source: path });
      }
    } else if (name === "go.mod") {
      for (const m of content.matchAll(/^\s*(?:require\s+)?([\w.-]+\.[a-z]+\/\S+)\s+(v\d\S*)(\s*\/\/ indirect)?/gm)) add({ ecosystem: "Go", name: m[1], version: m[2], dev: false, direct: !m[3], source: path });
    }
  }
  return [...out.values()].sort((a, b) => Number(b.direct) - Number(a.direct) || a.name.localeCompare(b.name));
}

function safeJson(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** CycloneDX 1.6, the format most supply-chain tools accept. */
export function toCycloneDx(repo: string, packages: Package[], createdAt: string) {
  return {
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    version: 1,
    metadata: {
      timestamp: createdAt,
      tools: { components: [{ type: "application", name: "CodeLens" }] },
      component: { type: "application", name: repo, "bom-ref": repo },
    },
    components: packages.map((p) => ({
      type: "library",
      "bom-ref": purl(p),
      name: p.name,
      version: p.version.replace(/^v/, ""),
      purl: purl(p),
      scope: p.dev ? "excluded" : "required",
      ...(p.license ? { licenses: [/^[\w.+-]+$/.test(p.license) ? { license: { id: p.license } } : { expression: p.license }] } : {}),
    })),
  };
}
