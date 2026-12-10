# -*- coding: utf-8 -*-
"""给一课搭架子：python3 tools/new_lesson.py 课号 "英文标题" "中文标题" [--shown 显示的课号] [--text-parts 2] [--case-parts 1] [--no-hw]
                     python3 tools/new_lesson.py 课号 --bank          （各部分做完后，再生成题库的空白文件）

做的事：
1. 在 course.py 的 LESSONS 里登记这一课（各部分 status 都是 planned，网页上只显示标题，不会报错）；
2. 在 content/ 里为每个部分生成一个空白内容文件，栏目都留好，旁边写注释说明该填什么；
3. 检查 sources/ 里有没有这一课的课本文字 L{NN}.md（没有会提醒）。

已经存在的文件一律不覆盖。课号 0 和 100 不能用（0 是临时精读，100 是示范课）。
各部分的数据格式以示范课（content/l100_*.py）为样板，详见 docs/制作手册.md。"""
import os, re, sys, argparse

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(HERE, "content")

HEAD = '# -*- coding: utf-8 -*-\n"""第 {no} 课 · {title}。{note}\n格式见 docs/制作手册.md 与示范课 content/{sample}.py。"""\n\n'

READ = '''# 精读部分：分几节，每节若干段。段落编号 n 每课从 1 开始连续编号（顺序：正文 → 判例 → 阅读与练习 → 翻译与写作 → 术语解说的英文段 → 作业）。
# 段落：{"n": 1, "en": "原文，标注写成 {t|原文片段|讲解}", "zh": "参考译文", "notes": [("结构", [("主干", "…")]), ("术语", "…")], "quote": False}
# 原文必须与 sources/L{NN}.md 逐字一致：写完运行 python3 tools/verbatim.py 课号。
SECTIONS = [
    # {"id": "s1", "kicker": "第一节", "title": "节标题", "range": "¶1–¶6", "intro": "这一节讲什么、怎么读", "paras": [ … ]},
]

RECAP_TITLE = "本部分小结"
RECAP_INTRO = "复习用的一张表。"
RECAP_HEAD = ("说法", "含义", "出处", "说明")   # 四列的表头，可改
RECAP = [
    # ("英文说法", "中文", "¶3", "说明"),
]
'''

CASE = READ.replace('SECTIONS = [', '''# 判例精读可以在页首放导读（案件一览、判决结构等），每项是 (编号, 标签, HTML)；没有就写 PRE = []。样板见 content/l100_3.py。
PRE = []

SECTIONS = [''')

PRACTICE = '''# 阅读与练习：SETS 是若干题组，按顺序显示。题组种类：
#   词汇 dict(id="v1", kind="vocab", mode="instant", …, items=[dict(q="… ___ …", opts=[5 个], key="A", word=…, zh=…, ex=[…], glos=[…])])
#   完形 dict(id="cz", kind="cloze", mode="submit", …, paras=[dict(en="… [[1]] …", zh="…")], items=[dict(opts=[…], key="A", ex=[…])])
#   阅读 dict(id="r1", kind="read", mode="submit", …, paras=[带 n 的段落], qs=[选择题 / 简答题 dict(q=…, sa=True, points=[5 条], ref=…, ev=[[段号, 原句]], ex=[…])])
#   判断 与阅读相同，题目用 dict(q=…, opts=["True　正确", "False　错误"], letters="TF", key="T", ev=…, ex=…)
# 课本练习题照录；题目是自己编的，写 FOOT 改页脚。样板：content/l100_4.py。
# FOOT = "题目与答案为讲义自编。"
SETS = []
'''

TW = '''# 翻译与写作：导读（课本的翻译技巧说明照录）、英译汉 E2C、汉译英 C2E（可带分步提示 STEPS）、写作 ESSAY、术语表 TERMS。
# 页面上的各级标题和说明写在 TW 里（每项都要填）。样板：content/l100_5.py。
TW = dict(
    toc_guide="导读", guide_kicker="翻译能力 · 导读", guide_h="导读标题", guide_intro="导读说明",
    tree_h="类型图", tree_root=("根节点", "root"), groups_h="分组词表", groups_src="导读", tips_h="翻译提示",
    e2c_h="英译汉", e2c_intro="说明", c2e_h="汉译英", c2e_intro="说明",
    essay_h="写作", essay_intro="篇幅 {words}，建议限时 {minutes} 分钟。", find_ph="输入关键词", sample_label="范文", foot_tail="",
)
GUIDE_TEXT = []      # 导读正文，每项一段（可含 <b>）
GUIDE_TREE = []      # 可选：类型图
GUIDE_GROUPS = []    # 可选：分组词表 [(组名, 说明, [(词, 对应词, 释义, 讲解, 是否高频)])]
GUIDE_TIPS = []      # 可选：翻译提示 [(标题, 内容)]
E2C = []             # 英译汉段落（格式同精读段落，n 接着编号）
C2E = []             # 汉译英段落：en 放中文原文，zh 放参考英译
STEPS = {}           # 可选：{段号: dict(kw=[关键词…], sk=[[中文, "带 [[空格|也可以]] 的英文骨架", 说明]])}
ESSAY = dict(n=0, prompt_en="", prompt_zh="", words="300–400 词", minutes=40, topics=[("main", "题目", "说明")],
             outlines=[], materials=[], patterns=[], sample_title="", sample=[])
TERMS = []           # 汉英术语表 [(中文, 英文, 出处)]
'''

