// 期末模拟测、专项练习、成绩分析、用时提示、纸质试卷、全课术语总复习：NODE_PATH=$(npm root -g) node tools/test_mock.js（需先 python3 build.py，并在 out/ 起 8765 服务）
// 有题库的课从目录里读（示范课只有一课：课号 100，页面显示 Lesson 0）；多课时另查每课大题 1–2 道、术语 2–3 个。
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const P = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errs = []; P.on('pageerror', e => errs.push(e.message)); P.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  await P.addInitScript(() => {
    const s = async () => ({ text: 'ok' });
    s.json = async (pr) => {
      if (pr.includes('法律术语英译汉')) { const n = (pr.match(/学生：/g) || []).length; return { items: Array.from({ length: n }, (_, i) => ({ i: i + 1, score: i % 2, note: 'n' })) }; }
      if (pr.includes('阅读与问答')) return { points: 4, evidence: 1, language: 2, summary: 's', hits: [], fixes: [], revised: '', tip: '' };
      return { score: 8, understanding: 8, structure: 8, style: 8, summary: 's', segments: [{ en: 'x', yours: 'y', ok: true, better: '', type: '', note: '' }], assembly: [], revised: '', tip: '' };
    };
    window.__dl = [];
    const dl = { save: async (o) => { window.__dl.push(o); return {}; } };
    window.claude = { use: async (n) => n === 'sample' ? s : n === 'downloads' ? dl : n === 'user' ? { id: async () => 'u' } : null };
  });
  let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
  const URL = 'http://localhost:8765/index.html';
  await P.goto(URL + '#home'); await P.waitForTimeout(1200);
  const LS = await P.evaluate(() => JSON.parse(document.getElementById('catalog').textContent).lessons.filter(L => L.bank).map(L => L.no));
  const multi = LS.length > 1;
  console.log('有题库的课：' + LS.join('、'));
  ok(!(await P.locator('#home-mock').textContent()).includes('其余各课'), '首页模拟测卡片没有过时文字');
  await P.goto(URL + '#mock'); await P.waitForTimeout(1500);
  const home = await P.locator('#test-body').textContent();
  ok(!home.includes('其余各课') && home.includes('专项练习') && home.includes('纸质试卷') && home.includes('术语总复习'), '模拟测首页：专项练习、纸质试卷、术语总复习入口');
  // 抽题分布：连抽 8 套
  let distOK = true, overlapOK = true, cntOK = true;
  for (let k = 0; k < 8; k++) {
    await P.goto(URL + '#mock'); await P.waitForTimeout(700);
    await P.click('#t-go'); await P.waitForTimeout(900);
    const r = await P.evaluate(async () => {
      const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); const t = ts[ts.length - 1];
      const banks = {}; for (const no of t.lessons) banks[no] = await (await fetch('parts/bank-l' + no + '.json')).json();
      const keys = it => { const b = banks[it.lesson]; const d = (it.t === 'qa' ? b.qa : b.trans).find(x => x.id === it.id); return d.paras.map(p => p.key); };
      const big = t.items.filter(it => it.t !== 'term'), terms = t.items.filter(it => it.t === 'term');
      const bl = {}, tl = {}; big.forEach(it => bl[it.lesson] = (bl[it.lesson] || 0) + 1); terms.forEach(it => tl[it.lesson] = (tl[it.lesson] || 0) + 1);
      const seen = {}; let ov = false; big.forEach(it => keys(it).forEach(k => { if (seen[k]) ov = true; seen[k] = 1; }));
      t.abandoned = true; t.finished = Date.now(); localStorage.setItem('ler-demo-tests', JSON.stringify(ts));
      return { n: [terms.length, t.items.filter(i => i.t === 'qa').length, t.items.filter(i => i.t === 'tr').length], bl, tl, ov, L: t.lessons };
    });
    if (r.n.join() !== '10,3,3') cntOK = false;
    if (multi && !r.L.every(no => bl1(r.bl[no]) && r.tl[no] >= 2 && r.tl[no] <= 3)) { distOK = false; console.log(JSON.stringify(r)); }
    if (r.ov) overlapOK = false;
  }
  function bl1(x) { return x >= 1 && x <= 2; }
  ok(cntOK, '每套 10 术语 + 3 问答 + 3 翻译');
  if (multi) ok(distOK, '8 套里每课大题 1–2 道、术语 2–3 个');
  ok(overlapOK, '同一套里问答和翻译不出自同一段落');
  // 考试：用时提示与交卷报告
  await P.reload(); await P.waitForTimeout(1200);
  await P.goto(URL + '#mock'); await P.waitForTimeout(800); await P.click('#t-go'); await P.waitForTimeout(1200);
  ok((await P.locator('#tsug-term').textContent()).includes('建议 10 分'), '术语一节显示建议用时');
  const qi = await P.evaluate(() => document.querySelector('.tq').dataset.i);
  ok(/建议 2[56] 分/.test(await P.locator('#tsug-' + qi).textContent()), '问答显示建议用时约 26 分钟（150 分钟等比例）');
  await P.focus(`.tq-in[data-i="${qi}"]`); await P.fill(`.tq-in[data-i="${qi}"]`, 'An answer.'); await P.waitForTimeout(1200);
  await P.fill('.tt-in[data-i="0"]', '测试');
  await P.click('#t-submit'); await P.click('#t-submit'); await P.waitForTimeout(4000);
  const rep = await P.locator('#t-result').textContent();
  ok(rep.includes('成绩分析') && (await P.locator('.rep-t tbody tr').count()) === LS.length + 1, '交卷后成绩分析表：各课 + 合计');
  ok(rep.includes('需要回去复习的题') && (await P.locator('.rep-weak .pk-link').count()) > 0, '薄弱题列表带原文链接');
  ok(rep.includes('用时：'), '报告显示用时');
  ok(rep.includes('模拟测成绩走势'), '报告显示成绩走势');
  await P.screenshot({ path: '/tmp/check/mock-report.png', fullPage: false });
  // 专项练习
  await P.goto(URL + '#mock'); await P.waitForTimeout(900);
  await P.click('#dr-go'); await P.waitForTimeout(1200);
  let dr = await P.evaluate(() => { const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); const t = ts[ts.length - 1]; const c = {}; t.items.forEach(i => c[i.lesson] = (c[i.lesson] || 0) + 1); return { kind: t.kind, drill: t.drill, n: t.items.length, c, mode: t.mode }; });
  ok(dr.kind === 'drill' && dr.drill === 'term' && dr.n === 20 && Object.values(dr.c).every(x => x === 20 / LS.length) && dr.mode === 'practice', '术语快练：20 题，各课平均分配，练习模式');
  ok((await P.locator('#test-head').textContent()).includes('术语快练'), '专项练习页标题');
  await P.goto(URL + '#mock'); await P.waitForTimeout(900);
  await P.check('input[name=dr-type][value=qa]'); await P.selectOption('#dr-l', String(LS[0])); await P.click('#dr-go'); await P.waitForTimeout(1200);
  dr = await P.evaluate((no) => { const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); const t = ts[ts.length - 1]; return { drill: t.drill, n: t.items.length, L: t.lessons, all: t.items.every(i => i.lesson === no && i.t === 'qa') }; }, LS[0]);
  ok(dr.drill === 'qa' && dr.n === 3 && dr.all, '问答专项：只选一课时 3 道都出自这一课');
  await P.goto(URL + '#mock'); await P.waitForTimeout(900);
  ok((await P.locator('#test-body').textContent()).includes('专项练习记录'), '模拟测首页有专项练习记录');
  // 纸质试卷
  await P.click('#pp-go'); await P.waitForTimeout(1500);
  const pp = await P.evaluate(() => window.__dl[0] && { f: window.__dl[0].filename, d: window.__dl[0].data });
  ok(pp && /\.html$/.test(pp.f) && pp.d.includes('一、法律术语英译汉') && pp.d.includes('参考答案与评分要点') && (pp.d.match(/Question:/g) || []).length === 3, '纸质试卷：题目三部分 + 参考答案');
  // 术语总复习
  await P.goto(URL + '#gloss'); await P.waitForTimeout(2500);
  const tot = await P.evaluate(async (ls) => { let n = 0; for (const no of ls) n += (await (await fetch('parts/bank-l' + no + '.json')).json()).terms.length; return n; }, LS);
  const rows = await P.locator('.gl-r').count();
  ok(rows === tot, '术语总复习列出各课全部术语（' + rows + '）');
  if (multi) { await P.click(`.chip2[data-lf="${LS[LS.length - 1]}"]`); await P.waitForTimeout(200); ok((await P.locator('.gl-r').count()) < rows, '按课筛选'); }
  await P.click('.gl-tabs button[data-v="card"]'); await P.click('#fc-go'); await P.waitForTimeout(200); await P.click('#fc-flipb'); await P.click('.fc-rate .r2'); await P.waitForTimeout(200);
  const ck = await P.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('ler-demo-cards') || '{}')));
  ok(ck.some(k => new RegExp('^(' + LS.join('|') + ')\\|t-').test(k)), '闪卡进度按课存（与各课术语表共用）');
  // 单元测回归
  await P.goto(URL + '#test-l' + LS[0]); await P.waitForTimeout(900); await P.click('#t-go'); await P.waitForTimeout(1000);
  ok((await P.locator('.tt').count()) === 10 && (await P.locator('.tq').count()) === 2, '单元测仍是 10 术语 + 1 问答 + 1 翻译');
  // 手机
  const M = await b.newPage({ viewport: { width: 390, height: 844 } });
  await M.addInitScript(() => { const s = async () => ({}); s.json = async () => ({}); window.claude = { use: async (n) => n === 'sample' ? s : n === 'user' ? { id: async () => 'u' } : null }; });
  for (const h of ['mock', 'gloss']) { await M.goto(URL + '#' + h); await M.waitForTimeout(1800); ok((await M.evaluate(() => document.documentElement.scrollWidth)) <= 391, '手机 #' + h + ' 无横向溢出'); await M.screenshot({ path: '/tmp/check/m-' + h + '.png', fullPage: true }); }
  ok(!errs.length, '没有页面错误' + (errs.length ? '：' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fail ? `\n${fail} 项未通过` : '\n全部通过');
  await b.close(); process.exit(fail ? 1 : 0);
})();
