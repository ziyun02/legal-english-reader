// 课后作业三处交互的测试：NODE_PATH=$(npm root -g) node tools/test_hw_redo.js   —— 需先在 out/ 起本地服务（端口 8765）
// 1. 术语汉译英：单题“重做这题”、“只重做错题”，旧记录（没有 rd 字段）照常读出、不丢；
// 2. 选择题、判断题的“原文依据”在侧边打开这一段并高亮依据句（示范课）；
// 3. 简答题：左边相关段落、右边侧栏题目；已有作答保留；切题时左边跟着跳；批改只附本题段落；交卷后的“原文依据”定位到左边（示范课）。
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const QA = { points: 7, evidence: 2.5, language: 2.5, summary: '要点基本答到了', hits: [{ point: 1, got: 'yes', note: '好' }], fixes: [], revised: 'x', tip: 'y' };
const T0 = 1765000000000;
// 用户已有的记录（存在账号数据库里）：术语 12 题里写了 4 题、批改过 3 题（1 对、1 半对、1 错），已点过“直接看答案”；简答第 1 题写了答案
const SEED = {
  'study/u/hw/l100': { ans: ['tangible object', 'spoliation', 'rule of lenity', 'x', '', '', '', '', '', '', '', ''], sc: [1, 0.5, null, 0], fb: ['与参考译法一致。', '半对', '', '不对'], shown: true, updated: T0 },
  'study/u/short/l100-hwsa': { ans: { 1: 'My earlier answer about the canon against surplusage.' }, sc: {}, fb: {}, at: {}, t: { 1: T0 }, prev: [], updated: T0 },
};
const mock = `(() => {
  if (!sessionStorage.getItem('__db')) sessionStorage.setItem('__db', ${JSON.stringify(JSON.stringify(SEED))});
  const load = () => JSON.parse(sessionStorage.getItem('__db') || '{}'), save = (s) => sessionStorage.setItem('__db', JSON.stringify(s));
  const db = {
    collection: (path) => ({ get: async () => { const s = load(); return { docs: Object.keys(s).filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(k => ({ id: k.slice(path.length + 1), data: () => Object.freeze(JSON.parse(JSON.stringify(s[k]))) })) }; } }),
    doc: (path) => ({ get: async () => { const s = load(); return { exists: path in s, data: () => s[path] }; }, set: async (v) => { const s = load(); s[path] = JSON.parse(JSON.stringify(v)); save(s); }, delete: async () => { const s = load(); delete s[path]; save(s); } }),
  };
  window.__json = [];
  const sample = async (turns, o) => { if (o && o.onText) o.onText({ text: '好的' }); return { text: '好的' }; };
  sample.json = async (p) => { window.__json.push(p); if (/法律术语汉译英/.test(p)) return { items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => ({ i, score: 0, note: '再想想' })) }; return ${JSON.stringify(QA)}; };
  window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => 'u' } : null };
})();`;

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const P = await ctx.newPage();
  await P.addInitScript(mock);
  P.on('pageerror', e => errs.push(e.message));
  P.on('console', c => { if (c.type() === 'error' && !/fonts|ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });
  const db = () => P.evaluate(() => JSON.parse(sessionStorage.getItem('__db')));

  console.log('1. 术语汉译英：部分重做');
  await P.goto(URL + '#l100-7'); await P.waitForTimeout(2200);
  const vals = () => P.$$eval('#l100-7-tm .hwt-in', a => a.map(x => x.value));
  let v = await vals();
  ok(v[0] === 'tangible object' && v[1] === 'spoliation' && v[3] === 'x', '已有的作答原样读出');
  ok(await P.locator('#hfb100-2').textContent().then(t => /参考/.test(t)), '看过答案的未批改题仍显示参考答案（旧记录没有 rd 字段）');
  ok(await P.locator('#hw-redo-wrong').isVisible(), '有错题时出现“只重做错题”');
  // 单题重做：第 2 题（半对）
  await P.click('#hw100-1 .hw-redo1'); await P.waitForTimeout(300);
  v = await vals();
  ok(v[1] === '' && v[0] === 'tangible object' && v[2] === 'rule of lenity' && v[3] === 'x', '“重做这题”只清空这一题，其他题不动');
  ok(await P.locator('#hfb100-1').textContent() === '', '重做的这题参考答案收起');
  ok(/参考/.test(await P.locator('#hfb100-2').textContent()), '其他题的参考答案仍显示');
  ok(await P.evaluate(() => document.activeElement && document.activeElement.dataset.i === '1'), '光标移到这一题');
  let d = (await db())['study/u/hw/l100'];
  ok(d.ans[1] === '' && d.sc[1] === null && d.ans[0] === 'tangible object' && d.sc[0] === 1 && d.sc[3] === 0 && d.rd[1] === true, '单题重做已存进账号，其他题的作答和分数不变');
  // 只重做错题：第 4 题（0 分）以及看过答案而没批改的题
  await P.click('#hw-redo-wrong'); ok(/再点一次/.test(await P.locator('#hw-redo-wrong').textContent()), '“只重做错题”要点两次确认');
  await P.click('#hw-redo-wrong'); await P.waitForTimeout(300);
  v = await vals();
  ok(v[0] === 'tangible object' && v[3] === '' && v[2] === '', '答对的保留，错题和看过答案的题清空');
  d = (await db())['study/u/hw/l100'];
  ok(d.sc[0] === 1 && d.sc[3] === null, '账号里答对的分数保留、错题分数清空');
  ok(await P.locator('#hw-redo-wrong').isHidden(), '没有错题后按钮隐藏');
  ok(await P.locator('#hfb100-0').textContent().then(t => /参考/.test(t)), '答对的题批改结果仍在');
  // 重新作答、批改，再单题重做
  await P.fill('#hw100-3 .hwt-in', 'rule of lenity'); await P.fill('#hw100-4 .hwt-in', 'wrong answer');
  await P.click('#hw-grade'); await P.waitForTimeout(800);
  ok(await P.locator('#hw100-3').evaluate(e => e.classList.contains('bad')) && await P.locator('#hw-redo-wrong').isVisible(), '重新批改后错题标出，“只重做错题”再次出现');
  await P.reload(); await P.waitForTimeout(2200);
  v = await vals();
  ok(v[0] === 'tangible object' && v[3] === 'rule of lenity', '刷新后作答仍在');
  // 全部清空仍可用
  await P.click('#hw-reset'); await P.click('#hw-reset'); await P.waitForTimeout(300);
  v = await vals(); ok(v.every(x => x === ''), '“全部清空重做”照常可用');

  console.log('2. 选择题“原文依据”在侧边打开');
  await P.click('#l100-hwmc-1 .opt[data-o="B"]'); await P.waitForTimeout(300);
  await P.click('#l100-hwmc-1 .ev-btn');
  await P.waitForTimeout(800);
  ok(await P.locator('#peek').isVisible(), '侧边面板打开');
  ok(/¶2/.test(await P.locator('#pk-title').textContent()), '打开的是 ¶2');
  ok(await P.evaluate(() => !!(CSS.highlights && CSS.highlights.get('seg') && [...CSS.highlights.get('seg')][0].toString().includes('Yates ordered a crew member'))), '依据句高亮');
  const y0 = await P.evaluate(() => scrollY);
  ok(await P.evaluate(() => { const s = document.getElementById('l100-7-sa'); return s.getBoundingClientRect().top > innerHeight; }), '没有跳到下面的简答题');
  await P.click('#pk-close');

  console.log('3. 简答题：侧栏布局、相关段落');
  ok(await P.locator('#l100-7-sa.hw-rd .rd-grid .rd-text .ctx-grp').count() === 2, '左边两组相关段落');
  const g1 = await P.$$eval('#l100-7-sa-ctx1 .ctxp .pn span', a => a.map(x => x.textContent).join(','));
  const g2 = await P.$$eval('#l100-7-sa-ctx2 .ctxp .pn span', a => a.map(x => x.textContent).join(','));
  ok(g1 === '¶30,¶31,¶32,¶33,¶39' && g2 === '¶66,¶67,¶68,¶69', '第 1 题 ¶30–¶33、¶39，第 2 题 ¶66–¶69');
  ok(await P.locator('#l100-7-sa .ctxp .orig .m').count() === 0 && await P.locator('#l100-7-sa .ctxp .notes').count() === 0, '只放原文，没有标注和讲解');
  ok(await P.locator('#l100-7-sa .ctxp details.tr[open]').count() === 0, '参考译文默认收起');
  ok(/1512/.test(await P.locator('#l100-p32 .orig').textContent()), '段落文字正确');
  ok(await P.locator('#l100-7-sa .rd-q .rq-list .qz.sa').count() === 2, '右边侧栏两道题');
  ok(await P.locator('#l100-hwsa-1 .sa-in').inputValue() === 'My earlier answer about the canon against surplusage.', '已写的简答作答保留');
  const stickyQ = await P.locator('#l100-7-sa .rd-q').evaluate(e => getComputedStyle(e).position);
  ok(stickyQ === 'sticky', '题目栏随页面停在旁边');
  await P.locator('#l100-7-sa').scrollIntoViewIfNeeded();
  await P.click('#l100-hwsa-2 .sa-in'); await P.waitForTimeout(900);
  ok(await P.locator('#l100-7-sa-ctx2').evaluate(e => e.classList.contains('cur')), '点第 2 题，左边切到第 2 题的段落组');
  ok(await P.locator('#l100-7-sa-ctx2').evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight * 0.6; }), '左边滚到第 2 题的段落');
  await P.fill('#l100-hwsa-2 .sa-in', 'Kagan agreed it is a bad law but said the Court cannot rewrite it.');
  await P.click('#l100-7-sa .set-submit'); await P.waitForTimeout(500);
  const sub = await P.locator('#l100-7-sa .set-submit');
  if (await sub.isVisible() && /确认|再点/.test(await sub.textContent())) { await sub.click(); await P.waitForTimeout(500); }
  ok(await P.locator('#l100-hwsa-2 .qx').isVisible(), '交卷后显示参考答案');
  await P.click('#l100-hwsa-2 .sa-grade'); await P.waitForTimeout(800);
  const pr = await P.evaluate(() => window.__json[window.__json.length - 1]);
  ok(/¶66/.test(pr) && !/¶30 /.test(pr) && !/¶32 /.test(pr), '批改只附第 2 题自己的段落');
  await P.click('#l100-hwsa-2 .ev-btn >> nth=0'); await P.waitForTimeout(900);
  ok(await P.locator('#peek').isHidden(), '简答题的“原文依据”直接在左边定位，不另开面板');
  ok(await P.locator('#l100-p68').evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }), '左边 ¶68 滚到眼前');
  d = (await db())['study/u/short/l100-hwsa'];
  ok(d.ans[1] === 'My earlier answer about the canon against surplusage.' && /bad law/.test(d.ans[2]), '简答作答存在原来的记录里（题组键 l100-hwsa 不变）');
  const st = await P.locator('#part-body').textContent();
  ok(!errs.length, '没有脚本错误' + (errs.length ? '：' + errs.join(' | ') : ''));

  console.log('手机');
  const M = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true })).newPage();
  await M.addInitScript(mock);
  M.on('pageerror', e => errs.push(e.message));
  await M.goto(URL + '#l100-7'); await M.waitForTimeout(2200);
  await M.locator('#l100-7-sa-ctx1').scrollIntoViewIfNeeded(); await M.waitForTimeout(700);
  ok(await M.locator('#l100-7-sa .rd-q').isVisible(), '读到相关段落时题目停靠在底部');
  const ov = await M.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  ok(!ov, '没有横向溢出');
  ok(!errs.length, '没有脚本错误' + (errs.length ? '：' + errs.join(' | ') : ''));

  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
