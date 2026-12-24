import { defineConfig } from '@playwright/test'
const baseURL = process.env.LEARN_URL ?? 'http://127.0.0.1:4365'
export default defineConfig({
  testDir: './e2e',
  workers: 2,
  use: {
    baseURL,
    locale: 'ja-JP',
    viewport: { width: 390, height: 844 },
    trace: 'retain-on-failure',
  },
  ...(process.env.LEARN_URL
    ? {}
    : {
        webServer: {
          command: 'pnpm exec vp preview --host 127.0.0.1 --port 4365 --strictPort',
          url: baseURL,
        },
      }),
})
