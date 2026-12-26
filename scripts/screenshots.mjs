import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

await mkdir('evidence', { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const [file, url] of [
    ['01-app', 'http://127.0.0.1:3000/'],
    ['02-health', 'http://127.0.0.1:3000/health'],
    ['03-metrics', 'http://127.0.0.1:3000/metrics'],
    ['04-prometheus-targets', 'http://127.0.0.1:9090/api/v1/targets'],
    ['04b-prometheus-ui', 'http://127.0.0.1:9090/targets']
  ]) {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: 'evidence/' + file + '.png', fullPage: true });
  }
  const grafana = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await grafana.setExtraHTTPHeaders({ Authorization: 'Basic ' + Buffer.from('admin:admin').toString('base64') });
  await grafana.goto('http://127.0.0.1:3001/api/datasources/uid/prometheus/health');
  await grafana.screenshot({ path: 'evidence/05-grafana-datasource.png', fullPage: true });
  await grafana.goto('http://127.0.0.1:3001/connections/datasources', { waitUntil: 'domcontentloaded' });
  await grafana.screenshot({ path: 'evidence/05b-grafana-ui.png', fullPage: true });
} finally {
  await browser.close();
}
