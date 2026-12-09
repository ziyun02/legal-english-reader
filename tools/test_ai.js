// AI 接口测试：NODE_PATH=$(npm root -g) node tools/test_ai.js   —— 需先 python3 build.py
// 用 file:// 打开 dist/ 里的单文件网页，page.route 模拟 DeepSeek（OpenAI 兼容）和 Anthropic 的流式接口，
// 用“临时精读”走一遍：请求头、请求体、流式解析、思考过程不计入回答、错误提示（key 无效、余额不足）。
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '..', 'dist');
const FILE = 'file://' + path.join(DIST, fs.readdirSync(DIST).find(f => f.endsWith('.html')));
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fails++; };
const TEXT = 'The parties agree that the contract shall be governed by the laws of New York.';
const RES = JSON.stringify({ title: '法律选择条款', paras: [{ marks: [{ k: 't', text: 'governed by', gloss: '受……管辖' }], zh: '双方同意合同受纽约州法律管辖。', notes: [['术语', '«governing law» 准据法。']] }] });

function sseOAI(text) {
  const half = Math.floor(text.length / 2);
  return [{ reasoning_content: '先想一想……' }, { content: text.slice(0, half) }, { content: text.slice(half) }]
    .map(d => 'data: ' + JSON.stringify({ choices: [{ delta: d }] }) + '\n\n').join('') + 'data: [DONE]\n\n';
}
function sseAnthropic(text) {
  const half = Math.floor(text.length / 2), ev = (type, o) => 'event: ' + type + '\ndata: ' + JSON.stringify(Object.assign({ type }, o)) + '\n\n';
  return ev('message_start', { message: { id: 'm1' } }) +
    ev('content_block_delta', { index: 0, delta: { type: 'thinking_delta', thinking: '先想一想……' } }) +
    ev('content_block_delta', { index: 1, delta: { type: 'text_delta', text: text.slice(0, half) } }) +
    ev('content_block_delta', { index: 1, delta: { type: 'text_delta', text: text.slice(half) } }) +
    ev('message_stop', {});
}

