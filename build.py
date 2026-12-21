# -*- coding: utf-8 -*-
"""Builds the course site: out/index.html (shell + catalog + script) and out/parts/<part>.html (one fragment per ready part)."""
import re, html, sys, os, json, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "content"))
# 内容文件改了就要重新读：不写 .pyc，并清掉旧的缓存（否则同一秒内改过的文件可能读到旧内容）
sys.dont_write_bytecode = True
import shutil; shutil.rmtree(os.path.join(HERE, "content", "__pycache__"), ignore_errors=True)

CAT = {"t": "法律术语", "l": "拉丁语·格言", "s": "法律句式", "g": "语法难点", "c": "高频搭配", "x": "教材勘误"}
NOTE_KIND = {"术语": "t", "拉丁": "l", "句式": "s", "语法": "g", "搭配": "c", "词汇": "c", "结构": "p", "联系": "r"}
MARK_RE = re.compile(r"\{([tlsgcx])\|([^|{}]+)\|([^{}]+)\}")

sys.path.insert(0, HERE)
from course import COURSE, LESSONS  # 课程配置与目录：见 course.py

def _lesson_order(L):
    """网页上各课按页面课号排（有 shown 用 shown，否则用 no），与 course.py 里登记的先后无关。"""
    s = L.get("shown", L["no"])
    try:
        return (0, float(s), L["no"])
    except (TypeError, ValueError):
        return (1, str(s), L["no"])
LESSONS.sort(key=_lesson_order)
LBL = COURSE["labels"]
CAT["x"] = COURSE["labels"].get("err", CAT["x"])  # 勘误标注的名称：course.py 的 labels.err
TB = COURSE["textbook"]
def LN(no):
    L = next((x for x in LESSONS if x["no"] == no), {})
    return COURSE["lesson_label"].replace("{no}", str(L.get("shown", no)))  # shown：页面上显示的课号

def pkey(lesson, n): return f"l{lesson}-p{n}"

def mark(s):
    def rep(m):
        k, text, gloss = m.group(1), m.group(2), m.group(3)
        return (f'<span class="m {k}" tabindex="0" role="button" data-k="{k}" '
                f'data-g="{html.escape(gloss, quote=True)}">{text}</span>')
    out = MARK_RE.sub(rep, s)
    assert "{" not in out and "}" not in out, out[:200]
    return out

PEEK_LESSON = [1]
def is_case(p):
    """判例精读部分：标题以“判例”开头（如“判例精读（上）”），或部分里写了 "case": True。其中段落自动收录的术语带 case 标签。"""
    return bool(p.get("case")) or str(p.get("title", "")).startswith("判例")
def en(s):
    s = re.sub(r"«(.+?)»", r'<span class="en">\1</span>', s)
    return re.sub(r"\[¶(\d+)\]", lambda m: f'<a class="pk-link" href="#" data-peek="{PEEK_LESSON[0]}|{m.group(1)}" title="在旁边打开这一段正文">¶{m.group(1)}</a>', s)

def note(kind, body):
    if kind == "法理": return f'<aside class="box law"><h4>法理延伸</h4><div>{en(body)}</div></aside>'
    if kind == "勘误": return f'<aside class="box err"><h4>{CAT["x"]}</h4><div>{en(body)}</div></aside>'
    assert kind in NOTE_KIND, f"讲解类别“{kind}”不存在，只能用：{'、'.join(list(NOTE_KIND) + ['法理', '勘误'])}（修辞、译法等可归入句式、词汇或搭配）"
    k = NOTE_KIND[kind]
    if kind == "结构":
        rows = "".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in body)
        return f'<div class="note"><span class="tag k-p">结构</span><dl class="parse">{rows}</dl></div>'
    return f'<div class="note"><span class="tag k-{k}">{kind}</span><p>{en(body)}</p></div>'

def steps_block(k, st):
    if not st: return ""
    A = lambda x: html.escape(x, quote=True)
    kws = ""
    for i, w in enumerate(st["kw"], 1):
        kws += (f'<div class="kw" data-i="{i}" data-src="{A(w["src"])}" data-ans="{A("|".join(w["ans"]))}" data-near="{A("|".join(w["near"]))}">'
                f'<div class="kw-row"><span class="kw-zh">{w["zh"]}</span><input class="kw-in" type="text" lang="en" autocomplete="off" spellcheck="false" aria-label="{A(w["zh"])} 的英文">'
                f'<button type="button" class="btn sm kw-check">核对</button></div>'
                f'<div class="kw-tools"><button type="button" class="linkbtn kw-hint">提示</button><button type="button" class="linkbtn kw-show">看答案</button><span class="kw-used"></span></div>'
                f'<p class="kw-hintbox" hidden>{w["hint"]}</p>'
                f'<div class="kw-res" hidden><p class="kw-v"></p><p class="kw-ref">参考：<b class="en">{w["ans"][0]}</b>'
                + (f'<span class="kw-alt">　也可以：<span class="en">{"；".join(w["ans"][1:4])}</span></span>' if len(w["ans"]) > 1 else "")
                + f'</p><p class="kw-note">{en(w["note"])}</p>'
                f'<p class="kw-act"><button type="button" class="linkbtn2 kw-add">收入表达本</button><button type="button" class="linkbtn ai-only kw-ask">问 AI 我的译法行不行</button></p></div></div>')
    sks = ""
    for i, (zh, tpl, note_) in enumerate(st["sk"], 1):
        full = re.sub(r"\[\[([^\]]+)\]\]", lambda m: m.group(1).split("|")[0], tpl)
        body = re.sub(r"\[\[([^\]]+)\]\]", lambda m: f'<input class="sk-in" type="text" lang="en" autocomplete="off" spellcheck="false" data-ans="{A(m.group(1))}" style="width:{max(4, len(m.group(1).split("|")[0]) + 2)}ch" aria-label="填空">', tpl)
        sks += (f'<div class="sk" data-i="{i}"><p class="sk-zh">{zh}</p><p class="sk-en">{body}</p>'
                f'<p class="sk-tools"><button type="button" class="btn sm sk-check">核对</button><button type="button" class="linkbtn sk-show">看答案</button></p>'
                f'<div class="sk-res" hidden><p class="sk-full en-ref">{full}</p><p class="kw-note">{en(note_)}</p></div></div>')
    return (f'<details class="steps" id="steps-{k}"><summary>分步翻译：先译关键词，再搭句子骨架 <span class="st-prog" id="stp-{k}"></span></summary>'
            f'<div class="st-body"><h5>第一步　关键词汇与表达</h5><p class="st-tip">写出英文后点“核对”。卡住了可以先看提示，再不会就看答案。点中文词，原文对应处会高亮。</p>{kws}'
            f'<h5>第二步　句子骨架</h5><p class="st-tip">只填空格，把英文句子的主干搭起来。</p>{sks}'
            f'<p class="st-tip st-next">两步都做完后，在下面“我的英译”里把整段译出来，上方的词汇卡会列出你刚才的答案。</p></div></details>')

def para(lesson, p, direction="e2c", tw=False, steps=None):
    n = p["n"]; k = pkey(lesson, n)
    q = " quote" if p.get("quote") else ""
    if direction == "c2e": q += " zh-src"
    rec = p.get("rec")
    notes = "".join(note(kd, b) for kd, b in p["notes"])
    c2e = direction == "c2e"
    ph = "用英文译出这段，写完点“提交批改”。" if c2e else "先自己译一遍，写完点“提交批改”，再展开参考译文对照。"
    return f'''
<article class="para{' rec' if rec else ''}{' tw' if tw else ''}" id="{k}" data-key="{k}" data-dir="{direction}">
  <div class="pn"><span aria-hidden="true">¶{n}</span>{'<span class="recbadge">推荐试译</span>' if rec else ''}<span class="badge" id="badge-{k}" hidden></span></div>
  <div class="main">
    <p class="orig{q}" data-hl="{k}" data-n="{n}" data-label="¶{n}">{mark(p["en"])}</p>
    {steps_block(k, steps)}
    <details class="try" id="tryd-{k}"{' open' if tw else ''}>
      <summary>{'我的英译' if c2e else '我的试译'}</summary>{f'<div class="mycard" id="mycard-{k}" hidden></div>' if steps else ''}
      <textarea class="try-in" id="try-{k}" data-key="{k}" rows="{6 if tw else 4}" placeholder="{ph}"{' lang="en" spellcheck="true"' if c2e else ''}></textarea>
      <div class="try-bar">
        <span class="save" id="save-{k}"></span>
        <button type="button" class="btn sm ai-only grade" id="grade-{k}" data-key="{k}">提交批改</button>
        <button type="button" class="btn sm ghost" id="stop-{k}" hidden>停止</button>
      </div>
    </details>
    <div class="fb" id="fb-{k}"></div>
    <details class="tr">
      <summary>{'英文参考译文' if c2e else '参考译文'}</summary>
      <p class="zh{' en-ref' if c2e else ''}">{p["zh"]}</p>
    </details>
    <button type="button" class="linkbtn ai-only ask-para" data-key="{k}">就本段提问</button>
  </div>
  <div class="notes">{notes}</div>
</article>'''

