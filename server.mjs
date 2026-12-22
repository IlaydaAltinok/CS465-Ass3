import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.jpg': 'image/jpeg', '.vert': 'text/plain', '.frag': 'text/plain', '.glsl': 'text/plain'
};

// Serve only the files needed by the studio and the example renders.
const allowed = /^\/(index\.html|studio\.html|captures\.html|style\.css|src\/(?:\w+\/)*\w+\.(?:js|vert|frag|glsl)|assets\/textures\/\w+\.jpg)$/;
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? '/studio.html' : path;
  if (!allowed.test(file)) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL('.' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[extname(file)] });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});

server.listen(8000, '127.0.0.1', () => console.log('Surface Studio at http://127.0.0.1:8000/'));
