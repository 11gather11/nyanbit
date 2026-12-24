export default {
  meta: {
    type: "problem",
    messages: { reason: "抑制の理由を同じ行に書いてください。lint の場合は -- の後に続けます。" },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const text = comment.value.trim();
          if (
            (/^(?:oxlint|eslint)-disable\b/u.test(text) && !/\s--\s+\S/u.test(text)) ||
            /^@ts-(?:ignore|expect-error|nocheck)\b[\s:-]*$/u.test(text)
          )
            context.report({ loc: comment.loc, messageId: "reason" });
        }
      },
    };
  },
};