REVIEW = '''# 术语与复习：一 术语解说（LT_TERMS）、三 对照表（CMP）、四 易混词（CONFUSE）、五 答题表达（ANSWER）；二 术语表、六 勘误汇总自动生成。
# 课本有“术语解说”原文时：原文用程序从 sources/ 截取到 content/l{no}_lt.py（LT = {"lt1a": "原文…"}），这里用 ("t", "lt1a") 引用。
# 课本没有时：用 ("w", "讲义自编的解说") 和 ("q", 段号, "正文原句") 。样板：content/l100_6.py。
PARAS = []           # 术语解说里成段的英文（带 n）；没有就留空
LT_TERMS = [
    # dict(no=1, en="term", zh="术语", blocks=[("t", "lt1a")], notes=[("术语", "…")]),
]
CMP = []             # 对照卡片，可分组：[(组名, 说明, [dict(zh=, en=, text=, uk=, cn=, say=)])]
CONFUSE = []         # dict(title=, words=[(词, 释义)], ex=[(段号, 原句片段)], qs=[dict(q=, opts=, key=, ex=)])
ANSWER = []          # (标题, 提示, [(英文句子, 中文)])
RV = dict(
    toc_cmp="对照表", lt_kicker="一 · 术语解说", lt_intro="说明", gl_intro="说明", gl_wait="题库做好后，术语表和闪卡会出现在这里。",
    cmp_kicker="三 · 法理", cmp_h="对照表标题", cmp_intro="说明", ans_wait="题库做好后，这里会出现题库和单元测的入口。", foot="页脚",
)
'''

HW = '''# 课后作业：TERMS 必有，其余有哪些写哪些（没有的删掉或留空）。作业原题放 sources/HW{NN}.md，verbatim.py 会一并核对。样板：content/l100_7.py。
TERMS = [
    # ("中文", "参考英文", ["其他可接受译法"], "¶3", "讲解"),
]
MC = []      # 选择题 {"q": …, "opts": [...], "key": "B", "ev": [(段号, 原句)], "ex": "…"}
SA = []      # 简答题 dict(q=…, sa=True, points=[5 条], ref=…, ev=[…], ctx=[批改时附的段号], ex=[…])
PARAS = []   # 段落翻译：默认英译汉；加 "dir": "c2e" 的是汉译英
HW = dict(
    tm_tail="",
    mc=("Part B · Multiple Choice", "选择题", "说明"),
    sa=("Part C · Brief Answer", "简答题", "说明"),
    tr=("Part D · Translation", "段落英译汉", "说明"),
    ce=("Part E · Sentence Translation", "句子汉译英", "说明"),
    foot="页脚：题目出处",
)
'''

BANK = '''# -*- coding: utf-8 -*-
"""第 {no} 课题库：单元测、模拟测、术语表与闪卡共用。样板：content/l100_bank.py；格式见 docs/制作手册.md。
这个文件一旦存在，网页上就会出现单元测，所以内容做好后再生成。"""

EXTRA = {{}}
# (英文, 中文, 其他可接受的中文译法, 出处, 级别 c=核心, 标签 hw/ppt/case/lt, 提示)
TERMS = []
SKIP_AUTO = set()   # 自动收录的标注术语里，与核心术语重复或不宜出题的（小写）
# (编号, [段号], 标签, [(段中原句, [老师译文], 讲解)])
TRANS = []
# (编号, [段号], 标签, 题目, [评分要点 3–6 条], 英文参考答案)
QA = []
'''

def split_names(base, k):
    if k == 1: return [base]
    if k == 2: return [base + "（上）", base + "（下）"]
    if k == 3: return [base + "（上）", base + "（中）", base + "（下）"]
    return [base + f"（{'一二三四五六七八九'[i]}）" for i in range(k)]