def fragment(lesson, part, mod):
    PEEK_LESSON[0] = lesson["no"]
    pid = part["id"]
    secs, toc = [], []
    for pid_, label, html_ in getattr(mod, "PRE", []):
        toc.append(f'<li><a href="#" data-scroll="{pid}-{pid_}"><span class="mono">导读</span>{label}</a></li>')
        secs.append(html_)
    for s in mod.SECTIONS:
        sid = f'{pid}-{s["id"]}'
        toc.append(f'<li><a href="#" data-scroll="{sid}"><span class="mono">{s["range"]}</span>{s["kicker"]}　{s["title"]}</a></li>')
        body = "".join(para(lesson["no"], p) for p in s["paras"])
        secs.append(f'''
<section class="part" id="{sid}">
  <header class="part-h">
    <p class="kicker">{s["kicker"]} · <span class="mono">{s["range"]}</span></p>
    <h2>{s["title"]}</h2>
    <p class="intro">{s["intro"]}</p>
  </header>
  {body}
</section>''')
    recap = ""
    if getattr(mod, "RECAP", None):
        rid = f"{pid}-recap"
        rtitle = getattr(mod, "RECAP_TITLE", "高频句式")
        rintro = getattr(mod, "RECAP_INTRO", "这些句式在翻译考试和法律写作中都能直接用上。完整的术语表和对照表放在“辅助材料”部分。")
        rh = getattr(mod, "RECAP_HEAD", ("句式", "译法", "出处", "例"))
        exc = "" if hasattr(mod, "RECAP_HEAD") else " en"
        toc.append(f'<li><a href="#" data-scroll="{rid}"><span class="mono">小结</span>本部分{rtitle}</a></li>')
        rows = "".join(f'<tr><td class="en">{a}</td><td>{b}</td><td class="mono">{c}</td><td class="ex{exc}">{d}</td></tr>' for a, b, c, d in mod.RECAP)
        recap = f'''
<section class="recap" id="{rid}">
  <p class="kicker">本部分小结</p>
  <h2>{rtitle}{len(mod.RECAP)}条</h2>
  <p class="intro">{rintro}</p>
  <div class="tablebox"><table>
    <thead><tr><th>{rh[0]}</th><th>{rh[1]}</th><th>{rh[2]}</th><th>{rh[3]}</th></tr></thead>
    <tbody>{rows}</tbody>
  </table></div>
</section>'''
    srcl = lesson.get("source") or f'{TB} {LN(lesson["no"])}《{lesson["en"]}》'  # 原文不是课本时，在 course.py 这一课写 "source"
    foot = f'<p class="foot">原文据{srcl}。讲解中的法条、判例信息供学习参考，引用前请核对原始出处。</p>'
    return f'<template class="toc">{"".join(toc)}</template>' + "".join(secs) + recap + foot

LET = "ABCDE"
def plain(s): return re.sub(r"\{[tlsgcx]\|([^|{}]+)\|[^{}]+\}", r"\1", s)
def keyattr(k): return html.escape(k or "", quote=True)

def glos_table(it, lets=LET):
    rows = it.get("glos")
    if not rows: return ""
    keys = (it.get("key") or "").split()
    body = ""
    for j, (pos, ipa, mean, why) in enumerate(rows):
        L = lets[j]
        cls = ' class="ok"' if keys and L == keys[0] else (' class="alt"' if L in keys else "")
        mark = "✓ " if L in keys else ""
        body += (f'<tr{cls}><td class="g-o"><b>{L}</b> <span class="en">{it["opts"][j]}</span></td><td class="g-p">{pos}</td>'
                 f'<td class="g-i">{ipa}</td><td class="g-m">{mean}</td><td class="g-w">{mark}{en(why)}</td></tr>')
    return ('<div class="glos-wrap"><table class="glos"><caption>选项速览</caption><thead><tr><th>选项</th><th>词性</th><th>音标</th><th>意思</th><th>为什么选 / 不选</th></tr></thead>'
            f'<tbody>{body}</tbody></table></div>')

def qx_block(it, extra=""):
    h = '<div class="qx" hidden><p class="verdict"></p>' + glos_table(it, it.get("letters", LET))
    if it.get("word"): h += f'<p class="wordline">{en(it["word"])}</p>'
    if it.get("zh"): h += f'<p class="zh-s">句意：{it["zh"]}</p>'
    h += f'<div class="exp">{"".join("<p>" + en(x) + "</p>" for x in ([it["ex"]] if isinstance(it["ex"], str) else it["ex"]))}</div>'
    if it.get("law"): h += f'<aside class="box law"><h4>法律知识</h4><div>{en(it["law"])}</div></aside>'
    if it.get("flag"): h += f'<aside class="box err"><h4>题目存疑</h4><div>{en(it["flag"])}</div></aside>'
    return h + extra + '</div>'

def qitem(L, sid, i, it, ordv, label, paras=None, instant=False):
    k = f"l{L['no']}-{sid}-{i}"
    stem = en(it["q"]).replace("___", '<span class="gap" aria-label="空格"></span>')
    lets = it.get("letters", LET)
    opts = "".join(f'<button type="button" class="opt" data-o="{lets[j]}"><b>{lets[j]}</b><span class="ot">{o}</span></button>' for j, o in enumerate(it.get("opts", [])))
    ev = ""
    for n, t in it.get("ev", []):
        assert paras and t in plain(paras[n]), (k, n, t)
        ev += f'<button type="button" class="linkbtn ev-btn" data-ev="{pkey(L["no"], n)}" data-evt="{html.escape(t, quote=True)}">原文依据 ¶{n}</button>'
    if ev: ev = f'<p>{ev}</p>'
    if it.get("sa"):
        # short-answer question: free English answer, saved per set; reference + points shown after submission
        assert it.get("points") and it.get("ref") and not it.get("opts") and not it.get("key"), k
        pts = "".join(f"<li>{html.escape(x)}</li>" for x in it["points"])
        ref = (f'<div class="sa-ref"><h5>评分要点</h5><ol class="tq-pts">{pts}</ol>'
               f'<h5>参考答案</h5><p class="en-ref">{html.escape(it["ref"])}</p></div>{ev}'
               f'<p class="sa-act"><button type="button" class="btn sm ai-only sa-grade">请 AI 批改</button><span class="sa-gst"></span></p><div class="sa-fb"></div>')
        if it.get("ctx"):  # 题目旁边没有课文时（如课后作业），附上批改用的课文段落（不显示）
            ref += '<div class="sa-ctx" hidden>' + "".join(f'<p>¶{n} {html.escape(plain(paras[n]))}</p>' for n in it["ctx"]) + "</div>"
        return f'''
<article class="qz sa" id="{k}" data-q="{i}" data-key="" data-blk="{k}" data-n="{ordv:.4f}" data-label="{label}">
  <div class="qn">{i}</div>
  <div class="qbody">
    <p class="stem" data-hl="{k}" data-n="{ordv:.4f}" data-label="{label}">{stem}</p>
    <div class="sa-box"><textarea class="sa-in" lang="en" spellcheck="true" rows="6" placeholder="用英文作答，会自动保存。交卷后可以看参考答案和评分要点。" aria-label="第 {i} 题作答"></textarea><p class="sa-meta"><span class="sa-wc"></span><span class="sa-st"></span></p></div>
    <div class="qtools"><button type="button" class="linkbtn ai-only ask-q" data-key="{k}">问 AI</button></div>
    {qx_block(it, ref)}
  </div>
</article>'''
    tools = ('<button type="button" class="linkbtn show-ans">直接看答案</button>' if instant else '') + f'<button type="button" class="linkbtn ai-only ask-q" data-key="{k}">问 AI</button><span class="wcnt"></span>'
    return f'''
<article class="qz" id="{k}" data-q="{i}" data-key="{keyattr(it.get("key"))}" data-blk="{k}" data-n="{ordv:.4f}" data-label="{label}">
  <div class="qn">{i}</div>
  <div class="qbody">
    <p class="stem" data-hl="{k}" data-n="{ordv:.4f}" data-label="{label}">{stem}</p>
    <div class="opts" role="group" aria-label="选项">{opts}</div>
    <div class="qtools">{tools}</div>
    {qx_block(it, ev)}
  </div>
</article>'''

def sec_head(pid, S, extra=""):
    return f'''<header class="part-h">
    <p class="kicker">{S["kicker"]}</p>
    <h2>{S["title"]}</h2>
    <p class="intro">{S["intro"]}</p>{extra}
  </header>'''

def key_skew(where, qs, mod):
    """网页不打乱选项：一组选择题里正确答案过多落在同一个字母上，做题的人会发现规律。只提示，不报错。"""
    ks = [q.get("key") for q in qs if isinstance(q.get("key"), str) and len(q.get("key")) == 1 and q.get("opts")]
    if len(ks) < 5: return
    top = max(set(ks), key=ks.count)
    if ks.count(top) / len(ks) > 0.6:
        print(f"提示：{where} 共 {len(ks)} 道选择题，{ks.count(top)} 道的答案是 {top}。可运行 python3 tools/rebalance_keys.py content/{mod.__name__}.py 自动分散（同时改选项释义和解析里的字母）。")

