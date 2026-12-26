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
    ['04-prometheus-targets', 'http://127.0.0.1:9090/targets']
  ]) {
    await page.goto(url, { waitUntil: 'networkidle' });
    if (file === '04-prometheus-targets') await page.getByText('app:3000', { exact: false }).first().waitFor();
    await page.screenshot({ path: 'evidence/' + file + '.png', fullPage: true });
  }
  await page.goto('http://127.0.0.1:3001/login', { waitUntil: 'networkidle' });
  await page.locator('input[name="user"]').fill('admin');
  await page.locator('input[name="password"]').fill('admin');
  await page.getByRole('button', { name: /log in/i }).click();
  await page.waitForURL(url => !url.pathname.includes('login'));
  if (page.url().includes('password')) {
    await page.getByText('Skip', { exact: true }).click();
  }
  await page.goto('http://127.0.0.1:3001/connections/datasources', { waitUntil: 'networkidle' });
  await page.getByText('Prometheus', { exact: true }).first().waitFor();
  await page.screenshot({ path: 'evidence/05-grafana-datasource.png', fullPage: true });
} finally {
  await browser.close();
}
