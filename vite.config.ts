import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    printWidth: 100,
    sortPackageJson: true,
    sortImports: true,
    ignorePatterns: ["**/.cloudflare/**", "**/.paraglide/**", "**/test-results/**", "CHANGELOG.md"],
    overrides: [
      {
        // 原稿のコードは、学ぶ人の画面に出す文字と同じにしておく
        files: ["docs/curriculum/**/*.md", "apps/learn/content/**/*.mdx"],
        options: { embeddedLanguageFormatting: "off" },
      },
      {
        // 本文で説明する書き方に合わせる
        files: [
          "apps/learn/content/playground/**/*.js",
          "docs/curriculum/part-2/nyanbit-bug/{memo,toggle,test}.js",
          "docs/curriculum/part-3/**/memo.js",
        ],
        options: { singleQuote: true, arrowParens: "avoid" },
      },
    ],
  },
  lint: {
    ignorePatterns: [
      "**/.cloudflare/**",
      "**/.paraglide/**",
      "**/test-results/**",
      "**/.tanstack/**",
    ],
    // react は既定で無効。有効にしないと hooks のルールが一切効かない
    plugins: ["react", "typescript", "unicorn", "oxc", "import", "promise"],
    categories: {
      correctness: "error",
      suspicious: "error",
      perf: "warn",
    },
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "nyanbit", specifier: "./lint/plugin.js" },
      "@shadcn/lint",
    ],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "nyanbit/no-real-time-wait-in-tests": "error",
      "nyanbit/no-polling-loop-in-tests": "error",
      "nyanbit/no-wall-clock-in-tests": "error",
      "nyanbit/no-frame-waits-in-browser-tests": "error",
      "nyanbit/no-test-in-loop": "error",
      "nyanbit/no-test-timeout-or-unreasoned-skip": "error",
      "nyanbit/require-suppression-reason": "error",
      // 次へ進むかが前の結果で決まるループは並列にできないのに止めるので、一覧を 1 件ずつ待つ形だけを見る規則に替える
      "no-await-in-loop": "off",
      "nyanbit/no-await-per-item": "error",
      "react/react-in-jsx-scope": "off",
      "react/rules-of-hooks": "error",
      // React Compiler が変換を諦めた部品は、何も言わずにメモ化されないまま配られる
      "react/todo": "error",
      "react/unsupported-syntax": "error",
      "react/invariant": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      // default があっても、型にある種類の書き忘れは落とす。外から来る文字列には、知らない種類の扱いを default で書かせる
      "typescript/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
      ],
      "typescript/no-misused-promises": "error",
      "typescript/no-explicit-any": "error",
      "typescript/only-throw-error": "error",
      // 型だけの import はビルドで消え、読み込みの順番を壊さない
      "import/no-cycle": ["error", { ignoreTypes: true }],
      eqeqeq: ["error", "always", { null: "ignore" }],
      // 空行・コメント・テストも数える。超えたら例外を足さず、役割の切れ目で分ける
      "max-lines": ["error", { max: 500 }],
      "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
      // 画面のデザインの決まり。部品に渡せるクラスは置き場所と大きさだけで、見た目は components/ui の variant に足す
      "shadcn/no-restyle": ["error", { allow: ["layout"] }],
      "shadcn/no-raw-colors": "error",
      "shadcn/no-arbitrary-values": ["error", { allow: ["layout"] }],
      "shadcn/no-inline-styles": "error",
      "shadcn/no-unknown-classes": "error",
      "shadcn/require-static-classes": "error",
    },
    overrides: [
      {
        files: ["apps/learn/src/**/*.{ts,tsx}"],
        rules: {
          "nyanbit/no-hookless-use-function": "error",
          "nyanbit/no-unreasoned-state-sync": "error",
          "nyanbit/no-manual-memo": "error",
        },
      },
    ],
    options: { typeAware: true, typeCheck: true, reportUnusedDisableDirectives: "error" },
  },
});
