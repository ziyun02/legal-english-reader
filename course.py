# -*- coding: utf-8 -*-
"""课程配置：网站名称、学生背景、考试题型、课程目录。

换成自己的课程时，主要改这个文件，再在 content/ 里放各课内容。
所有字段都会被 build.py 读取；界面文字和 AI 批改的提示词都从这里取，不要再去改 app.js。
"""


def rng(a, b):
    """段落编号范围 a..b（含两端）。"""
    return list(range(a, b + 1))


COURSE = {
    # 课程代号：只用小写字母、数字和连字符。它决定浏览器里学习记录的存储前缀，
    # 用了之后不要再改，否则之前的试译、收录本、测试记录都会读不到。
    "id": "demo",
    # 网站名称（页面标题、顶部、备份文件名都用它）
    "title": "法律英语精读讲义",
    # 首页标题上方的一行英文小字
    "title_en": "Legal English · Close Reading",
    # 首页标题下的介绍
    "intro": "每课分为正文、判例、阅读与练习、翻译与写作、术语与复习、课后作业几个部分。点进一课选择部分开始学习；每课学完可以做单元测，页面最下方是按考试题型出题的模拟测。试译、测试记录、批注和收录本全站共用，都保存在这个浏览器里。",
    # 科目名称：用在 AI 的提示词里（“你是一位……导师”“在……中的常见用法”）
    "subject": "法律英语",
    # 教材的称呼：用在 AI 的提示词里（“学生正在学习……”）
    "textbook": "法律英语教材",
    # 学生背景：用在 AI 的提示词里（“学生是……”）。写清楚程度和专业，批改会更贴切。
    "student": "中国法学专业的研究生",
    # 每课的叫法，{no} 换成课号，例如 "Lesson {no}"、"Unit {no}"、"第 {no} 课"
    "lesson_label": "Lesson {no}",
    # 界面上几种标签的叫法
    "labels": {
        "hw": "作业原题",            # 题库里来自课后作业的题
        "ppt": "课堂重点",            # 题库里老师上课讲过的句子、术语
        "notes": "课堂笔记",          # 老师讲解的来源（课件、板书、笔记）
        "lt": "Legal Terminology",  # 每课的术语解说栏目（教材的叫法）
        "case": "判例",
        "err": "原文勘误",           # 讲解里“勘误”的名称（课本课可改成“教材勘误”）
    },
    # 考试：模拟测按这里的题型出题；单元测每课有编号套题（sets），也可以随机抽一套小测（unit）
    "exam": {
        "name": "期末",          # 考试的叫法：“期末模拟测”“按期末题型”
        "minutes": 150,           # 模拟测默认限时（分钟）
        "terms": {"core": 7, "ext": 3, "title": "法律术语英译汉"},   # 术语题：核心术语抽 core 个、其余术语抽 ext 个，每题 1 分
        "qa": {"n": 3, "pts": 15, "title": "阅读与问答"},           # 问答题：根据课文段落用英文回答；评分比例见下面的 qa_rubric
        "trans": {"n": 3, "pts": 15, "title": "段落英译汉"},         # 段落翻译
        "unit": {"core": 7, "ext": 3, "qa": 1, "tr": 1, "minutes": 45},  # 单元测“随机抽一套”的题量与限时（单元测默认“练习模式”不计时，选“考试模式”才按这个限时）
        # 抽题权重：题库里带这些标签的题目被抽中的机会是普通题的几倍（hw 作业原题、ppt 课堂/课件重点、case 判例、lt 术语解说、other 其他）。
        # 一道题同时带 hw 和 ppt 时取较大的；再按做题情况调整：没做过 ×2、上次做错 ×3、已掌握 ×0.6、最近两次考过 ×0.25。
        "weights": {"hw": 3, "ppt": 3, "case": 0.5, "lt": 1, "other": 1},
        "qa_rubric": [3, 1, 1],   # 问答评分比例：要点 : 课文依据 : 英文表达
        # 单元测固定套题：每课排出 n 套编好号的卷子（问答题不够时自动减少），每套 terms 个术语 + qa 道问答 + tr 段翻译。
        # 前 hot 套放最可能考的题（作业原题 → 课堂重点 → 术语解说 → 其余正文 → 判例），叫 hot_name；其余叫 rest_name。
        # 每一次作答单独保存，可回看、可重做；原来的“随机抽一套”（上面 unit 的题量）保留。
        "sets": {"n": 6, "hot": 3, "terms": 20, "qa": 3, "tr": 3, "hot_name": "押题卷", "rest_name": "巩固卷"},
    },
}

