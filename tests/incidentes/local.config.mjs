import base from './chat.config.mjs'

const baseURL = 'http://127.0.0.1:4261'
export default {
  ...base, testMatch: 'resiliencia.local.spec.mjs', projects: [{ name: 'supabase-local' }], workers: 1,
  use: { baseURL, trace: 'off', video: 'off' },
  webServer: {
    ...base.webServer, url: baseURL, reuseExistingServer: false,
    command: 'npm run dev -- --host 127.0.0.1 --port 4261 --strictPort --bypass-lock',
    env: { VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_PUBLISHABLE_KEY: process.env.FINDIT_TEST_PUBLIC_KEY },
  },
}
