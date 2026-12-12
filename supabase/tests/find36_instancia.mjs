import assert from 'node:assert/strict';
import { lookup } from 'node:dns/promises';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// FIND-36: comprueba que la URL de Supabase y los contenedores Docker
// pertenecen al mismo checkout local antes de permitir cualquier escritura.
// No asume que cualquier URL loopback y cualquier contenedor `supabase_db_`
// sean la misma instancia: exige proyecto, workdir, puerto y red coincidentes.

export const repoRoot = resolve(import.meta.dirname, '../..');
export const localEnvPath = resolve(repoRoot, '.env.test.local');

function ejecutarDocker(args, { runDocker = (command, options) => spawnSync('docker', command, options), env = process.env } = {}) {
  const result = runDocker(args, { encoding: 'utf8', env });
  assert.equal(result.error, undefined,
    `No se pudo ejecutar Docker (${result.error?.message ?? 'comando no disponible'}).`);
  assert.equal(result.status, 0,
    `Docker falló (${args.join(' ')}): ${result.stderr?.trim() || 'sin detalle'}.`);
  return result.stdout.trim();
}

/** Solo acepta sockets locales; TCP, SSH y los overrides no demuestran dónde corre el daemon. */
export function esEndpointDockerLocal(endpoint, platform = process.platform) {
  if (typeof endpoint !== 'string' || !endpoint) return false;
  if (platform === 'win32') {
    const prefix = 'npipe:////./pipe/';
    return endpoint.startsWith(prefix) && /^[A-Za-z0-9_.-]+$/.test(endpoint.slice(prefix.length));
  }
  if (!endpoint.startsWith('unix:///') || endpoint.startsWith('unix:////')) return false;
  const path = endpoint.slice('unix://'.length);
  return path.startsWith('/') && !/[\s?#]/.test(path) && !path.split('/').includes('..');
}

/** Lee la configuración local del contexto y falla antes de ejecutar cualquier comando remoto. */
export function verificarContextoDockerLocal({ env = process.env, platform = process.platform, runDocker } = {}) {
  for (const key of ['DOCKER_HOST', 'DOCKER_CONTEXT']) {
    assert.equal(String(env[key] ?? '').trim(), '',
      `${key} está definido; elimina el override de Docker para demostrar que la instancia es local.`);
  }
  const dockerEnv = { ...env };
  delete dockerEnv.DOCKER_HOST;
  delete dockerEnv.DOCKER_CONTEXT;
  const options = { env: dockerEnv, ...(runDocker ? { runDocker } : {}) };
  const context = ejecutarDocker(['context', 'show'], options);
  assert.ok(context, 'Docker no informó el contexto activo.');
  const endpoint = ejecutarDocker([
    'context', 'inspect', context, '--format', '{{.Endpoints.docker.Host}}',
  ], options);
  assert.ok(esEndpointDockerLocal(endpoint, platform),
    'El contexto Docker no usa un socket local verificable; se rechazan contextos remotos o ambiguos.');
  return { context, endpoint, env: dockerEnv };
}

function normalizarHost(host) {
  return String(host).toLowerCase().replace(/^\[|\]$/g, '');
}

function bindingCubreDireccion(bindingHost, address) {
  const binding = normalizarHost(bindingHost);
  const direccion = normalizarHost(address);
  return binding === direccion ||
    (binding === '0.0.0.0' && direccion === '127.0.0.1') ||
    (binding === '::' && direccion === '::1');
}

export async function validarBindingsApi(bindings, apiPort, urlPort, urlHost, lookupHost = lookup) {
  assert.equal(Number(urlPort), apiPort,
    `La URL debe usar el puerto API ${apiPort} del Supabase local de este checkout.`);
  assert.ok(Array.isArray(bindings) && bindings.length > 0,
    'El Kong de este checkout no publica el puerto 8000/tcp.');
  for (const binding of bindings) {
    assert.ok(['127.0.0.1', '::1', '0.0.0.0', '::'].includes(binding.HostIp),
      'El binding de Kong debe usar una dirección local reconocida.');
    assert.equal(Number(binding.HostPort), apiPort,
      `El binding de Kong debe publicar el puerto API ${apiPort}.`);
  }

  const hostname = normalizarHost(urlHost);
  const resolved = hostname === 'localhost'
    ? await lookupHost(hostname, { all: true, verbatim: true })
    : [{ address: hostname }];
  const addresses = [...new Set(resolved.map(result => normalizarHost(result.address)))];
  assert.ok(addresses.length > 0, 'No se pudo resolver el host local de la URL de Supabase.');
  for (const address of addresses) {
    assert.ok(['127.0.0.1', '::1'].includes(address), 'La URL no resuelve exclusivamente a loopback.');
    assert.ok(bindings.some(binding => bindingCubreDireccion(binding.HostIp, address)),
      `Ningún binding de Kong cubre la dirección ${address} de la URL de Supabase.`);
  }
  for (const binding of bindings) {
    assert.ok(addresses.some(address => bindingCubreDireccion(binding.HostIp, address)),
      `El binding ${binding.HostIp} no es compatible con el host ${hostname} de la URL de Supabase.`);
  }
  return true;
}

export function parseEnvFile(path = localEnvPath) {
  const values = {};
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z0-9_]+)\s*=(.*)$/.exec(line);
    if (match) values[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return values;
}

export function assertLoopback(url) {
  assert.equal(url.protocol, 'http:', 'Usa HTTP local');
  assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(url.hostname), 'Usa Supabase local only');
  assert.equal(url.pathname, '/');
  assert.equal(url.username + url.password + url.search + url.hash, '');
}

