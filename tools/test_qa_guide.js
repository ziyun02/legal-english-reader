// 阅读问答：题干可勾画、“审题 → 定位 → 取舍 → 组织”答题思路、原文版参考答案（示范课 qa02、qa13 写了 GUIDE）
// NODE_PATH=$(npm root -g) node tools/test_qa_guide.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const P = await b.newPage({ viewport: { width: 1360, height: 900 } });
  const errs = []; P.on('pageerror', e => errs.push(e.message)); P.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  await P.addInitScript(() => {
    const s = async () => ({ text: 'ok' });
    s.json = async () => ({ points: 6, evidence: 2, language: 2, summary: 's', hits: [], fixes: [], revised: '', tip: '' });
    window.claude = { use: async (n) => n === 'sample' ? s : n === 'user' ? { id: async () => 'u' } : null };
  });
  let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
  const URL = 'http://localhost:8765/index.html';
  const MK = 'ler-demo-marks';
  // 1. 数据
  await P.goto(URL + '#home'); await P.waitForTimeout(1000);
  const d = await P.evaluate(async () => { const b = await (await fetch('parts/bank-l100.json')).json(); return b.qa.map(q => ({ id: q.id, gh: !!q.gh, refh: !!q.refh, plain: !/\{\+|\+\}/.test(q.ref), ev: (q.ev || []).every(e => q.paras.some(p => p.key === e[0] && p.text.includes(e[1]))), kinds: [...new Set((q.ev || []).map(e => e[2]))].sort().join('') })); });
  const g = d.filter(x => x.gh);
  ok(g.map(x => x.id).join() === 'qa02,qa13' && g.every(x => x.refh), 'qa02、qa13 有答题思路和标出改动的原文版答案；其余题没写 GUIDE 也照常生成');
  ok(d.every(x => x.plain), '纯文本参考答案里没有改动标记（批改和纸质卷用）');
  ok(d.every(x => x.ev), '要标出的原文片段都能在本题段落里找到');
  ok(g.every(x => x.kinds.includes('k') && x.kinds.includes('t') && x.kinds.includes('d')), '关键句、要用的、舍弃的三种都有');
  // 2. 练习模式：第 1 套里有 qa13
  await P.goto(URL + '#test-l100'); await P.waitForTimeout(1500);
  await P.click('.ts-row[data-set="1"] [data-set-go]'); await P.waitForTimeout(2000);
  ok(await P.locator('.tq-q[data-hl]').count() === 3, '3 道问答题的题干都可勾画（有 data-hl）');
  const q = P.locator('.tq-q[data-hl]').first();
  const key = await q.getAttribute('data-hl');
  ok(/^l100-q-qa\d+$/.test(key), '题干的批注键是 l100-q-<题号>：' + key);
  await q.scrollIntoViewIfNeeded();
  await P.evaluate(() => { const p = document.querySelector('.tq-q[data-hl]'); const r = document.createRange(); r.setStart(p.firstChild, 0); r.setEnd(p.firstChild, 12); const s = getSelection(); s.removeAllRanges(); s.addRange(r); p.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); });
  await P.waitForTimeout(600);
  ok(await P.locator('#sel-hl').isVisible(), '选中题干文字后出现勾画色块');
  await P.locator('#sel-hl [data-c="y"]').click(); await P.waitForTimeout(500);
  ok(await P.locator('.tq-q mark.hl.c-y').count() >= 1, '题干上出现黄色勾画');
  const saved = await P.evaluate(([k, mk]) => JSON.parse(localStorage.getItem(mk) || '[]').filter(m => m.key === k).length, [key, MK]);
  ok(saved === 1, '勾画存进原来的批注记录（' + MK + '）');
  await P.reload(); await P.waitForTimeout(2000);
  ok(await P.locator('.tq-q mark.hl.c-y').count() >= 1, '刷新后题干勾画还在');
  ok(await P.locator('.qg-box').count() === 1, '本套只有写了 GUIDE 的 qa13 显示“答题思路”');
  const box = P.locator('.qg-box').first();
  ok(!(await box.getAttribute('open')), '答题思路默认收起');
  await box.locator('summary').click(); await P.waitForTimeout(300);
  const txt = await box.textContent();
  ok(['① 审题', '② 定位', '③ 取舍', '④ 组织'].every(s => txt.includes(s)), '讲解有 审题 / 定位 / 取舍 / 组织 四步');
  await box.locator('.qg-ev').click(); await P.waitForTimeout(600);
  const i0 = await box.evaluate(e => e.closest('.tq').dataset.i);
  const cnt = await P.evaluate(i => ({ k: document.querySelectorAll('#tpsg-' + i + ' mark.ev-k').length, t: document.querySelectorAll('#tpsg-' + i + ' mark.ev-t').length, d: document.querySelectorAll('#tpsg-' + i + ' mark.ev-d').length }), i0);
  ok(cnt.k > 0 && cnt.t > 0 && cnt.d > 0, `点“在原文中标出”后原文出现关键句、要用的、舍弃的（${cnt.k} / ${cnt.t} / ${cnt.d}）`);
  const marksBefore = await P.evaluate(mk => (localStorage.getItem(mk) || '').length, MK);
  await box.locator('.qg-ev').click(); await P.waitForTimeout(300);
  ok(await P.evaluate(i => document.querySelectorAll('#tpsg-' + i + ' mark.ev').length, i0) === 0, '再点一次取消标出');
  ok(await P.evaluate(mk => (localStorage.getItem(mk) || '').length, MK) === marksBefore, '标出答案句不写入批注记录');
  ok(await P.locator('.tq-ref b.chg').count() > 0, '参考答案里标出了对原文的改动');
  await P.locator('.qg-box').first().evaluate(e => e.open = true);
  const ta = P.locator('#ti-' + i0 + ' .tq-in'); await ta.fill('Some answer.');
  await P.locator('#ti-' + i0 + ' .tq-grade').click(); await P.waitForTimeout(1500);
  ok(await P.locator('.qg-box[open]').count() === 1, '批改后答题思路仍是展开的');
  // 3. 考试模式：交卷前看不到讲解
  await P.goto(URL + '#test-l100'); await P.waitForTimeout(1200);
  await P.check('input[name=t-mode][value=exam]').catch(() => {});
  await P.click('.ts-row[data-set="3"] [data-set-go]'); await P.waitForTimeout(2000);
  ok(await P.locator('.tq-q[data-hl]').count() === 3 && await P.locator('.qg-box').count() === 0, '考试模式：题干可勾画，交卷前看不到讲解');
  // 4. 问答题库通读页
  await P.goto(URL + '#bank-l100'); await P.waitForTimeout(1500);
  ok(await P.locator('.qg-box').count() === 2, '问答题库页 2 道题有答题思路');
  await P.locator('.qg-box').first().evaluate(e => e.open = true);
  await P.locator('.qg-box .qg-ev').first().click(); await P.waitForTimeout(500);
  const ps = P.locator('#bkp-qa02');
  ok(await ps.getAttribute('open') !== null && await ps.locator('mark.ev-t').count() > 0, '题库页点“在原文中标出”会展开课文段落并标出');
  // 5. 模拟测题干也可勾画
  await P.goto(URL + '#mock'); await P.waitForTimeout(1500);
  await P.click('#t-go'); await P.waitForTimeout(2500);
  ok(await P.locator('.tq-q[data-hl]').count() === 3, '模拟测：3 道问答题干都可勾画');
  await P.setViewportSize({ width: 390, height: 844 });
  await P.goto(URL + '#bank-l100'); await P.waitForTimeout(1200);
  await P.locator('.qg-box').first().evaluate(e => e.open = true);
  ok(!(await P.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), '手机宽度没有横向溢出');
  ok(!errs.length, '没有脚本错误' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fail ? `\n${fail} 项未通过` : '\n全部通过');
  process.exit(fail ? 1 : 0);
})();
