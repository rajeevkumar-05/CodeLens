/**
 * Taint tracking for JavaScript and TypeScript.
 *
 * Follows request-controlled values through assignments, destructuring, string
 * building and calls to functions in the same file, and reports when one
 * reaches a dangerous sink without passing a sanitizer or a guard.
 *
 * Two passes: the first treats every parameter as a symbolic taint and records
 * which parameters reach a sink (a summary per function); the second follows
 * real request data and consults those summaries at call sites.
 */
import type { RawFinding, TraceStep } from "../types";
import { type AnyNode, childrenOf, dotted, functionName, isCall, isFunction, lastPart, lineOf, unwrap, walk } from "./parse";

interface Taint {
  /** "source" is request data; a number is the index of the enclosing function's parameter. */
  origin: "source" | number;
  trace: TraceStep[];
}
type Env = Map<string, Taint>;
interface ParamSink {
  param: number;
  ruleId: string;
  line: number;
  trace: TraceStep[];
}

const REQUEST_ROOT = /^(req|request|ctx\.request|ctx\.req|c\.req|context\.request|this\.req|this\.request)$/;
const REQUEST_PROPS = new Set(["body", "query", "params", "headers", "cookies", "rawBody"]);
/** An uploaded file's own name is chosen by the caller; its temporary path is not. */
const UPLOAD_NAME = /^(req|request)\.files?\.(\w+\.)*(originalname|filename|name)$/;
/** Files without any of these words cannot hold request data, so the analysis is skipped. */
const MAY_HOLD_REQUEST = /\b(req|request|ctx|event|searchParams|formData|headers|cookies|query|body|params)\b/;
const REQUEST_CALLS = new Set(["json", "text", "formData", "param", "query", "header", "get"]);

const SANITIZERS =
  /^(Number|parseInt|parseFloat|Boolean|BigInt|encodeURIComponent|encodeURI|basename|toFixed|escape\w*|sanitize\w*|quote|shellQuote|validate\w*|parse|safeParse|parseAsync|safeParseAsync|toString\(\))$/;
/** Calls whose result still carries the argument's text. */
const PASS_THROUGH = new Set(["String", "join", "resolve", "normalize", "decodeURIComponent", "decodeURI", "from", "format", "concat", "stringify", "assign", "URL"]);
/** Methods of a tainted string that return a harmless value. */
const NEUTRAL_METHODS = new Set(["length", "includes", "startsWith", "endsWith", "indexOf", "test", "has", "charCodeAt", "localeCompare"]);

const SQL_WORDS = /\b(select\s|insert\s+into|update\s+\S+\s+set|delete\s+from|where\s|order\s+by|drop\s+table)/i;
const SQL_METHODS = new Set(["query", "execute", "raw", "run", "all", "get", "each", "exec", "prepare", "unsafe", "$queryRawUnsafe", "$executeRawUnsafe", "any", "one", "none", "many", "oneOrNone"]);
const SHELL_CALLS = new Set(["exec", "execSync"]);
const SPAWN_CALLS = new Set(["spawn", "spawnSync", "execFile", "execFileSync", "fork"]);
const FS_CALLS =
  /^(readFile|readFileSync|writeFile|writeFileSync|createReadStream|createWriteStream|unlink|unlinkSync|rm|rmSync|readdir|readdirSync|appendFile|appendFileSync|open|openSync|copyFile|copyFileSync|rename|renameSync)$/;
const HTTP_CALLS = /^(fetch|axios|got|needle|superagent)$|^(axios|got|http|https|superagent|needle|request|undici)\.(get|post|put|patch|delete|head|request|stream|fetch)$/;

