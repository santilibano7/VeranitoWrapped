import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));
function dataRoute(server: ViteDevServer | PreviewServer) {
  server.middlewares.use(async (req, res, next) => {
    const preview = req.url === '/timeline.json';
    if (!preview && req.url !== '/wrapped.json') return next();
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    try {
      res.end(await readFile(local(preview ? 'private/timeline_2026.json' : 'private/wrapped.json')));
    } catch {
      res.statusCode = 404;
      res.end('{}');
    }
  });
}
export default defineConfig({
  plugins: [{ name: 'local-selection', configureServer: dataRoute, configurePreviewServer: dataRoute }],
  root: local('web'),
  publicDir: false,
  server: {
    fs: {
      strict: true,
      allow: [local('web'), local('node_modules')],
      deny: ['**/chat*.txt', '**/private/**', '**/.env*', '**/.git/**'],
    },
  },
  build: { outDir: local('dist'), emptyOutDir: true, assetsInlineLimit: 0 },
});
