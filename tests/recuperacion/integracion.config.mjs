import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: '.', testMatch: 'integracion.spec.mjs', workers: 1,
  projects: [{ name: 'web', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'movil', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }],
  use: { baseURL: 'http://127.0.0.1:4242' },
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 4242 --strictPort',
    url: 'http://127.0.0.1:4242', env: {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54329', VITE_SUPABASE_PUBLISHABLE_KEY: 'findit-test-public-key',
    } },
})
