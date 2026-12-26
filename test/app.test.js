import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import pg from 'pg';

let server;
let base;
before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

test('GET /', async () => {
  const res = await fetch(base);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'DevOps Final Project');
});
test('GET /health', async () => {
  const res = await fetch(base + '/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});
test('GET /metrics', async () => {
  const res = await fetch(base + '/metrics');
  const metrics = await res.text();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/plain/);
  assert.match(metrics, /process_cpu_user_seconds_total/);
  assert.match(metrics, /http_requests_total\{method="GET",route="\/health",status="200"\} [1-9]/);
});
test('unknown route returns 404', async () => {
  assert.equal((await fetch(base + '/unknown')).status, 404);
});
test('PostgreSQL connection', { skip: !process.env.DATABASE_URL }, async () => {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const result = await client.query('SELECT 1 AS value');
    assert.equal(result.rows[0].value, 1);
  } finally {
    await client.end();
  }
});
