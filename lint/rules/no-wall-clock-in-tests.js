import { TEST_FILE, GLOBALS, pathOf } from "../ast.js";

const clock = new Set([
  "Date",
  "Date.now",
  "performance.now",
  "process.hrtime",
  "process.hrtime.bigint",
]);
export default {
  meta: {
    type: "problem",
    messages: { clock: "実時計の代わりに固定時刻やイベントの順序で検証してください。" },
  },
  create(context) {
    if (!TEST_FILE.test(context.filename)) return {};
    function check(node) {
      const path = pathOf(node.callee);
      if (GLOBALS.has(path[0])) path.shift();
      if (node.type === "NewExpression" && node.arguments.length) return;
      if (clock.has(path.join("."))) context.report({ node, messageId: "clock" });
    }
    return { CallExpression: check, NewExpression: check };
  },
};
