import { defineConfig } from "@playwright/test";
const port = Number(process.env.LEARN_PORT ?? 4365);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid LEARN_PORT");
const baseURL = process.env.LEARN_URL ?? `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  use: {
    baseURL,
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
