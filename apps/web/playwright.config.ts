import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4187'
export default defineConfig({
  testDir: './e2e',
  use: { baseURL, viewport: { width: 390, height: 844 }, trace: 'retain-on-failure' },
  webServer: {
    command: 'pnpm exec vp preview --host 127.0.0.1 --port 4187 --strictPort',
    url: baseURL,
  },
})
