import { parse, type ParserPlugin } from "@babel/parser";

/**
 * A Babel node, typed loosely. The walkers below handle every node kind the same
 * way, which Babel's 250-member union makes impossible to express.
 */
export interface AnyNode {
  type: string;
  loc?: { start: { line: number; column: number }; end: { line: number; column: number } } | null;
  [key: string]: any;
}

/** Parse JS/TS/JSX/TSX/Flow. Returns null when the source is too broken to analyse. */
export function parseModule(path: string, source: string): AnyNode | null {
  const ts = /\.[mc]?tsx?$/.test(path);
  const jsx = !/\.[mc]?ts$/.test(path);
  const plugins: ParserPlugin[] = ["decorators-legacy"];
  if (ts) plugins.push("typescript");
  else plugins.push("flow");
  if (jsx) plugins.push("jsx");
  try {
    return parse(source, {
      sourceType: "unambiguous",
      allowReturnOutsideFunction: true,
      allowAwaitOutsideFunction: true,
      allowUndeclaredExports: true,
      errorRecovery: true,
      plugins,
    });
  } catch {
    return null;
  }
}

const SKIP = new Set(["loc", "start", "end", "range", "extra", "leadingComments", "trailingComments", "innerComments", "tokens", "errors", "comments"]);

export function childrenOf(node: AnyNode): AnyNode[] {
  const out: AnyNode[] = [];
  for (const key of Object.keys(node)) {
    if (SKIP.has(key)) continue;
    const v = node[key];
    if (Array.isArray(v)) {
      for (const c of v) if (c && typeof c.type === "string") out.push(c);
    } else if (v && typeof v.type === "string") out.push(v);
  }
  return out;
}

/** Depth-first walk. `ancestors` is innermost-last; return false to skip children. */
export function walk(root: AnyNode, visit: (n: AnyNode, ancestors: AnyNode[]) => boolean | void): void {
  const stack: AnyNode[] = [];
  const go = (n: AnyNode) => {
    if (visit(n, stack) === false) return;
    stack.push(n);
    for (const c of childrenOf(n)) go(c);
    stack.pop();
  };
  go(root);
}

export const isFunction = (n: AnyNode | null | undefined): boolean =>
  !!n &&
  (n.type === "FunctionDeclaration" ||
    n.type === "FunctionExpression" ||
    n.type === "ArrowFunctionExpression" ||
    n.type === "ObjectMethod" ||
    n.type === "ClassMethod" ||
    n.type === "ClassPrivateMethod");

export const isLoop = (n: AnyNode): boolean =>
  n.type === "ForStatement" || n.type === "ForInStatement" || n.type === "ForOfStatement" || n.type === "WhileStatement" || n.type === "DoWhileStatement";

export const lineOf = (n: AnyNode): number => n.loc?.start.line ?? 1;

/** Strip wrappers that do not change the value: `await x`, `x as T`, `x!`, `(x)`. */
export function unwrap(n: AnyNode | null | undefined): AnyNode | null {
  let cur = n ?? null;
  while (
    cur &&
    (cur.type === "AwaitExpression" ||
      cur.type === "TSAsExpression" ||
      cur.type === "TSSatisfiesExpression" ||
      cur.type === "TSNonNullExpression" ||
      cur.type === "TypeCastExpression" ||
      cur.type === "ParenthesizedExpression" ||
      cur.type === "ChainExpression")
  )
    cur = (cur.argument ?? cur.expression) as AnyNode;
  return cur;
}

/** `a.b.c` for a member chain, "" when a part is computed. Calls keep their callee: `db().query`. */
export function dotted(node: AnyNode | null | undefined): string {
  const n = unwrap(node);
  if (!n) return "";
  if (n.type === "Identifier") return n.name;
  if (n.type === "ThisExpression") return "this";
  if (n.type === "Super") return "super";
  if (n.type === "MemberExpression" || n.type === "OptionalMemberExpression") {
    const obj = dotted(n.object);
    const prop = n.computed ? (n.property.type === "StringLiteral" ? n.property.value : "") : (n.property.name ?? n.property.id?.name ?? "");
    return obj && prop ? `${obj}.${prop}` : prop ? `?.${prop}` : "";
  }
  if (n.type === "CallExpression" || n.type === "OptionalCallExpression" || n.type === "NewExpression") {
    const callee = dotted(n.callee);
    return callee ? `${callee}()` : "";
  }
  return "";
}

export const isCall = (n: AnyNode | null | undefined): boolean => n?.type === "CallExpression" || n?.type === "OptionalCallExpression";
export const lastPart = (name: string) => name.slice(name.lastIndexOf(".") + 1);

export function functionName(fn: AnyNode, parent?: AnyNode): string {
  if (fn.id?.name) return fn.id.name;
  if (fn.key?.name) return fn.key.name;
  if (parent?.type === "VariableDeclarator" && parent.id.type === "Identifier") return parent.id.name;
  if (parent?.type === "AssignmentExpression") return lastPart(dotted(parent.left)) || "anonymous";
  if ((parent?.type === "ObjectProperty" || parent?.type === "ClassProperty") && parent.key?.name) return parent.key.name;
  return "anonymous";
}

/** Cyclomatic complexity of one function; nested functions are counted on their own. */
export function complexityOf(fn: AnyNode): number {
  let score = 1;
  walk(fn, (n) => {
    if (n !== fn && isFunction(n)) return false;
    if (isLoop(n) || n.type === "IfStatement" || n.type === "ConditionalExpression" || n.type === "CatchClause") score++;
    else if (n.type === "SwitchCase" && n.test) score++;
    else if (n.type === "LogicalExpression") score++;
  });
  return score;
}
