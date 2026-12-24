export const TEST_FILE =
  /(?:\.(?:test|spec|test-fixture)\.[cm]?[jt]sx?$|(?:^|\/)apps\/learn\/e2e\/)/u;
export const GLOBALS = new Set(["globalThis", "window", "global", "self"]);
export const FUNCTIONS = new Set([
  "ArrowFunctionExpression",
  "FunctionExpression",
  "FunctionDeclaration",
]);

export function identifier(node) {
  return node?.type === "Identifier" ? node.name : undefined;
}

export function property(node) {
  if (node?.type !== "MemberExpression") return undefined;
  return node.computed ? node.property.value : identifier(node.property);
}

export function pathOf(node) {
  if (node.type === "MemberExpression") return [...pathOf(node.object), property(node)];
  if (node.type === "CallExpression") return pathOf(node.callee);
  if (["ChainExpression", "TSAsExpression", "TSNonNullExpression"].includes(node.type))
    return pathOf(node.expression);
  return [identifier(node)];
}

export const TEST_NAMES = new Set(["it", "test", "describe", "suite"]);