export function analyzeTaint(file: string, ast: AnyNode, lines: string[]): RawFinding[] {
  if (!lines.some((l) => MAY_HOLD_REQUEST.test(l))) return [];
  const findings: RawFinding[] = [];
  const reported = new Set<string>();
  const summaries = new Map<string, ParamSink[]>();
  const text = (line: number) => (lines[line - 1] ?? "").trim();

  // `exec` is only a shell call when it comes from child_process (RegExp has one too).
  const shellNames = new Set<string>();
  const shellObjects = new Set<string>();
  const fsNames = new Set<string>();
  const fsObjects = new Set<string>(["fs", "fsp", "fsPromises", "fs.promises"]);
  const inits = new Map<string, AnyNode>();
  walk(ast, (n) => {
    if (n.type === "ImportDeclaration") {
      const from = n.source.value.replace(/^node:/, "");
      for (const s of n.specifiers) {
        const named = s.type === "ImportSpecifier";
        if (from === "child_process") (named ? shellNames : shellObjects).add(s.local.name);
        if (/^fs(\/promises)?$|^fs-extra$/.test(from)) (named ? fsNames : fsObjects).add(s.local.name);
      }
    }
    if (n.type === "VariableDeclarator" && n.init) {
      if (n.id.type === "Identifier") inits.set(n.id.name, n.init);
      const init = unwrap(n.init)!;
      const base = init.type === "MemberExpression" ? unwrap(init.object)! : init;
      if (isCall(base) && dotted(base.callee) === "require" && base.arguments[0]?.type === "StringLiteral") {
        const from = base.arguments[0].value.replace(/^node:/, "");
        const [names, objects] = from === "child_process" ? [shellNames, shellObjects] : /^fs(\/promises)?$|^fs-extra$/.test(from) ? [fsNames, fsObjects] : [null, null];
        if (names && n.id.type === "ObjectPattern") for (const p of n.id.properties) if (p.value?.name) names.add(p.value.name);
        if (names && n.id.type === "Identifier") (init === base ? objects : names).add(n.id.name);
      }
      if (isCall(init) && lastPart(dotted(init.callee)) === "promisify" && shellNames.has(dotted(init.arguments[0])) && n.id.type === "Identifier") shellNames.add(n.id.name);
    }
  });

  const literalText = (node: AnyNode | null, depth = 0): string => {
    const n = unwrap(node);
    if (!n || depth > 4) return "";
    if (n.type === "StringLiteral") return n.value;
    if (n.type === "TemplateLiteral") return n.quasis.map((q: AnyNode) => q.value.cooked ?? "").join(" ? ");
    if (n.type === "BinaryExpression") return `${literalText(n.left, depth + 1)} ${literalText(n.right, depth + 1)}`;
    if (n.type === "Identifier") return literalText(inits.get(n.name) ?? null, depth + 1);
    return "";
  };

  const sourceOf = (node: AnyNode): Taint | null => {
    const n = unwrap(node)!;
    const src = (what: string): Taint => ({ origin: "source", trace: [{ line: lineOf(n), note: `${what} comes from the request` }] });
    if (n.type === "MemberExpression" || n.type === "OptionalMemberExpression") {
      const name = dotted(n);
      const m = /^(.*)\.(\w+)$/.exec(name);
      if (m && REQUEST_ROOT.test(m[1]) && REQUEST_PROPS.has(m[2])) return src(name);
      if (m && /^ctx$/.test(m[1]) && /^(query|params)$/.test(m[2])) return src(name);
      if (UPLOAD_NAME.test(name)) return src(name);
      if (/^event\.(body|queryStringParameters|pathParameters)$/.test(name)) return src(name);
    }
    if (isCall(n)) {
      const name = dotted(n.callee);
      const m = /^(.*)\.(\w+)$/.exec(name);
      if (m && REQUEST_ROOT.test(m[1]) && REQUEST_CALLS.has(m[2])) return src(`${name}()`);
      if (/(^|\.)searchParams\.(get|getAll)$/.test(name) || /^(formData|headers\(\)|cookies\(\))\.get$/.test(name)) return src(`${name}()`);
    }
    return null;
  };

  const taintOf = (node: AnyNode | null | undefined, env: Env): Taint | null => {
    const n = unwrap(node);
    if (!n) return null;
    const direct = sourceOf(n);
    if (direct) return direct;
    const first = (nodes: (AnyNode | null)[]) => {
      let param: Taint | null = null;
      for (const c of nodes) {
        const t = taintOf(c, env);
        if (t?.origin === "source") return t;
        param ??= t;
      }
      return param;
    };
    switch (n.type) {
      case "Identifier":
        return env.get(n.name) ?? null;
      case "MemberExpression":
      case "OptionalMemberExpression":
        if (!n.computed && NEUTRAL_METHODS.has(n.property.name)) return null;
        return taintOf(n.object, env);
      case "TemplateLiteral":
        return first(n.expressions);
      case "BinaryExpression":
        return n.operator === "+" ? first([n.left, n.right]) : null;
      case "LogicalExpression":
        return first([n.left, n.right]);
      case "ConditionalExpression":
        return first([n.consequent, n.alternate]);
      case "ArrayExpression":
        return first(n.elements);
      case "ObjectExpression":
        return first(n.properties.map((p: AnyNode) => (p.type === "SpreadElement" ? p.argument : p.value ?? null)));
      case "SpreadElement":
        return taintOf(n.argument, env);
      case "AssignmentExpression":
        return taintOf(n.right, env);
      case "NewExpression":
      case "CallExpression":
      case "OptionalCallExpression": {
        const name = dotted(n.callee);
        const method = lastPart(name) || (n.callee.property?.name ?? "");
        // JSON.parse only changes the shape; schema.parse() validates.
        if (name === "JSON.parse") return taintOf(n.arguments[0], env);
        if (SANITIZERS.test(method) || NEUTRAL_METHODS.has(method)) return null;
        if (PASS_THROUGH.has(method)) {
          const viaArgs = first(n.arguments);
          if (viaArgs) return viaArgs;
        }
        // Methods of a tainted value (trim, replace, split, map…) return tainted text.
        const callee = unwrap(n.callee)!;
        if (callee.type === "MemberExpression" || callee.type === "OptionalMemberExpression") return taintOf(callee.object, env);
        return null;
      }
      default:
        return null;
    }
  };

  const bind = (pattern: AnyNode | null, taint: Taint | null, env: Env, line: number, note?: string) => {
    if (!pattern) return;
    if (pattern.type === "Identifier") {
      if (!taint) return void env.delete(pattern.name);
      const step = { line, note: note ?? `stored in ${pattern.name}` };
      const seen = taint.trace.some((s) => s.line === step.line && s.note === step.note);
      env.set(pattern.name, { origin: taint.origin, trace: seen ? taint.trace : [...taint.trace, step] });
    } else if (pattern.type === "ObjectPattern")
      for (const p of pattern.properties) bind(p.type === "RestElement" ? p.argument : p.value, taint, env, line, note);
    else if (pattern.type === "ArrayPattern") for (const e of pattern.elements) bind(e, taint, env, line, note);
    else if (pattern.type === "AssignmentPattern") bind(pattern.left, taint, env, line, note);
    else if (pattern.type === "RestElement") bind(pattern.argument, taint, env, line, note);
    else if (pattern.type === "TSParameterProperty") bind(pattern.parameter, taint, env, line, note);
  };

  const MESSAGES: Record<string, (code: string) => string> = {
    "js.sql-injection": () => "Request data is built into the SQL text, so a caller can change the query itself.",
    "js.command-injection": () => "Request data reaches a shell command, so a caller can run their own commands on the server.",
    "js.path-traversal": () => "Request data decides which file is opened. A value such as ../../etc/passwd reaches files outside the intended folder.",
    "js.ssrf": () => "Request data decides which URL the server calls, so a caller can reach internal services through it.",
    "js.reflected-xss": () => "Request data is written into HTML without escaping, so a crafted link runs script in the visitor's browser.",
    "js.open-redirect": () => "Request data decides where the visitor is sent, which makes this domain usable for phishing links.",
    "js.code-injection": () => "Request data is executed as code.",
  };

  /** Which rule, if any, this call violates for a given argument. */
  const sinkOf = (call: AnyNode): { ruleId: string; args: AnyNode[] } | null => {
    const name = dotted(call.callee);
    const method = lastPart(name) || (call.callee.property?.name ?? "");
    const args = call.arguments as AnyNode[];
    if (!args.length) return null;
    const object = name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : "";
    if (name === "eval" || name === "Function" || /^vm\.(runIn\w+|compileFunction)$/.test(name)) return { ruleId: "js.code-injection", args: [args[args.length - 1], args[0]] };
    const shell = object ? shellObjects.has(object) : shellNames.has(method);
    if (shell && SHELL_CALLS.has(method)) return { ruleId: "js.command-injection", args: [args[0]] };
    if (shellNames.has(name) && !SPAWN_CALLS.has(name)) return { ruleId: "js.command-injection", args: [args[0]] };
    if (shell && SPAWN_CALLS.has(method)) {
      const opts = args.find((a) => a.type === "ObjectExpression");
      const viaShell = opts?.properties.some((p: AnyNode) => p.key?.name === "shell" && p.value?.value !== false);
      return { ruleId: "js.command-injection", args: viaShell ? args : [args[0]] };
    }
    if (object && SQL_METHODS.has(method) && (/Unsafe$|^unsafe$/.test(method) || SQL_WORDS.test(literalText(args[0])))) return { ruleId: "js.sql-injection", args: [args[0]] };
    if (FS_CALLS.test(method) && (object ? fsObjects.has(object) || /(^|\.)fs(p|Promises)?(\.promises)?$/.test(object) : fsNames.has(method))) return { ruleId: "js.path-traversal", args: [args[0]] };
    if (/^(res|reply|response)$/.test(object) && (method === "sendFile" || method === "download")) {
      // `root` confines sendFile to one folder.
      const rooted = args.some((a) => a.type === "ObjectExpression" && a.properties.some((p: AnyNode) => p.key?.name === "root"));
      return rooted ? null : { ruleId: "js.path-traversal", args: [args[0]] };
    }
    if (HTTP_CALLS.test(name)) {
      const first = unwrap(args[0])!;
      if (first.type === "ObjectExpression") {
        const url = first.properties.find((p: AnyNode) => /^(url|baseURL|host|hostname)$/.test(p.key?.name ?? ""));
        return url ? { ruleId: "js.ssrf", args: [url.value] } : null;
      }
      // A fixed origin (`https://api.example.com/${id}`) cannot be redirected elsewhere.
      if (/^https?:\/\/[^/?#\s]+[/?#]/.test(literalText(first))) return null;
      if (first.type === "TemplateLiteral" && first.quasis[0].value.cooked === "" && taintOf(first.expressions[0], new Map()) === null && first.expressions[0].type === "Identifier" && /^[A-Z][A-Z0-9_]+$/.test(first.expressions[0].name)) return null;
      return { ruleId: "js.ssrf", args: [first] };
    }
    if (/(^|\.)redirect$/.test(name) && (/^(res|reply|response|ctx|NextResponse|Response)$/.test(object) || object === "")) {
      const target = args[args.length - 1].type === "NumericLiteral" ? args[0] : args.length > 1 && args[0].type === "NumericLiteral" ? args[1] : args[0];
      if (/^\/[^/\\]/.test(literalText(target)) || /^https?:\/\/[^/?#\s]+[/?#]/.test(literalText(target))) return null;
      return { ruleId: "js.open-redirect", args: [target] };
    }
    if (/^(res|reply|response)(\.status\(\)|\.type\(\)|\.set\(\))*$/.test(object) && /^(send|write|end)$/.test(method) && /<\w+[^>]*>/.test(literalText(args[0]))) return { ruleId: "js.reflected-xss", args: [args[0]] };
    return null;
  };

  const report = (ruleId: string, line: number, trace: TraceStep[]) => {
    const key = `${ruleId}:${line}`;
    if (reported.has(key)) return;
    reported.add(key);
    findings.push({ ruleId, file, line, message: MESSAGES[ruleId](text(line)), evidence: text(line), trace });
  };

  interface Scope {
    env: Env;
    /** Set in the first pass: collects parameters that reach a sink. */
    summary?: ParamSink[];
  }

  const hit = (ruleId: string, line: number, taint: Taint, scope: Scope, note: string) => {
    const trace = [...taint.trace, { line, note }];
    if (taint.origin === "source") {
      if (!scope.summary) report(ruleId, line, trace);
    } else scope.summary?.push({ param: taint.origin, ruleId, line, trace });
  };

  const SINK_NOTE: Record<string, string> = {
    "js.sql-injection": "used as SQL text",
    "js.command-injection": "passed to the shell",
    "js.path-traversal": "used as a file path",
    "js.ssrf": "used as the request URL",
    "js.reflected-xss": "written into HTML",
    "js.open-redirect": "used as the redirect target",
    "js.code-injection": "executed as code",
  };

  const checkCall = (call: AnyNode, scope: Scope) => {
    const line = lineOf(call);
    const sink = call.type === "NewExpression" && dotted(call.callee) !== "Function" ? null : sinkOf(call);
    if (sink)
      for (const arg of sink.args) {
        const t = taintOf(arg, scope.env);
        if (t) {
          hit(sink.ruleId, line, t, scope, SINK_NOTE[sink.ruleId]);
          break;
        }
      }
    const name = dotted(call.callee);
    const summary = summaries.get(name.replace(/^this\./, ""));
    if (summary)
      for (const s of summary) {
        const arg = call.arguments[s.param];
        const t = arg && taintOf(arg, scope.env);
        if (!t) continue;
        const into = { line, note: `passed to ${name}()` };
        if (t.origin === "source") {
          if (!scope.summary) report(s.ruleId, s.line, [...t.trace, into, ...s.trace]);
        } else if (scope.summary && scope.summary.length < 20) scope.summary.push({ ...s, param: t.origin, trace: [...t.trace, into, ...s.trace] });
      }
  };

  /** `if (!allowed.has(x)) return` and similar: x has been checked from here on. */
  const guarded = (test: AnyNode): string[] => {
    const names: string[] = [];
    walk(test, (n) => {
      if (!isCall(n)) return;
      const callee = unwrap(n.callee)!;
      const method = callee.property?.name;
      if (/^(test|includes|has|hasOwn|hasOwnProperty)$/.test(method ?? "") && n.arguments.length) names.push(dotted(n.arguments[n.arguments.length - 1]));
      else if (/^(startsWith|match)$/.test(method ?? "")) names.push(dotted(callee.object));
      else if (/^(is|assert|validate)[A-Z]/.test(lastPart(dotted(callee))) && n.arguments.length) names.push(dotted(n.arguments[0]));
    });
    return names.filter(Boolean);
  };
  const exits = (n: AnyNode | null): boolean => {
    if (!n) return false;
    if (n.type === "ReturnStatement" || n.type === "ThrowStatement" || n.type === "ContinueStatement") return true;
    if (n.type === "BlockStatement") return n.body.some(exits);
    return false;
  };

  const run = (node: AnyNode | null | undefined, scope: Scope): void => {
    if (!node) return;
    if (isFunction(node)) {
      // A nested function sees the outer variables; its own parameters shadow them.
      const inner: Scope = { env: new Map(scope.env), summary: scope.summary };
      node.params.forEach((p: AnyNode) => bindParam(p, inner.env));
      run(node.body, inner);
      return;
    }
    switch (node.type) {
      case "VariableDeclarator":
        run(node.init, scope);
        bind(node.id, taintOf(node.init, scope.env), scope.env, lineOf(node));
        return;
      case "AssignmentExpression": {
        run(node.right, scope);
        const t = taintOf(node.right, scope.env);
        if (node.operator === "=") {
          if (node.left.type === "Identifier") bind(node.left, t, scope.env, lineOf(node));
        } else if (t && node.left.type === "Identifier") bind(node.left, t, scope.env, lineOf(node), `appended to ${node.left.name}`);
        return;
      }
      case "ForOfStatement": {
        run(node.right, scope);
        const t = taintOf(node.right, scope.env);
        if (node.left.type === "VariableDeclaration") bind(node.left.declarations[0].id, t, scope.env, lineOf(node));
        run(node.body, scope);
        return;
      }
      case "IfStatement": {
        run(node.test, scope);
        const names = guarded(node.test);
        const before = names.map((n) => [n, scope.env.get(n)] as const);
        const negative = exits(node.consequent);
        if (!negative) names.forEach((n) => scope.env.delete(n));
        run(node.consequent, scope);
        if (!negative) for (const [n, t] of before) if (t) scope.env.set(n, t);
        run(node.alternate, scope);
        if (negative) names.forEach((n) => scope.env.delete(n));
        return;
      }
      case "CallExpression":
      case "OptionalCallExpression":
      case "NewExpression":
        for (const c of childrenOf(node)) run(c, scope);
        checkCall(node, scope);
        return;
      default:
        for (const c of childrenOf(node)) run(c, scope);
    }
  };

  /** Request objects arrive destructured in many handlers: `({ query }, res) =>`. */
  const bindParam = (p: AnyNode, env: Env) => {
    const names: string[] = [];
    walk(p, (n) => {
      if (n.type === "Identifier") names.push(n.name);
      if (/^TS|Type/.test(n.type)) return false;
    });
    names.forEach((n) => env.delete(n));
    if (p.type !== "ObjectPattern") return;
    for (const prop of p.properties) {
      const key = prop.key?.name;
      const reqLike = p.properties.every((q: AnyNode) => REQUEST_PROPS.has(q.key?.name) || ["user", "session", "method", "path", "ip"].includes(q.key?.name));
      if (reqLike && (key === "query" || key === "body" || key === "params"))
        bind(prop.value, { origin: "source", trace: [{ line: lineOf(prop), note: `${key} comes from the request` }] }, env, lineOf(prop), `${key} comes from the request`);
    }
  };

  // Pass 1: summaries. Repeated once so a helper that calls another helper is covered.
  const named: { name: string; fn: AnyNode }[] = [];
  walk(ast, (n, up) => {
    if (isFunction(n)) {
      const name = functionName(n, up[up.length - 1]);
      if (name !== "anonymous") named.push({ name, fn: n });
    }
  });
  for (let round = 0; round < 2; round++)
    for (const { name, fn } of named) {
      const env: Env = new Map();
      fn.params.forEach((p: AnyNode, i: number) => {
        const target = p.type === "AssignmentPattern" ? p.left : p;
        const label = target.type === "Identifier" ? target.name : "argument";
        // A parameter called `req` is a request object, not a value.
        if (!REQUEST_ROOT.test(label)) bind(target, { origin: i, trace: [] }, env, lineOf(fn), `received as ${label}`);
      });
      const summary: ParamSink[] = [];
      run(fn.body, { env, summary });
      const unique = new Map(summary.map((s) => [`${s.param}:${s.ruleId}:${s.line}`, s]));
      if (unique.size) summaries.set(name, [...unique.values()]);
    }

  // Pass 2: real request data.
  run(ast.program, { env: new Map() });
  return findings;
}
