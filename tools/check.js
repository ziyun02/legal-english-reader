// 通用检查：node tools/check.js [lesson]  —— 需先在 out/ 目录起本地服务：python3 -m http.server 8765
// 逐个打开已上线部分（桌面 1360 宽、手机 390 宽），报告页面错误、横向溢出，截图到 /tmp/check/
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const only = process.argv[2];
  fs.mkdirSync('/tmp/check', { recursive: true });
  const b = await chromium.launch();
  const ctx = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.addInitScript(() => { const s = async () => ({ text: 'ok' }); s.json = async () => ({}); window.claude = { use: async (n) => n === 'sample' ? s : n === 'user' ? { id: async () => 'u' } : null }; });
    return p; };
  const p = await ctx(1360, 900), m = await ctx(390, 844);
  const errs = [];
  [p, m].forEach(x => { x.on('pageerror', e => errs.push(e.message)); x.on('console', c => { if (c.type() === 'error' && !/fonts|ERR_|Failed to load/.test(c.text())) errs.push(c.text()); }); });
  await p.goto('http://localhost:8765/index.html#home'); await p.waitForTimeout(1200);
  const parts = await p.evaluate((only) => { const out = []; document.querySelectorAll('#lesson-list a.lesson-row').forEach(a => out.push(a.getAttribute('href'))); return out; }, only);
  const ids = await p.evaluate(() => JSON.parse(document.getElementById('catalog').textContent).lessons.flatMap(L => L.parts.filter(x => x.status === 'ready').map(x => x.id)));
  const list = ['home', 'mock'].concat(ids.filter(id => !only || id.startsWith('l' + only + '-'))).concat(only ? ['test-l' + only, 'bank-l' + only] : []);
  for (const id of list) {
    for (const [pg, tag] of [[p, 'd'], [m, 'm']]) {
      const before = errs.length;
      await pg.goto('http://localhost:8765/index.html#' + id); await pg.waitForTimeout(1500);
      const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
      const vw = tag === 'd' ? 1360 : 390;
      await pg.screenshot({ path: `/tmp/check/${id}-${tag}.png` });
      console.log(`${id} [${tag}] ${sw > vw + 1 ? '横向溢出 ' + sw : 'ok'}${errs.length > before ? ' 错误: ' + errs.slice(before).join(' | ') : ''}`);
    }
  }
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
