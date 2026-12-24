import { TEST_FILE, identifier, property } from "../ast.js";

export default {
  meta: {
    type: "problem",
    messages: { frame: "描画フレームや遷移の終了ではなく、操作後の状態を待ってください。" },
  },
  create(context) {
    if (!TEST_FILE.test(context.filename)) return {};
    return {
      NewExpression(node) {
        const executor = node.arguments[0];
        if (
          identifier(node.callee) === "Promise" &&
          (identifier(executor) ?? property(executor)) === "requestAnimationFrame"
        )
          context.report({ node, messageId: "frame" });
      },
      CallExpression(node) {
        const name = identifier(node.callee) ?? property(node.callee);
        if (
          name === "addEventListener" &&
          ["transitionend", "animationend", "transitioncancel"].includes(node.arguments[0]?.value)
        ) {
          context.report({ node, messageId: "frame" });
        }
        if (name !== "requestAnimationFrame") return;
        for (let p = node.parent; p; p = p.parent) {
          if (p.type === "NewExpression" && identifier(p.callee) === "Promise") {
            context.report({ node, messageId: "frame" });
            return;
          }
        }
      },
    };
  },
};
