import { describe, expect, it } from "vitest";
import { blastRadius, buildGraph, findCycles, importsOf } from "../src/engine/graph";

const files = (o: Record<string, string>) => Object.entries(o).map(([path, content]) => ({ path, content }));
const edges = (o: Record<string, string>) => {
  const g = buildGraph(files(o));
  return g.nodes.flatMap((n) => n.out.map((j) => `${n.path} -> ${g.nodes[j].path}`)).sort();
};

describe("import resolution", () => {
  it("resolves relative, index and .js-for-.ts imports", () => {
    expect(edges({ "src/a.ts": 'import x from "./b";\nimport { y } from "./c/index.js";\nexport * from "./d.js";', "src/b.ts": "", "src/c/index.ts": "", "src/d.ts": "" })).toEqual(["src/a.ts -> src/b.ts", "src/a.ts -> src/c/index.ts", "src/a.ts -> src/d.ts"]);
  });
  it("applies path aliases per package", () => {
    const cfg = '{ // comment\n "compilerOptions": { "paths": { "@/*": ["./src/*"], } } }';
    expect(edges({ "web/tsconfig.json": cfg, "api/tsconfig.json": cfg, "web/src/a.ts": 'import "@/lib";', "web/src/lib.ts": "", "api/src/a.ts": 'import "@/lib";', "api/src/lib.ts": "" })).toEqual(["api/src/a.ts -> api/src/lib.ts", "web/src/a.ts -> web/src/lib.ts"]);
  });
  it("follows workspace packages, Python, Go and Java", () => {
    expect(edges({ "packages/ui/package.json": '{"name":"@acme/ui"}', "packages/ui/src/index.ts": "", "app/x.ts": 'import { B } from "@acme/ui";' })).toEqual(["app/x.ts -> packages/ui/src/index.ts"]);
    expect(edges({ "pkg/__init__.py": "", "pkg/a.py": "from . import b\nfrom pkg.c import thing", "pkg/b.py": "", "pkg/c.py": "" })).toEqual(["pkg/a.py -> pkg/__init__.py", "pkg/a.py -> pkg/b.py", "pkg/a.py -> pkg/c.py"]);
    expect(edges({ "go.mod": "module example.com/m\n", "main.go": 'package main\nimport (\n "fmt"\n "example.com/m/store"\n)', "store/store.go": "package store" })).toEqual(["main.go -> store/store.go"]);
    expect(edges({ "src/com/a/A.java": "import com.b.B;", "src/com/b/B.java": "" })).toEqual(["src/com/a/A.java -> src/com/b/B.java"]);
  });
  it("ignores commented-out imports and marks deferred ones", () => {
    expect(importsOf("a.ts", '// import "./no";\n/* import "./no2"; */\nimport type { T } from "./t";\nimport a from "./a";\nconst b = import("./b");')).toEqual([{ spec: "./t", eager: false }, { spec: "./a", eager: true }, { spec: "./b", eager: false }]);
  });
});

describe("graph queries", () => {
  it("measures how far a change reaches", () => {
    const g = buildGraph(files({ "core.ts": "", "mid.ts": 'import "./core";', "top.ts": 'import "./mid";', "other.ts": "" }));
    const b = blastRadius(g, ["core.ts"]);
    expect(b.total).toBe(2);
    expect(b.nodes.map((n) => [n.path, n.depth, n.via])).toEqual([["core.ts", 0, undefined], ["mid.ts", 1, "core.ts"], ["top.ts", 2, "mid.ts"]]);
    expect(g.nodes[g.index.get("core.ts")!].rank).toBe(1);
  });
  it("finds load-time cycles only", () => {
    expect(findCycles(buildGraph(files({ "a.ts": 'import "./b";', "b.ts": 'import "./c";', "c.ts": 'import "./a";', "d.ts": 'import "./a";' }))).map((c) => c.sort())).toEqual([["a.ts", "b.ts", "c.ts"]]);
    expect(findCycles(buildGraph(files({ "a.ts": 'import type { B } from "./b";', "b.ts": 'import "./a";' })))).toEqual([]);
    expect(findCycles(buildGraph(files({ "p/a.py": "from . import b", "p/b.py": "def f():\n    from . import a" })))).toEqual([]);
  });
  it("handles a very long chain without overflowing the stack", () => {
    const n = 20_000;
    const o = Object.fromEntries(Array.from({ length: n }, (_, i) => [`f${i}.ts`, `import "./f${(i + 1) % n}";`]));
    expect(findCycles(buildGraph(files(o)))[0]).toHaveLength(n);
  });
});