def practice_fragment(L, part, mod):
    pid, no = part["id"], L["no"]
    PEEK_LESSON[0] = no
    secs, toc, sets = [], [], {}
    for S in mod.SETS: key_skew(f"{part['id']} {S.get('short') or S['id']}", S.get("items") or S.get("qs") or [], mod)
    for S in mod.SETS:
        sid, setid = S["id"], f"l{no}-{S['id']}"
        anchor = f"{pid}-{sid}"
        toc.append(f'<li><a href="#" data-scroll="{anchor}"><span class="mono">{S["toc"][0]}</span>{S["toc"][1]}</a></li>')
        attrs = f'id="{anchor}" data-set="{setid}" data-mode="{S["mode"]}" data-group="{S["group"]}"'
        if S["kind"] == "vocab":
            items = "".join(qitem(L, sid, i + 1, it, S["ord"] + (i + 1) / 100, f'{S["short"]} 第{i + 1}题', instant=True) for i, it in enumerate(S["items"]))
            sets[setid] = len(S["items"])
            secs.append(f'''
<section class="part qset" {attrs}>
  {sec_head(pid, S)}
  <div class="setbar"><span class="set-stat"></span><button type="button" class="btn ghost sm set-redo" hidden>重做本组</button></div>
  {items}
</section>''')
        elif S["kind"] == "cloze":
            where, ps = {}, []
            for j, para_ in enumerate(S["paras"]):
                k = f"l{no}-{sid}-{j + 1}"
                ordv = S["ord"] + (j + 1) / 100
                def blank(m):
                    q = int(m.group(1)); it = S["items"][q - 1]; where[q] = k
                    return f'<button type="button" class="blank" id="l{no}-{sid}-b{q}" data-q="{q}" data-key="{keyattr(it.get("key"))}" data-opts="{html.escape("|".join(it["opts"]), quote=True)}">({q})</button>'
                body = re.sub(r"\[\[(\d+)\]\]", blank, para_["en"])
                ps.append(f'<p class="cz-p" id="{k}" data-blk="{k}" data-hl="{k}" data-n="{ordv:.4f}" data-label="完形 第{j + 1}段">{body}</p>')
            assert sorted(where) == list(range(1, len(S["items"]) + 1)), where
            sets[setid] = len(S["items"])
            xs = ""
            for q, it in enumerate(S["items"], 1):
                keys = (it.get("key") or "").split()
                ans = " / ".join(f"{x} {it['opts'][LET.index(x)]}" for x in keys) or "存疑"
                opts = "　".join(f"{LET[j]}) {o}" for j, o in enumerate(it["opts"]))
                xk = f"l{no}-{sid}-x{q}"
                pord = S["ord"] + (int(where[q].rsplit("-", 1)[1])) / 100 + q / 10000
                xs += f'''<div class="cz-x" data-q="{q}" data-blk="{xk}" id="{xk}" data-para="{where[q]}" data-alt="l{no}-{sid}-b{q}" data-n="{pord:.4f}" data-label="完形 第{q}空">
  <p class="cx-h"><span class="mono">({q})</span>答案：<span class="en">{ans}</span></p>
  <p class="verdict"></p>
  {glos_table(it)}
  {"".join("<p>" + en(x) + "</p>" for x in ([it["ex"]] if isinstance(it["ex"], str) else it["ex"]))}
  {f'<aside class="box err"><h4>题目存疑</h4><div>{en(it["flag"])}</div></aside>' if it.get("flag") else ""}
</div>'''
            tr = "".join(f'<p class="zh">{x["zh"]}</p>' for x in S["paras"])
            secs.append(f'''
<section class="part qset cz" {attrs}>
  {sec_head(pid, S)}
  <div class="cz-text">{"".join(ps)}</div>
  <div class="setbar"><span class="set-stat"></span><button type="button" class="btn sm set-submit">交卷</button><button type="button" class="btn ghost sm set-redo" hidden>重做本组</button></div>
  <div class="cz-ex" hidden>
    <h3>逐空解析</h3>{xs}
    {('<h3>本文要点</h3>' + "".join("<p>" + en(x) + "</p>" for x in S["after"])) if S.get("after") else ""}
    <details class="tr cz-tr"><summary>全文参考译文</summary>{tr}</details>
  </div>
</section>''')
        else:
            pmap = {x["n"]: x["en"] for x in S["paras"]}
            last = S["paras"][-1]["n"]
            qs = "".join(qitem(L, sid, i + 1, it, last + (i + 1) / 100, f'{S["short"]} 第{i + 1}题', paras=pmap) for i, it in enumerate(S["qs"]))
            sets[setid] = len(S["qs"])
            body = "".join(para(no, x) for x in S["paras"])
            note = '<p class="exam-note">考试模式已打开：交卷前原文不显示标注、讲解和参考译文，高亮和批注照常可用。想先学再做，可以在上方工具栏关闭考试模式。</p>'
            secs.append(f'''
<section class="part qset rd" {attrs}>
  {sec_head(pid, S, note)}
  <div class="rd-grid">
    <div class="rd-text">{body}</div>
    <aside class="rd-q" aria-label="{S["short"]}题目">
      <div class="rq-head"><span class="rq-pos"></span><span class="rq-nav"><button type="button" class="rq-prev" aria-label="上一题">‹</button><button type="button" class="rq-next" aria-label="下一题">›</button></span><button type="button" class="btn ghost sm rq-exp">展开</button></div>
      <div class="rq-list">{qs}</div>
      <div class="rq-foot"><span class="set-stat"></span><button type="button" class="btn sm set-submit">交卷</button><button type="button" class="btn ghost sm set-redo" hidden>重做本组</button></div>
    </aside>
  </div>
</section>''')
    foot_t = getattr(mod, "FOOT", None) or f'题目与阅读原文据{TB} {LN(no)}《{L["en"]}》课后练习。答案与解析由讲义编写，存疑的题目已单独标出。'  # 自编题目时在内容文件里写 FOOT
    foot = f'<p class="foot">{foot_t}</p>'
    return f'<template class="toc">{"".join(toc)}</template>' + "".join(secs) + foot, sets

