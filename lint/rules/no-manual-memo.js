import { property } from "../ast.js";

const memoApis = new Set(["useMemo", "useCallback", "memo"]);
const directives = new Set(["use memo", "use forget", "use no memo", "use no forget"]);

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "React Compiler が変換する画面コードで、手書きのメモ化とメモ化の指示を書かない",
    },
    messages: {
      manual:
        "{{name}} を外し、値や関数をそのまま書いてください。React Compiler がメモ化します。Effect が参照の安定に頼るなら、useEffectEvent を使うか、中身の値に依存させてください。",
      directive:
        "「{{directive}}」を外し、React Compiler がそのまま変換できるコードに直してください。",
    },
    schema: [],
  },
  create(context) {
    const report = (node, name) => context.report({ node, messageId: "manual", data: { name } });
    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") return;
        for (const specifier of node.specifiers) {
          const imported =
            specifier.type === "ImportSpecifier"
              ? (specifier.imported.name ?? specifier.imported.value)
              : "default";
          for (const { references } of context.sourceCode.getDeclaredVariables(specifier)) {
            for (const { identifier } of references) {
              if (memoApis.has(imported)) report(identifier, imported);
              const { parent } = identifier;
              if (imported !== "default" || parent.object !== identifier) continue;
              const name = property(parent);
              if (memoApis.has(name)) report(parent, `React.${name}`);
            }
          }
        }
      },
      ExpressionStatement(node) {
        const { directive } = node;
        if (directives.has(directive))
          context.report({ node, messageId: "directive", data: { directive } });
      },
    };
  },
};
