import { TEST_FILE, GLOBALS, FUNCTIONS, identifier, property } from "../ast.js";

const TIMER_NAMES = new Set(["setTimeout", "setInterval", "setImmediate"]);
const TIMER_MODULES = new Set(["node:timers/promises", "timers/promises"]);
function isCallbackTimer(node) {
  return (
    TIMER_NAMES.has(identifier(node)) ||
    (GLOBALS.has(identifier(node?.object)) && TIMER_NAMES.has(property(node)))
  );
}

function isInsidePromiseExecutor(node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (!FUNCTIONS.has(parent.type)) continue;
    return (
      parent.parent?.type === "NewExpression" &&
      identifier(parent.parent.callee) === "Promise" &&
      parent.parent.arguments[0] === parent
    );
  }
  return false;
}

export default {
  meta: {
    type: "problem",
    messages: {
      wait: "実時間のスリープです。完了を示すイベントや Promise を待つか、偽の時計を進めてください。",
    },
  },
  create(context) {
    if (!TEST_FILE.test(context.filename)) return {};

    const imports = new Set();
    const namespaces = new Set();
    const report = (node) => context.report({ node, messageId: "wait" });
    return {
      Program(node) {
        for (const statement of node.body) {
          if (statement.type !== "ImportDeclaration" || !TIMER_MODULES.has(statement.source.value))
            continue;
          for (const specifier of statement.specifiers) {
            if (specifier.type !== "ImportSpecifier") namespaces.add(specifier.local.name);
            else if (TIMER_NAMES.has(identifier(specifier.imported) ?? specifier.imported.value)) {
              imports.add(specifier.local.name);
            }
          }
        }
      },
      NewExpression(node) {
        if (identifier(node.callee) === "Promise" && isCallbackTimer(node.arguments[0]))
          report(node);
      },
      CallExpression(node) {
        const { callee } = node;
        if (
          property(callee) === "waitForTimeout" ||
          (identifier(callee.object) === "scheduler" && property(callee) === "wait") ||
          imports.has(identifier(callee)) ||
          (namespaces.has(identifier(callee.object)) && TIMER_NAMES.has(property(callee))) ||
          (isCallbackTimer(callee) && isInsidePromiseExecutor(node))
        ) {
          report(callee);
        }
      },
    };
  },
};