def tw_fragment(L, part, mod):
    pid, no = part["id"], L["no"]
    PEEK_LESSON[0] = no
    TW = mod.TW  # 每课的页面文字（标题、说明、页脚），见 content/l7_5.py
    toc = [("导读", TW["toc_guide"], "gd"), ("翻译", "英译汉", "e2c"), ("翻译", "汉译英", "c2e"), ("写作", "写作", "w"), ("要点", "汉英术语表", "tm")]
    tochtml = "".join(f'<li><a href="#" data-scroll="{pid}-{a}"><span class="mono">{x}</span>{y}</a></li>' for x, y, a in toc)
    # guide
    gps = "".join(f'<p class="gd-p" id="l{no}-gd-{i + 1}" data-blk="l{no}-gd-{i + 1}" data-hl="l{no}-gd-{i + 1}" data-n="{mod.E2C[0]["n"] - 1 + (i + 1) / 100:.4f}" data-label="导读 第{i + 1}段">{t}</p>' for i, t in enumerate(mod.GUIDE_TEXT))
    def leaf(t):
        name, en_, kids, where = t
        k = "".join(f"<li>{x}</li>" for x in kids)
        return f'<li><div class="tn"><b>{name}</b><span class="en">{en_}</span></div>' + (f'<ul class="tk">{k}</ul>' if k else "") + f'<p class="tw-where">{where}</p></li>'
    # 导读版块按内容文件里有什么就排什么：类型图 GUIDE_TREE、分组词表 GUIDE_GROUPS、术语对照 GUIDE_TERMS、翻译提示 GUIDE_TIPS
    blocks = ""
    if getattr(mod, "GUIDE_TREE", None):
        tree = "".join(f'<li class="tb"><div class="tn top"><b>{a}</b><span class="en">{b}</span></div><ul>{"".join(leaf(x) for x in c)}</ul></li>' for a, b, c in mod.GUIDE_TREE)
        blocks += f'''
  <h3 class="gd-h">{TW["tree_h"]}</h3>
  <ul class="gd-tree"><li class="root"><div class="tn top"><b>{TW["tree_root"][0]}</b><span class="en">{TW["tree_root"][1]}</span></div><ul>{tree}</ul></li></ul>'''
    if getattr(mod, "GUIDE_GROUPS", None):
        gn, gi = mod.ESSAY["n"] + 0.4, 0
        A = lambda x: html.escape(x, quote=True)
        gh = ""
        for gname, gintro, rows in mod.GUIDE_GROUPS:
            trs = ""
            for word, pair, zh, note, hot in rows:
                gi += 1
                trs += (f'<tr{" class=hot" if hot else ""}><td class="en">{word}{"<span class=gd-hot>高频</span>" if hot else ""}</td><td class="en">{pair}</td><td>{zh}</td><td>{en(note)}</td>'
                        f'<td><button type="button" class="linkbtn2 term-add" data-i="{gi - 1}" data-zh="{A(re.sub(r"<[^>]+>", "", zh))}" data-en="{A(word)}" data-src="{A(TW["groups_src"])}" '
                        f'data-n="{gn + gi / 1000:.4f}" data-key="l{no}-gd-w{gi}" data-label="{A(TW["groups_src"])}">收录</button></td></tr>')
            gh += (f'<h4 class="gd-gh">{gname}</h4>' + (f'<p class="gd-gi">{en(gintro)}</p>' if gintro else "") +
                   f'<div class="glos-wrap"><table class="glos gd-words"><thead><tr><th>词条</th><th>对应词</th><th>课本释义</th><th>说明</th><th></th></tr></thead><tbody>{trs}</tbody></table></div>')
        blocks += f'''
  <h3 class="gd-h">{TW["groups_h"]}</h3>
  {gh}'''
    if getattr(mod, "GUIDE_TERMS", None):
        terms = "".join(f'<tr><td>{a}</td><td class="en">{b}</td><td>{en(c)}</td></tr>' for a, b, c in mod.GUIDE_TERMS)
        blocks += f'''
  <h3 class="gd-h">{TW["terms_h"]}</h3>
  <div class="glos-wrap"><table class="glos gd-terms"><thead><tr><th>中文</th><th>英文</th><th>说明</th></tr></thead><tbody>{terms}</tbody></table></div>'''
    if getattr(mod, "GUIDE_TIPS", None):
        tips = "".join(f'<div class="gd-tip"><h4>{a}</h4><p>{en(b)}</p></div>' for a, b in mod.GUIDE_TIPS)
        blocks += f'''
  <h3 class="gd-h">{TW["tips_h"]}</h3>
  <div class="gd-tips">{tips}</div>'''
    guide = f'''
<section class="part gd-sec" id="{pid}-gd">
  <header class="part-h"><p class="kicker">{TW["guide_kicker"]}</p><h2>{TW["guide_h"]}</h2>
  <p class="intro">{TW["guide_intro"]}</p></header>
  <div class="gd-text">{gps}</div>{blocks}
</section>'''
    exam_note = '<p class="exam-note tw-note">考试模式已打开：每段提交批改之前，不显示标注、讲解和参考译文。想先学再译，可以在上方工具栏关闭考试模式。</p>'
    e2c = "".join(para(no, x, "e2c", True) for x in mod.E2C)
    c2e = "".join(para(no, x, "c2e", True, getattr(mod, "STEPS", {}).get(x["n"])) for x in mod.C2E)
    secs = [guide, f'''
<section class="part tw-sec" id="{pid}-e2c">
  <header class="part-h"><p class="kicker">翻译练习 · 英译汉 · ¶{mod.E2C[0]["n"]}–¶{mod.E2C[-1]["n"]}</p><h2>{TW["e2c_h"]}</h2>
  <p class="intro">{TW["e2c_intro"]}</p>{exam_note}</header>
  {e2c}
</section>''', f'''
<section class="part tw-sec" id="{pid}-c2e">
  <header class="part-h"><p class="kicker">翻译练习 · 汉译英 · ¶{mod.C2E[0]["n"]}–¶{mod.C2E[-1]["n"]}</p><h2>{TW["c2e_h"]}</h2>
  <p class="intro">{TW["c2e_intro"]}</p>{exam_note}</header>
  {c2e}
</section>''']
    E = mod.ESSAY
    k = pkey(no, E["n"])
    opts = "".join(f'<option value="{a}">{b}</option>' for a, b, c in E["topics"])
    topics = "".join(f'<div class="w-topic-i"><h4>{b}</h4><p>{en(c)}</p></div>' for a, b, c in E["topics"])
    outl = "".join(f'<div class="w-outline"><h4>{t}</h4><dl>' + "".join(f"<dt>{a}</dt><dd>{en(b)}</dd>" for a, b in rows) + "</dl></div>" for t, rows in E["outlines"])
    mats = "".join(f'<h4 class="w-cat">{c}</h4>' + "".join(f'<div class="w-mat"><b>{a}</b><p>{en(b)}</p></div>' for a, b in rows) for c, rows in E["materials"])
    pats = "".join(f'<h4 class="w-cat">{c}</h4>' + "".join(f'<div class="w-pat"><p class="en-l">{a}</p><p class="zh-s">{en(b)}</p></div>' for a, b in rows) for c, rows in E["patterns"])
    sample = f'<h4 class="sample-t">{E["sample_title"]}</h4>' + "".join(f'<p>{x}</p>' for x in E["sample"])
    essay = f'''
<section class="part tw-sec essay-sec" id="{pid}-w">
  <header class="part-h"><p class="kicker">写作</p><h2>{TW["essay_h"]}</h2>
  <p class="intro">{TW["essay_intro"].format(words=E["words"], minutes=E["minutes"])}</p></header>
  <div class="w-grid">
    <div class="w-main">
      <article class="para essay tw" id="{k}" data-key="{k}" data-dir="essay">
        <div class="pn"><span aria-hidden="true">写作</span><span class="badge" id="badge-{k}" hidden></span></div>
        <div class="main">
          <label class="w-pick">题目 <select id="w-topic">{opts}</select></label>
          <p class="orig w-prompt" data-hl="{k}" data-n="{E["n"]}" data-label="写作题目">{E["prompt_en"]}</p>
          <p class="w-prompt-zh">{E["prompt_zh"]}</p>
          <div class="w-timer" id="w-timer" hidden><span class="w-clock" id="w-clock">{E["minutes"]}:00</span><button type="button" class="btn sm" id="w-start">开始计时</button><button type="button" class="btn sm ghost" id="w-reset">重置</button><span class="w-msg" id="w-msg"></span></div>
          <details class="try" id="tryd-{k}" open>
            <summary>我的作文</summary>
            <textarea class="try-in essay-in" id="try-{k}" data-key="{k}" rows="18" lang="en" spellcheck="true" placeholder="在这里用英文写作。草稿会自动保存。"></textarea>
            <div class="try-bar">
              <span class="wc" id="wc-{k}">0 词</span>
              <span class="save" id="save-{k}"></span>
              <button type="button" class="btn sm ai-only grade" id="grade-{k}" data-key="{k}">提交批改</button>
              <button type="button" class="btn sm ghost" id="stop-{k}" hidden>停止</button>
            </div>
          </details>
          <div class="fb" id="fb-{k}"></div>
          <p class="sample-lock" id="lock-{k}">范文会在你提交第一稿之后出现。</p>
          <details class="tr sample" id="sample-{k}" hidden><summary>{TW["sample_label"]}</summary><div class="zh en-ref sample-body">{sample}</div></details>
          <button type="button" class="linkbtn ai-only ask-para" data-key="{k}">就作文提问</button>
        </div>
      </article>
    </div>
    <aside class="w-side" aria-label="写作参考">
      <div class="w-tabs" role="tablist">
        <button type="button" role="tab" data-wt="topic" aria-selected="true">题目与提纲</button>
        <button type="button" role="tab" data-wt="mat" aria-selected="false">素材库</button>
        <button type="button" role="tab" data-wt="pat" aria-selected="false">句式</button>
        <button type="button" role="tab" data-wt="find" aria-selected="false">正文速查</button>
      </div>
      <div class="w-pane" data-wp="topic">{topics}{outl}</div>
      <div class="w-pane" data-wp="mat" hidden>{mats}</div>
      <div class="w-pane" data-wp="pat" hidden>{pats}</div>
      <div class="w-pane" data-wp="find" hidden><input type="search" id="w-find" placeholder="{TW["find_ph"]}"><div id="w-res"><p class="empty">输入关键词，查 {LN(no)} 各部分的正文段落，点结果在旁边打开原文。</p></div></div>
    </aside>
  </div>
</section>'''
    secs.append(essay)
    rows = "".join(f'<tr id="l{no}-tm-{i + 1}"><td>{a}</td><td class="en">{b}</td><td class="tm-src">{c}</td><td><button type="button" class="linkbtn2 term-add" data-i="{i}" data-zh="{html.escape(a, quote=True)}" data-en="{html.escape(b, quote=True)}" data-src="{html.escape(c, quote=True)}">收录</button></td></tr>' for i, (a, b, c) in enumerate(mod.TERMS))
    secs.append(f'''
<section class="part tm-sec" id="{pid}-tm">
  <header class="part-h"><p class="kicker">本部分要点</p><h2>汉英法律术语表</h2>
  <p class="intro">从导读、两篇翻译和写作素材中整理的 {len(mod.TERMS)} 组术语，对应考试的术语翻译题。点“收录”直接存入表达本，不需要等 AI 整理。</p></header>
  <div class="glos-wrap"><table class="glos tm-table"><thead><tr><th>中文</th><th>英文</th><th>出处</th><th></th></tr></thead><tbody>{rows}</tbody></table></div>
</section>''')
    foot_t = getattr(mod, "FOOT", None) or f'翻译和写作题目据{TB} {LN(no)}《{L["en"]}》。参考译文、范文和讲解由讲义编写{TW["foot_tail"]}'  # 自编题目时在内容文件里写 FOOT
    foot = f'<p class="foot">{foot_t}</p>'
    return f'<template class="toc">{tochtml}</template>' + "".join(secs) + foot


# ---------------------------------------------------------------- 题库（单元测 / 模拟测）
TAGW = {"hw": 3, "ppt": 3, "case": 0.5, "lt": 1, "other": 1}
TAGW.update(COURSE.get("exam", {}).get("weights", {}))
def tagw(tags):
    """抽题权重，见 course.py 的 exam.weights：作业原题、课堂重点取其中较大的；否则看判例、术语解说；都没有算其他。"""
    t = tags.split()
    top = [TAGW[k] for k in ("hw", "ppt") if k in t]
    return max(top) if top else TAGW["case"] if "case" in t else TAGW["lt"] if "lt" in t else TAGW["other"]
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:48]
def nq(s): return re.sub(r"\s+", " ", s.replace("’", "'").replace("“", '"').replace("”", '"')).strip().lower()

# 问答题“审题 → 定位 → 取舍 → 组织”讲解（题库 GUIDE[qid]）：sk 审题；loc [(题干关键词, 段落号或 LT 编号, 原文片段, 说明)]；
# take [(段落号, 起点片段, 止点片段)]、drop [(段落号, 舍弃片段, 理由)]、cut 可选补充说明；org [(原文, 怎么改, 答案句)]；tip 可选。参考答案与答案句里 {+…+} 是对原文的改动处（显示时标色，批改和纸质卷用去掉标记的纯文本）。
CHG_RE = re.compile(r"\{\+(.*?)\+\}", re.S)
def chg_plain(s):
    t = CHG_RE.sub(r"\1", s); assert "{+" not in t and "+}" not in t, s[:60]; return t
def chg_html(s):
    chg_plain(s); return CHG_RE.sub(r'<b class="chg">\1</b>', html.escape(s, quote=False))
def qa_guide(qid, g, pl, no):
    E = lambda x: html.escape(x, quote=False)
    keys = {}
    for p in pl: keys[p["n"] or p["key"].split("-", 1)[1]] = p
    def para(n):
        p = keys.get(n); assert p, (qid, n); return p
    def has(p, frag):
        assert frag in p["text"], (qid, p["label"], frag); return frag
    ev, loc, take, drop = [], [], [], []
    for n, a, b in g.get("take", []):  # 取：从 a 起到 b 止（同一段）
        p = para(n); t = p["text"]; i = t.find(has(p, a)); j = t.find(has(p, b), i)
        assert i >= 0 and j >= i, (qid, n, a, b)
        ev.append([p["key"], t[i:j + len(b)], "t"])
        take.append(f'<li><span class="qg-at">{E(p["label"])}</span> 从 <span class="en qg-fr">“{E(a)}”</span> 起，到 <span class="en qg-fr">“{E(b)}”</span> 止</li>')
    for n, frag, why in g.get("drop", []):
        p = para(n); ev.append([p["key"], has(p, frag), "d"])
        drop.append(f'<li><span class="qg-at">{E(p["label"])}</span> <s class="en qg-fr">{E(frag)}</s><br><span class="qg-nt">{E(why)}</span></li>')
    for kw, n, frag, note in g["loc"]:
        p = para(n); ev.append([p["key"], has(p, frag), "k"])
        loc.append(f'<li><b class="qg-kw">{E(kw)}</b> → <span class="qg-at">{E(p["label"])}</span> <span class="en qg-fr">“{E(frag)}”</span>' + (f'<br><span class="qg-nt">{E(note)}</span>' if note else "") + "</li>")
    org = []
    for src, how, out in g["org"]:
        org.append(f'<li><p class="qg-src en">{E(src)}</p><p class="qg-how">{E(how)}</p><p class="qg-out en">{chg_html(out)}</p></li>')
    cut = (f'<p class="qg-sub">要用的原文：</p><ul class="qg-loc">{"".join(take)}</ul>' if take else "") + \
          (f'<p class="qg-sub">要舍弃的：</p><ul class="qg-loc qg-drop">{"".join(drop)}</ul>' if drop else '<p class="qg-sub">这几段没有需要舍弃的内容，基本照用。</p>') + \
          (f'<p>{E(g["cut"])}</p>' if g.get("cut") else "")
    h = (f'<div class="qg"><p class="qg-bar"><button type="button" class="btn sm ghost qg-ev">在原文中标出</button><span class="qg-key"><mark class="ev ev-k">关键句</mark> <mark class="ev ev-t">要用的</mark> <mark class="ev ev-d">舍弃的</mark></span></p>'
         f'<h5>① 审题</h5><p>{E(g["sk"])}</p>'
         f'<h5>② 定位：题干关键词 → 原文</h5><ul class="qg-loc">{"".join(loc)}</ul>'
         f'<h5>③ 取舍：从哪里起、到哪里止、舍弃什么</h5>{cut}'
         f'<h5>④ 组织：原文 → 改动 → 答案</h5><ol class="qg-org">{"".join(org)}</ol>'
         + (f'<p class="qg-tip">{E(g["tip"])}</p>' if g.get("tip") else "") + "</div>")
    return h, ev

