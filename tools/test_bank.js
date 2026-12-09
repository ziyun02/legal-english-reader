// 题库测试：NODE_PATH=$(npm root -g) node tools/test_bank.js 100   —— 需先在 out/ 起本地服务（端口 8765）
// 检查：首页单元测入口、单元测首页的题库规模、抽一套单元测（10 术语 + 1 问答 + 1 英译汉）、问答题库通读页、模拟测纳入本课、
// 术语与复习页的术语表与闪卡开放。（示范课版：课号 100，页面显示 Lesson 0）
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
const NO = process.argv[2] || '100';
const SHOWN = NO === '100' ? '0' : NO;  // 示范课内部课号 100，页面显示 Lesson 0
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const mock = `(() => {
  const load = () => JSON.parse(sessionStorage.getItem('__db') || '{}'), save = (s) => sessionStorage.setItem('__db', JSON.stringify(s));
  const db = {
    collection: (path) => ({ get: async () => { const s = load(); return { docs: Object.keys(s).filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(k => ({ id: k.slice(path.length + 1), data: () => Object.freeze(JSON.parse(JSON.stringify(s[k]))) })) }; } }),
    doc: (path) => ({ get: async () => { const s = load(); return { exists: path in s, data: () => s[path] }; }, set: async (v) => { const s = load(); s[path] = JSON.parse(JSON.stringify(v)); save(s); }, delete: async () => { const s = load(); delete s[path]; save(s); } }),
  };
  const sample = async (turns, o) => { if (o && o.onText) o.onText({ text: '好的' }); return { text: '好的' }; };
  sample.json = async () => ({});
  window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => 'u' } : null };
})();`;

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const P = await ctx.newPage();
  await P.addInitScript(mock);
  P.on('pageerror', e => errs.push(e.message));
  P.on('console', c => { if (c.type() === 'error' && !/ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });
  const bank = await (await P.request.get(`http://localhost:8765/parts/bank-l${NO}.json`)).json();

  console.log(`Lesson ${SHOWN} 题库`);
  ok(bank.terms.length > 100 && bank.qa.length >= 10 && bank.trans.length >= 10, `题库：术语 ${bank.terms.length}、问答 ${bank.qa.length}、英译汉 ${bank.trans.length}`);
  ok(bank.qa.every(q => q.points.length === 5 && q.ref.split(' ').length > 60), '每道问答都有 5 条要点和完整的参考答案');
  ok(bank.qa.filter(q => /\bhw\b/.test(q.tags)).length === 2, '作业原题 2 道（标 hw）');
  ok(bank.trans.filter(q => /\bhw\b/.test(q.tags)).length === 1, '作业段落英译汉 1 段（标 hw）');
  ok(bank.terms.filter(t => /\bhw\b/.test(t.tags) && t.lv === 'c').length === 12, '作业 Part A 的 12 个术语是核心术语、标 hw（作业段落里标注的术语自动收录，也标 hw）');
  ok(!bank.terms.some(t => /[\u4e00-\u9fff]/.test(t.en) || /\d+ (U\. ?S\.|F\. ?\d?d|Stat\.)|App\. \d|§/.test(t.en)), '术语题里没有中文原句、判例引注和条文编号');
  const ids = bank.terms.map(t => t.en.toLowerCase().replace(/[“”"]/g, ''));
  ok(new Set(ids).size === ids.length, '术语没有重复（去掉引号后）');

  await P.goto(URL); await P.waitForTimeout(1800);
  ok(await P.locator(`.l-unit a[href="#test-l${NO}"]`).count() === 1, '首页出现本课的单元测入口');
  await P.goto(URL + `#test-l${NO}`); await P.waitForTimeout(1800);
  const tb = await P.locator('.t-bank').textContent();
  ok(tb.includes(`术语 ${bank.terms.length} 个`) && tb.includes(`阅读问答 ${bank.qa.length} 题`) && tb.includes(`段落英译汉 ${bank.trans.length} 段`), '单元测首页显示题库规模');
  await P.locator('#t-go').click(); await P.waitForTimeout(2000);
  ok(/#t\//.test(P.url()), '抽到一套单元测');
  ok(await P.locator('.tt').count() === 10 && await P.locator('.tq').count() === 2, '一套：10 个术语 + 2 道大题（1 问答 + 1 英译汉）');
  const psg = await P.locator('.tq-psg').first().textContent();
  ok(psg.length > 200, '大题附课文段落');

  await P.goto(URL + `#bank-l${NO}`); await P.waitForTimeout(1800);
  ok(await P.locator('.bk').count() === bank.qa.length, `问答题库通读页 ${bank.qa.length} 道`);
  ok(await P.locator('.bk details[open]').count() === 0, '段落、要点和参考答案默认收起');

  await P.goto(URL + '#mock'); await P.waitForTimeout(1800);
  ok((await P.locator('#test-body').textContent()).includes(`Lesson ${SHOWN}`), '模拟测纳入本课');

  await P.goto(URL + `#l${NO}-6`); await P.waitForTimeout(2500);
  ok(await P.locator('#gl-app .gl-tabs').count() === 1 && !(await P.locator(`#l${NO}-6-gl`).textContent()).includes('制作中'), '术语与复习：术语表与闪卡已开放');
  ok(await P.locator(`#l${NO}-6-ans a[href="#bank-l${NO}"]`).count() === 1, '术语与复习：答题表达一节出现题库入口');

  ok(!errs.length, '没有页面错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
