// node tests/shots.mjs <width> <height> <path>... : full-page screenshots to tests/output
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const [w, h, ...paths] = process.argv.slice(2), base = process.env.BASE ?? 'http://localhost:4194';
mkdirSync('tests/output', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
await Promise.all(paths.map(async (p) => {
  const c = await b.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce' }), pg = await c.newPage();
  await pg.goto(base + p, { waitUntil: 'networkidle' });
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } scrollTo(0, 0); });
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: `tests/output/${w}${p.replaceAll('/', '_')}.png`, fullPage: true });
}));
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 3000))]); process.exit();