def build_bank(L):
    no = L["no"]; B = importlib.import_module(f"l{no}_bank")
    LT = importlib.import_module(f"l{no}_lt").LT if os.path.exists(os.path.join(HERE, "content", f"l{no}_lt.py")) else {}
    paras = {}
    for p in L["parts"]:
        if p.get("status") != "ready" or p.get("kind") not in (None, "review", "hw"): continue
        mod = importlib.import_module(p["content"])
        for x in (mod.PARAS if p.get("kind") in ("review", "hw") else [y for sec in mod.SECTIONS for y in sec["paras"]]): paras[x["n"]] = x
    # 段落翻译、阅读问答还可以引用阅读与练习的阅读材料、翻译与写作的英译汉段落（这些段落不参与术语自动收录）
    refp = dict(paras)
    for p in L["parts"]:
        if p.get("status") != "ready" or p.get("kind") not in ("practice", "tw"): continue
        mod = importlib.import_module(p["content"])
        src = [x for S in mod.SETS for x in S.get("paras", [])] if p["kind"] == "practice" else list(mod.E2C)
        for x in src:
            if isinstance(x, dict) and "n" in x and x.get("dir") != "c2e": refp.setdefault(x["n"], x)
    def pdata(n):
        assert n in refp, f"题库 l{no}_bank.py 引用了 ¶{n}，但它不是正文、判例、阅读材料、英译汉、术语解说英文段或作业段落（汉译英、写作的段落不能用；术语解说原文用 LT 键名）"
        x = refp[n]
        return {"key": pkey(no, n), "n": n, "label": f"¶{n}", "html": mark(x["en"]), "text": plain(x["en"]), "quote": bool(x.get("quote"))}
    def xdata(k, src):
        return {"key": f"l{no}-{k}", "n": 0, "label": B.EXTRA[k]["label"] if k in B.EXTRA and src is B.EXTRA else LBL["lt"], "html": html.escape(src[k]["en"] if isinstance(src[k], dict) else src[k]), "text": src[k]["en"] if isinstance(src[k], dict) else src[k], "quote": False}
    role = {}  # 段落所在部分决定自动收录术语的标签：判例 case、术语与复习 lt、课后作业 hw
    for p in L["parts"]:
        r = "case" if is_case(p) else "lt" if p.get("kind") == "review" else "hw" if p.get("kind") == "hw" else ""
        for n in p.get("paras", []): role[n] = r
    terms, seen = [], set()
    for en_, zh, alt, src, lv, tags, tip in B.TERMS:
        k = en_.lower(); assert k not in seen, en_; seen.add(k)
        terms.append({"id": "t-" + slug(en_), "en": en_, "zh": zh, "alt": alt, "src": src, "lv": lv, "tags": tags, "note": tip, "w": tagw(tags)})
    auto = 0
    for n in sorted(paras):
        if paras[n].get("dir") == "c2e": continue  # 汉译英段落的原文是中文，标注不收进英译汉术语
        for k_, t, g in MARK_RE.findall(paras[n]["en"]):
            if k_ not in "tl": continue
            k = t.lower()
            if k in seen or k in B.SKIP_AUTO: continue
            seen.add(k); auto += 1
            tg = role.get(n, "")
            terms.append({"id": "t-" + slug(t), "en": t, "zh": g, "alt": [], "src": f"¶{n}", "lv": "e", "tags": tg, "note": "", "w": tagw(tg)})
    twp = [p["content"] for p in L["parts"] if p.get("kind") == "tw" and p.get("status") == "ready"]  # 翻译与写作是第几部分因课而异，按类型找
    tw = importlib.import_module(twp[0]) if twp else None
    for zh, en_, src in getattr(tw, "TERMS", []):
        e1 = en_.split(" / ")[0].strip(); k = e1.lower()
        if k in seen or k in B.SKIP_AUTO: continue
        seen.add(k); auto += 1
        terms.append({"id": "t-" + slug(e1), "en": e1, "zh": zh, "alt": [], "src": src, "lv": "e", "tags": "", "note": ("也作 " + en_) if " / " in en_ else "", "w": tagw("")})
    ids = [t["id"] for t in terms]; assert len(ids) == len(set(ids)), ("术语编号重复（写法只差大小写、标点的术语，把多余的写法列进 SKIP_AUTO）", sorted({(t["id"], t["en"]) for t in terms if ids.count(t["id"]) > 1}))
    trans = []
    for tid, ps, tags, teach in B.TRANS:
        if isinstance(ps, str):
            ex = B.EXTRA[ps]; pl = [xdata(ps, B.EXTRA)]; zh = ex["zh"]; note_ = ex.get("note", ""); label = ex["label"]
        else:
            pl = [pdata(n) for n in ps]; zh = "".join(refp[n]["zh"] for n in ps); note_ = ""; label = "¶" + (f"{ps[0]}–¶{ps[-1]}" if len(ps) > 1 else str(ps[0]))
        full = nq(" ".join(p["text"] for p in pl))
        for s_, _, _ in teach: assert nq(s_) in full, (tid, s_)
        trans.append({"id": tid, "label": label, "paras": pl, "zh": zh, "note": note_, "tags": tags, "w": tagw(tags),
                      "teach": [{"en": a, "zh": b, "note": c} for a, b, c in teach], "words": len(full.split())})
    qa = []
    for qid, ps, tags, q, pts, ref in B.QA:
        if any(isinstance(x, str) for x in ps):
            pl = [pdata(x) if isinstance(x, int) else {"key": f"l{no}-{x}", "n": 0, "label": "LT", "html": html.escape(LT[x]), "text": LT[x], "quote": False} for x in ps]; label = LBL["lt"]
        else:
            pl = [pdata(n) for n in ps]; label = "¶" + (f"{ps[0]}–¶{ps[-1]}" if len(ps) > 1 else str(ps[0]))
        assert 3 <= len(pts) <= 6, qid
        o = {"id": qid, "label": label, "paras": pl, "q": q, "points": pts, "ref": chg_plain(ref), "tags": tags, "w": tagw(tags)}
        if "{+" in ref: o["refh"] = chg_html(ref)
        g = getattr(B, "GUIDE", {}).get(qid)
        if g: o["gh"], o["ev"] = qa_guide(qid, g, pl, no)
        qa.append(o)
    miss = set(getattr(B, "GUIDE", {})) - {x["id"] for x in qa}; assert not miss, miss
    alias = dict(getattr(B, "ALIAS", {}))  # 改名、合并的术语：旧编号仍指向新题，旧测试记录照常显示
    ids_all = {x["id"] for x in terms + trans + qa}
    for k, v in list(alias.items()):
        assert v in ids_all, (k, v)
        if k in ids_all: del alias[k]  # 旧说法作为课文标注术语仍在题库里，就不用转指
    out = {"lesson": no, "terms": terms, "trans": trans, "qa": qa, "alias": alias}
    out["sets"] = make_sets(out)
    print(f"bank L{no}: terms {len(terms)} (core {sum(1 for t in terms if t['lv']=='c')}, auto {auto}), trans {len(trans)}, qa {len(qa)}")
    return out

# 固定套题（单元测）：每课最多 sets.n 套（course.py 的 exam.sets），每套放 sets.terms 个术语、sets.qa 道问答、sets.tr 段英译汉。
# 前 sets.hot 套是“押题卷”（名称见 sets.hot_name）：按考点优先级取最靠前的题（作业原题 → 课堂重点〔有老师译文的翻译更靠前〕→ 术语解说 → 其余正文 → 判例），
# 再按课文顺序轮流分到各套，让每套覆盖课文前、中、后各部分；其余几套是“巩固卷”（sets.rest_name），同样分法。同一套的问答和翻译不出自同一段。
# 问答题不够时自动减少套数（每套至少要有 sets.qa 道问答）。
SETCFG = {"n": 6, "hot": 3, "terms": 20, "qa": 3, "tr": 3, "hot_name": "押题卷", "rest_name": "巩固卷", **COURSE["exam"].get("sets", {})}
def prio(x, kind):
    t = x["tags"].split()
    if "hw" in t: return 0
    if "case" in t: return 9
    if "ppt" in t: return 1 if kind != "tr" or x.get("teach") else 2
    if "lt" in t: return 3
    return 4

