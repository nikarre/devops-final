import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const results = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function retry(name, fn) {
  let error;
  for (let i = 0; i < 45; i++) {
    try {
      const result = await fn();
      results.push({ name, result });
      console.log(name + ':', JSON.stringify(result));
      return;
    } catch (e) {
      error = e;
      await sleep(2000);
    }
  }
  throw error;
}
async function request(url, options) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000), ...options });
  assert.equal(res.status, 200);
  return res;
}
const app = 'http://127.0.0.1:3000';
const prometheus = 'http://127.0.0.1:9090';
const grafana = 'http://127.0.0.1:3001';
const headers = { Authorization: 'Basic ' + Buffer.from('admin:admin').toString('base64') };

await retry('GET /', async () => {
  const body = await (await request(app)).text();
  assert.equal(body, 'DevOps Final Project');
  return body;
});
await retry('GET /health', async () => {
  const body = await (await request(app + '/health')).json();
  assert.deepEqual(body, { status: 'ok' });
  return body;
});
await retry('GET /metrics', async () => {
  const body = await (await request(app + '/metrics')).text();
  assert.match(body, /process_cpu_user_seconds_total/);
  assert.match(body, /http_requests_total/);
  return body.split('\n').filter(line => /^http_requests_total|^# (HELP|TYPE) http_requests_total/.test(line));
});
await retry('Prometheus target app', async () => {
  const body = await (await request(prometheus + '/api/v1/targets')).json();
  const target = body.data.activeTargets.find(item => item.labels.job === 'app');
  assert.equal(target?.health, 'up');
  return { scrapeUrl: target.scrapeUrl, health: target.health };
});
await retry('Prometheus query', async () => {
  const body = await (await request(prometheus + '/api/v1/query?query=http_requests_total')).json();
  assert.ok(body.data.result.length > 0);
  return body.data.result;
});
await retry('Grafana health', async () => {
  const body = await (await request(grafana + '/api/health')).json();
  assert.equal(body.database, 'ok');
  return body;
});
await retry('Grafana Prometheus datasource', async () => {
  const body = await (await request(grafana + '/api/datasources/uid/prometheus', { headers })).json();
  assert.equal(body.url, 'http://prometheus:9090');
  assert.equal(body.type, 'prometheus');
  const health = await (await request(grafana + '/api/datasources/uid/prometheus/health', { headers })).json();
  assert.equal(health.status, 'OK');
  return { name: body.name, url: body.url, health: health.status };
});
await mkdir('evidence', { recursive: true });
await writeFile('evidence/stack-check.json', JSON.stringify(results, null, 2));
