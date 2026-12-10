// 翻译与写作测试（示范课第 5 部分）：NODE_PATH=$(npm root -g) node tools/test_tw.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）
// 模拟 window.claude。检查：导读（类型图、分组词表、提示）、页脚、英译汉与汉译英段数、分步翻译（关键词核对、句子骨架核对，
// 骨架填回后等于官方英译）、词表与术语表收录、作文题目记录、倒计时、作文批改与汉译英批改的提示词、导读提问。
const { chromium } = require('playwright');
const STUDENT = (require('fs').readFileSync(require('path').join(__dirname, '..', 'course.py'), 'utf8').match(/"student":\s*"([^"]+)"/) || [])[1];  // 提示词里的学生背景只能来自 course.py
const URL = 'http://localhost:8765/index.html';
const P_ = '#l100-5';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const FB = { score: 8, understanding: 8, structure: 8, style: 8, summary: '不错', segments: [], assembly: [], revised: 'x', tip: 'y' };
const mock = `(() => {
  const load = () => JSON.parse(sessionStorage.getItem('__db') || '{}'), save = (s) => sessionStorage.setItem('__db', JSON.stringify(s));
  const db = {
    collection: (path) => ({ get: async () => { const s = load(); return { docs: Object.keys(s).filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(k => ({ id: k.slice(path.length + 1), data: () => Object.freeze(JSON.parse(JSON.stringify(s[k]))) })) }; } }),
    doc: (path) => ({ get: async () => { const s = load(); return { exists: path in s, data: () => s[path] }; }, set: async (v) => { const s = load(); s[path] = JSON.parse(JSON.stringify(v)); save(s); }, delete: async () => { const s = load(); delete s[path]; save(s); } }),
  };
  window.__asks = []; window.__json = [];
  const sample = async (turns, o) => { window.__asks.push(JSON.stringify(turns)); if (o && o.onText) o.onText({ text: '好的' }); return { text: '好的' }; };
  sample.json = async (p) => { window.__json.push(p); return ${JSON.stringify(FB)}; };
  window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => 'u' } : null };
})();`;
const OFFICIAL_78 = 'Whoever, by violence, threat, bribery or any other means, obstructs a witness from giving testimony or instigates another person to give false testimony shall be sentenced to fixed-term imprisonment of not more than three years or short-term custody; if the circumstances are serious, he shall be sentenced to fixed-term imprisonment of not less than three years but not more than seven years.';

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const P = await ctx.newPage();
  await P.addInitScript(mock);
  P.on('pageerror', e => errs.push(e.message));
  P.on('console', c => { if (c.type() === 'error' && !/ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });

  console.log('结构');
  await P.goto(URL + P_); await P.waitForTimeout(2000);
  const body = await P.locator('#part-body').textContent();
  ok(body.includes('法律条文的层级与引注的翻译'), '导读标题');
  ok(await P.locator(P_ + '-gd .gd-tree .tb').count() === 2, '类型图两支（美国 / 我国）');
  ok(await P.locator('.gd-words').count() === 2 && await P.locator('.gd-words tbody tr').count() === 22, '分组词表 2 组 22 行');
  ok(await P.locator('.gd-tip').count() === 5, '翻译提示 5 条');
  ok(await P.locator(P_ + '-e2c .para').count() === 2 && await P.locator(P_ + '-c2e .para').count() === 3, '英译汉 2 段、汉译英 3 段');
  ok(await P.locator(P_ + '-c2e details.steps').count() === 3, '汉译英每段都有分步提示');
  ok((await P.locator('#w-clock').textContent()).trim() === '40:00', '倒计时 40 分钟');
  ok(await P.locator('#w-topic option').count() === 2, '作文题目 2 道（讲义题 + 加练）');
  const foot = await P.locator('.foot').last().textContent();
  ok(foot.includes('全国人大官方英译') && !foot.includes('法律英语教材'), '页脚说明材料来源，不写“教材”');
  const tr78 = await P.locator('#l100-p78 .tr .zh, #l100-p78 details.tr').first().textContent();
  ok(tr78.includes('short-term custody'), '¶78 参考译文是官方英译');

  console.log('分步翻译（¶78）');
  await P.locator('#steps-l100-p78 summary').click(); await P.waitForTimeout(200);
  const kw = P.locator('#steps-l100-p78 .kw').filter({ hasText: '拘役' });
  await kw.locator('.kw-in').fill('criminal detention'); await kw.locator('.kw-check').click(); await P.waitForTimeout(200);
  ok((await kw.locator('.kw-v').textContent()).includes('译对了'), '关键词“拘役”：criminal detention 也算对');
  const kw2 = P.locator('#steps-l100-p78 .kw').filter({ hasText: '三年以下' }).first();
  await kw2.locator('.kw-in').fill('less than three years'); await kw2.locator('.kw-check').click(); await P.waitForTimeout(200);
  ok(!(await kw2.locator('.kw-v').textContent()).includes('译对了'), '关键词“三年以下”：less than three years 不算对');
  ok((await kw2.locator('.kw-note').textContent()).includes('not more than'), '提示 not more than');
  const sks = P.locator('#steps-l100-p78 .sk');
  ok(await sks.count() === 3, '句子骨架 3 句');
  for (let i = 0; i < 3; i++) await sks.nth(i).locator('.sk-show').click();
  await P.waitForTimeout(200);
  const full = (await sks.locator('.sk-full').allTextContents()).join(' ').replace(/\s+/g, ' ').trim();
  ok(full === OFFICIAL_78, '三句骨架合起来就是官方英译第一款');
  const sk0 = sks.nth(0), ins = sk0.locator('.sk-in');
  const ansN = await ins.count();
  const fills = ['prevents', 'from testifying', 'instigates', 'false testimony'];
  for (let j = 0; j < ansN; j++) await ins.nth(j).fill(fills[j] || 'x');
  await sk0.locator('.sk-check').click(); await P.waitForTimeout(200);
  ok(await sk0.locator('.sk-in.ok').count() === ansN, '骨架第 1 句：prevents / from testifying 等替换说法也判对');

  console.log('收录');
  await P.locator('.gd-words .term-add').first().click(); await P.waitForTimeout(400);
  await P.locator('.tm-table .term-add').first().click(); await P.waitForTimeout(400);
  const vocab = await P.evaluate(() => JSON.parse(localStorage.getItem('ler-demo-vocab') || '[]'));
  const g = vocab.find(v => v.key === 'l100-gd-w1'), tm = vocab.find(v => v.label === '术语表');
  ok(g && g.lesson === 100 && g.label === '导读 条文层级与引注' && Math.abs(g.n - 81.401) < 1e-6, '词表收录：第 100 课、标签“导读 条文层级与引注”、排在写作之后（81.401）');
  ok(tm && tm.lesson === 100 && Math.abs(tm.n - 81.5) < 1e-6, '术语表收录：排在 ¶81 之后（81.5）');

  console.log('写作');
  await P.selectOption('#w-topic', 'x1'); await P.waitForTimeout(200);
  ok(await P.evaluate(() => localStorage.getItem('ler-demo-essay-topic-l100')) === 'x1', '题目选择按课记录（ler-demo-essay-topic-l100）');
  await P.selectOption('#w-topic', 'main'); await P.waitForTimeout(200);
  const ta = P.locator('#try-l100-p81');
  await ta.click(); await ta.fill('Courts should read criminal statutes in context. In Yates, the words “record, document, or tangible object” point to things that store information, and the rule of lenity gives fair warning to citizens.');
  await ta.dispatchEvent('input');
  await P.locator('#grade-l100-p81').click(); await P.waitForTimeout(1200);
  const ep = await P.evaluate(() => window.__json.find(x => x.includes('写作题目')) || '');
  ok(ep.includes('Should Courts Read Criminal Statutes Narrowly') && ep.includes('300–400 词'), '作文批改提示词：本课题目与篇幅');
  ok(ep.includes('正在学习法律英语文本 Lesson 0') && !ep.includes('法律英语教材 Lesson 0') && !!STUDENT && ep.includes(STUDENT), '提示词写“正在学习法律英语文本 Lesson 0”（course.py 的 book），学生背景来自 course.py');

  console.log('汉译英批改（¶78）');
  const t78 = P.locator('#try-l100-p78');
  await P.locator('#tryd-l100-p78 summary').scrollIntoViewIfNeeded();
  if (!(await t78.isVisible())) await P.locator('#tryd-l100-p78 summary').click();
  await t78.fill('Whoever obstructs a witness from giving testimony by violence shall be sentenced to fixed-term imprisonment of not more than three years.');
  await t78.dispatchEvent('input');
  await P.locator('#grade-l100-p78').click(); await P.waitForTimeout(1200);
  const cp = await P.evaluate(() => window.__json.find(x => x.includes('阻止证人作证')) || '');
  ok(cp.includes('以暴力、威胁、贿买等方法') && cp.includes('short-term custody'), '汉译英批改提示词带上了中文原文和官方参考译文');

  console.log('导读提问');
  await P.evaluate(() => { const p = document.querySelector('.gd-p:nth-of-type(2)') || document.querySelector('.gd-p'); const r = document.createRange(); r.setStart(p.firstChild, 0); r.setEnd(p.firstChild, 10); const s = getSelection(); s.removeAllRanges(); s.addRange(r); p.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); });
  await P.waitForTimeout(700);
  if (await P.locator('#sel-new').isVisible()) {
    await P.locator('#sel-new').click(); await P.waitForTimeout(500);
    await P.locator('#quick button').first().click(); await P.waitForTimeout(800);
    const ask = await P.evaluate(() => window.__asks[window.__asks.length - 1] || '');
    ok(ask.includes('法律条文的层级与引注的翻译'), '导读提问时告诉 AI 的是本课导读标题');
  } else ok(false, '选中导读文字后出现“问 AI”');

  ok(!errs.length, '没有页面错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
