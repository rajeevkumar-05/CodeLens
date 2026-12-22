const ext = (p: string) => p.slice(p.lastIndexOf(".") + 1).toLowerCase();

export type Lang = "js" | "py" | "go" | "java" | "c" | "rust" | "ruby" | "php" | "other";
const LANGS: Record<string, Lang> = {
  js: "js", jsx: "js", mjs: "js", cjs: "js", ts: "js", tsx: "js", mts: "js", cts: "js",
  py: "py", go: "go", java: "java", kt: "java", kts: "java",
  c: "c", h: "c", cc: "c", cpp: "c", hpp: "c", cxx: "c",
  rs: "rust", rb: "ruby", php: "php",
};
export const langOf = (p: string): Lang => LANGS[ext(p)] ?? "other";
export const isSource = (p: string) => langOf(p) !== "other";

export const isTest = (p: string) =>
  /(^|\/)(tests?|__tests__|__mocks__|spec|specs|e2e|fixtures?|testdata|cypress|playwright)\//i.test(p) ||
  /[._-](test|spec|stories|cy|e2e)\.[a-z]+$/i.test(p) ||
  /\.(input|output)\.[jt]sx?$/.test(p) || // codemod fixtures
  /(^|\/)(test_[^/]+\.py|[^/]+_test\.(go|py)|conftest\.py)$/.test(p) ||
  /(^|\/)[A-Z]\w*Tests?\.(java|kt)$/.test(p);

export const isExample = (p: string) => /(^|\/)((\w+-)*(examples?|samples?|demos?)(-\w+)*|docs?|benchmarks?|bench)\//i.test(p);

export const isGenerated = (p: string) =>
  /(^|\/)(node_modules|vendor|third_party|dist|build|out|\.next|\.yarn|coverage|__pycache__)\//.test(p) ||
  /\.(min|bundle|generated|gen|pb)\.[a-z]+$/i.test(p) ||
  /\.d\.ts$/.test(p) ||
  /(^|\/)[^/]*_pb2?\.(py|js|ts)$/.test(p);

export const isLockfile = (p: string) =>
  /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|go\.sum|Gemfile\.lock|composer\.lock|bun\.lock)$/.test(p);

export const isWorkflow = (p: string) => /(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(p);
export const isOtherCi = (p: string) =>
  /(^|\/)(\.gitlab-ci\.ya?ml|\.circleci\/config\.ya?ml|azure-pipelines\.ya?ml|bitbucket-pipelines\.ya?ml|Jenkinsfile[^/]*)$/.test(p);
export const isDockerfile = (p: string) => /(^|\/)(Dockerfile|Containerfile)(\.[^/]+)?$|\.dockerfile$/i.test(p);

/** Places where a small mistake costs the most. */
export const SENSITIVE: { re: RegExp; label: string }[] = [
  { re: /(^|[/_.-])(auth|login|session|oauth|jwt|password|permission|acl|rbac|crypto|token)s?([/_.-]|$)/i, label: "authentication" },
  { re: /(^|[/_.-])(payment|billing|checkout|invoice|stripe|wallet)s?([/_.-]|$)/i, label: "payments" },
  { re: /(^|\/)(migrations?|schema)(\/|\.)|\.sql$/i, label: "database schema" },
  { re: /(^|\/)\.github\/workflows\/|(^|\/)Dockerfile|\.tf$|(^|\/)(k8s|helm|terraform)\//i, label: "deployment" },
];

export const basename = (p: string) => p.slice(p.lastIndexOf("/") + 1);
export const dirname = (p: string) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "");
/** Resolve "." and ".." against a repo-relative directory. Null when it escapes the repo. */
export function joinPath(dir: string, rel: string): string | null {
  const out = dir ? dir.split("/") : [];
  for (const part of rel.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (out.length === 0) return null;
      out.pop();
    } else out.push(part);
  }
  return out.join("/");
}
