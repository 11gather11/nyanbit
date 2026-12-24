import { test } from "node:test";

import { checkCases } from "./test-helper.js";

await test("React の Hook と同期処理を検査する", () => {
  checkCases([
    {
      file: "plain.ts",
      code: "function useTotal(a, b) { return a+b }",
      rule: "no-hookless-use-function",
    },
    {
      file: "nested.ts",
      code: "const useLater = () => () => useState(0)",
      rule: "no-hookless-use-function",
    },
    {
      file: "context.ts",
      code: "const useTheme = () => React.use(Theme); function useUser() { return use(User) }",
    },
    {
      file: "derived.tsx",
      code: "useEffect(() => setTotal(a+b), [a,b])",
      rule: "no-unreasoned-state-sync",
    },
    {
      file: "ref.tsx",
      code: "React.useLayoutEffect(() => { latest.current = data }, [data])",
      rule: "no-unreasoned-state-sync",
    },
    {
      file: "dispatch.tsx",
      code: "useInsertionEffect(() => { if (active) dispatch(action) })",
      rule: "no-unreasoned-state-sync",
    },
    {
      file: "subscription.tsx",
      code: "useEffect(() => { const id = setInterval(() => setNow(Date.now()), 100); return () => clearInterval(id) }, [])",
    },
    {
      file: "measure.tsx",
      code: "// oxlint-disable-next-line nyanbit/no-unreasoned-state-sync -- 初回描画に要素幅が必要。\nuseLayoutEffect(() => setWidth(el.clientWidth), [])",
    },
  ]);
});
