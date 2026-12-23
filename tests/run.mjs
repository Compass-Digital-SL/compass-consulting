// npm test (after npm run build). Serves dist with the headers from vercel.json, then checks
// the HTML, links, layout, accessibility, menu, approach diagram and enquiry form in Chrome.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = 'dist', fails = []; let passed = 0;
const ok = (c, msg) => { if (c) passed++; else { fails.push(msg); console.log('FAIL', msg); } };
const part = process.argv[2];                       // optional: html | layout | axe | use
const only = Number(process.argv[3]) || 0;          // optional: one viewport width for layout and axe
const want = (p) => !part || part === p;

/* ---- server ---- */
const headers = Object.fromEntries(JSON.parse(readFileSync('vercel.json')).headers.at(-1).headers.map((h) => [h.key, h.value]));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = createServer((q, r) => {
  let f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); let code = 200;
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { f = join(root, '404.html'); code = 404; }
  r.writeHead(code, { ...headers, 'Content-Type': types[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise((d) => server.listen(0, d));
const base = `http://localhost:${server.address().port}`;

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const pages = walk(root).filter((f) => f.endsWith('index.html')).map((f) => f.slice(root.length).replaceAll('\\', '/').replace('index.html', '')).sort();

/* ---- static HTML ---- */
if (want('html')) {
  const html = Object.fromEntries(pages.map((p) => [p, readFileSync(join(root, p, 'index.html'), 'utf8')]));
  const seen = { title: {}, desc: {} }, map = readFileSync(join(root, 'sitemap-0.xml'), 'utf8');
  for (const [p, h] of Object.entries(html)) {
    const title = h.match(/<title>(.*?)<\/title>/)?.[1], desc = h.match(/name="description" content="(.*?)"/)?.[1];
    ok(title && !seen.title[title], `${p} title missing or repeated`); seen.title[title] = p;
    ok(desc?.length > 40 && !seen.desc[desc], `${p} description missing or repeated`); seen.desc[desc] = p;
    ok((h.match(/<h1[\s>]/g) ?? []).length === 1, `${p} needs exactly one h1`);
    ok(h.includes(`rel="canonical" href="https://compass-consulting-two.vercel.app${p}"`), `${p} canonical`);
    const og = h.match(/og:image" content="https:\/\/[^/]+(.*?)"/)?.[1]; ok(og && existsSync(join(root, og)), `${p} og image ${og}`);
    ok(!/<img(?![^>]*\salt)/.test(h), `${p} image without alt`);
    ok(!/<img(?![^>]*\swidth=)/.test(h), `${p} image without size`);
    for (const m of h.matchAll(/ld\+json">(.*?)<\/script>/g)) { try { JSON.parse(m[1]); passed++; } catch { ok(false, `${p} structured data`); } }
    ok(map.includes(`vercel.app${p}</loc>`), `${p} not in sitemap`);
    for (const [, href] of h.matchAll(/<a[^>]*\shref="([^"]*)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href)) { ok(false, `${p} unexpected external link ${href}`); continue; }
      const [path, hash] = href.replace(/\?[^#]*/, '').split('#'), target = path || p;
      ok(html[target], `${p} broken link ${href}`);
      if (hash && html[target]) ok(html[target].includes(`id="${hash}"`), `${p} broken anchor ${href}`);
    }
  }
  ok(readFileSync(join(root, 'robots.txt'), 'utf8').includes('sitemap-index.xml'), 'robots.txt sitemap');
}

/* ---- browser ---- */
const browser = part === 'html' ? null : await chromium.launch({ channel: 'chrome' });
const pool = async (jobs, n = 4) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };
const open = async (w, h, path, opts = {}) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, ...opts }), p = await c.newPage(); p.errs = [];
  p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); p.on('pageerror', (e) => p.errs.push(String(e)));
  p.on('response', (r) => r.status() >= 400 && !path.includes('nowhere') && p.errs.push(`${r.status()} ${r.url()}`));
  await p.goto(base + path, { waitUntil: 'load' }); return p;
};

if (want('layout')) await pool([[360, 740], [768, 1024], [1100, 800], [1440, 900], [1920, 1080]].filter(([w]) => !only || w === only).flatMap(([w, h]) => pages.map((path) => async () => {
  const p = await open(w, h, path, { reducedMotion: 'reduce' });
  const r = await p.evaluate(async () => {
    const imgs = [...document.images].filter((i) => i.offsetWidth); imgs.forEach((i) => { i.loading = 'eager'; });
    for (let n = 0; n < 160 && imgs.some((i) => !i.complete); n++) await new Promise((r) => setTimeout(r, 50));
    const vw = document.documentElement.clientWidth;
    const out = [...document.querySelectorAll('h1,h2,h3,p,a,li,button,input,select,textarea,label,dd,dt')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > vw + 1 || b.left < -1) && !e.closest('dialog,.sr,.skip'); }).map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 30));
    return { over: document.documentElement.scrollWidth - vw, broken: imgs.filter((i) => !i.naturalWidth).length, out };
  });
  ok(r.over <= 0, `${path} @${w} overflows by ${r.over}px`); ok(!r.out.length, `${path} @${w} off screen: ${r.out.slice(0, 3)}`);
  ok(!r.broken, `${path} @${w} ${r.broken} broken images`); ok(!p.errs.length, `${path} @${w} console: ${p.errs.slice(0, 2)}`);
  await p.context().close();
})));

