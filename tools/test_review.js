// 术语与复习测试（示范课第 6 部分）：NODE_PATH=$(npm root -g) node tools/test_review.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）
// 模拟 window.claude。检查：自编术语解说（“讲义解说”框、判决原文例证与 ¶ 链接，没有“课本原文”）、对照表、易混词即时判分、
// 勘误汇总、没有题库时的提示、选中解说提问时告诉 AI 的出处、对照表 ¶ 链接打开本课正文。
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
const S = '#l100-6';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const mock = `(() => {
  const load = () => JSON.parse(sessionStorage.getItem('__db') || '{}'), save = (s) => sessionStorage.setItem('__db', JSON.stringify(s));
  const db = {
    collection: (path) => ({ get: async () => { const s = load(); return { docs: Object.keys(s).filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(k => ({ id: k.slice(path.length + 1), data: () => Object.freeze(JSON.parse(JSON.stringify(s[k]))) })) }; } }),
    doc: (path) => ({ get: async () => { const s = load(); return { exists: path in s, data: () => s[path] }; }, set: async (v) => { const s = load(); s[path] = JSON.parse(JSON.stringify(v)); save(s); }, delete: async () => { const s = load(); delete s[path]; save(s); } }),
  };
  window.__asks = [];
  const sample = async (turns, o) => { window.__asks.push(JSON.stringify(turns)); if (o && o.onText) o.onText({ text: '好的' }); return { text: '好的' }; };
  sample.json = async () => ({});
  window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => 'u' } : null };
})();`;

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const P = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage();
  await P.addInitScript(mock);
  P.on('pageerror', e => errs.push(e.message));
  P.on('console', c => { if (c.type() === 'error' && !/ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });
  await P.goto(URL + S); await P.waitForTimeout(2200);
  const body = await P.locator('#part-body').textContent();

  console.log('一 术语解说（自编）');
  ok(body.includes('术语解说（讲义自编）') && !body.includes('Legal Terminology 精读'), '一节标题用内容文件里的 lt_h');
  ok(await P.locator('.lt-term').count() === 8, '术语 8 条');
  ok(await P.locator('.lt-self').count() === 8 && !body.includes('课本原文'), '每条有“讲义解说”框，没有“课本原文”');
  ok(await P.locator('.lt-q').count() === 16, '判决原文例证 16 句');
  ok(await P.locator('.lt-q a.pk-link').count() === 16, '每句例证带 ¶ 链接');
  ok(await P.locator(S + '-lt .para').count() === 0, '这一节没有新的 ¶ 段落');

  console.log('三 对照表、四 易混词');
  ok(await P.locator('.cmp-gh').count() === 5 && await P.locator('.cmp').count() === 18, '对照表 5 组 18 张卡片');
  ok((await P.locator('.cmp dt').first().textContent()) === '本案中的用法', '对照卡片用本课的栏目名');
  ok(await P.locator('.yh-g').count() === 11 && await P.locator(S + '-yh .qz').count() === 22, '易混词 11 组 22 题');
  const q1 = P.locator(S + '-yh .qz').first();
  await q1.locator('.opt[data-o="' + (await q1.getAttribute('data-key')) + '"]').click(); await P.waitForTimeout(400);
  ok((await q1.locator('.verdict').textContent()).includes('答对了'), '易混词即时判分');
  const quiz = await P.evaluate(() => localStorage.getItem('ler-demo-quiz') || '');
  ok(/l100-yh/.test(quiz), '易混词作答记在 l100-yh 名下');

  console.log('二、五 题库相关');
  const hasBank = (await P.request.get('http://localhost:8765/parts/bank-l100.json')).ok();
  if (hasBank) {
    ok(await P.locator('#gl-app').count() === 1, '有题库：术语表与闪卡加载');
    ok(await P.locator(S + '-ans a[href="#bank-l100"]').count() === 1, '有题库：答题表达一节显示题库按钮');
  } else {
    ok(body.includes('题库在第七部分') && !body.includes('正在加载术语'), '没有题库时：术语表显示等题库的提示');
    ok(await P.locator(S + '-ans a[href="#bank-l100"]').count() === 0, '没有题库时：不显示题库按钮');
  }
  ok(await P.locator('.ans-c').count() === 5, '答题表达 5 组');

  console.log('六 勘误汇总');
  const err = await P.locator(S + '-err').textContent();
  ok(err.includes('判决书原文疏漏') && !err.includes('教材错误'), '勘误汇总的说明用内容文件里的 err_intro');
  ok(await P.locator(S + '-err .err-list li').count() >= 1 && err.includes('ejusdem generis'), '收集到前几部分的勘误（¶48）');

  const legend = await P.locator('.legend').first().textContent().catch(() => '');
  ok(legend.includes('原文勘误') && !legend.includes('教材勘误'), '图例显示“原文勘误”（course.py 的 labels.err）');
  console.log('提问与链接');
  await P.evaluate(() => { const p = document.querySelector('#l100-lt1w1 .lt-txt p'); p.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let t = w.nextNode(); while (t && t.length < 13) t = w.nextNode(); const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 12); const s = getSelection(); s.removeAllRanges(); s.addRange(r); p.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); });
  await P.waitForTimeout(700);
  if (await P.locator('#sel-new').isVisible()) {
    await P.locator('#sel-new').click(); await P.waitForTimeout(500);
    await P.locator('#quick button').first().click(); await P.waitForTimeout(800);
    const ask = await P.evaluate(() => window.__asks[window.__asks.length - 1] || '');
    ok(ask.includes('Lesson 0') && ask.includes('术语解说 1'), '选中讲义解说提问时，告诉 AI 是 Lesson 0 的术语解说 1');
  } else ok(false, '选中讲义解说后出现“问 AI”');
  await P.keyboard.press('Escape'); await P.waitForTimeout(300);
  await P.locator(S + '-lt .lt-q a.pk-link').first().click(); await P.waitForTimeout(800);
  const peek = (await P.locator('#pk-title').textContent()) + (await P.locator('#pk-body').textContent());
  ok(peek.includes('¶34') && peek.includes('a word is known by the company it keeps'), '例证的 ¶ 链接在旁边打开本课正文 ¶34');

  ok(!errs.length, '没有页面错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
