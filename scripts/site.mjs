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
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.m4a':'audio/mp4', '.wav':'audio/wav' };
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
      if(extname(file)==='.m4a'){
        // Safari requests the media header and subsequent playback ranges.
        const data=await readFile(file);
        const range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.range||'');
        const start=range?Number(range[1]):0,end=Math.min(data.length-1,range?.[2]?Number(range[2]):data.length-1);
        if(start>end){
          response.writeHead(416,{'content-range':'bytes */'+data.length});
          response.end();
          return;
        }
        const headers={'content-type':'audio/mp4','accept-ranges':'bytes','content-length':end-start+1};
        if(range)headers['content-range']=`bytes ${start}-${end}/${data.length}`;
        response.writeHead(range?206:200,headers);
        response.end(data.subarray(start,end+1));
        return;
      }
      response.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      response.end(await readFile(file));
    } catch {
      response.writeHead(404, { 'content-type': 'text/plain' });
      response.end('Not found');
    }
  }).listen(port, '127.0.0.1', () => console.log('Local: http://127.0.0.1:' + port));
}
