import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const baseURL = 'http://127.0.0.1:4225'
export default defineConfig({
  testDir: '.',
  testMatch: 'find25-catalogo.spec.mjs',
  workers: 1,
  timeout: 75_000,
  use: { baseURL, trace: 'off', screenshot: 'off', video: 'off' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4225 --strictPort',
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    url: baseURL,
    reuseExistingServer: false,
  },
})
