import { defineConfig, exports } from "cf/config";

import * as entrypoint from "./src/server.ts" with { type: "cf-worker" };

export default defineConfig(() => ({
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
    // 前の教材が使っていた、AI相談の回数の記録。次の配信で消えたら、この行も消す
    exports: { DailyBudget: exports.durableObject({ state: "deleted" }) },
  },
}));