# 课程目录：每课一项，每课分几个部分。
# 部分的 kind：不写 = 精读（正文、判例）；practice = 阅读与练习；tw = 翻译与写作；review = 术语与复习；hw = 课后作业。
# status：ready = 已做好；planned = 待制作（只显示标题）。
# paras：这一部分用到的段落编号（每课内部从 1 开始连续编号，顺序见制作手册）。
LESSONS = [
    # 示范课：内部编号 100（不与使用者自己的课号冲突），页面上显示为 Lesson 0（shown）。
    # offExam：不进期末模拟测和术语总复习（只保留本课单元测、术语表）；除示范课外还没有题库时，暂用示范课的题。
    # 各课在网页上按页面课号自动排序，登记先后不要紧。
    # icon：首页和课程页的小图标（可选，不写用 book-open）。可选：scroll-text、library、monitor-play、scale、globe、book-open、gavel、languages、layers、file-text、target（图形在 shell.html 顶部，来自 Lucide）。
    # 原文为美国联邦最高法院判决（公有领域），见 sources/L100.md；讲解、译文、题目均为讲义自编。
    {"id": "l100", "icon": "scale", "no": 100, "shown": "0", "offExam": True, "en": "Yates v. United States (2015)", "source": "美国联邦最高法院 Yates v. United States, 574 U.S. 528 (2015) 判决书（Slip Opinion，美国联邦政府作品，不受著作权保护）", "zh": "耶茨诉美国案：扔掉的鱼是不是“有形物品”",
     "ctx": "美国联邦最高法院判决书，讲制定法解释", "book": "法律英语文本", "note": "示范课",
     "parts": [
         {"id": "l100-1", "title": "正文（上）", "sub": "Ginsburg 大法官意见：引言、I 案情与审理经过", "range": "¶1–¶17", "status": "ready",
          "file": "parts/l100-1.html", "paras": rng(1, 17), "content": "l100_1"},
         {"id": "l100-2", "title": "正文（下）", "sub": "II 字面含义与语境 · 标题、位置与避免冗余 · 观其伴而知其义与同类规则 · 宽大原则与结论", "range": "¶18–¶46", "status": "ready",
          "file": "parts/l100-2.html", "paras": rng(18, 46), "content": "l100_2"},
         {"id": "l100-3", "title": "判例精读", "sub": "案件一览与三份意见对照 · Alito 协同意见 · Kagan 反对意见（选段）", "range": "¶47–¶69", "status": "ready",
         "file": "parts/l100-3.html", "paras": rng(47, 69), "content": "l100_3"},
         {"id": "l100-4", "title": "阅读与练习", "sub": "词汇 · 完形填空 · 阅读理解（选择、简答、判断）", "range": "¶70–¶75", "status": "ready",
         "file": "parts/l100-4.html", "paras": rng(70, 75), "content": "l100_4", "kind": "practice"},
         {"id": "l100-5", "title": "翻译与写作", "sub": "条文层级与引注 · 英译汉 · 汉译英（《刑法》第三百零七条）· 写作", "range": "¶76–¶81", "status": "ready",
         "file": "parts/l100-5.html", "paras": rng(76, 81), "content": "l100_5", "kind": "tw"},
         {"id": "l100-6", "title": "术语与复习", "sub": "核心术语解说 · 中美法律解释方法对照 · 易混词 · 答题表达", "status": "ready",
         "file": "parts/l100-6.html", "paras": [], "content": "l100_6", "kind": "review"},
         {"id": "l100-7", "title": "课后作业", "sub": "术语 · 选择 · 简答 · 段落英译汉 · 句子汉译英", "range": "¶82–¶87", "status": "ready",
         "file": "parts/l100-7.html", "paras": rng(82, 87), "content": "l100_7", "kind": "hw"},
     ]},
]
