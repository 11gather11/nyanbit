import { TEST_FILE, FUNCTIONS, identifier, property } from "../ast.js";

const LOOPS = new Set(["ForStatement", "WhileStatement", "DoWhileStatement"]);
function enclosingLoop(node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (FUNCTIONS.has(parent.type)) return undefined;
    if (LOOPS.has(parent.type)) return parent;
  }
  return undefined;
}

function isCounterLoop(loop) {
  const { test, update } = loop;
  if (loop.type !== "ForStatement" || test?.type !== "BinaryExpression") return false;
  return (
    ["<", "<=", ">", ">="].includes(test.operator) &&
    update?.type === "UpdateExpression" &&
    identifier(update.argument) !== undefined &&
    identifier(test.left) === identifier(update.argument) &&
    (identifier(test.right) !== undefined || typeof test.right.value === "number")
  );
}

export default {
  meta: {
    type: "problem",
    messages: {
      poll: "手動のポーリングです。完了を示すイベントや Promise を待つか、vi.waitFor または expect.poll を使ってください。",
    },
  },
  create(context) {
    if (!TEST_FILE.test(context.filename)) return {};

    const pollingLoops = new Set();
    const searches = new Set();
    return {
      AwaitExpression(node) {
        const { argument } = node;
        const loop = enclosingLoop(node);
        if (!loop) return;
        if ((loop.type === "ForStatement" && !loop.test) || loop.test?.value === true) {
          pollingLoops.add(loop);
          return;
        }
        if (argument.type !== "CallExpression") return;
        if (
          identifier(argument.callee.object) !== "Promise" ||
          property(argument.callee) !== "resolve"
        )
          return;
        pollingLoops.add(loop);
      },
      "IfStatement > BreakStatement, IfStatement > ReturnStatement, IfStatement > BlockStatement > BreakStatement, IfStatement > BlockStatement > ReturnStatement"(
        node,
      ) {
        const loop = enclosingLoop(node);
        if (loop) searches.add(loop);
      },
      "Program:exit"() {
        for (const loop of pollingLoops) {
          if (!isCounterLoop(loop) || searches.has(loop)) {
            context.report({ node: loop, messageId: "poll" });
          }
        }
      },
    };
  },
};
