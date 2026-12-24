const effects = new Set(["useEffect", "useLayoutEffect", "useInsertionEffect"]);
const functions = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

export default {
  meta: {
    type: "problem",
    messages: {
      sync: "Effect 内の同期的な更新です。派生値は描画中に計算し、操作による変更はイベントハンドラで行ってください。外部同期なら直前の oxlint-disable-next-line に同期対象と理由を記してください。",
    },
  },
  create(context) {
    const reported = new WeakSet();
    function check(node) {
      let callback = node.parent;
      while (callback && !functions.has(callback.type)) callback = callback.parent;
      const call = callback?.parent;
      if (call?.type !== "CallExpression" || call.arguments[0] !== callback || reported.has(call))
        return;
      const { callee } = call;
      const name =
        callee.type === "MemberExpression" && !callee.computed ? callee.property : callee;
      if (name.type !== "Identifier" || !effects.has(name.name)) return;
      reported.add(call);
      context.report({ node: call, messageId: "sync" });
    }
    return {
      CallExpression(node) {
        if (
          node.callee.type === "Identifier" &&
          /^(?:set(?!Timeout$|Interval$|Immediate$)[A-Z]|dispatch$)/u.test(node.callee.name)
        )
          check(node);
      },
      AssignmentExpression(node) {
        const { left, right } = node;
        if (
          left.type === "MemberExpression" &&
          !left.computed &&
          left.property.name === "current" &&
          right.type === "Identifier"
        )
          check(node);
      },
    };
  },
};
