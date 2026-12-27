const http = require('node:http');

const host = '127.0.0.1';
const previewPort = Number(process.argv[2] || 4319);
const upstreamPort = Number(process.argv[3] || 4320);
const preview = new URL(`http://${host}:${previewPort}`);
if (!upstreamPort || upstreamPort === previewPort) throw new Error('Use separate local ports for the preview and Next.js.');

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data:",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "form-action 'self'",
].join('; ');

http.createServer((request, response) => {
  if (!URL.canParse(request.url, preview)) {
    response.writeHead(400).end('Invalid preview URL.');
    return;
  }
  const target = new URL(request.url, preview);
  const imageSource = target.searchParams.get('url');
  const externalImage = target.pathname === '/_next/image' && imageSource
    && (!URL.canParse(imageSource, preview) || new URL(imageSource, preview).origin !== preview.origin);
  if (target.origin !== preview.origin || externalImage) {
    response.writeHead(403).end('External resources are disabled in this preview.');
    return;
  }

  const upstream = http.request({
    hostname: host,
    port: upstreamPort,
    path: target.pathname + target.search,
    method: request.method,
    headers: request.headers,
  }, (result) => {
    const headers = {
      ...result.headers,
      'content-security-policy': contentSecurityPolicy,
      'x-dns-prefetch-control': 'off',
    };
    if (headers.location && new URL(headers.location, preview).origin !== preview.origin) {
      result.resume();
      response.writeHead(403).end('External redirects are disabled in this preview.');
      return;
    }
    response.writeHead(result.statusCode, headers);
    result.pipe(response);
  });
  upstream.on('error', () => {
    if (!response.headersSent) response.writeHead(502);
    response.end('The local Next.js preview is unavailable.');
  });
  request.pipe(upstream);
}).listen(previewPort, host, () => {
  console.log(`Local-only preview at http://${host}:${previewPort}/tools/docverse`);
});
