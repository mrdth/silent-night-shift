import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';

const port = Number(process.env.PORT || 4173);
const types = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
};

createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const path = pathname === '/' ? '/index.html' : pathname;
  if (!/^\/(?:index\.html|style\.css|src\/[a-z-]+\.js|vendor\/phaser\.min\.js)$/.test(path)) {
    response.writeHead(404).end('Not found');
    return;
  }

  const file = new URL(`.${path}`, import.meta.url);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }

  response.writeHead(200, {
    'Content-Type': `${types[path.slice(path.lastIndexOf('.'))]}; charset=utf-8`,
    'Content-Length': info.size,
  });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`Silent Night Shift · http://127.0.0.1:${port}`);
});
