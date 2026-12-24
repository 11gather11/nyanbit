import { bindings, defineConfig, exports } from "cf/config";

import * as entrypoint from "./src/server.ts" with { type: "cf-worker" };

export default defineConfig(({ isPreview, mode }) => ({
  worker: {
    name: "nyanbit",
    compatibilityDate: "2026-09-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    workersDev: true,
    logpush: false,
    observability: {
      enabled: false,
      logs: { enabled: false, invocationLogs: false },
      traces: { enabled: false },
    },
    // 手元の動作確認が本物の AI につながって料金がかからないよう、配信するときだけつなぐ
    env: { AI: (isPreview || mode === "deploy") && bindings.ai() },
    // DailyBudget は env につながない。名前を指定してつなぐと、プレビューも本番の相談回数を使う
    exports: { DailyBudget: exports.durableObject({ storage: "sqlite" }) },
  },
}));