async function run(b, provider, routeUrl, reply, check) {
  const ctx = await b.newContext();
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  let seen = null;
  await pg.route(routeUrl, async (route) => {
    const r = route.request();
    seen = { url: r.url(), headers: r.headers(), body: JSON.parse(r.postData() || '{}') };
    await route.fulfill(reply(seen));
  });
  await pg.goto(FILE);
  await pg.evaluate((p) => { localStorage.setItem('legal-english-reader-ai', JSON.stringify({ provider: p, keys: { [p]: 'sk-test' }, models: {}, bases: {} })); }, provider);
  await pg.goto(FILE + '#scratch'); await pg.reload(); await pg.waitForTimeout(800);
  await pg.fill('#scr-in', TEXT); await pg.click('#scr-go');
  await pg.waitForFunction(() => document.querySelector('.scr-item') || /errmsg/.test((document.getElementById('scr-msg') || {}).innerHTML || ''), null, { timeout: 8000 });
  await check(pg, seen);
  ok(errs.length === 0, '页面没有报错' + (errs.length ? '：' + errs.join(' / ') : ''));
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();

  console.log('DeepSeek（OpenAI 兼容，流式）');
  await run(b, 'deepseek', 'https://api.deepseek.com/**', () => ({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: sseOAI(RES) }), async (pg, seen) => {
    ok(seen && seen.url === 'https://api.deepseek.com/chat/completions', '请求地址 /chat/completions');
    ok(seen && seen.headers.authorization === 'Bearer sk-test', 'Bearer key');
    ok(seen && seen.body.stream === true && seen.body.model === 'deepseek-flash' && seen.body.response_format && seen.body.messages[0].role === 'system', '流式、默认模型、JSON 模式与系统提示');
    ok(await pg.$$eval('.scr-item .orig .m', els => els.map(e => e.textContent).join()) === 'governed by', '生成结果正常显示（思考过程不计入）');
  });

  console.log('Anthropic（Claude，流式）');
  await run(b, 'anthropic', 'https://api.anthropic.com/**', () => ({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: sseAnthropic(RES) }), async (pg, seen) => {
    ok(seen && seen.url === 'https://api.anthropic.com/v1/messages', '请求地址 /v1/messages');
    ok(seen && seen.headers['x-api-key'] === 'sk-test' && seen.headers['anthropic-version'] === '2023-06-01' && seen.headers['anthropic-dangerous-direct-browser-access'] === 'true', '请求头：x-api-key、版本、允许网页直接调用');
    ok(seen && seen.body.stream === true && seen.body.max_tokens > 0 && seen.body.system && seen.body.messages[0].role === 'user', '流式、max_tokens、JSON 系统提示、第一条是 user');
    ok(await pg.$$eval('.scr-item .orig .m', els => els.map(e => e.textContent).join()) === 'governed by', '生成结果正常显示（思考过程不计入）');
  });

  console.log('错误提示');
  await run(b, 'anthropic', 'https://api.anthropic.com/**', () => ({ status: 401, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }) }), async (pg) => {
    ok(/API key 无效/.test(await pg.textContent('#scr-msg')), 'key 无效时提示检查 key');
  });
  await run(b, 'deepseek', 'https://api.deepseek.com/**', () => ({ status: 402, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify({ error: { message: 'Insufficient Balance' } }) }), async (pg) => {
    ok(/余额不足/.test(await pg.textContent('#scr-msg')), '余额不足时提示充值');
  });

  console.log('没填 key 时选中文字');
  {
    const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } }); const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.goto(FILE + '#l100-1'); await pg.waitForTimeout(1000);
    const pick = async (sel) => { await pg.evaluate((sel) => { const el = document.querySelector(sel); el.scrollIntoView({ block: 'center' });
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && n.data.trim().length < 20) {}
      const r = document.createRange(); r.setStart(n, 2); r.setEnd(n, 14); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, sel); await pg.waitForTimeout(500); };
    await pick('#l100-p2 .orig');
    ok(await pg.isVisible('#sel-new') && await pg.isVisible('#sel-hl'), '选中原文：高亮色块和“问 AI”都显示');
    await pick('#l100-p2 .notes .note p');
    ok(await pg.isVisible('#sel-new'), '选中讲解：显示“问 AI”');
    await pg.click('#sel-new'); await pg.waitForTimeout(300);
    ok(await pg.isVisible('#aiset') && /API key/.test(await pg.textContent('#as-msg')), '点“问 AI”打开 AI 设置并提示先填 key');
    ok(errs.length === 0, '页面没有报错' + (errs.length ? '：' + errs.join(' / ') : ''));
    await ctx.close();
  }

  console.log('沿用较早网页版的设置');
  {
    const ctx = await b.newContext(); const pg = await ctx.newPage();
    await pg.goto(FILE);
    await pg.evaluate(() => { localStorage.removeItem('legal-english-reader-ai'); localStorage.setItem('legal-web-ai', JSON.stringify({ provider: 'deepseek', keys: { deepseek: 'sk-old' }, models: {}, bases: {} })); });
    await pg.reload(); await pg.waitForTimeout(800);
    const st = await pg.evaluate(() => ({ on: document.documentElement.classList.contains('ai-on'), cfg: JSON.parse(localStorage.getItem('legal-english-reader-ai') || 'null'), old: localStorage.getItem('legal-web-ai') }));
    ok(st.on && st.cfg && st.cfg.keys.deepseek === 'sk-old', '旧设置被沿用，批改与提问已开启');
    ok(!!st.old, '旧设置原样保留');
    await pg.evaluate(() => localStorage.setItem('legal-english-reader-ai', JSON.stringify({ provider: 'kimi', keys: { kimi: 'sk-new' }, models: {}, bases: {} })));
    await pg.reload(); await pg.waitForTimeout(500);
    ok(await pg.evaluate(() => JSON.parse(localStorage.getItem('legal-english-reader-ai')).provider) === 'kimi', '已有新设置时不被旧设置覆盖');
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} 项失败` : '\n全部通过');
  process.exit(fails ? 1 : 0);
})();