function clienteDockerLocal(endpoint, { env = process.env, runDocker } = {}) {
  assert.ok(esEndpointDockerLocal(endpoint), 'Se requiere un endpoint Docker local verificado.');
  const dockerEnv = { ...env };
  delete dockerEnv.DOCKER_HOST;
  delete dockerEnv.DOCKER_CONTEXT;
  return (args, input) => ejecutarDocker(['--host', endpoint, ...args], {
    env: dockerEnv,
    runDocker: (command, options) => {
      const callOptions = { ...options, input };
      return runDocker ? runDocker(command, callOptions) : spawnSync('docker', command, callOptions);
    },
  });
}

function inspectJson(name, format, dockerLocal) {
  const value = dockerLocal(['inspect', '--format', format, name]);
  return value ? JSON.parse(value) : {};
}

function labelsOf(name, dockerLocal) {
  return inspectJson(name, '{{json .Config.Labels}}', dockerLocal);
}

function normalizePath(value) {
  return String(value).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
}

function configuracionDelCheckout(root = repoRoot) {
  const text = readFileSync(resolve(root, 'supabase/config.jsonc'), 'utf8');
  const projectId = /"project_id"\s*:\s*"([^"]+)"/.exec(text)?.[1];
  const apiPort = /"api"\s*:\s*\{[\s\S]*?"port"\s*:\s*(\d+)/.exec(text)?.[1];
  assert.ok(projectId, 'No se pudo leer project_id de supabase/config.jsonc.');
  assert.ok(apiPort, 'No se pudo leer el puerto de la API en supabase/config.jsonc.');
  return { projectId, apiPort: Number(apiPort) };
}

function contenedoresDelCheckout(prefijo, { projectId, workdir }, dockerLocal) {
  const names = dockerLocal(['ps', '--format', '{{.Names}}'])
    .split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return names.filter(name => {
    if (!name.startsWith(prefijo)) return false;
    const labels = labelsOf(name, dockerLocal);
    return labels['com.supabase.cli.project'] === projectId &&
      normalizePath(labels['com.supabase.cli.workdir'] ?? '') === normalizePath(workdir);
  });
}

/**
 * Verifica que `supabaseUrl` apunta a la API del Supabase local de este
 * checkout y que el contenedor de base es el mismo proyecto/red.
 *
 * Rechaza instancias ambiguas o no verificables. Debe ejecutarse antes de
 * cualquier escritura en Auth, allowlist o `public.reports`.
 */
export async function verificarInstanciaLocal(supabaseUrl, apiKey, options = {}) {
  const { env = process.env, platform = process.platform, runDocker, fetchImpl = fetch, lookupHost = lookup, root = repoRoot } = options;
  const url = new URL(supabaseUrl);
  assertLoopback(url);

  const contexto = verificarContextoDockerLocal({ env, platform, runDocker });
  const dockerLocal = clienteDockerLocal(contexto.endpoint, { env: contexto.env, runDocker });
  const config = configuracionDelCheckout(root);

  const kong = contenedoresDelCheckout('supabase_kong_', { ...config, workdir: root }, dockerLocal);
  assert.equal(kong.length, 1,
    'Se esperaba un único contenedor Kong de este checkout. Inicia Supabase local con `supabase start`.');
  const kongName = kong[0];
  const kongLabels = labelsOf(kongName, dockerLocal);
  const kongPorts = inspectJson(kongName, '{{json .NetworkSettings.Ports}}', dockerLocal);
  const bindings = kongPorts['8000/tcp'] ?? [];
  await validarBindingsApi(bindings, config.apiPort, url.port, url.hostname, lookupHost);

  const db = contenedoresDelCheckout('supabase_db_', { ...config, workdir: root }, dockerLocal);
  assert.equal(db.length, 1,
    'Se esperaba un único contenedor de base de este checkout. Inicia Supabase local con `supabase start`.');
  const dbName = db[0];
  const dbLabels = labelsOf(dbName, dockerLocal);
  assert.equal(dbLabels['com.docker.compose.project'], kongLabels['com.docker.compose.project'],
    'Kong y la base no comparten el proyecto de Docker Compose.');

  const kongNetworks = Object.keys(inspectJson(kongName, '{{json .NetworkSettings.Networks}}', dockerLocal));
  const dbNetworks = Object.keys(inspectJson(dbName, '{{json .NetworkSettings.Networks}}', dockerLocal));
  const sharedNetworks = kongNetworks.filter(network => dbNetworks.includes(network));
  assert.equal(sharedNetworks.length, 1,
    'Kong y la base no comparten exactamente una red de Supabase.');

  // La base debe responder antes de que el script intente escribir.
  dockerLocal(['exec', dbName, 'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1',
    '-U', 'postgres', '-d', 'postgres', '-c', 'select 1;']);

  const health = await fetchImpl(new URL('/auth/v1/health', url), {
    headers: apiKey ? { apikey: apiKey } : {},
  });
  assert.ok(health.ok, `La API local no responde en ${url.origin} (HTTP ${health.status}).`);

  return {
    projectId: config.projectId,
    apiPort: config.apiPort,
    context: contexto.context,
    dockerEndpoint: contexto.endpoint,
    kong: kongName,
    db: dbName,
    network: sharedNetworks[0],
  };
}

export function crearSql(container, dockerEndpoint, options = {}) {
  const { env = process.env, runDocker } = options;
  const dockerLocal = clienteDockerLocal(dockerEndpoint, { env, runDocker });
  return (statement) => {
    const result = dockerLocal(['exec', '-i', container, 'psql', '-XqAt',
      '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'], statement);
    return result.trim();
  };
}
