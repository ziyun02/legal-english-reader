// 阅读与练习测试（示范课第 4 部分）：NODE_PATH=$(npm root -g) node tools/test_practice.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）
// 模拟 window.claude（内存数据库 + AI 批改）。检查：词汇即时判分与解析、完形填空交卷、阅读一选择题与简答题
// （作答自动保存到本机与账户、交卷前不显示答案、批改提示词、得分、刷新后保留、重做保留历史）、阅读二判断题、页脚、手机版。
const { chromium } = require('playwright');
const STUDENT = (require('fs').readFileSync(require('path').join(__dirname, '..', 'course.py'), 'utf8').match(/"student":\s*"([^"]+)"/) || [])[1];  // 提示词里的学生背景只能来自 course.py
const URL = 'http://localhost:8765/index.html';
const P = '#l100-4';
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fails++; };

const QA = { points: 7, evidence: 2.5, language: 2.5, summary: '逻辑完整，第 4 点没有答到。', hits: [{ point: 1, got: 'yes', note: '答到了' }, { point: 4, got: 'no', note: '没提同一主题' }],
  fixes: [{ yours: 'same act', better: 'the same Act', note: '专指萨班斯法，首字母大写' }], revised: 'The two provisions use nearly identical words …', tip: '先给结论，再分点。' };