def make_sets(bank):
    def ranked(xs, kind, extra=lambda x: 0):
        return [x for _, _, _, x in sorted((prio(x, kind), extra(x), i, x) for i, x in enumerate(xs))]
    pos = lambda xs: {x["id"]: i for i, x in enumerate(xs)}
    SET_QA, SET_TR, SET_TERMS = SETCFG["qa"], SETCFG["tr"], SETCFG["terms"]
    SET_N = max(0, min(SETCFG["n"], len(bank["qa"]) // max(1, SET_QA)))
    SET_HOT = min(SETCFG["hot"], SET_N)
    if not SET_N: return []
    groups = [g for g in (list(range(SET_HOT)), list(range(SET_HOT, SET_N))) if g]
    sets = [{"no": i + 1, "hot": i < SET_HOT, "qa": [], "tr": [], "terms": []} for i in range(SET_N)]
    keys = lambda x: {p["key"] for p in x["paras"]}
    def deal(xs, kind, per, extra=lambda x: 0, spread=True):
        order, at = ranked(xs, kind, extra), pos(xs)
        for g in groups:
            take, order = order[:per * len(g)], order[per * len(g):]
            if spread: take.sort(key=lambda x: at[x["id"]])  # 按课文顺序轮流分，每套前中后都有
            for j, x in enumerate(take):
                if kind not in ("qa", "tr"):
                    sets[g[j % len(g)]][kind].append(x); continue
                room = [i for i in g if len(sets[i][kind]) < per]
                clash = lambda i, y: any(keys(y) & keys(q) for q in sets[i]["qa"] + sets[i]["tr"])
                ok = [i for i in room if not clash(i, x)]
                if not ok and prio(x, kind) > 0:  # 和这几套的大题撞段：换一道排在后面、不撞段的题，这道留给后面的卷子（作业原题不换）
                    y = next((y for y in order if any(not clash(i, y) for i in room)), None)
                    if y: order.remove(y); order.insert(0, x); x = y; ok = [i for i in room if not clash(i, x)]
                pickable = ok or room
                tgt = min(pickable, key=lambda i: (len(sets[i][kind]), (g.index(i) - j) % len(g)))
                sets[tgt][kind].append(x)
            if spread:
                for i in g: sets[i][kind].sort(key=lambda x: at[x["id"]])
    deal(bank["qa"], "qa", SET_QA)
    deal(bank["trans"], "tr", SET_TR, lambda x: -len(x.get("teach", [])))
    deal(bank["terms"], "terms", SET_TERMS, lambda x: 0 if x["lv"] == "c" else 1, spread=False)
    out = []
    for st in sets:
        if not st["qa"]: continue
        out.append({"no": st["no"], "hot": st["hot"], "tier": SETCFG["hot_name"] if st["hot"] else SETCFG["rest_name"],
                    "has": [n for n, c in (("hw", 0), ("ppt", 1), ("case", 9)) if any(prio(x, k) == c or (c == 1 and prio(x, k) == 2) for k in ("qa", "tr") for x in st[k])],
                    "items": [{"t": "term", "id": x["id"]} for x in st["terms"]] + [{"t": "qa", "id": x["id"]} for x in st["qa"]] + [{"t": "tr", "id": x["id"]} for x in st["tr"]]})
    return out

def collect_errata(no):
    """收集各部分段落讲解里的“勘误”条目（按 ¶ 排序，去重）。"""
    seen, out = set(), []
    def walk(o):
        if isinstance(o, dict):
            if "notes" in o and "n" in o:
                for k, b in o["notes"]:
                    if k == "勘误" and (o["n"], b) not in seen: seen.add((o["n"], b)); out.append((o["n"], b))
            for v in o.values(): walk(v)
        elif isinstance(o, (list, tuple)):
            for v in o: walk(v)
    for L in LESSONS:
        if L["no"] != no: continue
        for p in L["parts"]:
            if p.get("status") != "ready" or p.get("kind") == "review": continue
            mod = importlib.import_module(p["content"])
            for name in ("SECTIONS", "SETS", "E2C", "C2E", "ESSAY"):
                if hasattr(mod, name): walk(getattr(mod, name))
    return sorted(out, key=lambda x: x[0])

def review_fragment(L, part, mod):
    no, pid = L["no"], part["id"]
    PEEK_LESSON[0] = no
    P = {p["n"]: p for p in mod.PARAS}
    E = lambda x: html.escape(x)
    RV = mod.RV
    has_bank = os.path.exists(os.path.join(HERE, "content", f"l{no}_bank.py"))
    lt_h = RV.get("lt_h", LBL["lt"] + " 精读")  # 术语解说一节的标题；没有课本原文、解说自编时可在 RV 里改
    toc = [("一", lt_h, f"{pid}-lt"), ("二", "术语表与闪卡", f"{pid}-gl"), ("三", RV["toc_cmp"], f"{pid}-cmp"),
           ("四", "易混词与小测", f"{pid}-yh"), ("五", "问答答题表达", f"{pid}-ans"), ("六", "勘误汇总", f"{pid}-err")]
    toc_html = "".join(f'<li><a href="#" data-scroll="{a}"><span class="mono">{n}</span>{t}</a></li>' for n, t, a in toc)
    def head(kicker, title, intro):
        return f'<header class="part-h"><p class="kicker">{kicker}</p><h2>{title}</h2><p class="intro">{intro}</p></header>'
    # 正文、判例各段的纯文本：术语解说的 ("q", 段号, 原句) 例证和易混词例句都要核对
    textmap = {}
    for p in L["parts"]:
        if p.get("status") == "ready" and not p.get("kind"):
            m2 = importlib.import_module(p["content"])
            for s_ in m2.SECTIONS:
                for x in s_["paras"]: textmap[x["n"]] = plain(x["en"])
    for n, x in P.items(): textmap[n] = plain(x["en"])
    # 一
    lt = []
    # 术语解说的课本原文：复习部分的模块里有 LT 就用它，没有就自动读 content/l{N}_lt.py（不必在复习文件里手写 import）
    _ltf = os.path.join(HERE, "content", f"l{no}_lt.py")
    LTX = getattr(mod, "LT", None) or (importlib.import_module(f"l{no}_lt").LT if os.path.exists(_ltf) else {})
    for T in mod.LT_TERMS:
        body = ""
        for j, blk in enumerate(T["blocks"], 1):
            kind, ref = blk[0], blk[1]
            if kind == "w":  # 讲义自编的解说（没有课本原文时用）
                key = f"l{no}-lt{T['no']}w{j}"
                lab = f'{RV.get("lt_label", LBL["lt"])} {T["no"]}'  # 提问、批注时告诉 AI 的出处
                body += (f'<div class="lt-src lt-self" id="{key}" data-blk="{key}" data-label="{lab}"><span class="lt-lab">{RV.get("lt_self_label", "讲义解说")}</span>'
                         f'<div class="lt-txt" data-hl="{key}" data-n="0" data-label="{lab}">' + "".join(f"<p>{en(x)}</p>" for x in (ref if isinstance(ref, (list, tuple)) else [ref])) + '</div></div>')
            elif kind == "q":  # 本课正文、判例中的原句，作例证：("q", 段号, 原句片段)
                frag = blk[2]
                assert frag in textmap.get(ref, ""), (T["no"], ref, frag)
                body += (f'<div class="lt-src lt-q"><span class="lt-lab">{RV.get("lt_quote_label", "原文例证")} <a class="pk-link" href="#" data-peek="{no}|{ref}" title="在旁边打开这一段">¶{ref}</a></span>'
                         f'<p class="lt-txt en">… {E(frag)} …</p></div>')
            elif kind == "t":
                key = f"l{no}-{ref}"
                body += (f'<div class="lt-src" id="{key}" data-blk="{key}" data-label="{LBL["lt"]} {T["no"]}"><span class="lt-lab">课本原文</span>'
                         f'<p class="lt-txt" data-hl="{key}" data-n="0" data-label="{LBL["lt"]} {T["no"]}">{E(LTX[ref])}</p></div>')
            else:
                body += para(no, P[ref])
        ppt = ""
        for fig in T.get("ppt", []):
            # 整理图表：("table", 标题, [(左, 右)])；("table3", 标题, [(a, b, c)], [表头三项])；("path", 标题, [步骤])；("mind", 标题, [分支], (中心, 小字))
            # 最后一项可省：table3 默认表头“标准 / 类型 / 例子”，mind 默认以标题作中心。格子里可以写 «英文» 和 [¶N]。
            kind, title, data = fig[:3]; opt = fig[3] if len(fig) > 3 else None
            if kind == "table":
                rows = "".join(f'<tr><th class="en">{en(a)}</th><td>{en(b)}</td></tr>' for a, b in data)
                ppt += f'<figure class="ppt"><figcaption>{title}</figcaption><table class="ppt-t">{rows}</table></figure>'
            elif kind == "table3":
                hd = "".join(f"<th>{x}</th>" for x in (opt or ("标准", "类型", "例子")))
                rows = "".join(f'<tr><th>{en(a)}</th><td>{en(b)}</td><td>{en(c)}</td></tr>' for a, b, c in data)
                ppt += f'<figure class="ppt"><figcaption>{title}</figcaption><div class="glos-wrap"><table class="ppt-t t3"><thead><tr>{hd}</tr></thead><tbody>{rows}</tbody></table></div></figure>'
            elif kind == "path":
                ppt += f'<figure class="ppt"><figcaption>{title}</figcaption><ol class="ppt-path">' + "".join(f"<li>{en(x)}</li>" for x in data) + "</ol></figure>"
            elif kind == "mind":
                c, small = (opt if isinstance(opt, (list, tuple)) else (opt or title, ""))
                ppt += (f'<figure class="ppt"><figcaption>{title}</figcaption><div class="ppt-mind"><div class="pm-c"><span class="en">{en(c)}</span>' + (f"<small>{small}</small>" if small else "") + "</div><ul>"
                        + "".join(f"<li>{en(x)}</li>" for x in data) + "</ul></div></figure>")
            else:
                raise AssertionError(f"整理图表类型只能是 table / table3 / path / mind：{kind}")
        notes = "".join(note(k, b) for k, b in T["notes"])
        lt.append(f'<section class="lt-term" id="{pid}-lt{T["no"]}"><h3><span class="mono">{T["no"]}</span><span class="en">{T["en"]}</span><span class="lt-zh">{T["zh"]}</span></h3>'
                  f'{body}{ppt}<div class="lt-notes"><p class="lt-lab">讲解</p>{notes}</div></section>')
    sec1 = (f'<section class="part" id="{pid}-lt">' + head(RV["lt_kicker"], lt_h, RV["lt_intro"]) + "".join(lt) + "</section>")
    # 二
    sec2 = (f'<section class="part" id="{pid}-gl">' + head("二 · 全课术语", "术语表与闪卡", RV["gl_intro"]) +
            (f'<div class="gl-app" id="gl-app" data-gloss="{no}"><p class="load-msg">正在加载术语……</p></div></section>' if has_bank else
             f'<p class="load-msg">{RV["gl_wait"]}</p></section>'))
    # 三
    cl = RV.get("cmp_labels", ("课文对应", "英美法上的说法", "中国法上的对应", "答题可用"))
    def cmp_card(c):
        return (f'<article class="cmp"><h3>{c["zh"]}<span class="en">{c["en"]}</span></h3><dl>'
                f'<dt>{cl[0]}</dt><dd>{en(c["text"])}</dd><dt>{cl[1]}</dt><dd>{en(c["uk"])}</dd><dt>{cl[2]}</dt><dd>{en(c["cn"])}</dd>'
                f'<dt>{cl[3]}</dt><dd class="en say">{E(c["say"])}</dd></dl></article>')
    if mod.CMP and isinstance(mod.CMP[0], tuple):  # 分组：[(组名, 说明, [卡片…]), …]
        grid = "".join(f'<h3 class="cmp-gh">{g}</h3><p class="cmp-gi">{en(gi)}</p><div class="cmp-grid">' + "".join(cmp_card(c) for c in cs) + "</div>" for g, gi, cs in mod.CMP)
    else:
        grid = '<div class="cmp-grid">' + "".join(cmp_card(c) for c in mod.CMP) + "</div>"
    sec3 = (f'<section class="part" id="{pid}-cmp">' + head(RV["cmp_kicker"], RV["cmp_h"], RV["cmp_intro"]) + f'{grid}</section>')
    # 四
    items, qn, sets = "", 0, {}
    key_skew(f"{part['id']} 易混词小测", [q for g in mod.CONFUSE for q in g["qs"]], mod)
    for g in mod.CONFUSE:
        rows = "".join(f'<tr><th class="en">{w}</th><td>{en(d)}</td></tr>' for w, d in g["words"])
        exs = ""
        for n, frag in g["ex"]:
            assert frag in textmap.get(n, ""), (n, frag)
            exs += f'<li><a class="pk-link" href="#" data-peek="{no}|{n}" title="在旁边打开这一段正文">¶{n}</a> <span class="en">… {E(frag)} …</span></li>'
        qs = ""
        for it in g["qs"]:
            qn += 1
            qs += qitem(L, "yh", qn, it, 200 + qn / 100, f"易混词 第{qn}题", instant=True)
        items += (f'<div class="yh-g"><h3 class="en">{g["title"]}</h3><div class="glos-wrap"><table class="yh-t">{rows}</table></div>'
                  + (f'<p class="yh-exh">课文例句</p><ul class="yh-ex">{exs}</ul>' if exs else "") + f'</div>{qs}')
    sets[f"l{no}-yh"] = qn
    sec4 = (f'<section class="part qset" id="{pid}-yh" data-set="l{no}-yh" data-mode="instant" data-group="易混词">' + head("四 · 词汇", "易混词辨析与小测",
            f"{len(mod.CONFUSE)} 组本课和考试常用的易混词。每组先看区别和课文例句，再做后面的选择题，点选项立即判分并显示解析。") +
            f'<div class="setbar"><span class="set-stat"></span><button type="button" class="btn ghost sm set-redo" hidden>重做本组</button></div>{items}</section>')
    # 五
    ans = ""
    for title, tip, rows in mod.ANSWER:
        ans += (f'<article class="ans-c"><h3>{title}</h3><p class="ans-tip">{en(tip)}</p><ul>'
                + "".join(f'<li><span class="en">{E(a)}</span><span class="ans-zh">{E(b)}</span></li>' for a, b in rows) + "</ul></article>")
    if has_bank:
        nqa = len(importlib.import_module(f"l{no}_bank").QA)
        more = f'<p class="ans-more"><a class="btn ghost sm" href="#bank-l{no}">通读全部 {nqa} 道问答题与参考答案</a><a class="btn sm" href="#test-l{no}">去做单元测</a></p>'
    else:
        more = f'<p class="ans-more">{RV["ans_wait"]}</p>'
    sec5 = (f'<section class="part" id="{pid}-ans">' + head("五 · " + COURSE["exam"]["qa"]["title"], "问答答题表达",
            "问答题按要点、课文依据、英文表达三方面评分（大致 3:1:1）。下面是用英文回答“根据课文回答问题”时的常用写法，例句都取自本课。看完可以通读题库里的问答题，再到单元测里练。") +
            f'<div class="ans-grid">{ans}</div>{more}</section>')
    # 六
    errs = collect_errata(no)
    own = [(f"{pid}-lt{T['no']}", f"LT {T['no']}", b) for T in mod.LT_TERMS for k, b in T["notes"] if k == "勘误"]
    own += [(pkey(no, p["n"]), f"¶{p['n']}", b) for p in mod.PARAS for k, b in p["notes"] if k == "勘误"]
    li = "".join(f'<li><a class="pk-link" href="#" data-peek="{no}|{n}" title="在旁边打开这一段">¶{n}</a><div>{en(b)}</div></li>' for n, b in errs)
    li += "".join(f'<li><a href="#" data-scroll="{a}">{lab}</a><div>{en(b)}</div></li>' for a, lab, b in own)
    sec6 = (f'<section class="part" id="{pid}-err">' + head("六 · 汇总", "勘误汇总",
            RV.get("err_intro", "前五部分和本部分讲解里标出的教材错误，共 {n} 条，按段落排列。点 ¶ 编号可以在旁边打开原文。练习题里“题目存疑”的说明不在此列。").format(n=len(errs) + len(own))) +
            f'<ol class="err-list">{li}</ol></section>')
    foot = f'<p class="foot">{RV["foot"]}</p>'
    return f'<template class="toc">{toc_html}</template>' + sec1 + sec2 + sec3 + sec4 + sec5 + sec6 + foot, sets

CN_NUM = "一二三四五六七八九十"

def hw_fragment(L, part, mod):
    no, pid = L["no"], part["id"]
    PEEK_LESSON[0] = no
    key_skew(f"{part['id']} 选择题", getattr(mod, "MC", []) or [], mod)
    P = {p["n"]: p for p in mod.PARAS}
    raw, rawp = {}, {}
    for p in L["parts"]:
        if p.get("status") == "ready" and not p.get("kind"):
            m2 = importlib.import_module(p["content"])
            for s_ in m2.SECTIONS:
                for x in s_["paras"]: raw[x["n"]] = x["en"]; rawp[x["n"]] = x
    HW = mod.HW
    e2c = [x for x in mod.PARAS if x.get("dir", "e2c") == "e2c"]  # 作业段落默认英译汉；dir="c2e" 的是汉译英
    c2e = [x for x in mod.PARAS if x.get("dir") == "c2e"]
    plan = [("tm", "术语汉译英", True), ("mc", "选择题", bool(getattr(mod, "MC", None))), ("tf", "判断题", bool(getattr(mod, "TF", None))),
            ("sa", "简答题", bool(getattr(mod, "SA", None))), ("tr", "段落英译汉", bool(e2c)), ("ce", "句子汉译英", bool(c2e))]
    toc = [(CN_NUM[i], t, f"{pid}-{k}") for i, (k, t, on) in enumerate([x for x in plan if x[2]])]
    toc_html = "".join(f'<li><a href="#" data-scroll="{a}"><span class="mono">{n}</span>{t}</a></li>' for n, t, a in toc)
    def head(kicker, title, intro):
        return f'<header class="part-h"><p class="kicker">{kicker}</p><h2>{title}</h2><p class="intro">{intro}</p></header>'
    data = [{"zh": z, "en": e, "alt": a, "src": s, "note": nt} for z, e, a, s, nt in mod.TERMS]
    rows = "".join(f'<li class="tt hwt" id="hw{no}-{i}" data-i="{i}"><span class="tt-n">{i + 1}</span><span class="tt-en hwt-zh">{html.escape(d["zh"])}</span>'
                   f'<input class="tt-in hwt-in en" type="text" lang="en" spellcheck="false" autocomplete="off" data-i="{i}" placeholder="English" aria-label="{html.escape(d["zh"])} 的英文">'
                   f'<span class="tt-act"><span class="tt-sc" id="hsc{no}-{i}"></span></span><div class="tt-fb" id="hfb{no}-{i}"></div></li>' for i, d in enumerate(data))
    sec1 = (f'<section class="part" id="{pid}-tm">' + head("Part One · Term Translation", "术语汉译英",
            f"作业第一部分，共 {len(data)} 个术语，写英文。写完点“批改”：和参考译法一致的直接判对，其余交给 AI 判 1 分 / 0.5 分 / 0 分并讲解。参考答案批改后才显示，答案随写随存。"
            + HW["tm_tail"]) +
            f'<div class="hw-app" id="hw-app" data-hw="{no}"><ol class="t-terms hw-terms">{rows}</ol>'
            f'<div class="hw-bar"><button type="button" class="btn ai-only" id="hw-grade">批改</button><button type="button" class="btn ghost sm" id="hw-show">不写了，直接看答案</button>'
            f'<button type="button" class="btn ghost sm" id="hw-redo-wrong" hidden>只重做错题</button><button type="button" class="btn ghost sm" id="hw-reset">全部清空重做</button><span class="hw-tot" id="hw-tot"></span></div>'
            f'<script type="application/json" id="hw-data">{json.dumps(data, ensure_ascii=False)}</script></div></section>')
    def ctx_para(n):
        k = pkey(no, n)
        return (f'<article class="ctxp" id="{k}" data-key="{k}"><div class="pn"><span aria-hidden="true">¶{n}</span></div>'
                f'<div class="main"><p class="orig" data-hl="{k}" data-n="{n}" data-label="¶{n}">{html.escape(plain(rawp[n]["en"]))}</p>'
                f'<details class="tr"><summary>参考译文</summary><p class="zh">{rawp[n]["zh"]}</p></details></div></article>')
    def ctx_side(items):
        # 简答题：左边放每题的相关段落（只放英文原文，不带标注和讲解；参考译文默认收起），右边侧栏放题目，与“阅读与练习”同样的布局
        used, grps = set(), ""
        for i, it in enumerate(items, 1):
            ns = it.get("ctx") or [n for n, _ in it.get("ev", [])]
            assert ns and not (used & set(ns)), (no, i, ns)  # 同一段不在两题里重复出现（段落元素 id 唯一）
            used |= set(ns)
            rng = f"¶{ns[0]}–¶{ns[-1]}" if len(ns) > 2 and ns == list(range(ns[0], ns[-1] + 1)) else "、".join(f"¶{n}" for n in ns)
            grps += (f'<div class="ctx-grp" id="{pid}-sa-ctx{i}" data-ctxq="{i}"><p class="ctx-h"><b>第 {i} 题</b>　相关段落 · {rng}</p>'
                     + "".join(ctx_para(n) for n in ns) + '</div>')
        return grps
    def qsec(sid, kicker, title, intro, items, mode="instant"):
        qs = "".join(qitem(L, sid, i + 1, it, 300 + (len(sid) + i) / 100, f"作业 {title} 第{i + 1}题", paras=raw, instant=mode == "instant") for i, it in enumerate(items))
        sub = '<button type="button" class="btn sm set-submit">交卷</button>' if mode == "submit" else ""
        if sid == "hwsa":
            return (f'<section class="part qset rd hw-rd" id="{pid}-{sid[-2:]}" data-set="l{no}-{sid}" data-mode="{mode}" data-group="课后作业">' + head(kicker, title, intro) +
                    f'<div class="rd-grid"><div class="rd-text">{ctx_side(items)}</div>'
                    f'<aside class="rd-q" aria-label="{title}题目"><div class="rq-head"><span class="rq-pos"></span><span class="rq-nav"><button type="button" class="rq-prev" aria-label="上一题">‹</button><button type="button" class="rq-next" aria-label="下一题">›</button></span><button type="button" class="btn ghost sm rq-exp">展开</button></div>'
                    f'<div class="rq-list">{qs}</div><div class="rq-foot"><span class="set-stat"></span>{sub}<button type="button" class="btn ghost sm set-redo" hidden>重做本组</button></div></aside></div></section>')
        return (f'<section class="part qset" id="{pid}-{sid[-2:]}" data-set="l{no}-{sid}" data-mode="{mode}" data-group="课后作业">' + head(kicker, title, intro) +
                f'<div class="setbar"><span class="set-stat"></span>{sub}<button type="button" class="btn ghost sm set-redo" hidden>重做本组</button></div>{qs}</section>')
    body, sets = sec1, {}
    for sid, key, items, mode in (("hwmc", "mc", getattr(mod, "MC", None), "instant"), ("hwtf", "tf", getattr(mod, "TF", None), "instant"), ("hwsa", "sa", getattr(mod, "SA", None), "submit")):
        if items:
            body += qsec(sid, *HW[key], items, mode)
            sets[f"l{no}-{sid}"] = len(items)
    if e2c:
        body += (f'<section class="part" id="{pid}-tr">' + head(*HW["tr"]) + "".join(para(no, x) for x in e2c) + "</section>")
    if c2e:
        body += (f'<section class="part" id="{pid}-ce">' + head(*HW["ce"]) + "".join(para(no, x, direction="c2e") for x in c2e) + "</section>")
    foot = f'<p class="foot">{HW["foot"]}</p>'
    return f'<template class="toc">{toc_html}</template>' + body + foot, sets

def main():
    nos = [L["no"] for L in LESSONS]
    assert 0 not in nos, "课号 0 留给“临时精读”（段落键 l0-p…），请给这一课换个课号；页面上要显示 0 可以写 \"shown\": \"0\""
    assert len(nos) == len(set(nos)), f"课号重复：{nos}"
    out = os.path.join(HERE, "out"); os.makedirs(os.path.join(out, "parts"), exist_ok=True)
    for L in LESSONS:
        for p in L["parts"]:
            if p["status"] == "ready":
                mod = importlib.import_module(p["content"])
                if p.get("kind") == "tw":
                    got = [x["n"] for x in mod.E2C + mod.C2E] + [mod.ESSAY["n"]]
                    assert got == p["paras"], (p["id"], got)
                    frag = tw_fragment(L, p, mod)
                    p["practice"] = got
                    p["blocks"] = [f"l{L['no']}-gd", f"l{L['no']}-tm"]
                    p["words"] = mod.ESSAY["words"]
                    p["minutes"] = mod.ESSAY["minutes"]
                elif p.get("kind") == "hw":
                    assert [x["n"] for x in mod.PARAS] == p["paras"], p["id"]
                    frag, sets = hw_fragment(L, p, mod)
                    p["sets"] = sets
                    p["practice"] = p["paras"]
                elif p.get("kind") == "review":
                    assert [x["n"] for x in mod.PARAS] == p["paras"], p["id"]
                    frag, sets = review_fragment(L, p, mod)
                    p["sets"] = sets
                    p["practice"] = p["paras"]
                    if os.path.exists(os.path.join(HERE, "content", f"l{L['no']}_lt.py")):  # 有课本原文的术语解说
                        p["blocks"] = [f"l{L['no']}-{k}" for k in importlib.import_module(f"l{L['no']}_lt").LT]
                    else:  # 解说自编：("w", …) 块
                        p["blocks"] = [f"l{L['no']}-lt{T['no']}w{j}" for T in mod.LT_TERMS for j, b in enumerate(T["blocks"], 1) if b[0] == "w"]
                elif p.get("kind") == "practice":
                    got = [x["n"] for S in mod.SETS for x in S.get("paras", []) if "n" in x]
                    assert got == p["paras"], (p["id"], got)
                    frag, sets = practice_fragment(L, p, mod)
                    p["sets"] = sets
                    p["practice"] = [x["n"] for S in mod.SETS for x in S.get("paras", []) if x.get("rec")]
                else:
                    got = [x["n"] for s in mod.SECTIONS for x in s["paras"]]
                    assert got == p["paras"], (p["id"], got)
                    frag = fragment(L, p, mod)
                open(os.path.join(out, p["file"]), "w", encoding="utf-8").write(frag)
    for L in LESSONS:
        if os.path.exists(os.path.join(HERE, "content", f"l{L['no']}_bank.py")):
            bank = build_bank(L)
            open(os.path.join(out, "parts", f"bank-l{L['no']}.json"), "w", encoding="utf-8").write(json.dumps(bank, ensure_ascii=False, separators=(",", ":")))
            L["bank"] = f"parts/bank-l{L['no']}.json"
            L["setSpec"] = {k: sum(1 for x in bank["sets"][0]["items"] if x["t"] == t) for k, t in (("term", "term"), ("qa", "qa"), ("tr", "tr"))} if bank["sets"] else None
            L["bankSize"] = {"terms": len(bank["terms"]), "core": sum(1 for t in bank["terms"] if t["lv"] == "c"), "trans": len(bank["trans"]), "qa": len(bank["qa"]), "sets": len(bank["sets"]),
                             "hot": sum(1 for x in bank["terms"] + bank["trans"] + bank["qa"] if x["w"] >= 3)}
    C = COURSE
    course = {"id": C["id"], "title": C["title"], "subject": C["subject"], "textbook": C["textbook"], "student": C["student"],
              "lessonLabel": C["lesson_label"], "labels": C["labels"], "exam": C["exam"]}
    catalog = {"course": course, "lessons": [{k: v for k, v in L.items()} for L in LESSONS]}
    for L in catalog["lessons"]:
        L["parts"] = [{k: v for k, v in p.items() if k != "content"} for p in L["parts"]]
    cat_json = json.dumps(catalog, ensure_ascii=False).replace("</", "<\\/")
    css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + open(os.path.join(HERE, "site.css"), encoding="utf-8").read()
    legend = "".join(f'<button type="button" class="chip k-{k}" data-cat="{k}" aria-pressed="true"><i></i>{v}</button>' for k, v in CAT.items())
    shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
    js = open(os.path.join(HERE, "app.js"), encoding="utf-8").read()
    E = lambda x: html.escape(x, quote=True)
    shell = shell.replace("%%TITLE%%", E(C["title"])).replace("%%TITLE_EN%%", E(C["title_en"])).replace("%%INTRO%%", E(C["intro"]))
    page = shell.replace("%%CSS%%", css).replace("%%LEGEND%%", legend).replace("%%CATALOG%%", cat_json).replace("%%JS%%", js)
    head = ('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
            'html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}'
            'img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n')
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(head + page + "\n</body></html>\n")
    print("ok", len(page))
    pack(head + page + "\n</body></html>\n")


def pack(index_html):
    """把 out/ 合成一个可以双击打开的文件：dist/<网站名>.html（内含各部分、题库和 web/shim.js 的 AI 接口）。
    out/index.html 不含 shim，供 tools/ 里的测试用模拟的 window.claude 打开。"""
    files = {}
    pdir = os.path.join(HERE, "out", "parts")
    for fn in sorted(os.listdir(pdir)):
        if fn.endswith(".html") or fn.endswith(".json"):
            files["parts/" + fn] = open(os.path.join(pdir, fn), encoding="utf-8").read()
    for m in re.finditer(r'"(?:file|bank)":\s*"(parts/[^"]+)"', index_html):
        assert m.group(1) in files, "缺少打包文件：" + m.group(1)
    shim = open(os.path.join(HERE, "web", "shim.js"), encoding="utf-8").read()
    data = json.dumps(files, ensure_ascii=False).replace("</", "<\\/")  # JSON 里的 </ 会提前结束 <script>
    inject = "<script>window.__WEB_FILES = " + data + ";</script>\n<script>\n" + shim + "\n</script>\n"
    anchor = '<script type="application/json" id="catalog">'
    assert index_html.count(anchor) == 1
    html_ = index_html.replace(anchor, inject + anchor)
    os.makedirs(os.path.join(HERE, "dist"), exist_ok=True)
    name = re.sub(r'[\\/:*?"<>|]', "", COURSE["title"]) + ".html"
    path = os.path.join(HERE, "dist", name)
    open(path, "w", encoding="utf-8").write(html_)
    print(f"dist: {path}  {os.path.getsize(path) / 1e6:.1f} MB，内含 {len(files)} 个文件")

if __name__ == "__main__":
    main()
