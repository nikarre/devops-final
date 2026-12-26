import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { Registry, Counter, collectDefaultMetrics } from 'prom-client';

export function createApp() {
  const registry = new Registry();
  collectDefaultMetrics({ register: registry });
  const requests = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status'],
    registers: [registry]
  });

  return http.createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const route = ['/', '/health', '/metrics'].includes(path) ? path : 'other';
    let status = 200;
    let type = 'text/plain; charset=utf-8';
    let body;
    if (req.method !== 'GET' || route === 'other') {
      status = 404;
      body = 'Not found';
    } else if (path === '/') {
      body = 'DevOps Final Project';
    } else if (path === '/health') {
      type = 'application/json';
      body = JSON.stringify({ status: 'ok' });
    }
    requests.inc({ method: req.method, route, status: String(status) });
    if (req.method === 'GET' && path === '/metrics') {
      type = registry.contentType;
      body = await registry.metrics();
    }
    res.writeHead(status, { 'Content-Type': type });
    res.end(body);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, '0.0.0.0', () => console.log('Server started on port ' + port));
}
