import { FUNCTIONS, TEST_NAMES, pathOf } from "../ast.js";

export default {
  meta: {
    type: "problem",
    messages: { loop: "ループでテストを登録せず、ケースを .each に渡してください。" },
  },
  create(context) {
    if (!/\.test\.[cm]?[jt]sx?$/u.test(context.filename)) return {};
    return {
      CallExpression(node) {
        const [root, method] = pathOf(node.callee);
        if (!TEST_NAMES.has(root) || method === "each" || method === "for") return;
        for (let p = node.parent; p; p = p.parent) {
          if (FUNCTIONS.has(p.type)) return;
          if (/^(?:For(?:In|Of)?|While|DoWhile)Statement$/u.test(p.type)) {
            context.report({ node, messageId: "loop" });
            return;
          }
        }
      },
    };
  },
};