function mock() {
  return `(() => {
    if (!sessionStorage.getItem('__db')) sessionStorage.setItem('__db', '{}');
    const load = () => JSON.parse(sessionStorage.getItem('__db') || '{}'), save = (s) => sessionStorage.setItem('__db', JSON.stringify(s));
    const deep = (o) => { if (o && typeof o === 'object') { Object.values(o).forEach(deep); Object.freeze(o); } return o; };
    const db = {
      collection: (path) => ({ get: async () => { const s = load(); return { docs: Object.keys(s).filter(k => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(k => ({ id: k.slice(path.length + 1), data: () => deep(JSON.parse(JSON.stringify(s[k]))) })) }; } }),
      doc: (path) => ({
        get: async () => { const s = load(); return { exists: path in s, data: () => s[path] }; },
        set: async (v) => { const s = load(); s[path] = JSON.parse(JSON.stringify(v)); save(s); },
        delete: async () => { const s = load(); delete s[path]; save(s); },
      }),
    };
    window.__prompts = [];
    const sample = async (p) => ({ text: 'ok' });
    sample.json = async (p) => { window.__prompts.push(p); await new Promise(r => setTimeout(r, 200)); return ${JSON.stringify(QA)}; };
    window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => 'u' } : null };
  })();`;
}
const dbOf = (pg) => pg.evaluate(() => JSON.parse(sessionStorage.getItem('__db') || '{}'));

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (w, h) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const pg = await ctx.newPage();
    await pg.addInitScript(mock());
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', c => { if (c.type() === 'error' && !/ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });
    return pg;
  };
  const A = await open(1360, 900);
  await A.goto(URL + P); await A.waitForTimeout(2000);

  console.log('结构');
  ok(await A.locator(P + '-v1 .qz').count() === 10 && await A.locator(P + '-v2 .qz').count() === 10, '词汇两组各 10 题');
  ok(await A.locator(P + '-cz .blank').count() === 15, '完形 15 空');
  ok(await A.locator(P + '-r1 .qz').count() === 7 && await A.locator(P + '-r1 .qz.sa').count() === 2, '阅读一 7 题（含简答 2 道）');
  ok(await A.locator(P + '-tf .qz').count() === 10, '阅读二判断 10 题');
  ok(await A.locator(P + '-r1 .rd-text .para').count() === 2 && await A.locator(P + '-tf .rd-text .para').count() === 4, '阅读原文：阅读一 2 段、阅读二 4 段');
  const foot = await A.locator('.foot').last().textContent();
  ok(foot.includes('讲义自编') && !foot.includes('课后练习'), '页脚说明题目自编（内容文件里的 FOOT）');

  console.log('词汇（即时判分）');
  const k1 = await A.locator(P + '-v1 .qz[data-q="1"]').getAttribute('data-key');
  await A.locator(P + '-v1 .qz[data-q="1"] .opt[data-o="' + k1 + '"]').click(); await A.waitForTimeout(300);
  ok((await A.locator(P + '-v1 .qz[data-q="1"] .verdict').textContent()).includes('答对了'), 'Part One 第 1 题选正确答案（' + k1 + '）判为答对');
  ok(await A.locator(P + '-v1 .qz[data-q="1"] .qx').isVisible(), '答后显示解析');
  ok(await A.locator(P + '-v1 .qz[data-q="1"] .glos tbody tr').count() === 5, '选项速览 5 行');
  const o5 = await A.$$eval(P + '-v2 .qz[data-q="5"] .opt', els => els.find(e => e.textContent.includes('prescribes')).dataset.o);
  await A.locator(P + '-v2 .qz[data-q="5"] .opt[data-o="' + o5 + '"]').click(); await A.waitForTimeout(300);
  ok(!(await A.locator(P + '-v2 .qz[data-q="5"] .verdict').textContent()).includes('答对了'), 'Part Two 第 5 题选 prescribes 判为答错');
  ok((await A.locator(P + '-v2 .qz[data-q="5"] .qx').textContent()).includes('prescribe'), '解析讲到 proscribe / prescribe 易混');

  console.log('完形填空');
  const keys = await A.$$eval(P + '-cz .blank', els => els.map(e => e.dataset.key));
  ok(keys.length === 15 && keys.every(k => /^[A-E]$/.test(k)) && new Set(keys).size >= 4, '空格答案已写入，且分散在各个选项（' + keys.join('') + '）');
  for (let q = 1; q <= 15; q++) {
    await A.locator(`#l100-cz-b${q}`).click(); await A.waitForTimeout(80);
    const opts = (await A.locator(`#l100-cz-b${q}`).getAttribute('data-opts')).split('|');
    const pick = q === 2 ? opts.indexOf('collision') : 'ABCDE'.indexOf(keys[q - 1]);   // 第 2 空故意选错（collision）
    await A.locator('#qpop .qp-o').nth(pick).click();
    await A.waitForTimeout(60);
  }
  const filled = await A.locator(P + '-cz .blank.filled').count();
  ok(filled === 15, '点空格可以选答案（已填 ' + filled + ' 空）');
  await A.locator(P + '-cz .set-submit').click(); await A.waitForTimeout(150);
  if (await A.locator(P + '-cz .cz-ex').isHidden()) { await A.locator(P + '-cz .set-submit').click(); await A.waitForTimeout(300); }
  ok(await A.locator(P + '-cz .cz-ex').isVisible(), '交卷后显示逐空解析与译文');
  ok(/14\s*\/\s*15/.test(await A.locator(P + '-cz .set-stat').textContent()), '完形得分 14/15：' + (await A.locator(P + '-cz .set-stat').textContent()).trim());
  ok((await A.locator(P + '-cz .cz-ex').textContent()).includes('本文要点'), '有“本文要点”');
  ok(await A.locator('#l100-cz-b2.bad').count() === 1 && (await A.locator('#l100-cz-b2').getAttribute('data-fix')) === 'collapse', '第 2 空标为答错，并给出正确答案 collapse');

  console.log('阅读一（选择 + 简答）');
  const sec = P + '-r1';
  ok(await A.locator(sec + ' .qz.sa .qx').first().isHidden(), '交卷前不显示参考答案');
  await A.locator(sec + ' .qz[data-q="1"] .opt[data-o="B"]').click();
  await A.locator(sec + ' .qz[data-q="2"] .opt[data-o="A"]').click();
  const ta = A.locator(sec + ' .qz.sa[data-q="6"] .sa-in');
  await ta.click(); await ta.type('Section 1512(c)(1) and section 1519 use nearly identical words in the same act, so they should mean the same thing.');
  await A.waitForTimeout(1800);
  const ls = await A.evaluate(() => localStorage.getItem('ler-demo-short'));
  ok(ls && ls.includes('nearly identical words'), '作答保存在本机（ler-demo-short）');
  let db = await dbOf(A);
  ok(db['study/u/short/l100-r1'] && db['study/u/short/l100-r1'].ans['6'].includes('identical'), '作答保存到账户（study/u/short/l100-r1）');
  await A.locator(sec + ' .set-submit').click(); await A.waitForTimeout(200);
  if (await A.locator(sec + ' .qz.sa[data-q="6"] .qx').isHidden()) { await A.locator(sec + ' .set-submit').click(); await A.waitForTimeout(500); }
  ok(await A.locator(sec + ' .qz.sa[data-q="6"] .qx').isVisible(), '交卷后显示参考答案与评分要点');
  ok(await A.locator(sec + ' .qz.sa[data-q="6"] .sa-ref .tq-pts li').count() === 5, '评分要点 5 条');
  ok((await A.locator(sec + ' .qz[data-q="1"] .verdict').textContent()).includes('答对了'), '选择题第 1 题判为答对');
  ok((await A.locator(sec + ' .qz[data-q="2"] .verdict').textContent()).includes('正确答案'), '选择题第 2 题判为答错并给出正确答案');
  ok(await A.locator(sec + ' .qz.sa[data-q="6"] .ev-btn').count() === 4, '简答第 6 题有 4 个原文依据按钮');
  await A.locator(sec + ' .qz.sa[data-q="6"] .sa-grade').click(); await A.waitForTimeout(1200);
  const pr = await A.evaluate(() => window.__prompts[0] || '');
  ok(pr.includes('简答题') && pr.includes('Lesson 0'), '提示词说明是 Lesson 0 简答题');
  ok(pr.includes('The plurality doesn’t—really, can’t—explain') || pr.includes("The plurality doesn't—really, can't—explain"), '提示词带上了阅读原文');
  ok(pr.includes('far worse problem'), '提示词带上了题目');
  ok(pr.includes('Sorenson'), '提示词带上了评分要点');
  ok(pr.includes('nearly identical words in the same act'), '提示词带上了学生答案');
  ok(!!STUDENT && pr.includes(STUDENT), '提示词里的学生背景来自 course.py（没有写死任何人的信息）');
  ok((await A.locator(sec + ' .qz.sa[data-q="6"] .verdict').textContent()).includes('12 / 15'), '题目判语显示得分 12/15');
  ok((await A.locator(sec + ' .qz.sa[data-q="6"] .sa-fb').textContent()).includes('要点逐条对照'), '批改结果显示要点对照');
  db = await dbOf(A);
  ok(db['study/u/short/l100-r1'].sc['6'] === 12, '得分保存到账户');

  await A.reload(); await A.waitForTimeout(2000);
  ok((await A.locator(sec + ' .qz.sa[data-q="6"] .sa-in').inputValue()).includes('nearly identical'), '刷新后作答还在');
  ok((await A.locator(sec + ' .qz.sa[data-q="6"] .sa-fb').textContent()).includes('要点逐条对照'), '刷新后批改还在');
  await A.locator(sec + ' .set-redo').click(); await A.locator(sec + ' .set-redo').click(); await A.waitForTimeout(600);
  ok((await A.locator(sec + ' .qz.sa[data-q="6"] .sa-in').inputValue()) === '', '重做本组后作答框清空');
  const prev = (await dbOf(A))['study/u/short/l100-r1'].prev;
  ok(prev && prev.length === 1 && prev[0].ans['6'].includes('identical'), '以前的作答保存在历史里');

  console.log('阅读二（判断）');
  const tf = P + '-tf';
  const ans = ['T', 'F', 'T', 'T', 'T', 'F', 'T', 'F', 'F', 'T'];
  for (let q = 1; q <= 10; q++) await A.locator(`${tf} .qz[data-q="${q}"] .opt[data-o="${q === 10 ? 'F' : ans[q - 1]}"]`).click();
  await A.locator(tf + ' .set-submit').click(); await A.waitForTimeout(500);
  const st = (await A.locator(tf + ' .set-stat').textContent()).trim();
  ok(/9\s*\/\s*10/.test(st), '判断题交卷得分 9/10：' + st);
  ok(await A.locator(tf + ' .rd-text .para .m').count() > 0, '交卷后原文标注可见');

  console.log('手机');
  const M = await open(390, 844);
  await M.goto(URL + P); await M.waitForTimeout(1800);
  await M.locator(P + '-r1 .rd-text .para').first().scrollIntoViewIfNeeded(); await M.waitForTimeout(600);   // 读到阅读原文时，题目栏停靠在底部
  for (let i = 0; i < 6; i++) { await M.locator(P + '-r1 .rq-next').click(); await M.waitForTimeout(80); }   // 手机题目栏一次显示一题，翻到第 7 题
  ok(await M.locator(P + '-r1 .qz.sa[data-q="7"] .sa-in').isVisible(), '手机上翻到第 7 题（简答）');
  await M.locator(P + '-r1 .qz.sa[data-q="7"] .sa-in').click(); await M.keyboard.type('It tracks §1512.');
  await M.waitForTimeout(600);
  ok((await M.locator(P + '-r1 .rq-pos').textContent()).includes('已答 1'), '手机题目栏显示已答 1');
  const sw = await M.evaluate(() => document.documentElement.scrollWidth);
  ok(sw <= 391, '手机无横向溢出（' + sw + '）');
  await M.screenshot({ path: '/tmp/check/practice-m.png' });

  ok(!errs.length, '没有页面错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
