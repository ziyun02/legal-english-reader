// 单元测固定套题：node tools/test_sets.js（需先在 out/ 起 8765 服务）
// 检查（示范课）：5 套、每套 20 术语 + 3 问答 + 3 翻译；押题卷优先作业原题；套题开始、继续、回看、重做；旧的随机单元测记录照常显示
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const P = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errs = []; P.on('pageerror', e => errs.push(e.message)); P.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  await P.addInitScript(() => {
    const s = async () => ({ text: 'ok' });
    s.json = async (pr) => {
      if (pr.includes('法律术语英译汉')) { const n = (pr.match(/学生：/g) || []).length; return { items: Array.from({ length: n }, (_, i) => ({ i: i + 1, score: 1, note: 'n' })) }; }
      if (pr.includes('阅读与问答')) return { points: 6, evidence: 2, language: 2, summary: 's', hits: [], fixes: [], revised: '', tip: '' };
      return { score: 10, understanding: 8, structure: 8, style: 8, summary: 's', segments: [], assembly: [], revised: '', tip: '' };
    };
    window.claude = { use: async (n) => n === 'sample' ? s : n === 'user' ? { id: async () => 'u' } : null };
    if (!localStorage.getItem('__seeded')) {
      localStorage.setItem('__seeded', '1');
      // 一条旧的随机单元测记录（没有 set 字段）
      localStorage.setItem('ler-demo-tests', JSON.stringify([{ id: 'Told1', kind: 'unit', lesson: 100, lessons: [100], mode: 'practice', minutes: 45, started: 1765000000000, finished: 1765000600000, abandoned: false, wrongFirst: false, updated: 1765000600000,
        items: [{ t: 'term', lesson: 100, id: 't-tangible-object', ans: '有形物品', sc: 1, max: 1, fb: null, at: 0 }] }]));
    }
  });
  let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
  const URL = 'http://localhost:8765/index.html';
  // 1. 数据：示范课的套题（问答 15 道，每套 3 道，排出 5 套）
  await P.goto(URL + '#home'); await P.waitForTimeout(1200);
  const r = await P.evaluate(async () => {
    const b = await (await fetch('parts/bank-l100.json')).json();
    const m = {}; ['terms', 'qa', 'trans'].forEach(k => b[k].forEach(x => m[x.id] = x));
    const sets = b.sets.map(s => {
      const g = t => s.items.filter(x => x.t === t).map(x => m[x.id]);
      const q = g('qa'), r = g('tr'), keys = x => x.paras.map(p => p.key);
      const clash = q.some(a => r.some(c => keys(a).some(k => keys(c).includes(k))));
      return { n: [g('term').length, q.length, r.length].join(), clash, tier: s.tier, hot: s.hot, ids: s.items.map(x => x.id), miss: s.items.some(x => !m[x.id]) };
    });
    const all = sets.flatMap(s => s.ids);
    const hwQA = b.qa.filter(x => /\bhw\b/.test(x.tags)).map(x => x.id), hwT = b.terms.filter(x => /\bhw\b/.test(x.tags)).map(x => x.id);
    const first3 = sets.slice(0, 3).flatMap(s => s.ids);
    return { len: sets.length, sets, dup: all.length !== new Set(all).size, hwT: hwT.every(id => first3.includes(id)), hwQA: hwQA.every(id => first3.includes(id)) };
  });
  ok(r.len === 5 && r.sets.every(s => s.n === '20,3,3' && !s.miss), '5 套（问答题不够 6 套时自动减少），每套 20 术语 + 3 问答 + 3 翻译');
  ok(!r.dup, '各套之间不重题');
  ok(r.sets.every(s => !s.clash), '同一套的问答和翻译不出自同一段');
  ok(r.sets.slice(0, 3).every(s => s.tier === '押题卷' && s.hot) && r.sets.slice(3).every(s => s.tier === '巩固卷' && !s.hot), '前 3 套押题卷、后 2 套巩固卷（名称来自 course.py）');
  ok(r.hwT && r.hwQA, '作业原题的术语和问答全在押题卷里');
  // 2. 单元测首页
  await P.goto(URL + '#test-l100'); await P.waitForTimeout(1500);
  ok(await P.locator('.ts-row').count() === 5, '单元测页列出 5 套');
  ok((await P.locator('.ts-row').first().textContent()).includes('建议下一套'), '第 1 套标“建议下一套”');
  ok((await P.locator('#test-body').textContent()).includes('随机 · 练习'), '旧的随机单元测记录仍在练习记录里');
  // 3. 开始第 2 套（练习模式）
  await P.click('.ts-row[data-set="2"] [data-set-go]'); await P.waitForTimeout(1500);
  let t = await P.evaluate(() => { const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); return ts[ts.length - 1]; });
  ok(t.set === 2 && t.kind === 'unit' && t.items.length === 26 && t.mode === 'practice', '开始第 2 套：记录带套号，26 道题');
  ok((await P.locator('#test-head').textContent()).includes('第 2 套'), '答题页标题显示第 2 套');
  await P.goto(URL + '#test-l100'); await P.waitForTimeout(1200);
  ok((await P.locator('.ts-row[data-set="2"]').textContent()).includes('做到一半') && await P.locator('.ts-row[data-set="2"] a:has-text("继续")').count() === 1, '没做完的套显示“继续”');
  // 交卷：把这套直接标成完成（模拟批改结果）
  await P.evaluate(() => { const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); const t = ts[ts.length - 1]; t.items.forEach((it, i) => it.sc = it.t === 'term' ? (i % 2) : 9); t.finished = Date.now(); t.updated = Date.now(); localStorage.setItem('ler-demo-tests', JSON.stringify(ts)); });
  await P.reload(); await P.waitForTimeout(1500);
  let row = await P.locator('.ts-row[data-set="2"]').textContent();
  ok(row.includes('最近') && row.includes('做过 1 次') && await P.locator('.ts-row[data-set="2"] a:has-text("回看")').count() === 1, '做完的套显示得分、次数和“回看”');
  // 再做一次
  await P.click('.ts-row[data-set="2"] [data-set-go]'); await P.waitForTimeout(1500);
  await P.evaluate(() => { const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); const t = ts[ts.length - 1]; t.items.forEach(it => it.sc = it.max); t.finished = Date.now(); t.updated = Date.now(); localStorage.setItem('ler-demo-tests', JSON.stringify(ts)); });
  await P.goto(URL + '#test-l100'); await P.reload(); await P.waitForTimeout(1500);
  row = await P.locator('.ts-row[data-set="2"]').textContent();
  ok(row.includes('做过 2 次') && row.includes('最高 110') && await P.locator('.ts-row[data-set="2"] .ts-hist a').count() === 2, '重做后两次记录都在，可分别回看');
  await P.click('.ts-row[data-set="2"] a:has-text("回看")'); await P.waitForTimeout(1500);
  ok((await P.locator('#test-body').textContent()).includes('110'), '回看页显示这一次的得分');
  // 4. 随机抽一套照旧
  await P.goto(URL + '#test-l100'); await P.waitForTimeout(1200);
  await P.click('#t-go'); await P.waitForTimeout(1500);
  t = await P.evaluate(() => { const ts = JSON.parse(localStorage.getItem('ler-demo-tests')); return ts[ts.length - 1]; });
  ok(!t.set && t.items.length === 12 && t.minutes === 45, '随机抽一套：10 术语 + 1 问答 + 1 翻译，45 分钟，不带套号');
  // 5. 首页
  await P.goto(URL + '#home'); await P.waitForTimeout(1200);
  ok((await P.locator('body').textContent()).includes('套题已做 1 / 5'), '首页课程卡显示套题进度');
  await P.goto(URL + '#test-l100'); await P.waitForTimeout(1500);
    await P.setViewportSize({ width: 390, height: 844 }); await P.waitForTimeout(400);
  const ovf = await P.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(!ovf, '手机宽度没有横向溢出');
  ok(!errs.length, '没有脚本错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fail ? `\n${fail} 项未通过` : '\n全部通过');
  process.exit(fail ? 1 : 0);
})();
