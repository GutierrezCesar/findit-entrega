import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const baseURL = 'http://127.0.0.1:4219'

export default defineConfig({
  testDir: '.', testMatch: 'integracion.spec.mjs',
  use: { baseURL, channel: process.env.FINDIT_TEST_BROWSER_CHANNEL },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4219 --strictPort',
    cwd: fileURLToPath(new URL('../../', import.meta.url)),
    url: baseURL,
    env: {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54329',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'findit-test-public-key',
    },
  },
})
