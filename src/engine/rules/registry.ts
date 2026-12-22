import type { AgentId, Rule, Severity } from "../types";

const r = (id: string, agent: AgentId, severity: Severity, action: "block" | "warn", title: string, why: string, fix: string, cwe?: string): Rule => ({
  id, agent, severity, action, title, why, fix, cwe,
});

/** Every deterministic detector. The rules page, SARIF export and policy editor all read this list. */
export const RULES: Rule[] = [
  // Security: data flow
  r("js.sql-injection", "security", "critical", "block", "SQL built from request data", "A caller can rewrite the query and read or change any row.", "Pass values as parameters: db.query('… WHERE id = $1', [id]).", "CWE-89"),
  r("js.command-injection", "security", "critical", "block", "Shell command built from request data", "A caller can run their own commands on the server.", "Use execFile with an argument array and a fixed program name.", "CWE-78"),
  r("js.code-injection", "security", "critical", "block", "Request data executed as code", "A caller controls what the process runs.", "Parse the input as data, or map it to a fixed set of operations.", "CWE-94"),
  r("js.path-traversal", "security", "high", "block", "File path taken from request data", "Values such as ../../.env reach files outside the intended folder.", "Resolve the path, then check that it still starts with the folder you allow.", "CWE-22"),
  r("js.ssrf", "security", "high", "block", "Server request to a caller-chosen URL", "A caller can reach internal services and cloud metadata through the server.", "Check the host against an allowlist before the request.", "CWE-918"),
  r("js.reflected-xss", "security", "high", "block", "Request data written into HTML", "A crafted link runs script in the visitor's browser.", "Escape the value, or render it through a template that escapes by default.", "CWE-79"),
  r("js.open-redirect", "security", "medium", "warn", "Redirect to a caller-chosen address", "Phishing links can borrow this domain.", "Accept only relative paths or an allowlist of hosts.", "CWE-601"),
  // Security: patterns
  r("js.dynamic-sql", "security", "medium", "warn", "SQL assembled from variables", "Safe today only if every caller passes trusted values.", "Use query parameters for values and an allowlist for column names.", "CWE-89"),
  r("js.unsafe-html", "security", "medium", "warn", "Raw HTML inserted into the page", "Any untrusted part of the value runs as script.", "Render as text, or sanitise with a library such as DOMPurify first.", "CWE-79"),
  r("js.eval", "security", "high", "warn", "Dynamic code execution", "eval and new Function run whatever string they receive.", "Replace with JSON.parse or an explicit lookup.", "CWE-95"),
  r("js.insecure-random", "security", "high", "warn", "Math.random used for a secret", "Its output can be predicted from earlier values.", "Use crypto.randomUUID() or crypto.randomBytes().", "CWE-338"),
  r("js.weak-hash", "security", "high", "warn", "MD5 or SHA-1 used for a password or signature", "Both are fast to brute-force and have known collisions.", "Use scrypt, argon2 or bcrypt for passwords and SHA-256 for signatures.", "CWE-327"),
  r("js.jwt-unverified", "security", "critical", "block", "JWT accepted without a signature check", "Anyone can write their own token.", "Call jwt.verify with a fixed algorithms list.", "CWE-347"),
  r("js.tls-disabled", "security", "high", "block", "TLS certificate checks turned off", "Anyone on the network path can read and change the traffic.", "Remove the override and trust the right CA instead.", "CWE-295"),
  r("js.cors-any-origin", "security", "high", "warn", "Any origin allowed with credentials", "Every website can make signed-in requests on a visitor's behalf.", "List the origins you trust.", "CWE-942"),
  r("js.timing-compare", "security", "medium", "warn", "Secret compared with ===", "Response time reveals how many characters matched.", "Use crypto.timingSafeEqual.", "CWE-208"),
  r("py.sql-injection", "security", "high", "block", "SQL built with string formatting", "Any untrusted value in the string changes the query.", "Pass values as the second argument of execute().", "CWE-89"),
  r("py.shell-true", "security", "high", "warn", "Shell command built from variables", "Shell metacharacters in the value run as commands.", "Pass a list of arguments and drop shell=True.", "CWE-78"),
  r("py.eval", "security", "high", "warn", "eval or exec on a variable", "Runs whatever string it receives.", "Use ast.literal_eval or json.loads.", "CWE-95"),
  r("py.unsafe-deserialize", "security", "high", "warn", "Unsafe deserialisation", "pickle and yaml.load can run code while loading.", "Use json, or yaml.safe_load.", "CWE-502"),
  r("py.tls-disabled", "security", "high", "block", "TLS certificate checks turned off", "Anyone on the network path can read and change the traffic.", "Remove verify=False.", "CWE-295"),
  r("secrets.hardcoded", "security", "critical", "block", "Credential committed to the repository", "It stays in git history even after the line is removed.", "Revoke it now, then load the new one from the environment.", "CWE-798"),
  // Bugs
  r("js.async-foreach", "bugs", "high", "warn", "async callback passed to forEach", "forEach ignores the promises, so later code runs first and errors are lost.", "Use for…of with await, or await Promise.all(items.map(…)).", "CWE-703"),
  r("js.floating-promise", "bugs", "medium", "warn", "Async call without await", "A failure becomes an unhandled rejection and ordering is not guaranteed.", "Await it, return it, or attach .catch().", "CWE-703"),
  r("js.empty-catch", "bugs", "medium", "warn", "Error swallowed", "The failure leaves no trace, so the next bug report has nothing to go on.", "Log it, rethrow it, or say in a comment why it is safe to ignore.", "CWE-390"),
  r("js.assign-in-condition", "bugs", "high", "warn", "Assignment inside a condition", "The condition tests the assigned value, not equality.", "Use === to compare.", "CWE-481"),
  r("js.self-compare", "bugs", "high", "warn", "Value compared with itself", "The result never changes.", "Compare with the value you meant.", "CWE-571"),
  r("js.async-effect", "bugs", "medium", "warn", "async function passed to useEffect", "React receives a promise where it expects a cleanup function.", "Declare the async function inside the effect and call it.", undefined),
  r("js.unreachable", "bugs", "medium", "warn", "Code after return or throw", "These statements never run.", "Remove them, or move them above the exit.", "CWE-561"),
  r("py.mutable-default", "bugs", "medium", "warn", "Mutable default argument", "The same list or dict is shared by every call.", "Default to None and create it inside the function.", undefined),
  r("py.bare-except", "bugs", "medium", "warn", "Bare except", "Also catches KeyboardInterrupt and SystemExit, and hides typos.", "Catch the exceptions you expect.", "CWE-396"),
  // Performance
  r("js.query-in-loop", "performance", "medium", "warn", "Remote call awaited inside a loop", "Each pass waits for the one before it; 100 items take 100 round trips.", "Fetch in one batch, or run the calls together with Promise.all.", "CWE-1073"),
  r("js.sync-io-in-handler", "performance", "medium", "warn", "Blocking file or process call in a request handler", "Every other request waits until it finishes.", "Use the promise-based version.", "CWE-400"),
  r("js.regex-backtracking", "performance", "high", "warn", "Regular expression with exponential backtracking", "A short crafted string can hang the process.", "Remove the nested quantifier.", "CWE-1333"),
  r("js.spread-in-reduce", "performance", "low", "warn", "Accumulator copied on every reduce step", "Copying grows with the result, so the total work is quadratic.", "Mutate a local accumulator, or use Object.fromEntries.", undefined),
  r("py.request-no-timeout", "performance", "medium", "warn", "HTTP request without a timeout", "A server that never answers blocks the worker forever.", "Pass timeout=….", "CWE-400"),
  // Readability
  r("code.complex-function", "readability", "low", "warn", "Function with many branches", "Hard to test fully and easy to break.", "Split out the branches that stand on their own.", "CWE-1121"),
  r("code.deep-nesting", "readability", "low", "warn", "Deeply nested code", "Readers must hold every outer condition in mind.", "Return early, or extract the inner block.", "CWE-1124"),
  r("code.debug-left", "readability", "low", "warn", "Debug statement left in", "debugger stops the browser; stray prints leak data to logs.", "Remove it.", "CWE-489"),
  r("code.merge-marker", "bugs", "critical", "block", "Merge conflict marker committed", "The file does not parse.", "Resolve the conflict.", undefined),
  // Practices
  r("test.missing", "practices", "low", "warn", "Behaviour changed without a test", "The next change can undo this one unnoticed.", "Add a test that fails without this change.", undefined),
  r("test.focused", "practices", "high", "block", "Focused test committed", ".only skips the rest of the suite, so CI passes without running it.", "Remove .only.", undefined),
  r("deps.install-script", "practices", "high", "warn", "Install script added", "It runs on every machine that installs the package.", "Move it to an explicit command.", "CWE-829"),
  r("deps.unpinned-source", "practices", "medium", "warn", "Dependency from a git or HTTP address", "The code behind the address can change without a version bump.", "Use a published version, or pin a commit.", "CWE-829"),
  r("deps.lockfile-tampered", "pipeline", "high", "warn", "Lockfile hash changed without a version change", "The same version now resolves to different code.", "Regenerate the lockfile from a clean checkout and compare.", "CWE-345"),
  r("deps.lockfile-registry", "pipeline", "high", "warn", "Lockfile resolves to an unusual registry", "The package comes from somewhere other than the public registry.", "Confirm the host is one you run.", "CWE-829"),
  // Docs
  r("docs.env-undocumented", "docs", "low", "warn", "New environment variable without documentation", "The next deploy fails, or silently uses a default.", "Add it to .env.example or the README.", undefined),
  // Pipeline
  r("ci.pwn-request", "pipeline", "critical", "block", "pull_request_target runs code from the pull request", "Anyone who opens a pull request gets the repository's secrets.", "Use pull_request, or split the privileged step into workflow_run.", "CWE-829"),
  r("ci.script-injection", "pipeline", "critical", "block", "Contributor text pasted into a shell script", "A branch name or title can contain shell commands.", "Put the value in env: and read it as \"$VAR\".", "CWE-78"),
  r("ci.unpinned-action", "pipeline", "high", "warn", "Third-party action at a movable tag", "Whoever controls the tag controls your build.", "Pin the full commit SHA.", "CWE-829"),
  r("ci.write-all", "pipeline", "high", "warn", "Workflow token can write everything", "One compromised step can push code and releases.", "Grant only the scopes each job needs.", "CWE-250"),
  r("ci.no-permissions", "pipeline", "medium", "warn", "Workflow without a permissions block", "The token gets the repository default, which may be read and write.", "Add permissions: contents: read.", "CWE-250"),
  r("ci.self-hosted-fork", "pipeline", "high", "block", "Self-hosted runner reachable from forks", "A fork's pull request runs on your own machine.", "Use hosted runners for pull_request.", "CWE-829"),
  r("ci.pipe-to-shell", "pipeline", "high", "warn", "Downloaded script piped to a shell", "The build runs whatever the server returns that day.", "Download, check the hash, then run.", "CWE-494"),
  r("ci.privileged-container", "pipeline", "high", "warn", "Privileged container", "It can take over the host.", "Add only the capability you need.", "CWE-250"),
  r("ci.secrets-inherit", "pipeline", "medium", "warn", "All secrets passed to a reusable workflow", "It receives secrets it does not need.", "Pass the named secrets only.", "CWE-200"),
  r("ci.parse-error", "pipeline", "medium", "warn", "CI file does not parse", "It cannot be checked, so it is never reported as clean.", "Fix the YAML.", undefined),
  r("docker.root", "pipeline", "medium", "warn", "Container runs as root", "A break-out starts with full rights.", "Add a USER instruction to the final stage.", "CWE-250"),
  r("docker.unpinned-base", "pipeline", "medium", "warn", "Base image without a fixed version", "The same Dockerfile builds something different tomorrow.", "Use a version tag, or better a digest.", "CWE-829"),
  r("docker.add-url", "pipeline", "medium", "warn", "ADD from a URL without a checksum", "Whatever the server returns ends up in the image.", "Add --checksum=sha256:….", "CWE-494"),
  r("docker.secret-in-layer", "pipeline", "high", "block", "Secret baked into an image layer", "Anyone who can pull the image can read it.", "Use RUN --mount=type=secret.", "CWE-522"),
];

export const RULE_BY_ID = new Map(RULES.map((x) => [x.id, x]));