def parts_for(no, text_parts, case_parts, hw):
    P = [(nm, None, READ, "l100_1", False) for nm in split_names("正文", text_parts)]
    P += [(nm, None, CASE, "l100_3", True) for nm in split_names("判例精读", case_parts)]
    P += [("阅读与练习", "practice", PRACTICE, "l100_4", False), ("翻译与写作", "tw", TW, "l100_5", False),
          ("术语与复习", "review", REVIEW, "l100_6", False)]
    if hw: P.append(("课后作业", "hw", HW, "l100_7", False))
    return P

def main():
    ap = argparse.ArgumentParser(description="给一课搭架子（详见 docs/制作手册.md）")
    ap.add_argument("no", type=int)
    ap.add_argument("en", nargs="?", default="")
    ap.add_argument("zh", nargs="?", default="")
    ap.add_argument("--shown", default=None, help="页面上显示的课号（默认就是课号）")
    ap.add_argument("--text-parts", type=int, default=2, help="正文分几个部分（默认 2：上、下）")
    ap.add_argument("--case-parts", type=int, default=1, help="判例精读分几个部分（默认 1；0 表示没有判例）")
    ap.add_argument("--no-case", action="store_true", help="这一课没有判例精读（同 --case-parts 0）")
    ap.add_argument("--no-hw", action="store_true", help="这一课没有课后作业，不设作业部分")
    ap.add_argument("--bank", action="store_true", help="只生成题库空白文件 content/l{课号}_bank.py")
    a = ap.parse_args()
    no = a.no
    if no in (0, 100): sys.exit("课号 0 留给临时精读、100 留给示范课，请换一个课号（页面上想显示别的号，用 --shown）。")
    if a.bank:
        f = os.path.join(C, f"l{no}_bank.py")
        if os.path.exists(f): sys.exit(f"{f} 已经存在，没有覆盖。")
        open(f, "w", encoding="utf-8").write(BANK.format(no=no)); print("已生成", f); return
    if not a.en: sys.exit('请写上英文标题：python3 tools/new_lesson.py 3 "English Title" "中文标题"')
    cp = os.path.join(HERE, "course.py")
    course = open(cp, encoding="utf-8").read()
    if re.search(rf'"no":\s*{no}\b', course): sys.exit(f"course.py 里已经有第 {no} 课了，没有改动。")
    made, n = [], 0
    entries = []
    if not (1 <= a.text_parts <= 9) or not (0 <= a.case_parts <= 9): sys.exit("--text-parts 取 1–9，--case-parts 取 0–9。")
    for i, (title, kind, body, sample, is_case) in enumerate(parts_for(no, a.text_parts, 0 if a.no_case else a.case_parts, not a.no_hw), 1):
        mod = f"l{no}_{i}"
        f = os.path.join(C, mod + ".py")
        if not os.path.exists(f):
            open(f, "w", encoding="utf-8").write(HEAD.format(no=no, title=title, note="（空白文件，由 tools/new_lesson.py 生成）", sample=sample) + body.replace("{NN}", f"{no:02d}").replace("{no}", str(no)))
            made.append(f)
        k = (f', "kind": "{kind}"' if kind else "") + (', "case": True' if is_case else "")
        entries.append(f'         {{"id": "l{no}-{i}", "title": "{title}", "sub": "", "status": "planned", "content": "{mod}"{k}}},')
    shown = f', "shown": "{a.shown}"' if a.shown else ""
    block = (f'    # 第 {no} 课：由 tools/new_lesson.py 生成。各部分做好后把 status 改成 "ready"，补上 "range"、"file"、"paras"（见 docs/制作手册.md）。\n'
             f'    {{"id": "l{no}", "no": {no}{shown}, "en": {a.en!r}, "zh": {a.zh!r}, "ctx": "", "note": "",\n     "parts": [\n' + "\n".join(entries) + "\n     ]},\n")
    i = course.rindex("\n]")
    course = course[:i + 1] + block + course[i + 1:]
    open(cp, "w", encoding="utf-8").write(course)
    print(f"已在 course.py 登记第 {no} 课（{len(entries)} 个部分，都是 planned）")
    for f in made: print("已生成", os.path.relpath(f, HERE))
    src = os.path.join(HERE, "sources", f"L{no:02d}.md")
    print(("课本文字：" + os.path.relpath(src, HERE) + " 已就位") if os.path.exists(src) else f"注意：还没有 sources/L{no:02d}.md（这一课的课本文字），做正文前先按 docs/资料准备指南.md 放进去。")

if __name__ == "__main__":
    main()
