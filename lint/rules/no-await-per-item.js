import { FUNCTIONS } from "../ast.js";

/** 回数が先に決まる繰り返し。while・do・条件の無い for は、次へ進むかを前の結果で決める */
function visitsKnownItems(node) {
  if (node.type === "ForStatement") return node.test !== null;
  return node.type === "ForInStatement" || (node.type === "ForOfStatement" && !node.await);
}

function loopAround(node) {
  let child = node;
  let { parent } = node;
  while (parent && !FUNCTIONS.has(parent.type)) {
    if (visitsKnownItems(parent) && child !== parent.right && child !== parent.init) return parent;
    child = parent;
    parent = parent.parent;
  }
  return null;
}

export default {
  meta: {
    type: "suggestion",
    docs: { description: "一覧を 1 件ずつ待つときは、並列か順番かを関数で示す" },
    messages: {
      found:
        "一覧の中で 1 件ずつ待っています。順番に意味が無ければ Promise.all を、あれば scripts/in-order.ts の forEachInOrder を使ってください。",
    },
    schema: [],
  },
  create(context) {
    const check = (node) => {
      if (loopAround(node)) context.report({ node, messageId: "found" });
    };
    return {
      AwaitExpression: check,
      ForOfStatement(node) {
        if (node.await) check(node);
      },
    };
  },
};
