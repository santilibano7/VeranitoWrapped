// Servidor de archivos estáticos. IAP se configura delante del contenedor.
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const types = {
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  html: 'text/html; charset=utf-8',
};
const cache = new Map();
function add(path) {
  const ext = path.split('.').at(-1);
  const raw = readFileSync(new URL('../dist' + path, import.meta.url));
  cache.set(path, { raw, zip: ext === 'woff2' ? null : gzipSync(raw), type: types[ext] });
}
add('/index.html');
for (const file of readdirSync(new URL('../dist/assets/', import.meta.url), { withFileTypes: true })) {
  if (!file.isFile() || !/^[-\w]+\.(css|js|svg|woff2)$/.test(file.name))
    throw Error('Artefacto inesperado');
  add('/assets/' + file.name);
}
// El contenedor privado recibe solo la selección aprobada mediante un volumen.
const dataFile = process.env.K_SERVICE
  ? '/var/run/veranito/wrapped.json'
  : new URL('../private/wrapped.json', import.meta.url);
const raw = readFileSync(dataFile);
const payload = JSON.parse(raw.toString('utf8'));
if (!payload.copy?.festival || !payload.people?.length || payload.months?.length !== 12)
  throw Error('Selección privada incompatible');
cache.set('/wrapped.json', { raw, zip: gzipSync(raw), type: 'application/json; charset=utf-8' });
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  const file = cache.get(path === '/' ? '/index.html' : path);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  );
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (!file || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404);
    res.end();
    return;
  }
  const zipped = file.zip && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const body = zipped ? file.zip : file.raw;
  if (zipped) res.setHeader('Content-Encoding', 'gzip');
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('Content-Type', file.type);
  res.setHeader('Content-Length', body.length);
  res.end(req.method === 'HEAD' ? null : body);
});
const port = Number(process.env.PORT || 8080);
server.listen(port, process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1', () =>
  console.log('Veranito en puerto ' + server.address().port),
);
process.on('SIGTERM', () => server.close());
