import { TEST_FILE, TEST_NAMES, pathOf, identifier, FUNCTIONS } from "../ast.js";

const hooks = new Set(["beforeAll", "beforeEach", "afterEach", "afterAll"]);
const disabled = new Set(["only", "skip", "fixme", "todo"]);
const timeouts = new Set(["timeout", "retry", "retries", "hookTimeout", "testTimeout"]);
const tracked = /^quarantine:\s*(?:#\d+|https:\/\/github\.com\/[^/]+\/[^/]+\/issues\/\d+)\s+\S/u;

export default {
  meta: {
    type: "problem",
    messages: {
      time: "テストごとの上限変更や再試行を外し、完了条件を待ってください。",
      skip: "除外の直前に // quarantine: #123 理由 を書いてください。",
    },
  },
  create(context) {
    if (!TEST_FILE.test(context.filename)) return {};
    function checkSkip(node) {
      let statement = node;
      while (statement.parent && !statement.type.endsWith("Statement"))
        statement = statement.parent;
      const above = context.sourceCode.getCommentsBefore(statement).at(-1);
      if (above?.loc.end.line === statement.loc.start.line - 1 && tracked.test(above.value.trim()))
        return;
      context.report({ node, messageId: "skip" });
    }
    return {
      CallExpression(node) {
        const path = pathOf(node.callee);
        const [root] = path;
        const name = path.at(-1);
        const args = node.arguments;
        if (path.length === 1 && ["fit", "xit", "xtest", "fdescribe", "xdescribe"].includes(root)) {
          checkSkip(node);
          return;
        }
        const hook = hooks.has(name) && (root === name || root === "test");
        const config =
          (root === "vi" && name === "setConfig") || (root === "test" && name === "configure");
        if (!TEST_NAMES.has(root) && !hook && !config) return;
        if (
          ["each", "for", "skipIf", "runIf"].includes(name) &&
          node.callee.type === "MemberExpression"
        )
          return;
        if (path.some((part) => disabled.has(part))) checkSkip(node);
        const timeout = hook ? args[1] : args[2];
        if (
          name === "setTimeout" ||
          (timeout &&
            !FUNCTIONS.has(timeout.type) &&
            timeout.type !== "ObjectExpression" &&
            identifier(timeout) !== "undefined" &&
            args[1]?.type !== "ObjectExpression")
        ) {
          context.report({ node, messageId: "time" });
        }
        for (const options of config ? [args[0]] : args.slice(1)) {
          if (options?.type !== "ObjectExpression") continue;
          for (const item of options.properties) {
            if (item.type !== "Property") continue;
            const key = identifier(item.key) ?? item.key.value;
            if (timeouts.has(key)) context.report({ node: item, messageId: "time" });
            if (disabled.has(key) && item.value.value === true) checkSkip(node);
          }
        }
      },
    };
  },
};
