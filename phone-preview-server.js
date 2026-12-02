const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname);
const port = 5500;
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    return response.end('Method not allowed');
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400);
    return response.end('Invalid path');
  }

  if (pathname === '/') pathname = '/index.html';
  if (pathname.toLowerCase().endsWith('/api.php')) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return response.end('Demo preview uses browser-local storage.');
  }

  const filePath = path.resolve(root, '.' + pathname);
  const normalizedRoot = root.toLowerCase();
  const normalizedFile = filePath.toLowerCase();
  if (!normalizedFile.startsWith(normalizedRoot + path.sep.toLowerCase())) {
    response.writeHead(403);
    return response.end('Forbidden');
  }

  const type = contentTypes[path.extname(filePath).toLowerCase()];
  if (!type) {
    response.writeHead(404);
    return response.end('Not found');
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500);
      return response.end('Not found');
    }
    response.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : data);
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log('MedCare phone preview listening on 0.0.0.0:' + port);
});
