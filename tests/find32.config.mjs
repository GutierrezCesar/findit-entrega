import base from './find27-integracion.config.mjs';

// La URL del Supabase local (localhost, 127.0.0.1 o ::1) ya la valida
// `find27-integracion.config.mjs` con `tests/supabase-local.mjs`: no se repite
// aquí. FIND-32 conserva su propio `globalSetup`, que prepara solo las cuentas
// y no el fixture privado de FIND-36.
const baseURL = 'http://127.0.0.1:4232';

export default {
  ...base, testMatch: 'find32.spec.mjs', timeout: 45000,
  globalSetup: './find36-setup-find32.mjs',
  use: { ...base.use, baseURL },
  webServer: { ...base.webServer, url: baseURL,
    command: 'npm run dev -- --host 127.0.0.1 --port 4232 --strictPort --bypass-lock' },
};
