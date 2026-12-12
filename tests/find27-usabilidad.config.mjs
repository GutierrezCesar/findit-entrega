import base from './find27.config.mjs';

export default {
  ...base,
  testMatch: 'find27-usabilidad.spec.mjs',
  use: { ...base.use, baseURL: 'http://127.0.0.1:4227' },
  webServer: {
    ...base.webServer,
    command: 'npm run dev -- --host 127.0.0.1 --port 4227 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4227',
  },
};
