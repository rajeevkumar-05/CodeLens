import type { DiffFile } from "../diff";
import { isLockfile } from "../paths";
import type { RawFinding } from "../types";

const INSTALL_HOOK = /^\s*"(preinstall|install|postinstall|prepare)"\s*:\s*"([^"]+)"/;
/** Hooks that only set up the developer's own checkout. */
const HARMLESS_HOOK = /^(husky( install)?|patch-package|lefthook install|prisma generate|simple-git-hooks|npm run build|tsc|is-ci \|\| husky.*)$/;
const REMOTE_DEP = /^\s*"([^"]+)"\s*:\s*"((?:git\+|git:|https?:|github:)[^"]+)"/;
const KNOWN_REGISTRY = /^https:\/\/(registry\.npmjs\.org|registry\.yarnpkg\.com|npm\.pkg\.github\.com|codeload\.github\.com)\//;

/** Rules that need the diff itself: they compare what was removed with what was added. */
export function analyzeManifestDiff(file: DiffFile): RawFinding[] {
  const out: RawFinding[] = [];
  const name = file.path.slice(file.path.lastIndexOf("/") + 1);
  const added = file.hunks.flatMap((h) => h.lines.filter((l) => l.kind === "add"));

  if (name === "package.json")
    for (const l of added) {
      const hook = INSTALL_HOOK.exec(l.text);
      if (hook && !HARMLESS_HOOK.test(hook[2])) out.push({ ruleId: "deps.install-script", file: file.path, line: l.newNo!, message: `"${hook[1]}" runs "${hook[2]}" on every install.`, evidence: l.text.trim() });
      const dep = REMOTE_DEP.exec(l.text);
      if (dep && !/^(homepage|url|repository|bugs|license|funding|\$schema)$/.test(dep[1]) && !/#[0-9a-f]{40}$/.test(dep[2])) out.push({ ruleId: "deps.unpinned-source", file: file.path, line: l.newNo!, message: `${dep[1]} is installed from ${dep[2]}, which can change at any time.`, evidence: l.text.trim() });
    }

  if (isLockfile(file.path) && /^(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock)$/.test(name)) {
    for (const l of added) {
      const url = /"?resolved"?:?\s+"(https?:\/\/[^"]+)"/.exec(l.text)?.[1];
      if (url && !KNOWN_REGISTRY.test(url)) out.push({ ruleId: "deps.lockfile-registry", file: file.path, line: l.newNo!, message: `A package now downloads from ${new URL(url).host}.`, evidence: l.text.trim().slice(0, 200) });
    }
    for (const h of file.hunks)
      h.lines.forEach((l, i) => {
        // integrity swapped in place, with version and resolved untouched around it
        const prev = h.lines[i - 1];
        const sri = /"?integrity"?:?\s+"?(sha\d+)-/;
        const [now, was] = [sri.exec(l.text), prev && sri.exec(prev.text)];
        if (l.kind !== "add" || prev?.kind !== "del" || !now || !was || now[1] !== was[1]) return;
        const near = h.lines.slice(Math.max(0, i - 5), i + 4).filter((x) => x.kind !== "ctx" && /"?(version|resolved)"?:?\s+"/.test(x.text));
        if (!near.length) out.push({ ruleId: "deps.lockfile-tampered", file: file.path, line: l.newNo!, message: "The version and address are unchanged, but the package's hash is different.", evidence: l.text.trim().slice(0, 200) });
      });
  }
  return out;
}
