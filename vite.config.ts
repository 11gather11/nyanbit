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
        files: ["apps/learn/content/**/*.mdx"],
        options: { embeddedLanguageFormatting: "off" },
      },
    ],
  },
  lint: {
    ignorePatterns: [
      // 学ぶ人に配る別のアプリ。使う部品も型の設定も違うので、e2e/app.spec.ts が中で検査する
      "kits/**",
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
      { name: "tsukurimichi", specifier: "./lint/plugin.js" },
      "@shadcn/lint",
    ],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "tsukurimichi/no-real-time-wait-in-tests": "error",
      "tsukurimichi/no-polling-loop-in-tests": "error",
      "tsukurimichi/no-wall-clock-in-tests": "error",
      "tsukurimichi/no-frame-waits-in-browser-tests": "error",
      "tsukurimichi/no-test-in-loop": "error",
      "tsukurimichi/no-test-timeout-or-unreasoned-skip": "error",
      "tsukurimichi/require-suppression-reason": "error",
      // 次へ進むかが前の結果で決まるループは並列にできないのに止めるので、一覧を 1 件ずつ待つ形だけを見る規則に替える
      "no-await-in-loop": "off",
      "tsukurimichi/no-await-per-item": "error",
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
          "tsukurimichi/no-hookless-use-function": "error",
          "tsukurimichi/no-unreasoned-state-sync": "error",
          "tsukurimichi/no-manual-memo": "error",
        },
      },
    ],
    options: { typeAware: true, typeCheck: true, reportUnusedDisableDirectives: "error" },
  },
});