if (want('axe')) {
  const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
  await pool([1440, 390].filter((w) => !only || w === only).flatMap((w) => [...pages, '/nowhere/'].map((path) => async () => {
    const p = await open(w, 860, path, { reducedMotion: 'reduce', bypassCSP: true });
    await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true; }));
    await p.evaluate(axe);
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((x) => `${x.id} (${x.nodes.length}) ${x.nodes[0].target} ${x.nodes[0].any[0]?.message?.slice(0, 110) ?? ''}`));
    ok(!v.length, `${path} @${w} axe: ${v.join(' | ')}`); await p.context().close();
  })));
}

if (want('use')) await pool([
  async () => { // mobile menu
    const p = await open(390, 844, '/'); const d = p.locator('dialog#menu'), b = p.getByRole('button', { name: 'Menu' });
    await b.click(); ok(await d.isVisible(), 'menu opens'); await p.keyboard.press('Escape'); await d.waitFor({ state: 'hidden' });
    ok(await b.evaluate((e) => e === document.activeElement), 'focus returns to the menu button');
    await b.click(); await d.getByRole('button', { name: 'Close' }).click(); await d.waitFor({ state: 'hidden' }); passed++;
    await b.click(); await d.getByRole('link', { name: 'Industries' }).click(); await p.waitForURL('**/industries/'); passed++;
    ok(!p.errs.length, `menu console: ${p.errs}`); await p.context().close();
  },
  async () => { // desktop navigation, one click each
    const p = await open(1440, 900, '/');
    for (const [n, u] of [['Expertise', '/expertise/'], ['Industries', '/industries/'], ['Our approach', '/approach/'], ['Insights', '/insights/'], ['About', '/about/'], ['Contact', '/contact/'], ['Home', '/']]) {
      const l = p.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: n, exact: true }); await l.click(); await p.waitForURL(base + u);
      ok(await p.locator(`.links a[href="${u}"]`).getAttribute('aria-current') === 'page', `${n} marked current`);
    }
    await p.getByRole('banner').getByRole('link', { name: 'Book a consultation' }).click(); await p.waitForURL('**/contact/'); passed++;
    await p.goto(base + '/'); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.className) === 'skip', 'skip link is first'); await p.keyboard.press('Enter');
    ok(await p.evaluate(() => document.activeElement.id) === 'main', 'skip link moves focus'); await p.context().close();
  },
  async () => { // approach diagram follows the stages, with and without motion
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const p = await open(1440, 900, '/approach/', { reducedMotion }), seen = new Set();
      for (let i = 1; i <= 5; i++) {
        await p.evaluate((n) => { const e = document.querySelector(`#stage-${n}`).getBoundingClientRect(); scrollTo({ top: scrollY + e.top + e.height / 2 - innerHeight / 2, behavior: 'instant' }); }, i);
        await p.waitForTimeout(900);
        ok(await p.evaluate((n) => !document.querySelector(`#stage-${n}`).hasAttribute('data-off'), i), `stage ${i} active (${reducedMotion})`);
        ok(await p.locator('.stick svg').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), `diagram in view at stage ${i} (${reducedMotion})`);
        seen.add(await p.evaluate(() => ['lines', 'tri', 'here', 'trail', 'next'].map((k) => { const e = document.querySelector(`[data-k=${k}]`); return e.getAttribute('opacity') + (e.getAttribute('cx') ?? ''); }).join()));
      }
      ok(seen.size === 5, `five distinct diagram states (${reducedMotion}), got ${seen.size}`); ok(!p.errs.length, `diagram console: ${p.errs}`); await p.context().close();
    }
  },
  async () => { // the homepage headline never reaches the dark doorway in the hero image
    const p = await open(1440, 900, '/', { reducedMotion: 'reduce' });
    for (const [w, h] of [[768, 1024], [820, 1180], [844, 390], [1000, 800], [1024, 768], [1180, 820], [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1300]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(80);
      const g = await p.evaluate(() => { const pic = document.querySelector('.pic.wide'); if (!pic.offsetWidth) return null; const b = pic.getBoundingClientRect(), k = Math.max(b.width / 2000, b.height / 1125);
        const text = Math.max(...[...document.querySelectorAll('h1 span')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; })); return { text, door: b.right - 289 * k }; });
      ok(!g || g.text < g.door, `headline reaches the doorway at ${w}x${h}: ${JSON.stringify(g)}`);
    }
    await p.context().close();
  },
  async () => { // FAQ
    const p = await open(1440, 900, '/contact/'); const d = p.locator('details'); await d.nth(0).locator('summary').press('Enter'); await d.nth(1).locator('summary').press('Enter');
    ok(await d.nth(1).evaluate((e) => e.open) && !(await d.nth(0).evaluate((e) => e.open)), 'one answer open at a time'); await p.context().close();
  },
  async () => { // enquiry form
    const p = await open(1440, 900, '/contact/?area=operations-and-teams'), sent = [], logs = [];
    p.on('request', (r) => { if (r.method() !== 'GET' || /Jordan|example/.test(r.url())) sent.push(r.url()); }); p.on('console', (m) => logs.push(m.text()));
    const send = p.getByRole('button', { name: 'Send enquiry (demo)' });
    ok(await p.locator('#area').inputValue() === 'operations-and-teams', 'area preselected from link');
    await send.click(); ok(await p.locator('[data-errors] li').count() === 4, 'four missing answers listed');
    ok(await p.evaluate(() => document.activeElement.hasAttribute('data-errors')), 'focus moves to the error list');
    ok(await p.locator('#email').getAttribute('aria-invalid') === 'true' && (await p.locator('#email').getAttribute('aria-describedby')).includes('email-e'), 'errors linked to fields');
    await p.locator('[data-errors] a').first().click(); ok(await p.evaluate(() => document.activeElement.id) === 'challenge', 'error link focuses the field');
    await p.getByLabel('Main business challenge').fill('Orders are late.'); await p.getByLabel('Company name').fill('Test company'); await p.getByLabel('Full name').fill('Jordan Test');
    await p.getByLabel('Business email').fill('not-an-email'); await p.getByRole('radio', { name: 'Phone' }).check(); await send.click();
    ok(await p.locator('[data-errors] li').count() === 2, 'bad email and missing phone caught');
    await p.getByLabel('Business email').fill('jordan@example.com'); ok(await p.locator('#email-e').count() === 0, 'error clears once fixed');
    await p.getByLabel('Phone number').fill('+00 000 0000'); await send.click();
    ok(await p.getByText('Nothing was sent').isVisible() && await p.locator('#enquiry').isHidden(), 'honest demo confirmation shown');
    ok(await p.evaluate(() => document.activeElement.hasAttribute('data-done')), 'focus moves to the confirmation');
    ok(!sent.length && !p.url().includes('Jordan') && !logs.length, `nothing sent, logged or put in the URL: ${sent} ${logs}`);
    await p.getByRole('button', { name: 'Return to my answers' }).click(); ok(await p.locator('#name').inputValue() === 'Jordan Test', 'answers kept'); await p.context().close();
  },
  async () => { // no JavaScript: content readable, form cannot submit
    const p = await open(390, 844, '/contact/', { javaScriptEnabled: false }); ok(await p.locator('#enquiry button').isDisabled(), 'form disabled without JavaScript');
    await p.goto(base + '/'); ok(await p.locator('.links').isVisible(), 'navigation visible without JavaScript'); await p.context().close();
  },
  async () => { // layout stability and weight of the homepage
    const p = await open(390, 844, '/'); let bytes = 0, js = 0;
    await p.route('**', (r) => r.continue()); p.on('response', async (r) => { const n = (await r.body().catch(() => '')).length; bytes += n; if (r.url().endsWith('.js')) js += n; });
    await p.addInitScript(() => { window.cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    await p.reload({ waitUntil: 'networkidle' }); const cls = await p.evaluate(() => window.cls);
    ok(cls < 0.05, `layout shift ${cls}`); ok(js < 15000, `script weight ${js}`); console.log(`home on a phone: ${Math.round(bytes / 1024)} KB before compression, ${js} B script, layout shift ${cls.toFixed(4)}`); await p.context().close();
  },
], 3);

// Chrome on Windows can take a minute to close; process.exit ends it anyway.
await Promise.race([browser?.close(), new Promise((r) => setTimeout(r, 3000))]); server.close();
console.log(`${part ?? 'all'}: ${passed} checks passed, ${fails.length} failed, ${pages.length} pages`);
process.exit(fails.length ? 1 : 0);
