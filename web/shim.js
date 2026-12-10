/* 精读讲义 · AI 接口转接层
 * 讲义（app.js）只通过 window.claude.use(...) 用到几项能力（这个接口沿用 claude.ai 的写法）。
 * 打包成单个文件时（build.py 的 pack），本文件在讲义之前加载，提供同样的接口：
 *   sample    → 用户自己的 API key：DeepSeek、通义千问、智谱、Kimi（OpenAI 兼容接口），以及 Anthropic（Claude）、OpenAI、Gemini
 *   downloads → Chrome 的“另存为”对话框（不支持时普通下载）
 *   db / user → 不提供（null），讲义用“本浏览器存档”模式
 * 另外：拦截 fetch，把打包进来的各课内容与题库（window.__WEB_FILES）直接交给讲义；在顶部加“AI 设置”面板。 */
(function () {
  "use strict";
  var CFG_KEY = "legal-english-reader-ai"; // 设置单独存放，不在讲义的学习记录前缀下，所以不会被导出进备份；各门课共用一份
  // kind: "oai" = OpenAI 兼容的 /chat/completions（Bearer key）；"gemini" = Google 自己的格式；"anthropic" = Anthropic Messages API
  // cn: true = 在中国大陆可以直接访问；cors: 已知能否从浏览器直接调用（true / false / null 未知）
  var PROVIDERS = {
    deepseek: { name: "DeepSeek（深度求索）", kind: "oai", cn: true, cors: true, base: "https://api.deepseek.com", model: "deepseek-flash", keyUrl: "https://platform.deepseek.com/api_keys", keyHint: "sk-…" },
    qwen: { name: "通义千问（阿里云百炼）", kind: "oai", cn: true, cors: false, base: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-plus", keyUrl: "https://bailian.console.aliyun.com/", keyHint: "sk-…" },
    zhipu: { name: "智谱（GLM）", kind: "oai", cn: true, cors: null, base: "https://open.bigmodel.cn/api/paas/v4", model: "glm-5.3", keyUrl: "https://open.bigmodel.cn/", keyHint: "xxxxxxxx.xxxxxxxx" },
    kimi: { name: "Kimi（月之暗面）", kind: "oai", cn: true, cors: null, base: "https://api.moonshot.cn/v1", model: "kimi-k2.6", keyUrl: "https://platform.kimi.com/console/api-keys", keyHint: "sk-…" },
    anthropic: { name: "Anthropic（Claude）", kind: "anthropic", cn: false, cors: true, base: "https://api.anthropic.com/v1", model: "claude-sonnet-5-5", keyUrl: "https://console.anthropic.com/settings/keys", keyHint: "sk-ant-…" },
    openai: { name: "OpenAI（ChatGPT）", kind: "oai", cn: false, cors: true, base: "https://api.openai.com/v1", model: "gpt-6.2-sol", keyUrl: "https://platform.openai.com/api-keys", keyHint: "sk-…" },
    gemini: { name: "Google Gemini", kind: "gemini", cn: false, cors: true, base: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-3.8-flash", keyUrl: "https://aistudio.google.com/apikey", keyHint: "AIza…" }
  };
  var ORDER_CN = ["deepseek", "qwen", "zhipu", "kimi"], ORDER_INTL = ["anthropic", "openai", "gemini"];

  /* ---------- settings ---------- */
  function loadCfg() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(CFG_KEY) || "null"); } catch (e) {}
    // 这台电脑上用过较早的网页版（设置存在 legal-web-ai）而这里还没有设置时，沿用那份设置（只读，不改动旧设置）
    if (!c) { try { var old = JSON.parse(localStorage.getItem("legal-web-ai") || "null"); if (old && typeof old === "object" && old.keys) { c = { provider: old.provider, keys: old.keys, models: old.models || {}, bases: old.bases || {} }; localStorage.setItem(CFG_KEY, JSON.stringify(c)); } } catch (e) {} }
    if (!c || typeof c !== "object") c = {};
    if (!c.keys) c.keys = {};
    if (!c.models) c.models = {};
    if (!c.bases) c.bases = {};
    if (!PROVIDERS[c.provider]) c.provider = "deepseek";
    return c;
  }
  function saveCfg(c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {} }
  var CFG = loadCfg();
  function P() { return PROVIDERS[CFG.provider]; }
  function curKey() { return String(CFG.keys[CFG.provider] || "").trim(); }
  function curModel() { return String(CFG.models[CFG.provider] || P().model).trim(); }
  function curBase() { return String(CFG.bases[CFG.provider] || P().base).trim().replace(/\/+$/, ""); }
  var KEY_AT_LOAD = !!curKey(); // 本次打开页面时有没有 key：讲义启动时据此决定开不开批改功能，变了就要刷新

  /* ---------- errors ---------- */
  // app.js 显示错误时用 e.code 选文案；打包时 errCopy 的兜底改为优先显示 e.msg（见 build_web.py）。
  function fail(code, msg, extra) { var e = { code: code, msg: msg }; if (extra) for (var k in extra) e[k] = extra[k]; return e; }
  function httpError(status, body) {
    var detail = "";
    try { var j = JSON.parse(body); detail = (j.error && (j.error.message || j.error.status || j.error.code)) || j.message || ""; } catch (e) { detail = String(body || "").slice(0, 200); }
    detail = String(detail);
    var who = P().name;
    if (/location is not supported|unsupported_country|country, region, or territory not supported|not available in your (country|region)/i.test(detail + " " + body))
      return fail("region", who + " 不支持你当前所在的地区，请求被拒绝。请在“AI 设置”里改用 DeepSeek 等国内服务。");
    if (status === 401 || status === 403 || /api key not valid|invalid api key|incorrect api key|authentication|unauthorized|令牌|鉴权|身份验证/i.test(detail))
      return fail("bad_key", "API key 无效或没有权限（" + who + "）。请点右上角“AI 设置”检查 key。");
    if (status === 402 || /insufficient|balance|余额|欠费|arrearage/i.test(detail)) return fail("quota", who + " 账户余额不足或未开通付费。请到它的控制台充值或领取额度。");
    if (status === 429) return fail("quota", "请求太频繁或额度已用完（" + who + "）。请稍后再试，或检查账户余额与免费额度。");
    if (status === 404 || /model.*(not (found|exist)|does not exist)|模型不存在/i.test(detail)) return fail("bad_model", "找不到模型“" + curModel() + "”，或接口地址不对。请在“AI 设置”里点“列出可用模型”换一个。");
    if (status === 400 && /context|too long|maximum.*tokens|token count|超出|过长/i.test(detail)) return fail("prompt_too_large", "内容太长了，请缩短后再试。");
    return fail("http_" + status, who + " 返回错误 " + status + (detail ? "：" + detail.slice(0, 160) : "") + "。");
  }
  function netError(e, partial) {
    if (e && e.name === "AbortError") return fail("cancelled", "已停止", { text: partial || "" });
    var p = P();
    if (p.cn) return fail("network", "请求没有成功：可能是网络问题，也可能是 " + p.name + " 不允许网页直接调用（浏览器的跨域限制）。" + (p.cors === true ? "请检查网络后再试。" : "如果一直这样，请在“AI 设置”里换成 DeepSeek 试试。"), { text: partial || "" });
    return fail("network", "连不上 " + p.name + " 的服务器。这项服务在中国大陆不能直接访问，请在“AI 设置”里改用 DeepSeek 等国内服务。", { text: partial || "" });
  }

  /* ---------- provider calls ---------- */
  function toTurns(input) {
    if (typeof input === "string") return [{ role: "user", content: input }];
    return (input || []).map(function (t) { return { role: t.role === "assistant" ? "assistant" : "user", content: typeof t.content === "string" ? t.content : JSON.stringify(t.content) }; });
  }
  function geminiBody(turns, json) {
    var contents = [];
    turns.forEach(function (t) {
      var role = t.role === "assistant" ? "model" : "user", last = contents[contents.length - 1];
      if (last && last.role === role) last.parts[0].text += "\n\n" + t.content; // Gemini 要求角色交替
      else contents.push({ role: role, parts: [{ text: t.content }] });
    });
    var b = { contents: contents };
    if (json) b.generationConfig = { responseMimeType: "application/json" };
    return b;
  }
  // 一律用流式请求：服务器一开始生成就有回应，所以可以用“多久没回应”判断网络是否不通，
  // 而长时间的批改（作文、深度思考模型）也不会被误判为超时。
  function request(turns, opt) {
    var key = curKey(), model = curModel(), json = !!opt.json, p = P();
    if (!key) return Promise.reject(fail("no_key", "还没有填 API key。请点右上角“AI 设置”。"));
    var url, headers = { "Content-Type": "application/json" }, body;
    if (p.kind === "gemini") {
      url = curBase() + "/models/" + encodeURIComponent(model) + ":streamGenerateContent?alt=sse";
      headers["x-goog-api-key"] = key;
      body = geminiBody(turns, json);
    } else if (p.kind === "anthropic") {
      url = curBase() + "/messages";
      headers["x-api-key"] = key;
      headers["anthropic-version"] = "2023-06-01";
      headers["anthropic-dangerous-direct-browser-access"] = "true"; // 允许网页直接调用（key 只在用户自己的浏览器里）
      var am = [];
      turns.forEach(function (t) { var last = am[am.length - 1]; if (last && last.role === t.role) last.content += "\n\n" + t.content; else am.push({ role: t.role, content: t.content }); });
      if (am.length && am[0].role !== "user") am.unshift({ role: "user", content: "（继续）" });
      body = { model: model, max_tokens: 16000, messages: am, stream: true };
      if (json) body.system = "只输出一个合法的 JSON 对象，不要输出任何其他文字或代码块标记。";
    } else {
      url = curBase() + "/chat/completions";
      headers.Authorization = "Bearer " + key;
      // JSON 模式下，部分服务要求消息里出现“json”字样；加一句系统提示，也帮助不支持 JSON 模式的模型照格式回答
      var msgs = json ? [{ role: "system", content: "只输出一个合法的 JSON 对象（json），不要输出任何其他文字或代码块标记。" }].concat(turns) : turns;
      body = { model: model, messages: msgs, stream: true };
      if (json && !opt.noJsonMode) body.response_format = { type: "json_object" };
    }
    var partial = "", ctl = new AbortController(), timedOut = false, wait = opt.firstByte || 45000;
    if (opt.signal) { if (opt.signal.aborted) ctl.abort(); else opt.signal.addEventListener("abort", function () { ctl.abort(); }); }
    var timer = setTimeout(function () { timedOut = true; ctl.abort(); }, wait);
    var mapErr = function (e) {
      if (timedOut) return fail("timeout", "等了 " + Math.round(wait / 1000) + " 秒，" + p.name + " 的服务器一直没有回应。" + (p.cn ? "请检查网络后再试。" : "多半是网络连不上（这项服务在中国大陆不能直接访问），请改用 DeepSeek 等国内服务。"), { text: partial });
      return e && e.code ? e : netError(e, partial);
    };
    return fetchReal(url, { method: "POST", headers: headers, body: JSON.stringify(body), signal: ctl.signal })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) return r.text().then(function (t) {
          var err = httpError(r.status, t);
          // 少数接口或模型不支持 JSON 模式：去掉这个参数再试一次（提示词本身已要求只回 JSON）
          if (json && !opt.noJsonMode && p.kind === "oai" && r.status === 400 && /response_format|json/i.test(t)) {
            var o2 = {}; for (var k in opt) o2[k] = opt[k]; o2.noJsonMode = true;
            return request(turns, o2);
          }
          throw err;
        });
        var ctype = r.headers.get("content-type") || "";
        if (!/event-stream/.test(ctype)) return r.json().then(textOf); // 不支持流式时会直接返回整段
        return readSSE(r, p.kind, function (piece) { partial += piece; if (opt.onText) opt.onText({ text: partial }); })
          .then(function () { return partial; });
      }, function (e) { clearTimeout(timer); throw e; })
      .catch(function (e) { throw mapErr(e); });
  }
  function textOf(j) {
    if (P().kind === "gemini") {
      var c = j && j.candidates && j.candidates[0];
      if (!c && j && j.promptFeedback && j.promptFeedback.blockReason) throw fail("refused", "AI 没有回答这个请求，换个问法试试。");
      return c && c.content && c.content.parts ? c.content.parts.map(function (p) { return p.text || ""; }).join("") : "";
    }
    if (P().kind === "anthropic") {
      if (j && j.stop_reason === "refusal") throw fail("refused", "AI 没有回答这个请求，换个问法试试。");
      return j && Array.isArray(j.content) ? j.content.map(function (b) { return b.type === "text" ? b.text : ""; }).join("") : "";
    }
    var ch = j && j.choices && j.choices[0];
    if (ch && ch.message && ch.message.refusal) throw fail("refused", "AI 没有回答这个请求，换个问法试试。");
    return (ch && ch.message && ch.message.content) || "";
  }
  function readSSE(r, kind, onPiece) {
    var reader = r.body.getReader(), dec = new TextDecoder(), buf = "";
    function handle(line) {
      if (line.indexOf("data:") !== 0) return;
      var data = line.slice(5).trim();
      if (!data || data === "[DONE]") return;
      var j; try { j = JSON.parse(data); } catch (e) { return; }
      if (j.error) throw httpError(400, data);
      var piece = "";
      if (kind === "anthropic") { piece = j.type === "content_block_delta" && j.delta && j.delta.type === "text_delta" ? j.delta.text || "" : ""; } // 思考过程（thinking_delta）不计入回答
      else if (kind === "gemini") { var c = j.candidates && j.candidates[0]; piece = c && c.content && c.content.parts ? c.content.parts.map(function (p) { return p.thought ? "" : (p.text || ""); }).join("") : ""; }
      else { var d = j.choices && j.choices[0] && j.choices[0].delta; piece = (d && typeof d.content === "string") ? d.content : ""; } // 思考过程（reasoning_content）不计入回答
      if (piece) onPiece(piece);
    }
    function pump() {
      return reader.read().then(function (res) {
        if (res.done) { buf += dec.decode(); if (buf) handle(buf); return; }
        buf += dec.decode(res.value, { stream: true });
        var lines = buf.split(/\r?\n/); buf = lines.pop();
        lines.forEach(handle);
        return pump();
      });
    }
    return pump();
  }
  function parseJSON(t) {
    var s = String(t || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    try { return JSON.parse(s); } catch (e) {}
    var a = s.indexOf("{"), b = s.lastIndexOf("}");
    if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e) {} }
    throw fail("invalid_json", "这次 AI 返回的结果格式有误，请再试一次。经常出现的话，在“AI 设置”里换个模型。");
  }

  // 与 Claude 的 sample 接口相同：sample(turns, opts) → {text}；sample.json(prompt, opts) → 对象
  function sample(turns, opts) {
    opts = opts || {};
    return request(toTurns(turns), { signal: opts.signal, onText: opts.onText }).then(function (text) { return { text: text }; });
  }
  sample.json = function (prompt, opts) {
    opts = opts || {};
    return request(toTurns(prompt), { signal: opts.signal, json: true }).then(parseJSON);
  };

  /* ---------- downloads ---------- */
  // Chrome 支持“另存为”对话框（showSaveFilePicker）：建议文件名是中文，可以直接选“备份”文件夹。
  // 不支持或打不开时退回普通下载（存进“下载”文件夹）。
  function mimeOf(name) { return /\.html?$/i.test(name) ? "text/html" : /\.json$/i.test(name) ? "application/json" : /\.md$/i.test(name) ? "text/markdown" : "text/plain"; }
  function anchorSave(blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  var downloads = {
    save: function (f) {
      var name = f.filename || "download.txt", mime = mimeOf(name);
      var blob = f.data instanceof Blob ? f.data : new Blob([f.data], { type: mime + ";charset=utf-8" });
      if (typeof window.showSaveFilePicker === "function") {
        var ext = (name.match(/\.[A-Za-z0-9]+$/) || [".txt"])[0], accept = {}; accept[mime] = [ext];
        return window.showSaveFilePicker({ suggestedName: name, types: [{ description: ext.slice(1).toUpperCase() + " 文件", accept: accept }] })
          .then(function (h) { return h.createWritable(); })
          .then(function (w) { return w.write(blob).then(function () { return w.close(); }); })
          .catch(function (e) {
            if (e && e.name === "AbortError") throw { code: "declined" };
            anchorSave(blob, name); // 对话框不可用（例如安全限制）时，改为普通下载
          });
      }
      try { anchorSave(blob, name); return Promise.resolve(); } catch (e) { return Promise.reject({ code: "failed" }); }
    }
  };

  /* ---------- bundled files ---------- */
  var fetchReal = window.fetch.bind(window);
  window.fetch = function (url, opt) {
    var files = window.__WEB_FILES || {}, u = typeof url === "string" ? url : (url && url.url) || "";
    var k = u.replace(/^\.\//, "");
    if (Object.prototype.hasOwnProperty.call(files, k)) {
      return Promise.resolve(new Response(files[k], { status: 200, headers: { "Content-Type": /\.json$/.test(k) ? "application/json" : "text/html" } }));
    }
    return fetchReal(url, opt);
  };

  /* ---------- the window.claude interface ---------- */
  window.claude = {
    use: function (name) {
      if (name === "sample") return Promise.resolve(curKey() ? sample : null);
      if (name === "downloads") return Promise.resolve(downloads);
      return Promise.resolve(null); // db、user 等：讲义改用本浏览器存档
    }
  };
  window.__webAI = { sample: sample, providers: PROVIDERS, cfg: function () { return JSON.parse(JSON.stringify(CFG)); } };

  /* ---------- settings panel ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function opts(list) { return list.map(function (k) { return "<option value=\"" + k + "\">" + PROVIDERS[k].name + "</option>"; }).join(""); }
  function buildPanel() {
    var right = document.querySelector(".tb-right");
    if (right && !$("open-aiset")) {
      var b = document.createElement("button"); b.type = "button"; b.id = "open-aiset"; b.className = "btn ghost sm";
      b.innerHTML = "AI 设置 <span class=\"ai-dot\"></span>";
      right.insertBefore(b, right.firstChild);
      b.addEventListener("click", openPanel);
    }
    var p = document.createElement("aside"); p.className = "drawer rs-drawer"; p.id = "aiset"; p.hidden = true; p.setAttribute("aria-label", "AI 设置");
    p.innerHTML =
      "<div class=\"dr-head\"><strong class=\"rs-title\">AI 设置</strong><button type=\"button\" class=\"xbtn\" id=\"as-close\" aria-label=\"关闭\">×</button></div>" +
      "<div class=\"dr-body\">" +
      "<p class=\"rs-note\">网页版的批改、提问和单词卡用你自己的 API key。key 只保存在这台电脑的浏览器里，不会写进备份文件。API 按用量计费，和各家 App 的会员是两套账。</p>" +
      "<label class=\"as-row\"><span>用哪家</span><select id=\"as-prov\"><optgroup label=\"国内可直接使用\">" + opts(ORDER_CN) + "</optgroup><optgroup label=\"国内无法直接使用\">" + opts(ORDER_INTL) + "</optgroup></select></label>" +
      "<p class=\"as-small as-pnote\" id=\"as-pnote\"></p>" +
      "<label class=\"as-row\"><span>API key</span><input type=\"password\" id=\"as-key\" autocomplete=\"off\" spellcheck=\"false\"></label>" +
      "<p class=\"muted as-small\" id=\"as-keylink\"></p>" +
      "<label class=\"as-row\"><span>模型</span><input type=\"text\" id=\"as-model\" spellcheck=\"false\" list=\"as-models\"><datalist id=\"as-models\"></datalist></label>" +
      "<p class=\"muted as-small\">一般用默认值即可。模型名称会随官方更新变化：报错说模型不存在或已下线时，点“列出可用模型”，从你的 key 能用的模型里选一个填进来。</p>" +
      "<details class=\"as-adv\"><summary>高级：接口地址</summary><label class=\"as-row\"><span>接口地址</span><input type=\"text\" id=\"as-base\" spellcheck=\"false\"></label><p class=\"muted as-small\">一般不用改。官方换了地址、或控制台给了专属地址时填在这里；清空即恢复默认。</p></details>" +
      "<div class=\"rs-acts\"><button type=\"button\" class=\"btn\" id=\"as-save\">保存</button><button type=\"button\" class=\"btn ghost\" id=\"as-test\">测试连接</button><button type=\"button\" class=\"btn ghost\" id=\"as-list\">列出可用模型</button></div>" +
      "<p class=\"rs-msg\" id=\"as-msg\" role=\"status\"></p>" +
      "<div id=\"as-list-out\"></div>" +
      "</div>";
    document.body.appendChild(p);
    $("as-close").addEventListener("click", function () { p.hidden = true; });
    $("as-prov").addEventListener("change", function () { fill(this.value); msg(""); });
    $("as-save").addEventListener("click", function () { collect(); var now = !!curKey(), change = now !== KEY_AT_LOAD; msg(now ? "已保存（" + P().name + "）。" + (change ? "正在刷新页面，批改功能马上可用…" : "") : "已保存。没有填 key，批改和提问功能暂时不能用。" + (change ? "正在刷新页面…" : ""), "good"); dot(); if (change) setTimeout(function () { location.reload(); }, 900); });
    $("as-test").addEventListener("click", testConn);
    $("as-list").addEventListener("click", listModels);
    dot();
  }
  function fill(prov) {
    var p = PROVIDERS[prov];
    $("as-prov").value = prov;
    $("as-key").value = CFG.keys[prov] || "";
    $("as-key").placeholder = p.keyHint;
    $("as-model").value = CFG.models[prov] || p.model;
    $("as-base").value = CFG.bases[prov] || p.base;
    $("as-keylink").innerHTML = "申请 key：<a href=\"" + p.keyUrl + "\" target=\"_blank\" rel=\"noopener\">" + p.keyUrl.replace(/^https:\/\//, "") + "</a>";
    var note = !p.cn ? "⚠ 这项服务不支持中国大陆，国内网络下无法使用。"
      : p.cors === true ? "推荐：国内可直接访问，也允许网页直接调用。"
      : p.cors === false ? "⚠ 据反映，这家不允许网页直接调用（浏览器跨域限制），很可能用不了；可以先点“测试连接”试一下。"
      : "国内可直接访问；是否允许网页直接调用尚未确认，请点“测试连接”试一下。";
    $("as-pnote").textContent = note;
    $("as-pnote").className = "as-small as-pnote" + (p.cn && p.cors === true ? " ok" : !p.cn || p.cors === false ? " warn" : "");
    $("as-list-out").innerHTML = ""; $("as-models").innerHTML = "";
  }
  function collect() {
    var prov = $("as-prov").value, p = PROVIDERS[prov];
    CFG.provider = prov;
    CFG.keys[prov] = $("as-key").value.trim();
    var m = $("as-model").value.trim();
    if (m && m !== p.model) CFG.models[prov] = m; else delete CFG.models[prov];
    var b = $("as-base").value.trim().replace(/\/+$/, "");
    if (b && b !== p.base) CFG.bases[prov] = b; else delete CFG.bases[prov];
    saveCfg(CFG);
  }
  function msg(t, cls) { var m = $("as-msg"); m.textContent = t; m.className = "rs-msg" + (cls ? " " + cls : ""); }
  function dot() { var d = document.querySelector("#open-aiset .ai-dot"); if (d) { d.className = "ai-dot" + (curKey() ? " on" : ""); d.title = curKey() ? "已设置 " + P().name : "还没有设置"; } }
  window.addEventListener("need-ai", function (e) { e.preventDefault(); openPanel(); msg((e.detail && e.detail.why) || "这项功能要用 AI，请先填入 API key。", "bad"); });
  function openPanel() { var dr = $("drawer"); if (dr && !dr.hidden) { var x = $("dr-close"); if (x) x.click(); } var rs = $("restore"); if (rs) rs.hidden = true; fill(CFG.provider); msg(""); $("aiset").hidden = false; }
  function testConn() {
    collect(); dot();
    if (!curKey()) { msg("先填入 API key。", "bad"); return; }
    msg("正在测试…（最多等 20 秒）"); $("as-test").disabled = true;
    request(toTurns("这是一次连接测试。只回复一个 JSON 对象：{\"ok\": true, \"reply\": \"用中文说一句你好\"}"), { json: true, firstByte: 20000 }).then(parseJSON)
      .then(function (o) { msg("连接成功（" + P().name + " · " + curModel() + "）" + (o && o.reply ? "：" + o.reply : "。") + (KEY_AT_LOAD ? "" : " 点“保存”后即可使用批改。"), "good"); })
      .catch(function (e) { msg((e && e.msg) || "测试失败，请检查 key 和网络。", "bad"); })
      .then(function () { $("as-test").disabled = false; });
  }
  function listModels() {
    collect();
    if (!curKey()) { msg("先填入 API key。", "bad"); return; }
    msg("正在读取…（最多等 20 秒）");
    var p = P(), lc = new AbortController(), lto = false, lt = setTimeout(function () { lto = true; lc.abort(); }, 20000);
    var req = p.kind === "gemini"
      ? fetchReal(curBase() + "/models?pageSize=200", { headers: { "x-goog-api-key": curKey() }, signal: lc.signal })
      : p.kind === "anthropic"
        ? fetchReal(curBase() + "/models?limit=100", { headers: { "x-api-key": curKey(), "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, signal: lc.signal })
        : fetchReal(curBase() + "/models", { headers: { Authorization: "Bearer " + curKey() }, signal: lc.signal });
    req.then(function (r) {
      clearTimeout(lt);
      if (!r.ok) return r.text().then(function (t) { throw httpError(r.status, t); });
      return r.json();
    }, function (e) { clearTimeout(lt); throw lto ? fail("timeout", "等了 20 秒，服务器一直没有回应。") : netError(e); }).then(function (j) {
      var skip = /(embed|image|audio|realtime|tts|transcri|speech|moderation|rerank|vision-exp|ocr|video|robotics|live)/i;
      var names = p.kind === "gemini"
        ? (j.models || []).filter(function (m) { return (m.supportedGenerationMethods || []).indexOf("generateContent") >= 0; }).map(function (m) { return String(m.name).replace(/^models\//, ""); })
        : (j.data || j.models || []).map(function (m) { return m.id || m.name || m; });
      names = names.filter(function (id) { return typeof id === "string" && id && !skip.test(id); });
      names.sort().reverse();
      $("as-models").innerHTML = names.map(function (n) { return "<option value=\"" + esc(n) + "\">"; }).join("");
      $("as-list-out").innerHTML = names.length ? "<p class=\"muted as-small\">你的 key 能用的文字模型（点一下填入）：</p><p class=\"as-chips\">" + names.map(function (n) { return "<button type=\"button\" class=\"as-chip\">" + esc(n) + "</button>"; }).join("") + "</p>" : "";
      $("as-list-out").querySelectorAll(".as-chip").forEach(function (b) { b.addEventListener("click", function () { $("as-model").value = b.textContent; msg("已填入，点“保存”生效。"); }); });
      msg(names.length ? "找到 " + names.length + " 个模型。" : "没有找到可用的文字模型。", names.length ? "good" : "bad");
    }).catch(function (e) { msg((e && e.msg) || "读取失败。这家可能不提供模型列表，可以直接在“模型”里填写官方文档上的名称。", "bad"); });
  }
  var css = document.createElement("style");
  css.textContent = ".as-row{display:grid;grid-template-columns:5.5em 1fr;align-items:center;gap:8px;font-size:13.5px}.as-row input,.as-row select{font:13px var(--f-ui,sans-serif);padding:6px 8px;border:1px solid var(--rule,#ccc);border-radius:6px;background:transparent;color:var(--ink,#222);min-width:0}.as-small{font-size:12.5px;margin:-4px 0 0;line-height:1.6}.as-pnote{color:var(--muted,#666)}.as-pnote.ok{color:var(--s,#16a34a)}.as-pnote.warn{color:#b4412c}.as-adv summary{font:500 12.5px var(--f-ui,sans-serif);color:var(--accent,#235);cursor:pointer;margin-bottom:6px}.as-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0}.as-chip{font:12px var(--f-mono,monospace);border:1px solid var(--rule,#ccc);background:transparent;color:var(--ink,#222);border-radius:999px;padding:3px 9px;cursor:pointer}.ai-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#c2410c;margin-left:4px;vertical-align:1px}.ai-dot.on{background:#16a34a}.rs-acts{flex-wrap:wrap}";
  document.head.appendChild(css);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildPanel); else buildPanel();
})();
