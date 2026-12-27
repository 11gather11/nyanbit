import { defineConfig } from "@playwright/test";

const browsers = ["chromium", "firefox", "webkit"] as const;
const asked = process.env.LEARN_BROWSER ?? "chromium";
const browserName = browsers.find((name) => name === asked);
if (!browserName) throw new Error("Invalid LEARN_BROWSER");
const port = Number(process.env.LEARN_PORT ?? 4365);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid LEARN_PORT");
const baseURL = process.env.LEARN_URL ?? `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "./e2e",
  // 時間のかかる試験が同じファイルに集まっているので、試験ごとに分けて並べる
  fullyParallel: true,
  workers: 2,
  // CIは、この2つを別々の機械で動かす
  projects: [
    { name: "app", testMatch: "app.spec.ts" },
    { name: "site", testIgnore: "app.spec.ts" },
  ],
  use: {
    baseURL,
    browserName,
    locale: "ja-JP",
    viewport: { width: 390, height: 844 },
    trace: "retain-on-failure",
  },
  ...(process.env.LEARN_URL
    ? {}
    : {
        webServer: {
          command: `pnpm exec vp preview --host 127.0.0.1 --port ${port} --strictPort`,
          url: baseURL,
        },
      }),
});
