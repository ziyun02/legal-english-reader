// 从备份恢复测试：NODE_PATH=$(npm root -g) node tools/test_restore.js   —— 需先 python3 build.py，并在 out/ 起本地服务（端口 8765）。示范课版：记录用课号 100（页面显示 Lesson 0）
// 模拟 window.claude（内存数据库、导出下载），检查：
// 1) 旧账号导出完整备份；2) 新账号（空白）从文件恢复，9 类记录全部写进新账号、刷新后仍在；
// 3) 已有数据的账号恢复只补充、不覆盖（较新的试译保留、历史版本合并、原有收录保留）；4) 粘贴方式；
// 5) 错误文件不改动任何东西；6) 重复恢复提示“都已经有了”；7) 不在 Claude 里打开时先存本浏览器，连上账号后自动补传；8) 手机版不横向溢出。
const { chromium } = require('playwright');
const URL = 'http://localhost:8765/index.html';
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fails++; };

function mock(uid, seed, withClaude = true) {
  return `(() => {
    if (!${withClaude}) return;
    const seed = ${JSON.stringify(seed || {})};
    if (!sessionStorage.getItem('__db')) sessionStorage.setItem('__db', JSON.stringify(seed));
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
    const sample = async () => ({ text: 'ok' }); sample.json = async () => ({});
    const downloads = { save: async (f) => { window.__saved = f; } };
    window.claude = { use: async (n) => n === 'sample' ? sample : n === 'db' ? db : n === 'user' ? { id: async () => '${uid}' } : n === 'downloads' ? downloads : null };
  })();`;
}
const dbOf = (pg) => pg.evaluate(() => JSON.parse(sessionStorage.getItem('__db') || '{}'));

