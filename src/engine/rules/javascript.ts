import type { RawFinding } from "../types";
import { type AnyNode, complexityOf, dotted, functionName, isCall, isFunction, isLoop, lastPart, lineOf, parseModule, unwrap, walk } from "../ast/parse";
import { analyzeTaint } from "../ast/taint";

const SECRET_NAME = /(token|secret|password|passwd|otp|nonce|salt|session_?id|api_?key|csrf|reset_?code|verification_?code)/i;
const PASSWORD_NAME = /(password|passwd|signature|hmac|token|secret)/i;
const REMOTE_METHOD =
  /^(query|execute|findOne|findById|findUnique|findFirst|findMany|find|findAll|save|create|insert|insertOne|update|updateOne|upsert|delete|deleteOne|get|post|put|patch|request|send|fetch|count|aggregate)$/;
const REMOTE_OBJECT = /(^|\.)(db|pool|client|conn|connection|prisma|knex|sequelize|mongoose|repo|repository|model|axios|got|api|supabase|redis|tx|trx|http)(\.|$|\(\))|(^|\.)[A-Z]\w*$|Repository|Service|Client/;
const SYNC_IO = /^(readFileSync|writeFileSync|appendFileSync|readdirSync|statSync|existsSync|copyFileSync|execSync|spawnSync|execFileSync|pbkdf2Sync|scryptSync|gzipSync|gunzipSync)$/;
const COMPLEXITY_LIMIT = 15;
const NESTING_LIMIT = 5;

export interface FunctionMetric {
  name: string;
  line: number;
  lines: number;
  complexity: number;
}

export interface JsAnalysis {
  findings: RawFinding[];
  functions: FunctionMetric[];
  /** Import specifiers with the line they appear on. */
  imports: string[];
}

const contains = (root: AnyNode, test: (n: AnyNode) => boolean): boolean => {
  let found = false;
  walk(root, (n) => {
    if (found) return false;
    if (test(n)) found = true;
  });
  return found;
};

/** False when every await sits in a try block that has a catch, so the promise settles quietly. */
const canReject = (fn: AnyNode): boolean => {
  let exposed = false;
  walk(fn.body, (n, up) => {
    if (n !== fn.body && isFunction(n)) return false;
    if (n.type === "AwaitExpression" && !up.some((a, i) => a.type === "TryStatement" && a.handler && a.block === (up[i + 1] ?? n))) exposed = true;
  });
  return exposed;
};

const isRequestHandler = (fn: AnyNode): boolean => {
  const [a, b] = fn.params.map((p: AnyNode) => (p.type === "Identifier" ? p.name : ""));
  return (/^(req|request|_req)$/.test(a ?? "") && /^(res|response|reply)$/.test(b ?? "")) || (/^(ctx|c)$/.test(a ?? "") && /^(next)$/.test(b ?? ""));
};

/** `(a+)+`, `(.*)*`, `(\w+\s?)*`: an unbounded group whose body is itself unbounded and can match the same text two ways. */
export function hasNestedQuantifier(pattern: string): boolean {
  const src = pattern.replace(/\\\\/g, "").replace(/\[(?:\\.|[^\]\\])*\]/g, "C");
  for (const m of src.matchAll(/\((?:\?:|\?<\w+>)?((?:\\.|[^()\\])*)\)(?:[*+]|\{\d+,\})/g)) {
    const body = m[1];
    if (/\|/.test(body)) continue;
    const atoms = [...body.matchAll(/(\\.|[^\\*+?{}])([*+]|\{\d+,\}|\?)?/g)].map((a) => ({ atom: a[1], q: a[2] ?? "" }));
    const required = atoms.filter((a) => !/[*?]/.test(a.q));
    const unbounded = atoms.filter((a) => /[*+]|,\}/.test(a.q));
    // Ambiguous only when nothing else is required between two repetitions.
    if (unbounded.length && required.every((a) => a === unbounded[0])) return true;
  }
  return false;
}

