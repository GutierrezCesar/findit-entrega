import base from '../find27.config.mjs'

const baseURL = 'http://127.0.0.1:4231'
export default {
  ...base, testDir: '.', testMatch: 'chat.spec.mjs',
  use: { ...base.use, baseURL },
  webServer: {
    ...base.webServer, url: baseURL,
    command: 'npm run dev -- --host 127.0.0.1 --port 4231 --strictPort --bypass-lock',
  },
}
