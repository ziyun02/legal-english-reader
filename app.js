(function () {
  "use strict";
  var LABEL = { t: "法律术语", l: "拉丁语·格言", s: "法律句式", g: "语法难点", c: "高频搭配", x: "教材勘误" };
  var PTYPE = { "术语": "术语（仅提示）", "理解": "原文理解偏差", "漏译": "漏译或多译", "结构": "长句拆分与重组", "表达": "中文表达" };
  var BOOKS = { word: "单词本", expr: "表达本", gram: "语法本" };
  var STATUS = { ready: ["可学习", "ready"], next: ["下一批制作", "next"], planned: ["待制作", "plan"] };
  var KEY = "ler-" + JSON.parse(document.getElementById("catalog").textContent).course.id + "-"; // 每门课的学习记录各用一个前缀
  var root = document.documentElement;
  function $(id) { return document.getElementById(id); }
  function lsGet(k) { try { return localStorage.getItem(KEY + k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hhmm(ts) { var d = new Date(ts); function p(x) { return (x < 10 ? "0" : "") + x; } return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + p(d.getHours()) + ":" + p(d.getMinutes()); }
  function str(x) { return typeof x === "string" ? x : (x == null ? "" : String(x)); }
  function md(s) {
    var out = [], list = false;
    esc(s).split(/\n/).forEach(function (line) {
      var t = line.trim();
      var inline = function (x) { return x.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>"); };
      var b = t.match(/^[-*•]\s+(.*)$/);
      if (b) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + inline(b[1]) + "</li>"); return; }
      if (list) { out.push("</ul>"); list = false; }
      if (!t) return;
      t = t.replace(/^#{1,6}\s*(.*)$/, "**$1**");
      out.push("<p>" + inline(t) + "</p>");
    });
    if (list) out.push("</ul>");
    return out.join("");
  }
  function norm(s) { return str(s).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().toLowerCase(); }
  function fmt(x) { x = Number(x); return isFinite(x) ? (Math.round(x * 10) / 10).toString() : "—"; }

  /* ---------- catalog ---------- */
  var CAT = JSON.parse($("catalog").textContent);
  var CO = CAT.course, EX = CO.exam, XN = EX.name, LBL = CO.labels;
  if (CO.labels && CO.labels.err) LABEL.x = CO.labels.err; // 勘误标注的名称（course.py 的 labels.err）
  var QP = EX.qa.pts, TP = EX.trans.pts;   // 问答、段落翻译每题满分
  var QRR = (EX.qa_rubric && EX.qa_rubric.length === 3) ? EX.qa_rubric : [3, 1, 1], QRS = QRR[0] + QRR[1] + QRR[2];
  var QR = { points: Math.round(QP * QRR[0] / QRS * 2) / 2, evidence: Math.round(QP * QRR[1] / QRS * 2) / 2 }; QR.language = QP - QR.points - QR.evidence; // 问答评分：要点、课文依据、英文表达（course.py 的 exam.qa_rubric，默认 3:1:1）
  function LN(no) { if (Number(no) === 0) return "临时精读"; var L = lessonByNo(no); return CO.lessonLabel.replace("{no}", L && L.shown != null ? L.shown : no); } // shown：页面上显示的课号（示范课内部是 100，显示为 0）
  function allN() { var n = examLessons().length; return n > 1 ? n + " 课" : "各课"; }
  var LESSONS = CAT.lessons, LMAP = {}, PMAP = {}, LORDER = {};
  LESSONS.forEach(function (L, i) {
    LMAP[L.id] = L; LORDER[L.no] = i;
    L.parts.forEach(function (p, j) { p.lesson = L; p.idx = j + 1; PMAP[p.id] = p; });
  });
  function lessonByNo(no) { if (Number(no) === 0) return SCR_L; for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].no === Number(no)) return LESSONS[i]; return null; }
  function pkey(lesson, n) { return "l" + lesson + "-p" + n; }
  function parseKey(k) { var m = /^l(\d+)-p(\d+)$/.exec(k); return m ? { lesson: +m[1], n: +m[2] } : null; }
  function lsParaKey(k) { return "para-" + k; }
  function partOf(lesson, n) {
    var L = lessonByNo(lesson); if (!L) return null;
    for (var i = 0; i < L.parts.length; i++) { var p = L.parts[i]; if (p.paras && p.paras.indexOf(Number(n)) >= 0) return p; }
    return null;
  }
  function partKeys(p) { return (p.practice || p.paras || []).map(function (n) { return pkey(p.lesson.no, n); }); }
  function partForKey(lesson, key) {
    var info = parseKey(key); if (info) return partOf(info.lesson, info.n);
    var L = lessonByNo(lesson), set = String(key).split("-").slice(0, 2).join("-");
    if (!L) return null;
    for (var i = 0; i < L.parts.length; i++) if ((L.parts[i].sets && L.parts[i].sets[set] != null) || (L.parts[i].blocks || []).indexOf(set) >= 0) return L.parts[i];
    return null;
  }
  function guideTitle() { var h = document.querySelector("#part-body .gd-sec h2"); return h ? h.textContent.trim() : "导读"; }
  function bookOf(no) { var L = lessonByNo(no); return (L && L.book) || CO.textbook; } // 提示词里“正在学习……”：每课可在 course.py 写 book，没写就用全站的 textbook
  function lessonCtx(no) { if (Number(no) === 0) return "学生自选的课外英文材料（不是" + CO.textbook + "课文）"; var L = lessonByNo(no) || LESSONS[0]; return "" + LN(L.no) + "《" + L.en + "》（" + L.ctx + "）"; }

  /* ---------- state ---------- */
  var AI = { sample: null, db: null, dbNs: null, uid: null, downloads: null };
  var STATE = {};   // para key -> {draft, updated, versions:[{text, ts, fb}]}
  var VOCAB = [];   // {id, kind, lesson, n, key, pos, sel, src, q, a, card, ts}
  var PARAS = {};   // para key -> paragraph data for the part on screen
  var CUR = { view: "home", part: null, keys: [] };

  function blank() { return { draft: "", updated: 0, versions: [] }; }
  function S(k) { if (!STATE[k]) STATE[k] = blank(); return STATE[k]; }
  (function loadLocal() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var name = localStorage.key(i); if (!name || name.indexOf(KEY + "para-") !== 0) continue;
        var k = name.slice((KEY + "para-").length);
        if (!parseKey(k)) continue;
        var v = JSON.parse(localStorage.getItem(name) || "null");
        if (v && typeof v === "object") STATE[k] = { draft: str(v.draft), updated: v.updated || 0, versions: Array.isArray(v.versions) ? v.versions : [] };
      }
    } catch (e) {}
    try { VOCAB = JSON.parse(lsGet("vocab") || "[]"); } catch (e) { VOCAB = []; }
    if (!Array.isArray(VOCAB)) VOCAB = [];
  })();
  function hasWork(s) { return s && (s.draft || (s.versions && s.versions.length)); }

  // highlights & notes on the original text: {id, lesson, part, key, start, end, text, color y|g|r, note, ts, upd, ord, label}
  var MARKS = [], MDEL = [];
  try { MARKS = JSON.parse(lsGet("marks") || "[]"); MDEL = JSON.parse(lsGet("marks-del") || "[]"); } catch (e) {}
  if (!Array.isArray(MARKS)) MARKS = [];
  if (!Array.isArray(MDEL)) MDEL = [];
  MARKS = MARKS.filter(function (m) { return m && m.id && m.key; });
  // answer records of exercise sets: set id -> {answers:{q: "B"|"-"}, submitted, wrong:{q: n}, hist:[{ts, right, total}], updated}
  var QUIZ = {};
  try { QUIZ = JSON.parse(lsGet("quiz") || "{}") || {}; } catch (e) { QUIZ = {}; }
  if (typeof QUIZ !== "object" || Array.isArray(QUIZ)) QUIZ = {};

  function guessKind(sel, q) {
    sel = str(sel); q = str(q);
    if (/结构|语法|拆解|句子|最难/.test(q) || /^¶\d+/.test(sel)) return "gram";
    var words = sel.trim().split(/\s+/).filter(Boolean).length;
    if (words <= 2) return "word";
    if (words <= 10) return "expr";
    return "gram";
  }
  function posOf(k, sel) { var p = PARAS[k]; if (!p || !sel) return 100000; var i = norm(p.en).indexOf(norm(sel)); return i < 0 ? 100000 : i; }
  function fixEntry(v) {
    if (!v || typeof v !== "object") return null;
    if (!v.lesson) v.lesson = 7;
    if (!v.key) v.key = pkey(v.lesson, v.n);
    if (!BOOKS[v.kind]) v.kind = guessKind(v.sel, v.q);
    return v;
  }
  VOCAB = VOCAB.map(fixEntry).filter(Boolean);
  function entryPos(v) { if (typeof v.pos === "number") return v.pos; var p = posOf(v.key, v.sel); if (PARAS[v.key]) v.pos = p; return p; }

  /* ---------- account storage ---------- */
  var storeMode = "connecting", lastPushed = 0, lastErr = "";
  function setStore(mode, info) {
    storeMode = mode;
    var el = $("st-store"), bar = $("syncbar"), msg = $("sync-msg"), btn = $("sync-retry");
    el.className = "store" + (mode === "db" ? " ok" : mode === "err" || mode === "retry" ? " warn" : "");
    var text = {
      connecting: "正在连接账号存储…",
      retry: "连接没成功，正在自动重试" + (info ? "（第 " + info + " 次）" : "") + "…",
      err: "暂时连不上账号存储，新内容先暂存在本浏览器",
      local: "内容保存在本浏览器（不会自动同步，请定期“导出完整备份”）",
      db: "已同步到你的账号" + (lastPushed ? " · 已补传 " + lastPushed + " 条暂存内容" : "")
    }[mode] || "";
    el.textContent = text;
    var showBar = mode === "err" || mode === "retry";
    bar.hidden = !showBar;
    if (showBar) {
      msg.textContent = mode === "err"
        ? "暂时连不上账号存储。你新写的试译和收录的内容已经暂存在这个浏览器里，连上后会自动补传，不会丢失。请不要清理浏览器数据。" + (lastErr ? "（" + lastErr + "）" : "")
        : text;
      btn.hidden = mode !== "err";
    }
  }

  function paraRef(k) { return AI.db.doc("study/" + AI.uid + "/para/" + k); }
  var chains = {}, timers = {};
  function persist(k, now) {
    var s = S(k), info = parseKey(k) || {};
    lsSet(lsParaKey(k), JSON.stringify(s));
    if (!AI.db) { saveNote(k, "已保存在本浏览器"); return Promise.resolve(); }
    clearTimeout(timers[k]);
    var go = function () {
      saveNote(k, "保存中…");
      var body = JSON.parse(JSON.stringify({ n: info.n, lesson: info.lesson, draft: s.draft, updated: s.updated, versions: s.versions }));
      chains[k] = (chains[k] || Promise.resolve()).then(function () { return paraRef(k).set(body); })
        .then(function () { saveNote(k, "已保存到账号 · " + hhmm(Date.now())); })
        .catch(function () { saveNote(k, "这次没存进账号，已暂存在本浏览器，下次连上时补传"); });
      return chains[k];
    };
    if (now) return go();
    timers[k] = setTimeout(go, 1200);
    return Promise.resolve();
  }
  function saveNote(k, t) { var el = $("save-" + k); if (el) el.textContent = t; }

  var vchains = {};
  function persistVocab(item, del) {
    lsSet("vocab", JSON.stringify(VOCAB));
    if (!AI.db) return Promise.resolve();
    var ref = AI.db.doc("study/" + AI.uid + "/vocab/" + item.id);
    var body = del ? null : JSON.parse(JSON.stringify(item));
    vchains[item.id] = (vchains[item.id] || Promise.resolve()).then(function () { return del ? ref.delete() : ref.set(body); }).catch(function () {});
    return vchains[item.id];
  }

  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej({ code: "timeout" }); }, ms); })]); }

  // One snapshot of the account data and of anything held only in this browser, written before this version merges anything.
  function backupOnce(base, paraDocs, vocabDocs) {
    var meta = AI.db.doc(base + "/bak4/meta");
    return meta.get().then(function (m) {
      if (m.exists) return;
      var jobs = paraDocs.map(function (d) { return AI.db.doc(base + "/bak4/" + d.id).set(d.data); });
      var localParas = {};
      Object.keys(STATE).forEach(function (k) { if (hasWork(STATE[k])) localParas[k] = STATE[k]; });
      jobs.push(AI.db.doc(base + "/bak4/browser-paras").set(JSON.parse(JSON.stringify({ paras: localParas }))));
      var chunkSet = function (prefix, list) {
        var chunk = [], size = 0, idx = 0;
        var flush = function () { if (!chunk.length) return; jobs.push(AI.db.doc(base + "/bak4/" + prefix + (idx++)).set({ items: JSON.parse(JSON.stringify(chunk)) })); chunk = []; size = 0; };
        list.forEach(function (v) { var len = JSON.stringify(v).length; if (size + len > 200000) flush(); chunk.push(v); size += len; });
        flush();
      };
      chunkSet("vocab", vocabDocs);
      chunkSet("browser-vocab", VOCAB);
      return Promise.all(jobs).then(function () { return meta.set({ ts: Date.now(), paras: paraDocs.length, vocab: vocabDocs.length, browserVocab: VOCAB.length }); });
    });
  }

  function vkey(v) { return String(v.ts) + "|" + str(v.text); }
  function mergePara(local, remote) {
    var seen = {}, versions = [];
    remote.versions.concat(local.versions).forEach(function (v) { if (!v || typeof v !== "object") return; var k = vkey(v); if (seen[k]) return; seen[k] = true; versions.push(v); });
    versions.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    if (versions.length > 30) versions = versions.slice(-30);
    var newer = (local.updated || 0) > (remote.updated || 0) ? local : remote;
    return { draft: newer.draft || "", updated: newer.updated || 0, versions: versions };
  }

  var connecting = false, attempt = 0, retryTimer = null;
  function connect() {
    if (connecting || !AI.dbNs || !AI.uid || AI.db) return;
    connecting = true; clearTimeout(retryTimer); attempt++;
    setStore(attempt > 1 ? "retry" : "connecting", attempt > 1 ? attempt - 1 : 0);
    var base = "study/" + AI.uid, db = AI.dbNs;
    var opt = function (p) { return p.catch(function () { return null; }); };
    withTimeout(Promise.all([db.collection(base + "/para").get(), db.collection(base + "/vocab").get(), opt(db.collection(base + "/marks").get()), opt(db.collection(base + "/quiz").get()), opt(db.collection(base + "/steps").get()), opt(db.collection(base + "/tests").get()), opt(db.collection(base + "/cards").get()), opt(db.collection(base + "/hw").get()), opt(db.collection(base + "/short").get())]), 30000)
      .then(function (res) {
        // Records read from the account are read-only: work on plain copies.
        var copy = function (x) { return x == null ? null : JSON.parse(JSON.stringify(x)); };
        var paraDocs = res[0].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data && parseKey(d.id); });
        var vocabDocs = res[1].docs.map(function (d) { return copy(d.data()); }).filter(Boolean);
        var markDocs = res[2] ? res[2].docs.map(function (d) { return copy(d.data()); }).filter(Boolean) : null;
        var quizDocs = res[3] ? res[3].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data; }) : null;
        var stepDocs = res[4] ? res[4].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data; }) : null;
        var testDocs = res[5] ? res[5].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data; }) : null;
        AI.db = db;
        var cardDocs = res[6] ? res[6].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data; }) : null;
        var hwDocs = res[7] ? res[7].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data; }) : null;
        var shortDocs = res[8] ? res[8].docs.map(function (d) { return { id: d.id, data: copy(d.data()) }; }).filter(function (d) { return d.data; }) : null;
        if (shortDocs) { try { mergeShortDocs(base, shortDocs); } catch (e) { try { console.error("[讲义] short", e); } catch (x) {} } }
        if (hwDocs) { try { mergeHwDocs(base, hwDocs); } catch (e) { try { console.error("[讲义] hw", e); } catch (x) {} } }
        if (cardDocs) { try { mergeCardDocs(base, cardDocs); } catch (e) { try { console.error("[讲义] cards", e); } catch (x) {} } }
        if (testDocs) { try { mergeTestDocs(base, testDocs); } catch (e) { try { console.error("[讲义] tests", e); } catch (x) {} } }
        return backupOnce(base, paraDocs, vocabDocs).catch(function () {}).then(function () { applyRemote(base, paraDocs, vocabDocs, markDocs, quizDocs, stepDocs); });
      })
      .then(function () { connecting = false; attempt = 0; })
      .catch(function (e) {
        connecting = false; AI.db = null;
        lastErr = e && e.code === "timeout" ? "原因：30 秒内没有响应" : "错误代码：" + ((e && (e.code || e.message)) || "未知");
        try { console.error("[讲义] account storage", e); } catch (x) {}
        if (attempt < 6) { setStore("retry", attempt); retryTimer = setTimeout(connect, 5000 + attempt * 2000); }
        else { attempt = 0; setStore("err"); }
      });
  }

  function applyRemote(base, paraDocs, vocabDocs, markDocs, quizDocs, stepDocs) {
    AI.db.doc(base).get().then(function (d) { if (!d.exists) AI.db.doc(base).set({ created: Date.now() }).catch(function () {}); }).catch(function () {});
    var pushed = 0, remote = {};
    paraDocs.forEach(function (d) { var v = d.data; remote[d.id] = { draft: str(v.draft), updated: v.updated || 0, versions: Array.isArray(v.versions) ? v.versions : [] }; });
    var keys = {};
    Object.keys(remote).forEach(function (k) { keys[k] = 1; });
    Object.keys(STATE).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var local = S(k), r = remote[k];
      if (!r) { if (hasWork(local)) { persist(k, true); pushed++; } return; }
      var m = mergePara(local, r);
      STATE[k] = m; lsSet(lsParaKey(k), JSON.stringify(m));
      if (m.versions.length !== r.versions.length || m.draft !== r.draft || m.updated !== r.updated) { persist(k, true); pushed++; }
    });
    var byId = {}, pushes = [];
    vocabDocs.forEach(function (v) { if (v && v.id) byId[v.id] = v; });
    VOCAB.forEach(function (v) {
      if (!v || !v.id) return;
      var r = byId[v.id];
      if (!r || (v.card && !r.card)) { byId[v.id] = v; pushed++; pushes.push(v); }
    });
    VOCAB = Object.keys(byId).map(function (k) { return fixEntry(byId[k]); }).filter(Boolean);
    pushes.forEach(function (v) { persistVocab(v); });
    lsSet("vocab", JSON.stringify(VOCAB));
    if (markDocs) {
      var mById = {};
      markDocs.forEach(function (m) { if (m && m.id && m.key) mById[m.id] = m; });
      MDEL.forEach(function (id) { if (mById[id]) delete mById[id]; AI.db.doc(base + "/marks/" + id).delete().catch(function () {}); });
      MDEL = [];
      MARKS.forEach(function (m) {
        var r = mById[m.id];
        if (!r || (m.upd || 0) > (r.upd || 0)) { mById[m.id] = m; pushed++; AI.db.doc(base + "/marks/" + m.id).set(JSON.parse(JSON.stringify(m))).catch(function () {}); }
      });
      MARKS = Object.keys(mById).map(function (k) { return mById[k]; });
      saveMarksLocal();
    }
    if (quizDocs) {
      var rq = {};
      quizDocs.forEach(function (d) { rq[d.id] = d.data; });
      var ids = {};
      Object.keys(rq).forEach(function (k) { ids[k] = 1; });
      Object.keys(QUIZ).forEach(function (k) { ids[k] = 1; });
      Object.keys(ids).forEach(function (id) {
        var l = QUIZ[id], r = rq[id];
        var m = !r ? l : !l ? r : mergeQuiz(l, r);
        QUIZ[id] = m;
        if (!r || JSON.stringify(m) !== JSON.stringify(r)) { pushed++; AI.db.doc(base + "/quiz/" + id).set(JSON.parse(JSON.stringify(m))).catch(function () {}); }
      });
      lsSet("quiz", JSON.stringify(QUIZ));
    }
    if (stepDocs) {
      var rs = {};
      stepDocs.forEach(function (d) { rs[d.id] = d.data; });
      var sids = {}; Object.keys(rs).concat(Object.keys(STEPS)).forEach(function (id) { sids[id] = 1; });
      Object.keys(sids).forEach(function (id) {
        var l = STEPS[id], r = rs[id], m = !r ? l : !l ? r : mergeSteps(l, r);
        STEPS[id] = m;
        if (!r || m !== r) { pushed++; AI.db.doc(base + "/steps/" + id).set(JSON.parse(JSON.stringify(m))).catch(function () {}); }
      });
      lsSet("steps", JSON.stringify(STEPS));
    }
    lastPushed = pushed;
    setStore("db");
    refreshView();
  }

  /* ---------- router & views ---------- */
  var pendingScroll = null;
  function go(h) { if ((location.hash || "").replace(/^#/, "") === h) route(); else location.hash = h; }
  function route() {
    var h = (location.hash || "").replace(/^#/, "");
    hidePop(); hideSel(); hideHl(); hideQpop(); closePeek(); stopTick();
    if (h !== "t/" + (TCUR && TCUR.id)) TCUR = null;
    if (/^test-l\d+$/.test(h) && LMAP[h.slice(5)]) showTestHome(LMAP[h.slice(5)]);
    else if (h === "mock") showTestHome(null);
    else if (h === "gloss") showGlossAll();
    else if (/^bank-l\d+$/.test(h) && LMAP[h.slice(5)]) showBankBrowse(LMAP[h.slice(5)]);
    else if (/^t\//.test(h)) showTest(h.slice(2));
    else if (h === "scratch" || h === "l0" || h === "l0-1") showScratch();
    else if (PMAP[h] && PMAP[h].status === "ready") showPart(PMAP[h]);
    else if (LMAP[h]) showLesson(LMAP[h]);
    else if (PMAP[h]) showLesson(PMAP[h].lesson);
    else showHome();
  }
  window.addEventListener("hashchange", route);
  function showView(v) { ["home", "lesson", "part", "test"].forEach(function (x) { $("view-" + x).hidden = x !== v; }); CUR.view = v; }
  function crumbs(items) {
    var c = $("crumbs");
    c.innerHTML = "<a class=\"brand\" href=\"#home\">" + CO.title + "</a>";
    items.forEach(function (it) {
      var s = document.createElement("span"); s.className = "sep"; s.textContent = "›"; c.appendChild(s);
      var a = document.createElement(it.href ? "a" : "span");
      if (it.href) a.href = it.href; else a.className = "cur";
      a.textContent = it.text; c.appendChild(a);
    });
  }
  function refreshView() {
    try {
      if (CUR.view === "home") showHome(true);
      else if (CUR.view === "test") { if (!TCUR && /^(test-l\d+|mock)$/.test((location.hash || "").replace(/^#/, ""))) { keepScroll = true; showTestHome(CUR.lesson); } else if (TCUR && !testById(TCUR.id)) {} else renderAllMarks(); }
      else if (CUR.view === "lesson" && CUR.lesson) showLesson(CUR.lesson, true);
      else if (CUR.view === "part") { CUR.keys.forEach(function (k) { try { renderPara(k); } catch (e) {} }); renderAllMarks(); renderSets(); renderStats(); }
    } catch (e) { try { console.error("[讲义] render", e); } catch (x) {} }
    try { renderBooks(); } catch (e) {}
    try { renderMarkList(); } catch (e) {}
  }

  function lessonProgress(L) {
    var total = 0, done = 0, sum = 0, ready = 0;
    L.parts.forEach(function (p) {
      if (p.status !== "ready") return;
      ready++;
      partKeys(p).forEach(function (k) {
        total++;
        var vs = (STATE[k] || blank()).versions, last = vs[vs.length - 1];
        if (last && last.fb) { done++; sum += Number(last.fb.score) || 0; }
      });
    });
    var vocab = VOCAB.filter(function (v) { return Number(v.lesson) === L.no; }).length;
    return { total: total, done: done, avg: done ? sum / done : null, ready: ready, vocab: vocab };
  }

  function showHome(keep) {
    showView("home"); CUR.lesson = null; CUR.part = null;
    crumbs([]);
    var tDone = 0, tTotal = 0, tVocab = VOCAB.length, readyParts = 0, allParts = 0;
    var list = $("lesson-list"); list.innerHTML = "";
    LESSONS.forEach(function (L) {
      var pr = lessonProgress(L);
      tDone += pr.done; tTotal += pr.total; readyParts += pr.ready; allParts += L.parts.length;
      var li = document.createElement("li");
      var pct = pr.total ? Math.round(pr.done / pr.total * 100) : 0;
      li.innerHTML = "<a class=\"lesson-row\" href=\"#" + L.id + "\"><div class=\"l-no\">" + tile(L.icon || "book-open") + "<small>" + esc(CO.lessonLabel.replace(/\s*\{no\}\s*/, " ").trim()) + "</small>" + esc(L.shown != null ? L.shown : L.no) + "</div><div class=\"l-body\">" +
        "<div class=\"l-en\">" + esc(L.en) + "</div><div class=\"l-zh\">" + esc(L.zh) + "</div>" +
        "<div class=\"l-meta\"><span>" + L.parts.length + " 个部分 · 已上线 " + pr.ready + "</span>" +
        (pr.total ? "<span><span class=\"meter\"><i style=\"width:" + pct + "%\"></i></span> 已练 " + pr.done + " / " + pr.total + " 段</span>" : "<span class=\"chip-st plan\">" + esc(L.note || "制作中") + "</span>") +
        (pr.vocab ? "<span>收录 " + pr.vocab + " 条</span>" : "") + "</div></div><span class=\"btn sm l-go\" aria-hidden=\"true\">" + (pr.ready ? "进入学习" : "查看目录") + "</span></a>" + unitLine(L);
      list.appendChild(li);
    });
    var mk = $("home-mock"), ml = testsFor("mock"), mlast = ml.filter(function (t) { return t.finished && !t.abandoned; })[0], bl = examLessons();
    mk.innerHTML = "<div class=\"hm-l\"><p class=\"eyebrow\">Final · Mock Exam</p><h2>" + tile("clipboard-check", "sm") + XN + "模拟测</h2><p>按" + XN + "题型：" + (EX.terms.core + EX.terms.ext) + " 道" + EX.terms.title + " + " + EX.qa.n + " 道" + EX.qa.title + " + " + EX.trans.n + " 题" + EX.trans.title + "，满分 " + (EX.terms.core + EX.terms.ext + EX.qa.n * QP + EX.trans.n * TP) + " 分，默认 " + EX.minutes + " 分钟，考试模式。从 " +
      (bl.length ? bl.map(function (x) { return "" + LN(x.no); }).join("、") : "（暂无）") + " 抽题，大题按课分配，每课都会考到。另有专项练习、成绩分析、纸质试卷和" + allN() + "术语总复习。</p>" +
      (ml.length ? "<p class=\"hm-rec\">已做 " + ml.length + " 套" + (mlast ? " · 最近一次 " + fmt(tScore(mlast).s) + " / " + tScore(mlast).m : "") + "</p>" : "") + "</div>" +
      (bl.length ? "<a class=\"btn\" href=\"#mock\">进入模拟测</a>" : "");
    $("home-stats").innerHTML = "<span>讲义<b>" + LESSONS.length + "</b>份</span><span>已上线<b>" + readyParts + "</b>/ " + allParts + " 个部分</span><span>已练<b>" + tDone + "</b>段</span><span>收录<b>" + tVocab + "</b>条</span>";
    if (!keep) window.scrollTo(0, 0);
  }

  function ic(n) { return "<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#i-" + n + "\"/></svg>"; }
  function tile(n, cls) { return "<span class=\"ic-tile" + (cls ? " " + cls : "") + "\">" + ic(n) + "</span>"; }
  function partIcon(p) { return { practice: "pencil-line", tw: "languages", review: "layers", hw: "notebook-pen" }[p.kind] || (p.case || /^判例/.test(p.title) ? "gavel" : "book-open"); }
  function unitLine(L) {
    if (!L.bank) return "<div class=\"l-unit\"><span class=\"lu-lab\">单元测</span>" + (L.offExam ? "<span class=\"lu-meta\">不在考试范围，暂不出题</span>" : "<span class=\"chip-st plan\">题库制作中</span>") + "</div>";
    var ts = testsFor("unit", L.no), last = ts.filter(function (t) { return t.finished && !t.abandoned; })[0], open = ts.filter(function (t) { return !t.finished; })[0];
    var ns = (L.bankSize || {}).sets || 0, sd = {};
    ts.forEach(function (t) { if (t.set && t.finished && !t.abandoned) sd[t.set] = 1; });
    var nd = Object.keys(sd).length;
    return "<div class=\"l-unit\"><span class=\"lu-lab\">单元测</span><span class=\"lu-meta\">" + (ns ? "套题已做 " + nd + " / " + ns + " · " : "") + (ts.length ? "已做 " + ts.length + " 套" + (last ? " · 最近 " + fmt(tScore(last).s) + " / " + tScore(last).m : "") + (open ? " · 有一套未完成" : "") : (EX.unit.core + EX.unit.ext) + " 术语 + " + EX.unit.qa + " 问答 + " + EX.unit.tr + " 段翻译 · " + (EX.unit.core + EX.unit.ext + EX.unit.qa * QP + EX.unit.tr * TP) + " 分") + "</span>" +
      "<a class=\"btn sm\" href=\"#test-" + L.id + "\">" + (open ? "继续单元测" : "开始单元测") + "</a></div>";
  }
  function showLesson(L, keep) {
    showView("lesson"); CUR.lesson = L; CUR.part = null;
    crumbs([{ text: "" + LN(L.no) }]);
    var pr = lessonProgress(L);
    $("lesson-head").innerHTML = "<div class=\"head-ic\">" + tile(L.icon || "book-open") + "</div><p class=\"eyebrow\">" + CO.title + " · " + LN(L.no) + "</p><h1>" + esc(L.en) + "</h1><p class=\"zh-title\">" + esc(L.zh) + "</p>" +
      (L.note ? "<p class=\"note\">" + esc(L.note) + "</p>" : "");
    var acts = $("lesson-acts"); acts.innerHTML = "";
    var stat = document.createElement("span"); stat.className = "empty";
    stat.textContent = pr.total ? "已练 " + pr.done + " / " + pr.total + " 段" + (pr.avg != null ? " · 平均得分 " + fmt(pr.avg) : "") + " · 收录 " + pr.vocab + " 条" : "这份讲义还没有上线的部分";
    acts.appendChild(stat);
    if (pr.vocab) {
      var vb = document.createElement("button"); vb.type = "button"; vb.className = "btn ghost sm"; vb.textContent = "本讲收录本";
      vb.addEventListener("click", function () { bookFilter = L.no; renderBooks(); openDrawer("word"); });
      acts.appendChild(vb);
    }
    if (L.bank) { var ub = document.createElement("a"); ub.className = "btn sm"; ub.href = "#test-" + L.id; ub.textContent = "单元测"; acts.appendChild(ub); }
    var list = $("part-list"); list.innerHTML = "";
    L.parts.forEach(function (p) {
      var stt = STATUS[p.status] || STATUS.planned;
      var li = document.createElement("li"); li.className = "part-row";
      var ps = "";
      if (p.status === "ready") {
        var keys = partKeys(p), done = 0, sum = 0;
        keys.forEach(function (k) { var vs = (STATE[k] || blank()).versions, last = vs[vs.length - 1]; if (last && last.fb) { done++; sum += Number(last.fb.score) || 0; } });
        ps = "<p class=\"pstats\">" + (p.sets ? quizLine(p) + " · 推荐试译 " : "已练 ") + done + " / " + keys.length + " 段" + (done ? " · 平均得分 " + fmt(sum / done) : "") + "</p>";
      }
      li.innerHTML = "<span class=\"idx\">" + (p.idx < 10 ? "0" : "") + p.idx + "</span><div><h3>" + tile(partIcon(p), "sm") + esc(p.title) + (p.range ? " <span class=\"mono\">" + esc(p.range) + "</span>" : "") +
        " <span class=\"chip-st " + stt[1] + "\">" + stt[0] + "</span></h3><p class=\"sub\">" + (p.subEn ? "<span class=\"en\">" + esc(p.sub) + "</span>" : esc(p.sub)) + "</p>" + ps + "</div>" +
        (p.status === "ready" ? "<a class=\"btn go\" href=\"#" + p.id + "\">进入学习</a>" : "<span></span>");
      list.appendChild(li);
    });
    if (!keep) window.scrollTo(0, 0);
  }

  var FRAG = {};
  function showPart(p) {
    showView("part"); CUR.lesson = p.lesson; CUR.part = p;
    crumbs([{ text: "" + LN(p.lesson.no), href: "#" + p.lesson.id }, { text: p.title }]);
    var L = p.lesson;
    var items = L.parts.map(function (q) {
      var stt = STATUS[q.status] || STATUS.planned, now = q.id === p.id;
      var label = esc(q.title) + "：" + esc(q.sub);
      return "<li" + (now ? " class=\"now\"" : "") + "><span class=\"st\">" + (q.idx < 10 ? "0" : "") + q.idx + "</span><span>" +
        (q.status === "ready" && !now ? "<a href=\"#" + q.id + "\">" + label + "</a>" : label) + "</span><span class=\"st\">" + (now ? "本页" : stt[0]) + "</span></li>";
    }).join("");
    $("part-head").innerHTML = "<div><div class=\"head-ic\">" + tile(partIcon(p)) + "</div><p class=\"eyebrow\">" + CO.title + " · " + LN(L.no) + "</p><h1>" + esc(L.en) + "</h1><p class=\"zh-title\">" + esc(L.zh) + " · " + esc(p.title) + "</p></div>" +
      "<ol class=\"batches\" aria-label=\"本讲各部分\">" + items + "</ol>";
    var body = $("part-body");
    PARAS = {}; CUR.keys = [];
    var practice = !!p.sets, tw = p.kind === "tw";
    $("progress").innerHTML = practice || tw ? "" : PROG_HTML;
    $("progress").classList.toggle("pq", practice || tw);
    $("toggle-exam").hidden = !(practice || tw) || p.kind === "review" || p.kind === "hw";
    body.classList.remove("wrong-only");
    syncExamBtn();
    body.innerHTML = "<p class=\"load-msg\">正在加载……</p>";
    $("part-toc").innerHTML = "";
    var loaded = FRAG[p.id] ? Promise.resolve(FRAG[p.id]) : fetch(p.file).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); });
    loaded.then(function (html) {
      FRAG[p.id] = html;
      if (CUR.part !== p) return;
      body.innerHTML = html;
      initPart(p);
    }).catch(function () {
      body.innerHTML = "<p class=\"load-msg\">这一部分没有加载出来。<button type=\"button\" class=\"btn sm\" id=\"reload-part\">重新加载</button></p>";
      $("reload-part").addEventListener("click", function () { showPart(p); });
    });
    if (!pendingScroll) window.scrollTo(0, 0);
  }

  function initPart(p) {
    var body = $("part-body");
    body.querySelectorAll(".para").forEach(function (el) {
      var k = el.dataset.key, orig = el.querySelector(".orig"), info = parseKey(k) || {}, dir = el.dataset.dir || "e2c", zel = el.querySelector(".zh");
      PARAS[k] = {
        el: el, orig: orig, lesson: info.lesson, n: info.n, dir: dir, kind: dir === "essay" ? "essay" : "para", label: dir === "essay" ? "写作" : "¶" + info.n,
        en: orig.textContent.replace(/\s+/g, " ").trim(),
        zh: zel ? zel.textContent.replace(/\s+/g, " ").trim() : "",
        points: Array.prototype.map.call(orig.querySelectorAll(".m"), function (m) { return m.textContent + "：" + m.dataset.g; }).join("\n")
      };
      CUR.keys.push(k);
    });
    // 课后作业简答题旁边的相关段落：只读，登记后可高亮、批注、定位“原文依据”，但不算进本页的试译段落
    body.querySelectorAll(".ctxp").forEach(function (el) {
      var k = el.dataset.key, orig = el.querySelector(".orig"), info = parseKey(k) || {}, zel = el.querySelector(".zh");
      PARAS[k] = { el: el, orig: orig, lesson: info.lesson, n: info.n, dir: "e2c", kind: "para", label: "¶" + info.n, ctx: true,
        en: orig.textContent.replace(/\s+/g, " ").trim(), zh: zel ? zel.textContent.replace(/\s+/g, " ").trim() : "", points: "" };
    });
    body.querySelectorAll("[data-blk]").forEach(function (el) {
      var k = el.dataset.blk; if (PARAS[k]) return;
      var host = document.getElementById(k) || el, stem = host.matches("[data-hl]") ? host : host.querySelector("[data-hl]") || host;
      var sc = stem.cloneNode(true);
      sc.querySelectorAll(".gap").forEach(function (g) { g.textContent = "______"; });
      sc.querySelectorAll(".blank").forEach(function (g) { g.textContent = "(" + g.dataset.q + ")______"; });
      var en = sc.textContent.replace(/\s+/g, " ").trim(), kind = host.classList.contains("qz") ? "q" : host.classList.contains("cz-x") ? "czx" : host.classList.contains("gd-p") ? "gd" : "cz";
      if (kind === "czx") {
        var para = document.getElementById(host.dataset.para), blank = document.getElementById(host.dataset.alt);
        var pc = para ? para.cloneNode(true) : null;
        if (pc) pc.querySelectorAll(".blank").forEach(function (g) { g.textContent = "(" + g.dataset.q + ")______"; });
        en = (pc ? pc.textContent.replace(/\s+/g, " ").trim() : "") + (blank ? "\n第 " + blank.dataset.q + " 空选项：" + str(blank.dataset.opts).split("|").map(function (o, i) { return "ABCDE"[i] + ") " + o; }).join("  ") : "");
      }
      if (kind === "q") en += "\n" + Array.prototype.map.call(host.querySelectorAll(".opt"), function (b) { var ot = b.querySelector(".ot"); return b.dataset.o + ") " + (ot ? ot.textContent : b.textContent).replace(/\s+/g, " ").trim(); }).join("\n");
      else {
        var bl = Array.prototype.map.call(host.querySelectorAll(".blank"), function (b) { return "(" + b.dataset.q + ") " + str(b.dataset.opts).split("|").map(function (o, i) { return "ABCDE"[i] + ") " + o; }).join("  "); });
        if (bl.length) en += "\n空格选项：\n" + bl.join("\n");
      }
      var zh = kind === "czx" ? host : host.querySelector(kind === "q" ? ".qx" : ".zh");
      PARAS[k] = { el: host, orig: stem, lesson: p.lesson.no, n: null, ord: Number(host.dataset.n) || 0, kind: kind, label: host.dataset.label || "", en: en, zh: zh ? zh.textContent.replace(/\s+/g, " ").trim() : "", points: "" };
    });
    if ($("st-total")) $("st-total").textContent = CUR.keys.length;
    var toc = body.querySelector("template.toc");
    $("part-toc").innerHTML = toc ? toc.innerHTML : "";
    body.querySelectorAll(".try-in").forEach(function (ta) {
      var k = ta.dataset.key;
      ta.addEventListener("input", function () { var s = S(k); s.draft = ta.value; s.updated = Date.now(); persist(k); });
    });
    body.querySelectorAll(".grade").forEach(bindGrade);
    body.querySelectorAll(".ask-para").forEach(function (b) { b.addEventListener("click", function () { openAsk(baseFor(b.dataset.key, "", "原文", 100000, "")); }); });
    body.querySelectorAll("details.tr").forEach(function (d) { d.addEventListener("toggle", syncTr); });
    syncTr();
    if (lsGet("notes-hidden") === "1") setNotes(true);
    var glb = body.querySelector("[data-gloss]"); if (glb) initGloss(glb);
    var hwb = body.querySelector("[data-hw]"); if (hwb) initHw(hwb);
    CUR.keys.forEach(function (k) { try { renderPara(k); } catch (e) { try { console.error("[讲义] render", k, e); } catch (x) {} } });
    try { renderAllMarks(); } catch (e) { try { console.error("[讲义] marks", e); } catch (x) {} }
    try { renderSets(); initDock(body); } catch (e) { try { console.error("[讲义] sets", e); } catch (x) {} }
    try { initTw(body); } catch (e) { try { console.error("[讲义] tw", e); } catch (x) {} }
    renderStats();
    if (pendingScroll) {
      var target = $(pendingScroll), mid = pendingMark; pendingScroll = null; pendingMark = null;
      if (target && !target.offsetParent && target.dataset.alt && $(target.dataset.alt)) target = $(target.dataset.alt);
      if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); if (mid) flashMark(mid); }, 30);
    }
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-scroll]");
    if (a) { e.preventDefault(); var t = $(a.dataset.scroll); if (t) t.scrollIntoView({ block: "start" }); }
  });
  var pendingMark = null;
  function gotoPara(lesson, n, key) {
    var p = key ? partForKey(lesson, key) : partOf(lesson, n), k = key || pkey(lesson, n);
    if (!p || p.status !== "ready") { var L = lessonByNo(lesson); if (L) go(L.id); return; }
    gotoEl(p, k, null);
  }
  function gotoEl(p, id, markId) {
    if (window.matchMedia("(max-width: 700px)").matches) closeDrawer();
    closePeek();
    if (CUR.part === p && $(id)) {
      var t = $(id);
      if (!t.offsetParent && t.dataset.alt && $(t.dataset.alt)) t = $(t.dataset.alt);
      t.scrollIntoView({ block: t.classList.contains("blank") ? "center" : "start" }); if (markId) flashMark(markId); return;
    }
    pendingScroll = id; pendingMark = markId; go(p.id);
  }

  /* ---------- find text inside the original (for highlight) ---------- */
  function findRange(rootEl, needle) {
    var w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT), node, s = "", map = [], prevSpace = true;
    while ((node = w.nextNode())) {
      for (var i = 0; i < node.data.length; i++) {
        var ch = node.data[i];
        if (/\s/.test(ch)) { if (prevSpace) continue; ch = " "; prevSpace = true; } else prevSpace = false;
        ch = ch.replace(/[“”]/, '"').replace(/[‘’]/, "'");
        s += ch.toLowerCase(); map.push([node, i]);
      }
    }
    var nd = norm(needle).replace(/^[.,;:"'(]+|[.,;:"')]+$/g, "");
    if (!nd) return null;
    var k = s.indexOf(nd);
    if (k < 0 && nd.length > 24) { var head = nd.slice(0, 24); k = s.indexOf(head); if (k >= 0) nd = s.slice(k, Math.min(s.length, k + nd.length)); }
    if (k < 0) return null;
    var a = map[k], b = map[Math.min(map.length - 1, k + nd.length - 1)];
    var r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1] + 1); return r;
  }
  function highlightSeg(k, en, segEl) {
    document.querySelectorAll(".seg.on").forEach(function (x) { x.classList.remove("on"); });
    if (segEl) segEl.classList.add("on");
    var p = PARAS[k]; if (!p) return;
    var r = findRange(p.orig, en);
    if (window.CSS && CSS.highlights && window.Highlight) {
      CSS.highlights.delete("seg");
      if (r) CSS.highlights.set("seg", new Highlight(r));
    }
    p.orig.classList.add("flash"); setTimeout(function () { p.orig.classList.remove("flash"); }, 700);
  }

  /* ---------- popover for marks ---------- */
  var pop = $("pop"), cur = null;
  function hidePop() { pop.hidden = true; if (cur) cur.classList.remove("on"); cur = null; }
  function showPop(m, hl) {
    if (cur === m) { hidePop(); return; }
    hidePop(); cur = m; m.classList.add("on");
    pop.innerHTML = "";
    var b = document.createElement("b"); b.textContent = LABEL[m.dataset.k] || "";
    var w = document.createElement("span"); w.className = "w"; w.textContent = m.textContent;
    var g = document.createElement("span"); g.textContent = m.dataset.g;
    pop.appendChild(b); pop.appendChild(w); pop.appendChild(g);
    if (AI.sample) {
      var a = document.createElement("button"); a.type = "button"; a.className = "linkbtn"; a.style.cssText = "display:flex;margin-top:6px;color:inherit";
      a.textContent = "继续问 AI";
      a.addEventListener("click", function () { var para = m.closest(".para"), k = para.dataset.key; hidePop(); openAsk(baseFor(k, m.textContent, "原文", posOf(k, m.textContent), "")); });
      pop.appendChild(a);
    }
    if (hl) {
      var h2 = document.createElement("button"); h2.type = "button"; h2.className = "linkbtn"; h2.style.cssText = "display:flex;margin-top:6px;color:inherit";
      h2.textContent = "编辑我的高亮 / 批注";
      h2.addEventListener("click", function () { var id = hl.dataset.id; hidePop(); openHlMenu(id); });
      pop.appendChild(h2);
    }
    pop.hidden = false;
    var r = m.getClientRects()[0] || m.getBoundingClientRect();
    var ph = pop.offsetHeight, pw = pop.offsetWidth;
    var top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8) top = r.top - ph - 8;
    pop.style.top = Math.max(8, top) + "px";
    pop.style.left = Math.min(Math.max(12, r.left), window.innerWidth - pw - 12) + "px";
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("#hlmenu")) return;
    var selecting = !!String(window.getSelection() || "").trim();
    var m = e.target.closest(".m"), hl = e.target.closest("mark.hl");
    if (m && (m.closest(".exam, .pexam") || m.closest("#peek"))) m = null;
    if (m && !selecting) { hideHl(); showPop(m, hl); return; }
    if (hl && !selecting) { hidePop(); openHlMenu(hl.dataset.id); return; }
    if (!e.target.closest("#pop")) hidePop();
    hideHl();
    if (!e.target.closest("#qpop, .blank")) hideQpop();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { hidePop(); hideHl(); hideQpop(); closePeek(); if (!$("drawer").hidden) closeDrawer(); }
    var m = e.target.closest && e.target.closest(".m");
    if (m && !m.closest(".exam, .pexam") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); showPop(m); }
  });
  window.addEventListener("scroll", hidePop, { passive: true });
  window.addEventListener("resize", hidePop);

  /* ---------- legend filters & toggles ---------- */
  document.querySelectorAll(".chip").forEach(function (c) {
    var k = c.dataset.cat;
    if (lsGet("off-" + k) === "1") { c.setAttribute("aria-pressed", "false"); root.classList.add("off-" + k); }
    c.addEventListener("click", function () {
      var on = c.getAttribute("aria-pressed") === "true";
      c.setAttribute("aria-pressed", on ? "false" : "true");
      root.classList.toggle("off-" + k, on);
      lsSet("off-" + k, on ? "1" : "0");
      hidePop();
    });
  });
  var trBtn = $("toggle-tr");
  function trs() { return $("part-body").querySelectorAll("details.tr"); }
  function syncTr() { var l = trs(); var all = l.length && Array.prototype.every.call(l, function (d) { return d.open; }); trBtn.textContent = all ? "收起全部译文" : "展开全部译文"; }
  trBtn.addEventListener("click", function () { var l = trs(); var all = Array.prototype.every.call(l, function (d) { return d.open; }); l.forEach(function (d) { d.open = !all; }); syncTr(); });
  var nBtn = $("toggle-notes");
  function setNotes(hidden) { $("part-body").querySelectorAll(".notes").forEach(function (n) { n.hidden = hidden; }); nBtn.textContent = hidden ? "显示讲解" : "隐藏讲解"; lsSet("notes-hidden", hidden ? "1" : "0"); }
  nBtn.addEventListener("click", function () { setNotes(nBtn.textContent === "隐藏讲解"); });
  window.addEventListener("beforeprint", function () { trs().forEach(function (d) { d.open = true; }); document.querySelectorAll("details.fbd").forEach(function (d) { d.open = true; }); document.querySelectorAll(".notes").forEach(function (n) { n.hidden = false; }); });

  /* ---------- drafts & feedback rendering ---------- */
  var openFb = {};
  function renderPara(k) {
    var s = S(k), ta = $("try-" + k);
    if (!ta) return;
    if (document.activeElement !== ta) ta.value = s.draft || "";
    if (s.draft || s.versions.length) $("tryd-" + k).open = true;
    var last = s.versions[s.versions.length - 1];
    var badge = $("badge-" + k);
    if (last && last.fb) { badge.hidden = false; badge.textContent = fmt(last.fb.score); badge.title = "最近一次批改得分"; } else badge.hidden = true;
    var el = PARAS[k] && PARAS[k].el, graded = !!(last && last.fb);
    if (el && el.querySelector(".steps")) renderSteps(k);
    if (el) {
      el.classList.toggle("graded", graded);
      el.classList.toggle("pexam", EXAM && !graded && !!el.closest(".tw-sec") && el.dataset.dir !== "essay");
      if (el.dataset.dir === "essay") {
        $("wc-" + k).textContent = wordCount(ta.value) + " 词";
        var smp = $("sample-" + k), lock = $("lock-" + k), has = s.versions.length > 0;
        if (smp) smp.hidden = !has; if (lock) lock.hidden = has;
      }
    }
    var box = $("fb-" + k);
    if (!(last && last.fb)) { box.innerHTML = ""; return; }
    box.innerHTML = "<details class=\"fbd\"" + (openFb[k] ? " open" : "") + "><summary>" + (PARAS[k] && PARAS[k].dir === "essay" ? "作文批改" : "批改与讲解") + " <span class=\"sc\">" + fmt(last.fb.score) + " 分</span><span class=\"meta\">第 " + s.versions.length + " 版 · " + hhmm(last.ts) + "</span></summary>" +
      (last.fb.segments ? fbV3(last, PARAS[k] && PARAS[k].dir) : fbOld(last)) + histHTML(s.versions) + "</details>";
    var d = box.querySelector("details.fbd");
    d.addEventListener("toggle", function () { openFb[k] = d.open; });
    box.querySelectorAll(".seg").forEach(function (el) {
      el.addEventListener("click", function () { if (String(window.getSelection() || "").trim() || !el.dataset.en) return; highlightSeg(k, el.dataset.en, el); });
    });
  }
  function bar(label, v) { var p = Math.max(0, Math.min(10, Number(v) || 0)) * 10; return "<span>" + label + "</span><i><b style=\"width:" + p + "%\"></b></i><span>" + fmt(v) + "</span>"; }
  function topHTML(fb, dims) {
    return "<div class=\"fb-top\"><div class=\"score\">" + fmt(fb.score) + "<small>/10</small></div><div class=\"dims\">" + dims.map(function (d) { return bar(d[0], fb[d[1]]); }).join("") + "</div></div>" +
      (fb.summary ? "<p class=\"fb-sum\">" + esc(fb.summary) + "</p>" : "");
  }
  function tailHTML(fb, dir) {
    var h = "", essay = dir === "essay";
    if (fb.revised) h += "<div><h5>" + (essay ? "在你的作文基础上修改" : "在你的译文基础上修改") + "</h5><p class=\"revised" + (dir === "c2e" || essay ? " en-ref" : "") + "\">" + esc(fb.revised) + "</p></div>";
    if (fb.tip) h += "<p class=\"tip\">学习提示：" + esc(fb.tip) + "</p>";
    return h + "<div class=\"fb-meta\">修改" + (essay ? "作文" : "译文") + "后可以再次提交，每一版都会保留。</div>";
  }
  function fbV3(ver, dir) {
    var essay = dir === "essay", c2e = dir === "c2e";
    var dims = essay ? [["内容", "understanding"], ["结构", "structure"], ["语言", "style"]] : c2e ? [["准确", "understanding"], ["规范", "style"], ["语法", "structure"]] : [["理解", "understanding"], ["结构", "structure"], ["表达", "style"]];
    var fb = ver.fb, h = "<div class=\"fb-card" + (c2e ? " c2e" : "") + (essay ? " essay-fb" : "") + "\">" + topHTML(fb, dims);
    h += "<div><h5>" + (essay ? "逐句讲解" : c2e ? "逐句对照（点某一格，中文原文对应处会高亮）" : "逐段对照（点某一格，原文对应处会高亮）") + "</h5><div class=\"segs\">" + (fb.segments || []).map(function (g) {
      var verdict = g.ok ? "<span class=\"seg-v\">✓ " + (essay ? "写得好" : "译得好") + "</span>" : "<span class=\"seg-v\">✎ 可以改进" + (g.type ? " · " + esc(PTYPE[g.type] || g.type) : "") + "</span>";
      return "<div class=\"seg " + (g.ok ? "ok" : "bad") + "\" data-en=\"" + (essay ? "" : esc(g.en)) + "\"" + (essay ? "" : " title=\"点击在原文中高亮\"") + ">" +
        "<div class=\"seg-en" + (c2e ? " zh-l" : "") + "\">" + esc(g.en) + "</div>" +
        "<div class=\"seg-row\">" + (essay ? "" : "<div class=\"seg-you\"><span class=\"seg-lab\">你的译法</span>" + (g.yours ? esc(g.yours) : "<span class=\"none\">（这一部分没有译出）</span>") + "</div>") +
        "<div class=\"seg-note\">" + verdict + (g.better ? "<div class=\"seg-better\">" + esc(g.better) + "</div>" : "") + (g.note ? "<div>" + esc(g.note) + "</div>" : "") + "</div></div></div>";
    }).join("") + "</div></div>";
    if (fb.assembly && fb.assembly.length) {
      h += "<div class=\"asm\"><h5>" + (c2e ? "重组思路：中文意群怎样排成英文句子" : "拼句思路：长句的拆分与重组") + "</h5>" + fb.assembly.map(function (a) {
        var chunks = a.chunks || [];
        return "<div class=\"asm-item\"><div class=\"" + (c2e ? "zh-l" : "en") + "\">" + esc(a.sentence) + "</div>" +
          (chunks.length ? "<div><span class=\"seg-lab\">① 拆成意群</span><ol>" + chunks.map(function (c) { return c2e ? "<li>" + esc(c.zh) + " → <span class=\"en\">" + esc(c.en) + "</span></li>" : "<li><span class=\"en\">" + esc(c.en) + "</span> → " + esc(c.zh) + "</li>"; }).join("") + "</ol></div>" : "") +
          "<dl>" + (a.order ? "<dt>" + (c2e ? "② 搭主干" : "② 排语序") + "</dt><dd>" + esc(a.order) + "</dd>" : "") + (a.glue ? "<dt>③ 补与调</dt><dd>" + esc(a.glue) + "</dd>" : "") +
          (a.result ? "<dt>④ 拼成</dt><dd class=\"res\">" + esc(a.result) + "</dd>" : "") + (a.compare ? "<dt>对比你的</dt><dd>" + esc(a.compare) + "</dd>" : "") + "</dl></div>";
      }).join("") + "</div>";
    }
    return h + tailHTML(fb, dir) + "</div>";
  }
  function fbOld(ver) {
    var fb = ver.fb, h = "<div class=\"fb-card\">" + topHTML(fb, [["准确", "accuracy"], ["术语", "terms"], ["表达", "style"]]);
    if (fb.good && fb.good.length) h += "<div><h5>做得好的地方</h5><ul>" + fb.good.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul></div>";
    if (fb.improve && fb.improve.length) {
      h += "<div class=\"imp\"><h5>可以更好的地方</h5>" + fb.improve.map(function (i) {
        return "<div class=\"imp-item\"><div class=\"imp-pair\">" + (i.type ? "<span class=\"ptype\">" + esc(PTYPE[i.type] || i.type) + "</span>" : "") +
          (i.yours ? "<s>" + esc(i.yours) + "</s> → " : "") + "<ins>" + esc(i.better || "") + "</ins></div><div class=\"imp-why\">" + esc(i.why || "") + "</div></div>";
      }).join("") + "</div>";
    }
    return h + tailHTML(fb) + "<div class=\"fb-meta\">这是旧版批改格式。重新提交后会按逐段对照的新格式讲解。</div></div>";
  }
  function histHTML(vs) {
    if (vs.length < 2) return "";
    var items = vs.slice(0, -1).map(function (v, i) { return "<li><span>第 " + (i + 1) + " 版 · " + hhmm(v.ts) + (v.fb ? " · " + fmt(v.fb.score) + " 分" : "") + "</span><br>" + esc(v.text) + "</li>"; }).reverse().join("");
    return "<details class=\"hist\"><summary>历史版本（" + (vs.length - 1) + "）</summary><ol reversed>" + items + "</ol></details>";
  }
  function problems(fb) {
    var out = [];
    (fb.improve || []).forEach(function (i) { if (i.type) out.push(i.type); });
    (fb.segments || []).forEach(function (g) { if (!g.ok && g.type) out.push(g.type); });
    return out.filter(function (t) { return t !== "术语"; });
  }
  function renderStats() {
    if (CUR.part && CUR.part.sets) return renderPracticeStats();
    if (CUR.part && CUR.part.kind === "tw") return renderTwStats();
    var done = 0, sum = 0, cnt = {};
    CUR.keys.forEach(function (k) {
      var vs = S(k).versions, last = vs[vs.length - 1];
      if (!last || !last.fb) return;
      done++; sum += Number(last.fb.score) || 0;
      problems(last.fb).forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; });
    });
    $("st-done").textContent = done;
    $("st-avg").textContent = done ? fmt(sum / done) : "—";
    var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 2);
    $("st-prob").textContent = top.length ? top.map(function (k) { return (PTYPE[k] || k) + "（" + cnt[k] + "处）"; }).join("、") : (done ? "暂无明显问题" : "还没有批改记录");
  }

  /* ---------- error copy ---------- */
  function errCopy(e) {
    var c = e && e.code;
    if (c === "not_granted" || c === "sampling_disabled" || c === "not_declared" || c === "capability_disabled" || c === "capability_removed") return "没有获得使用 AI 的授权。可以在本页的权限菜单里重新允许。";
    if (c === "rate_limited") return "请求太频繁或已达到用量上限，请稍后再试。";
    if (c === "session_expired") return "登录已过期，请刷新本页。";
    if (c === "invalid_json") return "这次结果格式有误，请再试一次。";
    if (c === "refused") return "AI 没有回答这个请求，换个问法试试。";
    if (c === "prompt_too_large") return "内容太长了，请缩短后再试。";
    return (e && e.msg) || "连接中断了，请再试一次。";
  }
  function hardOff(e) { var c = e && e.code; return c === "not_granted" || c === "sampling_disabled" || c === "not_declared" || c === "capability_disabled" || c === "capability_removed"; }

  /* ---------- grading ---------- */
  function wordCount(t) { var m = str(t).match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g); return m ? m.length : 0; }
  function topicKey() { return "essay-topic-l" + (CUR.part ? CUR.part.lesson.no : 0); }
  function essaySecs() { return ((CUR.part && CUR.part.minutes) || 40) * 60; }
  var ESSAY_TOPIC = lsGet("essay-topic") || "main";
  function topicTitle() { var sel = $("w-topic"); if (!sel) return ""; var o = sel.querySelector('option[value="' + ESSAY_TOPIC + '"]') || sel.options[0]; return o ? o.textContent : ""; }
  function gradePromptC2E(p, text) {
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "导师。学生是" + CO.student + "，正在学习" + bookOf(p.lesson) + " " + lessonCtx(p.lesson) + " 的汉译英练习，目的是学习。请批改学生把下面这段中文译成英文的译文。",
      "",
      "【中文原文 ¶" + p.n + "】", p.en, "",
      "【英文参考译文（仅供你参照，学生译法不同但正确的同样肯定）】", p.zh, "",
      "【讲义标注的要点（含中文原文的问题说明）】", p.points, "",
      "【本段关键词的参考译法（学生已先做过关键词练习）】", Array.prototype.map.call(p.el.querySelectorAll(".kw"), function (b) { return b.querySelector(".kw-zh").textContent + " = " + str(b.dataset.ans).split("|")[0]; }).join("；") || "（无）", "",
      "【学生的英译】", text, "",
      "批改要求：",
      "1. 以讲解和鼓励为主，语气友好。summary 先真诚肯定，再点出最值得改进的一两处；顺带说明上面这些关键词在译文中是否用对、用上了。",
      "2. 三个评分维度：understanding 准确（原文意思是否准确传达、有无漏译多译）；style 规范（用词是否符合" + CO.subject + "习惯，术语是否准确规范，术语问题算在这一项）；structure 语法（语法、时态、主谓一致、冠词、句子结构是否正确）。score 是综合分，意思基本准确、没有严重语法错误时应在 7 分以上。",
      "3. 中文原文本身有表述不清或错字的地方，学生按合理理解来译的，不扣分。",
      "4. segments：按中文原文顺序切成意群（一个短句或分句），覆盖整段、不遗漏不重叠。en 字段必须逐字摘自中文原文（虽然字段名叫 en，这里放中文）。yours 填学生对应的英文，没译出就填空字符串。ok 表示这一意群基本译对。ok 为 false 时，better 给出建议英文译法，type 只能取：准确、漏译、规范、语法、术语 之一；ok 为 true 时 better 可留空，type 为空字符串。note 是讲解，说明好在哪或问题原因，联系" + CO.subject + "的表达习惯。每条 note 不超过 80 字。",
      "5. assembly：只针对中英结构差别大的句子（中文流水句、无主句、长定语等），最多 2 句，短句段落给空数组。每句写：sentence 中文原句；chunks 拆成的中文意群（zh）和各自的英文译法（en）；order 英文主干怎么搭：选谁作主语、用哪个谓语、哪些意群转成从句、非谓语或介词短语，以及为什么；glue 需要补充的连接词、关系词，或做的词性转换（如动词转名词）；result 拼成的完整英文句子；compare 对比学生是怎么组织的，好在哪、差在哪。",
      "6. revised 是在学生英译基础上的修改稿，尽量保留学生自己的措辞，只改有问题的地方。",
      "",
      "只回复一个 JSON 对象，不要其他文字。格式：",
      "{\"score\": 0-10, \"understanding\": 0-10, \"structure\": 0-10, \"style\": 0-10, \"summary\": \"...\", \"segments\": [{\"en\": \"中文意群\", \"yours\": \"学生英译\", \"ok\": true, \"better\": \"\", \"type\": \"\", \"note\": \"...\"}], \"assembly\": [{\"sentence\": \"中文原句\", \"chunks\": [{\"zh\": \"中文意群\", \"en\": \"英文\"}], \"order\": \"...\", \"glue\": \"...\", \"result\": \"...\", \"compare\": \"...\"}], \"revised\": \"...\", \"tip\": \"一条与本段相关的汉译英技巧\"}"
    ].join("\n");
  }
  function gradePromptEssay(p, text) {
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "写作导师。学生是" + CO.student + "，正在学习" + bookOf(p.lesson) + " " + lessonCtx(p.lesson) + "，这是课后写作练习，目的是学习和备考。请批改学生的英文作文。",
      "",
      "【写作题目】" + topicTitle(), p.en, "建议篇幅 " + ((CUR.part && CUR.part.words) || "300–400 词") + "。学生本次作文约 " + wordCount(text) + " 词。", "",
      "【学生的作文】", text, "",
      "批改要求：",
      "1. 以讲解和鼓励为主，语气友好，像导师面批。summary 先真诚肯定，再点出最值得改进的两三处（可包括篇幅是否合适）。",
      "2. 三个评分维度：understanding 内容（是否切题、观点是否清楚、论据是否充分、是否用到本课的概念、论据或实例）；structure 结构（开头、主体、结尾是否完整，段落之间的逻辑和衔接）；style 语言（语法、用词、" + CO.subject + "表达是否准确地道）。score 是综合分，切题、结构完整、语言基本通顺时应在 7 分以上。",
      "3. segments：挑出作文中值得讲的句子，按出现顺序排列，最多 12 条，既要有写得好的句子，也要有需要修改的句子。en 字段必须逐字摘自学生作文的一个句子。ok 为 true 表示写得好，note 说明好在哪；ok 为 false 时，better 给出修改后的句子，type 只能取：语法、用词、逻辑、衔接、升级 之一（“升级”指句子没错，但可以换成本课学过的更地道的" + CO.subject + "表达），note 说明原因。yours 填空字符串。每条 note 不超过 80 字。",
      "4. assembly 给空数组。",
      "5. revised 是在学生作文基础上的修改稿，保留学生的结构和观点，只修改语言和必要的衔接。",
      "6. tip 给一条针对这篇作文最有用的写作建议。",
      "",
      "只回复一个 JSON 对象，不要其他文字。格式：",
      "{\"score\": 0-10, \"understanding\": 0-10, \"structure\": 0-10, \"style\": 0-10, \"summary\": \"...\", \"segments\": [{\"en\": \"学生原句\", \"yours\": \"\", \"ok\": true, \"better\": \"\", \"type\": \"\", \"note\": \"...\"}], \"assembly\": [], \"revised\": \"...\", \"tip\": \"...\"}"
    ].join("\n");
  }
  function gradePrompt(k, text) {
    var p = PARAS[k];
    if (p.dir === "c2e") return gradePromptC2E(p, text);
    if (p.dir === "essay") return gradePromptEssay(p, text);
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "导师。学生是" + CO.student + "，正在第一遍精读" + bookOf(p.lesson) + " " + lessonCtx(p.lesson) + "，目的是学习，不是应考。学生翻译时会对照讲义里给出的术语译法。请批改学生对下面这段英文的中文试译。",
      "",
      "【原文 ¶" + p.n + "】", p.en, "",
      "【参考译文（仅供你参照）】", p.zh, "",
      "【讲义标注的重点词汇和句式（学生翻译时可对照）】", p.points, "",
      "【学生的试译】", text, "",
      "批改要求：",
      "1. 以讲解和鼓励为主，语气友好，像导师面对面讲解。summary 先真诚肯定，再点出最值得改进的一两处。",
      "2. 三个评分维度：understanding 理解（原文意思是否读懂、有无漏译多译）；structure 结构（长句的拆分、语序调整与重组是否得当）；style 表达（中文是否通顺、是否符合法律文本风格）。术语不评分：术语与讲义标注不一致或有更规范的说法时，只在对应意群的 note 里提醒，type 填“术语”，不扣分。score 是综合分，意思基本译对、没有严重误解时应在 7 分以上。",
      "3. segments：按原文顺序把整段切成意群（一个短语或分句，通常 5 到 20 个英文词），覆盖整段、不遗漏不重叠。en 必须逐字摘自原文。yours 填学生对应的译文片段，没译出就填空字符串。ok 表示这一意群基本译对。ok 为 false 时，better 给出建议译法，type 只能取：理解、漏译、结构、表达、术语 之一；ok 为 true 时 better 可留空，type 为空字符串。note 是讲解：译对的说明好在哪，有问题的说明原因并联系本段的" + CO.subject + "知识点。每条 note 不超过 80 字。",
      "4. assembly：只针对本段中需要调整语序的长句（英文较长、或中英语序差别大的句子），最多 2 句，短句段落给空数组。每句写：sentence 英文原句；chunks 拆成的意群及各自中文大意；order 中文里按什么顺序排、用的是顺译、逆译、分译还是合译，以及为什么；glue 需要补充的连接词、主语，或做的词性转换；result 拼成的完整中文句子；compare 对比学生是怎么拼的，好在哪、差在哪。",
      "5. 学生译法与参考译文不同但正确或更好的，应当肯定，不要要求向参考译文靠拢。若学生只译了一部分，未译意群 yours 留空，并在 summary 里友好提醒。",
      "6. revised 是在学生译文基础上的修改稿，尽量保留学生自己的措辞，只改有问题的地方。",
      "",
      "只回复一个 JSON 对象，不要其他文字。格式：",
      "{\"score\": 0-10, \"understanding\": 0-10, \"structure\": 0-10, \"style\": 0-10, \"summary\": \"...\", \"segments\": [{\"en\": \"原文意群\", \"yours\": \"学生译法\", \"ok\": true, \"better\": \"\", \"type\": \"\", \"note\": \"...\"}], \"assembly\": [{\"sentence\": \"...\", \"chunks\": [{\"en\": \"...\", \"zh\": \"...\"}], \"order\": \"...\", \"glue\": \"...\", \"result\": \"...\", \"compare\": \"...\"}], \"revised\": \"...\", \"tip\": \"一条与本段相关的学习提示\"}"
    ].join("\n");
  }
  function normFb(o) {
    o = o && typeof o === "object" ? o : {};
    var num = function (x) { x = Number(x); return isFinite(x) ? Math.max(0, Math.min(10, x)) : null; };
    var arr = function (x) { return Array.isArray(x) ? x.filter(function (i) { return i && typeof i === "object"; }) : []; };
    return {
      score: num(o.score), understanding: num(o.understanding), structure: num(o.structure), style: num(o.style),
      summary: str(o.summary), tip: str(o.tip), revised: str(o.revised),
      segments: arr(o.segments).slice(0, 40).map(function (g) { return { en: str(g.en), yours: str(g.yours), ok: g.ok === true || g.ok === "true", better: str(g.better), type: str(g.type), note: str(g.note) }; }).filter(function (g) { return g.en; }),
      assembly: arr(o.assembly).slice(0, 3).map(function (a) {
        return { sentence: str(a.sentence), chunks: arr(a.chunks).map(function (c) { return { en: str(c.en), zh: str(c.zh) }; }), order: str(a.order), glue: str(a.glue), result: str(a.result), compare: str(a.compare) };
      })
    };
  }
  var gradeCtl = {};
  function bindGrade(btn) {
    var k = btn.dataset.key, stop = $("stop-" + k), box = $("fb-" + k);
    stop.addEventListener("click", function () { if (gradeCtl[k]) gradeCtl[k].abort(); });
    btn.addEventListener("click", function () {
      if (!AI.sample) return;
      var text = $("try-" + k).value.trim();
      var isEssay = PARAS[k] && PARAS[k].dir === "essay";
      if (text.length < 4) { box.innerHTML = "<p class=\"errmsg\">先写下你的" + (isEssay ? "作文" : "译文") + "，再提交批改。</p>"; return; }
      if (isEssay && wordCount(text) < 30) { box.innerHTML = "<p class=\"errmsg\">作文太短了，写到 30 词以上再提交吧。</p>"; return; }
      var ctl = new AbortController(); gradeCtl[k] = ctl;
      btn.disabled = true; stop.hidden = false;
      var prev = box.innerHTML;
      box.innerHTML = "<p class=\"busy\">" + (isEssay ? "AI 正在批改作文，通常需要一到两分钟…" : "AI 正在逐段批改，通常需要半分钟到一分钟…") + "</p>";
      AI.sample.json(gradePrompt(k, text), { signal: ctl.signal })
        .then(function (res) {
          var fb = normFb(res);
          if (fb.score == null || !fb.segments.length) throw { code: "invalid_json" };
          var s = S(k);
          var ver = { text: text, ts: Date.now(), fb: fb };
          if (isEssay) ver.topic = topicTitle();
          s.versions.push(ver);
          if (s.versions.length > 30) s.versions = s.versions.slice(-30);
          s.draft = text; s.updated = Date.now();
          openFb[k] = true;
          persist(k, true); renderPara(k); renderStats();
        })
        .catch(function (e) {
          if (e && e.code === "cancelled") { box.innerHTML = prev; renderPara(k); return; }
          box.innerHTML = prev + "<p class=\"errmsg\">" + esc(errCopy(e)) + "</p>";
          if (hardOff(e)) aiOff();
        })
        .then(function () { btn.disabled = false; stop.hidden = true; gradeCtl[k] = null; });
    });
  }

  /* ---------- ask drawer ---------- */
  var drawer = $("drawer"), thread = $("thread"), askbox = $("askbox"), sendBtn = $("asksend"), stopBtn = $("askstop");
  var T = { base: null, focus: null, quote: null, turns: [] }, askCtl = null, curTab = "ask", bookFilter = "all";

  function baseFor(k, sel, src, pos, ctx) {
    var p = PARAS[k] || {}, info = parseKey(k) || {};
    return { key: k, lesson: p.lesson || info.lesson, n: info.n != null ? info.n : null, ord: p.ord, label: p.label || ("¶" + info.n), kind: p.kind || "para", sel: str(sel).trim(), src: src || "原文", pos: typeof pos === "number" ? pos : 100000, ctx: ctx || "", en: p.en || "", zh: p.zh || "" };
  }
  function setTab(t) {
    curTab = t;
    ["ask", "word", "expr", "gram", "marks"].forEach(function (k) { $("tab-" + k).hidden = k !== t; $("tabbtn-" + k).setAttribute("aria-selected", k === t ? "true" : "false"); });
    $("askform").hidden = t !== "ask" || !T.base;
    $("bookfilter").hidden = t === "ask";
  }
  document.querySelectorAll(".tabs button").forEach(function (b) { b.addEventListener("click", function () { setTab(b.dataset.tab); }); });
  function openDrawer(tab) { drawer.hidden = false; root.classList.add("dr-open"); hideSel(); hideQpop(); setTab(tab); }
  function closeDrawer() { drawer.hidden = true; root.classList.remove("dr-open"); if (askCtl) askCtl.abort(); }
  $("dr-close").addEventListener("click", closeDrawer);
  function openBooks() {
    if (CUR.lesson && bookFilter === "all" && VOCAB.some(function (v) { return Number(v.lesson) === CUR.lesson.no; })) bookFilter = CUR.lesson.no;
    renderBooks(); openDrawer(curTab === "ask" ? "word" : curTab);
  }
  $("open-vocab").addEventListener("click", openBooks);
  $("open-vocab-top").addEventListener("click", openBooks);

  var QUICK_SEL = [
    ["这是什么意思？", "「{s}」在这里是什么意思？请先给出音标（英式和美式 IPA）和词性（如果是词组，给关键词的音标），再说明它在本句语境中的含义、在" + CO.subject + "中的常见用法或搭配；如有容易混淆的词，顺带辨析一下。", "quick", "word"],
    ["拆解句子结构", "请拆解「{s}」所在句子的结构：主干是什么，各个从句、插入语和修饰成分分别修饰谁，难点在哪里，最后给出这句话的中文意思。", "default", "gram"],
    ["翻译这部分", "请把「{s}」译成中文，并简要说明译法要点，特别是法律术语、句式和语序的处理。", "quick", null]
  ];
  var QUICK_NOTE = [
    ["解释这段讲解", "我没完全看懂讲义里的这段内容：「{s}」。请用更浅显的话解释一下，并结合本段原文举例说明。", "default", null],
    ["再举几个例子", "围绕「{s}」里讲的知识点，再给我 2 到 3 个" + CO.subject + "例句（附中文），并说明每句是怎么体现这个知识点的。", "default", null]
  ];
  var QUICK_Q = [
    ["提示一下思路", "请给我这道题的解题思路提示：题干在问什么、应该回到原文哪里找依据、选项之间的区别在哪。先不要直接告诉我答案。", "default", null],
    ["解释题干和选项", "请把这道题的题干和各个选项翻译成中文，解释其中的难词和法律术语。先不要告诉我哪个是正确答案。", "default", "word"]
  ];
  var QUICK_Q_DONE = [
    ["为什么选这个答案", "请讲解这道题为什么选这个答案，其他选项错在哪里，并说明它考查的词汇或阅读技巧。", "default", null],
    ["再出两道类似的题", "请仿照这道题，再出 2 道考查同一知识点的" + CO.subject + "小题（附答案和解析）。", "default", null]
  ];
  var QUICK_C2E = [
    ["这段怎么译", "请讲讲这段中文译成英文的思路：先找每句的主干，怎么拆句或合句，关键术语用什么英文。先不要给出完整译文。", "default", null],
    ["关键术语怎么译", "请列出这段中文里的法律术语和难译的词，分别给出" + CO.subject + "中的规范译法和常见搭配。", "default", "word"]
  ];
  var QUICK_ESSAY = [
    ["帮我列提纲", "请根据题目帮我列一个英文作文提纲（开头、两三个主体段、结尾），每段写出中心句和可用的本课材料，不要替我写正文。", "default", null],
    ["看看我的草稿", "请看看我目前的草稿：内容和结构上最需要加强的是什么？挑三个句子帮我改得更地道。先不打分。", "default", null],
    ["推荐一些表达", "请推荐 8 个适合这篇作文的" + CO.subject + "表达或句式（附中文和例句），最好来自本课。", "default", "expr"]
  ];
  var QUICK_SEL_ZH = [
    ["这个怎么译", "「{s}」译成英文用什么说法最地道？请给出" + CO.subject + "中的常用译法、搭配和一个例句，并说明不同译法的区别。", "quick", "expr"],
    ["这句怎么组织", "「{s}」译成英文时，主干应该怎么搭？请说明选什么作主语、谓语，哪些成分转成从句或短语，最后给出一个译法。", "default", "gram"]
  ];
  var QUICK_TQ = [
    ["提示答题思路", "这道问答题应该回到段落的哪几句找依据？要答出哪几个要点？先不要给出完整答案。", "default", null],
    ["英文答案怎么组织", "回答这道题时，英文答案的开头句怎么写、要点之间怎么衔接？给我几个可用的句式，不要替我写完整答案。", "default", "expr"]
  ];
  var QUICK_TR = [
    ["这段怎么拆句", "这段英文里最长的句子怎么拆分？主干是什么，各个修饰成分译成中文时放在哪里？先不要给出整段译文。", "default", "gram"],
    ["关键术语怎么译", "请列出这段里的法律术语和难译的词，给出规范的中文译法。", "default", "word"]
  ];
  var QUICK_TQ_DONE = [
    ["我还能怎么改", "看了批改之后，我的答案（译文）最该改的是哪一处？请再讲一讲，并给我一个同类型的练习思路。", "default", null],
    ["考试时怎么答更稳", "这类题在考场上怎样作答更稳妥、更容易拿分？请结合这道题讲讲。", "default", null]
  ];
  var QUICK_PARA = [
    ["本段讲了什么？", "请用三四句话概括本段的意思和论证逻辑，帮助我把握主线。", "default", null],
    ["本段最难的句子", "请挑出本段结构最复杂的一个句子，拆解它的主干和修饰成分，说明难点，并给出中文意思。", "default", "gram"]
  ];
  function where(f) { return "" + LN(f.lesson) + " " + (f.label || "¶" + f.n) + " " + f.src; }
  function renderCtx() {
    var ctx = $("ctx"); ctx.innerHTML = "";
    var f = T.base;
    var lab = document.createElement("span"); lab.className = "qsrc";
    lab.textContent = f.sel ? "你选中的内容 · " + where(f) : "就 " + LN(f.lesson) + " " + (f.label || "¶" + f.n) + " 提问";
    ctx.appendChild(lab);
    if (f.sel) { var q = document.createElement("q"); q.textContent = f.sel; ctx.appendChild(q); }
    if (T.quote) {
      var d = document.createElement("div"); d.className = "quoted";
      var l2 = document.createElement("span"); l2.className = "qsrc"; l2.textContent = "引用到当前对话 · " + where(T.quote);
      var q2 = document.createElement("q"); q2.textContent = T.quote.sel;
      d.appendChild(l2); d.appendChild(q2); ctx.appendChild(d);
    }
    var f2 = T.quote || T.base;
    var quick = $("quick"); quick.innerHTML = "";
    var pd2 = PARAS[f2.key] || {}, zhSrc = pd2.dir === "c2e" || f2.kind === "gd";
    var set = !f2.sel ? (f2.kind === "tq" ? (pd2.done ? QUICK_TQ_DONE : (pd2.tq === "qa" ? QUICK_TQ : QUICK_TR)) : f2.kind === "essay" ? QUICK_ESSAY : pd2.dir === "c2e" ? QUICK_C2E : f2.kind === "q" || f2.kind === "czx" ? (pendingFor(f2.key) ? QUICK_Q : QUICK_Q_DONE) : QUICK_PARA) : (f2.src === "原文" || f2.src === "题目" ? (zhSrc ? QUICK_SEL_ZH : QUICK_SEL) : QUICK_NOTE.concat([QUICK_SEL[0]]));
    set.forEach(function (qd) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = qd[0];
      b.addEventListener("click", function () { send(withQuote(qd[1].replace("{s}", f2.sel)), qd[0], qd[2], qd[3]); });
      quick.appendChild(b);
    });
  }
  function openAsk(f) {
    if (!AI.sample) return;
    if (askCtl) askCtl.abort();
    T = { base: f, focus: f, quote: null, turns: [] };
    thread.innerHTML = "";
    renderCtx(); openDrawer("ask");
    askbox.value = "";
    if (window.matchMedia("(min-width: 701px)").matches) askbox.focus();
  }
  function quoteInto(f) {
    T.quote = f; T.focus = f; renderCtx(); setTab("ask");
    if (window.matchMedia("(min-width: 701px)").matches) askbox.focus();
  }
  function withQuote(content) {
    var q = T.quote; if (!q || q.used) return content;
    q.used = true;
    var head = "（我又选中了 " + where(q) + "中的这部分：「" + q.sel + "」";
    if (q.ctx && q.src !== "原文") head += "；它所在的讲义内容是：" + q.ctx;
    if (q.key !== T.base.key && q.en) head += "；该段原文是：" + q.en;
    return head + "）\n" + content;
  }
  function instr() {
    var f = T.base;
    var pd = PARAS[f.key] || {};
    var what = f.kind === "tq" ? (pd.tq === "qa" ? "学生正在做" + XN + "复习单元测的阅读问答题（根据课文段落用英文作答），段落和题目如下：" : "学生正在做" + XN + "复习单元测的段落英译汉，原文如下：") : f.kind === "essay" ? "学生正在写英文作文，题目（" + topicTitle() + "）：" : pd.dir === "c2e" ? "学生正在做汉译英练习，中文原文（¶" + f.n + "）：" : f.kind === "gd" ? "学生正在读中文导读《" + guideTitle() + "》（" + f.label + "）：" : f.kind === "q" ? "学生正在做的题目（" + f.label + "）：" : f.kind === "czx" ? "学生正在看完形填空的解析（" + f.label + "），所在段落和这一空的选项：" : f.kind === "cz" ? "学生正在做的完形填空段落（" + f.label + "）：" : "学生正在读的段落（¶" + f.n + "）原文：";
    var lines = [
      "你是一位耐心的" + CO.subject + "导师。学生是" + CO.student + "，正在第一遍精读" + bookOf(f.lesson) + " " + lessonCtx(f.lesson) + (f.kind === "para" ? "" : "，现在在做这一课的课后练习") + "。",
      what, f.en, ""
    ];
    if (f.kind === "essay") {
      var dr = $("try-" + f.key);
      if (dr && dr.value.trim()) lines.push("学生目前的草稿：", dr.value.trim().slice(0, 4000), "");
      if (!S(f.key).versions.length) lines.push("注意：学生还没有提交第一稿，不要替学生写整篇作文，可以帮助列提纲、提供表达、指出草稿中的问题。", "");
    } else if (f.zh) lines.push(pd.dir === "c2e" ? "英文参考译文：" : f.kind === "q" || f.kind === "czx" ? "讲义中的解析（供你参考）：" : "参考译文：", f.zh, "");
    if (pd.dir === "c2e" || pd.dir === "e2c" && pd.el && pd.el.classList.contains("pexam")) {
      if (pd.el && pd.el.classList.contains("pexam")) lines.push("注意：学生还没有提交这段的译文，考试模式下不要直接给出整段译文，只帮助理解词句、点拨译法。", "");
    }
    if (f.kind === "tq" && !pd.done) lines.push("注意：学生还没有提交这道题，不要直接给出完整答案或整段译文，只帮助理解词句、点拨思路；学生明确要看答案时再给。", "");
    if (pendingFor(f.key)) lines.push("注意：学生还没有作答或交卷，这时不要直接说出正确答案或正确选项，只帮助理解词句、点拨思路；学生明确表示放弃、要看答案时再给。", "");
    if (f.sel) {
      lines.push("学生选中了" + (f.src === "原文" ? "原文" : "本段" + f.src) + "中的这部分：「" + f.sel + "」");
      if (f.src !== "原文" && f.ctx) lines.push("它所在的完整内容：" + f.ctx);
    } else lines.push("学生就整段提问。");
    lines.push("", "回答要求：用中文，结合本段语境，先直接回答问题，再做必要的讲解；解释单词时先给出英式和美式音标；需要时给一个" + CO.subject + "例句（附中文）。以讲解和鼓励为主。格式简洁：短段落，可以用 **加粗** 和以“- ”开头的列表，不用标题和表格。一般不超过 300 字，学生追问时可以视需要展开。");
    return lines.join("\n");
  }
  function addMsg(who, html) {
    var d = document.createElement("div"); d.className = "msg " + who; d.innerHTML = html; thread.appendChild(d);
    var body = $("tab-ask"); body.scrollTop = body.scrollHeight;
    return d;
  }
  function busyAsk(on) { sendBtn.hidden = on; stopBtn.hidden = !on; $("quick").querySelectorAll("button").forEach(function (b) { b.disabled = on; }); }
  function send(content, display, tier, hint) {
    if (!AI.sample || !T.base || askCtl) return;
    var focus = T.focus;
    T.turns.push({ role: "user", content: content });
    addMsg("me", esc(display || content));
    var bubble = addMsg("ai", "<p class=\"busy\">思考中…</p>");
    var ctl = new AbortController(); askCtl = ctl; busyAsk(true);
    var turns = [{ role: "user", content: instr() }].concat(T.turns.slice(-12));
    if (turns[1] && turns[1].role !== "user") turns.splice(1, 1);
    AI.sample(turns, { signal: ctl.signal, cache: false, modelTier: tier || "default", onText: function (u) { bubble.innerHTML = md(u.text); var body = $("tab-ask"); if (body.scrollHeight - body.scrollTop - body.clientHeight < 120) body.scrollTop = body.scrollHeight; } })
      .then(function (res) {
        bubble.innerHTML = md(res.text);
        T.turns.push({ role: "assistant", content: res.text });
        addTools(bubble, focus, display || content, res.text, hint);
      })
      .catch(function (e) {
        T.turns.pop();
        if (e && e.code === "cancelled") { bubble.innerHTML = e.text ? md(e.text) + "<p class=\"empty\">（已停止）</p>" : "<p class=\"empty\">已停止。</p>"; return; }
        bubble.innerHTML = (e && e.text ? md(e.text) : "") + "<p class=\"errmsg\">" + esc(errCopy(e)) + "</p>";
        if (hardOff(e)) aiOff();
      })
      .then(function () { askCtl = null; busyAsk(false); });
  }
  function addTools(bubble, focus, q, a, hint) {
    var t = document.createElement("div"); t.className = "msg-tools";
    var lab = document.createElement("span"); lab.className = "lab"; lab.textContent = "收录到："; t.appendChild(lab);
    var sel = focus.sel || ((focus.label || "¶" + focus.n) + (focus.kind === "q" ? " 整题" : focus.kind === "czx" ? "" : " 整段"));
    var rec = hint || guessKind(sel, q);
    Object.keys(BOOKS).forEach(function (kd) {
      var b = document.createElement("button"); b.type = "button"; b.className = "book" + (kd === rec ? " rec" : "");
      b.textContent = BOOKS[kd] + (kd === rec ? "（推荐）" : "");
      b.addEventListener("click", function () {
        var item = { id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: kd, lesson: focus.lesson, n: focus.n != null ? focus.n : focus.ord, label: focus.kind === "para" ? undefined : focus.label, key: focus.key, pos: typeof focus.pos === "number" ? focus.pos : posOf(focus.key, focus.sel), sel: sel, src: focus.src || "原文", q: q, a: a.slice(0, 4000), card: null, ts: Date.now() };
        VOCAB.push(item); persistVocab(item); renderBooks();
        t.innerHTML = "<span class=\"done\">已收录到" + BOOKS[kd] + "，正在整理卡片…</span>";
        makeCard(item, function (ok) { t.innerHTML = "<span class=\"done\">" + (ok ? "已收录到" + BOOKS[kd] + "，卡片已生成" : "已收录到" + BOOKS[kd] + "。卡片没整理成功，可以在本子里点“补全卡片”") + "</span>"; });
      });
      t.appendChild(b);
    });
    bubble.appendChild(t);
  }
  $("askform").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = askbox.value.trim(); if (!q) return;
    askbox.value = ""; send(withQuote(q), q, "default", null);
  });
  askbox.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("askform").requestSubmit(); } });
  stopBtn.addEventListener("click", function () { if (askCtl) askCtl.abort(); });

  /* ---------- cards ---------- */
  var CARD_SPEC = {
    word: "请为这个词生成单词卡。如果选中的是词组或词形变化，以最关键的那个词的原形为词条。只回复 JSON：{\"headword\": \"词条原形\", \"ipa_uk\": \"/英式音标/\", \"ipa_us\": \"/美式音标/\", \"pos\": \"词性缩写，如 n. / v. / adj.\", \"here\": \"在本文这句话里的含义（中文）\", \"legal\": \"在" + CO.subject + "中的含义和用法（中文，可分义项）\", \"general\": \"日常英语中的常见含义（与法律含义相同时写“同上”）\", \"collocations\": [{\"en\": \"常见搭配\", \"zh\": \"中文\"}], \"examples\": [{\"en\": \"" + CO.subject + "例句\", \"zh\": \"中文\"}], \"confusables\": \"易混词辨析，没有则空字符串\"}。collocations 3 到 5 条，examples 2 条。",
    expr: "请为这个固定表达或句式生成表达卡。只回复 JSON：{\"headword\": \"表达的规范形式（可用 sb./sth./do 等占位）\", \"ipa\": \"关键词的音标（可空）\", \"meaning\": \"中文含义\", \"usage\": \"用法、结构特点和适用场合\", \"source\": \"本文出处原句（英文，逐字摘录）\", \"examples\": [{\"en\": \"" + CO.subject + "例句\", \"zh\": \"中文\"}], \"related\": \"相关或近义表达，没有则空字符串\"}。examples 2 到 3 条。",
    gram: "请为这个语法或句子结构问题生成语法卡。只回复 JSON：{\"name\": \"结构或语法点的名称（中文）\", \"formula\": \"句式公式，如 It is ... that ...\", \"source\": \"本文原句（英文，逐字摘录）\", \"breakdown\": \"原句拆解：主干、从句、修饰成分各是什么（中文讲解）\", \"examples\": [{\"en\": \"例句\", \"zh\": \"中文\"}], \"tip\": \"翻译这类结构的技巧\"}。examples 2 条。"
  };
  function cardPrompt(v) {
    var p = PARAS[v.key] || { en: "" };
    return [
      "你在为一名" + CO.student + "整理" + CO.subject + "学习卡片。课文是 " + bookOf(v.lesson) + " " + lessonCtx(v.lesson) + "。",
      p.en ? "所在段落（¶" + v.n + "）原文：\n" + p.en + "\n" : "",
      "学生选中的内容（来自" + (v.src || "原文") + "）：「" + v.sel + "」",
      "学生的提问：" + v.q,
      "导师的回答（供参考）：", str(v.a).slice(0, 2500), "",
      CARD_SPEC[v.kind], "音标用国际音标，放在斜杠里。所有中文说明简明准确。"
    ].join("\n");
  }
  function normCard(kind, o) {
    o = o && typeof o === "object" ? o : {};
    var pairs = function (x) { return Array.isArray(x) ? x.filter(function (i) { return i && typeof i === "object"; }).slice(0, 6).map(function (i) { return { en: str(i.en), zh: str(i.zh) }; }) : []; };
    var c = { kind: kind };
    ["headword", "ipa_uk", "ipa_us", "ipa", "pos", "here", "legal", "general", "confusables", "meaning", "usage", "source", "related", "name", "formula", "breakdown", "tip"].forEach(function (k) { if (o[k] != null) c[k] = str(o[k]); });
    c.collocations = pairs(o.collocations); c.examples = pairs(o.examples);
    return c;
  }
  var cardBusy = {};
  function makeCard(v, done) {
    if (!AI.sample || cardBusy[v.id]) { if (done) done(false); return; }
    cardBusy[v.id] = true; renderBooks();
    AI.sample.json(cardPrompt(v), { modelTier: "default" })
      .then(function (o) { v.card = normCard(v.kind, o); persistVocab(v); if (done) done(true); })
      .catch(function (e) { if (hardOff(e)) aiOff(); if (done) done(false); })
      .then(function () { delete cardBusy[v.id]; renderBooks(); });
  }
  function pairList(arr) { return "<ul>" + arr.map(function (x) { return "<li><span class=\"en\">" + esc(x.en) + "</span>" + (x.zh ? "　" + esc(x.zh) : "") + "</li>"; }).join("") + "</ul>"; }
  function row(label, val, cls) { return val ? "<dt>" + label + "</dt><dd" + (cls ? " class=\"" + cls + "\"" : "") + ">" + val + "</dd>" : ""; }
  function cardHTML(v) {
    var c = v.card ? JSON.parse(JSON.stringify(v.card)) : null;
    if (c) { if (!Array.isArray(c.collocations)) c.collocations = []; if (!Array.isArray(c.examples)) c.examples = []; }
    var link = "<a class=\"goto\" href=\"#\" data-goto=\"" + Number(v.lesson) + "|" + Number(v.n) + "|" + esc(v.key || "") + "\">L" + Number(v.lesson) + " " + esc(v.label || "¶" + Number(v.n)) + "</a>";
    if (!c) return "<div class=\"card-h\"><span class=\"hw\"></span>" + link + "</div><p class=\"pending\">" + (cardBusy[v.id] ? "正在整理卡片…" : "这条还没有整理成卡片。") + "</p>";
    if (v.kind === "word") {
      return "<div class=\"card-h\"><span class=\"hw\">" + esc(c.headword || v.sel) + "</span>" +
        (c.ipa_uk ? "<span class=\"ipa\">英 " + esc(c.ipa_uk) + "</span>" : "") + (c.ipa_us ? "<span class=\"ipa\">美 " + esc(c.ipa_us) + "</span>" : "") +
        (c.pos ? "<span class=\"pos\">" + esc(c.pos) + "</span>" : "") + link + "</div><dl>" +
        row("本文含义", esc(c.here)) + row("法律含义", esc(c.legal)) + row("日常含义", esc(c.general)) +
        row("常见搭配", c.collocations.length ? pairList(c.collocations) : "") + row("例句", c.examples.length ? pairList(c.examples) : "") + row("易混辨析", esc(c.confusables)) + "</dl>";
    }
    if (v.kind === "expr") {
      return "<div class=\"card-h\"><span class=\"hw\">" + esc(c.headword || v.sel) + "</span>" + (c.ipa ? "<span class=\"ipa\">" + esc(c.ipa) + "</span>" : "") + link + "</div><dl>" +
        row("含义", esc(c.meaning)) + row("用法", esc(c.usage)) + row("本文原句", esc(c.source), "src") +
        row("例句", c.examples.length ? pairList(c.examples) : "") + row("相关表达", esc(c.related)) + "</dl>";
    }
    return "<div class=\"card-h\"><span class=\"hw\">" + esc(c.name || v.sel) + "</span>" + link + "</div><dl>" +
      row("句式", c.formula ? "<span class=\"en\">" + esc(c.formula) + "</span>" : "") + row("本文原句", esc(c.source), "src") + row("拆解", esc(c.breakdown)) +
      row("例句", c.examples.length ? pairList(c.examples) : "") + row("翻译技巧", esc(c.tip)) + "</dl>";
  }

  /* ---------- books ---------- */
  function sorted(kind) {
    return VOCAB.filter(function (v) { return v.kind === kind && (bookFilter === "all" || Number(v.lesson) === Number(bookFilter)); })
      .sort(function (a, b) { return ((LORDER[a.lesson] || 0) - (LORDER[b.lesson] || 0)) || (a.n - b.n) || (entryPos(a) - entryPos(b)) || (a.ts - b.ts); });
  }
  function renderFilter() {
    var box = $("bookfilter"); box.innerHTML = "";
    var lessons = LESSONS.filter(function (L) { return VOCAB.some(function (v) { return Number(v.lesson) === L.no; }) || MARKS.some(function (m) { return Number(m.lesson) === L.no; }); });
    if (bookFilter !== "all" && !lessons.some(function (L) { return L.no === Number(bookFilter); })) bookFilter = "all";
    [{ v: "all", t: "全部讲义" }].concat(lessons.map(function (L) { return { v: L.no, t: "" + LN(L.no) }; })).forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = o.t;
      b.setAttribute("aria-pressed", String(o.v) === String(bookFilter) ? "true" : "false");
      b.addEventListener("click", function () { bookFilter = o.v; renderBooks(); renderMarkList(); });
      box.appendChild(b);
    });
  }
  function renderBooks() {
    var total = VOCAB.length;
    document.querySelectorAll(".vcount").forEach(function (el) { el.textContent = total ? "(" + total + ")" : ""; });
    renderFilter();
    Object.keys(BOOKS).forEach(function (kd) {
      var items = sorted(kd);
      $("cnt-" + kd).textContent = items.length ? "(" + items.length + ")" : "";
      var list = $("list-" + kd); list.innerHTML = "";
      if (!items.length) { list.innerHTML = "<p class=\"empty\">" + BOOKS[kd] + (bookFilter === "all" ? "" : "在这份讲义里") + "还是空的。向 AI 提问后，点回答下方的“收录到" + BOOKS[kd] + "”就能存进来，条目按讲义和文中出现顺序排列。</p>"; return; }
      items.forEach(function (v) { try {
        var d = document.createElement("div"); d.className = "vitem card";
        d.innerHTML = cardHTML(v) + "<div class=\"vq\"></div><details><summary>原始问答</summary><div class=\"msg ai\">" + md(v.a) + "</div></details>";
        if (!v.card) d.querySelector(".hw").textContent = v.sel;
        d.querySelector(".vq").textContent = "选自" + (v.src || "原文") + "：" + v.sel + " · " + v.q + " · " + hhmm(v.ts);
        var acts = document.createElement("div"); acts.className = "vacts";
        if (AI.sample && !cardBusy[v.id]) {
          var mk = document.createElement("button"); mk.type = "button"; mk.textContent = v.card ? "重新生成卡片" : "补全卡片";
          mk.addEventListener("click", function () { makeCard(v); });
          acts.appendChild(mk);
        }
        Object.keys(BOOKS).forEach(function (k2) {
          if (k2 === kd) return;
          var mv = document.createElement("button"); mv.type = "button"; mv.textContent = "移到" + BOOKS[k2];
          mv.addEventListener("click", function () {
            v.kind = k2; if (v.card && v.card.kind !== k2) v.card = null;
            persistVocab(v); renderBooks();
            if (!v.card && AI.sample) makeCard(v);
          });
          acts.appendChild(mv);
        });
        var del = document.createElement("button"); del.type = "button"; del.className = "vdel"; del.textContent = "删除";
        del.addEventListener("click", function () {
          if (!del.classList.contains("armed")) { del.classList.add("armed"); del.textContent = "再点一次确认删除"; setTimeout(function () { del.classList.remove("armed"); del.textContent = "删除"; }, 3000); return; }
          VOCAB = VOCAB.filter(function (x) { return x.id !== v.id; }); persistVocab(v, true); renderBooks();
        });
        acts.appendChild(del); d.appendChild(acts); list.appendChild(d);
      } catch (e) { try { console.error("[讲义] entry", v && v.id, e); } catch (x) {} } });
    });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a.goto[data-goto]");
    if (!a) return;
    e.preventDefault();
    var parts = a.dataset.goto.split("|"); gotoPara(+parts[0], +parts[1], parts[2] || "");
  });

  /* ---------- selection → ask ---------- */
  var selBox = $("selask"), selInfo = null, hlSel = null, selNeedAI = false, selTimer;
  function hideSel() { selBox.hidden = true; selInfo = null; hlSel = null; selNeedAI = false; }
  function srcOf(el) {
    if (el.closest(".qx, .cz-x, .qpop-x")) return "解析";
    if (el.closest(".orig")) return "原文";
    if (el.closest(".notes")) return "讲解";
    if (el.closest(".zh")) return "参考译文";
    if (el.closest(".fb")) return "批改讲解";
    return null;
  }
  function ctxBlock(el) {
    var para = el.closest(".para");
    if (para) return { k: para.dataset.key, src: srcOf(el) };
    var b = el.closest("[data-blk]");
    if (b) return { k: b.dataset.blk, src: el.closest(".qx, .cz-x, .qpop-x") ? "解析" : el.closest(".qz") ? "题目" : "原文" };
    return null;
  }
  function ctxOf(el) { var blk = el.closest(".note, .box, .zh, .seg, .asm-item, .fb-card, .qx, .cz-x, .qpop-x"); return blk ? blk.textContent.replace(/\s+/g, " ").trim().slice(0, 1200) : ""; }
  function placeSel() {
    if (CUR.view !== "part" && CUR.view !== "test") return hideSel();
    var s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return hideSel();
    var text = s.toString().replace(/\s+/g, " ").trim();
    var r = s.getRangeAt(0), node = r.commonAncestorContainer;
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !text || el.closest("textarea, #drawer, summary, #hlmenu, #peek, #qpop:not(.qpop-x), .opt, button")) return hideSel();
    hlSel = null; selInfo = null; selNeedAI = false;
    var box = el.closest("[data-hl]");
    if (box && text.length <= 2000) {
      try {
        var raw = r.toString(), st = offsetIn(box, r.startContainer, r.startOffset);
        var lead = raw.length - raw.replace(/^\s+/, "").length, tail = raw.length - raw.replace(/\s+$/, "").length;
        var a = st + lead, z = st + raw.length - tail;
        if (z > a) hlSel = { key: box.dataset.hl, start: a, end: z, text: box.textContent.slice(a, z), ord: (Number(box.dataset.n) || 0) + a / 100000, label: box.dataset.label || "" };
      } catch (e) { hlSel = null; }
    }
    if (AI.sample && text.length <= 800 && !testLocked()) {
      var c = ctxBlock(el);
      if (c && c.src && PARAS[c.k]) {
        var k = c.k, pos = 100000;
        if (c.src === "原文" && PARAS[k]) { try { var pre = document.createRange(); pre.setStart(PARAS[k].orig, 0); pre.setEnd(r.startContainer, r.startOffset); pos = pre.toString().replace(/\s+/g, " ").length; } catch (e) { pos = posOf(k, text); } }
        selInfo = baseFor(k, text, c.src, pos, c.src === "原文" || c.src === "题目" ? "" : ctxOf(el));
      }
    } else if (!AI.sample && text.length <= 800 && !testLocked()) {
      // 还没有接上 AI（没填 API key）：照样显示“问 AI”，点了提示先去填 key，免得用户不知道这里能提问
      var c2 = ctxBlock(el);
      selNeedAI = !!(c2 && c2.src && PARAS[c2.k]);
    }
    if (!hlSel && !selInfo && !selNeedAI) return hideSel();
    $("sel-hl").hidden = !hlSel;
    $("sel-quote").hidden = !selInfo || drawer.hidden || !T.base;
    $("sel-new").hidden = !selInfo && !selNeedAI;
    $("sel-new").textContent = $("sel-quote").hidden ? "问 AI" : "新问题";
    selBox.hidden = false;
    var rect = r.getBoundingClientRect();
    var top = rect.bottom + 10; if (top + 40 > window.innerHeight) top = rect.top - 44;
    selBox.style.top = Math.min(Math.max(8, top), window.innerHeight - 48) + "px";
    selBox.style.left = Math.min(Math.max(12, rect.left + rect.width / 2 - selBox.offsetWidth / 2), window.innerWidth - selBox.offsetWidth - 12) + "px";
  }
  function queueSel(ms) { clearTimeout(selTimer); selTimer = setTimeout(placeSel, ms); }
  document.addEventListener("selectionchange", function () { queueSel(250); });
  selBox.addEventListener("mousedown", function (e) { e.preventDefault(); });
  $("sel-new").addEventListener("click", function () {
    if (!selInfo && selNeedAI) {
      // 页面外层（单文件版的 web/shim.js）收到 need-ai 会打开“AI 设置”；没有人处理时，在按钮上直接提示
      var ev = new CustomEvent("need-ai", { cancelable: true, detail: { why: "提问和收录要用 AI，请先填入 API key。" } });
      window.dispatchEvent(ev);
      if (ev.defaultPrevented) { try { window.getSelection().removeAllRanges(); } catch (e) {} hideSel(); }
      else { var b = $("sel-new"); b.textContent = "提问要先接上 AI"; setTimeout(function () { b.textContent = "问 AI"; }, 2500); }
      return;
    }
    if (!selInfo) return; var i = selInfo; try { window.getSelection().removeAllRanges(); } catch (e) {} openAsk(i); });
  $("sel-quote").addEventListener("click", function () { if (!selInfo) return; var i = selInfo; try { window.getSelection().removeAllRanges(); } catch (e) {} hideSel(); quoteInto(i); });
  selBox.querySelectorAll("[data-c]").forEach(function (b) { b.addEventListener("click", function () { if (!hlSel) return; var h = hlSel; try { window.getSelection().removeAllRanges(); } catch (e) {} hideSel(); addMark(h, b.dataset.c, false); }); });
  $("sel-note").addEventListener("click", function () { if (!hlSel) return; var h = hlSel; try { window.getSelection().removeAllRanges(); } catch (e) {} hideSel(); addMark(h, "y", true); });
  window.addEventListener("scroll", function () { if (!selBox.hidden) queueSel(120); }, { passive: true });

  /* ---------- highlights & notes ---------- */
  var HL = { y: "重点 / 答题依据", g: "好的表达", r: "没看懂" };
  var hlFilter = "all";
  function saveMarksLocal() { lsSet("marks", JSON.stringify(MARKS)); lsSet("marks-del", JSON.stringify(MDEL)); }
  var mchains = {};
  function persistMark(m, del) {
    if (del && MDEL.indexOf(m.id) < 0) MDEL.push(m.id);
    saveMarksLocal();
    if (!AI.db) return Promise.resolve();
    var ref = AI.db.doc("study/" + AI.uid + "/marks/" + m.id), body = del ? null : JSON.parse(JSON.stringify(m));
    mchains[m.id] = (mchains[m.id] || Promise.resolve()).then(function () { return del ? ref.delete() : ref.set(body); })
      .then(function () { if (del) { MDEL = MDEL.filter(function (x) { return x !== m.id; }); saveMarksLocal(); } })
      .catch(function () {});
    return mchains[m.id];
  }
  function markById(id) { for (var i = 0; i < MARKS.length; i++) if (MARKS[i].id === id) return MARKS[i]; return null; }
  function textNodes(el) { var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = [], n; while ((n = w.nextNode())) out.push(n); return out; }
  function offsetIn(el, node, off) { var r = document.createRange(); r.setStart(el, 0); r.setEnd(node, off); return r.toString().length; }
  function clearMarks(el) {
    el.querySelectorAll("mark.hl").forEach(function (mk) { var p = mk.parentNode; while (mk.firstChild) p.insertBefore(mk.firstChild, mk); p.removeChild(mk); });
    el.normalize();
  }
  function wrapRange(el, s, e, m) {
    var pos = 0, last = null;
    textNodes(el).forEach(function (node) {
      var len = node.data.length, a = Math.max(s, pos), b = Math.min(e, pos + len);
      if (a < b && !(node.parentElement && node.parentElement.closest("button"))) {
        var n = node;
        if (b - pos < len) n.splitText(b - pos);
        if (a > pos) n = n.splitText(a - pos);
        var mk = document.createElement("mark");
        mk.className = "hl c-" + m.color + (m.note ? " has-note" : "");
        mk.dataset.id = m.id;
        mk.title = m.note ? "我的批注：" + m.note : HL[m.color];
        n.parentNode.insertBefore(mk, n); mk.appendChild(n); last = mk;
      }
      pos += len;
    });
    if (last) last.classList.add("end");
  }
  function locate(el, m) {
    var t = el.textContent;
    if (t.slice(m.start, m.end) === m.text) return [m.start, m.end];
    var best = -1, i = t.indexOf(m.text);
    while (i >= 0) { if (best < 0 || Math.abs(i - m.start) < Math.abs(best - m.start)) best = i; i = t.indexOf(m.text, i + 1); }
    return best < 0 ? null : [best, best + m.text.length];
  }
  function renderMarksIn(el) {
    var key = el.dataset.hl;
    if (!el.querySelector("mark.hl") && !MARKS.some(function (m) { return m.key === key; })) return;
    clearMarks(el);
    var since = TCUR && TCUR.mode === "exam" && !TCUR.finished && el.closest("#test-body") ? TCUR.started : 0;
    MARKS.filter(function (m) { return m.key === key && (!since || (m.ts || 0) >= since); }).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); })
      .forEach(function (m) { var r = locate(el, m); if (r) wrapRange(el, r[0], r[1], m); });
  }
  function viewBody() { return CUR.view === "test" ? $("test-body") : $("part-body"); }
  function hlBoxes(key) { return viewBody().querySelectorAll('[data-hl="' + key + '"]'); }
  function refreshMarks(key) { hlBoxes(key).forEach(renderMarksIn); }
  function renderAllMarks() { if (CUR.view === "part" || CUR.view === "test") viewBody().querySelectorAll("[data-hl]").forEach(renderMarksIn); }
  function addMark(h, color, withNote) {
    var p = CUR.part || (CUR.view === "test" ? testPartFor(h.key) : null); if (!p) return;
    var now = Date.now();
    var m = { id: "h" + now.toString(36) + Math.random().toString(36).slice(2, 6), lesson: p.lesson.no, part: p.id, key: h.key, start: h.start, end: h.end, text: h.text, color: color, note: "", ts: now, upd: now, ord: h.ord, label: h.label };
    MARKS.push(m); persistMark(m); refreshMarks(m.key); renderMarkList();
    if (withNote) openHlMenu(m.id, true);
  }
  function flashMark(id) {
    var mk = document.querySelector('mark.hl[data-id="' + id + '"]');
    if (!mk) return;
    mk.scrollIntoView({ block: "center" });
    document.querySelectorAll('mark.hl[data-id="' + id + '"]').forEach(function (x) { x.classList.add("flash"); setTimeout(function () { x.classList.remove("flash"); }, 1600); });
  }

  var hlm = $("hlmenu"), hlCur = null;
  function hideHl() { if (hlm.hidden) return; hlm.hidden = true; hlCur = null; }
  function placeNear(box, target) {
    var rs = target.getClientRects(), r = rs[rs.length - 1] || target.getBoundingClientRect();
    var h = box.offsetHeight, w = box.offsetWidth, top = r.bottom + 8;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 8);
    box.style.top = top + "px";
    box.style.left = Math.min(Math.max(12, r.left), window.innerWidth - w - 12) + "px";
  }
  function openHlMenu(id, editNote) {
    var m = markById(id), mk = document.querySelector('mark.hl[data-id="' + id + '"]');
    if (!m || !mk) return;
    hlCur = m; hidePop(); hideSel();
    hlm.querySelectorAll("[data-c]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.c === m.color ? "true" : "false"); });
    $("hl-text").textContent = m.note || "";
    $("hl-text").hidden = !m.note || !!editNote;
    $("hl-notebtn").textContent = m.note ? "改批注" : "写批注";
    $("hl-notebox").hidden = !editNote;
    $("hl-ta").value = m.note || "";
    var del = $("hl-del"); del.classList.remove("armed"); del.textContent = "删除";
    hlm.hidden = false;
    var marks = document.querySelectorAll('mark.hl[data-id="' + id + '"]');
    placeNear(hlm, marks[marks.length - 1] || mk);
    if (editNote) $("hl-ta").focus();
  }
  function touchMark(m) { m.upd = Date.now(); persistMark(m); refreshMarks(m.key); renderMarkList(); }
  hlm.querySelectorAll("[data-c]").forEach(function (b) {
    b.addEventListener("click", function () { if (!hlCur) return; hlCur.color = b.dataset.c; var id = hlCur.id; touchMark(hlCur); openHlMenu(id); });
  });
  $("hl-notebtn").addEventListener("click", function () { if (hlCur) openHlMenu(hlCur.id, true); });
  $("hl-save").addEventListener("click", function () { if (!hlCur) return; hlCur.note = $("hl-ta").value.trim(); touchMark(hlCur); hideHl(); });
  $("hl-cancel").addEventListener("click", function () { if (hlCur) openHlMenu(hlCur.id); });
  $("hl-ta").addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $("hl-save").click(); } });
  $("hl-del").addEventListener("click", function () {
    var del = $("hl-del"); if (!hlCur) return;
    if (hlCur.note && !del.classList.contains("armed")) { del.classList.add("armed"); del.textContent = "批注也会删除，再点一次"; return; }
    var m = hlCur; MARKS = MARKS.filter(function (x) { return x.id !== m.id; });
    persistMark(m, true); refreshMarks(m.key); renderMarkList(); hideHl();
  });
  hlm.addEventListener("mousedown", function (e) { if (!e.target.closest("textarea")) e.preventDefault(); });
  window.addEventListener("scroll", function () { if (!hlm.hidden && $("hl-notebox").hidden) hideHl(); }, { passive: true });

  function sortedMarks(list) {
    return list.slice().sort(function (a, b) {
      var pa = PMAP[a.part], pb = PMAP[b.part];
      return ((LORDER[a.lesson] || 0) - (LORDER[b.lesson] || 0)) || ((pa ? pa.idx : 0) - (pb ? pb.idx : 0)) || ((a.ord || 0) - (b.ord || 0)) || (a.start - b.start);
    });
  }
  function renderMarkList() {
    var list = $("list-marks"); if (!list) return;
    $("cnt-marks").textContent = MARKS.length ? "(" + MARKS.length + ")" : "";
    var f = $("hlfilter"); f.innerHTML = "";
    [["all", "全部颜色"], ["y", "黄 · 重点"], ["g", "绿 · 好表达"], ["r", "红 · 没看懂"]].forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.className = o[0] === "all" ? "" : "c-" + o[0]; b.textContent = o[1];
      b.setAttribute("aria-pressed", hlFilter === o[0] ? "true" : "false");
      b.addEventListener("click", function () { hlFilter = o[0]; renderMarkList(); });
      f.appendChild(b);
    });
    var items = sortedMarks(MARKS.filter(function (m) { return (bookFilter === "all" || Number(m.lesson) === Number(bookFilter)) && (hlFilter === "all" || m.color === hlFilter); }));
    list.innerHTML = "";
    if (!items.length) { list.innerHTML = "<p class=\"empty\">还没有" + (hlFilter === "all" ? "" : "这种颜色的") + "高亮。在原文或题目里拖选一段文字，点弹出的色块就能高亮；点“批注”可以写下自己的想法。黄色标重点或答题依据，绿色标好的表达，红色标没看懂的地方。</p>"; return; }
    var lastPart = null;
    items.forEach(function (m) {
      var pt = PMAP[m.part];
      if (m.part !== lastPart) {
        lastPart = m.part;
        var h = document.createElement("h4"); h.className = "mgroup";
        h.textContent = pt ? "" + LN(pt.lesson.no) + " · " + pt.title : m.part;
        list.appendChild(h);
      }
      var d = document.createElement("div"); d.className = "mitem c-" + m.color;
      d.innerHTML = "<div class=\"mi-h\"><span class=\"mi-c\">" + esc(HL[m.color]) + "</span><a class=\"goto\" href=\"#\" data-mark=\"" + esc(m.id) + "\">" + esc(m.label || "原文") + " · 去原文</a></div>" +
        "<q class=\"en\"></q>" + (m.note ? "<p class=\"mi-note\"></p>" : "") +
        "<div class=\"mi-edit\" hidden><textarea rows=\"3\" placeholder=\"写下你的批注…\"></textarea><div class=\"vacts\"><button type=\"button\" class=\"mi-save\">保存</button><button type=\"button\" class=\"mi-cancel\">取消</button></div></div>" +
        "<div class=\"vacts\"><button type=\"button\" class=\"mi-ed\">" + (m.note ? "改批注" : "写批注") + "</button><button type=\"button\" class=\"vdel\">删除</button></div>";
      d.querySelector("q").textContent = m.text;
      if (m.note) d.querySelector(".mi-note").textContent = m.note;
      var ed = d.querySelector(".mi-edit"), ta = ed.querySelector("textarea");
      d.querySelector(".mi-ed").addEventListener("click", function () { ed.hidden = false; ta.value = m.note || ""; ta.focus(); });
      ed.querySelector(".mi-cancel").addEventListener("click", function () { ed.hidden = true; });
      ed.querySelector(".mi-save").addEventListener("click", function () { m.note = ta.value.trim(); touchMark(m); });
      var del = d.querySelector(".vdel");
      del.addEventListener("click", function () {
        if (!del.classList.contains("armed")) { del.classList.add("armed"); del.textContent = "再点一次确认删除"; setTimeout(function () { del.classList.remove("armed"); del.textContent = "删除"; }, 3000); return; }
        MARKS = MARKS.filter(function (x) { return x.id !== m.id; }); persistMark(m, true); refreshMarks(m.key); renderMarkList();
      });
      list.appendChild(d);
    });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-mark]"); if (!a) return;
    e.preventDefault();
    var m = markById(a.dataset.mark); if (!m) return;
    var p = PMAP[m.part]; if (!p || p.status !== "ready") return;
    gotoEl(p, m.key, m.id);
  });
  $("open-marks").addEventListener("click", function () {
    if (CUR.lesson && bookFilter === "all" && MARKS.some(function (m) { return Number(m.lesson) === CUR.lesson.no; })) bookFilter = CUR.lesson.no;
    renderMarkList(); renderFilter(); openDrawer("marks");
  });

  /* ---------- exercise sets ---------- */
  var EXAM = lsGet("exam") !== "0";
  var PROG_HTML = $("progress").innerHTML;
  function QS(id) {
    var q = QUIZ[id];
    if (!q || typeof q !== "object") q = QUIZ[id] = {};
    if (!q.answers || typeof q.answers !== "object") q.answers = {};
    if (!q.wrong || typeof q.wrong !== "object") q.wrong = {};
    if (!Array.isArray(q.hist)) q.hist = [];
    return q;
  }
  var qtimers = {};
  function persistQuiz(id) {
    var q = QS(id); q.updated = Date.now();
    lsSet("quiz", JSON.stringify(QUIZ));
    if (!AI.db) return;
    clearTimeout(qtimers[id]);
    qtimers[id] = setTimeout(function () { AI.db.doc("study/" + AI.uid + "/quiz/" + id).set(JSON.parse(JSON.stringify(QS(id)))).catch(function () {}); }, 500);
  }
  /* short-answer questions in reading sets: study/<uid>/short/<setId>
     { ans: {q: text}, sc: {q: score/15}, fb: {q: feedback}, at: {q: graded ts}, t: {q: last change ts}, prev: [{ts, ans, sc}], updated } */
  var SHORT = {};
  try { SHORT = JSON.parse(lsGet("short") || "{}") || {}; } catch (e) { SHORT = {}; }
  if (typeof SHORT !== "object" || Array.isArray(SHORT)) SHORT = {};
  function SA(id) {
    var d = SHORT[id];
    if (!d || typeof d !== "object") d = SHORT[id] = {};
    ["ans", "sc", "fb", "at", "t"].forEach(function (k) { if (!d[k] || typeof d[k] !== "object" || Array.isArray(d[k])) d[k] = {}; });
    if (!Array.isArray(d.prev)) d.prev = [];
    return d;
  }
  var saTimers = {};
  function persistShort(id, soon) {
    var d = SA(id); d.updated = Date.now();
    lsSet("short", JSON.stringify(SHORT));
    if (!AI.db) return;
    clearTimeout(saTimers[id]);
    var run = function () { AI.db.doc("study/" + AI.uid + "/short/" + id).set(JSON.parse(JSON.stringify(SA(id)))).catch(function () {}); };
    if (soon) saTimers[id] = setTimeout(run, 1200); else run();
  }
  function mergeShort(l, r) {
    // per question: the side that changed it last wins; earlier attempts are kept from both sides
    var out = { ans: {}, sc: {}, fb: {}, at: {}, t: {}, prev: [], updated: Math.max(l.updated || 0, r.updated || 0) }, qs = {};
    [l, r].forEach(function (x) { ["ans", "sc", "fb", "t"].forEach(function (k) { Object.keys(x[k] || {}).forEach(function (q) { qs[q] = 1; }); }); });
    Object.keys(qs).forEach(function (q) {
      var src = ((r.t || {})[q] || 0) > ((l.t || {})[q] || 0) ? r : l;
      ["ans", "sc", "fb", "at", "t"].forEach(function (k) { if (src[k] && src[k][q] != null) out[k][q] = src[k][q]; });
    });
    var seen = {};
    (r.prev || []).concat(l.prev || []).forEach(function (p) { if (!p || !p.ts || seen[p.ts]) return; seen[p.ts] = 1; out.prev.push(p); });
    out.prev.sort(function (a, b) { return a.ts - b.ts; });
    out.prev = out.prev.slice(-5);
    return out;
  }
  function mergeShortDocs(base, docs) {
    var rmap = {}, ids = {};
    docs.forEach(function (d) { rmap[d.id] = d.data; ids[d.id] = 1; });
    Object.keys(SHORT).forEach(function (id) { ids[id] = 1; });
    Object.keys(ids).forEach(function (id) {
      var l = SHORT[id], r = rmap[id], m = !r ? l : !l ? r : mergeShort(l, r);
      SHORT[id] = m;
      if (!r || JSON.stringify(m) !== JSON.stringify(r)) AI.db.doc(base + "/short/" + id).set(JSON.parse(JSON.stringify(m))).catch(function () {});
    });
    lsSet("short", JSON.stringify(SHORT));
  }
  function isSA(el) { return el.classList.contains("sa"); }
  function saText(id, q) { var d = SHORT[id]; return d && d.ans ? str(d.ans[q]) : ""; }
  function saCount(id) { var d = SHORT[id]; if (!d || !d.ans) return 0; return Object.keys(d.ans).filter(function (q) { return str(d.ans[q]).trim(); }).length; }
  function ansCount(id) { var st = QUIZ[id] || {}, a = st.answers || {}; return Object.keys(a).filter(function (k) { return a[k] && a[k] !== "-"; }).length + saCount(id); }
  function saPoints(el) { return Array.prototype.map.call(el.querySelectorAll(".sa-ref .tq-pts li"), function (li) { return li.textContent; }); }
  function renderSaFb(el, d, q) {
    var box = el.querySelector(".sa-fb"), btn = el.querySelector(".sa-grade"); if (!box) return;
    var fb = d.fb[q], h = "";
    if (fb && typeof fb === "object") {
      h = qaFbCore(fb, d.sc[q], { points: saPoints(el) });
      if (fb.ans != null && str(fb.ans).trim() !== str(d.ans[q]).trim()) h = "<p class=\"muted sa-stale\">你在批改之后修改过答案，下面是对修改前答案的批改，可以点“重新批改”。</p>" + h;
    }
    var old = d.prev.filter(function (p) { return p && p.ans && str(p.ans[q]).trim(); });
    if (old.length) h += "<details class=\"tr sa-prev\"><summary>以前的作答（" + old.length + " 次）</summary>" + old.slice().reverse().map(function (p) {
      var dt = new Date(p.ts), sc = p.sc && p.sc[q] != null ? "　得分 " + fmt(p.sc[q]) + " / " + QP : "";
      return "<p class=\"muted\">" + (dt.getMonth() + 1) + " 月 " + dt.getDate() + " 日" + sc + "</p><p class=\"en-ref\">" + esc(p.ans[q]) + "</p>";
    }).join("") + "</details>";
    box.innerHTML = h;
    if (btn) btn.textContent = fb ? "重新批改" : "请 AI 批改";
  }
  function gradeSA(btn) {
    var el = btn.closest(".qz"), sec = setOf(el), id = sec.dataset.set, q = el.dataset.q, d = SA(id), ans = str(d.ans[q]).trim(), gs = el.querySelector(".sa-gst");
    if (!ans) { gs.innerHTML = "<span class=\"errmsg\">先写下你的答案，再请 AI 批改。</span>"; return; }
    if (!AI.sample) return;
    var no = CUR.lesson ? CUR.lesson.no : "", stem = el.querySelector(".stem");
    var data = { q: stem ? stem.textContent.replace(/\s+/g, " ").trim() : "", points: saPoints(el), ref: (el.querySelector(".sa-ref .en-ref") || {}).textContent || "",
      paras: Array.prototype.map.call(sec.querySelectorAll(".rd-text .para"), function (p) { var o = p.querySelector(".orig"), n = p.querySelector(".pn span"); return { text: (n ? n.textContent + " " : "") + (o ? o.textContent : "") }; }) };
    if (!data.paras.length) data.paras = Array.prototype.map.call(el.querySelectorAll(".sa-ctx p"), function (p) { return { text: p.textContent }; });
    var what = sec.dataset.group === "课后作业" ? " 的课后作业简答题：根据课文用英文回答问题。" : " 课后阅读理解的简答题：根据文章用英文回答问题。";
    var prompt = qaPrompt({ ans: ans }, data).replace(/^[^\n]*/, "你是一位耐心、以鼓励为主的" + CO.subject + "老师。学生是" + CO.student + "，在做" + bookOf(no) + " " + LN(no) + what + "请按" + XN + "考试“" + EX.qa.title + "”题的标准批改，满分 " + QP + " 分。题目若是补全句子，学生用名词短语逐项填写即可，language 一项按用词和形式是否正确给分。");
    btn.disabled = true; gs.innerHTML = "<span class=\"busy\">AI 正在批改，通常需要半分钟到一分钟…</span>";
    AI.sample.json(prompt).then(function (res) {
      var o = res && typeof res === "object" ? res : {};
      var cl = function (x, m) { x = Number(x); return isFinite(x) ? half(Math.max(0, Math.min(m, x))) : null; };
      var fb = { points: cl(o.points, QR.points), evidence: cl(o.evidence, QR.evidence), language: cl(o.language, QR.language), summary: str(o.summary), tip: str(o.tip), revised: str(o.revised), ans: ans,
        hits: (Array.isArray(o.hits) ? o.hits : []).filter(function (x) { return x && typeof x === "object"; }).slice(0, 8).map(function (x) { return { point: Number(x.point) || 0, got: str(x.got), note: str(x.note) }; }),
        fixes: (Array.isArray(o.fixes) ? o.fixes : []).filter(function (x) { return x && typeof x === "object"; }).slice(0, 6).map(function (x) { return { yours: str(x.yours), better: str(x.better), note: str(x.note) }; }) };
      if (fb.points == null || fb.evidence == null || fb.language == null) throw { code: "invalid_json" };
      d = SA(id); d.fb[q] = fb; d.sc[q] = half(fb.points + fb.evidence + fb.language); d.at[q] = d.t[q] = Date.now();
      persistShort(id); gs.innerHTML = "";
    }).catch(function (e) {
      gs.innerHTML = "<span class=\"errmsg\">" + esc(errCopy(e)) + "</span>";
      if (hardOff(e)) aiOff();
    }).then(function () { btn.disabled = false; renderSet(sec); renderStats(); });
  }
  function mergeQuiz(l, r) {
    var newer = (l.updated || 0) > (r.updated || 0) ? l : r, out = JSON.parse(JSON.stringify(newer));
    out.wrong = {};
    [l.wrong || {}, r.wrong || {}].forEach(function (w) { Object.keys(w).forEach(function (k) { out.wrong[k] = Math.max(out.wrong[k] || 0, Number(w[k]) || 0); }); });
    var seen = {}, hist = [];
    (r.hist || []).concat(l.hist || []).forEach(function (h) { if (!h || seen[h.ts]) return; seen[h.ts] = 1; hist.push(h); });
    hist.sort(function (a, b) { return a.ts - b.ts; });
    out.hist = hist.slice(-20);
    return out;
  }
  function keysOf(el) { return str(el.dataset.key).split(/\s+/).filter(Boolean); }
  function qEls(sec) { return sec.querySelectorAll(".qz[data-q], .blank[data-q]"); }
  function setOf(el) { return el.closest("[data-set]"); }
  function isShown(sec, q, st) { return sec.dataset.mode === "instant" ? !!st.answers[q] : !!st.submitted; }
  function optText(el, o) {
    if (el.classList.contains("blank")) { var arr = str(el.dataset.opts).split("|"); return arr["ABCDE".indexOf(o)] || ""; }
    var b = el.querySelector('.opt[data-o="' + o + '"] .ot'); return b ? b.textContent : "";
  }
  function pendingFor(k) {
    var host = PARAS[k] && PARAS[k].el; if (!host) return false;
    var sec = setOf(host); if (!sec) return false;
    var st = QS(sec.dataset.set);
    if (PARAS[k].kind === "q") return !isShown(sec, host.dataset.q, st);
    return sec.dataset.mode === "submit" && !st.submitted;
  }
  function verdictHTML(el, st, q) {
    var keys = keysOf(el), a = st.answers[q];
    var ans = keys.map(function (k) { return k + " " + optText(el, k); }).join(" / ");
    if (!keys.length) return "<span class=\"v-flag\">本题存疑，不计分</span>" + (a && a !== "-" ? "　你选了 " + a + " " + esc(optText(el, a)) : "");
    if (!a || a === "-") return "<span class=\"v-seen\">" + (a === "-" ? "你直接看了答案" : "没有作答") + "</span>　正确答案：" + esc(ans);
    if (keys.indexOf(a) >= 0) return "<span class=\"v-ok\">✓ 答对了</span>　" + esc(a + " " + optText(el, a)) + (keys.length > 1 ? "（本题 " + esc(ans) + " 都算对）" : "");
    return "<span class=\"v-bad\">✗ 你选了 " + esc(a + " " + optText(el, a)) + "</span>　正确答案：" + esc(ans);
  }
  function renderSet(sec) {
    var id = sec.dataset.set, st = QS(id), mode = sec.dataset.mode;
    var total = 0, keyed = 0, answered = 0, right = 0, flagged = 0, wrongN = 0, saN = 0, saG = 0, saS = 0;
    qEls(sec).forEach(function (el) {
      var q = el.dataset.q, keys = keysOf(el), a = st.answers[q], show = isShown(sec, q, st);
      if (isSA(el)) {
        var sd = SA(id), txt = str(sd.ans[q]), has = !!txt.trim();
        total++; saN++; if (has) answered++;
        if (sd.sc[q] != null) { saG++; saS += Number(sd.sc[q]) || 0; }
        el.classList.toggle("shown", show);
        var ta = el.querySelector(".sa-in");
        if (ta && document.activeElement !== ta && ta.value !== txt) ta.value = txt;
        var swc = el.querySelector(".sa-wc"); if (swc) swc.textContent = has ? wordCount(txt) + " 词" : "";
        var sqx = el.querySelector(".qx"); if (sqx) sqx.hidden = !show;
        var sv = el.querySelector(".verdict");
        if (sv) sv.innerHTML = !show ? "" : sd.sc[q] != null ? "<span class=\"v-ok\">AI 批改：" + fmt(sd.sc[q]) + " / " + QP + " 分</span>　批改详情在下面" : has ? "<span class=\"v-seen\">已交卷</span>　对照下面的评分要点看看漏了哪些，也可以请 AI 批改" : "<span class=\"v-seen\">没有作答</span>　可以对照参考答案补写，再请 AI 批改";
        renderSaFb(el, sd, q);
        return;
      }
      var ok = keys.length > 0 && !!a && keys.indexOf(a) >= 0;
      total++; if (a && a !== "-") answered++;
      if (keys.length) { keyed++; if (show && ok) right++; } else flagged++;
      var ww = (st.wrong[q] || 0) > 0; if (ww) wrongN++;
      el.classList.toggle("was-wrong", ww);
      el.classList.toggle("shown", show);
      if (el.classList.contains("blank")) {
        el.dataset.ans = a && a !== "-" ? optText(el, a) : "";
        el.classList.toggle("filled", !!(a && a !== "-"));
        el.classList.toggle("ok", show && ok);
        el.classList.toggle("bad", show && !ok && keys.length > 0);
        el.classList.toggle("flag", show && !keys.length);
        el.dataset.fix = show && !ok && keys.length ? optText(el, keys[0]) : "";
        el.setAttribute("aria-label", "第 " + q + " 空" + (a && a !== "-" ? "，已选 " + optText(el, a) : "，未作答"));
        var x = sec.querySelector('.cz-x[data-q="' + q + '"]');
        if (x) { x.classList.toggle("was-wrong", ww); var v = x.querySelector(".verdict"); if (v) v.innerHTML = verdictHTML(el, st, q); }
      } else {
        el.querySelectorAll(".opt").forEach(function (b) {
          var o = b.dataset.o;
          b.classList.toggle("sel", a === o);
          b.classList.toggle("right", show && keys.indexOf(o) >= 0);
          b.classList.toggle("wrong", show && a === o && keys.indexOf(o) < 0);
          b.setAttribute("aria-pressed", a === o ? "true" : "false");
          b.disabled = show;
        });
        var qx = el.querySelector(".qx"); if (qx) qx.hidden = !show;
        var v2 = el.querySelector(".verdict"); if (v2) v2.innerHTML = show ? verdictHTML(el, st, q) : "";
        var sa = el.querySelector(".show-ans"); if (sa) sa.hidden = show;
        var wc = el.querySelector(".wcnt"); if (wc) wc.textContent = st.wrong[q] ? "错过 " + st.wrong[q] + " 次" : "";
      }
    });
    var exam = mode === "submit" && !st.submitted;
    sec.classList.toggle("submitted", !!st.submitted);
    sec.classList.toggle("exam", exam && EXAM);
    var czx = sec.querySelector(".cz-ex"); if (czx) czx.hidden = !st.submitted;
    var stat = sec.querySelector(".set-stat");
    if (stat) {
      var last = st.hist[st.hist.length - 1];
      stat.innerHTML = mode === "instant"
        ? "已做 <b>" + answered + "</b>/ " + total + (answered ? " · 答对 <b>" + right + "</b>" : "") + (wrongN ? " · 错题 " + wrongN : "")
        : st.submitted
          ? (keyed ? "得分 <b>" + right + "</b>/ " + keyed + (flagged ? "（另有 " + flagged + " 题存疑不计分）" : "") : "已交卷") +
            (saN ? (saG ? " · 简答已批改 " + saG + "/" + saN + " 题，得分 <b>" + fmt(saS) + "</b>/ " + saG * QP : " · 简答可对照参考答案，或请 AI 批改") : "") +
            (st.hist.length > 1 ? " · 第 " + st.hist.length + " 次交卷" : "")
          : "已答 <b>" + answered + "</b>/ " + total + (last && last.total ? " · 上次得分 " + last.right + "/" + last.total : "");
    }
    var sub = sec.querySelector(".set-submit"); if (sub) { sub.hidden = mode !== "submit" || !!st.submitted; if (!sub.classList.contains("armed")) sub.textContent = "交卷"; }
    var redo = sec.querySelector(".set-redo"); if (redo) redo.hidden = !(st.submitted || (mode === "instant" && Object.keys(st.answers).length));
    updDock(sec);
  }
  function renderSets() { if (CUR.view === "part") $("part-body").querySelectorAll("[data-set]").forEach(function (sec) { try { renderSet(sec); } catch (e) { try { console.error("[讲义] set", e); } catch (x) {} } }); }
  function chooseOpt(btn) {
    var el = btn.closest(".qz"), sec = setOf(el), id = sec.dataset.set, st = QS(id), q = el.dataset.q, o = btn.dataset.o;
    if (isShown(sec, q, st)) return;
    if (sec.dataset.mode === "instant") {
      st.answers[q] = o;
      var keys = keysOf(el);
      if (keys.length && keys.indexOf(o) < 0) st.wrong[q] = (st.wrong[q] || 0) + 1;
    } else {
      if (st.answers[q] === o) delete st.answers[q]; else st.answers[q] = o;
    }
    persistQuiz(id); renderSet(sec); renderStats();
    if (sec.dataset.mode === "submit" && st.answers[q]) autoNext(sec, el);
  }
  function submitSet(sec, btn) {
    var id = sec.dataset.set, st = QS(id), els = qEls(sec), miss = 0;
    els.forEach(function (el) { if (isSA(el)) { if (!saText(id, el.dataset.q).trim()) miss++; return; } var a = st.answers[el.dataset.q]; if (!a || a === "-") miss++; });
    if (miss && !btn.classList.contains("armed")) {
      btn.classList.add("armed"); btn.textContent = "还有 " + miss + " 题没答，再点一次交卷";
      setTimeout(function () { btn.classList.remove("armed"); btn.textContent = "交卷"; }, 4000);
      return;
    }
    btn.classList.remove("armed");
    var right = 0, keyed = 0;
    els.forEach(function (el) {
      var keys = keysOf(el), q = el.dataset.q, a = st.answers[q];
      if (!keys.length) return;
      keyed++;
      if (a && keys.indexOf(a) >= 0) right++; else st.wrong[q] = (st.wrong[q] || 0) + 1;
    });
    st.submitted = true; st.hist.push({ ts: Date.now(), right: right, total: keyed });
    if (st.hist.length > 20) st.hist = st.hist.slice(-20);
    persistQuiz(id); hideQpop(); renderSet(sec); renderStats();
    var list = sec.querySelector(".rq-list"); if (list) { list.scrollTop = 0; list.scrollLeft = 0; }
    var head = sec.querySelector(".set-stat"); if (head && !sec.classList.contains("rd")) head.scrollIntoView({ block: "nearest" });
  }
  var saRT = null;
  $("part-body").addEventListener("input", function (e) {
    var ta = e.target.closest && e.target.closest(".sa-in"); if (!ta) return;
    var el = ta.closest(".qz"), sec = setOf(el); if (!sec) return;
    var id = sec.dataset.set, q = el.dataset.q, d = SA(id);
    d.ans[q] = ta.value; d.t[q] = Date.now(); persistShort(id, true);
    var w = el.querySelector(".sa-wc"); if (w) w.textContent = ta.value.trim() ? wordCount(ta.value) + " 词" : "";
    var s2 = el.querySelector(".sa-st"); if (s2) s2.textContent = AI.db ? "已保存到账户" : "已保存在本机";
    clearTimeout(saRT); saRT = setTimeout(function () { renderSet(sec); renderStats(); }, 500);
  });
  function redoSet(sec) {
    var id = sec.dataset.set, st = QS(id);
    st.answers = {}; st.submitted = false;
    if (saCount(id)) {
      var sd = SA(id), now = Date.now();
      sd.prev.push({ ts: now, ans: JSON.parse(JSON.stringify(sd.ans)), sc: JSON.parse(JSON.stringify(sd.sc)) });
      if (sd.prev.length > 5) sd.prev = sd.prev.slice(-5);
      Object.keys(sd.ans).concat(Object.keys(sd.sc)).forEach(function (q) { sd.t[q] = now; });
      sd.ans = {}; sd.sc = {}; sd.fb = {}; sd.at = {};
      persistShort(id);
      sec.querySelectorAll(".sa-in").forEach(function (ta) { ta.value = ""; });
    }
    persistQuiz(id); renderSet(sec); renderStats();
    var list = sec.querySelector(".rq-list"); if (list) { list.scrollTop = 0; list.scrollLeft = 0; }
  }
  function showEvidence(btn) {
    var k = btn.dataset.ev, p = PARAS[k];
    if (p && p.ctx && !btn.closest(".hw-rd")) p = null;  // 简答题旁的段落只服务简答题；其他题的依据仍在侧边打开
    if (!p) {  // 这一段不在当前页（如课后作业）：在旁边打开这一段，并高亮依据句
      var pk = parseKey(k); if (pk) openPeek(pk.lesson, pk.n, btn.dataset.evt);
      return;
    }
    var r = findRange(p.orig, btn.dataset.evt);
    if (window.CSS && CSS.highlights && window.Highlight) { CSS.highlights.delete("seg"); if (r) CSS.highlights.set("seg", new Highlight(r)); }
    var mk = r ? r.startContainer.parentElement : p.el;
    (mk || p.el).scrollIntoView({ block: "center", behavior: "smooth" });
    p.orig.classList.add("flash"); setTimeout(function () { p.orig.classList.remove("flash"); }, 900);
  }
  $("part-body").addEventListener("click", function (e) {
    var t = e.target, b;
    if ((b = t.closest(".qz .opt"))) { chooseOpt(b); return; }
    if ((b = t.closest(".blank"))) { e.preventDefault(); openBlank(b); return; }
    if ((b = t.closest(".show-ans"))) {
      var el = b.closest(".qz"), sec = setOf(el), st = QS(sec.dataset.set);
      if (!st.answers[el.dataset.q]) { st.answers[el.dataset.q] = "-"; persistQuiz(sec.dataset.set); renderSet(sec); renderStats(); }
      return;
    }
    if ((b = t.closest(".set-submit"))) { submitSet(setOf(b), b); return; }
    if ((b = t.closest(".set-redo"))) {
      if (!b.classList.contains("armed")) { b.classList.add("armed"); var old = b.textContent; b.textContent = "清空本组作答，再点一次确认"; setTimeout(function () { b.classList.remove("armed"); b.textContent = old; }, 3500); return; }
      b.classList.remove("armed"); b.textContent = "重做本组"; redoSet(setOf(b)); return;
    }
    if ((b = t.closest(".sa-grade"))) { gradeSA(b); return; }
    if ((b = t.closest(".ev-btn"))) { showEvidence(b); return; }
    if ((b = t.closest(".ask-q"))) { var k = b.dataset.key; openAsk(baseFor(k, "", "题目", 100000, "")); return; }
    if ((b = t.closest(".rq-prev, .rq-next"))) { var lst = b.closest(".rd-q").querySelector(".rq-list"); lst.scrollBy({ left: (b.classList.contains("rq-next") ? 1 : -1) * lst.clientWidth, behavior: "smooth" }); return; }
    if ((b = t.closest(".hw-rd .qz"))) ctxFollow(b);
    if ((b = t.closest(".rq-exp"))) { var sc = setOf(b); sc.classList.toggle("dock-x"); b.textContent = sc.classList.contains("dock-x") ? "收起" : "展开"; return; }
  });

  /* cloze blank chooser */
  var qpop = $("qpop"), qpopFor = null;
  function hideQpop() { if (qpop.hidden) return; qpop.hidden = true; if (qpopFor) qpopFor.classList.remove("on"); qpopFor = null; }
  function openBlank(bl) {
    if (qpopFor === bl) { hideQpop(); return; }
    hideQpop(); hidePop(); hideHl();
    var sec = setOf(bl), id = sec.dataset.set, st = QS(id), q = bl.dataset.q;
    qpopFor = bl; bl.classList.add("on");
    qpop.innerHTML = "";
    if (st.submitted) {
      var x = sec.querySelector('.cz-x[data-q="' + q + '"]');
      qpop.className = "qpop qpop-x";
      qpop.innerHTML = x ? x.innerHTML : "";
      if (x) qpop.dataset.blk = x.dataset.blk;
      var tip = document.createElement("p"); tip.className = "qp-tip ai-only"; tip.textContent = "拖选解析里的词句，可以向 AI 提问并收入收录本。";
      qpop.appendChild(tip);
      if (x && AI.sample) {
        var ask = document.createElement("button"); ask.type = "button"; ask.className = "linkbtn"; ask.textContent = "问 AI 这一空";
        ask.addEventListener("click", function () { var k = x.dataset.blk; hideQpop(); openAsk(baseFor(k, "", "解析", 100000, "")); });
        qpop.appendChild(ask);
      }
      var more = document.createElement("button"); more.type = "button"; more.className = "linkbtn"; more.textContent = "在全部解析中查看";
      more.addEventListener("click", function () { hideQpop(); if (x) { x.scrollIntoView({ block: "center" }); x.classList.add("flash"); setTimeout(function () { x.classList.remove("flash"); }, 1200); } });
      qpop.appendChild(more);
    } else {
      qpop.className = "qpop";
      delete qpop.dataset.blk;
      var h = document.createElement("p"); h.className = "qp-h"; h.textContent = "第 " + q + " 空 · 选一个";
      qpop.appendChild(h);
      str(bl.dataset.opts).split("|").forEach(function (o, i) {
        var L = "ABCDE"[i], b = document.createElement("button"); b.type = "button"; b.className = "qp-o" + (st.answers[q] === L ? " sel" : "");
        b.innerHTML = "<b>" + L + "</b> <span class=\"en\">" + esc(o) + "</span>";
        b.addEventListener("click", function () {
          st.answers[q] = L; persistQuiz(id); hideQpop(); renderSet(sec); renderStats();
          var nx = sec.querySelector('.blank[data-q="' + (Number(q) + 1) + '"]');
          if (nx && !st.answers[nx.dataset.q]) setTimeout(function () { nx.focus({ preventScroll: true }); }, 0);
        });
        qpop.appendChild(b);
      });
      if (st.answers[q]) {
        var c = document.createElement("button"); c.type = "button"; c.className = "qp-clear"; c.textContent = "清除这一空";
        c.addEventListener("click", function () { delete st.answers[q]; persistQuiz(id); hideQpop(); renderSet(sec); renderStats(); });
        qpop.appendChild(c);
      }
    }
    qpop.hidden = false;
    placeNear(qpop, bl);
    var first = qpop.querySelector("button.sel, button"); if (first && !st.submitted) first.focus({ preventScroll: true });
  }
  window.addEventListener("scroll", function () {
    if (qpop.hidden || !qpopFor) return;
    var r = qpopFor.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) hideQpop(); else placeNear(qpop, qpopFor);
  }, { passive: true });

  /* reading: questions beside the passage (desktop) or docked at the bottom (phone) */
  var dockObs = null;
  function phone() { return window.matchMedia("(max-width: 760px)").matches; }
  function initDock(body) {
    if (dockObs) { dockObs.disconnect(); dockObs = null; }
    body.querySelectorAll(".rd .rq-list").forEach(function (lst) {
      lst.addEventListener("scroll", function () { updDock(setOf(lst)); }, { passive: true });
    });
    if (!("IntersectionObserver" in window)) return;
    dockObs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { var sec = en.target.closest(".rd"); sec.classList.toggle("dock", en.isIntersecting); if (en.isIntersecting) requestAnimationFrame(function () { updDock(sec); }); });
    }, { rootMargin: "-35% 0px -35% 0px" });
    body.querySelectorAll(".rd .rd-text").forEach(function (t) { dockObs.observe(t); });
  }
  function updDock(sec) {
    if (!sec || !sec.classList.contains("rd")) return;
    var lst = sec.querySelector(".rq-list"), pos = sec.querySelector(".rq-pos"); if (!lst || !pos) return;
    var n = lst.querySelectorAll(".qz").length;
    var ans = ansCount(sec.dataset.set);
    if (phone() && lst.scrollWidth > lst.clientWidth + 8) {
      var i = Math.min(n, Math.round(lst.scrollLeft / Math.max(1, lst.clientWidth)) + 1);
      pos.innerHTML = "第 <b>" + i + "</b>/" + n + " 题 · 已答 " + ans;
      if (sec.classList.contains("hw-rd")) ctxFollow(lst.querySelectorAll(".qz")[i - 1]);
    } else pos.innerHTML = n + " 道题 · 已答 <b>" + ans + "</b>";
  }
  // 课后作业简答题：点到或切到哪一题，左边就跳到这一题的相关段落
  function ctxFollow(q) {
    var sec = q.closest(".hw-rd"); if (!sec) return;
    var g = sec.querySelector(".ctx-grp[data-ctxq=\"" + q.dataset.q + "\"]"); if (!g || sec.dataset.ctxq === q.dataset.q) return;
    sec.dataset.ctxq = q.dataset.q;
    sec.querySelectorAll(".ctx-grp").forEach(function (x) { x.classList.toggle("cur", x === g); });
    var r = g.getBoundingClientRect(), top = phone() ? window.innerHeight * 0.55 : window.innerHeight;
    if (r.top < 56 || r.top > top * 0.6) g.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  $("part-body").addEventListener("focusin", function (e) { var q = e.target.closest && e.target.closest(".hw-rd .qz"); if (q) ctxFollow(q); });
  function autoNext(sec, el) {
    var lst = sec.querySelector(".rq-list");
    if (!lst || !phone() || lst.scrollWidth <= lst.clientWidth + 8) return;
    if (!el.nextElementSibling) return;
    setTimeout(function () { lst.scrollBy({ left: lst.clientWidth, behavior: "smooth" }); }, 350);
  }
  window.addEventListener("resize", function () { $("part-body").querySelectorAll(".rd").forEach(updDock); });

  /* exam mode & wrong-only filter */
  function syncExamBtn() { var b = $("toggle-exam"); b.textContent = "考试模式：" + (EXAM ? "开" : "关"); b.setAttribute("aria-pressed", EXAM ? "true" : "false"); b.title = CUR.part && CUR.part.kind === "tw" ? (EXAM ? "提交批改前不显示标注、讲解和参考译文；写作隐藏参考栏、显示倒计时" : "随时显示标注、讲解、参考译文和写作参考栏") : (EXAM ? "交卷前，阅读原文不显示标注、讲解和译文" : "交卷前也显示标注、讲解和译文"); }
  $("toggle-exam").addEventListener("click", function () { EXAM = !EXAM; lsSet("exam", EXAM ? "1" : "0"); syncExamBtn(); renderSets(); applyTwExam(); $("part-body").querySelectorAll(".para .steps").forEach(function (d) { d.open = !EXAM; }); CUR.keys.forEach(function (k) { try { renderPara(k); } catch (e) {} }); hidePop(); });
  $("progress").addEventListener("click", function (e) {
    var b = e.target.closest("#wrong-only"); if (!b) return;
    var body = $("part-body"), on = !body.classList.contains("wrong-only");
    body.classList.toggle("wrong-only", on); renderStats();
  });
  function setsOfPart(p) { return Object.keys(p.sets || {}); }
  function quizCount(p) {
    var done = 0, total = 0, wrong = 0;
    setsOfPart(p).forEach(function (id) {
      var st = QUIZ[id] || {};
      total += p.sets[id];
      done += ansCount(id);
      wrong += Object.keys(st.wrong || {}).filter(function (k) { return st.wrong[k] > 0; }).length;
    });
    return { done: done, total: total, wrong: wrong };
  }
  function quizLine(p) { var c = quizCount(p); return "做题 " + c.done + " / " + c.total + (c.wrong ? " · 错题 " + c.wrong : ""); }
  function renderPracticeStats() {
    var p = CUR.part, body = $("part-body"), groups = {};
    body.querySelectorAll("[data-set]").forEach(function (sec) {
      var g = sec.dataset.group || "其他", n = qEls(sec).length;
      var ans = ansCount(sec.dataset.set);
      if (!groups[g]) groups[g] = { a: 0, n: 0 };
      groups[g].a += Math.min(ans, n); groups[g].n += n;
    });
    var tdone = 0;
    CUR.keys.forEach(function (k) { var vs = S(k).versions, last = vs[vs.length - 1]; if (last && last.fb && (p.practice || []).indexOf(PARAS[k].n) >= 0) tdone++; });
    var c = quizCount(p), wo = body.classList.contains("wrong-only");
    $("progress").innerHTML = Object.keys(groups).map(function (g) { return "<span>" + esc(g) + "<b>" + groups[g].a + "</b>/ " + groups[g].n + "</span>"; }).join("") +
      "<span>推荐试译<b>" + tdone + "</b>/ " + (p.practice || []).length + " 段</span>" +
      "<span>错题<b>" + c.wrong + "</b>道</span>" +
      "<button type=\"button\" class=\"btn sm " + (wo ? "" : "ghost") + "\" id=\"wrong-only\" aria-pressed=\"" + wo + "\"" + (c.wrong || wo ? "" : " disabled") + ">" + (wo ? "显示全部题目" : "只看错题") + "</button>";
  }

  /* related lesson text, shown beside the exercise */
  var peekBox = $("peek");
  function closePeek() { if (peekBox) peekBox.hidden = true; }
  function openPeek(lesson, n, evt) {
    var p = partOf(lesson, n), k = pkey(lesson, n);
    if (!p || p.status !== "ready") return;
    $("pk-title").textContent = "相关正文 · " + LN(lesson) + " ¶" + n + " · " + p.title;
    var body = $("pk-body"); body.innerHTML = "<p class=\"load-msg\">正在加载……</p>";
    peekBox.hidden = false; hidePop(); hideSel();
    var loaded = FRAG[p.id] ? Promise.resolve(FRAG[p.id]) : fetch(p.file).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); });
    loaded.then(function (html) {
      FRAG[p.id] = html;
      var doc = new DOMParser().parseFromString("<div>" + html + "</div>", "text/html"), art = doc.getElementById(k);
      if (!art) { body.innerHTML = "<p class=\"empty\">没有找到这一段。</p>"; return; }
      var orig = art.querySelector(".orig"), zh = art.querySelector(".zh");
      orig.removeAttribute("data-hl");
      body.innerHTML = "<p class=\"" + orig.className + "\">" + orig.innerHTML + "</p><details class=\"tr\" open><summary>参考译文</summary><p class=\"zh\">" + (zh ? zh.innerHTML : "") + "</p></details>";
      var go2 = document.createElement("button"); go2.type = "button"; go2.className = "btn ghost sm"; go2.textContent = "去正文里看这一段";
      go2.addEventListener("click", function () { gotoPara(lesson, n); });
      body.appendChild(go2);
      if (evt && window.CSS && CSS.highlights && window.Highlight) {
        var r = findRange(body.querySelector(".orig") || body, evt);
        CSS.highlights.delete("seg"); if (r) { CSS.highlights.set("seg", new Highlight(r)); var mk = r.startContainer.parentElement; if (mk) mk.scrollIntoView({ block: "nearest" }); }
      }
    }).catch(function () { body.innerHTML = "<p class=\"empty\">没有加载出来，请稍后再试。</p>"; });
  }
  if (peekBox) $("pk-close").addEventListener("click", closePeek);
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a.pk-link[data-peek]"); if (!a) return;
    e.preventDefault();
    var pr = a.dataset.peek.split("|"); openPeek(+pr[0], +pr[1]);
  });

  /* ---------- translation & writing part ---------- */
  function applyTwExam() {
    var body = $("part-body");
    body.querySelectorAll(".essay-sec").forEach(function (sec) { sec.classList.toggle("w-exam", EXAM); });
    var t = $("w-timer"); if (t) t.hidden = !EXAM;
  }
  function renderTwStats() {
    var p = CUR.part, g = { e2c: [0, 0], c2e: [0, 0] }, sum = 0, done = 0, essay = null;
    CUR.keys.forEach(function (k) {
      var P = PARAS[k]; if (!P) return;
      var vs = S(k).versions, last = vs[vs.length - 1];
      if (P.dir === "essay") { essay = last; return; }
      var b = g[P.dir] || (g[P.dir] = [0, 0]); b[1]++;
      if (last && last.fb) { b[0]++; done++; sum += Number(last.fb.score) || 0; }
    });
    $("progress").innerHTML = "<span>英译汉<b>" + g.e2c[0] + "</b>/ " + g.e2c[1] + " 段</span><span>汉译英<b>" + g.c2e[0] + "</b>/ " + g.c2e[1] + " 段</span>" +
      "<span>作文<b>" + (essay && essay.fb ? fmt(essay.fb.score) + " 分" : essay ? "已交" : "未交") + "</b></span>" +
      "<span>翻译平均分<b>" + (done ? fmt(sum / done) : "—") + "</b></span>" + (function () { var c = stepCounts(); return c[1] ? "<span>关键词<b>" + c[0] + "</b>/ " + c[1] + "</span>" : ""; })();
  }
  var wTimer = { left: 0, iv: null };
  function wClock() { var c = $("w-clock"); if (!c) return; var m = Math.floor(wTimer.left / 60), s = wTimer.left % 60; c.textContent = m + ":" + (s < 10 ? "0" : "") + s; c.classList.toggle("low", wTimer.left <= 300); }
  function wStop() { if (wTimer.iv) clearInterval(wTimer.iv); wTimer.iv = null; var b = $("w-start"); if (b) b.textContent = wTimer.left > 0 ? "继续计时" : "开始计时"; }
  var FIND = null;
  function loadFind(lesson) {
    if (FIND && FIND.lesson === lesson) return FIND.p;
    var L = lessonByNo(lesson), out = [];
    var jobs = L.parts.filter(function (p) { return p.status === "ready" && p.file; }).map(function (p) {
      var got = FRAG[p.id] ? Promise.resolve(FRAG[p.id]) : fetch(p.file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
      return got.then(function (html) {
        FRAG[p.id] = html;
        var doc = new DOMParser().parseFromString("<div>" + html + "</div>", "text/html");
        doc.querySelectorAll("article.para").forEach(function (a) {
          var info = parseKey(a.dataset.key || a.id) || {}, o = a.querySelector(".orig"), z = a.querySelector(".zh");
          if (!info.n || !o || a.dataset.dir === "essay") return;
          out.push({ n: info.n, part: p, en: o.textContent.replace(/\s+/g, " ").trim(), zh: z ? z.textContent.replace(/\s+/g, " ").trim() : "" });
        });
      }).catch(function () {});
    });
    FIND = { lesson: lesson, p: Promise.all(jobs).then(function () { out.sort(function (a, b) { return a.n - b.n; }); return out; }) };
    return FIND.p;
  }
  function snip(t, q) {
    var i = t.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return null;
    var a = Math.max(0, i - 50), b = Math.min(t.length, i + q.length + 70);
    return (a ? "…" : "") + esc(t.slice(a, i)) + "<mark class=\"fm\">" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length, b)) + (b < t.length ? "…" : "");
  }
  function runFind() {
    var q = $("w-find").value.trim(), res = $("w-res");
    if (q.length < 2) { res.innerHTML = "<p class=\"empty\">至少输入两个字符。</p>"; return; }
    res.innerHTML = "<p class=\"empty\">正在查找……</p>";
    loadFind(CUR.part.lesson.no).then(function (list) {
      if ($("w-find").value.trim() !== q) return;
      var hits = [];
      list.forEach(function (r) { var s = snip(r.en, q) || snip(r.zh, q); if (s) hits.push([r, s]); });
      res.innerHTML = hits.length ? "<p class=\"empty\">找到 " + hits.length + " 段" + (hits.length > 40 ? "，显示前 40 段" : "") + "</p>" + hits.slice(0, 40).map(function (h) {
        return "<a href=\"#\" class=\"w-hit pk-link-like\" data-peek=\"" + h[0].part.lesson.no + "|" + h[0].n + "\"><b>¶" + h[0].n + "</b> <span class=\"w-pt\">" + esc(h[0].part.title) + "</span><span class=\"w-sn\">" + h[1] + "</span></a>";
      }).join("") : "<p class=\"empty\">没有找到包含“" + esc(q) + "”的段落，换个关键词试试。</p>";
    });
  }
  function initTw(body) {
    if (!CUR.part || CUR.part.kind !== "tw") return;
    applyTwExam();
    body.querySelectorAll(".w-tabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        body.querySelectorAll(".w-tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        body.querySelectorAll(".w-pane").forEach(function (pn) { pn.hidden = pn.dataset.wp !== b.dataset.wt; });
        if (b.dataset.wt === "find") { loadFind(CUR.part.lesson.no); setTimeout(function () { $("w-find").focus(); }, 0); }
      });
    });
    var ft; var fi = $("w-find");
    if (fi) fi.addEventListener("input", function () { clearTimeout(ft); ft = setTimeout(runFind, 250); });
    var sel = $("w-topic");
    if (sel) {
      ESSAY_TOPIC = lsGet(topicKey()) || "main";
      if (sel.querySelector('option[value="' + ESSAY_TOPIC + '"]')) sel.value = ESSAY_TOPIC; else ESSAY_TOPIC = sel.value;
      sel.addEventListener("change", function () { ESSAY_TOPIC = sel.value; lsSet(topicKey(), ESSAY_TOPIC); });
    }
    body.querySelectorAll(".essay-in").forEach(function (ta) {
      ta.addEventListener("input", function () { var w = $("wc-" + ta.dataset.key); if (w) w.textContent = wordCount(ta.value) + " 词"; });
    });
    wStop(); wTimer.left = essaySecs(); wClock(); $("w-msg").textContent = "";
    $("w-start").addEventListener("click", function () {
      if (wTimer.iv) { wStop(); return; }
      if (wTimer.left <= 0) wTimer.left = essaySecs();
      $("w-msg").textContent = ""; $("w-start").textContent = "暂停";
      wTimer.iv = setInterval(function () {
        wTimer.left--; wClock();
        if (wTimer.left <= 0) { wStop(); $("w-msg").textContent = "时间到！可以把这一句写完，再提交批改。"; }
      }, 1000);
    });
    $("w-reset").addEventListener("click", function () { wStop(); wTimer.left = essaySecs(); wClock(); $("w-msg").textContent = ""; $("w-start").textContent = "开始计时"; });
    syncTerms(body);
    body.querySelectorAll(".para .steps").forEach(function (d) { d.open = !EXAM; });
  }
  function syncTerms(body) {
    (body || $("part-body")).querySelectorAll(".term-add").forEach(function (b) {
      var has = VOCAB.some(function (v) { return v.sel === b.dataset.en && Number(v.lesson) === CUR.part.lesson.no; });
      b.textContent = has ? "已收录" : "收录"; b.disabled = has;
    });
  }
  $("part-body").addEventListener("click", function (e) {
    var b = e.target.closest(".term-add"); if (!b || b.disabled) return;
    var p = CUR.part, i = Number(b.dataset.i), key = b.dataset.key || "l" + p.lesson.no + "-tm-" + (i + 1);
    var wp = document.querySelector("#part-body .w-prompt"), base = wp ? Number(wp.dataset.n) + 0.5 : 126.5;
    var item = { id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: "expr", lesson: p.lesson.no, n: b.dataset.n ? Number(b.dataset.n) : base + i / 1000, label: b.dataset.label || "术语表", key: key, pos: 0,
      sel: b.dataset.en, src: b.dataset.label || "术语表", q: "", a: b.dataset.zh, ts: Date.now(),
      card: { kind: "expr", headword: b.dataset.en, meaning: b.dataset.zh, usage: "出处：" + LN(p.lesson.no) + " 翻译与写作 " + b.dataset.src, examples: [], collocations: [] } };
    VOCAB.push(item); persistVocab(item); renderBooks(); syncTerms();
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a.w-hit[data-peek]"); if (!a) return;
    e.preventDefault(); var pr = a.dataset.peek.split("|"); openPeek(+pr[0], +pr[1]);
  });

  /* ---------- C-E step-by-step: key terms and sentence skeletons ---------- */
  var STEPS = {};
  try { STEPS = JSON.parse(lsGet("steps") || "{}") || {}; } catch (e) { STEPS = {}; }
  function ST(k) { var s = STEPS[k]; if (!s || typeof s !== "object") s = STEPS[k] = {}; if (!s.kw) s.kw = {}; if (!s.sk) s.sk = {}; return s; }
  var stTimers = {};
  function persistSteps(k) {
    var s = ST(k); s.updated = Date.now();
    lsSet("steps", JSON.stringify(STEPS));
    if (!AI.db) return;
    clearTimeout(stTimers[k]);
    stTimers[k] = setTimeout(function () { AI.db.doc("study/" + AI.uid + "/steps/" + k).set(JSON.parse(JSON.stringify(ST(k)))).catch(function () {}); }, 600);
  }
  function normAns(t) {
    return str(t).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,;:!?"“”()（），。；：]/g, " ").replace(/\s+/g, " ").trim().replace(/^(the|a|an) /, "");
  }
  function matchAns(v, list) { var n = normAns(v); if (!n) return false; return str(list).split("|").some(function (a) { return a && normAns(a) === n; }); }
  function kwBox(el) { return el.closest(".kw"); }
  function paraKeyOf(el) { var a = el.closest(".para"); return a ? a.dataset.key : ""; }
  function renderKw(k, box) {
    var st = ST(k).kw[box.dataset.i] || {}, inp = box.querySelector(".kw-in"), res = box.querySelector(".kw-res"), v = box.querySelector(".kw-v");
    if (document.activeElement !== inp && st.v != null) inp.value = st.v;
    box.querySelector(".kw-hintbox").hidden = !st.h;
    var shown = st.c || st.a;
    res.hidden = !shown;
    box.classList.toggle("ok", !!st.ok); box.classList.toggle("near", !st.ok && !!st.n && !!st.c); box.classList.toggle("bad", !!st.c && !st.ok && !st.n);
    if (shown) v.innerHTML = st.ok ? "<span class=\"v-ok\">✓ 译对了</span>" : st.c && st.n ? "<span class=\"v-seen\">≈ 说得通，但不是最贴切的译法</span>" : st.c ? "<span class=\"v-bad\">✗ 和参考译法不一样</span>" + (AI.sample ? "　如果你觉得自己的译法也对，可以问 AI。" : "") : "<span class=\"v-seen\">你直接看了答案</span>";
    var used = []; if (st.h) used.push("看过提示"); if (st.a) used.push("看过答案");
    box.querySelector(".kw-used").textContent = used.join(" · ");
    var add = box.querySelector(".kw-add"), ref = box.querySelector(".kw-ref b").textContent;
    var has = VOCAB.some(function (x) { return x.sel === ref && x.key === k; });
    add.textContent = has ? "已收入表达本" : "收入表达本"; add.disabled = has;
  }
  function renderSk(k, box) {
    var st = ST(k).sk[box.dataset.i] || {}, ins = box.querySelectorAll(".sk-in");
    ins.forEach(function (inp, j) {
      if (document.activeElement !== inp && st.v && st.v[j] != null) inp.value = st.v[j];
      var checked = st.c || st.a, ok = st.r && st.r[j];
      inp.classList.toggle("ok", !!checked && !!ok); inp.classList.toggle("bad", !!st.c && !ok);
    });
    box.querySelector(".sk-res").hidden = !(st.ok || st.a);
    box.classList.toggle("ok", !!st.ok);
  }
  function renderSteps(k) {
    var el = PARAS[k] && PARAS[k].el; if (!el) return;
    var det = el.querySelector(".steps"); if (!det) return;
    var kws = det.querySelectorAll(".kw"), sks = det.querySelectorAll(".sk"), s = ST(k), nk = 0, ns = 0;
    kws.forEach(function (b) { renderKw(k, b); if ((s.kw[b.dataset.i] || {}).ok) nk++; });
    sks.forEach(function (b) { renderSk(k, b); if ((s.sk[b.dataset.i] || {}).ok) ns++; });
    var pg = $("stp-" + k); if (pg) pg.textContent = "关键词 " + nk + "/" + kws.length + " · 骨架 " + ns + "/" + sks.length;
    var card = $("mycard-" + k);
    if (card) {
      var rows = [];
      kws.forEach(function (b) {
        var st = s.kw[b.dataset.i]; if (!st || !(st.c || st.a)) return;
        var ref = b.querySelector(".kw-ref b").textContent, zh = b.querySelector(".kw-zh").textContent;
        rows.push("<li class=\"" + (st.ok ? "ok" : st.n ? "near" : "bad") + "\"><span class=\"mc-zh\">" + esc(zh) + "</span>" +
          (st.v ? "<span class=\"en mc-you\">" + esc(st.v) + "</span>" : "") + (st.ok ? "" : "<span class=\"en mc-ref\">参考 " + esc(ref) + "</span>") + "</li>");
      });
      card.hidden = !rows.length;
      card.innerHTML = rows.length ? "<p class=\"mc-h\">我的词汇卡</p><ul>" + rows.join("") + "</ul>" : "";
    }
  }
  function stepCounts() {
    var done = 0, total = 0;
    $("part-body").querySelectorAll(".para .steps").forEach(function (det) {
      var k = paraKeyOf(det), s = ST(k);
      det.querySelectorAll(".kw").forEach(function (b) { total++; if ((s.kw[b.dataset.i] || {}).ok) done++; });
    });
    return [done, total];
  }
  $("part-body").addEventListener("click", function (e) {
    var t = e.target, b, box, k, s, st;
    if ((b = t.closest(".kw-check, .kw-hint, .kw-show, .kw-add, .kw-ask, .kw-zh"))) {
      box = kwBox(b); k = paraKeyOf(box); s = ST(k); st = s.kw[box.dataset.i] || (s.kw[box.dataset.i] = {});
      var inp = box.querySelector(".kw-in"), src = box.dataset.src;
      if (PARAS[k] && window.CSS && CSS.highlights && window.Highlight) { var r = findRange(PARAS[k].orig, src); CSS.highlights.delete("seg"); if (r) CSS.highlights.set("seg", new Highlight(r)); }
      if (b.classList.contains("kw-zh")) { inp.focus(); return; }
      if (b.classList.contains("kw-check")) {
        st.v = inp.value.trim();
        if (!st.v) { box.querySelector(".kw-v").innerHTML = ""; inp.focus(); inp.placeholder = "先写下你的译法"; return; }
        st.c = true; st.ok = matchAns(st.v, box.dataset.ans); st.n = !st.ok && matchAns(st.v, box.dataset.near);
      } else if (b.classList.contains("kw-hint")) { st.h = true; }
      else if (b.classList.contains("kw-show")) { st.a = true; st.v = inp.value.trim(); }
      else if (b.classList.contains("kw-add")) {
        var ref = box.querySelector(".kw-ref b").textContent, zh = box.querySelector(".kw-zh").textContent, P = PARAS[k];
        var item = { id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: "expr", lesson: P.lesson, n: P.n, key: k, pos: posOf(k, src),
          sel: ref, src: "原文", q: "", a: zh, ts: Date.now(),
          card: { kind: "expr", headword: ref, meaning: zh, usage: box.querySelector(".kw-note").textContent, examples: [], collocations: [] } };
        VOCAB.push(item); persistVocab(item); renderBooks(); renderKw(k, box); return;
      } else if (b.classList.contains("kw-ask")) {
        var zh2 = box.querySelector(".kw-zh").textContent, ref2 = box.querySelector(".kw-ref b").textContent, mine = inp.value.trim();
        openAsk(baseFor(k, src, "原文", posOf(k, src), ""));
        send("原文中的「" + zh2 + "」，我译成了“" + (mine || "（还没写）") + "”，讲义的参考译法是“" + ref2 + "”。请判断我的译法在这段语境里是否可以接受，和参考译法相比有什么差别，再给一个例句。", "「" + zh2 + "」我译成 " + (mine || "（还没写）") + "，可以吗？", "default", "expr");
        return;
      }
      persistSteps(k); renderSteps(k); renderStats(); return;
    }
    if ((b = t.closest(".sk-check, .sk-show"))) {
      box = b.closest(".sk"); k = paraKeyOf(box); s = ST(k); st = s.sk[box.dataset.i] || (s.sk[box.dataset.i] = {});
      var ins = box.querySelectorAll(".sk-in");
      st.v = Array.prototype.map.call(ins, function (x) { return x.value.trim(); });
      if (b.classList.contains("sk-show")) st.a = true;
      else { st.c = true; st.r = Array.prototype.map.call(ins, function (x) { return matchAns(x.value, x.dataset.ans); }); st.ok = st.r.every(Boolean); }
      persistSteps(k); renderSteps(k); return;
    }
  });
  $("part-body").addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var inp = e.target.closest(".kw-in, .sk-in"); if (!inp) return;
    e.preventDefault();
    var btn = inp.classList.contains("kw-in") ? kwBox(inp).querySelector(".kw-check") : inp.closest(".sk").querySelector(".sk-check");
    btn.click();
  });
  function mergeSteps(l, r) { return (l.updated || 0) >= (r.updated || 0) ? l : r; }

  /* ---------- export & reconnect ---------- */
  $("sync-retry").addEventListener("click", function () { attempt = 0; connect(); });
  function stamp() { var d = new Date(); function p(x) { return (x < 10 ? "0" : "") + x; } return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()); }
  function exportJSON() {
    var paras = {};
    Object.keys(STATE).forEach(function (k) { if (hasWork(STATE[k])) paras[k] = STATE[k]; });
    return JSON.stringify({ app: "" + CO.title + "", exported: new Date().toISOString(), synced: storeMode === "db", paras: paras, vocab: VOCAB, marks: MARKS, quiz: QUIZ, steps: STEPS, tests: TESTS, cards: CARDS, hw: HWS, short: SHORT, scratch: SCR }, null, 2);
  }
  function exportMD() {
    var out = ["# " + CO.title + " · 收录本", "", "导出时间：" + new Date().toLocaleString(), ""];
    var keep = bookFilter; bookFilter = "all";
    Object.keys(BOOKS).forEach(function (kd) {
      var items = sorted(kd); if (!items.length) return;
      out.push("## " + BOOKS[kd] + "（" + items.length + " 条）", "");
      items.forEach(function (v) {
        var c = v.card || {};
        var head = c.headword || c.name || v.sel;
        var ipa = [c.ipa_uk ? "英 " + c.ipa_uk : "", c.ipa_us ? "美 " + c.ipa_us : "", c.ipa || ""].filter(Boolean).join("　");
        out.push("### " + head + (c.pos ? " *" + c.pos + "*" : "") + "　（" + LN(v.lesson) + " " + (v.label || "¶" + v.n) + "）");
        if (ipa) out.push(ipa);
        out.push("");
        [["本文含义", c.here], ["法律含义", c.legal], ["日常含义", c.general], ["含义", c.meaning], ["用法", c.usage], ["句式", c.formula], ["本文原句", c.source], ["拆解", c.breakdown], ["易混辨析", c.confusables], ["相关表达", c.related], ["翻译技巧", c.tip]]
          .forEach(function (r) { if (r[1]) out.push("- **" + r[0] + "**：" + r[1]); });
        if (c.collocations && c.collocations.length) out.push("- **常见搭配**：" + c.collocations.map(function (x) { return x.en + "（" + x.zh + "）"; }).join("；"));
        (c.examples || []).forEach(function (x) { out.push("- 例：" + x.en + "　" + x.zh); });
        if (!v.card) { out.push("- 选中：" + v.sel + "　提问：" + v.q, "", str(v.a)); }
        out.push("");
      });
    });
    if (MARKS.length) {
      out.push("## 我的批注（" + MARKS.length + " 条）", "");
      sortedMarks(MARKS).forEach(function (m) {
        var pt = PMAP[m.part];
        out.push("- 【" + HL[m.color] + "】" + (pt ? "" + LN(m.lesson) + " " + pt.title + " " : "") + (m.label || "") + "：" + m.text + (m.note ? "\n  - 批注：" + m.note : ""));
      });
      out.push("");
    }
    bookFilter = keep;
    return out.join("\n");
  }
  document.querySelectorAll("[data-export]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!AI.downloads) return;
      var isMd = b.dataset.export === "md", msg = $("exp-msg");
      AI.downloads.save({ filename: (isMd ? "" + CO.title + "-收录本-" : "" + CO.title + "-备份-") + stamp() + (isMd ? ".md" : ".json"), data: isMd ? exportMD() : exportJSON() })
        .then(function () { msg.textContent = "已导出"; })
        .catch(function (e) { var c = e && e.code; msg.textContent = c === "declined" ? "已取消导出" : c === "rate_limited" ? "请稍后再试" : "这次没导出成功，请再试一次"; });
    });
  });

  /* ---------- restore from a backup file (merge only: nothing here is deleted or overwritten) ---------- */
  var RS = null; // the backup read in, waiting for confirmation
  var RSN = [["paras", "试译（段落）"], ["vocab", "收录本条目"], ["marks", "批注"], ["quiz", "练习题组记录"], ["steps", "汉译英分步提示"], ["tests", "单元测 / 模拟测 / 专项练习"], ["cards", "闪卡进度"], ["hw", "课后作业"], ["short", "简答题作答与批改"], ["scratch", "临时精读材料"]];
  function jcopy(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function rsParse(txt) {
    var b;
    try { b = JSON.parse(String(txt).replace(/^﻿/, "")); } catch (e) { throw "读不出来：这不是有效的备份文件（JSON 格式不对）。请确认选的是“导出完整备份”得到的 .json 文件，而不是收录本 .md。"; }
    if (!isObj(b) || (b.app !== "" + CO.title + "" && !("paras" in b && "vocab" in b))) throw "这个文件不是“" + CO.title + "”的备份。";
    return {
      exported: str(b.exported), synced: b.synced,
      paras: isObj(b.paras) ? b.paras : {}, vocab: Array.isArray(b.vocab) ? b.vocab : [], marks: Array.isArray(b.marks) ? b.marks : [],
      quiz: isObj(b.quiz) ? b.quiz : {}, steps: isObj(b.steps) ? b.steps : {}, tests: Array.isArray(b.tests) ? b.tests : [],
      cards: isObj(b.cards) ? b.cards : {}, hw: isObj(b.hw) ? b.hw : {}, short: isObj(b.short) ? b.short : {}, scratch: Array.isArray(b.scratch) ? b.scratch : []
    };
  }
  function rsCount(b) {
    return {
      paras: Object.keys(b.paras).filter(function (k) { return parseKey(k) && hasWork(b.paras[k]); }).length,
      vocab: b.vocab.filter(function (v) { return v && v.id; }).length, marks: b.marks.filter(function (m) { return m && m.id && m.key; }).length,
      quiz: Object.keys(b.quiz).length, steps: Object.keys(b.steps).length, tests: b.tests.filter(function (t) { return t && t.id && Array.isArray(t.items); }).length,
      cards: Object.keys(b.cards).length, hw: Object.keys(b.hw).length, short: Object.keys(b.short).length, scratch: b.scratch.filter(function (r) { return isObj(r) && r.id && Array.isArray(r.paras); }).length
    };
  }
  // Merges the backup into what this page holds, with the same rules used when two devices meet. Returns what changed.
  function rsMerge(b) {
    var ch = { paras: [], vocab: [], marks: [], quiz: [], steps: [], tests: [], cards: [], hw: [], short: [], scratch: [] };
    var same = function (x, y) { return JSON.stringify(x) === JSON.stringify(y); };
    Object.keys(b.paras).forEach(function (k) {
      var v = b.paras[k]; if (!parseKey(k) || !isObj(v)) return;
      var r = { draft: str(v.draft), updated: Number(v.updated) || 0, versions: Array.isArray(v.versions) ? jcopy(v.versions) : [] };
      if (!hasWork(r)) return;
      var l = STATE[k], m = hasWork(l) ? mergePara(l, r) : r;
      if (l && same(l, m)) return;
      STATE[k] = m; lsSet(lsParaKey(k), JSON.stringify(m)); ch.paras.push(k);
    });
    var vById = {};
    VOCAB.forEach(function (v) { if (v && v.id) vById[v.id] = v; });
    b.vocab.forEach(function (r) {
      if (!isObj(r) || !r.id) return;
      var l = vById[r.id];
      if (!l) { var e = fixEntry(jcopy(r)); if (!e) return; VOCAB.push(e); vById[e.id] = e; ch.vocab.push(e); }
      else if (r.card && !l.card) { l.card = jcopy(r.card); ch.vocab.push(l); }
    });
    b.marks.forEach(function (r) {
      if (!isObj(r) || !r.id || !r.key || MDEL.indexOf(r.id) >= 0) return;
      var l = markById(r.id);
      if (!l) { MARKS.push(jcopy(r)); ch.marks.push(r.id); }
      else if ((r.upd || 0) > (l.upd || 0)) { MARKS[MARKS.indexOf(l)] = jcopy(r); ch.marks.push(r.id); }
    });
    Object.keys(b.quiz).forEach(function (id) {
      var r = b.quiz[id]; if (!isObj(r)) return;
      var l = QUIZ[id], m = l ? mergeQuiz(l, jcopy(r)) : jcopy(r);
      if (l && same(l, m)) return;
      QUIZ[id] = m; ch.quiz.push(id);
    });
    Object.keys(b.steps).forEach(function (id) {
      var r = b.steps[id]; if (!isObj(r)) return;
      var l = STEPS[id], m = l ? mergeSteps(l, jcopy(r)) : jcopy(r);
      if (l && same(l, m)) return;
      STEPS[id] = m; ch.steps.push(id);
    });
    b.tests.forEach(function (r) {
      if (!isObj(r) || !r.id || !Array.isArray(r.items) || (TCUR && TCUR.id === r.id)) return;
      var l = testById(r.id);
      if (!l) { TESTS.push(jcopy(r)); ch.tests.push(r.id); }
      else if ((r.updated || 0) > (l.updated || 0)) { TESTS[TESTS.indexOf(l)] = jcopy(r); ch.tests.push(r.id); }
    });
    Object.keys(b.cards).forEach(function (k) {
      var r = b.cards[k], l = CARDS[k]; if (!isObj(r)) return;
      if (!l || (r.ts || 0) > (l.ts || 0)) { CARDS[k] = jcopy(r); ch.cards.push(k); }
    });
    Object.keys(b.hw).forEach(function (k) {
      var r = b.hw[k], l = HWS[k]; if (!isObj(r)) return;
      if (!l || (r.updated || 0) > (l.updated || 0)) { HWS[k] = jcopy(r); ch.hw.push(k); }
    });
    Object.keys(b.short).forEach(function (id) {
      var r = b.short[id]; if (!isObj(r)) return;
      var l = SHORT[id], m = l ? mergeShort(l, jcopy(r)) : jcopy(r);
      if (l && same(l, m)) return;
      SHORT[id] = m; ch.short.push(id);
    });
    lsSet("vocab", JSON.stringify(VOCAB)); saveMarksLocal(); lsSet("quiz", JSON.stringify(QUIZ)); lsSet("steps", JSON.stringify(STEPS));
    saveTestsLocal(); lsSet("cards", JSON.stringify(CARDS)); lsSet("hw", JSON.stringify(HWS)); lsSet("short", JSON.stringify(SHORT));
    ch.scratch = scrMerge(b.scratch);
    return ch;
  }
  // Writes what changed to the account; when the account is not connected yet, the next connection uploads it (local newer wins there).
  function rsPush(ch) {
    if (!AI.db) return Promise.resolve(null);
    var base = "study/" + AI.uid, fail = 0, jobs = [];
    var put = function (path, body) { jobs.push(AI.db.doc(base + path).set(jcopy(body)).catch(function () { fail++; })); };
    ch.paras.forEach(function (k) { var s = STATE[k], info = parseKey(k); put("/para/" + k, { n: info.n, lesson: info.lesson, draft: s.draft, updated: s.updated, versions: s.versions }); });
    ch.vocab.forEach(function (v) { put("/vocab/" + v.id, v); });
    ch.marks.forEach(function (id) { var m = markById(id); if (m) put("/marks/" + id, m); });
    ch.quiz.forEach(function (id) { put("/quiz/" + id, QUIZ[id]); });
    ch.steps.forEach(function (id) { put("/steps/" + id, STEPS[id]); });
    ch.tests.forEach(function (id) { var t = testById(id); if (t) put("/tests/" + id, t); });
    if (ch.cards.length) put("/cards/all", { m: CARDS, updated: Date.now() });
    ch.hw.forEach(function (k) { put("/hw/" + k, HWS[k]); });
    ch.short.forEach(function (id) { put("/short/" + id, SHORT[id]); });
    ch.scratch.forEach(function (id) { var r = SCR.filter(function (x) { return x.id === id; })[0]; if (r) put("/scratch/" + id, r); });
    return Promise.all(jobs).then(function () { return fail; });
  }
  function rsMsg(t, cls) { var m = $("rs-msg"); m.textContent = t; m.className = "rs-msg" + (cls ? " " + cls : ""); }
  function rsReset() { RS = null; $("rs-preview").innerHTML = ""; $("rs-acts").hidden = true; $("rs-fname").textContent = ""; $("rs-file").value = ""; rsMsg(""); }
  function rsLoad(txt, name) {
    rsReset();
    try { RS = rsParse(txt); } catch (e) { rsMsg(typeof e === "string" ? e : "读不出来，请换一个文件再试。", "bad"); return; }
    if (name) $("rs-fname").textContent = name;
    var c = rsCount(RS), total = 0, dt = RS.exported ? new Date(RS.exported) : null;
    RSN.forEach(function (x) { total += c[x[0]]; });
    var when = dt && !isNaN(dt) ? dt.getFullYear() + "年" + hhmm(dt.getTime()) : "未知时间";
    $("rs-preview").innerHTML = "<p class=\"rs-head\">备份导出于 <b>" + esc(when) + "</b>，里面有：</p><table class=\"rs-table\"><tbody>" +
      RSN.map(function (x) { return "<tr><th>" + x[1] + "</th><td class=\"num\">" + c[x[0]] + "</td></tr>"; }).join("") + "</tbody></table>" +
      (RS.synced === false ? "<p class=\"rs-warn\">这份备份只含导出时那个浏览器里的内容。</p>" : "") +
      "<p class=\"rs-warn\">恢复后，备份里有、但你后来删掉的收录或批注会重新出现，需要的话再删一次即可。</p>";
    if (!total) { rsMsg("这份备份是空的，没有可以恢复的内容。", "bad"); RS = null; return; }
    $("rs-acts").hidden = false;
  }
  $("open-restore").addEventListener("click", function () { if (!$("drawer").hidden) closeDrawer(); rsReset(); $("restore").hidden = false; });
  $("rs-close").addEventListener("click", function () { $("restore").hidden = true; });
  $("rs-cancel").addEventListener("click", function () { rsReset(); });
  $("rs-file").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { rsLoad(rd.result, f.name); };
    rd.onerror = function () { rsMsg("这个文件读不出来，可以改用下面的“粘贴”方式。", "bad"); };
    rd.readAsText(f, "utf-8");
  });
  $("rs-read").addEventListener("click", function () { var t = $("rs-ta").value.trim(); if (!t) { rsMsg("先把备份内容粘贴进来。", "bad"); return; } rsLoad(t, ""); });
  $("rs-go").addEventListener("click", function () {
    if (!RS) return;
    var btn = this; btn.disabled = true;
    var ch;
    try { ch = rsMerge(RS); } catch (e) { btn.disabled = false; rsMsg("恢复时出错了，现在的记录没有受影响。请把备份文件发给 AI 看看。", "bad"); try { console.error("[讲义] restore", e); } catch (x) {} return; }
    var n = 0, parts = [];
    RSN.forEach(function (x) { var k = ch[x[0]].length; n += k; if (k) parts.push(x[1] + " " + k); });
    $("rs-acts").hidden = true; RS = null; $("rs-ta").value = "";
    try { route(); renderBooks(); } catch (e) {}
    if (!n) { btn.disabled = false; rsMsg("备份里的内容这里都已经有了，不需要补充。", "good"); return; }
    rsMsg("已补充：" + parts.join("，") + "。正在保存到账号…");
    rsPush(ch).then(function (fail) {
      btn.disabled = false;
      var head = "已补充：" + parts.join("，") + "。";
      if (fail == null) rsMsg(head + "已保存在本浏览器。", "good");
      else if (fail) rsMsg(head + "有 " + fail + " 条这次没存进账号，已保存在本浏览器，下次连上时会自动补传。", "good");
      else rsMsg(head + "已全部保存到账号。", "good");
    });
  });

  /* ---------- 临时精读：粘贴任意英文段落，AI 当场标注、讲解、给参考译文 ---------- */
  // 记录：[{id, title, src, ts, paras: [{n, text, marks: [{k, text, gloss}], zh, notes: [[类别, 内容]]}]}]，存在本浏览器（键 scratch），进备份。
  // 段落键 l0-p{n}：试译、批改、提问、高亮、收录都和讲义正文共用一套。
  var SCR = [];
  try { SCR = JSON.parse(lsGet("scratch") || "[]"); } catch (e) { SCR = []; }
  if (!Array.isArray(SCR)) SCR = [];
  SCR = SCR.filter(function (r) { return r && r.id && Array.isArray(r.paras); });
  var SCR_L = { id: "l0", no: 0, en: "临时精读", zh: "自选材料精读", ctx: "学生自选的课外英文材料，不是教材课文", parts: [], virtual: true };
  var SCR_P = { id: "l0-1", title: "临时精读", sub: "粘贴任意英文段落，AI 当场标注讲解", status: "ready", kind: "scratch", lesson: SCR_L, idx: 1, paras: [] };
  SCR_L.parts = [SCR_P]; LMAP.l0 = SCR_L; PMAP["l0-1"] = SCR_P;
  var SCR_MAX = 3000, SCR_PMAX = 8;
  var SCR_NK = { "术语": "t", "拉丁": "l", "句式": "s", "语法": "g", "搭配": "c", "词汇": "c", "结构": "p", "联系": "r" };
  function scrSave() { lsSet("scratch", JSON.stringify(SCR)); }
  function scrSync() { SCR_P.paras = []; SCR.forEach(function (r) { r.paras.forEach(function (p) { SCR_P.paras.push(p.n); }); }); }
  scrSync();
  function scrEn(s) { return esc(s).replace(/«(.+?)»/g, "<span class=\"en\">$1</span>"); }
  // 把 AI 给的标注放回原文：只认逐字出现在原文里、互不重叠的片段，其余丢掉（原文一个字也不改）
  function scrMarked(text, marks) {
    var used = [], out = "", pos = 0;
    (marks || []).forEach(function (m) {
      var t = str(m && m.text), k = str(m && m.k);
      if (!t || "tlsgc".indexOf(k) < 0 || k.length !== 1) return;
      var from = 0, at = -1;
      while ((at = text.indexOf(t, from)) >= 0) {
        var end = at + t.length, clash = used.some(function (u) { return at < u[1] && end > u[0]; });
        if (!clash) break;
        from = at + 1;
      }
      if (at >= 0) used.push([at, at + t.length, k, str(m.gloss)]);
    });
    used.sort(function (a, b) { return a[0] - b[0]; });
    used.forEach(function (u) {
      out += esc(text.slice(pos, u[0])) + "<span class=\"m " + u[2] + "\" tabindex=\"0\" role=\"button\" data-k=\"" + u[2] + "\" data-g=\"" + esc(u[3]) + "\">" + esc(text.slice(u[0], u[1])) + "</span>";
      pos = u[1];
    });
    return out + esc(text.slice(pos));
  }
  function scrNote(kind, body) {
    kind = str(kind);
    if (kind === "法理") return "<aside class=\"box law\"><h4>法理延伸</h4><div>" + scrEn(str(body)) + "</div></aside>";
    if (kind === "结构" && Array.isArray(body)) {
      return "<div class=\"note\"><span class=\"tag k-p\">结构</span><dl class=\"parse\">" + body.map(function (r) { return Array.isArray(r) ? "<dt>" + esc(r[0]) + "</dt><dd>" + scrEn(str(r[1])) + "</dd>" : ""; }).join("") + "</dl></div>";
    }
    var k = SCR_NK[kind]; if (!k) { kind = "讲解"; k = "c"; }
    return "<div class=\"note\"><span class=\"tag k-" + k + "\">" + esc(kind) + "</span><p>" + scrEn(str(body)) + "</p></div>";
  }
  function scrPara(p) {
    var k = pkey(0, p.n);
    return "<article class=\"para\" id=\"" + k + "\" data-key=\"" + k + "\" data-dir=\"e2c\">" +
      "<div class=\"pn\"><span aria-hidden=\"true\">¶" + p.n + "</span><span class=\"badge\" id=\"badge-" + k + "\" hidden></span></div>" +
      "<div class=\"main\"><p class=\"orig\" data-hl=\"" + k + "\" data-n=\"" + p.n + "\" data-label=\"¶" + p.n + "\">" + scrMarked(p.text, p.marks) + "</p>" +
      "<details class=\"try\" id=\"tryd-" + k + "\"><summary>我的试译</summary><textarea class=\"try-in\" id=\"try-" + k + "\" data-key=\"" + k + "\" rows=\"4\" placeholder=\"先自己译一遍，写完点“提交批改”，再展开参考译文对照。\"></textarea>" +
      "<div class=\"try-bar\"><span class=\"save\" id=\"save-" + k + "\"></span><button type=\"button\" class=\"btn sm ai-only grade\" id=\"grade-" + k + "\" data-key=\"" + k + "\">提交批改</button><button type=\"button\" class=\"btn sm ghost\" id=\"stop-" + k + "\" hidden>停止</button></div></details>" +
      "<div class=\"fb\" id=\"fb-" + k + "\"></div>" +
      "<details class=\"tr\"><summary>参考译文</summary><p class=\"zh\">" + esc(p.zh) + "</p></details>" +
      "<button type=\"button\" class=\"linkbtn ai-only ask-para\" data-key=\"" + k + "\">就本段提问</button></div>" +
      "<div class=\"notes\">" + (p.notes || []).map(function (x) { return Array.isArray(x) ? scrNote(x[0], x[1]) : ""; }).join("") + "</div></article>";
  }
  function scrItem(r) {
    var a = r.paras[0].n, b = r.paras[r.paras.length - 1].n;
    return "<section class=\"part scr-item\" id=\"scr-" + esc(r.id) + "\"><header class=\"part-h\"><p class=\"kicker\">临时精读 · " + hhmm(r.ts) + " · <span class=\"mono\">¶" + a + (b > a ? "–¶" + b : "") + "</span></p>" +
      "<h2>" + esc(r.title || "未命名材料") + "</h2><p class=\"intro\">" + (r.src ? "出处：" + esc(r.src) + "　" : "") +
      "<span class=\"scr-warn\">AI 现场生成，没有经过人工核对，讲解和译文可能有错。</span> <button type=\"button\" class=\"linkbtn scr-del\" data-id=\"" + esc(r.id) + "\">删除这份材料</button></p></header>" +
      r.paras.map(scrPara).join("") + "</section>";
  }
  function scrSplit(raw) {
    return str(raw).replace(/\r/g, "").split(/\n\s*\n/).map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(Boolean);
  }
  function scrPrompt(ps, title, src) {
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "导师。学生是" + CO.student + "，自己找来一段英文材料" + (title ? "（" + title + "）" : "") + (src ? "，出处：" + src : "") + "，想像精读教材课文一样精读它。请为每一段做标注、讲解和参考译文。",
      "",
      "【材料】（共 " + ps.length + " 段）",
      ps.map(function (p, i) { return "[" + (i + 1) + "] " + p; }).join("\n\n"),
      "",
      "要求：",
      "1. marks：从这一段原文里挑出值得讲的词句，每段 3 到 10 个。k 只能取 t（法律术语）、l（拉丁语或法律格言）、s（法律句式）、g（语法难点）、c（高频搭配）。text 必须逐字摘自原文（大小写、标点都一致），各条不要重叠。gloss 用中文写一两句（不超过 60 字），以“词条：释义”开头，术语给出规范中文译法。",
      "2. zh：这一段的参考译文，准确、通顺，符合中文法律文本的风格。",
      "3. notes：这一段的讲解，3 到 6 条，按重要性排列。每条是 [类别, 内容]，类别只能取：术语、拉丁、句式、语法、搭配、结构、法理。“结构”的内容是 [[\"主干\", \"…\"], [\"从句\", \"…\"]] 这样的列表，用来拆解长句；其余内容是中文字符串，引用英文时用 «» 括起来。“法理”讲背后的法律制度，可以联系中国法上相近的规定，但不确定的不要写。",
      "4. title：给这份材料起一个简短的中文标题（不超过 20 字）" + (title ? "；学生已经起了标题，照抄即可。" : "。"),
      "5. paras 与输入的段落一一对应，顺序相同，共 " + ps.length + " 项。",
      "",
      "只回复一个 JSON 对象，不要其他文字：{\"title\": \"...\", \"paras\": [{\"marks\": [{\"k\": \"t\", \"text\": \"原文片段\", \"gloss\": \"...\"}], \"zh\": \"...\", \"notes\": [[\"术语\", \"...\"], [\"结构\", [[\"主干\", \"...\"]]]]}]}"
    ].join("\n");
  }
  function scrFormHTML() {
    return "<section class=\"part scr-new\" id=\"scr-new\"><header class=\"part-h\"><p class=\"kicker\">临时精读</p><h2>粘贴一段英文，当场精读</h2>" +
      "<p class=\"intro\">课外读到的判决、论文、法条英译、真题材料都可以。AI 会逐句标注术语、句式和搭配，写讲解，给参考译文；之后可以和讲义正文一样试译、请 AI 批改、选中词句提问、收进收录本。内容由 AI 现场生成，没有经过人工核对，重要的地方请自己核实。</p></header>" +
      "<div class=\"scr-form\"><div class=\"scr-row\"><label>标题<input type=\"text\" id=\"scr-title\" maxlength=\"40\" placeholder=\"可不填，AI 会起一个\"></label><label>出处<input type=\"text\" id=\"scr-src\" maxlength=\"80\" placeholder=\"可不填，例如某判决书第 3 页\"></label></div>" +
      "<textarea id=\"scr-in\" rows=\"8\" lang=\"en\" spellcheck=\"false\" placeholder=\"把英文粘贴在这里。段与段之间空一行；最多 " + SCR_PMAX + " 段、" + SCR_MAX + " 个字符（约 500 词）。\"></textarea>" +
      "<div class=\"try-bar\"><span class=\"scr-cnt\" id=\"scr-cnt\"></span><button type=\"button\" class=\"btn ai-only\" id=\"scr-go\">开始精读</button><button type=\"button\" class=\"btn ghost\" id=\"scr-stop\" hidden>停止</button></div>" +
      "<p class=\"empty ai-off-only\">临时精读要用 AI，请先点右上角“AI 设置”填入 API key。</p><div id=\"scr-msg\"></div></div></section>";
  }
  var scrCtl = null;
  function showScratch() {
    showView("part"); CUR.lesson = SCR_L; CUR.part = SCR_P;
    crumbs([{ text: "临时精读" }]);
    $("part-head").innerHTML = "<div><div class=\"head-ic\">" + tile("scroll-text") + "</div><p class=\"eyebrow\">" + esc(CO.title) + " · 临时精读</p><h1>临时精读</h1><p class=\"zh-title\">粘贴任意英文段落，AI 当场逐句标注、讲解，给参考译文</p></div>";
    PARAS = {}; CUR.keys = [];
    $("progress").innerHTML = PROG_HTML; $("progress").classList.remove("pq");
    $("toggle-exam").hidden = true;
    var body = $("part-body");
    body.classList.remove("wrong-only");
    syncExamBtn();
    scrSync();
    var list = SCR.slice().sort(function (a, b) { return b.ts - a.ts; });
    var toc = "<li><a href=\"#\" data-scroll=\"scr-new\"><span class=\"mono\">新</span>粘贴新材料</a></li>" + list.map(function (r) {
      return "<li><a href=\"#\" data-scroll=\"scr-" + esc(r.id) + "\"><span class=\"mono\">¶" + r.paras[0].n + "</span>" + esc(r.title || "未命名材料") + "</a></li>";
    }).join("");
    body.innerHTML = "<template class=\"toc\">" + toc + "</template>" + scrFormHTML() + list.map(scrItem).join("") +
      (list.length ? "" : "<p class=\"load-msg\">还没有精读过的材料。</p>");
    initPart(SCR_P);
    var ta = $("scr-in"), cnt = function () { var n = ta.value.length, ps = scrSplit(ta.value).length; $("scr-cnt").textContent = n ? ps + " 段 · " + n + " / " + SCR_MAX + " 字符" : ""; $("scr-cnt").className = "scr-cnt" + (n > SCR_MAX || ps > SCR_PMAX ? " errmsg" : ""); };
    var dr = lsGet("scratch-draft"); if (dr) ta.value = dr;
    cnt();
    ta.addEventListener("input", function () { lsSet("scratch-draft", ta.value); cnt(); });
    $("scr-go").addEventListener("click", scrRun);
    $("scr-stop").addEventListener("click", function () { if (scrCtl) scrCtl.abort(); });
    body.querySelectorAll(".scr-del").forEach(function (b) { b.addEventListener("click", function () { scrDelete(b.dataset.id); }); });
    if (!pendingScroll) window.scrollTo(0, 0);
  }
  function scrMsg(h, cls) { var m = $("scr-msg"); if (m) { m.innerHTML = h; m.className = cls || ""; } }
  function scrRun() {
    var raw = $("scr-in").value, ps = scrSplit(raw), title = $("scr-title").value.trim(), src = $("scr-src").value.trim();
    if (!ps.length) { scrMsg("<p class=\"errmsg\">先把英文粘贴进来。</p>"); return; }
    if (raw.length > SCR_MAX || ps.length > SCR_PMAX) { scrMsg("<p class=\"errmsg\">太长了：最多 " + SCR_PMAX + " 段、" + SCR_MAX + " 个字符。可以分几次精读。</p>"); return; }
    if (!/[A-Za-z]{3,}/.test(raw)) { scrMsg("<p class=\"errmsg\">没有找到英文。临时精读是给英文材料用的。</p>"); return; }
    if (!AI.sample) { scrMsg("<p class=\"errmsg\">临时精读要用 AI，请先点右上角“AI 设置”填入 API key。</p>"); return; }
    var go = $("scr-go"), stop = $("scr-stop");
    go.disabled = true; stop.hidden = false;
    scrMsg("<p class=\"busy\">AI 正在精读这 " + ps.length + " 段，通常需要半分钟到两分钟…</p>");
    scrCtl = typeof AbortController === "function" ? new AbortController() : null;
    AI.sample.json(scrPrompt(ps, title, src), scrCtl ? { signal: scrCtl.signal } : undefined).then(function (res) {
      var out = res && Array.isArray(res.paras) ? res.paras : [];
      if (!out.length) throw { code: "invalid_json" };
      var n0 = 0; SCR.forEach(function (r) { r.paras.forEach(function (p) { if (p.n > n0) n0 = p.n; }); });
      var rec = { id: "s" + Date.now().toString(36), title: title || str(res.title).slice(0, 40), src: src, ts: Date.now(), paras: [] };
      ps.forEach(function (text, i) {
        var o = out[i] && typeof out[i] === "object" ? out[i] : {};
        rec.paras.push({ n: n0 + i + 1, text: text,
          marks: (Array.isArray(o.marks) ? o.marks : []).filter(function (m) { return m && typeof m === "object"; }).slice(0, 14).map(function (m) { return { k: str(m.k), text: str(m.text), gloss: str(m.gloss) }; }),
          zh: str(o.zh), notes: (Array.isArray(o.notes) ? o.notes : []).filter(Array.isArray).slice(0, 8) });
      });
      SCR.push(rec); scrSave();
      lsSet("scratch-draft", "");
      pendingScroll = "scr-" + rec.id;
      showScratch();
    }).catch(function (e) {
      go.disabled = false; stop.hidden = true;
      scrMsg(e && e.code === "cancelled" ? "<p class=\"muted\">已停止。</p>" : "<p class=\"errmsg\">" + esc(errCopy(e)) + "</p>");
      if (hardOff(e)) aiOff();
    }).then(function () { scrCtl = null; });
  }
  function scrDelete(id) {
    var r = SCR.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    if (!window.confirm("删除“" + (r.title || "未命名材料") + "”？这份材料的标注、讲解、试译和批改都会删掉，收录本里的条目保留。")) return;
    r.paras.forEach(function (p) { var k = pkey(0, p.n); delete STATE[k]; try { localStorage.removeItem(KEY + lsParaKey(k)); } catch (e) {} });
    SCR = SCR.filter(function (x) { return x.id !== id; }); scrSave();
    showScratch();
  }
  function scrMerge(list) {
    var ch = [], byId = {};
    SCR.forEach(function (r) { byId[r.id] = r; });
    (list || []).forEach(function (r) {
      if (!isObj(r) || !r.id || !Array.isArray(r.paras) || byId[r.id]) return;
      var c = jcopy(r), used = {}, top = 0;
      SCR.forEach(function (x) { x.paras.forEach(function (p) { used[p.n] = 1; if (p.n > top) top = p.n; }); });
      // 两个浏览器各自做过临时精读时段号可能重复：重复的这份改用新段号（它在原浏览器里的试译不随之搬过来）
      if (c.paras.some(function (p) { return used[p.n]; })) c.paras.forEach(function (p) { p.n = ++top; });
      SCR.push(c); byId[c.id] = c; ch.push(c.id);
    });
    if (ch.length) { scrSave(); scrSync(); }
    return ch;
  }

  /* ---------- boot ---------- */
  /* ---------- unit tests & mock exam ---------- */
  // record: {id, kind unit|mock, lesson, lessons, mode practice|exam, minutes, started, finished, abandoned, items:[{t term|qa|tr, lesson, id, ans, sc, max, fb, at}], updated}
  var TESTS = [];
  try { TESTS = JSON.parse(lsGet("tests") || "[]"); } catch (e) { TESTS = []; }
  if (!Array.isArray(TESTS)) TESTS = [];
  TESTS = TESTS.filter(function (t) { return t && t.id && Array.isArray(t.items); });
  var BANK = {}, BANKP = {}, TCUR = null, tTick = null, tGrading = {};
  var TSPEC = { unit: EX.unit, mock: { core: EX.terms.core, ext: EX.terms.ext, qa: EX.qa.n, tr: EX.trans.n, minutes: EX.minutes },
    "drill-term": { core: 14, ext: 6, qa: 0, tr: 0, minutes: 15 }, "drill-qa": { core: 0, ext: 0, qa: 3, tr: 0, minutes: 75 }, "drill-tr": { core: 0, ext: 0, qa: 0, tr: 3, minutes: 60 } };
  var DRILLN = { term: ["术语快练", "20 道术语英译汉"], qa: ["问答专项", "3 道" + EX.qa.title], tr: ["翻译专项", "3 段" + EX.trans.title] };
  var TSUG = { term: 1, qa: 25, tr: 20 }; // 建议用时（分钟）：术语每题、问答每题、翻译每段，按限时等比例缩放
  var TMAX = { term: 1, qa: QP, tr: TP };
  var TSEC = { term: ["一、" + EX.terms.title, "每题 1 分"], qa: ["二、" + EX.qa.title, "根据课文段落用英文回答，每题 " + QP + " 分"], tr: ["三、" + EX.trans.title, "每段 " + TP + " 分"] };
  var TAGN = { hw: LBL.hw, ppt: LBL.ppt, lt: LBL.lt, "case": LBL["case"] };

  function saveTestsLocal() { lsSet("tests", JSON.stringify(TESTS)); }
  var tchains = {}, tsaveT = {};
  function persistTest(t, soon) {
    t.updated = Date.now(); saveTestsLocal();
    if (!AI.db) return;
    clearTimeout(tsaveT[t.id]);
    var run = function () {
      var ref = AI.db.doc("study/" + AI.uid + "/tests/" + t.id), body = JSON.parse(JSON.stringify(t));
      tchains[t.id] = (tchains[t.id] || Promise.resolve()).then(function () { return ref.set(body); }).catch(function () {});
    };
    if (soon) tsaveT[t.id] = setTimeout(run, 1500); else run();
  }
  function mergeTestDocs(base, docs) {
    var byId = {};
    docs.forEach(function (d) { if (d.data && d.data.id && Array.isArray(d.data.items)) byId[d.data.id] = d.data; });
    var out = {};
    TESTS.forEach(function (t) { out[t.id] = t; });
    Object.keys(byId).forEach(function (id) { var l = out[id], r = byId[id]; if (!l || (r.updated || 0) > (l.updated || 0)) out[id] = r; });
    TESTS = Object.keys(out).map(function (k) { return out[k]; });
    TESTS.forEach(function (t) {
      var r = byId[t.id];
      if (!r || (t.updated || 0) > (r.updated || 0)) AI.db.doc(base + "/tests/" + t.id).set(JSON.parse(JSON.stringify(t))).catch(function () {});
    });
    saveTestsLocal();
  }
  function testById(id) { for (var i = 0; i < TESTS.length; i++) if (TESTS[i].id === id) return TESTS[i]; return null; }
  function bankLessons() { return LESSONS.filter(function (L) { return !!L.bank; }); }
  // 模拟测（含专项练习、纸质试卷）与术语总复习的范围：有题库、且没标 offExam 的课（示范课标了 offExam，只做单元测）；
  // 除示范课外还没有任何题库时，退回到全部有题库的课，好让刚开始用的人也能试模拟测。
  function examLessons() { var b = bankLessons(), e = b.filter(function (L) { return !L.offExam; }); return e.length ? e : b; }
  function loadBank(L) {
    if (!L || !L.bank) return Promise.reject(new Error("no bank"));
    if (BANK[L.no]) return Promise.resolve(BANK[L.no]);
    if (!BANKP[L.no]) BANKP[L.no] = fetch(L.bank).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function (b) {
      b.map = {};
      [["terms", "term"], ["qa", "qa"], ["trans", "tr"]].forEach(function (k) { b[k[0]].forEach(function (x) { x.type = k[1]; x.L = L.no; b.map[x.id] = x; }); });
      Object.keys(b.alias || {}).forEach(function (k) { if (!b.map[k] && b.map[b.alias[k]]) b.map[k] = b.map[b.alias[k]]; });
      BANK[L.no] = b; return b;
    }).catch(function (e) { BANKP[L.no] = null; throw e; });
    return BANKP[L.no];
  }
  function dataOf(it) { var b = BANK[it.lesson]; return b ? b.map[it.id] : null; }
  function tScore(t) {
    var s = 0, m = 0, pend = 0, sec = {};
    t.items.forEach(function (it) {
      var x = sec[it.t] || (sec[it.t] = { s: 0, m: 0, pend: 0 });
      m += it.max; x.m += it.max;
      if (it.sc != null) { s += it.sc; x.s += it.sc; } else { pend++; x.pend++; }
    });
    return { s: s, m: m, pend: pend, sec: sec };
  }
  function isWrongR(type, r) { return r != null && (type === "term" ? r < 1 : r < 0.6); }
  function itemStats() {
    var st = {};
    TESTS.slice().sort(function (a, b) { return (a.started || 0) - (b.started || 0); }).forEach(function (t) {
      t.items.forEach(function (it) {
        if (it.sc == null) return;
        var k = it.lesson + "|" + it.id, s = st[k] || (st[k] = { n: 0, type: it.t, lesson: it.lesson, id: it.id });
        s.n++; s.last = it.sc / it.max; s.ans = it.ans; s.test = t.id; s.ts = it.at || t.started; s.fb = it.fb;
      });
    });
    return st;
  }
  function wrongList(lessons) {
    var st = itemStats();
    return Object.keys(st).map(function (k) { return st[k]; }).filter(function (s) { return lessons.indexOf(s.lesson) >= 0 && isWrongR(s.type, s.last); })
      .sort(function (a, b) { return b.ts - a.ts; });
  }
  function drawItems(spec, lessons, wrongFirst) {
    // 按课分配：术语每课平均分（余数随机给），大题（问答 + 翻译）每课至少一道、最多 ceil(总数/课数) 道；同一课的问答和翻译不出自同一段落
    var st = itemStats(), recent = {};
    TESTS.slice().sort(function (a, b) { return (b.started || 0) - (a.started || 0); }).slice(0, 2).forEach(function (t) { t.items.forEach(function (it) { recent[it.lesson + "|" + it.id] = 1; }); });
    function wOf(x) {
      var key = x.lesson + "|" + x.id, s = st[key], w = x.w || 1;
      if (!s) w *= 2; else if (isWrongR(x.type, s.last)) w *= wrongFirst ? 60 : 3; else if (s.last >= 0.9) w *= 0.6;
      if (recent[key] && !(wrongFirst && s && isWrongR(x.type, s.last))) w *= 0.25;
      return w;
    }
    function pick(pool, k, skip) {
      var keyed = pool.filter(function (x) { return !skip || !skip(x); }).map(function (x) { return { x: x, k: Math.pow(Math.random(), 1 / wOf(x)) }; });
      keyed.sort(function (a, b) { return b.k - a.k; });
      return keyed.slice(0, k).map(function (o) { return o.x; });
    }
    function pool(no, kind) {
      var b = BANK[no]; if (!b) return [];
      var src = kind === "qa" ? b.qa : kind === "tr" ? b.trans : b.terms.filter(function (x) { return (x.lv === "c") === (kind === "core"); });
      return src.map(function (x) { return { type: kind === "core" || kind === "ext" ? "term" : kind, lesson: no, id: x.id, w: x.w, keys: (x.paras || []).map(function (p) { return p.key; }) }; });
    }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var r = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[r]; a[r] = t; } return a; }
    var Ls = lessons.filter(function (no) { return BANK[no]; }), nL = Ls.length || 1;
    // terms
    var nT = spec.core + spec.ext, extShare = nT ? spec.ext / nT : 0, per = {}, order = shuffle(Ls);
    Ls.forEach(function (no) { per[no] = Math.floor(nT / nL); });
    for (var r = 0; r < nT - Math.floor(nT / nL) * nL; r++) per[order[r]]++;
    var terms = [], extLeft = spec.ext;
    shuffle(Ls).forEach(function (no, idx) {
      var k = per[no]; if (!k) return;
      var e = idx === Ls.length - 1 ? Math.min(k, extLeft) : Math.min(k, extLeft, Math.round(k * extShare));
      extLeft -= e;
      var got = pick(pool(no, "core"), k - e), ex = pick(pool(no, "ext"), e);
      if (ex.length < e) { var used = {}; got.forEach(function (x) { used[x.id] = 1; }); got = got.concat(pick(pool(no, "core"), e - ex.length, function (x) { return used[x.id]; })); }
      terms = terms.concat(got, ex);
    });
    terms = shuffle(terms);
    // big items
    var cnt = {}; Ls.forEach(function (no) { cnt[no] = 0; });
    var cap = Math.ceil((spec.qa + spec.tr) / nL);
    function lessonsFor(k) {
      var out = [], cands = shuffle(Ls);
      for (var i = 0; i < k; i++) {
        var free = cands.filter(function (no) { return out.indexOf(no) < 0 && cnt[no] < cap; });
        if (!free.length) free = cands.filter(function (no) { return cnt[no] < cap; });
        if (!free.length) free = cands;
        var min = Math.min.apply(null, free.map(function (no) { return cnt[no]; }));
        var no = free.filter(function (x) { return cnt[x] === min; })[0];
        out.push(no); cnt[no]++;
      }
      return out;
    }
    var usedKeys = {}, usedIds = {};
    function bigFor(kind, k) {
      var res = [];
      lessonsFor(k).forEach(function (no) {
        var x = pick(pool(no, kind), 1, function (y) { return usedIds[y.lesson + "|" + y.id] || y.keys.some(function (kk) { return usedKeys[kk]; }); })[0]
          || pick(pool(no, kind), 1, function (y) { return usedIds[y.lesson + "|" + y.id]; })[0];
        if (!x) return;
        usedIds[x.lesson + "|" + x.id] = 1; x.keys.forEach(function (kk) { usedKeys[kk] = 1; }); res.push(x);
      });
      return res;
    }
    var qa = bigFor("qa", spec.qa), tr = bigFor("tr", spec.tr);
    return terms.concat(qa, tr);
  }
  function setItems(no, setNo) {
    // 固定套题：题目由生成器按重点排好（bank.sets），术语的出现顺序每次打乱
    var b = BANK[no], st = b && (b.sets || [])[setNo - 1]; if (!st) return null;
    var its = st.items.filter(function (x) { return b.map[x.id]; }).map(function (x) { return { type: x.t, lesson: no, id: x.id }; });
    var tm = its.filter(function (x) { return x.type === "term"; });
    for (var i = tm.length - 1; i > 0; i--) { var r = Math.floor(Math.random() * (i + 1)), t = tm[i]; tm[i] = tm[r]; tm[r] = t; }
    return tm.concat(its.filter(function (x) { return x.type === "qa"; }), its.filter(function (x) { return x.type === "tr"; }));
  }
  function setsOf(L) { var b = L && BANK[L.no]; return b && b.sets || []; }
  function newTest(kind, lessonNo, mode, minutes, wrongFirst, drill, drillLessons, setNo) {
    var lessons = kind === "unit" ? [lessonNo] : kind === "drill" && drillLessons && drillLessons.length ? drillLessons : examLessons().map(function (L) { return L.no; });
    return Promise.all(lessons.map(function (no) { return loadBank(lessonByNo(no)); })).then(function () {
      var fixed = setNo ? setItems(lessonNo, setNo) : null; if (!fixed) setNo = 0;
      var items = fixed || drawItems(TSPEC[kind === "drill" ? "drill-" + drill : kind], lessons, wrongFirst), now = Date.now();
      var t = { id: "T" + now.toString(36) + Math.random().toString(36).slice(2, 5), kind: kind, lesson: kind === "unit" ? lessonNo : 0, lessons: lessons, mode: mode,
        minutes: minutes, started: now, finished: 0, abandoned: false, wrongFirst: !!wrongFirst, updated: now,
        items: items.map(function (x) { return { t: x.type, lesson: x.lesson, id: x.id, ans: "", sc: null, max: TMAX[x.type], fb: null, at: 0 }; }) };
      if (drill) t.drill = drill;
      if (setNo) { t.set = setNo; t.wrongFirst = false; }
      TESTS.push(t); persistTest(t); go("t/" + t.id);
    });
  }
  function testsFor(kind, no) { return TESTS.filter(function (t) { return t.kind === kind && (kind !== "unit" || t.lesson === no); }).sort(function (a, b) { return b.started - a.started; }); }
  function testLocked() { return CUR.view === "test" && TCUR && TCUR.mode === "exam" && !TCUR.finished; }
  function stopTick() { if (tTick) clearInterval(tTick); tTick = null; }
  function dur(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + " 小时 " + (m % 60) + " 分" : m + " 分钟"; }
  function testPartFor(key) {
    var i = parseKey(key); if (i) { var p = partOf(i.lesson, i.n); if (p) return p; }
    var m = /^l(\d+)-/.exec(key), L = m && lessonByNo(+m[1]);
    return L ? (reviewPart(L) || L.parts[L.parts.length - 1]) : null;
  }
  function reviewPart(L) { return L ? L.parts.filter(function (p) { return p.kind === "review"; })[0] || null : null;
  }
  function tagChips(tags) { return str(tags).split(/\s+/).filter(function (x) { return TAGN[x]; }).map(function (x) { return "<span class=\"t-tag tg-" + x + "\">" + TAGN[x] + "</span>"; }).join(""); }
  function srcN(src) { var m = /¶(\d+)/.exec(str(src)); return m ? +m[1] : 0; }

  /* test home: #test-l7 and #mock */
  function showTestHome(L) {
    stopTick(); showView("test"); CUR.lesson = L; CUR.part = null; TCUR = null; PARAS = {};
    var mock = !L, kind = mock ? "mock" : "unit", spec = TSPEC[kind], bl = examLessons();
    crumbs(mock ? [{ text: "" + XN + "模拟测" }] : [{ text: "" + LN(L.no), href: "#" + L.id }, { text: "单元测" }]);
    var max = spec.core + spec.ext + spec.qa * QP + spec.tr * TP;
    $("test-head").innerHTML = "<div class=\"head-ic\">" + tile(mock ? "clipboard-check" : "clipboard-list") + "</div><p class=\"eyebrow\">" + CO.title + " · " + (mock ? "" + XN + "模拟" : "" + LN(L.no) + " 单元测") + "</p><h1>" + (mock ? "" + XN + "模拟测" : esc(L.en)) + "</h1>" +
      "<p class=\"zh-title\">" + (mock ? "按" + XN + "题型出题，从各课题库中抽取" : esc(L.zh) + " · 单元测") + "</p>";
    var body = $("test-body");
    if (!mock && !L.bank) { body.innerHTML = "<p class=\"load-msg\">这一课的题库还在制作中，做好后这里就可以开始单元测。</p>"; return; }
    if (mock && !bl.length) { body.innerHTML = "<p class=\"load-msg\">还没有可用的题库。</p>"; return; }
    var list = testsFor(kind, L && L.no), open = list.filter(function (t) { return !t.finished; })[0];
    var lessons = mock ? bl.map(function (x) { return x.no; }) : [L.no];
    var wl = wrongList(lessons);
    var h = "";
    if (open) h += "<div class=\"t-resume\"><p>你有一套 " + hhmm(open.started) + " 开始的" + (open.mode === "exam" ? "考试模式" : "练习模式") + "测试还没有" + (open.mode === "exam" ? "交卷" : "完成") + "。</p>" +
      "<a class=\"btn\" href=\"#t/" + open.id + "\">继续做</a><button type=\"button\" class=\"btn ghost\" id=\"t-drop\">放弃这一套</button></div>";
    if (!mock) h += setsCardHTML(L);
    h += "<section class=\"t-card\"><h2>" + (mock ? "开始一套新的模拟测" : "随机抽一套") + "</h2>" + (mock ? "" : "<p class=\"t-hint\">不按套号，从整个题库里随机抽题（优先没做过的题和错题）。模式用上面选的，考试模式限时 " + TSPEC.unit.minutes + " 分钟。</p>") +
      "<p class=\"t-spec\">" + (spec.core + spec.ext) + " 道" + EX.terms.title + "（每题 1 分）· " + spec.qa + " 道" + EX.qa.title + "（每题 " + QP + " 分）· " + spec.tr + " 题" + EX.trans.title + "（每段 " + TP + " 分）· 满分 " + max + " 分</p>";
    if (mock) h += "<p class=\"t-note\">模拟测只有考试模式：计时，原文只显示纯文本，可以高亮、写批注，交卷后统一批改，并按课、按题型给出成绩分析。题目从 " + bl.map(function (x) { return "" + LN(x.no); }).join("、") + " 中抽取：问答和翻译按课分配，每课至少一道、最多两道，同一课的问答和翻译不出自同一段；术语也按课分配。</p>";
    if (mock) h += "<p class=\"t-time\"><label>考试时间 <input type=\"number\" id=\"t-min\" min=\"5\" max=\"300\" step=\"5\" value=\"" + spec.minutes + "\"> 分钟</label><span class=\"t-hint\">作答时每题旁边会显示建议用时：术语每题约 1 分钟，问答每题约 25 分钟，翻译每段约 20 分钟（按限时等比例调整）。</span></p>";
    h += "<p class=\"t-acts\"><button type=\"button\" class=\"btn" + (mock ? "" : " ghost") + "\" id=\"t-go\">" + (mock ? "开始" : "随机抽一套") + "</button>" + (wl.length ? "<button type=\"button\" class=\"btn ghost\" id=\"t-go-wrong\">优先抽错题（" + wl.length + " 道）</button>" : "") + "<span class=\"t-msg\" id=\"t-msg\"></span></p></section>";
    var sz = { terms: 0, core: 0, qa: 0, trans: 0, hot: 0 };
    (mock ? bl : [L]).forEach(function (x) { var b = x.bankSize || {}; Object.keys(sz).forEach(function (k) { sz[k] += b[k] || 0; }); });
    h += "<section class=\"t-card t-bank\"><h2>题库</h2><p>术语 <b>" + sz.terms + "</b> 个（核心 " + sz.core + "，每套抽 " + spec.core + " 个核心 + " + spec.ext + " 个扩展）· 阅读问答 <b>" + sz.qa + "</b> 题 · 段落英译汉 <b>" + sz.trans + "</b> 段</p>" +
      "<p class=\"t-hint\"><a href=\"#bank-l" + (mock ? bl[0].no : L.no) + "\">通读全部问答题与参考答案</a>" + (mock || !reviewPart(L) ? "" : " · <a href=\"#" + reviewPart(L).id + "\">术语表与闪卡</a>") + "</p><p class=\"t-hint\">抽题时优先选没做过的题和上次做错的题，最近两套刚做过的题会少出。标为 <span class=\"t-tag tg-hw\">" + LBL.hw + "</span> <span class=\"t-tag tg-ppt\">" + LBL.ppt + "</span> 的 " + sz.hot + " 道题出现机会是普通题的三倍，判例部分的题出现机会减半。</p></section>";
    h += "<section class=\"t-card\"><h2>错题本 <small>" + wl.length + "</small></h2>" + (wl.length ? wrongHTML(wl) : "<p class=\"t-hint\">还没有错题。术语没拿满分、问答和译文低于 60% 的题会记在这里。</p>") + "</section>";
    if (mock) h += mockExtrasHTML(bl);
    h += "<section class=\"t-card\"><h2>" + (mock ? "模拟测记录" : "练习记录") + " <small>" + list.length + "</small></h2>" + (mock && list.length > 1 ? trendHTML(list, null) : "") + (list.length ? "<ol class=\"t-hist\">" + list.map(histRow).join("") + "</ol>" : "<p class=\"t-hint\">还没有记录。每一套的答案、得分和批改都会保存在你的账号里。</p>") + "</section>";
    if (mock) { var dl = testsFor("drill"); h += "<section class=\"t-card\"><h2>专项练习记录 <small>" + dl.length + "</small></h2>" + (dl.length ? "<ol class=\"t-hist\">" + dl.map(histRow).join("") + "</ol>" : "<p class=\"t-hint\">还没有专项练习记录。</p>") + "</section>"; }
    body.innerHTML = h;
    if (mock) bindMockExtras(body, bl);
    var start = function (wrongFirst, setNo, msgEl) {
      var mode = mock ? "exam" : ((body.querySelector("input[name=t-mode]:checked") || {}).value || "practice");
      var min = Math.max(5, Math.min(300, Math.round(Number($("t-min").value) || spec.minutes)));
      if (!mock && !setNo) min = spec.minutes;
      var msg = msgEl || $("t-msg");
      msg.textContent = setNo ? "正在准备……" : "正在抽题……";
      newTest(kind, L && L.no, mode, min, wrongFirst, null, null, setNo).catch(function () { msg.textContent = "题库没有加载出来，请稍后再试。"; });
    };
    if (!mock) body.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-set-go]"); if (!b) return;
      start(false, +b.dataset.setGo, $("ts-msg"));
    });
    var syncMode = function () { var ex = mock || ((body.querySelector("input[name=t-mode]:checked") || {}).value === "exam"); body.querySelector(".t-time").hidden = !ex; };
    body.querySelectorAll("input[name=t-mode]").forEach(function (r) { r.addEventListener("change", syncMode); }); syncMode();
    $("t-go").addEventListener("click", function () { start(false); });
    if ($("t-go-wrong")) $("t-go-wrong").addEventListener("click", function () { start(true); });
    if ($("t-drop")) $("t-drop").addEventListener("click", function () {
      var b = $("t-drop"); if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "确定放弃？再点一次"; return; }
      open.abandoned = true; open.finished = Date.now(); persistTest(open); showTestHome(L);
    });
    var fill = function () { fillWrong(body); if (!mock) fillSets(body, L); };
    if (lessons.some(function (no) { return !BANK[no]; })) Promise.all(lessons.map(function (no) { return loadBank(lessonByNo(no)).catch(function () {}); })).then(function () { if (CUR.view === "test" && !TCUR && CUR.lesson === L) fill(); });
    else fill();
    if (!keepScroll) window.scrollTo(0, 0);
    keepScroll = false;
  }
  var keepScroll = false;
  function setsCardHTML(L) {
    var n = (L.bankSize || {}).sets || 0, sp = L.setSpec || { term: 20, qa: 3, tr: 3 }, sc = EX.sets || {}, max = sp.term + sp.qa * QP + sp.tr * TP, mins = Math.min(TSPEC.mock.minutes, Math.round((sp.term * TSUG.term + sp.qa * TSUG.qa + sp.tr * TSUG.tr) / 5) * 5);
    var hotN = sc.hot_name || "押题卷", restN = sc.rest_name || "巩固卷", hotK = Math.min(sc.hot != null ? sc.hot : 3, n);
    return "<section class=\"t-card ts-card\"><h2>套题 <small>" + n + " 套</small></h2>" +
      "<p class=\"t-spec\">每套按" + XN + "卷的结构：" + sp.term + " 道" + EX.terms.title + "（每题 1 分）· " + sp.qa + " 道" + EX.qa.title + "（每题 " + QP + " 分）· " + sp.tr + " 题" + EX.trans.title + "（每段 " + TP + " 分）· 满分 " + max + " 分</p>" +
      "<p class=\"t-hint\">" + (hotK ? "<span class=\"t-tag tg-hot\">" + esc(hotN) + "</span> 是前 " + hotK + " 套，放最可能考的题：<span class=\"t-tag tg-hw\">" + LBL.hw + "</span>、<span class=\"t-tag tg-ppt\">" + LBL.ppt + "</span>（有老师译文的句子优先），问答和翻译分散在课文前、中、后各部分。" : "") + (n > hotK ? "<span class=\"t-tag\">" + esc(restN) + "</span> 是后几套，放其余正文、" + LBL.lt + " 和 <span class=\"t-tag tg-case\">" + LBL.case + "</span>。" : "") + "每一次作答都单独保存，同一套可以重做，以前做的那次照样能回看。</p>" +
      "<fieldset class=\"t-modes\"><legend>模式</legend>" +
      "<label><input type=\"radio\" name=\"t-mode\" value=\"practice\" checked><b>练习模式</b><span>不计时。每题写完可以单独批改，原文显示标注，可以看评分要点和参考答案，也可以问 AI。</span></label>" +
      "<label><input type=\"radio\" name=\"t-mode\" value=\"exam\"><b>考试模式</b><span>计时，时间到自动交卷。原文只显示纯文本，可以高亮、写批注；交卷前不能看答案、不能问 AI，交卷后统一批改。</span></label></fieldset>" +
      "<p class=\"t-time\"><label>考试时间 <input type=\"number\" id=\"t-min\" min=\"5\" max=\"300\" step=\"5\" value=\"" + mins + "\"> 分钟</label><span class=\"t-hint\">套题默认 " + mins + " 分钟；“随机抽一套”题量小，开始时按 " + TSPEC.unit.minutes + " 分钟计。作答时每题旁边会显示建议用时：术语每题约 1 分钟，问答每题约 25 分钟，翻译每段约 20 分钟（按限时等比例调整）。</span></p>" +
      "<p class=\"t-msg\" id=\"ts-msg\"></p><ol class=\"ts-list\" id=\"ts-list\"><li class=\"load-msg\">正在加载套题……</li></ol></section>";
  }
  function setAttempts(no, setNo) { return testsFor("unit", no).filter(function (t) { return t.set === setNo && !t.abandoned; }); }
  function fillSets(body, L) {
    var box = body.querySelector("#ts-list"); if (!box) return;
    var sets = setsOf(L); if (!sets.length) { box.innerHTML = "<li class=\"t-hint\">套题还没有生成（问答题少于每套所需的题数）。</li>"; return; }
    var next = 0, b = BANK[L.no];
    sets.forEach(function (st) { if (!next && !setAttempts(L.no, st.no).length) next = st.no; });
    box.innerHTML = sets.map(function (st) {
      var at = setAttempts(L.no, st.no), done = at.filter(function (t) { return t.finished; }), open = at.filter(function (t) { return !t.finished; })[0];
      var best = done.reduce(function (m, t) { var x = tScore(t); return x.pend ? m : Math.max(m, x.s); }, -1);
      var last = done[0], ls = last && tScore(last);
      var lab = function (t) { return st.items.filter(function (x) { return x.t === t && b.map[x.id]; }).map(function (x) { return esc(b.map[x.id].label); }).join("、") || "—"; };
      var stx = open ? "<span class=\"ts-open\">做到一半</span>" : last ? "最近 <b>" + fmt(ls.s) + "</b> / " + ls.m + (ls.pend ? "（待批改 " + ls.pend + " 题）" : "") + (best >= 0 && done.length > 1 ? " · 最高 " + fmt(best) : "") + " · 做过 " + done.length + " 次" : "<span class=\"muted\">没做过</span>";
      var acts = open ? "<a class=\"btn sm\" href=\"#t/" + open.id + "\">继续</a>" : "<button type=\"button\" class=\"btn sm" + (last ? " ghost" : "") + "\" data-set-go=\"" + st.no + "\">" + (last ? "再做一次" : "开始") + "</button>";
      if (last) acts += "<a class=\"btn ghost sm\" href=\"#t/" + last.id + "\">回看</a>";
      var hist = done.length > 1 ? "<span class=\"ts-hist\">每次记录：" + done.map(function (t) { var x = tScore(t); return "<a href=\"#t/" + t.id + "\">" + hhmm(t.started) + " · " + (x.pend ? "待批改" : fmt(x.s) + " 分") + "</a>"; }).join("") + "</span>" : "";
      return "<li class=\"ts-row" + (st.no === next ? " ts-next" : "") + "\" data-set=\"" + st.no + "\"><span class=\"ts-no\">第 " + st.no + " 套</span>" +
        "<span class=\"ts-tier\"><span class=\"t-tag" + (st.hot ? " tg-hot" : "") + "\">" + esc(st.tier) + "</span>" + (st.has || []).map(function (k) { return "<span class=\"t-tag tg-" + k + "\">" + esc(LBL[k] || k) + "</span>"; }).join("") + (st.no === next ? "<span class=\"ts-sug\">建议下一套</span>" : "") + "</span>" +
        "<span class=\"ts-what\">问答 " + lab("qa") + "<br>翻译 " + lab("tr") + "</span>" +
        "<span class=\"ts-st\">" + stx + "</span><span class=\"ts-acts\">" + acts + "</span>" + hist + "</li>";
    }).join("");
  }
  function histRow(t) {
    var sc = tScore(t), st = t.abandoned ? "已放弃" : !t.finished ? "进行中" : sc.pend ? "待批改 " + sc.pend + " 题" : "";
    return "<li><a href=\"#t/" + t.id + "\"><span class=\"th-d\">" + hhmm(t.started) + "</span><span class=\"th-m " + t.mode + "\">" + (t.kind === "unit" ? (t.set ? "第 " + t.set + " 套 · " : "随机 · ") : "") + (t.kind === "drill" ? DRILLN[t.drill][0] + " · " + (t.lessons.length > 1 ? "" + allN() + "" : "L" + t.lessons[0]) + " · " : "") + (t.mode === "exam" ? "考试" : "练习") + (t.wrongFirst ? " · 错题" : "") + "</span>" +
      "<span class=\"th-s\">" + (t.finished && !t.abandoned ? "<b>" + fmt(sc.s) + "</b> / " + sc.m : "<span class=\"muted\">— / " + sc.m + "</span>") + "</span>" +
      "<span class=\"th-x\">" + (st || "用时 " + dur(t.finished - t.started)) + "</span></a></li>";
  }
  function wrongHTML(wl) { return "<div class=\"t-wrong\" id=\"t-wrong\" data-n=\"" + wl.length + "\"><p class=\"load-msg\">正在加载……</p></div>"; }
  function fillWrong(body) {
    var box = body.querySelector("#t-wrong"); if (!box) return;
    var lessons = CUR.lesson ? [CUR.lesson.no] : examLessons().map(function (x) { return x.no; });
    var wl = wrongList(lessons), terms = wl.filter(function (s) { return s.type === "term"; }), big = wl.filter(function (s) { return s.type !== "term"; });
    var h = "";
    if (terms.length) h += "<h3>术语</h3><ul class=\"tw-terms\">" + terms.map(function (s) {
      var d = dataOf(s); if (!d) return "";
      return "<li><span class=\"en\">" + esc(d.en) + "</span><span class=\"tw-you\">你的答案：" + (s.ans ? esc(s.ans) : "（空）") + " · " + (s.last > 0 ? "半对" : "错") + "</span>" +
        "<span class=\"tw-ref\">参考：" + esc(d.zh) + (d.alt && d.alt.length ? "；也可：" + esc(d.alt.join("、")) : "") + "</span>" + termAddBtn(s.lesson, d) + "</li>";
    }).join("") + "</ul>";
    if (big.length) h += "<h3>问答与译文</h3><ul class=\"tw-big\">" + big.map(function (s) {
      var d = dataOf(s); if (!d) return "";
      return "<li><span class=\"t-tag\">" + (s.type === "qa" ? "问答" : "英译汉") + "</span> " + LN(s.lesson) + " " + esc(d.label) + "：" + (s.type === "qa" ? "<span class=\"en\">" + esc(d.q) + "</span>" : esc(plainStart(d))) +
        " <span class=\"tw-you\">上次 " + fmt(s.last * (s.type === "qa" ? QP : TP)) + " / " + (s.type === "qa" ? QP : TP) + "</span> <a href=\"#t/" + s.test + "\">看批改</a></li>";
    }).join("") + "</ul>";
    box.innerHTML = h || "<p class=\"t-hint\">还没有错题。</p>";
    syncTermAdds(box);
  }
  function plainStart(d) { var t = d.paras.map(function (p) { return p.text; }).join(" "); return t.length > 90 ? t.slice(0, 90) + "…" : t; }
  function termAddBtn(lesson, d) { return "<button type=\"button\" class=\"linkbtn2 t-add\" data-l=\"" + lesson + "\" data-id=\"" + esc(d.id) + "\">收入表达本</button>"; }
  function syncTermAdds(root_) {
    (root_ || $("test-body")).querySelectorAll(".t-add").forEach(function (b) {
      var d = BANK[b.dataset.l] && BANK[b.dataset.l].map[b.dataset.id]; if (!d) return;
      var has = VOCAB.some(function (v) { return v.sel === d.en && Number(v.lesson) === Number(b.dataset.l); });
      b.textContent = has ? "已收录" : "收入表达本"; b.disabled = has;
    });
  }
  function termAddClick(e) {
    var b = e.target.closest(".t-add"); if (!b || b.disabled) return;
    var lesson = Number(b.dataset.l), d = BANK[lesson] && BANK[lesson].map[b.dataset.id]; if (!d) return;
    var n = srcN(d.src) || 1;
    var item = { id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: "expr", lesson: lesson, n: n, label: srcN(d.src) ? "¶" + n : "单元测", key: pkey(lesson, n), pos: 0,
      sel: d.en, src: "单元测", q: "", a: d.zh, ts: Date.now(),
      card: { kind: "expr", headword: d.en, meaning: d.zh + (d.alt && d.alt.length ? "；也可译作：" + d.alt.join("、") : ""), usage: "出处：" + LN(lesson) + " " + d.src + (d.note ? "。" + d.note : ""), examples: [], collocations: [] } };
    VOCAB.push(item); persistVocab(item); renderBooks(); syncTermAdds(b.closest("#part-body") ? $("part-body") : $("test-body"));
  }
  $("test-body").addEventListener("click", termAddClick);
  $("part-body").addEventListener("click", termAddClick);

  /* test sheet: #t/<id> */
  function showTest(id) {
    stopTick(); showView("test"); PARAS = {}; CUR.part = null;
    var t = testById(id);
    if (!t) {
      TCUR = null; crumbs([{ text: "测试" }]); $("test-head").innerHTML = "<p class=\"eyebrow\">" + CO.title + "</p><h1>没有找到这套测试</h1>";
      $("test-body").innerHTML = "<p class=\"load-msg\">可能还在从账号同步，稍后刷新再看；或者回到 <a href=\"#home\">首页</a>。</p>"; return;
    }
    TCUR = t;
    var L = t.kind === "unit" ? lessonByNo(t.lesson) : null;
    CUR.lesson = L;
    var dn = t.kind === "drill" ? DRILLN[t.drill][0] + "（" + (t.lessons.length > 1 ? "" + allN() + "" : "" + LN(t.lessons[0])) + "）" : "";
    crumbs(L ? [{ text: "" + LN(L.no), href: "#" + L.id }, { text: "单元测", href: "#test-" + L.id }, { text: (t.set ? "第 " + t.set + " 套 · " : "") + hhmm(t.started) }] : [{ text: "" + XN + "模拟测", href: "#mock" }].concat(dn ? [{ text: "专项练习" }] : []).concat([{ text: hhmm(t.started) }]));
    $("test-head").innerHTML = "<div class=\"head-ic\">" + tile(dn ? "target" : L ? "clipboard-list" : "clipboard-check") + "</div><p class=\"eyebrow\">" + (L ? "" + LN(L.no) + " 单元测" + (t.set ? " · 第 " + t.set + " 套" : "") : dn ? "专项练习" : "" + XN + "模拟测") + " · " + (t.mode === "exam" ? "考试模式" : "练习模式") + "</p>" +
      "<h1>" + (L ? esc(L.en) : dn || "" + XN + "模拟测") + "</h1><p class=\"zh-title\">" + hhmm(t.started) + " 开始" + (t.mode === "exam" ? " · 限时 " + t.minutes + " 分钟" : "") + (t.wrongFirst ? " · 优先抽错题" : "") + "</p>";
    $("test-body").innerHTML = "<p class=\"load-msg\">正在加载题目……</p>";
    Promise.all(t.lessons.map(function (no) { return loadBank(lessonByNo(no)); })).then(function () {
      if (TCUR !== t) return;
      renderTest(t);
    }).catch(function () {
      $("test-body").innerHTML = "<p class=\"load-msg\">题库没有加载出来。<button type=\"button\" class=\"btn sm\" id=\"t-reload\">重新加载</button></p>";
      $("t-reload").addEventListener("click", function () { showTest(id); });
    });
    window.scrollTo(0, 0);
  }
  function psgHTML(d, exam, pfx) {
    return d.paras.map(function (p, j) {
      return "<div class=\"tp\" data-blk=\"" + esc(p.key) + "\"><span class=\"tp-n\">" + esc(p.label) + "</span><p class=\"orig tp-t" + (p.quote ? " quote" : "") + "\" data-hl=\"" + esc(p.key) + "\" data-n=\"" + (p.n || 0) + "\" data-label=\"" + esc(p.label) + "\">" +
        (exam ? esc(p.text) : p.html) + "</p></div>";
    }).join("");
  }
  function renderTest(t) {
    var exam = t.mode === "exam", done = !!t.finished, lock = exam && !done, body = $("test-body");
    body.classList.toggle("t-exam", lock);
    var groups = { term: [], qa: [], tr: [] };
    t.items.forEach(function (it, i) { groups[it.t].push(i); });
    var h = "<div class=\"t-bar\" id=\"t-bar\"><div class=\"tb-l\">" + ["term", "qa", "tr"].filter(function (k) { return groups[k].length; }).map(function (k) { return "<a href=\"#\" data-scroll=\"ts-" + k + "\">" + TSEC[k][0].slice(0, 1) + "</a>"; }).join("") +
      "<span id=\"t-prog\"></span></div><span class=\"t-clock\" id=\"t-clock\"" + (lock ? "" : " hidden") + "></span><div class=\"tb-r\" id=\"t-ctl\"></div></div>";
    h += "<div id=\"t-result\"></div>";
    if (lock) h += "<p class=\"t-note\">考试模式：原文只显示纯文本，可以拖选高亮、写批注（只显示本次考试中做的批注）。时间到会自动交卷，答案随时自动保存。</p>";
    else if (!exam && !done) h += "<p class=\"t-note\">练习模式：每题写完点“批改”单独计分；评分要点、参考答案默认收起，需要时再展开。全部做完点右上角“完成并计分”，没批改的题会一起批改。</p>";
    if (groups.term.length) {
      h += "<section class=\"t-sec\" id=\"ts-term\"><h2>" + TSEC.term[0] + " <small>共 " + groups.term.length + " 题，" + TSEC.term[1] + "</small><span class=\"t-sug\" id=\"tsug-term\"></span></h2><ol class=\"t-terms\">";
      groups.term.forEach(function (i, j) {
        var it = t.items[i], d = dataOf(it) || { en: it.id };
        h += "<li class=\"tt\" id=\"ti-" + i + "\" data-i=\"" + i + "\"><span class=\"tt-n\">" + (j + 1) + "</span><span class=\"tt-en en\">" + esc(d.en) + "</span>" +
          "<input class=\"tt-in\" type=\"text\" autocomplete=\"off\" data-i=\"" + i + "\" aria-label=\"" + esc(d.en) + " 的中文\" placeholder=\"中文译法\">" +
          "<span class=\"tt-act\">" + (!exam && !done ? "<button type=\"button\" class=\"btn sm ghost ai-only tt-check\" data-i=\"" + i + "\">批改</button>" : "") + "<span class=\"tt-sc\" id=\"tsc-" + i + "\"></span></span>" +
          "<div class=\"tt-fb\" id=\"tfb-" + i + "\"></div></li>";
      });
      h += "</ol></section>";
    }
    ["qa", "tr"].forEach(function (k) {
      if (!groups[k].length) return;
      h += "<section class=\"t-sec\" id=\"ts-" + k + "\"><h2>" + TSEC[k][0] + " <small>共 " + groups[k].length + " 题，" + TSEC[k][1] + "</small></h2>";
      groups[k].forEach(function (i, j) {
        var it = t.items[i], d = dataOf(it); if (!d) { h += "<p class=\"errmsg\">这道题已不在题库中。</p>"; return; }
        h += "<article class=\"tq\" id=\"ti-" + i + "\" data-i=\"" + i + "\"><div class=\"tq-psg\" id=\"tpsg-" + i + "\"><p class=\"tq-src\">" + LN(it.lesson) + " · " + esc(d.label) + (lock ? "" : " " + tagChips(d.tags)) + "</p>" + psgHTML(d, lock) + "</div>" +
          "<div class=\"tq-ans\"><p class=\"tq-h\">" + (k === "qa" ? "第 " + (j + 1) + " 题" : "第 " + (j + 1) + " 段") + "<span class=\"t-sug\" id=\"tsug-" + i + "\"></span><span class=\"tq-sc\" id=\"tsc-" + i + "\"></span></p>" +
          (k === "qa" ? "<p class=\"tq-q en\" data-hl=\"" + esc(qKey(it.lesson, d.id)) + "\" data-n=\"0\" data-label=\"问答题 " + esc(d.label) + "\">" + esc(d.q) + "</p>" : "<p class=\"tq-q\">把左边的段落译成中文。</p>") +
          "<textarea class=\"tq-in\" data-i=\"" + i + "\" rows=\"" + (k === "qa" ? 9 : 10) + "\"" + (k === "qa" ? " lang=\"en\" spellcheck=\"true\" placeholder=\"Answer in English…\"" : " placeholder=\"写下你的译文……\"") + "></textarea>" +
          "<div class=\"tq-bar\"><span class=\"tq-wc\" id=\"twc-" + i + "\"></span>" + (!exam && !done ? "<button type=\"button\" class=\"btn sm ai-only tq-grade\" data-i=\"" + i + "\">提交批改</button><button type=\"button\" class=\"linkbtn ai-only tq-ask\" data-i=\"" + i + "\">问 AI</button>" : "") + "</div>" +
          "<div class=\"tq-fb\" id=\"tfb-" + i + "\"></div><div class=\"tq-ref\" id=\"tref-" + i + "\"></div></div></article>";
      });
      h += "</section>";
    });
    body.innerHTML = h;
    // register passages for highlights, selection questions and segment highlighting
    t.items.forEach(function (it, i) {
      var d = dataOf(it); if (!d || it.t === "term") return;
      var box = $("tpsg-" + i);
      d.paras.forEach(function (p) {
        var el = box.querySelector("[data-blk=\"" + p.key + "\"]"), orig = el.querySelector(".orig");
        PARAS[p.key] = { el: el, orig: orig, lesson: it.lesson, n: p.n || null, ord: p.n || 0, dir: "e2c", kind: "para", label: p.label, en: p.text, zh: it.t === "tr" ? d.zh : "", points: Array.prototype.map.call(orig.querySelectorAll(".m"), function (m) { return m.textContent + "：" + m.dataset.g; }).join("\n") };
      });
      PARAS["tq-" + i] = { el: $("ti-" + i), orig: box, lesson: it.lesson, n: null, kind: "tq", tq: it.t, label: (it.t === "qa" ? "问答题 " : "英译汉 ") + d.label, en: d.paras.map(function (p) { return p.text; }).join("\n") + (it.t === "qa" ? "\n\nQuestion: " + d.q : ""), zh: "", points: "", i: i };
    });
    body.querySelectorAll(".tt-in, .tq-in").forEach(function (el) {
      var it = t.items[+el.dataset.i];
      el.value = it.ans || "";
      el.readOnly = done;
      el.addEventListener("input", function () { it.ans = el.value; persistTest(t, true); updProg(t); if (el.classList.contains("tq-in")) wc(+el.dataset.i); });
      if (!done) { el.addEventListener("focus", function () { timeOn(t, +el.dataset.i); }); el.addEventListener("blur", function () { timeOff(t); }); }
      if (el.classList.contains("tt-in")) el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var nx = body.querySelector(".tt-in[data-i=\"" + (+el.dataset.i + 1) + "\"]"); if (nx) nx.focus(); } });
    });
    body.querySelectorAll(".tt-check").forEach(function (b) { b.addEventListener("click", function () { gradeTerms(t, [+b.dataset.i]).then(function () { renderItem(t, +b.dataset.i); renderCtl(t); }); }); });
    body.querySelectorAll(".tq-grade").forEach(function (b) { b.addEventListener("click", function () { gradeBig(t, +b.dataset.i, true); }); });
    body.querySelectorAll(".tq-ask").forEach(function (b) { b.addEventListener("click", function () { openAsk(baseFor("tq-" + b.dataset.i, "", "题目", 100000, "")); }); });
    t.items.forEach(function (it, i) { renderItem(t, i); if (it.t !== "term") wc(i); });
    renderAllMarks(); renderCtl(t); updProg(t); syncTermAdds(); showSug(t);
    if (lock) startTick(t);
  }
  function wc(i) { var ta = document.querySelector(".tq-in[data-i=\"" + i + "\"]"), el = $("twc-" + i); if (!ta || !el) return; var v = ta.value.trim(); el.textContent = TCUR && TCUR.items[i].t === "qa" ? wordCount(v) + " 词" : v.replace(/\s/g, "").length + " 字"; }
  function updProg(t) { var el = $("t-prog"); if (!el) return; var a = t.items.filter(function (it) { return str(it.ans).trim(); }).length; el.textContent = "已作答 " + a + " / " + t.items.length; }
  function startTick(t) {
    stopTick();
    var end = t.started + t.minutes * 60000;
    var tick = function () {
      var c = $("t-clock"); if (!c || TCUR !== t) return stopTick();
      var left = Math.max(0, Math.round((end - Date.now()) / 1000)), m = Math.floor(left / 60), s = left % 60;
      c.textContent = "剩余 " + m + ":" + (s < 10 ? "0" : "") + s; c.classList.toggle("low", left <= 300); showSug(t);
      if (left <= 0) { stopTick(); submitTest(t, true); }
    };
    tick(); tTick = setInterval(tick, 1000);
  }
  function renderCtl(t) {
    var ctl = $("t-ctl"); if (!ctl) return;
    var sc = tScore(t), exam = t.mode === "exam";
    if (t.abandoned) { ctl.innerHTML = "<span class=\"t-tot\">已放弃</span>"; return renderResult(t); }
    if (!t.finished) {
      var graded = t.items.filter(function (it) { return it.sc != null; }).length;
      ctl.innerHTML = (exam ? "" : "<span class=\"t-tot sm\">已批改 " + graded + " / " + t.items.length + " · " + fmt(sc.s) + " 分</span>") + "<button type=\"button\" class=\"btn\" id=\"t-submit\">" + (exam ? "交卷" : "完成并计分") + "</button>";
      $("t-submit").addEventListener("click", function () {
        var b = $("t-submit"), empty = t.items.filter(function (it) { return !str(it.ans).trim(); }).length;
        if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = (empty ? "还有 " + empty + " 题没写，" : "") + "确定" + (exam ? "交卷" : "完成") + "？再点一次"; return; }
        submitTest(t, false);
      });
    } else ctl.innerHTML = "<span class=\"t-tot\"><b>" + fmt(sc.s) + "</b> / " + sc.m + (sc.pend ? " · 待批改 " + sc.pend : "") + "</span>";
    renderResult(t);
  }
  function renderResult(t) {
    var box = $("t-result"); if (!box) return;
    if (!t.finished || t.abandoned) { box.innerHTML = t.abandoned ? "<p class=\"t-note\">这一套已经放弃，不计入成绩，但已经批改过的题仍会计入错题本。</p>" : ""; return; }
    var sc = tScore(t), busy = !!tGrading[t.id];
    var secs = ["term", "qa", "tr"].filter(function (k) { return sc.sec[k]; }).map(function (k) { var x = sc.sec[k]; return "<li><span>" + TSEC[k][0] + "</span><b>" + fmt(x.s) + "</b> / " + x.m + (x.pend ? "<small>（" + x.pend + " 题待批改）</small>" : "") + "</li>"; }).join("");
    var h = "<section class=\"t-res\"><div class=\"tr-top\"><div class=\"tr-big\">" + fmt(sc.s) + "<small>/" + sc.m + "</small></div><div><p>" + (t.mode === "exam" ? "考试模式" : "练习模式") + " · 用时 " + dur(t.finished - t.started) + (t.mode === "exam" ? "（限时 " + t.minutes + " 分钟）" : "") + "</p><ul class=\"tr-secs\">" + secs + "</ul></div></div>";
    if (t.kind !== "unit") h += reportHTML(t);
    if (busy) h += "<p class=\"busy\" id=\"t-busy\">" + esc(tGrading[t.id]) + "</p>";
    else if (sc.pend) h += "<p class=\"t-note\">还有 " + sc.pend + " 题没有批改成功。<button type=\"button\" class=\"btn sm ai-only\" id=\"t-regrade\">重新批改</button></p>";
    h += "<p class=\"t-acts\"><a class=\"btn ghost\" href=\"#" + (t.kind !== "unit" ? "mock" : "test-l" + t.lesson) + "\">回到" + (t.kind !== "unit" ? "模拟测" : "单元测") + "首页，再来一套</a></p></section>";
    box.innerHTML = h;
    if ($("t-regrade")) $("t-regrade").addEventListener("click", function () { gradeAll(t); });
  }

  /* rendering a graded item */
  function normZh(s) { return str(s).replace(/[\s（）()【】\[\]、，,;；。.“”"'‘’：:·\-—…]/g, "").toLowerCase(); }
  function zhVariants(s) { s = str(s); return [s, s.replace(/（[^）]*）|\([^)]*\)/g, "")].map(normZh).filter(Boolean); }
  function localTerm(d, ans) {
    var a = normZh(ans); if (!a) return 0;
    var ok = [d.zh].concat(d.alt || []).some(function (x) { return zhVariants(x).indexOf(a) >= 0; });
    return ok ? 1 : null;
  }
  /* 问答题“审题 → 定位 → 取舍 → 组织”讲解：gh 由生成器从题库 GUIDE 生成；ev = [[段落键, 原文片段, t 要用 / d 舍弃 / k 关键句]]，点“在原文中标出”临时高亮（不存为批注） */
  function qKey(lesson, id) { return "l" + lesson + "-q-" + id; }
  function refBody(d) { return d.refh ? "<p class=\"t-hint\">尽量照抄原文作答，<b class=\"chg\">标色</b>的是对原文的改动。</p><p class=\"en-ref\">" + d.refh + "</p>" : "<p class=\"en-ref\">" + esc(d.ref) + "</p>"; }
  function guideHTML(d, scope) {
    if (!d.gh) return "";
    return "<details class=\"tr qg-box\" data-scope=\"" + esc(scope) + "\" data-ev=\"" + esc(JSON.stringify(d.ev || [])) + "\"><summary>答题思路：审题 → 定位 → 取舍 → 组织</summary>" + d.gh + "</details>";
  }
  function evBox(scope, key) { return scope.querySelector("[data-blk=\"" + key + "\"] .orig") || scope.querySelector(".bk-p[data-blk=\"" + key + "\"] .bk-t"); }
  function evClear(scope) { scope.querySelectorAll("mark.ev").forEach(function (mk) { var p = mk.parentNode; while (mk.firstChild) p.insertBefore(mk.firstChild, mk); p.removeChild(mk); p.normalize(); }); }
  function evWrap(el, s, e, cls) {
    var pos = 0, first = null;
    textNodes(el).forEach(function (node) {
      var len = node.data.length, a = Math.max(s, pos), b = Math.min(e, pos + len);
      if (a < b) {
        var n = node;
        if (b - pos < len) n.splitText(b - pos);
        if (a > pos) n = n.splitText(a - pos);
        var mk = document.createElement("mark"); mk.className = "ev ev-" + (cls || "k"); n.parentNode.insertBefore(mk, n); mk.appendChild(n); first = first || mk;
      }
      pos += len;
    });
    return first;
  }
  function evToggle(btn) {
    var box = btn.closest(".qg-box"), scope = box && $(box.dataset.scope); if (!scope) return;
    if (btn.classList.contains("on")) { evClear(scope); btn.classList.remove("on"); btn.textContent = "在原文中标出"; return; }
    var ev = []; try { ev = JSON.parse(box.dataset.ev || "[]"); } catch (e) {}
    evClear(scope);
    if (scope.tagName === "DETAILS") scope.open = true;
    var first = null;
    ev.forEach(function (x) { var el = evBox(scope, x[0]); if (!el) return; var i = el.textContent.indexOf(x[1]); if (i < 0) return; var m = evWrap(el, i, i + x[1].length, x[2]); if (x[2] !== "d") first = first || m; });
    btn.classList.add("on"); btn.textContent = "取消标出";
    if (first) first.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".qg-ev"); if (b) { e.preventDefault(); evToggle(b); } });
  function showRef(t) { return t.mode === "practice" || !!t.finished; }
  function renderItem(t, i) {
    var it = t.items[i], d = dataOf(it); if (!d) return;
    var scEl = $("tsc-" + i), fbEl = $("tfb-" + i), row = $("ti-" + i);
    if (scEl) scEl.innerHTML = it.sc != null ? "<b>" + fmt(it.sc) + "</b> / " + it.max : "";
    if (row) { row.classList.toggle("ok", it.sc != null && it.sc >= it.max * 0.9); row.classList.toggle("bad", it.sc != null && isWrongR(it.t, it.sc / it.max)); }
    if (it.t === "term") {
      if (!fbEl) return;
      if (it.sc == null) { fbEl.innerHTML = ""; return; }
      var v = it.sc >= 1 ? "<span class=\"v-ok\">✓ 正确</span>" : it.sc > 0 ? "<span class=\"v-half\">½ 基本对</span>" : "<span class=\"v-bad\">✗ " + (str(it.ans).trim() ? "不对" : "没有作答") + "</span>";
      fbEl.innerHTML = v + "　参考：<b>" + esc(d.zh) + "</b>" + (d.alt && d.alt.length ? "<span class=\"muted\">；也可：" + esc(d.alt.join("、")) + "</span>" : "") +
        "<span class=\"muted\">　出处 " + esc(d.src) + "</span>" + tagChips(d.tags) +
        (it.fb && it.fb.note ? "<p>" + esc(it.fb.note) + "</p>" : "") + (d.note ? "<p class=\"muted\">" + esc(d.note) + "</p>" : "") +
        (it.sc < 1 ? "<p>" + termAddBtn(it.lesson, d) + "</p>" : "");
      syncTermAdds(fbEl);
      return;
    }
    if (PARAS["tq-" + i]) PARAS["tq-" + i].done = it.sc != null;
    if (fbEl) {
      if (it.sc == null || !it.fb) fbEl.innerHTML = "";
      else if (it.t === "qa") fbEl.innerHTML = qaFbHTML(it);
      else {
        fbEl.innerHTML = "<details class=\"fbd\" open><summary>批改与讲解 <span class=\"sc\">" + fmt(it.sc) + " / " + TP + " 分</span></summary>" + fbV3({ fb: it.fb }, "e2c").replace(/<div class="fb-meta">[^<]*<\/div>/, "") + "</details>";
        fbEl.querySelectorAll(".seg").forEach(function (el) { el.addEventListener("click", function () { if (String(window.getSelection() || "").trim() || !el.dataset.en) return; highlightSeg("tq-" + i, el.dataset.en, el); }); });
      }
    }
    var refEl = $("tref-" + i);
    if (refEl) { var gOpen = !!refEl.querySelector(".qg-box[open]"); if (refEl.querySelector(".qg-ev.on") && $("tpsg-" + i)) evClear($("tpsg-" + i)); refEl.innerHTML = showRef(t) ? refHTML(it, d, !!t.finished, i) : ""; if (gOpen && refEl.querySelector(".qg-box")) refEl.querySelector(".qg-box").open = true; }
    var ta = document.querySelector(".tq-in[data-i=\"" + i + "\"]"); if (ta && document.activeElement !== ta) ta.value = it.ans || "";
  }
  function refHTML(it, d, open, i) {
    if (it.t === "qa") return guideHTML(d, "tpsg-" + i) + "<details class=\"tr\"" + (open ? " open" : "") + "><summary>评分要点与参考答案</summary><ol class=\"tq-pts\">" + d.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>" +
      "<p class=\"t-hint\">评分：要点 " + QR.points + " 分 + 课文依据 " + QR.evidence + " 分 + 英文表达 " + QR.language + " 分。</p>" + refBody(d) + "</details>";
    var h = "<details class=\"tr\"" + (open ? " open" : "") + "><summary>参考译文" + (d.teach.length ? "与" + LBL.notes : "") + "</summary><p class=\"zh\">" + esc(d.zh) + "</p>" + (d.note ? "<p class=\"t-hint\">" + esc(d.note) + "</p>" : "");
    if (d.teach.length) h += "<div class=\"tq-teach\"><h5>" + LBL.notes + "里讲到的</h5>" + d.teach.map(function (x) {
      return "<div class=\"tt-item\"><p class=\"en\">" + esc(x.en) + "</p>" + x.zh.map(function (z) { return "<p class=\"tt-zh\">" + esc(z) + "</p>"; }).join("") + (x.note ? "<p class=\"muted\">" + esc(x.note) + "</p>" : "") + "</div>";
    }).join("") + "</div>";
    return h + "</details>";
  }
  function qaFbHTML(it) { return qaFbCore(it.fb, it.sc, dataOf(it)); }
  function qaFbCore(fb, sc, d) {
    var GOT = { yes: ["✓", "ok"], part: ["½", "half"], no: ["✗", "bad"] };
    var b2 = function (label, v, m) { var p = Math.max(0, Math.min(1, (Number(v) || 0) / m)) * 100; return "<span>" + label + "</span><i><b style=\"width:" + p + "%\"></b></i><span>" + fmt(v) + " / " + m + "</span>"; };
    var h = "<details class=\"fbd\" open><summary>批改与讲解 <span class=\"sc\">" + fmt(sc) + " / " + QP + " 分</span></summary><div class=\"fb-card\">" +
      "<div class=\"fb-top\"><div class=\"score\">" + fmt(sc) + "<small>/" + QP + "</small></div><div class=\"dims\">" + b2("要点", fb.points, QR.points) + b2("课文依据", fb.evidence, QR.evidence) + b2("英文表达", fb.language, QR.language) + "</div></div>" +
      (fb.summary ? "<p class=\"fb-sum\">" + esc(fb.summary) + "</p>" : "");
    if (fb.hits && fb.hits.length) h += "<div><h5>要点逐条对照</h5><ul class=\"tq-hits\">" + fb.hits.map(function (x) {
      var g = GOT[x.got] || GOT.no, pt = d && d.points[(Number(x.point) || 0) - 1];
      return "<li class=\"" + g[1] + "\"><span class=\"hk\">" + g[0] + "</span><div>" + (pt ? "<p class=\"pt\">" + esc(pt) + "</p>" : "") + "<p>" + esc(x.note) + "</p></div></li>";
    }).join("") + "</ul></div>";
    if (fb.fixes && fb.fixes.length) h += "<div><h5>语言修改</h5><ul class=\"tq-fix\">" + fb.fixes.map(function (x) { return "<li><s class=\"en\">" + esc(x.yours) + "</s> → <ins class=\"en\">" + esc(x.better) + "</ins><p>" + esc(x.note) + "</p></li>"; }).join("") + "</ul></div>";
    if (fb.revised) h += "<div><h5>在你的答案基础上修改</h5><p class=\"revised en-ref\">" + esc(fb.revised) + "</p></div>";
    if (fb.tip) h += "<p class=\"tip\">答题提示：" + esc(fb.tip) + "</p>";
    return h + "</div></details>";
  }

  /* grading */
  function termPrompt(list) {
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "老师。学生是" + CO.student + "，正在备考" + CO.subject + XN + "考试的“" + EX.terms.title + "”题，每题 1 分。请批改下面的答案。",
      "评分标准：译法准确、符合中文法律术语习惯，给 1 分；意思基本对但不够规范、漏了限定成分或只译对一部分，给 0.5 分；意思错误或空白，给 0 分。参考译法只是参照，其他准确、通行的法律译法同样给 1 分；错别字不影响理解的不扣分。",
      "",
      "【题目】（序号. 英文术语｜课文出处｜参考译法｜学生答案）",
      list.map(function (o, j) { return (j + 1) + ". " + o.d.en + "｜" + LN(o.it.lesson) + " " + o.d.src + "｜" + o.d.zh + (o.d.alt && o.d.alt.length ? "；也可：" + o.d.alt.join("、") : "") + "｜学生：" + str(o.it.ans).trim(); }).join("\n"),
      "",
      "note 用中文写一两句讲解（不超过 50 字）：答对的简单肯定并可补充相关搭配，答错或半对的说明问题所在和规范译法。",
      "只回复一个 JSON 对象，不要其他文字：{\"items\": [{\"i\": 1, \"score\": 1, \"note\": \"...\"}]}"
    ].join("\n");
  }
  function gradeTerms(t, idx) {
    var need = [];
    idx.forEach(function (i) {
      var it = t.items[i], d = dataOf(it); if (!d) return;
      var loc = localTerm(d, it.ans);
      if (loc === 0) { it.sc = 0; it.fb = { note: "" }; it.at = Date.now(); }
      else if (loc === 1) { it.sc = 1; it.fb = { note: "与参考译法一致。" }; it.at = Date.now(); }
      else need.push({ i: i, it: it, d: d });
    });
    if (!need.length) { persistTest(t); return Promise.resolve(); }
    if (!AI.sample) return Promise.reject({ code: "no_ai" });
    need.forEach(function (o) { var el = $("tsc-" + o.i); if (el) el.innerHTML = "<span class=\"busy\">批改中…</span>"; });
    return AI.sample.json(termPrompt(need)).then(function (res) {
      var arr = res && Array.isArray(res.items) ? res.items : [];
      arr.forEach(function (r) {
        var o = need[(Number(r.i) || 0) - 1]; if (!o) return;
        var s = Number(r.score); s = s >= 0.75 ? 1 : s >= 0.25 ? 0.5 : 0;
        o.it.sc = s; o.it.fb = { note: str(r.note) }; o.it.at = Date.now();
      });
      persistTest(t);
      need.forEach(function (o) { if (o.it.sc == null) { var el = $("tsc-" + o.i); if (el) el.innerHTML = ""; } });
    }, function (e) {
      need.forEach(function (o) { var el = $("tsc-" + o.i); if (el) el.innerHTML = "<span class=\"errmsg\">" + esc(errCopy(e)) + "</span>"; });
      if (hardOff(e)) aiOff();
      throw e;
    });
  }
  function qaPrompt(it, d) {
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "老师。学生是" + CO.student + "，正在备考" + CO.subject + XN + "考试的“" + EX.qa.title + "”题：根据课文段落用英文回答问题，满分 " + QP + " 分。请按下面的标准批改。",
      "", "【课文段落】", d.paras.map(function (p) { return p.text; }).join("\n"), "",
      "【题目】", d.q, "",
      "【评分要点】", d.points.map(function (p, j) { return (j + 1) + ". " + p; }).join("\n"), "",
      "【参考答案（仅供参照，学生用自己的话答对要点同样给分）】", d.ref, "",
      "【学生的英文答案】", str(it.ans).trim(), "",
      "评分标准：",
      "1. points 要点 0–" + QR.points + " 分：按答到的要点及准确程度给分，每个要点约占要点分的五分之一，答到一个要点的主要内容可给部分分。",
      "2. evidence 课文依据 0–" + QR.evidence + " 分：是否紧扣课文、用到课文中的关键概念或表述（可以转述，不要求照抄），有无脱离课文的臆测。",
      "3. language 英文表达 0–" + QR.language + " 分：语法、用词是否正确，句子是否清楚通顺；大段照抄原文、没有自己组织的，language 最多给满分的三分之二。",
      "4. 分数可以是 0.5 的倍数。答案明显没写完的，在 summary 里友好提醒。",
      "5. summary 先真诚肯定，再点出最需要改进的一两点。hits 对每个评分要点逐条判断：point 是要点序号，got 取 \"yes\"、\"part\"、\"no\"，note 说明学生答到了什么或漏了什么（不超过 50 字）。",
      "6. fixes：最多 5 处语言问题，yours 必须逐字摘自学生答案，better 给出修改，note 说明原因（不超过 40 字）；没有问题就给空数组。",
      "7. revised：在学生答案基础上修改出的一版较好的答案，保留学生的思路和措辞，补上漏掉的要点。tip：一条针对这类问答题的答题建议。",
      "",
      "只回复一个 JSON 对象，不要其他文字：{\"points\": 0, \"evidence\": 0, \"language\": 0, \"summary\": \"...\", \"hits\": [{\"point\": 1, \"got\": \"yes\", \"note\": \"...\"}], \"fixes\": [{\"yours\": \"...\", \"better\": \"...\", \"note\": \"...\"}], \"revised\": \"...\", \"tip\": \"...\"}"
    ].join("\n");
  }
  function trPrompt(it, d) {
    var teach = d.teach.filter(function (x) { return x.zh.length; });
    return [
      "你是一位耐心、以鼓励为主的" + CO.subject + "导师。学生是" + CO.student + "，正在备考" + CO.subject + XN + "考试的“" + EX.trans.title + "”题（" + LN(it.lesson) + "，满分 " + TP + " 分）。请批改学生的中文译文。",
      "", "【原文 " + d.label + "】", d.paras.map(function (p) { return p.text; }).join(" "), "",
      "【参考译文（仅供你参照）】", d.zh, "",
      teach.length ? "【" + LBL.notes + "里对其中句子的译法（学生译法与之接近或同样正确的应当肯定）】\n" + teach.map(function (x) { return x.en + " → " + x.zh.join(" / "); }).join("\n") + "\n" : "",
      "【学生的译文】", str(it.ans).trim(), "",
      "批改要求：",
      "1. 按" + XN + "考试标准评分，但讲解以鼓励为主。summary 先真诚肯定，再点出最值得改进的一两处。",
      "2. 三个评分维度（0–10）：understanding 理解（意思是否读懂、有无漏译多译）；structure 结构（长句的拆分、语序调整是否得当）；style 表达（中文是否通顺、是否符合法律文本风格、术语是否规范）。score 是综合分（0–10，可用 0.5），意思基本译对、没有严重误解时应在 7 分以上；只译了一部分的按完成比例明显降低。",
      "3. segments：按原文顺序把整段切成意群（一个短语或分句），覆盖整段、不遗漏不重叠。en 必须逐字摘自原文。yours 填学生对应的译文片段，没译出就填空字符串。ok 表示这一意群基本译对；ok 为 false 时 better 给出建议译法，type 只能取：理解、漏译、结构、表达、术语 之一；ok 为 true 时 better 可留空、type 为空字符串。note 讲解原因并联系" + CO.subject + "知识点，每条不超过 80 字。",
      "4. assembly：只针对需要调整语序的长句，最多 2 句，短段给空数组。每句写 sentence、chunks（en、zh）、order、glue、result、compare。",
      "5. 学生译法与参考译文不同但正确或更好的，应当肯定。revised 是在学生译文基础上的修改稿，尽量保留学生措辞。tip 给一条段落英译汉的应试建议。",
      "",
      "只回复一个 JSON 对象，不要其他文字：{\"score\": 0-10, \"understanding\": 0-10, \"structure\": 0-10, \"style\": 0-10, \"summary\": \"...\", \"segments\": [{\"en\": \"原文意群\", \"yours\": \"学生译法\", \"ok\": true, \"better\": \"\", \"type\": \"\", \"note\": \"...\"}], \"assembly\": [], \"revised\": \"...\", \"tip\": \"...\"}"
    ].join("\n");
  }
  function half(x) { return Math.round(x * 2) / 2; }
  var bigCtl = {};
  function gradeBig(t, i, ui) {
    var it = t.items[i], d = dataOf(it), fbEl = $("tfb-" + i);
    if (!d) return Promise.resolve();
    if (!str(it.ans).trim()) {
      if (ui && !t.finished) { if (fbEl) fbEl.innerHTML = "<p class=\"errmsg\">先写下你的" + (it.t === "qa" ? "答案" : "译文") + "，再提交批改。</p>"; return Promise.resolve(); }
      it.sc = 0; it.fb = null; it.at = Date.now(); persistTest(t); renderItem(t, i); return Promise.resolve();
    }
    if (!AI.sample) return Promise.reject({ code: "no_ai" });
    var btn = document.querySelector(".tq-grade[data-i=\"" + i + "\"]"); if (btn) btn.disabled = true;
    var prev = fbEl ? fbEl.innerHTML : "";
    if (fbEl) fbEl.innerHTML = "<p class=\"busy\">AI 正在批改，通常需要半分钟到一分钟…</p>";
    return AI.sample.json(it.t === "qa" ? qaPrompt(it, d) : trPrompt(it, d)).then(function (res) {
      if (it.t === "qa") {
        var o = res && typeof res === "object" ? res : {};
        var cl = function (x, m) { x = Number(x); return isFinite(x) ? half(Math.max(0, Math.min(m, x))) : null; };
        var fb = { points: cl(o.points, QR.points), evidence: cl(o.evidence, QR.evidence), language: cl(o.language, QR.language), summary: str(o.summary), tip: str(o.tip), revised: str(o.revised),
          hits: (Array.isArray(o.hits) ? o.hits : []).filter(function (x) { return x && typeof x === "object"; }).slice(0, 8).map(function (x) { return { point: Number(x.point) || 0, got: str(x.got), note: str(x.note) }; }),
          fixes: (Array.isArray(o.fixes) ? o.fixes : []).filter(function (x) { return x && typeof x === "object"; }).slice(0, 6).map(function (x) { return { yours: str(x.yours), better: str(x.better), note: str(x.note) }; }) };
        if (fb.points == null || fb.evidence == null || fb.language == null) throw { code: "invalid_json" };
        it.fb = fb; it.sc = half(fb.points + fb.evidence + fb.language);
      } else {
        var f = normFb(res);
        if (f.score == null || !f.segments.length) throw { code: "invalid_json" };
        it.fb = f; it.sc = half(f.score * TP / 10);
      }
      it.at = Date.now(); persistTest(t);
      if (TCUR === t) { renderItem(t, i); renderCtl(t); }
    }).catch(function (e) {
      if (fbEl && TCUR === t) fbEl.innerHTML = prev + "<p class=\"errmsg\">" + esc(errCopy(e)) + "</p>";
      if (hardOff(e)) aiOff();
      throw e;
    }).then(function () { if (btn) btn.disabled = false; }, function (e) { if (btn) btn.disabled = false; throw e; });
  }
  function gradeAll(t) {
    if (tGrading[t.id]) return;
    var todo = [], terms = [];
    t.items.forEach(function (it, i) { if (it.sc == null) (it.t === "term" ? terms : todo).push(i); });
    var total = (terms.length ? 1 : 0) + todo.length, n = 0;
    var step = function (label) { n++; tGrading[t.id] = "正在批改（" + n + " / " + total + "）：" + label + "……"; if (TCUR === t) { var b = $("t-busy"); if (b) b.textContent = tGrading[t.id]; else renderResult(t); } };
    var chain = Promise.resolve();
    if (terms.length) chain = chain.then(function () { step("术语"); return gradeTerms(t, terms).catch(function () {}); }).then(function () { if (TCUR === t) terms.forEach(function (i) { renderItem(t, i); }); });
    todo.forEach(function (i) { chain = chain.then(function () { step(t.items[i].t === "qa" ? "阅读问答" : "段落英译汉"); return gradeBig(t, i, false).catch(function () {}); }); });
    tGrading[t.id] = "正在批改……";
    renderResult(t);
    chain.then(function () { delete tGrading[t.id]; persistTest(t); if (TCUR === t) { t.items.forEach(function (_, i) { renderItem(t, i); }); renderCtl(t); } });
  }
  function submitTest(t, auto) {
    if (t.finished) return;
    timeOff(t); stopTick();
    document.querySelectorAll(".tt-in, .tq-in").forEach(function (el) { if (TCUR === t) t.items[+el.dataset.i].ans = el.value; });
    t.finished = Date.now(); t.auto = !!auto; persistTest(t);
    if (TCUR === t) { renderTest(t); window.scrollTo(0, 0); }
    if (AI.sample) gradeAll(t);
  }
  window.addEventListener("beforeunload", function () { if (TCUR) { saveTestsLocal(); } });

  /* ---------- glossary & flashcards (part 6) ---------- */
  var CARDS = {};
  try { CARDS = JSON.parse(lsGet("cards") || "{}") || {}; } catch (e) { CARDS = {}; }
  if (typeof CARDS !== "object" || Array.isArray(CARDS)) CARDS = {};
  var cardT = null;
  function persistCards() {
    lsSet("cards", JSON.stringify(CARDS));
    if (!AI.db) return;
    clearTimeout(cardT);
    cardT = setTimeout(function () { AI.db.doc("study/" + AI.uid + "/cards/all").set({ m: JSON.parse(JSON.stringify(CARDS)), updated: Date.now() }).catch(function () {}); }, 1500);
  }
  function mergeCardDocs(base, docs) {
    var r = (docs[0] && docs[0].data && docs[0].data.m) || {}, push = false;
    Object.keys(r).forEach(function (k) { var a = CARDS[k], b = r[k]; if (b && (!a || (b.ts || 0) > (a.ts || 0))) CARDS[k] = b; });
    Object.keys(CARDS).forEach(function (k) { if (!r[k] || (CARDS[k].ts || 0) > (r[k].ts || 0)) push = true; });
    lsSet("cards", JSON.stringify(CARDS));
    if (push) AI.db.doc(base + "/cards/all").set({ m: JSON.parse(JSON.stringify(CARDS)), updated: Date.now() }).catch(function () {});
  }
  var BOXN = ["不会", "模糊", "会"];
  function cardOf(no, id) { return CARDS[no + "|" + id] || null; }
  function srcOrder(src) { var m = /¶(\d+)/.exec(str(src)); if (m) return +m[1]; return str(src) === "LT" ? 126.5 : 0; }
  function srcLink(no, src) {
    var m = /¶(\d+)/.exec(str(src));
    if (m) return "<a class=\"pk-link\" href=\"#\" data-peek=\"" + no + "|" + m[1] + "\" title=\"在旁边打开这一段\">" + esc(src) + "</a>";
    var rp = reviewPart(lessonByNo(no));
    if (str(src) === "LT") return rp ? (CUR.part && CUR.part.id === rp.id ? "<a href=\"#\" data-scroll=\"" + rp.id + "-lt\">" + LBL.lt + "</a>" : "<a href=\"#" + rp.id + "\">" + LBL.lt + "</a>") : "<span>" + LBL.lt + "</span>";
    return "<span>" + esc(src) + "</span>";
  }
  var GL = { q: "", f: "all", sort: "src", hide: false, view: "list", scope: "todo", dir: "e2c", size: 20, deck: null, pos: 0, flipped: false, again: {}, res: null };
  var GLF = [["all", "全部"], ["c", "核心"], ["hw", LBL.hw], ["ppt", LBL.ppt], ["lt", LBL.lt], ["case", LBL["case"]], ["todo", "还没掌握"]];
  function tL(t) { return t.L || GL.no; }
  function glMatch(t, f) {
    if (GL.all && GL.lf && t.L !== GL.lf) return false;
    var tg = " " + str(t.tags) + " ", c = cardOf(tL(t), t.id);
    if (f === "c") return t.lv === "c";
    if (f === "hw" || f === "ppt" || f === "lt" || f === "case") return tg.indexOf(" " + f + " ") >= 0;
    if (f === "hwppt") return /\s(hw|ppt)\s/.test(tg);
    if (f === "todo") return !c || c.b < 2;
    if (f === "wrong") { var w = {}; wrongList(GL.all ? examLessons().map(function (x) { return x.no; }) : [GL.no]).forEach(function (s) { if (s.type === "term") w[s.lesson + "|" + s.id] = 1; }); return !!w[tL(t) + "|" + t.id]; }
    return true;
  }
  function initGloss(box) {
    var all = box.dataset.gloss === "all", no = all ? 0 : Number(box.dataset.gloss), L = lessonByNo(no);
    GL.no = no; GL.all = all; GL.lf = 0; GL.deck = null; GL.res = null;
    var ld = all ? Promise.all(examLessons().map(function (x) { return loadBank(x); })).then(function (bs) {
      var m = { terms: [], map: {} };
      bs.forEach(function (b) { b.terms.forEach(function (x) { m.terms.push(x); m.map[x.L + "|" + x.id] = x; }); });
      return m;
    }) : loadBank(L);
    ld.then(function (b) {
      if (!box.isConnected) return;
      GL.bank = b;
      box.innerHTML = "<div class=\"gl-tabs\" role=\"tablist\"><button type=\"button\" data-v=\"list\">术语表</button><button type=\"button\" data-v=\"card\">闪卡</button></div>" +
        "<div class=\"gl-v\" id=\"gl-list\"></div><div class=\"gl-v\" id=\"gl-card\"></div>";
      box.querySelectorAll(".gl-tabs button").forEach(function (x) { x.addEventListener("click", function () { GL.view = x.dataset.v; glView(); }); });
      glView();
    }).catch(function () { box.innerHTML = "<p class=\"load-msg\">术语没有加载出来，请刷新再试。</p>"; });
  }
  function glView() {
    var box = $("gl-app"); if (!box || !GL.bank) return;
    box.querySelectorAll(".gl-tabs button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.v === GL.view ? "true" : "false"); });
    $("gl-list").hidden = GL.view !== "list"; $("gl-card").hidden = GL.view !== "card";
    if (GL.view === "list") glList(); else glCard();
  }
  function glCounts(list) {
    var c = [0, 0, 0, 0];
    list.forEach(function (t) { var x = cardOf(tL(t), t.id); c[x ? x.b : 3]++; });
    return "会 " + c[2] + " · 模糊 " + c[1] + " · 不会 " + c[0] + " · 没练 " + c[3];
  }
  function glList() {
    var el = $("gl-list"), terms = GL.bank.terms;
    if (!el.dataset.built) {
      el.dataset.built = "1";
      el.innerHTML = "<div class=\"gl-bar\"><input type=\"search\" id=\"gl-q\" placeholder=\"搜索英文或中文\" aria-label=\"搜索术语\">" +
        "<select id=\"gl-sort\" aria-label=\"排序\"><option value=\"src\">按课文顺序</option><option value=\"az\">按字母</option></select>" +
        "<label class=\"gl-hide\"><input type=\"checkbox\" id=\"gl-hide\"> 遮住中文自测</label></div>" +
        (GL.all ? "<div class=\"gl-chips gl-lchips\">" + [0].concat(examLessons().map(function (x) { return x.no; })).map(function (n) { return "<button type=\"button\" class=\"chip2\" data-lf=\"" + n + "\">" + (n ? "" + LN(n) : "" + allN() + "") + "</button>"; }).join("") + "</div>" : "") +
        "<div class=\"gl-chips\" id=\"gl-chips\">" + GLF.map(function (f) { return "<button type=\"button\" class=\"chip2\" data-f=\"" + f[0] + "\">" + f[1] + "</button>"; }).join("") + "</div>" +
        "<p class=\"gl-cnt\" id=\"gl-cnt\"></p><ol class=\"gl-rows\" id=\"gl-rows\"></ol>";
      $("gl-q").addEventListener("input", function () { GL.q = $("gl-q").value.trim().toLowerCase(); glRows(); });
      $("gl-sort").addEventListener("change", function () { GL.sort = $("gl-sort").value; glRows(); });
      $("gl-hide").addEventListener("change", function () { GL.hide = $("gl-hide").checked; $("gl-rows").classList.toggle("hide-zh", GL.hide); el.querySelectorAll(".gl-r.show").forEach(function (r) { r.classList.remove("show"); }); });
      el.querySelectorAll(".chip2[data-f]").forEach(function (b) { b.addEventListener("click", function () { GL.f = b.dataset.f; glRows(); }); });
      el.querySelectorAll(".chip2[data-lf]").forEach(function (b) { b.addEventListener("click", function () { GL.lf = Number(b.dataset.lf); glRows(); }); });
      $("gl-rows").addEventListener("click", function (e) {
        if (!GL.hide || e.target.closest("a, button")) return;
        var r = e.target.closest(".gl-r"); if (r) r.classList.toggle("show");
      });
    }
    glRows();
  }
  function glRows() {
    var el = $("gl-rows"); if (!el) return;
    $("gl-list").querySelectorAll(".chip2[data-f]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === GL.f ? "true" : "false"); });
    $("gl-list").querySelectorAll(".chip2[data-lf]").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.lf) === (GL.lf || 0) ? "true" : "false"); });
    var q = GL.q, list = GL.bank.terms.filter(function (t) {
      if (!glMatch(t, GL.f)) return false;
      return !q || t.en.toLowerCase().indexOf(q) >= 0 || str(t.zh).indexOf(q) >= 0 || (t.alt || []).some(function (a) { return a.indexOf(q) >= 0; });
    });
    list.sort(GL.sort === "az" ? function (a, b) { return a.en.toLowerCase().localeCompare(b.en.toLowerCase()); } : function (a, b) { return srcOrder(a.src) - srcOrder(b.src) || (a.lv === "c" ? -1 : 1) - (b.lv === "c" ? -1 : 1); });
    $("gl-cnt").textContent = "共 " + list.length + " 个 · " + glCounts(list) + (GL.hide ? " · 点一行显示中文" : "");
    el.innerHTML = list.map(function (t) {
      var c = cardOf(tL(t), t.id);
      return "<li class=\"gl-r\" data-id=\"" + esc(t.id) + "\"><span class=\"gl-st b" + (c ? c.b : "n") + "\" title=\"" + (c ? BOXN[c.b] : "没练") + "\"></span>" +
        "<span class=\"gl-en en\">" + esc(t.en) + (t.lv === "c" ? "<span class=\"gl-core\">核心</span>" : "") + "</span>" +
        "<span class=\"gl-zh\"><b>" + esc(t.zh) + "</b>" + (t.alt && t.alt.length ? "<span class=\"muted\">；也可：" + esc(t.alt.join("、")) + "</span>" : "") +
        (t.note ? "<small>" + esc(t.note) + "</small>" : "") + "</span>" +
        "<span class=\"gl-meta\">" + (GL.all ? "<span class=\"gl-l\">L" + tL(t) + "</span>" : "") + srcLink(tL(t), t.src) + tagChips(t.tags) + termAddBtn(tL(t), t) + "</span></li>";
    }).join("") || "<li class=\"gl-empty\">没有符合条件的术语。</li>";
    el.classList.toggle("hide-zh", GL.hide);
    syncTermAdds(el);
  }
  var GLS = [["todo", "还没掌握的（不会、模糊、没练）"], ["all", "全部术语"], ["c", "核心术语"], ["hwppt", LBL.hw + "与" + LBL.ppt], ["lt", LBL.lt], ["wrong", "单元测里做错的术语"]];
  function glCard() {
    var el = $("gl-card");
    if (!GL.deck) {
      var opts = GLS.map(function (s) { var n = GL.bank.terms.filter(function (t) { return glMatch(t, s[0]); }).length; return "<option value=\"" + s[0] + "\"" + (s[0] === GL.scope ? " selected" : "") + ">" + s[1] + "（" + n + "）</option>"; }).join("");
      el.innerHTML = (GL.res ? "<div class=\"fc-res\"><p>这一轮 " + GL.res.n + " 张：会 <b>" + GL.res.c[2] + "</b> · 模糊 <b>" + GL.res.c[1] + "</b> · 不会 <b>" + GL.res.c[0] + "</b></p>" +
          (GL.res.c[0] + GL.res.c[1] ? "<button type=\"button\" class=\"btn sm\" id=\"fc-again\">只练这一轮没掌握的 " + (GL.res.c[0] + GL.res.c[1]) + " 张</button>" : "") + "</div>" : "") +
        "<div class=\"fc-set\"><label>范围 <select id=\"fc-scope\">" + opts + "</select></label>" +
        "<label>方向 <select id=\"fc-dir\"><option value=\"e2c\">英 → 汉（考试方向）</option><option value=\"c2e\"" + (GL.dir === "c2e" ? " selected" : "") + ">汉 → 英（反向）</option></select></label>" +
        "<label>每轮 <select id=\"fc-size\"><option value=\"20\">20 张</option><option value=\"40\"" + (GL.size === 40 ? " selected" : "") + ">40 张</option><option value=\"0\"" + (GL.size === 0 ? " selected" : "") + ">全部</option></select></label>" +
        "<button type=\"button\" class=\"btn\" id=\"fc-go\">开始一轮</button></div>" +
        "<p class=\"t-hint\">看到术语先自己想（也可以写下来），再翻面对答案，按自己的掌握程度点“不会 / 模糊 / 会”。下一轮优先出不会和模糊的，已经会的很少再出。点“不会”的卡片这一轮里还会再出现一次。进度保存在你的账号里，术语表左边的圆点也会跟着变。</p>" +
        "<p class=\"gl-cnt\">全部术语：" + glCounts(GL.bank.terms) + "</p>";
      $("fc-go").addEventListener("click", function () {
        GL.scope = $("fc-scope").value; GL.dir = $("fc-dir").value; GL.size = Number($("fc-size").value);
        var list = GL.bank.terms.filter(function (t) { return glMatch(t, GL.scope); });
        startDeck(list);
      });
      if ($("fc-again")) $("fc-again").addEventListener("click", function () { startDeck(GL.res.miss.slice()); });
      return;
    }
    var t = GL.deck[GL.pos];
    if (!t) { finishDeck(); return; }
    var e2c = GL.dir === "e2c", c = cardOf(tL(t), t.id);
    el.innerHTML = "<div class=\"fc-top\"><span>第 " + (GL.pos + 1) + " / " + GL.deck.length + " 张</span><span class=\"muted\">" + (c ? "上次：" + BOXN[c.b] : "没练过") + "</span><button type=\"button\" class=\"linkbtn2\" id=\"fc-quit\">结束这一轮</button></div>" +
      "<div class=\"fc\" id=\"fc\"><p class=\"fc-q" + (e2c ? " en" : "") + "\">" + esc(e2c ? t.en : t.zh) + "</p><p class=\"fc-src\">" + (GL.all ? "" + LN(tL(t)) + " · " : "") + srcLink(tL(t), t.src) + tagChips(t.tags) + "</p>" +
      "<input type=\"text\" class=\"fc-in\" id=\"fc-in\" autocomplete=\"off\" placeholder=\"" + (e2c ? "先写下中文（可不写）" : "先写下英文（可不写）") + "\"" + (e2c ? "" : " lang=\"en\" spellcheck=\"false\"") + ">" +
      "<div class=\"fc-back\" id=\"fc-back\"" + (GL.flipped ? "" : " hidden") + ">" +
      "<p class=\"fc-a" + (e2c ? "" : " en") + "\">" + esc(e2c ? t.zh : t.en) + "</p>" + (e2c && t.alt && t.alt.length ? "<p class=\"muted\">也可：" + esc(t.alt.join("、")) + "</p>" : "") +
      (!e2c && t.alt && t.alt.length ? "<p class=\"muted\">其他中文：" + esc(t.alt.join("、")) + "</p>" : "") +
      "<p class=\"fc-you\" id=\"fc-you\"></p>" + (t.note ? "<p class=\"fc-note\">" + esc(t.note) + "</p>" : "") +
      "<div class=\"fc-rate\"><button type=\"button\" class=\"btn r0\" data-b=\"0\">不会 <kbd>1</kbd></button><button type=\"button\" class=\"btn r1\" data-b=\"1\">模糊 <kbd>2</kbd></button><button type=\"button\" class=\"btn r2\" data-b=\"2\">会 <kbd>3</kbd></button></div>" +
      "<p class=\"fc-add\">" + termAddBtn(tL(t), t) + "</p></div>" +
      "<p class=\"fc-flip\"" + (GL.flipped ? " hidden" : "") + "><button type=\"button\" class=\"btn\" id=\"fc-flipb\">翻面 <kbd>Enter</kbd></button></p></div>";
    syncTermAdds(el);
    $("fc-quit").addEventListener("click", function () { finishDeck(); });
    $("fc-flipb").addEventListener("click", flipCard);
    var inp = $("fc-in");
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!GL.flipped) flipCard(); } });
    el.querySelectorAll(".fc-rate button").forEach(function (b) { b.addEventListener("click", function () { rateCard(+b.dataset.b); }); });
    if (!window.matchMedia("(max-width: 700px)").matches) try { inp.focus({ preventScroll: true }); } catch (e) {}
  }
  function startDeck(list) {
    if (!list.length) { GL.res = null; $("gl-card").querySelector(".gl-cnt").textContent = "这个范围里没有术语。"; return; }
    var pr = function (t) { var c = cardOf(tL(t), t.id); var base = !c ? 2.5 : c.b === 0 ? 4 : c.b === 1 ? 3 : 0.5; return base + Math.random() * 1.5; };
    var deck = list.map(function (t) { return { t: t, k: pr(t) }; }).sort(function (a, b) { return b.k - a.k; }).map(function (o) { return o.t; });
    if (GL.size) deck = deck.slice(0, GL.size);
    GL.deck = deck; GL.pos = 0; GL.flipped = false; GL.again = {}; GL.tally = { c: [0, 0, 0], miss: [] }; GL.res = null;
    glCard(); var el = $("gl-card"); if (el) el.scrollIntoView({ block: "start" });
  }
  function flipCard() {
    GL.flipped = true;
    var back = $("fc-back"), v = $("fc-in").value.trim();
    if (!back) return;
    back.hidden = false; document.querySelector(".fc-flip").hidden = true;
    $("fc-you").textContent = v ? "你写的：" + v : "";
    $("fc-in").readOnly = true;
  }
  function rateCard(b) {
    var t = GL.deck[GL.pos]; if (!t) return;
    var k = tL(t) + "|" + t.id, old = CARDS[k];
    CARDS[k] = { b: b, n: ((old && old.n) || 0) + 1, ts: Date.now() };
    persistCards();
    var ak = tL(t) + "|" + t.id;
    if (!GL.again[ak]) { GL.tally.c[b]++; if (b < 2) GL.tally.miss.push(t); }
    if (b === 0 && !GL.again[ak]) { GL.again[ak] = 1; GL.deck.splice(Math.min(GL.deck.length, GL.pos + 5), 0, t); }
    GL.pos++; GL.flipped = false;
    glCard();
  }
  function finishDeck() {
    var n = GL.tally ? GL.tally.c[0] + GL.tally.c[1] + GL.tally.c[2] : 0;
    GL.res = n ? { n: n, c: GL.tally.c, miss: GL.tally.miss } : null;
    GL.deck = null; glCard();
  }
  document.addEventListener("keydown", function (e) {
    if ((CUR.view !== "part" && CUR.view !== "test") || !GL.deck || GL.view !== "card" || !$("fc")) return;
    if (e.target.closest && e.target.closest("textarea, select, input:not(#fc-in)")) return;
    if (!GL.flipped && e.key === "Enter" && e.target.id !== "fc-in") { e.preventDefault(); flipCard(); return; }
    if (GL.flipped && (e.key === "1" || e.key === "2" || e.key === "3")) { e.preventDefault(); rateCard(Number(e.key) - 1); }
  });

  /* browse all reading questions: #bank-l7 */
  function showBankBrowse(L) {
    stopTick(); showView("test"); CUR.lesson = L; CUR.part = null; TCUR = null; PARAS = {};
    crumbs([{ text: "" + LN(L.no), href: "#" + L.id }, { text: "单元测", href: "#test-" + L.id }, { text: "问答题库" }]);
    $("test-head").innerHTML = "<div class=\"head-ic\">" + tile("file-text") + "</div><p class=\"eyebrow\">" + CO.title + " · " + LN(L.no) + " 问答题库</p><h1>" + esc(L.en) + "</h1><p class=\"zh-title\">" + esc(L.zh) + " · 阅读与问答题通读</p>";
    var body = $("test-body"); body.classList.remove("t-exam");
    body.innerHTML = "<p class=\"load-msg\">正在加载……</p>";
    loadBank(L).then(function (b) {
      if (CUR.view !== "test" || TCUR) return;
      var st = itemStats();
      body.innerHTML = "<p class=\"t-note\">题库里全部 " + b.qa.length + " 道阅读问答题，考前通读用。课文段落、评分要点和参考答案默认收起，先自己想一想再展开。要作答和批改，请到 <a href=\"#test-" + L.id + "\">单元测</a>。</p>" +
        "<ol class=\"bk-list\">" + b.qa.map(function (q, i) {
          var s = st[L.no + "|" + q.id];
          return "<li class=\"bk\" id=\"bk-" + q.id + "\"><p class=\"bk-h\"><span class=\"mono\">" + (i + 1) + "</span>" + esc(q.label) + tagChips(q.tags) + (s ? "<span class=\"bk-sc\">上次 " + fmt(s.last * QP) + " / " + QP + "</span>" : "") + "</p>" +
            "<p class=\"bk-q en\">" + esc(q.q) + "</p>" +
            "<details class=\"tr bk-ps\" id=\"bkp-" + q.id + "\"><summary>课文段落</summary>" + q.paras.map(function (p) { return "<p class=\"bk-p\" data-blk=\"" + esc(p.key) + "\"><span class=\"tp-n\">" + esc(p.label) + "</span><span class=\"bk-t\">" + esc(p.text) + "</span></p>"; }).join("") + "</details>" +
            guideHTML(q, "bkp-" + q.id) + "<details class=\"tr\"><summary>评分要点与参考答案</summary><ol class=\"tq-pts\">" + q.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>" + refBody(q) + "</details></li>";
        }).join("") + "</ol>";
    }).catch(function () { body.innerHTML = "<p class=\"load-msg\">题库没有加载出来，请刷新再试。</p>"; });
    window.scrollTo(0, 0);
  }

  /* ---------- homework term translation (part 7) ---------- */
  var HWS = {};
  try { HWS = JSON.parse(lsGet("hw") || "{}") || {}; } catch (e) { HWS = {}; }
  if (typeof HWS !== "object" || Array.isArray(HWS)) HWS = {};
  var hwT = null;
  function persistHw(no, soon) {
    var d = HWS["l" + no]; if (!d) return;
    d.updated = Date.now(); lsSet("hw", JSON.stringify(HWS));
    if (!AI.db) return;
    clearTimeout(hwT);
    var run = function () { AI.db.doc("study/" + AI.uid + "/hw/l" + no).set(JSON.parse(JSON.stringify(d))).catch(function () {}); };
    if (soon) hwT = setTimeout(run, 1500); else run();
  }
  function mergeHwDocs(base, docs) {
    docs.forEach(function (d) {
      var l = HWS[d.id], r = d.data;
      if (r && (!l || (r.updated || 0) > (l.updated || 0))) HWS[d.id] = r;
    });
    Object.keys(HWS).forEach(function (k) {
      var r = docs.filter(function (d) { return d.id === k; })[0];
      if (!r || (HWS[k].updated || 0) > ((r.data && r.data.updated) || 0)) AI.db.doc(base + "/hw/" + k).set(JSON.parse(JSON.stringify(HWS[k]))).catch(function () {});
    });
    lsSet("hw", JSON.stringify(HWS));
  }
  function normEn(s) {
    return str(s).toLowerCase().replace(/colour/g, "color").replace(/[’']/g, "'").replace(/[-‐–—]/g, " ").replace(/[^a-z' ]/g, " ")
      .replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, " ").trim();
  }
  function initHw(box) {
    var no = Number(box.dataset.hw), data;
    try { data = JSON.parse($("hw-data").textContent); } catch (e) { return; }
    var st = HWS["l" + no] || (HWS["l" + no] = { ans: [], sc: [], fb: [], shown: false, updated: 0 });
    ["ans", "sc", "fb"].forEach(function (k) { if (!Array.isArray(st[k])) st[k] = []; });
    // rd[i]：看过全部答案之后又单独重做的题，参考答案先收起（旧记录没有这一项，按空数组处理）
    if (!Array.isArray(st.rd)) st.rd = [];
    var seen = function (i) { return st.shown && !st.rd[i]; };
    var tot = function () {
      var n = 0, s = 0; data.forEach(function (_, i) { if (st.sc[i] != null) { n++; s += st.sc[i]; } });
      $("hw-tot").innerHTML = n ? "已批改 " + n + " / " + data.length + " · 得分 <b>" + fmt(s) + "</b> / " + data.length : "";
    };
    var row = function (i) {
      var d = data[i], sc = st.sc[i], el = $("hsc" + no + "-" + i), fb = $("hfb" + no + "-" + i), li = $("hw" + no + "-" + i);
      li.classList.toggle("ok", sc === 1); li.classList.toggle("bad", sc != null && sc < 1);
      el.innerHTML = sc != null ? "<b>" + fmt(sc) + "</b> / 1" : "";
      if (sc == null && !seen(i)) { fb.innerHTML = ""; return; }
      var v = sc == null ? "" : sc >= 1 ? "<span class=\"v-ok\">✓ 正确</span>　" : sc > 0 ? "<span class=\"v-half\">½ 基本对</span>　" : "<span class=\"v-bad\">✗ " + (str(st.ans[i]).trim() ? "不对" : "没有作答") + "</span>　";
      fb.innerHTML = v + "参考：<b class=\"en\">" + esc(d.en) + "</b>" + (d.alt.length ? "<span class=\"muted\">；也可：<span class=\"en\">" + esc(d.alt.join("; ")) + "</span></span>" : "") +
        "<span class=\"muted\">　出处 " + srcLink(no, d.src) + "</span>" + (st.fb[i] ? "<p>" + esc(st.fb[i]) + "</p>" : "") + (d.note ? "<p class=\"muted\">" + esc(d.note).replace(/\[¶(\d+)\]/g, function (_, n) { return "<a class=\"pk-link\" href=\"#\" data-peek=\"" + no + "|" + n + "\">¶" + n + "</a>"; }) + "</p>" : "") +
        "<p class=\"hw-acts\"><button type=\"button\" class=\"linkbtn2 hw-add\" data-i=\"" + i + "\">收入表达本</button><button type=\"button\" class=\"linkbtn2 hw-redo1\" data-i=\"" + i + "\">重做这题</button></p>";
      var b = fb.querySelector(".hw-add"), has = VOCAB.some(function (v) { return v.sel === d.en && Number(v.lesson) === no; });
      b.textContent = has ? "已收录" : "收入表达本"; b.disabled = has;
    };
    box.querySelectorAll(".hwt-in").forEach(function (inp) {
      var i = +inp.dataset.i;
      inp.value = st.ans[i] || "";
      inp.addEventListener("input", function () { st.ans[i] = inp.value; if (st.sc[i] != null) { st.sc[i] = null; st.fb[i] = ""; row(i); tot(); wrongBtn(); } persistHw(no, true); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var nx = box.querySelector(".hwt-in[data-i=\"" + (i + 1) + "\"]"); if (nx) nx.focus(); } });
    });
    data.forEach(function (_, i) { row(i); }); tot();
    var redo = function (list) {
      list.forEach(function (i) {
        st.ans[i] = ""; st.sc[i] = null; st.fb[i] = ""; if (st.shown) st.rd[i] = true;
        var inp = box.querySelector(".hwt-in[data-i=\"" + i + "\"]"); if (inp) inp.value = "";
        row(i);
      });
      persistHw(no); tot(); wrongBtn();
    };
    var wrongList = function () { return data.map(function (_, i) { return i; }).filter(function (i) { return st.sc[i] != null ? st.sc[i] < 1 : seen(i); }); };
    var wrongBtn = function () { var b = $("hw-redo-wrong"); if (b) b.hidden = !wrongList().length; };
    wrongBtn();
    box.addEventListener("click", function (e) {
      var r = e.target.closest(".hw-redo1");
      if (r) { var ri = +r.dataset.i; redo([ri]); var ip = box.querySelector(".hwt-in[data-i=\"" + ri + "\"]"); if (ip) ip.focus(); return; }
      var b = e.target.closest(".hw-add"); if (!b || b.disabled) return;
      var i = +b.dataset.i, d = data[i], n = srcN(d.src) || 1;
      var item = { id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: "expr", lesson: no, n: n, label: srcN(d.src) ? "¶" + n : "课后作业", key: pkey(no, n), pos: 0,
        sel: d.en, src: "课后作业", q: "", a: d.zh, ts: Date.now(),
        card: { kind: "expr", headword: d.en, meaning: d.zh, usage: (d.alt.length ? "也可：" + d.alt.join("; ") + "。" : "") + "出处：" + LN(no) + " " + d.src, examples: [], collocations: [] } };
      VOCAB.push(item); persistVocab(item); renderBooks(); row(i);
    });
    $("hw-show").addEventListener("click", function () { st.shown = true; st.rd = []; persistHw(no); data.forEach(function (_, i) { row(i); }); wrongBtn(); });
    $("hw-redo-wrong").addEventListener("click", function () {
      var b = $("hw-redo-wrong"), w = wrongList(); if (!w.length) return;
      if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "清空 " + w.length + " 道错题，再点一次确认"; setTimeout(function () { b.classList.remove("armed"); b.textContent = "只重做错题"; }, 3500); return; }
      b.classList.remove("armed"); b.textContent = "只重做错题";
      redo(w);
      var ip = box.querySelector(".hwt-in[data-i=\"" + w[0] + "\"]"); if (ip) ip.focus();
    });
    $("hw-reset").addEventListener("click", function () {
      var b = $("hw-reset"); if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "确定清空？再点一次"; return; }
      b.classList.remove("armed"); b.textContent = "全部清空重做";
      st.ans = []; st.sc = []; st.fb = []; st.shown = false; st.rd = []; persistHw(no);
      box.querySelectorAll(".hwt-in").forEach(function (inp) { inp.value = ""; });
      data.forEach(function (_, i) { row(i); }); tot(); wrongBtn();
    });
    $("hw-grade").addEventListener("click", function () {
      var need = [];
      data.forEach(function (d, i) {
        if (st.sc[i] != null) return;
        var a = normEn(st.ans[i]);
        if (!a) return;
        if ([d.en].concat(d.alt).some(function (x) { return normEn(x) === a; })) { st.sc[i] = 1; st.fb[i] = "与参考译法一致。"; row(i); }
        else need.push(i);
      });
      tot(); persistHw(no); wrongBtn();
      if (!need.length) return;
      if (!AI.sample) return;
      var gb = $("hw-grade"); gb.disabled = true; gb.textContent = "批改中……";
      need.forEach(function (i) { $("hsc" + no + "-" + i).innerHTML = "<span class=\"busy\">批改中…</span>"; });
      var prompt = [
        "你是一位耐心、以鼓励为主的" + CO.subject + "老师。学生是" + CO.student + "，在做 " + LN(no) + " 的课后作业“法律术语汉译英”，每题 1 分。请批改。",
        "评分标准：英文译法准确、是英美法律文本中通行的说法，给 1 分；意思基本对但不够地道、搭配或词形有问题、漏了限定成分，给 0.5 分；意思错误，给 0 分。参考译法只是参照，其他准确、通行的译法同样给 1 分；拼写小错不影响辨认的扣到 0.5 分。",
        "", "【题目】（序号. 中文术语｜课文出处｜参考译法｜学生答案）",
        need.map(function (i, j) { var d = data[i]; return (j + 1) + ". " + d.zh + "｜" + d.src + "｜" + d.en + (d.alt.length ? "；也可：" + d.alt.join("; ") : "") + "｜学生：" + str(st.ans[i]).trim(); }).join("\n"),
        "", "note 用中文写一两句讲解（不超过 60 字）：答对的简单肯定并可补充相关搭配，答错或半对的说明问题所在和地道说法。",
        "只回复一个 JSON 对象，不要其他文字：{\"items\": [{\"i\": 1, \"score\": 1, \"note\": \"...\"}]}"
      ].join("\n");
      AI.sample.json(prompt).then(function (res) {
        (res && Array.isArray(res.items) ? res.items : []).forEach(function (r) {
          var i = need[(Number(r.i) || 0) - 1]; if (i == null) return;
          var s = Number(r.score); st.sc[i] = s >= 0.75 ? 1 : s >= 0.25 ? 0.5 : 0; st.fb[i] = str(r.note);
        });
        persistHw(no);
      }, function (e) {
        $("hw-tot").innerHTML = "<span class=\"errmsg\">" + esc(errCopy(e)) + "</span>";
        if (hardOff(e)) aiOff();
      }).then(function () { gb.disabled = false; gb.textContent = "批改"; need.forEach(function (i) { row(i); }); if (!$("hw-tot").querySelector(".errmsg")) tot(); wrongBtn(); });
    });
  }

  /* ---------- mock exam extras: drills, analysis report, time hints, paper, combined glossary ---------- */
  function mockExtrasHTML(bl) {
    var opts = "<option value=\"0\">" + allN() + "一起</option>" + bl.map(function (x) { return "<option value=\"" + x.no + "\">" + LN(x.no) + "</option>"; }).join("");
    return "<section class=\"t-card\" id=\"drill\"><h2>专项练习</h2><p class=\"t-hint\">零碎时间单练一种题型。题目从所选的课里抽，选“" + allN() + "一起”时按课分配；记录和错题与模拟测共用。</p>" +
      "<div class=\"dr-row\"><fieldset class=\"dr-type\"><legend>题型</legend>" +
      ["term", "qa", "tr"].map(function (k, i) { return "<label><input type=\"radio\" name=\"dr-type\" value=\"" + k + "\"" + (i ? "" : " checked") + "><b>" + DRILLN[k][0] + "</b><span>" + DRILLN[k][1] + " · 约 " + TSPEC["drill-" + k].minutes + " 分钟</span></label>"; }).join("") +
      "</fieldset></div>" +
      "<p class=\"dr-opts\"><label>范围 <select id=\"dr-l\">" + opts + "</select></label>" +
      "<label>模式 <select id=\"dr-mode\"><option value=\"practice\">练习模式（不计时，可逐题批改）</option><option value=\"exam\">考试模式（计时，交卷后批改）</option></select></label>" +
      "<label class=\"dr-min\">限时 <input type=\"number\" id=\"dr-min\" min=\"5\" max=\"200\" step=\"5\" value=\"15\"> 分钟</label></p>" +
      "<p class=\"t-acts\"><button type=\"button\" class=\"btn\" id=\"dr-go\">开始专项练习</button><button type=\"button\" class=\"btn ghost\" id=\"dr-go-wrong\">优先抽错题</button><span class=\"t-msg\" id=\"dr-msg\"></span></p></section>" +
      "<section class=\"t-card\"><h2>纸质试卷与术语总复习</h2><div class=\"mx-two\">" +
      "<div><h3>打印纸质试卷</h3><p class=\"t-hint\">按" + XN + "题型抽一套题，下载成网页文件，用浏览器打开后打印（或另存为 PDF）。前面是试卷，留有作答横线；最后另起一页是参考答案和评分要点。纸质卷不进记录。</p>" +
      "<p class=\"t-acts\"><button type=\"button\" class=\"btn ghost dl-only\" id=\"pp-go\">下载一套纸质试卷</button><span class=\"t-msg\" id=\"pp-msg\"></span></p>" +
      "<p class=\"t-hint dl-off-only\">当前浏览器不能下载文件，请换用 Chrome 或 Edge 打开本页。</p></div>" +
      "<div><h3>" + allN() + "术语总复习</h3><p class=\"t-hint\">" + allN() + "的术语表和闪卡合在一起：可以按课、按核心 / " + LBL.hw + " / " + LBL.ppt + "筛选，闪卡进度和各课的术语表共用。</p>" +
      "<p class=\"t-acts\"><a class=\"btn ghost\" href=\"#gloss\">打开术语总复习</a></p></div></div></section>";
  }
  function bindMockExtras(body, bl) {
    var syncDr = function () {
      var k = (body.querySelector("input[name=dr-type]:checked") || {}).value || "term";
      var ex = $("dr-mode").value === "exam";
      $("dr-min").value = TSPEC["drill-" + k].minutes; body.querySelector(".dr-min").hidden = !ex;
    };
    body.querySelectorAll("input[name=dr-type]").forEach(function (r) { r.addEventListener("change", syncDr); });
    $("dr-mode").addEventListener("change", syncDr); syncDr();
    var go = function (wrongFirst) {
      var k = (body.querySelector("input[name=dr-type]:checked") || {}).value || "term", lf = Number($("dr-l").value);
      var min = Math.max(5, Math.min(200, Math.round(Number($("dr-min").value) || TSPEC["drill-" + k].minutes)));
      $("dr-msg").textContent = "正在抽题……";
      newTest("drill", 0, $("dr-mode").value, min, wrongFirst, k, lf ? [lf] : bl.map(function (x) { return x.no; }))
        .catch(function () { $("dr-msg").textContent = "题库没有加载出来，请稍后再试。"; });
    };
    $("dr-go").addEventListener("click", function () { go(false); });
    $("dr-go-wrong").addEventListener("click", function () { go(true); });
    $("pp-go").addEventListener("click", function () {
      if (!AI.downloads) return;
      var msg = $("pp-msg"); msg.textContent = "正在抽题……";
      var lessons = bl.map(function (x) { return x.no; });
      Promise.all(bl.map(function (x) { return loadBank(x); })).then(function () {
        var items = drawItems(TSPEC.mock, lessons, false);
        return AI.downloads.save({ filename: "" + CO.subject + XN + "模拟试卷-" + stamp() + ".html", data: paperHTML(items) });
      }).then(function () { msg.textContent = "已下载。用浏览器打开后选择“打印”即可。"; })
        .catch(function (e) { var c = e && e.code; msg.textContent = c === "declined" ? "已取消下载" : c === "rate_limited" ? "请稍后再试" : "这次没下载成功，请再试一次"; });
    });
  }
  function rateCls(r) { return r >= 0.8 ? "rk-hi" : r >= 0.6 ? "rk-mid" : "rk-lo"; }
  function trendHTML(list, cur) {
    var done = list.filter(function (t) { return t.finished && !t.abandoned && !tScore(t).pend; }).sort(function (a, b) { return a.started - b.started; }).slice(-8);
    if (done.length < 2 && !(cur && done.length)) return "";
    return "<div class=\"trend\" aria-label=\"最近几套的得分\">" + done.map(function (t) {
      var sc = tScore(t), r = sc.m ? sc.s / sc.m : 0;
      return "<a class=\"tb" + (cur && t.id === cur.id ? " cur" : "") + "\" href=\"#t/" + t.id + "\" title=\"" + hhmm(t.started) + "：" + fmt(sc.s) + " / " + sc.m + "\"><i style=\"height:" + Math.max(4, Math.round(r * 100)) + "%\" class=\"" + rateCls(r) + "\"></i><b>" + fmt(sc.s) + "</b><span>" + (new Date(t.started).getMonth() + 1) + "/" + new Date(t.started).getDate() + "</span></a>";
    }).join("") + "</div>";
  }
  function reportHTML(t) {
    var secs = ["term", "qa", "tr"].filter(function (k) { return t.items.some(function (it) { return it.t === k; }); });
    var cell = {}, row = {}, col = {};
    t.items.forEach(function (it) {
      if (it.sc == null) return;
      var a = function (o, k) { var x = o[k] || (o[k] = { s: 0, m: 0 }); x.s += it.sc; x.m += it.max; };
      a(cell, it.lesson + "|" + it.t); a(row, it.lesson); a(col, it.t);
    });
    var td = function (x) { return x ? "<td class=\"" + rateCls(x.s / x.m) + "\"><b>" + fmt(x.s) + "</b>/" + x.m + "<small>" + Math.round(x.s / x.m * 100) + "%</small></td>" : "<td class=\"rk-na\">—</td>"; };
    var h = "<div class=\"rep\"><h3>成绩分析</h3>";
    if (t.lessons.length > 1 || secs.length > 1) {
      h += "<div class=\"glos-wrap\"><table class=\"rep-t\"><thead><tr><th></th>" + secs.map(function (k) { return "<th>" + TSEC[k][0].replace(/^[一二三]、/, "") + "</th>"; }).join("") + "<th>合计</th></tr></thead><tbody>" +
        t.lessons.map(function (no) { return "<tr><th>" + LN(no) + "</th>" + secs.map(function (k) { return td(cell[no + "|" + k]); }).join("") + td(row[no]) + "</tr>"; }).join("") +
        "<tr class=\"tot\"><th>合计</th>" + secs.map(function (k) { return td(col[k]); }).join("") + td(tScore(t).pend ? null : { s: tScore(t).s, m: tScore(t).m }) + "</tr></tbody></table></div>" +
        "<p class=\"t-hint\">绿色 80% 以上，黄色 60%–80%，红色低于 60%。没批改完的题不计入。</p>";
      var weakL = t.lessons.filter(function (no) { return row[no]; }).sort(function (a, b) { return row[a].s / row[a].m - row[b].s / row[b].m; })[0];
      if (weakL && row[weakL].s / row[weakL].m < 0.8) {
        var rp = reviewPart(lessonByNo(weakL));
        h += "<p class=\"rep-adv\">这一套 " + LN(weakL) + " 得分率最低。可以先做一套 <a href=\"#test-l" + weakL + "\">" + LN(weakL) + " 单元测</a>" + (rp ? "，或者到 <a href=\"#" + rp.id + "\">术语与复习</a> 刷术语" : "") + "。</p>";
      }
    }
    // time
    if (t.items.some(function (it) { return it.sp; })) {
      h += "<p class=\"rep-time\">用时：" + secs.map(function (k) {
        var its = t.items.filter(function (it) { return it.t === k; }), sp = its.reduce(function (a, it) { return a + (it.sp || 0); }, 0);
        return TSEC[k][0].replace(/^[一二三]、/, "") + " " + Math.round(sp / 60000) + " 分钟（建议 " + Math.round(sugMin(t, k) * its.length) + "）";
      }).join("　") + "</p>";
    }
    // weak items
    var weak = t.items.map(function (it, i) { return { it: it, i: i }; }).filter(function (o) { return o.it.sc != null && isWrongR(o.it.t, o.it.sc / o.it.max); });
    if (weak.length) {
      h += "<h4>需要回去复习的题（" + weak.length + "）</h4><ul class=\"rep-weak\">" + weak.map(function (o) {
        var it = o.it, d = dataOf(it); if (!d) return "";
        var go_ = "<a href=\"#\" data-scroll=\"ti-" + o.i + "\">看批改</a>";
        if (it.t === "term") return "<li><span class=\"t-tag\">术语</span> <span class=\"en\">" + esc(d.en) + "</span> → " + esc(d.zh) + "<span class=\"muted\"> · " + LN(it.lesson) + " " + srcLink(it.lesson, d.src) + "</span> " + go_ + "</li>";
        var p0 = d.paras.filter(function (p) { return p.n; })[0], part = p0 ? partOf(it.lesson, p0.n) : null;
        return "<li><span class=\"t-tag\">" + (it.t === "qa" ? "问答" : "英译汉") + "</span> " + LN(it.lesson) + " " + esc(d.label) + " · " + fmt(it.sc) + "/" + it.max +
          (p0 ? " · <a class=\"pk-link\" href=\"#\" data-peek=\"" + it.lesson + "|" + p0.n + "\">在旁边打开原文</a>" : "") + (part ? " · <a href=\"#" + part.id + "\">去讲义精读</a>" : "") + " · " + go_ + "</li>";
      }).join("") + "</ul>";
    }
    if (t.kind === "mock") h += "<h4>模拟测成绩走势</h4>" + (trendHTML(testsFor("mock"), t) || "<p class=\"t-hint\">再做一套就能看到走势。</p>");
    return h + "</div>";
  }
  /* time hints */
  var ACT = null;
  function sugMin(t, k) {
    var base = t.items.reduce(function (a, it) { return a + TSUG[it.t]; }, 0) || 1;
    var f = t.mode === "exam" && t.minutes ? t.minutes / base : 1;
    return TSUG[k] * f;
  }
  function timeOn(t, i) { if (t.finished) return; timeOff(t); ACT = { t: t, i: i, t0: Date.now() }; }
  function timeOff(t) {
    if (!ACT || (t && ACT.t !== t)) return;
    var it = ACT.t.items[ACT.i]; if (it) { it.sp = (it.sp || 0) + Math.max(0, Date.now() - ACT.t0); persistTest(ACT.t, true); }
    ACT = null;
  }
  function spOf(t, i) { var it = t.items[i]; return (it.sp || 0) + (ACT && ACT.t === t && ACT.i === i ? Date.now() - ACT.t0 : 0); }
  function showSug(t) {
    if (TCUR !== t) return;
    var fm = function (ms) { return Math.floor(ms / 60000); };
    var put = function (el, ms, sug) {
      if (!el) return;
      var over = !t.finished && ms > sug * 60000;
      el.textContent = t.finished ? (ms ? "用时 " + Math.max(1, Math.round(ms / 60000)) + " 分 · 建议 " + Math.round(sug) + " 分" : "") : "已用 " + fm(ms) + " 分 / 建议 " + Math.round(sug) + " 分";
      el.classList.toggle("over", over);
    };
    var ti = []; t.items.forEach(function (it, i) { if (it.t === "term") ti.push(i); });
    if (ti.length) put($("tsug-term"), ti.reduce(function (a, i) { return a + spOf(t, i); }, 0), sugMin(t, "term") * ti.length);
    t.items.forEach(function (it, i) { if (it.t !== "term") put($("tsug-" + i), spOf(t, i), sugMin(t, it.t)); });
  }
  setInterval(function () { if (TCUR && !TCUR.finished && ACT && CUR.view === "test") showSug(TCUR); }, 15000);
  /* paper */
  function paperHTML(items) {
    var E = esc, terms = [], qa = [], tr = [];
    items.forEach(function (x) { var d = BANK[x.lesson] && BANK[x.lesson].map[x.id]; if (!d) return; (x.type === "term" ? terms : x.type === "qa" ? qa : tr).push({ x: x, d: d }); });
    var lines = function (n) { var s = ""; for (var i = 0; i < n; i++) s += "<div class=\"ln\"></div>"; return s; };
    var psg = function (d) { return d.paras.map(function (p) { return "<p class=\"psg\">" + E(p.text) + "</p>"; }).join(""); };
    var h = "<!DOCTYPE html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><title>" + CO.subject + XN + "模拟试卷</title><style>" +
      "@page{size:A4;margin:18mm 16mm}body{font:15px/1.7 'Times New Roman','Songti SC','SimSun',serif;color:#111;max-width:180mm;margin:0 auto;padding:10mm 0}" +
      "h1{text-align:center;font-size:22px;margin:0 0 4px}.sub{text-align:center;margin:0 0 6px}.info{display:flex;justify-content:space-between;border-bottom:1.5px solid #111;padding-bottom:6px;margin-bottom:14px}" +
      "h2{font-size:17px;margin:22px 0 8px}ol.tm{padding-left:1.6em;columns:2;column-gap:10mm}ol.tm li{break-inside:avoid;margin:0 0 12px}.blank{display:block;border-bottom:1px solid #555;height:1.5em}" +
      ".q{break-inside:avoid-page;margin:0 0 16px}.src{font-size:12px;color:#555}.psg{margin:4px 0;text-align:justify}.qq{font-weight:bold;margin:8px 0 4px}.ln{border-bottom:1px solid #999;height:2em}" +
      ".key{break-before:page}.key h1{font-size:20px}.ka li{margin:0 0 6px}.pts{margin:4px 0 6px;padding-left:1.4em;font-size:13.5px}.ref{font-size:13.5px;border-left:3px solid #999;padding-left:8px;margin:4px 0 12px}" +
      "@media screen{body{padding:24px}.tip{background:#f4f1e8;padding:8px 12px;border-radius:4px;font-family:sans-serif;font-size:13px}}@media print{.tip{display:none}}</style></head><body>" +
      "<p class=\"tip\">用浏览器的“打印”（Ctrl/⌘ + P）打印本页，或选择“另存为 PDF”。参考答案在最后，另起一页。</p>" +
      "<h1>" + CO.subject + XN + "模拟试卷</h1><p class=\"sub\">考试范围：" + examLessons().map(function (x) { return LN(x.no); }).join("、") + " · 考试时间 " + EX.minutes + " 分钟 · 满分 " + (EX.terms.core + EX.terms.ext + EX.qa.n * QP + EX.trans.n * TP) + " 分</p>" +
      "<div class=\"info\"><span>姓名：__________</span><span>学号：__________</span><span>得分：__________</span></div>" +
      "<h2>一、法律术语英译汉（共 " + terms.length + " 小题，每小题 1 分，共 " + terms.length + " 分）</h2><ol class=\"tm\">" + terms.map(function (o) { return "<li>" + E(o.d.en) + "<span class=\"blank\"></span></li>"; }).join("") + "</ol>" +
      "<h2>二、" + EX.qa.title + "（共 " + qa.length + " 小题，每小题 " + QP + " 分，共 " + qa.length * QP + " 分）</h2><p>阅读下列课文段落，用英文回答问题。</p>" +
      qa.map(function (o, i) { return "<div class=\"q\"><p class=\"src\">" + (i + 1) + ".（" + LN(o.x.lesson) + "）</p>" + psg(o.d) + "<p class=\"qq\">Question: " + E(o.d.q) + "</p>" + lines(9) + "</div>"; }).join("") +
      "<h2>三、" + EX.trans.title + "（共 " + tr.length + " 小题，每小题 " + TP + " 分，共 " + tr.length * TP + " 分）</h2><p>将下列段落译成中文。</p>" +
      tr.map(function (o, i) { return "<div class=\"q\"><p class=\"src\">" + (i + 1) + ".（" + LN(o.x.lesson) + "）</p>" + psg(o.d) + lines(9) + "</div>"; }).join("") +
      "<section class=\"key\"><h1>参考答案与评分要点</h1><h2>一、" + EX.terms.title + "</h2><ol class=\"ka\">" + terms.map(function (o) { return "<li>" + E(o.d.en) + " —— " + E(o.d.zh) + (o.d.alt && o.d.alt.length ? "（也可：" + E(o.d.alt.join("、")) + "）" : "") + "</li>"; }).join("") + "</ol>" +
      "<h2>二、" + EX.qa.title + "（要点 " + QR.points + " 分 + 课文依据 " + QR.evidence + " 分 + 英文表达 " + QR.language + " 分）</h2>" + qa.map(function (o, i) { return "<p><b>" + (i + 1) + ".</b> " + E(o.d.q) + "</p><ol class=\"pts\">" + o.d.points.map(function (p) { return "<li>" + E(p) + "</li>"; }).join("") + "</ol><p class=\"ref\">" + E(o.d.ref) + "</p>"; }).join("") +
      "<h2>三、" + EX.trans.title + "</h2>" + tr.map(function (o, i) {
        return "<p><b>" + (i + 1) + ".</b>（" + LN(o.x.lesson) + " " + E(o.d.label) + "）</p><p class=\"ref\">" + E(o.d.zh) + "</p>" +
          (o.d.teach && o.d.teach.some(function (x) { return x.zh.length; }) ? "<p class=\"src\">" + LBL.notes + "译法：" + o.d.teach.filter(function (x) { return x.zh.length; }).map(function (x) { return E(x.zh[0]); }).join("；") + "</p>" : "");
      }).join("") + "</section></body></html>";
    return h;
  }
  /* combined glossary: #gloss */
  function showGlossAll() {
    stopTick(); showView("test"); CUR.lesson = null; CUR.part = null; TCUR = null; PARAS = {};
    crumbs([{ text: "" + XN + "模拟测", href: "#mock" }, { text: "" + allN() + "术语总复习" }]);
    $("test-head").innerHTML = "<div class=\"head-ic\">" + tile("layers") + "</div><p class=\"eyebrow\">" + CO.title + " · " + XN + "复习</p><h1>" + allN() + "术语总复习</h1><p class=\"zh-title\">" + examLessons().map(function (x) { return "" + LN(x.no); }).join("、") + " 的术语表与闪卡</p>";
    var body = $("test-body"); body.classList.remove("t-exam");
    body.innerHTML = "<p class=\"t-note\">" + XN + "第一题是术语英译汉。这里把" + allN() + "题库里的全部术语合在一起；闪卡进度与各课“术语与复习”里的术语表共用，左边圆点表示掌握程度。</p><div class=\"gl-app\" id=\"gl-app\" data-gloss=\"all\"><p class=\"load-msg\">正在加载术语……</p></div>";
    initGloss($("gl-app"));
    window.scrollTo(0, 0);
  }

  function aiOff() { AI.sample = null; root.classList.remove("ai-on"); hideSel(); $("ai-note").hidden = false; try { renderBooks(); } catch (e) {} }
  try { renderBooks(); } catch (e) {}
  route();
  (function boot() {
    if (!window.claude || typeof window.claude.use !== "function") { $("ai-note").hidden = false; setStore("local"); return; }
    window.addEventListener("online", function () { if (!AI.db) { attempt = 0; connect(); } });
    window.claude.use("downloads").then(function (d) { if (d) { AI.downloads = d; root.classList.add("dl-on"); } }).catch(function () {});
    Promise.all([window.claude.use("sample"), window.claude.use("db"), window.claude.use("user")]).then(function (r) {
      if (r[0]) { AI.sample = r[0]; root.classList.add("ai-on"); try { renderBooks(); } catch (e) {} } else $("ai-note").hidden = false;
      if (!r[1] || !r[2]) { setStore("local"); return; }
      return r[2].id().then(function (uid) {
        if (!uid) { setStore("local"); return; }
        AI.dbNs = r[1]; AI.uid = uid; connect();
      });
    }).catch(function () { setStore("local"); $("ai-note").hidden = false; });
  })();
})();
