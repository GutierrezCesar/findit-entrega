import assert from 'node:assert/strict';
import test from 'node:test';
import {
  crearSql,
  esEndpointDockerLocal,
  repoRoot,
  validarBindingsApi,
  verificarInstanciaLocal,
  verificarContextoDockerLocal,
} from './find36_instancia.mjs';

test('solo considera locales los sockets de Docker del host', () => {
  assert.equal(esEndpointDockerLocal('npipe:////./pipe/dockerDesktopLinuxEngine', 'win32'), true);
  assert.equal(esEndpointDockerLocal('unix:///var/run/docker.sock', 'linux'), true);
  assert.equal(esEndpointDockerLocal('ssh://docker.example.test', 'win32'), false);
  assert.equal(esEndpointDockerLocal('tcp://127.0.0.1:2375', 'linux'), false);
  assert.equal(esEndpointDockerLocal('https://localhost:2376', 'linux'), false);
});

test('rechaza los overrides de Docker antes de consultar o usar el daemon', () => {
  for (const env of [
    { DOCKER_HOST: 'ssh://docker.example.test' },
    { DOCKER_CONTEXT: 'production' },
  ]) {
    const calls = [];
    assert.throws(() => verificarContextoDockerLocal({
      env,
      platform: 'win32',
      runDocker(args) { calls.push(args); return { status: 0, stdout: '' }; },
    }), /DOCKER_HOST|DOCKER_CONTEXT/);
    assert.deepEqual(calls, []);
  }
});

test('rechaza un contexto Docker remoto antes de inspeccionar contenedores', () => {
  const calls = [];
  const outputs = ['remote-context\n', 'ssh://docker.example.test\n'];
  assert.throws(() => verificarContextoDockerLocal({
    env: {},
    platform: 'win32',
    runDocker(args) {
      calls.push(args);
      return { status: 0, stdout: outputs.shift() };
    },
  }), /socket local verificable/);
  assert.deepEqual(calls, [
    ['context', 'show'],
    ['context', 'inspect', 'remote-context', '--format', '{{.Endpoints.docker.Host}}'],
  ]);
});

test('el preflight de instancia falla antes de listar contenedores si el contexto es remoto', async () => {
  const calls = [];
  const outputs = ['remote-context\n', 'ssh://docker.example.test\n'];
  await assert.rejects(verificarInstanciaLocal('http://127.0.0.1:54321', 'public-test-key', {
    env: {},
    platform: 'win32',
    runDocker(args) {
      calls.push(args);
      return { status: 0, stdout: outputs.shift() };
    },
    fetchImpl: async () => assert.fail('No debe consultar la API con un contexto remoto.'),
  }), /socket local verificable/);
  assert.deepEqual(calls, [
    ['context', 'show'],
    ['context', 'inspect', 'remote-context', '--format', '{{.Endpoints.docker.Host}}'],
  ]);
});

test('las consultas SQL quedan fijadas al endpoint local que verificó la instancia', () => {
  const endpoint = 'npipe:////./pipe/dockerDesktopLinuxEngine';
  const calls = [];
  const sql = crearSql('supabase_db_findit', endpoint, {
    env: {},
    runDocker(args, options) {
      calls.push({ args, options });
      return { status: 0, stdout: '1\n' };
    },
  });

  assert.equal(sql('select 1;'), '1');
  assert.deepEqual(calls[0].args.slice(0, 3), ['--host', endpoint, 'exec']);
  assert.equal(calls[0].options.input, 'select 1;');
});

test('la URL y todos los bindings de Kong deben coincidir en host y puerto API', async () => {
  assert.equal(await validarBindingsApi([
    { HostIp: '127.0.0.1', HostPort: '54321' },
  ], 54321, 54321, '127.0.0.1'), true);
  assert.equal(await validarBindingsApi([
    { HostIp: '::1', HostPort: '54321' },
  ], 54321, 54321, '::1'), true);
  assert.equal(await validarBindingsApi([
    { HostIp: '0.0.0.0', HostPort: '54321' },
  ], 54321, 54321, '127.0.0.1'), true);
  assert.equal(await validarBindingsApi([
    { HostIp: '127.0.0.1', HostPort: '54321' },
    { HostIp: '::1', HostPort: '54321' },
  ], 54321, 54321, 'localhost', async () => [
    { address: '127.0.0.1', family: 4 }, { address: '::1', family: 6 },
  ]), true);

  for (const bindings of [
    [{ HostIp: '192.0.2.25', HostPort: '54321' }],
    [{ HostIp: '::1', HostPort: '54322' }],
    [{ HostIp: '127.0.0.1', HostPort: '54322' }],
  ]) {
    await assert.rejects(validarBindingsApi(bindings, 54321, 54321, '127.0.0.1'));
  }
  await assert.rejects(validarBindingsApi([
    { HostIp: '127.0.0.1', HostPort: '54321' },
  ], 54321, 54322, '127.0.0.1'), /puerto API/);
});

test('rechaza URL IPv4 con binding exclusivo IPv6 antes de cualquier operación de escritura', async () => {
  const calls = [];
  const labels = {
    'com.supabase.cli.project': 'findit',
    'com.supabase.cli.workdir': repoRoot,
    'com.docker.compose.project': 'findit',
  };
  const runDocker = (args) => {
    calls.push(args);
    if (args[0] === 'context' && args[1] === 'show') return { status: 0, stdout: 'local\n' };
    if (args[0] === 'context' && args[1] === 'inspect') {
      return { status: 0, stdout: 'npipe:////./pipe/dockerDesktopLinuxEngine\n' };
    }
    const command = args.slice(2);
    if (command[0] === 'ps') {
      return { status: 0, stdout: 'supabase_kong_findit\nsupabase_db_findit\n' };
    }
    if (command[0] === 'inspect') {
      const format = command[2];
      const name = command[3];
      if (format === '{{json .Config.Labels}}') {
        return { status: 0, stdout: JSON.stringify(labels) };
      }
      if (format === '{{json .NetworkSettings.Ports}}') {
        return { status: 0, stdout: JSON.stringify({ '8000/tcp': [{ HostIp: '::1', HostPort: '54321' }] }) };
      }
      if (format === '{{json .NetworkSettings.Networks}}') {
        return { status: 0, stdout: JSON.stringify({ supabase_network_findit: { NetworkID: 'local-network' } }) };
      }
      assert.fail(`Unexpected inspect for ${name}: ${format}`);
    }
    if (command[0] === 'exec') return { status: 0, stdout: '1\n' };
    assert.fail(`Unexpected Docker command: ${args.join(' ')}`);
  };

  await assert.rejects(verificarInstanciaLocal('http://127.0.0.1:54321', 'public-test-key', {
    env: {},
    platform: 'win32',
    runDocker,
    fetchImpl: async () => ({ ok: true, status: 200 }),
  }), /binding.*URL|dirección.*URL/i);
  assert.equal(calls.some(args => args.includes('exec')), false,
    'El preflight debe rechazar el binding antes de consultar o escribir en la base.');
});