// 旧账号里的记录：9 类各一两条
const B = 'study/u/';
const OLD = {
  [B + 'para/l100-p3']: { n: 3, lesson: 100, draft: '旧账号的试译（较早）', updated: 1000, versions: [{ text: '第一版', ts: 900, fb: null }] },
  [B + 'para/l100-p5']: { n: 5, lesson: 100, draft: '第 5 段的试译', updated: 2000, versions: [] },
  [B + 'vocab/v1']: { id: 'v1', kind: 'word', lesson: 100, n: 3, key: 'l100-p3', sel: 'tangible', q: '什么意思', a: '有形的', ts: 1 },
  [B + 'vocab/v2']: { id: 'v2', kind: 'expr', lesson: 100, n: 4, key: 'l100-p4', sel: 'record or preserve information', q: '什么意思', a: '记录或保存信息', ts: 2 },
  [B + 'marks/m1']: { id: 'm1', lesson: 100, part: 'l100-1', key: 'l100-p3', start: 0, end: 5, text: 'John', color: 'y', note: '重点', ts: 1, upd: 1 },
  [B + 'quiz/l100-v1']: { answers: { '1': 'B' }, submitted: true, wrong: { '1': 1 }, hist: [{ ts: 5, right: 1, total: 10 }], updated: 5 },
  [B + 'steps/l100-p78']: { kw: { '0': 'whoever' }, sk: {}, updated: 5 },
  [B + 'tests/t1']: { id: 't1', kind: 'unit', lesson: 100, lessons: [100], mode: 'practice', minutes: 45, started: 10, finished: 20, items: [{ t: 'term', lesson: 100, id: 't-tangible-object', ans: '有形物品', sc: 1, max: 1 }], updated: 20 },
  [B + 'cards/all']: { m: { '100|t-tangible-object': { b: 2, ts: 3 } }, updated: 3 },
  [B + 'hw/l100']: { ans: ['tangible object'], sc: [1], fb: [''], shown: true, updated: 4 },
  [B + 'short/l100-r1']: { ans: { '1': 'Indifference and ignorance.' }, sc: {}, fb: {}, at: {}, t: { '1': 4 }, prev: [], updated: 4 },
};

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (uid, seed, opts = {}) => {
    const ctx = opts.ctx || await b.newContext({ viewport: { width: opts.w || 1360, height: opts.h || 900 } });
    const pg = await ctx.newPage();
    await pg.addInitScript(mock(uid, seed, opts.claude !== false));
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', c => { if (c.type() === 'error' && !/ERR_|Failed to load/.test(c.text())) errs.push(c.text()); });
    return pg;
  };
  const restoreFile = async (pg, text, name = '法律英语精读讲义-备份.json') => {
    if (await pg.locator('#restore').isHidden()) await pg.locator('#open-restore').click();
    await pg.locator('#rs-file').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });
    await pg.waitForTimeout(300);
  };

  console.log('1. 旧账号导出完整备份');
  const A = await open('u', OLD);
  await A.goto(URL + '#home'); await A.waitForTimeout(2000);
  ok((await A.locator('#st-store').textContent()).includes('已同步'), '旧账号已连上账号存储');
  await A.locator('.tb-right [data-export="json"]').click(); await A.waitForTimeout(300);
  const saved = await A.evaluate(() => window.__saved);
  ok(saved && /备份/.test(saved.filename), '导出得到备份文件：' + (saved && saved.filename));
  const backup = saved.data, bj = JSON.parse(backup);
  ok(Object.keys(bj.paras).length === 2 && bj.vocab.length === 2 && bj.marks.length === 1 && bj.tests.length === 1, '备份含试译 2、收录 2、批注 1、测试 1');
  ok(bj.synced === true, '备份标明导出时已同步');

  console.log('2. 新账号（空白）从文件恢复');
  const N = await open('v', {});
  await N.goto(URL + '#home'); await N.waitForTimeout(1500);
  ok(await N.locator('#open-restore').isVisible(), '顶部有“从备份恢复”');
  await restoreFile(N, backup);
  ok(await N.locator('#restore').isVisible(), '打开恢复面板');
  const prev = await N.locator('#rs-preview').textContent();
  ok(/试译（段落）2/.test(prev.replace(/\s/g, '')) && /收录本条目2/.test(prev.replace(/\s/g, '')), '先显示备份里各类记录的条数');
  ok(await N.locator('#rs-go').isVisible(), '确认前不改动，出现“确认恢复”');
  let dbN = await dbOf(N);
  ok(!Object.keys(dbN).some(k => k.includes('/para/')), '确认前账号里还没有写入');
  await N.locator('#rs-go').click(); await N.waitForTimeout(800);
  ok((await N.locator('#rs-msg').textContent()).includes('已全部保存到账号'), '提示：' + (await N.locator('#rs-msg').textContent()));
  dbN = await dbOf(N);
  const V = 'study/v/';
  const expect = ['para/l100-p3', 'para/l100-p5', 'vocab/v1', 'vocab/v2', 'marks/m1', 'quiz/l100-v1', 'steps/l100-p78', 'tests/t1', 'cards/all', 'hw/l100', 'short/l100-r1'];
  const miss = expect.filter(k => !dbN[V + k]);
  ok(!miss.length, '9 类记录全部写进新账号' + (miss.length ? '，缺：' + miss.join(' ') : ''));
  ok(dbN[V + 'para/l100-p3'].draft === '旧账号的试译（较早）' && dbN[V + 'para/l100-p3'].versions.length === 1, '试译内容与历史版本完整');
  ok(dbN[V + 'cards/all'].m['100|t-tangible-object'].b === 2, '闪卡进度完整');
  ok(JSON.stringify(dbN[V + 'tests/t1'].items) === JSON.stringify(OLD[B + 'tests/t1'].items), '测试记录完整');
  // 刷新后仍在（从账号读回）
  await N.evaluate(() => localStorage.clear());
  await N.reload(); await N.waitForTimeout(1800);
  ok((await N.locator('.vcount').first().textContent()).includes('2'), '清空浏览器后刷新：收录本仍是 2 条（从账号读回）');
  await N.goto(URL + '#l100-1'); await N.waitForTimeout(1500);
  ok(await N.evaluate(() => [...document.querySelectorAll('textarea')].some(t => t.value.includes('旧账号的试译'))), '正文页的试译框里是恢复的试译');
  await restoreFile(N, backup, 'b.json'); await N.locator('#rs-go').click(); await N.waitForTimeout(500);
  ok((await N.locator('#rs-msg').textContent()).includes('都已经有了'), '再恢复一次：提示“都已经有了”，不重复添加');
  ok((await N.locator('.vcount').first().textContent()).includes('2'), '收录本仍是 2 条');

  console.log('3. 已有数据的账号：只补充、不覆盖');
  const W = 'study/w/';
  const HAVE = {
    [W + 'para/l100-p3']: { n: 3, lesson: 100, draft: '现在账号里更新的试译', updated: 5000, versions: [{ text: '现在的第二版', ts: 4000, fb: null }] },
    [W + 'vocab/v9']: { id: 'v9', kind: 'word', lesson: 100, n: 2, key: 'l100-p2', sel: 'lenity', q: '?', a: '宽大', ts: 9 },
    [W + 'quiz/l100-v1']: { answers: { '1': 'C' }, submitted: true, wrong: { '2': 1 }, hist: [{ ts: 50, right: 9, total: 10 }], updated: 50 },
    [W + 'cards/all']: { m: { '100|t-tangible-object': { b: 0, ts: 99 }, '100|x': { b: 1, ts: 7 } }, updated: 99 },
  };
  const E = await open('w', HAVE);
  await E.goto(URL + '#home'); await E.waitForTimeout(1500);
  await restoreFile(E, backup);
  await E.locator('#rs-go').click(); await E.waitForTimeout(800);
  const dbE = await dbOf(E);
  const p = dbE[W + 'para/l100-p3'];
  ok(p.draft === '现在账号里更新的试译', '较新的试译保留，没有被旧备份覆盖');
  ok(p.versions.length === 2 && p.versions.some(v => v.text === '第一版') && p.versions.some(v => v.text === '现在的第二版'), '历史版本两边都保留');
  ok(dbE[W + 'vocab/v9'] && dbE[W + 'vocab/v1'] && dbE[W + 'vocab/v2'], '原有收录保留，备份里的收录补进来');
  ok(dbE[W + 'quiz/l100-v1'].answers['1'] === 'C' && dbE[W + 'quiz/l100-v1'].hist.length === 2 && dbE[W + 'quiz/l100-v1'].wrong['1'] === 1 && dbE[W + 'quiz/l100-v1'].wrong['2'] === 1, '练习记录：较新作答保留，错题与历史合并');
  ok(dbE[W + 'cards/all'].m['100|t-tangible-object'].b === 0 && dbE[W + 'cards/all'].m['100|x'], '闪卡：较新的进度保留，其他卡片不丢');
  ok(dbE[W + 'para/l100-p5'] && dbE[W + 'tests/t1'] && dbE[W + 'hw/l100'], '这里没有的试译、测试、作业补进来');

  console.log('4. 粘贴方式 & 5. 错误文件');
  const P = await open('x', {});
  await P.goto(URL + '#home'); await P.waitForTimeout(1500);
  await restoreFile(P, '# 法律英语精读讲义 · 收录本\n\n- tangible', '收录本.md');
  ok((await P.locator('#rs-msg').textContent()).includes('不是有效的备份文件'), '选错文件（收录本 .md）：提示不是备份文件');
  ok(await P.locator('#rs-acts').isHidden(), '错误文件不出现“确认恢复”');
  await restoreFile(P, JSON.stringify({ hello: 1 }));
  ok((await P.locator('#rs-msg').textContent()).includes('不是“法律英语精读讲义”的备份'), '别的 JSON：提示不是本讲义的备份');
  ok(!Object.keys(await dbOf(P)).some(k => k.includes('/para/')), '错误文件没有写入任何东西');
  await P.locator('.rs-paste summary').click();
  await P.locator('#rs-ta').fill(backup);
  await P.locator('#rs-read').click(); await P.waitForTimeout(200);
  ok(await P.locator('#rs-go').isVisible(), '粘贴后读取成功，出现“确认恢复”');
  await P.locator('#rs-go').click(); await P.waitForTimeout(800);
  ok(Object.keys(await dbOf(P)).filter(k => k.startsWith('study/x/')).length >= 11, '粘贴方式恢复后全部写进账号');
  await P.locator('#rs-close').click();
  ok(await P.locator('#restore').isHidden(), '关闭恢复面板');

  console.log('7. 不在 Claude 里打开：先存本浏览器，连上账号后补传');
  const ctxL = await b.newContext({ viewport: { width: 1360, height: 900 } });
  const L1 = await open('y', {}, { ctx: ctxL, claude: false });
  await L1.goto(URL + '#home'); await L1.waitForTimeout(1200);
  await restoreFile(L1, backup); await L1.locator('#rs-go').click(); await L1.waitForTimeout(500);
  ok((await L1.locator('#rs-msg').textContent()).includes('已保存在本浏览器'), '提示已保存在本浏览器');
  ok((await L1.evaluate(() => localStorage.getItem('ler-demo-para-l100-p3') || '')).includes('旧账号的试译'), '试译存进本浏览器');
  await L1.close();
  const L2 = await open('y', {}, { ctx: ctxL });
  await L2.goto(URL + '#home'); await L2.waitForTimeout(2500);
  const dbL = await dbOf(L2), Y = 'study/y/';
  const missL = expect.filter(k => !dbL[Y + k]);
  ok(!missL.length, '连上账号后 9 类记录自动补传' + (missL.length ? '，缺：' + missL.join(' ') : ''));

  console.log('8. 手机版');
  const M = await open('z', {}, { w: 390, h: 844 });
  await M.goto(URL + '#home'); await M.waitForTimeout(1500);
  ok(await M.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), '手机首页没有横向溢出');
  await restoreFile(M, backup);
  ok(await M.locator('#rs-go').isVisible(), '手机上也能恢复');
  await M.screenshot({ path: '/tmp/check/restore-mobile.png' });
  await A.screenshot({ path: '/tmp/check/restore-desktop-top.png' });
  await N.goto(URL + '#home'); await N.waitForTimeout(800);
  await restoreFile(N, backup, '法律英语精读讲义-备份-20261208.json'); await N.screenshot({ path: '/tmp/check/restore-desktop.png' });

  ok(!errs.length, '无页面错误' + (errs.length ? '：' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? `\n${fails} 项未通过` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
