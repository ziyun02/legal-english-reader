// 临时精读测试：NODE_PATH=$(npm root -g) node tools/test_scratch.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）
// 模拟 window.claude：精读返回固定 JSON。检查：粘贴、生成、标注只落在原文逐字出现的片段上、原文一字不改、
// 试译保存、刷新后还在、备份含临时精读、从备份恢复到空浏览器、删除、手机版无横向溢出。
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fails++; };

const P1 = 'When a court construes a statute, it begins with the plain meaning of the words.';
const P2 = 'Only if the text is ambiguous does the court look to the purpose of the law.';
const RES = { title: '制定法解释', paras: [
  { marks: [{ k: 't', text: 'construes a statute', gloss: '解释制定法' }, { k: 't', text: 'plain meaning', gloss: '通常含义' },
            { k: 't', text: 'not in the text', gloss: '这条不在原文里，应被丢掉' }, { k: 'c', text: 'a statute, it', gloss: '与前一条重叠，应被丢掉' }],
    zh: '法院解释制定法时，先看词语的通常含义。', notes: [['术语', '«construe» 即解释。'], ['结构', [['主干', 'it begins with …']]]] },
  { marks: [{ k: 's', text: 'Only if the text is ambiguous', gloss: '倒装句' }], zh: '只有文本含义不明时，法院才考察立法目的。', notes: [['法理', '目的解释。']] }] };

function mock() {
  return `(() => {
    const RES = ${JSON.stringify(RES)};
    window.__prompts = [];
    const s = async (turns, o) => ({ text: '好的。' });
    s.json = async (p) => { window.__prompts.push(p); await new Promise(r => setTimeout(r, 150)); return RES; };
    window.claude = { use: async (n) => n === 'sample' ? s : n === 'downloads' ? { save: async (f) => { window.__saved = f; } } : null };
  })();`;
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(mock());
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));

  console.log('首页入口');
  await pg.goto(URL + '#home'); await pg.waitForTimeout(600);
  ok(await pg.isVisible('#home-scr a[href="#scratch"]'), '首页有“打开临时精读”');
  const order = await pg.evaluate(() => {
    const ys = id => document.getElementById(id).getBoundingClientRect().top;
    return { scr: ys('home-scr'), list: ys('lesson-list'), mock: ys('home-mock') };
  });
  ok(order.scr < order.list && order.list < order.mock, '首页顺序：临时精读 → 各课 → 模拟测');

  console.log('生成');
  await pg.goto(URL + '#scratch'); await pg.waitForTimeout(600);
  ok(await pg.isVisible('#scr-in'), '有粘贴框');
  await pg.fill('#scr-in', P1 + '\n\n' + P2);
  ok((await pg.textContent('#scr-cnt')).includes('2 段'), '字数提示显示 2 段');
  await pg.click('#scr-go');
  await pg.waitForSelector('.scr-item', { timeout: 5000 });
  const prompt = await pg.evaluate(() => window.__prompts[0]);
  ok(prompt.includes('[1] ' + P1) && prompt.includes('[2] ' + P2), '提示词里按段列出原文');
  ok(prompt.includes('法律英语') , '提示词用课程配置里的科目');
  const texts = await pg.$$eval('.scr-item .orig', els => els.map(e => e.textContent));
  ok(texts[0] === P1 && texts[1] === P2, '原文一字不改');
  const marks = await pg.$$eval('.scr-item .orig .m', els => els.map(e => e.textContent));
  ok(JSON.stringify(marks) === JSON.stringify(['construes a statute', 'plain meaning', 'Only if the text is ambiguous']), '只保留原文里有、互不重叠的标注：' + marks.join(' | '));
  ok((await pg.textContent('.scr-item h2')) === '制定法解释', '标题用 AI 起的');
  ok(await pg.$$eval('.scr-item .notes .note, .scr-item .notes .box', els => els.length) === 3, '讲解 3 条（含结构、法理）');
  ok(!(await pg.isVisible('.scr-item details.tr .zh')), '参考译文默认收起');

  console.log('试译与保存');
  await pg.click('#tryd-l0-p1 summary');
  await pg.fill('#try-l0-p1', '我的译文');
  await pg.waitForTimeout(300);
  await pg.reload(); await pg.waitForTimeout(800);
  ok(await pg.inputValue('#try-l0-p1') === '我的译文', '刷新后试译还在');
  ok(await pg.$$eval('.scr-item', els => els.length) === 1, '刷新后材料还在');

  console.log('备份与恢复');
  const backup = await pg.evaluate(() => {
    const k = Object.keys(localStorage).find(x => /^ler-.+-scratch$/.test(x));
    return k;
  });
  ok(!!backup, '存储前缀为 ler-<课程代号>-');
  await pg.click('[data-export="json"]'); await pg.waitForTimeout(400);
  const saved = await pg.evaluate(() => window.__saved && window.__saved.data);
  const bj = JSON.parse(saved || '{}');
  ok(Array.isArray(bj.scratch) && bj.scratch.length === 1 && bj.paras['l0-p1'], '完整备份含临时精读材料与试译');

  const ctx2 = await b.newContext();
  await ctx2.addInitScript(mock());
  const pg2 = await ctx2.newPage();
  await pg2.goto(URL + '#home'); await pg2.waitForTimeout(500);
  await pg2.click('#open-restore');
  await pg2.click('.rs-paste summary');
  await pg2.fill('#rs-ta', saved); await pg2.click('#rs-read'); await pg2.waitForTimeout(200);
  ok((await pg2.textContent('#rs-preview')).includes('临时精读材料'), '恢复预览列出临时精读材料');
  await pg2.click('#rs-go'); await pg2.waitForTimeout(400);
  await pg2.goto(URL + '#scratch'); await pg2.waitForTimeout(600);
  ok(await pg2.$$eval('.scr-item', els => els.length) === 1 && await pg2.inputValue('#try-l0-p1') === '我的译文', '恢复到空浏览器：材料和试译都回来了');
  await ctx2.close();

  console.log('删除');
  pg.once('dialog', d => d.accept());
  await pg.click('.scr-del'); await pg.waitForTimeout(400);
  ok(await pg.$$eval('.scr-item', els => els.length) === 0, '删除后材料没有了');

  console.log('手机版');
  const m = await b.newPage({ viewport: { width: 390, height: 844 } });
  await m.addInitScript(mock());
  await m.goto(URL + '#scratch'); await m.waitForTimeout(500);
  await m.fill('#scr-in', P1); await m.click('#scr-go'); await m.waitForSelector('.scr-item', { timeout: 5000 });
  const ow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(ow <= 1, '手机上没有横向溢出（' + ow + 'px）');
  await m.screenshot({ path: '/tmp/scratch-mobile.png', fullPage: false });
  await pg.screenshot({ path: '/tmp/scratch-desktop.png', fullPage: false });

  ok(errs.length === 0, '页面没有报错' + (errs.length ? '：' + errs.join(' / ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项失败` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
