import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const [file, name] of [['ansible-first.log', '06-ansible-first'], ['ansible-second.log', '07-ansible-second']]) {
    const log = await readFile('evidence/' + file, 'utf8');
    await page.setContent('<html><body style="font:15px monospace;background:#fff;color:#111;padding:24px"><h2>' + file + '</h2><pre style="white-space:pre-wrap">' + escape(log) + '</pre></body></html>');
    await page.screenshot({ path: 'evidence/' + name + '.png', fullPage: true });
  }
} finally {
  await browser.close();
}
