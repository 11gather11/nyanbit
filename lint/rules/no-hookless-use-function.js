const functions = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

export default {
  meta: {
    type: "problem",
    messages: {
      hookless:
        "「{{name}}」は Hook を呼びません。呼び出し場所に制約のない関数には use 接頭辞を付けないでください。",
    },
  },
  create(context) {
    const hooks = new WeakSet();
    function check(node) {
      const name =
        node.type === "FunctionDeclaration"
          ? node.id
          : node.parent.type === "VariableDeclarator"
            ? node.parent.id
            : null;
      if (name?.type !== "Identifier" || !/^use[A-Z]/u.test(name.name) || hooks.has(node)) return;
      context.report({ node: name, messageId: "hookless", data: { name: name.name } });
    }
    return {
      CallExpression({ callee, parent }) {
        const name =
          callee.type === "MemberExpression" && !callee.computed ? callee.property : callee;
        if (name.type !== "Identifier" || !/^use(?:[A-Z]|$)/u.test(name.name)) return;
        while (parent && !functions.has(parent.type)) parent = parent.parent;
        if (parent) hooks.add(parent);
      },
      "FunctionDeclaration:exit": check,
      "FunctionExpression:exit": check,
      "ArrowFunctionExpression:exit": check,
    };
  },
};
