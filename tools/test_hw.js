// 课后作业测试（示范课第 7 部分）：NODE_PATH=$(npm root -g) node tools/test_hw.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）
// 模拟 window.claude。检查：各节与目录（没有判断题）、术语比对（其他可接受译法直接判对）、记录分课、选择题即判、
// 简答题交卷前隐藏答案、随写随存、批改提示附本题课文段落、得分；段落英译汉与句子汉译英（c2e、参考英译收起、批改提示附中文原句）；手机无溢出。
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
const S = '#l100-7';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const QA = { points: 7, evidence: 2.5, language: 2.5, summary: '要点基本答到了', hits: [{ point: 1, got: 'yes', note: '好' }], fixes: [], revised: 'x', tip: 'y' };
const TR = { score: 8, understanding: 8, structure: 8, style: 8, summary: '不错', segments: [], assembly: [], revised: 'x', tip: 'y' };
const mock = `(() => {
  const load = () => JSON.parse(sessionStorage.getItem('__db') || '{}'), save = (s) => sessionStorage.setItem('__db', JSON.stringify(s));
  const db = {
    collection: (path) => ({ get: async () => { const s = load(); return { docs: Object.keys(s).filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(k => ({ id: k.slice(path.length + 1), data: () => Object.freeze(JSON.parse(JSON.stringify(s[k]))) })) }; } }),
    doc: (path) => ({ get: async () => { const s = load(); return { exists: path in s, data: () => s[path] }; }, set: async (v) => { const s = load(); s[path] = JSON.parse(JSON.stringify(v)); save(s); }, delete: async () => { const s = load(); delete s[path]; save(s); } }),
  };
  window.__json = [];
  const sample = async (turns, o) => { if (o && o.onText) o.onText({ text: '好的' }); return { text: '好的' }; };
  sample.json = async (p) => { window.__json.push(p); return /汉译英|英文译文|译成英文/.test(p) && !/简答/.test(p) ? ${JSON.stringify(TR)} : ${JSON.stringify(QA)}; };
  window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => 'u' } : null };
})();`;

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const P = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage();
  await P.addInitScript(mock);
  P.on('pageerror', e => errs.push(e.message));
  P.on('console', c => { if (c.type() === 'error' && !/ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });

  console.log('结构');
  await P.goto(URL + S); await P.waitForTimeout(2000);
  const body = await P.locator('#part-body').textContent();
  ok(body.includes('讲义自编') && !body.includes('判断题'), '页脚说明自编，没有判断题一节');
  ok(await P.locator(S + '-tm .hwt').count() === 12, '术语 12 个');
  ok(await P.locator(S + '-mc .qz').count() === 6, '选择题 6 道');
  ok(await P.locator(S + '-sa .qz.sa').count() === 2, '简答题 2 道');
  ok(await P.locator(S + '-tr article.para').count() === 1, '段落英译汉 1 段（¶82）');
  ok(await P.locator(S + '-ce article.para[data-dir="c2e"]').count() === 5, '句子汉译英 5 句，方向为 c2e');
  const toc = await P.evaluate(() => [...document.querySelectorAll('#part-toc a, .toc a')].map(a => a.textContent).join('|'));
  ok(/术语汉译英/.test(toc) && /选择题/.test(toc) && /简答题/.test(toc) && /段落英译汉/.test(toc) && /句子汉译英/.test(toc) && !/判断题/.test(toc), '目录五节');

  console.log('术语');
  await P.locator(S + '-tm .hwt-in').nth(2).fill('the rule of lenity');
  await P.locator(S + '-tm .hwt-in').nth(5).fill('writ of certiorari');
  await P.locator('#hw-grade').click(); await P.waitForTimeout(800);
  ok(/1/.test(await P.locator('#hsc100-2').textContent()) && /1/.test(await P.locator('#hsc100-5').textContent()), '其他可接受译法直接判对');
  const hws = await P.evaluate(() => JSON.parse(localStorage.getItem('ler-demo-hw') || '{}'));
  ok(hws.l100 && hws.l100.ans[2] === 'the rule of lenity', '术语作答记在 l100 名下（ler-demo-hw）');

  console.log('选择题');
  const m1 = P.locator(S + '-mc .qz').first();
  await m1.locator('.opt[data-o="B"]').click(); await P.waitForTimeout(300);
  ok((await m1.locator('.verdict').textContent()).includes('答对'), '点选即判');

  console.log('简答题');
  const sa = P.locator(S + '-sa .qz.sa');
  ok(await sa.first().locator('.qx').isHidden(), '交卷前不显示评分要点和参考答案');
  await sa.nth(1).locator('.sa-in').fill('Justice Kagan agreed that §1519 is too broad, but she dissented because the Court does not get to rewrite the law.');
  await P.waitForTimeout(700);
  const short = await P.evaluate(() => JSON.parse(localStorage.getItem('ler-demo-short') || '{}'));
  ok(short['l100-hwsa'] && /rewrite/.test(short['l100-hwsa'].ans['2']), '随写随存（l100-hwsa）');
  const sub = P.locator(S + '-sa .set-submit');
  await sub.click(); await P.waitForTimeout(200);
  if (/没答|再点/.test(await sub.textContent())) await sub.click();
  await P.waitForTimeout(500);
  ok(await sa.nth(1).locator('.qx').isVisible() && (await sa.nth(1).locator('.sa-ref .tq-pts li').count()) === 5, '交卷后显示 5 条评分要点和参考答案');
  await sa.nth(1).locator('.sa-grade').click(); await P.waitForTimeout(1200);
  const pr = await P.evaluate(() => window.__json[window.__json.length - 1] || '');
  ok(pr.includes('Lesson 0') && pr.includes('课后作业简答题'), '批改提示：说明是 Lesson 0 的课后作业简答题');
  ok(/¶68 Most district judges/.test(pr) && /¶69 But whatever the wisdom/.test(pr) && !/¶30 The contemporaneous/.test(pr), '批改提示：附上本题的课文段落（¶66–¶69），不带别题的段落');
  ok((await sa.nth(1).locator('.verdict').textContent()).includes('12 / 15'), '批改结果 12 / 15');

  console.log('段落英译汉与句子汉译英');
  ok(!(await P.locator(S + '-ce details.tr').first().evaluate(e => e.open)), '参考英译默认收起');
  await P.locator('#tryd-l100-p86').evaluate(e => e.open = true);
  await P.fill('#try-l100-p86', 'Under the principle of legality, no one may be punished for an act that the law does not define as a crime.');
  await P.click('#grade-l100-p86'); await P.waitForTimeout(1500);
  const pc = await P.evaluate(() => window.__json[window.__json.length - 1] || '');
  ok(pc.includes('罪刑法定原则') && pc.includes('explicitly provided by law'), '汉译英批改提示附中文原句和参考英译');
  ok(await P.locator('#l100-p82 .tr').count() >= 1, '¶82 有参考译文（默认收起）');

  console.log('手机');
  const M = await b.newPage({ viewport: { width: 390, height: 844 } });
  await M.addInitScript(mock); M.on('pageerror', e => errs.push(e.message));
  await M.goto(URL + S); await M.waitForTimeout(1800);
  ok(await M.evaluate(() => document.documentElement.scrollWidth) <= 391, '手机无横向溢出');

  ok(!errs.length, '没有页面错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