export function analyzeJs(file: string, source: string): JsAnalysis | null {
  const ast = parseModule(file, source);
  if (!ast) return null;
  const lines = source.split("\n");
  const findings: RawFinding[] = [];
  const functions: FunctionMetric[] = [];
  const imports: string[] = [];
  const text = (n: number) => (lines[n - 1] ?? "").trim();
  const add = (ruleId: string, node: AnyNode, message: string, extra: Partial<RawFinding> = {}) =>
    findings.push({ ruleId, file, line: lineOf(node), message, evidence: text(lineOf(node)), ...extra });

  const asyncFns = new Set<string>();
  walk(ast, (n, up) => {
    if (isFunction(n) && n.async && !n.generator && canReject(n)) asyncFns.add(functionName(n, up[up.length - 1]));
  });
  asyncFns.delete("anonymous");
  /** Text written out in this file, such as a theme script. Nobody else can change it. */
  const isFixed = (n: AnyNode | null | undefined) => n?.type === "StringLiteral" || (n?.type === "TemplateLiteral" && !n.expressions.length);
  const fixed = new Set<string>();
  for (const s of ast.program.body as AnyNode[]) {
    const d = s.type === "ExportNamedDeclaration" ? s.declaration : s;
    if (d?.type === "VariableDeclaration" && d.kind === "const") for (const v of d.declarations) if (v.id.type === "Identifier" && isFixed(v.init)) fixed.add(v.id.name);
  }

  walk(ast.program, (n, up) => {
    const parent = up[up.length - 1];
    switch (n.type) {
      case "ImportDeclaration":
      case "ExportAllDeclaration":
      case "ExportNamedDeclaration":
        if (n.source) imports.push(n.source.value);
        break;
      case "ImportExpression":
        if (n.source?.type === "StringLiteral") imports.push(n.source.value);
        break;
      case "DebuggerStatement":
        add("code.debug-left", n, "A debugger statement stops execution whenever developer tools are open.");
        break;
      case "IfStatement":
      case "WhileStatement": {
        const t = unwrap(n.test)!;
        const parenthesised = n.test.extra?.parenthesized; // `if ((m = re.exec(s)))` is a deliberate idiom
        if (t.type === "AssignmentExpression" && t.operator === "=" && !parenthesised && n.type === "IfStatement")
          add("js.assign-in-condition", n, `This assigns to ${dotted(t.left) || "the left side"} instead of comparing it, so the branch depends on the assigned value.`);
        break;
      }
      case "BinaryExpression":
        if (/^([!=]==?|[<>]=?)$/.test(n.operator)) {
          const l = dotted(n.left);
          // `x !== x` is the classic NaN test.
          if (l && !l.startsWith("?.") && !l.includes("()") && l === dotted(n.right) && n.operator !== "!==" && n.operator !== "!=") add("js.self-compare", n, `Both sides are ${l}, so the result is always the same.`);
          if (/^[!=]==?$/.test(n.operator)) {
            const names = [n.left, n.right].map((s) => lastPart(dotted(s)));
            const literal = [n.left, n.right].some((s) => /Literal$/.test(s.type) || s.type === "UnaryExpression" || dotted(s) === "undefined");
            // FieldType.SIGNATURE is a label being checked, not a secret.
            const constant = names.some((x) => x && /^[A-Z][A-Z0-9_]*$/.test(x));
            if (!literal && !constant && names.every(Boolean) && names.some((x) => /^(signature|hmac|digest|expected_?signature|computed_?(signature|hmac|hash))$/i.test(x)))
              add("js.timing-compare", n, `${names[0]} and ${names[1]} are compared one character at a time, and the time taken reveals how much matched.`);
          }
        }
        break;
      case "CatchClause":
        if (n.body.body.length === 0 && !(n.body.innerComments?.length > 0)) add("js.empty-catch", n, "This catch block is empty, so the failure disappears without a log line.");
        break;
      case "RegExpLiteral":
        if (hasNestedQuantifier(n.pattern)) add("js.regex-backtracking", n, "A repeated group holds another repetition, so a near-match takes exponential time to reject.");
        break;
      case "BlockStatement":
      case "Program": {
        const at = n.body.findIndex((s: AnyNode) => s.type === "ReturnStatement" || s.type === "ThrowStatement");
        const dead = at >= 0 ? n.body.slice(at + 1).find((s: AnyNode) => s.type !== "FunctionDeclaration" && s.type !== "EmptyStatement" && s.type !== "BreakStatement" && !/^TS|^Export|ClassDeclaration/.test(s.type) && !(s.type === "VariableDeclaration" && s.kind === "var")) : null;
        if (dead) add("js.unreachable", dead, `Nothing runs this line: the block already left at line ${lineOf(n.body[at])}.`);
        break;
      }
      case "JSXAttribute":
        if (n.name.name === "dangerouslySetInnerHTML") {
          const obj = n.value?.expression;
          const html = obj?.type === "ObjectExpression" ? obj.properties[0]?.value : obj;
          const u = unwrap(html);
          const safe = !u || isFixed(u) || (u.type === "Identifier" && fixed.has(u.name)) || (isCall(u) && /sanitize|escape|purify|safe|JSON\.stringify|highlight/i.test(dotted(u.callee)));
          if (!safe) add("js.unsafe-html", n, "dangerouslySetInnerHTML renders this value as markup. Nothing here shows that it was sanitised.");
        }
        break;
      case "AssignmentExpression":
        if (/(^|\.)(innerHTML|outerHTML)$/.test(dotted(n.left)) || n.left.property?.name === "innerHTML") {
          const u = unwrap(n.right)!;
          const dynamic = u.type === "TemplateLiteral" ? u.expressions.length > 0 : u.type !== "StringLiteral" && !(isCall(u) && /sanitize|escape|purify/i.test(dotted(u.callee)));
          if (dynamic) add("js.unsafe-html", n, "Assigning to innerHTML parses the value as markup, scripts included.");
        }
        if (/NODE_TLS_REJECT_UNAUTHORIZED$/.test(dotted(n.left)) && /^0?$/.test(String(n.right.value ?? "x"))) add("js.tls-disabled", n, "This turns off certificate checks for the whole process.");
        break;
      case "ObjectProperty": {
        const key = n.key?.name ?? n.key?.value;
        if (key === "rejectUnauthorized" && n.value?.value === false) add("js.tls-disabled", n, "rejectUnauthorized: false accepts any certificate, including an attacker's.");
        if (key === "credentials" && n.value?.value === true && parent?.type === "ObjectExpression") {
          const origin = parent.properties.find((p: AnyNode) => p.key?.name === "origin")?.value;
          if (origin && (origin.value === "*" || origin.value === true)) add("js.cors-any-origin", n, "Every website may send requests with this visitor's cookies and read the answer.");
        }
        break;
      }
    }

    if (isCall(n) || n.type === "NewExpression") {
      const name = dotted(n.callee);
      const method = lastPart(name) || (n.callee.property?.name ?? "");
      const args = n.arguments as AnyNode[];
      const arg0 = unwrap(args[0]);
      if ((name === "require" || n.callee.type === "Import") && arg0?.type === "StringLiteral") imports.push(arg0.value);

      if ((name === "eval" && isCall(n)) || (name === "Function" && n.type === "NewExpression")) {
        const code = unwrap(args[args.length - 1]);
        if (code && code.type !== "StringLiteral" && !(code.type === "TemplateLiteral" && !code.expressions.length)) add("js.eval", n, `${name} runs whatever string it is given.`);
      }
      if (name === "Math.random") {
        const owner = [...up].reverse().find((a) => a.type === "VariableDeclarator" || a.type === "AssignmentExpression" || a.type === "ObjectProperty" || isFunction(a));
        const label = !owner ? "" : isFunction(owner) ? functionName(owner, up[up.indexOf(owner) - 1]) : owner.type === "VariableDeclarator" ? dotted(owner.id) : owner.type === "ObjectProperty" ? (owner.key?.name ?? "") : lastPart(dotted(owner.left));
        if (SECRET_NAME.test(label)) add("js.insecure-random", n, `${label} is built from Math.random, whose output can be predicted.`);
      }
      if (method === "createHash" && arg0?.type === "StringLiteral" && /^(md5|sha-?1)$/i.test(arg0.value)) {
        const stmt = [...up].reverse().find((a) => /Statement$|Declaration$/.test(a.type)) ?? n;
        const near = lines.slice(lineOf(stmt) - 1, (stmt.loc?.end.line ?? lineOf(stmt))).join("\n");
        const fn = [...up].reverse().find(isFunction);
        if (PASSWORD_NAME.test(near) || (fn && PASSWORD_NAME.test(functionName(fn, up[up.indexOf(fn) - 1])))) add("js.weak-hash", n, `${arg0.value.toUpperCase()} is too fast to protect a password and too weak to sign with.`);
      }
      if (/^(jwt|jsonwebtoken)\.verify$/.test(name) && args[2]?.type === "ObjectExpression") {
        const alg = args[2].properties.find((p: AnyNode) => p.key?.name === "algorithms")?.value;
        if (alg?.type === "ArrayExpression" && alg.elements.some((e: AnyNode) => /^none$/i.test(e?.value ?? ""))) add("js.jwt-unverified", n, "The algorithms list accepts \"none\", so a token without a signature passes.");
      }
      if (/^(jwt|jsonwebtoken)\.decode$/.test(name)) {
        const fn = [...up].reverse().find(isFunction);
        if (!contains(ast.program, (x) => isCall(x) && /(^|\.)(verify|jwtVerify)$/.test(dotted(x.callee))) && fn) add("js.jwt-unverified", n, "jwt.decode reads the token without checking its signature, and nothing in this file verifies it.");
      }
      if (name === "RegExp" && arg0?.type === "StringLiteral" && hasNestedQuantifier(arg0.value)) add("js.regex-backtracking", n, "A repeated group holds another repetition, so a near-match takes exponential time to reject.");

      if (method === "forEach" && isFunction(arg0) && arg0!.async && contains(arg0!.body, (x) => x.type === "AwaitExpression")) add("js.async-foreach", n, "forEach does not wait for this async callback. Code after it runs before the work is done, and a rejection is unhandled.");
      if (/^(React\.)?use(Layout)?Effect$/.test(name) && isFunction(arg0) && arg0!.async) add("js.async-effect", n, "The effect returns a promise, so React cannot run a cleanup function.");
      if (method === "reduce" && isFunction(arg0) && arg0!.params[0]?.type === "Identifier") {
        const acc = arg0!.params[0].name;
        const body = arg0!.body.type === "BlockStatement" ? arg0!.body.body.find((s: AnyNode) => s.type === "ReturnStatement")?.argument : arg0!.body;
        const u = unwrap(body);
        const parts = u?.type === "ObjectExpression" ? u.properties : u?.type === "ArrayExpression" ? u.elements : [];
        if (parts.some((p: AnyNode) => p?.type === "SpreadElement" && dotted(p.argument) === acc)) add("js.spread-in-reduce", n, `Every step copies all of ${acc}, so the work grows with the square of the input.`);
      }
      if (/^(it|test|describe|context)\.only$/.test(name)) add("test.focused", n, `${name} skips every other test in the run.`);

      if (parent?.type === "ExpressionStatement" && isCall(n) && asyncFns.has(name.replace(/^this\./, ""))) {
        const fn = [...up].reverse().find(isFunction);
        // Top-level `main()` in a script is a common entry point.
        if (fn) add("js.floating-promise", n, `${name} is async, but nothing waits for it or handles its failure.`);
      }
      if (SYNC_IO.test(method)) {
        const handler = up.find((a) => isFunction(a) && isRequestHandler(a));
        if (handler) add("js.sync-io-in-handler", n, `${method} blocks the event loop while this request handler runs.`);
      }
      if (isCall(n) && SQLISH.test(method) && arg0) {
        const dynamic = arg0.type === "TemplateLiteral" ? arg0.expressions.map((e: AnyNode) => e) : arg0.type === "BinaryExpression" ? [arg0] : [];
        const raw = lines.slice(lineOf(arg0) - 1, arg0.loc?.end.line ?? lineOf(arg0)).join("\n");
        const risky = dynamic.some((e: AnyNode) => {
          const id = lastPart(dotted(e));
          if (e.type === "BinaryExpression") return /[`"']\s*\+|\+\s*[A-Za-z_$]/.test(raw);
          return !/^[A-Z][A-Z0-9_]*$/.test(id) && !isCall(unwrap(e));
        });
        if (risky && /\b(select\s.+\sfrom|insert\s+into|update\s+\S+\s+set|delete\s+from)\b/is.test(raw)) add("js.dynamic-sql", n, "Variables are placed directly in the SQL text instead of being passed as parameters.");
      }
    }

    if (n.type === "AwaitExpression") {
      const fnAt = up.findLastIndex(isFunction);
      const loop = up.slice(fnAt + 1).find((a) => isLoop(a) && !(a.type === "ForOfStatement" && a.await));
      const call = unwrap(n.argument);
      if (loop && isCall(call)) {
        const inHeader = loop.right && lineOf(loop.right) === lineOf(n) && contains(loop.right, (x) => x === n);
        const name = dotted(call!.callee);
        const method = lastPart(name) || (call!.callee.property?.name ?? "");
        const object = name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : "";
        const remote = name === "fetch" || name === "axios" || (REMOTE_METHOD.test(method) && REMOTE_OBJECT.test(object));
        // Polling and paging loops depend on the previous answer.
        const paging = loop.type === "WhileStatement" || loop.type === "DoWhileStatement" || (loop.type === "ForStatement" && !loop.test);
        if (remote && !inHeader && !paging) add("js.query-in-loop", n, `${name || method} is awaited once per pass, so the time grows with the number of items. If the order does not matter, batch it.`);
      }
    }

    if (isFunction(n)) {
      const name = functionName(n, parent);
      const start = lineOf(n);
      const complexity = complexityOf(n);
      functions.push({ name, line: start, lines: (n.loc?.end.line ?? start) - start + 1, complexity });
      if (complexity > COMPLEXITY_LIMIT) add("code.complex-function", n, `${name === "anonymous" ? "This function" : name} has ${complexity} independent paths; ${COMPLEXITY_LIMIT} is a common limit.`);
      let deepest: AnyNode | null = null;
      let max = 0;
      walk(n.body, (x, inner) => {
        if (isFunction(x)) return false;
        const elseIf = x.type === "IfStatement" && inner[inner.length - 1]?.type === "IfStatement" && inner[inner.length - 1].alternate === x;
        if (!elseIf && (isLoop(x) || x.type === "IfStatement" || x.type === "SwitchStatement" || x.type === "TryStatement")) {
          const depth = inner.filter((a, i) => (isLoop(a) || a.type === "IfStatement" || a.type === "SwitchStatement" || a.type === "TryStatement") && !(a.type === "IfStatement" && inner[i - 1]?.type === "IfStatement" && inner[i - 1].alternate === a)).length + 1;
          if (depth > max) [max, deepest] = [depth, x];
        }
      });
      if (max >= NESTING_LIMIT && deepest) add("code.deep-nesting", deepest, `This block sits ${max} levels deep inside ${name === "anonymous" ? "the function" : name}.`);
    }
  });

  const taint = analyzeTaint(file, ast, lines);
  // A proven data flow makes the general "assembled from variables" warning redundant.
  const proven = new Set(taint.map((f) => f.line));
  const all = [...taint, ...findings.filter((f) => !((f.ruleId === "js.dynamic-sql" || f.ruleId === "js.eval") && proven.has(f.line)))];
  return { findings: dedupe(all), functions, imports };
}

const SQLISH = /^(query|execute|raw|run|all|get|exec|prepare|\$queryRawUnsafe|\$executeRawUnsafe)$/;

const dedupe = (list: RawFinding[]) => [...new Map(list.map((f) => [`${f.ruleId}:${f.line}`, f])).values()];
