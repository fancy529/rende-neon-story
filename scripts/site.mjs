import { cp, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const mode = process.argv[2] ?? 'dev';
const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');

if (mode === 'build') {
  for (const file of await readdir(resolve(root, 'src'))) {
    if (!file.endsWith('.js')) continue;
    const result = spawnSync(process.execPath, ['--check', resolve(root, 'src', file)], { stdio: 'inherit' });
    if (result.status !== 0) process.exit(result.status || 1);
  }
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(resolve(root, 'index.html'), resolve(dist, 'index.html'));
  await cp(resolve(root, 'src'), resolve(dist, 'src'), { recursive: true });
  await cp(resolve(root, 'public'), dist, { recursive: true });
  console.log('Static site built in dist/');
} else {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
  const flag = process.argv.indexOf('--port');
  const port = Number(flag < 0 ? process.env.PORT || 5173 : process.argv[flag + 1]);
  const directory = mode === 'preview' ? dist : root;
  createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const asset = pathname.startsWith('/assets/');
      if (pathname !== '/' && pathname !== '/index.html' && !asset && !pathname.startsWith('/src/')) throw new Error('Not found');
      const base = mode === 'dev' && asset ? resolve(root, 'public') : directory;
      const file = resolve(base, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (!file.startsWith(base + sep) || !(await stat(file)).isFile()) throw new Error('Not found');
      response.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      response.end(await readFile(file));
    } catch {
      response.writeHead(404, { 'content-type': 'text/plain' });
      response.end('Not found');
    }
  }).listen(port, '127.0.0.1', () => console.log('Local: http://127.0.0.1:' + port));
}
