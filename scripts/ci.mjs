// Verificación aislada para el runner público sin montar datos de producción.
import { strict as assert } from 'node:assert';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0');
assert(
  !files.some((f) =>
    /^(private|dist|deploy)\/|(^|\/)(chat.*\.txt|.*\.zip|.*\.png|data\.json|wrapped\.json|\.env.*|gha-creds-.*\.json|AGENTS\.md)$/i.test(
      f,
    ),
  ),
);
const temp = mkdtempSync(join(tmpdir(), 'wrapped-ci-'));
let server;
try {
  for (const name of readdirSync('dist/assets')) assert.match(name, /^[-\w]+\.(css|js|woff2|svg)$/);
  cpSync('dist', join(temp, 'dist'), { recursive: true });
  cpSync('infra/server.mjs', join(temp, 'infra/server.mjs'));
  mkdirSync(join(temp, 'private'));
  const fixture = { copy: { festival: [] }, people: [{}], months: Array(12).fill(null) };
  writeFileSync(join(temp, 'private/wrapped.json'), JSON.stringify(fixture));
  server = spawn(process.execPath, ['infra/server.mjs'], {
    cwd: temp,
    env: { ...process.env, K_SERVICE: '', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const line = await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('El servidor no arrancó');
    }),
  ]);
  const url = 'http://127.0.0.1:' + Number(line[0].toString().trim().split(' ').at(-1));
  const index = await (await fetch(url)).text();
  assert.match(index, /Veranito Wrapped/);
  const data = await fetch(url + '/wrapped.json');
  assert.match(data.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await data.json(), fixture);
  for (const p of [
    'chat.txt',
    'private/wrapped.json',
    'private/index.jsonl',
    'data.json',
    'infra/server.mjs',
    '.git/config',
  ]) {
    assert.equal((await fetch(url + '/' + p)).status, 404);
  }
  for (const name of readdirSync('dist/assets'))
    assert.equal((await fetch(url + '/assets/' + name)).status, 200);
  console.log('Servidor y rutas del build verificados sin datos privados.');
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  rmSync(temp, { recursive: true, force: true });
}
