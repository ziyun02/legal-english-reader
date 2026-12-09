# -*- coding: utf-8 -*-
"""示范课（第 0 课）· 翻译与写作：导读（法律条文的层级与引注的翻译）、英译汉 ¶76–¶77、汉译英 ¶78–¶80、写作 ¶81、术语表。
导读、讲解、分步提示、写作题、提纲、素材和范文均为讲义自编。
英译汉原文：Yates v. United States, 574 U.S. 528 (2015)，Kagan 大法官反对意见第 II 部分中讲义前几部分没有选用的两段（美国联邦政府作品，不受著作权保护）。
汉译英原文：《中华人民共和国刑法》第三百零七条（现行文本，该条自 1997 年修订后未改）；参考译文用全国人大官方英译
（中国日报网转载 npc.gov.cn 发布的《刑法》英译本）。法律条文及其官方译文不适用著作权法（《著作权法》第五条）。
两种原文都收在 sources/L100.md，可用 tools/verbatim.py 逐字核对。
导读中我国法律层级的英文名称据全国人大官方英译《立法法》（2023 年修正）第六十五条。"""

FOOT = "翻译和写作材料：英译汉出自 Yates v. United States, 574 U.S. 528 (2015) 判决书 Kagan 大法官的反对意见（美国联邦政府作品），汉译英为《中华人民共和国刑法》第三百零七条，参考译文用全国人大官方英译；导读、讲解、写作题、提纲和范文均为讲义自编。"

TW = dict(
    toc_guide="条文层级与引注",
    guide_kicker="IV 翻译能力 · 导读",
    guide_h="法律条文的层级与引注的翻译",
    guide_intro="本课的判决书里到处是 «18 U. S. C. §1519»、«§1512(c)(1)»、«116 Stat. 745»、«S. Rep. No. 107–146» 这样的引注；下面的汉译英要译的是《刑法》第三百零七条，“第二款”“前两款”也要译准。这一篇导读把两国法律条文的层级和引注方法放在一起讲：先看说明，再看对照图和分组词表（每一行都可以收入收录本），最后是五条翻译提示。导读全部为讲义自编。",
    tree_h="中美法律条文的层级对照",
    tree_root=("法律条文的层级", "levels of statutory text"),
    groups_h="条文层级、立法文件与引注缩写：分组词表",
    groups_src="导读 条文层级与引注",
    tips_h="翻译提示：层级名称不能“见词就译”",
    e2c_h="英译汉：标题只是缩写，编号不决定含义",
    e2c_intro="两段都出自 Kagan 反对意见第 II 部分，是她逐条反驳相对多数意见的头两步：先驳“标题”（相对多数意见 [¶28]），再驳“条文位置”（相对多数意见 [¶29]–[¶30]）。判例精读 [¶60] 已经选了驳标题的第一段，¶76 紧接其后；¶77 讲第 73 章按时间顺序编号，口语味很浓（search me、you get the idea），翻译时要把语气译出来。两段都推荐试译。",
    c2e_h="汉译英：《刑法》第三百零七条",
    c2e_intro="我国刑法规定妨害作证罪和帮助毁灭、伪造证据罪的条文，和本课的第 1519 条、第 1512 条是同一类规定。按款拆成三段：¶78 第一款（妨害作证罪）、¶79 第二款（帮助毁灭、伪造证据罪）、¶80 第三款（司法工作人员从重处罚）。参考译文是全国人大的官方英译。先做“分步翻译”（关键词、句子骨架），再在“我的英译”里整段译出，可以请 AI 批改。重点是刑法条文的三个固定句式：“……的，处……”、“情节严重的”、“从重处罚”。",
    essay_h="写作：法院应当狭义解释刑事法律吗？",
    essay_intro="讲义自编题，篇幅 {words}，建议限时 {minutes} 分钟。要求结合 Yates 案三份意见的论点表明立场，也可以换成加练题（比较美国的宽大原则与我国的罪刑法定原则）。右侧参考栏有提纲、可引用的素材（注明出处段落）、常用句式和正文速查；范文在你提交第一稿后出现。",
    find_ph="输入英文或中文关键词，如 lenity、tangible object、宽大原则、标题",
    sample_label="范文（约 380 词）",
    foot_tail="",
)

GUIDE_TEXT = [
    "<b>（1）为什么要先认层级</b>",
    "法律条文是分层写成的，引用时必须精确到层。本课判决书说“§1512(c)(1)”，意思是第 1512 条 (c) 款 (1) 项；我国判决书说“《刑法》第三百零七条第二款”，英文要说 «paragraph 2 of Article 307»。层级名称译错一层，引用的就是另一条规定。难点在于：两国都有叫 section、paragraph 的层级，但它们所处的位置并不相同。",
    "<b>（2）美国联邦制定法的层级</b>",
    "联邦法律按主题编入《美国法典》（United States Code，U.S.C.）。第一层是编（Title），例如第 18 编“犯罪与刑事诉讼”；编下分章（Chapter），本课的第 73 章是“妨碍司法”；章下是条（section，符号 §），条号在整编内连续编排，所以第 73 章从 §1501 一直排到 §1521。条以下依次是 subsection (a)、paragraph (1)、subparagraph (A)、clause (i)，用括号里的小写字母、数字、大写字母、小写罗马数字区分。引用时从大到小直接连写：«18 U. S. C. §1512(c)(1)»，读作 «section fifteen-twelve c one» 或 «section 1512, subsection (c), paragraph (1)»。讲义把 subsection 译“款”、paragraph 译“项”：§1512(c)(1) 即“第 1512 条 (c) 款 (1) 项”。",
    "<b>（3）我国法律的层级</b>",
    "《立法法》第六十五条规定，法律根据内容需要，可以分编、章、节、条、款、项、目；款不编序号，项的序号用中文数字加括号依次表述，目的序号用阿拉伯数字依次表述。全国人大的官方英译把这七层译作 books (parts)、chapters、sections、articles、paragraphs、subparagraphs、items。可见我国的“节”是 section，“款”是 paragraph——和美国法里 section（条）、paragraph（项）所处的层级都不一样。",
    "<b>（4）引注里的立法文件</b>",
    "法律在编入法典之前，先以单行法的形式公布：«Pub. L. No. 107–204»（第 107 届国会第 204 号公法，即萨班斯—奥克斯利法），收入按年代编排的《美国制定法大全》（Statutes at Large），引作 «116 Stat. 745»（第 116 卷第 745 页）。法典化以后再按主题编入 U.S.C.。所以同一条规定会有两种引法：萨班斯法第 802 节，就是《美国法典》第 18 编第 1519 条。立法史材料最常引的是委员会报告：«S. Rep. No. 107–146»（参议院第 107–146 号报告）、«H. R. Rep.»（众议院报告）。",
]

GUIDE_TREE = [
  ("美国联邦制定法", "United States Code", [
    ("编", "Title", ["18 U. S. C. = 第 18 编 Crimes and Criminal Procedure"], "按主题划分，全法典共 50 余编"),
    ("章", "Chapter", ["Chapter 73 Obstruction of Justice（妨碍司法）"], "章号写在条号之前，引用时一般省略"),
    ("条", "section（§）", ["§1519", "§1512", "§2232"], "条号在整编内连续编排；复数符号 §§"),
    ("款", "subsection (a)", ["§1512(c)"], "小写字母加括号"),
    ("项", "paragraph (1)", ["§1512(c)(1)", "§1512(b)(2)"], "阿拉伯数字加括号；注意它不是我国的“款”"),
    ("目", "subparagraph (A)", ["§1515(a)(1)(A)"], "大写字母加括号；再往下是 clause (i)、subclause (I)"),
  ]),
  ("我国法律", "PRC laws（《立法法》第六十五条官方英译）", [
    ("编", "book (part)", ["《民法典》第三编 合同"], "刑法分两编：总则、分则"),
    ("章", "chapter", ["《刑法》分则第六章 妨害社会管理秩序罪"], ""),
    ("节", "section", ["第六章第二节 妨害司法罪"], "注意：美国的 section 是“条”"),
    ("条", "article", ["第三百零七条 Article 307"], "全法连续编号；增补的条文称“之一”，如第三百零七条之一"),
    ("款", "paragraph", ["第三百零七条第二款 paragraph 2 of Article 307"], "款不编序号，按自然段数"),
    ("项", "subparagraph", ["《刑法》第三十四条第（一）项 罚金"], "中文数字加括号"),
    ("目", "item", ["1. 2. 3."], "阿拉伯数字"),
  ]),
]

# (词条, 对应词, 释义, 说明, 是否高频)
GUIDE_GROUPS = [
 ("一　条文层级与引用的译法", "左边是本课和本部分出现的写法，右边是讲义的译法。美国法按讲义统一的“条—款—项”译；我国法律的英文用全国人大官方英译的层级名称。", [
  ("18 U. S. C. §1519", "《美国法典》第 18 编第 1519 条", "U.S.C. = United States Code；编号写在 U.S.C. 前面，条号写在后面", "读作 «eighteen U-S-C section fifteen-nineteen»。正文 [¶2]、[¶3] 第一次出现时写全称，后文只写 «§1519» 或 «Section 1519»（放在句首时不用符号，要写出单词）。", True),
  ("§1512(c)(1)", "第 1512 条 (c) 款 (1) 项", "section 1512, subsection (c), paragraph (1)", "正文 [¶30]–[¶33]、阅读一 [¶71]。中文译文保留括号和字母，不必改成“第三款第一项”，以便读者对照原文查找。", True),
  ("§1512(b)(2)", "第 1512 条 (b) 款 (2) 项", "禁止使用暴力或威胁引诱他人隐瞒证据的规定", "阅读一 [¶70]、完形填空。", False),
  ("§2232(a)", "第 2232 条 (a) 款", "毁灭或移走财产以阻止扣押的规定", "正文 [¶6]，耶茨对这一项定罪没有异议。", False),
  ("Chapter 73 of Title 18", "第 18 编第 73 章", "妨碍司法（Obstruction of Justice）一章，§§1501–1521", "判例精读 [¶60] 之后、英译汉 [¶77] 都在讲这一章的编排。", False),
  ("section 802 of the Sarbanes-Oxley Act", "萨班斯—奥克斯利法第 802 节", "单行法中的 section，讲义译“节”，以便和法典的“条”区分", "同一规定的两种引法：单行法第 802 节 = 法典第 1519 条。", False),
  ("Article 307", "第三百零七条", "条：article", "全国人大官方英译的条号用阿拉伯数字：«Article 307»。", True),
  ("paragraph 2 of Article 307", "第三百零七条第二款", "款：paragraph，不编号，按顺序数", "也可写 «Article 307, paragraph 2»。不要写成 «Article 307(2)»，那是美式写法，容易被理解成“项”。", True),
  ("the preceding two paragraphs", "前两款", "指本条前面的两款", "汉译英 [¶80]。同类说法：«the preceding paragraph»（前款）、«the provisions of this Article»（本条规定）。", True),
 ]),
 ("二　立法文件与引注缩写", "本课判决书引注里常见的缩写。“对应词”是英文全称，“释义”是讲义的译名。", [
  ("U.S.C.", "United States Code", "《美国法典》", "按主题编排的现行联邦法律汇编，每六年出一次正式版本。", True),
  ("Stat.", "United States Statutes at Large", "《美国制定法大全》", "按通过时间编排的联邦法律原始文本。«116 Stat. 745»：第 116 卷第 745 页（萨班斯法）。", True),
  ("Pub. L. No.", "Public Law Number", "公法编号", "«Pub. L. No. 107–204»：第 107 届国会通过的第 204 号公法。", False),
  ("S. Rep. No.", "Senate Report Number", "参议院（委员会）报告编号", "完形填空引用的 «S. Rep. No. 107–146»。立法史的主要材料。", True),
  ("H. R. Rep.", "House of Representatives Report", "众议院（委员会）报告", "与 S. Rep. 相对。", False),
  ("U. S.", "United States Reports", "《美国判例汇编》（最高法院）", "«574 U. S. 528 (2015)»：第 574 卷第 528 页。", True),
  ("F. 3d", "Federal Reporter, Third Series", "《联邦判例汇编》第三辑（上诉法院）", "原审第十一巡回上诉法院的判决：«733 F. 3d 1059 (CA11 2013)»。", False),
  ("slip op.", "slip opinion", "判决单行本", "判决刚公布、尚未编入 U.S. 时，页码按单行本：«(slip op., at 16)»。", False),
  ("MPC", "Model Penal Code", "《模范刑法典》", "美国法学会起草的示范法，本身不是法律。正文 [¶41]–[¶43]。", True),
  ("ante / post", "above / below (in this opinion)", "见前文 / 见后文", "判例精读 [¶56] 讲解。", False),
  ("supra / infra", "above / below (in this document)", "见上文 / 见下文", "指本文件中已经或将要引用的材料。", False),
  ("id. / ibid.", "the same (source)", "同上", "id. 可加页码（«Id., at 7»），ibid. 指同一出处同一页。", False),
  ("cf.", "compare", "参照", "所引材料支持的是类似而非相同的命题。阅读二 [¶73] 讲解。", False),
 ]),
]

GUIDE_TIPS = [
    ("section 不一定是“节”", "美国法典里的 section 是“条”（§1519 第 1519 条），单行法里的 section 讲义译“节”（萨班斯法第 802 节），我国法律的“节”官方译 section（第六章第二节）。看到 section 先判断它在哪个层级，再决定译法。"),
    ("paragraph 也不一定是“款”", "我国的“款”官方译 paragraph；美国法 §1512(c)(1) 里的 paragraph (1) 位于 subsection 之下，相当于我国的“项”。所以“第三百零七条第二款”是 «paragraph 2 of Article 307»，而 §1512(c)(1) 不能译成“第 1512 条第 (c) 项第 (1) 款”。"),
    ("引用顺序：中文从大到小，英文常从小到大", "“第三百零七条第二款”→ «paragraph 2 of Article 307»；“第六章第二节”→ «Section 2 of Chapter VI»。美国法典的写法则从大到小直接连写：«18 U. S. C. §1512(c)(1)»。"),
    ("刑法条文的“……的，处……”", "我国刑法分则的典型句式是“［行为］的，处［刑罚］”。官方英译通常用 «Whoever … shall be sentenced to …»（主语从句后面不加逗号）或 «if …, he shall be sentenced to …»：罪状变成 whoever 引导的主语从句，法定刑用 shall be sentenced to。“情节严重的”译 «if the circumstances are serious»。"),
    ("法定刑的数字", "“三年以下”是 «not more than three years»（包括三年），“三年以上七年以下”是 «not less than three years but not more than seven years»。《刑法》第九十九条规定“以上、以下、以内，包括本数”，所以不要译成 less than / more than。"),
]

E2C = [
 dict(n=76, rec=True,
  en="The reason for that “wise rule” is easy to see: A title is, {s|almost necessarily|插入语：几乎必然地}, an {t|abridgment|节略、缩写（英式拼法 abridgement）}. Attempting to mention every term in a statute “would often be {c|ungainly as well as useless|既笨拙又无用}”; accordingly, “matters in the text . . . are frequently {c|unreflected in the headings|在标题中没有反映}.” Id., at 528. Just last year, this Court observed that two titles in a nearby section of Sarbanes-Oxley serve as “{s|but a short-hand reference to|but = only：只不过是……的简略指代} the general subject matter” of the provision at issue, “not meant to {c|take the place of|取代} the detailed provisions of the text.” Lawson v. FMR LLC, 571 U. S. ___, ___ (2014) (slip op., at 16) (quoting Trainmen, 331 U. S., at 528). The “{t|under-inclusiveness|涵盖不足（标题列举得比正文少）}” of the headings, we stated, was “apparent.” Lawson, 571 U. S., at ___ (slip op., at 16). {s|So too for §1519’s title|§1519 的标题也是如此（So too for …：……也同样如此）}, which refers to “destruction, alteration, or falsification” but not to mutilation, concealment, or covering up, and likewise mentions “records” but not other documents or objects. {s|Presumably, the plurality would not refuse to apply §1519 when a person only conceals evidence|presumably + would：推测对方会怎样做（以对方的立场反驳对方）} rather than destroying, altering, or falsifying it; instead, the plurality would say that {s|a title is just a title|标题只是标题而已（同义反复）}, which cannot “{c|undo or limit|推翻或限制}” more specific statutory text. {l|Ibid.|同上（同一出处的同一页）} (quoting Trainmen, 331 U. S., at 529). The same {c|holds true|同样成立} when the evidence in question is not a “record” but something else whose destruction, alteration, etc., is intended to {t|obstruct justice|妨碍司法}.",
  zh="那条“明智的规则”的道理很容易理解：标题几乎必然是一种缩写。试图在标题中提到法律中的每一个用语，“往往既笨拙又无用”；因此，“正文中的事项……经常在标题中得不到反映”。同上，第 528 页。就在去年，本院还指出，萨班斯—奥克斯利法相邻一节中的两个标题，“只不过是”对所涉条文“总体主题的简略指代”，“并不意在取代正文的具体规定”。劳森诉 FMR 公司案，《美国判例汇编》第 571 卷（2014 年）（单行本第 16 页）（引用铁路员工兄弟会案，第 331 卷第 528 页）。我们当时说，那些标题“涵盖不足”是“显而易见的”。劳森案，第 571 卷（单行本第 16 页）。第 1519 条的标题也是如此：它提到“毁灭、变造或伪造”，却没有提到毁损、隐匿或掩盖；同样，它提到“记录”，却没有提到其他文件或物品。想必相对多数意见不会因为一个人只是隐匿证据、而没有毁灭、变造或伪造证据，就拒绝适用第 1519 条；相反，相对多数意见会说，标题只是标题而已，它不能“推翻或限制”更为具体的法律文本。同上（引用铁路员工兄弟会案，第 331 卷第 529 页）。当所涉证据不是“记录”，而是其他某种东西，而毁灭、变造（等等）这种东西是为了妨碍司法时，同样的道理也成立。",
  notes=[
   ("结构", [
     ("论点", "The reason for that “wise rule” is easy to see: A title is, almost necessarily, an abridgment."),
     ("权威①", "Attempting to mention every term … would often be ungainly as well as useless …（Trainmen 案）"),
     ("权威②", "Just last year, this Court observed that two titles … serve as “but a short-hand reference …”（Lawson 案）"),
     ("适用", "So too for §1519’s title, which refers to … but not to …, and likewise mentions … but not …"),
     ("归谬", "Presumably, the plurality would not refuse to apply §1519 when a person only conceals evidence …; instead, the plurality would say that a title is just a title …"),
     ("结论", "The same holds true when the evidence in question is not a “record” but something else …"),
   ]),
   ("法理", "这一段是“以彼之道还施彼身”：标题只写了“毁灭、变造或伪造”，没写“隐匿”；如果标题能限制正文，隐匿证据也不归第 1519 条管了——相对多数意见显然不会接受这个结论。既然标题挡不住“隐匿”，也就挡不住“鱼”。这是判例精读 [¶60] 讲解里提到的那个反例，这里是原文。"),
   ("句式", "«Presumably, the plurality would …; instead, the plurality would say …» 用 would 推测对方在另一种情况下会怎么说，再指出对方自相矛盾。翻译时用“想必……会……”“相反，……会说……”把推测语气译出来，不要译成“相对多数意见不拒绝……”这样的陈述句。"),
   ("词汇", "«abridgment»（节略、缩写本）：动词 abridge 是“删节、缩短”，美国宪法第一修正案的 «Congress shall make no law … abridging the freedom of speech» 用的就是它（引申为“剥夺、限制”）。«ungainly»（笨拙的、不雅观的）。«short-hand»（速记、简略表达）。"),
   ("句式", "«but a short-hand reference» 中的 but 是副词，等于 only（“只不过是”），不是“但是”。«The “under-inclusiveness” of the headings, we stated, was “apparent.”» 中 we stated 是插入语，译文提前：“我们当时说，……是显而易见的”。«whose destruction, alteration, etc., is intended to obstruct justice» 中 etc. 照译“等等”或用括号，不要漏掉。"),
   ("联系", "我国法律条文本身没有条标题（“条旨”），市面上法律汇编里条文前面的“【妨害作证罪】”是编者加的，不是法律的一部分，罪名以最高人民法院、最高人民检察院的罪名司法解释为准。所以我国不存在“用条标题解释条文”的问题，但“章节标题”（如分则第六章第二节“妨害司法罪”）在体系解释中常被用来确定罪名所保护的法益。"),
  ]),
 dict(n=77, rec=True,
  en="The plurality next tries to {c|divine meaning from|从……揣测含义（divine：推测、占卜）} §1519’s “position within Chapter 73 of Title 18.” Ante, at 10. But {s|that move is yet odder than the last|这一招比上一招还要古怪（yet + 比较级：更加）}. {s|As far as I can tell|据我所知、就我所见}, this Court has never once suggested that the section number assigned to a law {c|bears upon|关系到、影响} its meaning. Cf. Scalia, {l|supra|见上文（前面已经引用过的文献）}, at xi–xvi (listing more than 50 interpretive principles and canons without mentioning the plurality’s new number-in-the-Code theory). And {c|even on its own terms|即使按它自己的逻辑}, the plurality’s argument is {c|hard to fathom|难以理解（fathom：彻底弄懂）}. The plurality claims that if §1519 applied to objects generally, Congress would not have placed it “after the pre-existing §1516, §1517, and §1518” because those are “specialized provisions.” Ante, at 11. But {s|search me if I can find a better place|口语：我可想不出还有什么更好的地方（search me：我不知道、天晓得）} for a broad ban on evidence-tampering. The plurality seems to agree that the law properly goes in Chapter 73—the criminal code’s chapter on “{t|obstruction of justice|妨碍司法}.” But the provision does not logically fit into any of that chapter’s pre-existing sections. And {s|with the first 18 numbers of the chapter already taken|with 复合结构：with + 名词 + 过去分词，表示伴随情况或原因} (starting with §1501 and continuing through §1518), the law naturally took the 19th place. That is {c|standard operating procedure|标准做法、惯例（缩写 SOP）}. Prior to the Sarbanes-Oxley Act of 2002, all of Chapter 73 was ordered {c|chronologically|按时间顺序}: Section 1518 was later enacted than §1517, which was later enacted than §1516, which was . . . {s|well, you get the idea|口语插入：嗯，你明白我的意思了}. And after Sarbanes-Oxley, Congress has continued {c|in the same vein|以同样的方式}. Section 1519 is thus right where you would expect it (as is the {c|contemporaneously passed|同时通过的} §1520)—between §1518 (added in 1996) and §1521 (added in 2008).",
  zh="相对多数意见接下来试图从第 1519 条“在第 18 编第 73 章中的位置”揣测其含义。见前文第 10 页。但这一招比上一招还要古怪。据我所知，本院从来没有表示过，分配给一部法律的条号会影响它的含义。参照斯卡利亚，见上文，第 xi–xvi 页（列举了五十多项解释原则和准则，没有提到相对多数意见这种新的“法典条号”理论）。而且，即使按它自己的逻辑，相对多数意见的论点也让人难以理解。相对多数意见声称，如果第 1519 条适用于一般的物品，国会就不会把它放在“原有的第 1516、1517 和 1518 条之后”，因为那几条都是“专门性的规定”。见前文第 11 页。可是，要放一条全面禁止篡改证据的规定，我实在想不出还有什么更好的地方。相对多数意见似乎也同意，这条法律放进第 73 章——刑法典中关于“妨碍司法”的那一章——是恰当的。但这条规定在逻辑上放不进该章原有的任何一条。既然该章的前 18 个条号已经被占用（从第 1501 条开始，一直到第 1518 条），这条法律自然就排在了第 19 位。这是标准做法。在 2002 年萨班斯—奥克斯利法之前，第 73 章全部按时间顺序排列：第 1518 条比第 1517 条制定得晚，第 1517 条比第 1516 条制定得晚，第 1516 条又……嗯，你明白我的意思了。萨班斯—奥克斯利法之后，国会也延续了同样的做法。所以，第 1519 条恰恰就在你预料的位置（同时通过的第 1520 条也是如此）——在第 1518 条（1996 年增加）和第 1521 条（2008 年增加）之间。",
  notes=[
   ("结构", [
     ("驳①：无先例", "As far as I can tell, this Court has never once suggested that the section number … bears upon its meaning."),
     ("驳②：即使按其逻辑", "And even on its own terms, the plurality’s argument is hard to fathom … But search me if I can find a better place …"),
     ("事实", "with the first 18 numbers of the chapter already taken …, the law naturally took the 19th place. That is standard operating procedure."),
     ("佐证", "Prior to the Sarbanes-Oxley Act of 2002, all of Chapter 73 was ordered chronologically … And after Sarbanes-Oxley, Congress has continued in the same vein."),
     ("结论", "Section 1519 is thus right where you would expect it …"),
   ]),
   ("句式", "这一段口语味很浓，译文要跟着变：«search me if I can find a better place» 译“我实在想不出还有什么更好的地方”；«which was . . . well, you get the idea» 用省略号加“嗯，你明白我的意思了”；«right where you would expect it» 译“恰恰就在你预料的位置”。法律翻译不等于一律用书面腔，原文的语气是作者论证的一部分。"),
   ("联系", "原文脚注 2（讲义不录编号）：第 73 章唯一不按时间顺序的是萨班斯法增加的 §1514A（保护举报人的民事诉讼），国会把它放在本章唯一另一条规定民事诉讼的 §1514 之后。相对多数意见据此说，国会本可以把第 1519 条的内容放进 §1512 或新设 §1512A。Kagan 回应：§1512 的标题是“篡改证人、被害人或线人”，几乎都是保护证人的规定，国会让一条全面禁止毁灭证据的规定单独成条，而不是附在妨害证人条款之后，完全合理。"),
   ("法理", "条文位置属于体系解释（相对多数意见 [¶29]），Kagan 说条号只是“排队”的结果，不承载含义。我国刑法用“之一”“之二”增补条文（如第三百零七条之一），条文就近插入相关位置，所以“位置”在我国法中更有解释意义：第三百零七条之一虚假诉讼罪放在妨害司法罪一节，表明它保护的首先是司法秩序。"),
   ("语法", "«with the first 18 numbers of the chapter already taken» 是 with 复合结构（with + 宾语 + 过去分词），说明原因：“既然前 18 个条号已经被占用”。«Section 1518 was later enacted than §1517, which was later enacted than §1516, which was . . .» 用连续的 which 非限定定语从句模仿“一个接一个”的链条，最后用省略号打断。"),
   ("搭配", "«bear upon / bear on»（与……有关、影响）、«even on its own terms»（即使按它自己的标准 / 逻辑）、«hard to fathom»（难以理解）、«in the same vein»（以同样的方式、风格）、«standard operating procedure»（标准做法）、«contemporaneously»（同时地）。"),
  ]),
]

C2E = [
 dict(n=78,
  en="以{t|暴力、威胁、贿买|violence, threat, bribery}等方法{t|阻止证人作证|obstruct a witness from giving testimony}或者{t|指使他人作伪证|instigate another person to give false testimony}的，处{t|三年以下有期徒刑|fixed-term imprisonment of not more than three years}或者{t|拘役|short-term custody（官方英译；也常译 criminal detention）}；{s|情节严重的|if the circumstances are serious（刑法条文中升格法定刑的固定表述）}，处{t|三年以上七年以下有期徒刑|fixed-term imprisonment of not less than three years but not more than seven years}。",
  zh="Whoever, by violence, threat, bribery or any other means, obstructs a witness from giving testimony or instigates another person to give false testimony shall be sentenced to fixed-term imprisonment of not more than three years or short-term custody; if the circumstances are serious, he shall be sentenced to fixed-term imprisonment of not less than three years but not more than seven years.",
  notes=[
   ("结构", [
     ("罪状", "以暴力、威胁、贿买等方法 + 阻止证人作证 / 指使他人作伪证 + 的 → Whoever, by …, obstructs … or instigates …"),
     ("基本刑", "处三年以下有期徒刑或者拘役 → shall be sentenced to fixed-term imprisonment of not more than three years or short-term custody"),
     ("加重刑", "情节严重的，处三年以上七年以下有期徒刑 → if the circumstances are serious, he shall be sentenced to …（官方英译补出主语 he）"),
   ]),
   ("句式", "“……的，处……”是我国刑法分则最典型的句式：“的”字结构作主语，指“实施这种行为的人”。官方英译用 whoever 引导的主语从句，谓语用 «shall be sentenced to»。注意方式状语“以暴力、威胁、贿买等方法”在英文里放在 whoever 之后、谓语动词之前，用逗号隔开：«Whoever, by violence, threat, bribery or any other means, obstructs …»。"),
   ("术语", "“等方法”是不完全列举，译 «or any other means»，和第 1519 条后面的兜底用语作用相同，同类解释规则（[¶38]）在我国刑法解释中也适用：“等方法”应当与暴力、威胁、贿买的强制或收买性质相当。“贿买”是用财物收买，译 bribery。“伪证”是 false testimony。"),
   ("术语", "我国刑罚的主刑有五种：管制、拘役、有期徒刑、无期徒刑、死刑（《刑法》第三十三条）。本条官方英译把“拘役”译作 «short-term custody»、“有期徒刑”译作 «fixed-term imprisonment»；其他译本里“拘役”常作 «criminal detention»。拘役是一个月以上六个月以下，由公安机关就近执行，和美国的 jail（短期监禁）大致相当。不要只译 detention：“拘留”“羁押”“拘役”在我国法上是三回事，刑事拘留是强制措施，拘役才是刑罚。"),
   ("联系", "比较第 1519 条：美国法最高刑 20 年、没有最低刑（判例精读 [¶67]），我国第三百零七条第一款最高刑七年、分两档。美国第 1512 条 (b) 款处罚的是“以暴力、威胁引诱他人隐瞒证据”，和我国本款“以暴力、威胁、贿买等方法阻止证人作证”是同一思路：惩罚的是对证人施加不正当影响。"),
  ]),
 dict(n=79,
  en="{t|帮助当事人毁灭、伪造证据|help any of the parties destroy or forge evidence}，{s|情节严重的|if the circumstances are serious（本款是入罪条件）}，处三年以下有期徒刑或者拘役。",
  zh="Whoever helps any of the parties destroy or forge evidence, if the circumstances are serious, shall be sentenced to fixed-term imprisonment of not more than three years or short-term custody.",
  notes=[
   ("句式", "本款的“的”字放在“情节严重”后面：“帮助……证据，情节严重的，处……”，即只有情节严重才构成犯罪（入罪门槛），和第一款“情节严重的”作为加重情节（升格法定刑）作用不同。翻译时用 «if the circumstances are serious» 修饰整个罪状，法定刑只有一档。"),
   ("术语", "“当事人”在刑事诉讼中指被害人、自诉人、犯罪嫌疑人、被告人、附带民事诉讼的原告人和被告人（《刑事诉讼法》第一百零八条第二项）；本罪的“当事人”通说还包括民事、行政诉讼的当事人。官方英译用 «any of the parties»。“毁灭”译 destroy，“伪造”译 forge（也可以用 fabricate、falsify）。"),
   ("法理", "本款只处罚“帮助当事人”毁灭、伪造证据，当事人自己毁灭证据不构成本罪。通说的理由是缺乏期待可能性：法律不能期待一个人不去隐藏对自己不利的证据。这和萨班斯法之前美国第 1512 条的“漏洞”（只处罚引诱他人，不处罚自己动手）表面相似，理由却不同：国会认为那是漏洞，用第 1519 条堵上了（完形填空）；我国刑法则是有意不罚。写作题可以用这个对比。"),
   ("联系", "辩护人、诉讼代理人毁灭、伪造证据，帮助当事人毁灭、伪造证据的，适用《刑法》第三百零六条（辩护人、诉讼代理人毁灭证据、伪造证据、妨害作证罪），不适用本款。2015 年《刑法修正案（九）》增设第三百零七条之一虚假诉讼罪，处罚以捏造的事实提起民事诉讼、妨害司法秩序或者严重侵害他人合法权益的行为。"),
  ]),
 dict(n=80,
  en="{t|司法工作人员|judicial officer（《刑法》第九十四条：有侦查、检察、审判、监管职责的工作人员）}犯{c|前两款罪|the crimes mentioned in the preceding two paragraphs}的，{t|从重处罚|be given a heavier punishment}。",
  zh="Any judicial officer who commits any of the crimes mentioned in the preceding two paragraphs shall be given a heavier punishment.",
  notes=[
   ("术语", "“司法工作人员”是刑法上的专门概念，《刑法》第九十四条规定：本法所称司法工作人员，是指有侦查、检察、审判、监管职责的工作人员。所以它包括公安机关的侦查人员和监狱的监管人员，比英文 judicial（审判的）的通常范围宽，译 judicial officer 时要知道这一点。"),
   ("术语", "“从重处罚”是在法定刑幅度以内判处较重的刑罚，官方英译 «be given a heavier punishment»；“加重处罚”是在法定刑以上判处刑罚，我国刑法原则上不采用；“从轻处罚”常译 «be given a lighter punishment»；“减轻处罚”是在法定刑以下判处刑罚，常译 «be given a mitigated punishment»（《刑法》第六十二条、第六十三条；这两个译法以官方英译本为准）。四个词在考试中常一起出现。"),
   ("句式", "“犯前两款罪的”：“前两款”指本条第一款和第二款，英文 «the preceding two paragraphs»；“犯……罪的”是主语，英文常用 «Any judicial officer who commits …» 或 «A judicial officer who commits …»。官方英译用的是 «Any judicial officer who commits any of the crimes mentioned in the preceding two paragraphs»。"),
   ("联系", "美国第 1519 条没有对司法人员从重处罚的规定，但量刑指南对“滥用公共信任职位”（abuse of position of public trust）有加重量刑的一般规定（《美国量刑指南》§3B1.3）。我国把这一点直接写进分则条文，是两国立法技术的一个差别。"),
  ]),
]

def _kw(zh, src, hint, ans, note, near=()):
    return dict(zh=zh, src=src, hint=hint, ans=list(ans), near=list(near), note=note)

STEPS = {
 78: dict(kw=[
    _kw("……的（行为人）", "的，处", "用一个引导主语从句的代词", ["whoever", "any person who", "anyone who"], "我国刑法官方英译的“……的”多用 whoever：«Whoever …, shall be sentenced to …»。"),
    _kw("以暴力、威胁、贿买等方法", "以暴力、威胁、贿买等方法", "by + 三个名词 + 兜底", ["by violence, threat, bribery or any other means", "by violence, threat, bribery or other means", "by means of violence, threat, bribery or other means"], "“等方法”译 or any other means。"),
    _kw("阻止证人作证", "阻止证人作证", "obstruct / prevent sb from doing", ["obstructs a witness from giving testimony", "obstruct a witness from giving testimony", "prevents a witness from testifying", "prevent a witness from testifying", "prevents a witness from giving testimony"], "obstruct / prevent sb from doing sth：阻止某人做某事；“作证”give testimony 或 testify。"),
    _kw("指使他人作伪证", "指使他人作伪证", "instigate sb to do", ["instigates another person to give false testimony", "instigate another person to give false testimony", "instigates others to give false testimony", "induces another person to give false testimony"], "instigate sb to do：唆使、指使；“伪证”false testimony（伪证罪 perjury 是另一回事，见第三百零五条）。"),
    _kw("处……有期徒刑", "处三年以下有期徒刑", "be sentenced to …", ["shall be sentenced to fixed-term imprisonment", "be sentenced to fixed-term imprisonment", "shall be sentenced to fixed-term imprisonment of not more than three years"], "“处”= shall be sentenced to；有期徒刑 fixed-term imprisonment。"),
    _kw("三年以下", "三年以下", "not … than", ["not more than three years", "no more than three years", "up to three years"], "“以下”包括本数（《刑法》第九十九条），所以是 not more than，不是 less than。"),
    _kw("拘役", "拘役", "刑种名称", ["short-term custody", "criminal detention"], "全国人大官方英译（本条）作 short-term custody，其他译本常作 criminal detention，考试两种都可以；拘役是主刑的一种，一个月以上六个月以下。"),
    _kw("情节严重的", "情节严重的", "if / where + circumstances", ["if the circumstances are serious", "where the circumstances are serious", "if the circumstances are severe"], "刑法英译的固定说法；“情节特别严重的”是 if the circumstances are especially serious。"),
    _kw("三年以上七年以下", "三年以上七年以下", "not less than … but not more than …", ["not less than three years but not more than seven years", "not less than three years and not more than seven years", "no less than three years but no more than seven years"], "“以上”“以下”都包括本数。"),
  ], sk=[
    ["以暴力、威胁、贿买等方法阻止证人作证或者指使他人作伪证的，",
     "Whoever, by violence, threat, bribery or any other means, [[obstructs|prevents]] a witness [[from giving testimony|from testifying]] or [[instigates]] another person to give [[false testimony]]",
     "罪状部分：whoever 引导的主语从句一直到 false testimony；方式状语 by … means 插在 whoever 和动词之间。注意主语从句后面不加逗号，直接接谓语 shall be sentenced。"],
    ["处三年以下有期徒刑或者拘役；",
     "shall be sentenced to [[fixed-term imprisonment]] of [[not more than]] three years or [[short-term custody|criminal detention]];",
     "“处”= shall be sentenced to；“三年以下”包括三年，所以是 not more than。"],
    ["情节严重的，处三年以上七年以下有期徒刑。",
     "[[if the circumstances are serious|where the circumstances are serious]], he shall be sentenced to fixed-term imprisonment of [[not less than]] three years [[but not more than]] seven years.",
     "第二档法定刑另起一个分句，官方英译补出主语 he。"],
  ]),
 79: dict(kw=[
    _kw("帮助当事人", "帮助当事人", "help + 宾语 + 不带 to 的不定式", ["helps any of the parties", "help any of the parties", "helps a party", "helps the parties", "assists a party"], "help sb do sth；“当事人”the parties（诉讼当事人）。"),
    _kw("毁灭、伪造证据", "毁灭、伪造证据", "两个动词共用宾语", ["destroy or forge evidence", "destroy or fabricate evidence", "destroy or falsify evidence", "destroy and forge evidence"], "中文顿号并列，英文用 or（任何一种行为都构成）。"),
  ], sk=[
    ["帮助当事人毁灭、伪造证据，情节严重的，",
     "Whoever [[helps]] any of the [[parties]] destroy or [[forge|fabricate|falsify]] evidence, [[if the circumstances are serious|where the circumstances are serious]],",
     "help sb do sth 不带 to；“情节严重的”插在主语从句和谓语之间，用逗号隔开，说明它是入罪条件。"],
    ["处三年以下有期徒刑或者拘役。",
     "[[shall be sentenced to]] fixed-term imprisonment of not more than three years or short-term custody.",
     "和第一款的基本刑写法相同。"],
  ]),
 80: dict(kw=[
    _kw("司法工作人员", "司法工作人员", "形容词 + 名词", ["judicial officer", "judicial officers", "judicial personnel", "judicial functionary"], "刑法第九十四条的专门概念，包括侦查、检察、审判、监管人员。"),
    _kw("前两款", "前两款", "the + 形容词 + two + 名词", ["the preceding two paragraphs", "the two preceding paragraphs", "the preceding paragraphs"], "“款”= paragraph；“前款”the preceding paragraph。"),
    _kw("从重处罚", "从重处罚", "be given a … punishment", ["be given a heavier punishment", "shall be given a heavier punishment", "be punished more severely", "be given a severer punishment"], "从重 heavier；从轻 lighter；减轻 mitigated。"),
  ], sk=[
    ["司法工作人员犯前两款罪的，从重处罚。",
     "Any [[judicial officer]] who [[commits]] any of the crimes mentioned in the [[preceding two paragraphs|two preceding paragraphs]] shall be given a [[heavier punishment]].",
     "“……的”这里用 any + 名词 + who 从句；“从重处罚”被动表达 shall be given a heavier punishment。"],
  ]),
}

ESSAY = dict(
  n=81,
  prompt_en="In Yates v. United States, five Justices refused to read “tangible object” to cover a fish, while four Justices insisted that the words of §1519 should be given their ordinary meaning. Should courts read criminal statutes narrowly when their words are broad? Write a composition of about 300–400 words, stating your position clearly and supporting it with arguments drawn from the three opinions in Yates.",
  prompt_zh="在耶茨诉美国案中，五位大法官拒绝把“有形物品”解释为包括鱼，四位大法官坚持应当按通常含义理解第 1519 条的用语。当刑事法律的用语宽泛时，法院应当作狭义解释吗？写一篇 300–400 词的英文短文，明确表明你的立场，并用 Yates 案三份意见中的论点来支持它。",
  words="300–400 词",
  minutes=40,
  topics=[
    ("main", "Should Courts Read Criminal Statutes Narrowly?（讲义题）", "围绕 Yates 案表明立场：支持相对多数意见（语境、立法目的、宽大原则），支持反对意见（通常含义、宽泛不等于含糊、法院不能改写法律），或者折中（如 Alito：狭窄理由解决本案）。不论站哪一边，都要先承认对方最有力的论点，再说明为什么你的立场更好。"),
    ("x1", "The Rule of Lenity and the Principle of Legality（加练题）", "比较美国的宽大原则与我国的罪刑法定原则：两者都保障“公平警示”（词汇一第 7 题、[¶45]），但宽大原则是解释规则（有疑义时作有利于被告的解释），罪刑法定是立法和司法的基本原则（《刑法》第三条），我国刑法理论一般承认“存疑有利于被告”主要适用于事实认定，对法律解释上能否适用有争论。可以用 Yates 案和我国第三百零七条第二款（当事人自己毁灭证据不罚）作例子。"),
  ],
  outlines=[
    ("提纲一：支持狭义解释（相对多数意见的立场）", [
      ("开头", "点题：Yates 扔掉了 72 条过小的红石斑鱼，被以“可处 20 年监禁”的反销毁文件罪起诉（[¶1]、[¶7]）。亮出观点：当刑事法律的用语宽泛到包括显然不在立法者考虑之内的行为时，法院应当结合语境作狭义解释。"),
      ("理由①：语境决定含义", "同一个词在不同语境中含义不同（[¶22]–[¶24]）；“有形物品”与“记录、文件”并列，应作同类理解（[¶34]–[¶38]）。"),
      ("理由②：立法目的", "第 1519 条出自针对财务欺诈的萨班斯法，目的是惩治销毁文件（[¶18]、[¶40]）；用它处罚扔鱼，与立法目的不符。"),
      ("理由③：公平警示", "刑法应当事先清楚告诉人们什么是犯罪；有疑义时作有利于被告的解释（宽大原则，[¶44]–[¶45]）。"),
      ("回应对方", "承认反对意见的论点：文字宽泛不等于含糊（[¶64]），法院不能改写法律（[¶69]）。回应：法院不是在改写，而是在确定文字在语境中的含义；如果国会真想涵盖一切物证，可以明确写出来（[¶46]）。"),
      ("结尾", "结论：对刑事法律作语境化的狭义解释，是对个人自由的保护，也是对立法权的尊重——让国会而不是检察官决定刑罚的范围。"),
    ]),
    ("提纲二：反对狭义解释（反对意见的立场）", [
      ("开头", "点题后亮出观点：法院应当适用国会写下的法律，不能因为后果严厉就缩小法律的范围。"),
      ("理由①：通常含义", "“有形物品”的通常含义包括鱼，连相对多数意见也承认（[¶57]）。"),
      ("理由②：语境支持宽泛解读", "any、一长串动词、第 1512 条的相同措辞都表明国会有意写宽（[¶58]、[¶70]、[¶71]）；毁灭证据就是毁灭证据（[¶59]）。"),
      ("理由③：宽泛不等于含糊", "宽大原则只在用尽解释工具后仍有合理怀疑时才适用（[¶64]）。"),
      ("回应对方", "承认问题确实存在：过度犯罪化、刑罚过重（[¶66]–[¶68]）。回应：法律没有最低刑，法官可以罚当其罪（耶茨只被判 30 天，[¶67]）；改法是国会的事（[¶69]）。"),
      ("结尾", "结论：法院以解释之名缩小一部法律，看似保护了被告，实际上削弱了法律的可预期性和立法的权威。"),
    ]),
  ],
  materials=[
    ("本课论点（可直接引用或转述）", [
      ("语境决定含义", "… the meaning of a word cannot be determined in isolation, but must be drawn from the context in which it is used … [¶23]"),
      ("判决要旨", "A tangible object captured by §1519, we hold, must be one used to record or preserve information. [¶7]"),
      ("留给国会", "… we resist reading §1519 expansively to create a coverall spoliation of evidence statute, advisable as such a measure might be. [¶46]"),
      ("宽大原则", "… ambiguity concerning the ambit of criminal statutes should be resolved in favor of lenity. [¶44]"),
      ("鱼与动词", "How does one make a false entry in a fish? [¶51]"),
      ("宽泛但清楚", "Section 1519 is very broad. It is also very clear. [¶64]"),
      ("毁灭证据就是毁灭证据", "… destroying evidence is destroying evidence, whether or not that evidence takes documentary form. [¶59]"),
      ("法院不能改写法律", "… this Court does not get to rewrite the law. [¶69]"),
    ]),
    ("本课事例", [
      ("耶茨案的事实", "渔检员在海上量出 72 条红石斑鱼低于 20 英寸的最低尺寸，耶茨回港前让船员把鱼扔掉，换上别的鱼。[¶8]–[¶12]"),
      ("实际刑罚", "陪审团认定两项罪名成立，耶茨被判 30 天监禁和三年监督释放。[¶15]、[¶67]"),
      ("反对意见的例子", "焚尸以阻挠谋杀调查、改动水泥搅拌机、重新粉刷货车掩盖纵火证据，按相对多数意见都不归第 1519 条管。[¶67]"),
      ("立法史", "第 1519 条起草人说要“广泛适用于任何毁灭或伪造物证的行为”。完形填空"),
    ]),
    ("联系中国", [
      ("罪刑法定", "《刑法》第三条：法律明文规定为犯罪行为的，依照法律定罪处刑；法律没有明文规定为犯罪行为的，不得定罪处刑。"),
      ("罪责刑相适应", "《刑法》第五条：刑罚的轻重，应当与犯罪分子所犯罪行和承担的刑事责任相适应。"),
      ("帮助毁灭、伪造证据罪", "《刑法》第三百零七条第二款：只处罚帮助当事人毁灭、伪造证据，当事人自己毁灭证据不构成本罪。汉译英 [¶79]"),
      ("司法解释的边界", "最高人民法院、最高人民检察院可以就审判、检察工作中具体应用法律的问题作出解释，但应当主要针对具体的法律条文，并符合立法的目的、原则和原意（《立法法》第一百一十九条）。"),
    ]),
  ],
  patterns=[
    ("开头", [
      ("Few cases illustrate the tension between text and context better than Yates v. United States.", "很少有案件比耶茨诉美国案更能说明文本与语境之间的张力"),
      ("The question is not whether a fish is a tangible object, but whether …", "问题不在于鱼是不是有形物品，而在于……"),
      ("In my view, courts should …, but only where …", "在我看来，法院应当……，但只限于……的情形"),
    ]),
    ("论证", [
      ("As the plurality points out, …", "正如相对多数意见所指出的，……"),
      ("Justice Kagan’s dissent makes a powerful point: …", "卡根大法官的反对意见提出了一个有力的论点：……"),
      ("Admittedly, …. Even so, …", "诚然……。即便如此，……"),
      ("This argument proves too much: if …, then …", "这个论点证明得太多了：如果……，那么……"),
    ]),
    ("结尾", [
      ("In the end, the choice is between … and …", "归根结底，这是在……和……之间作出选择"),
      ("Whatever the wisdom of §1519, the proper response lies with Congress.", "无论第 1519 条是否明智，正确的回应在于国会"),
    ]),
  ],
  sample_title="Reading Criminal Statutes: Words, Context and Fair Warning",
  sample=[
    "Few cases illustrate the tension between text and context better than Yates v. United States. A fisherman threw undersized red grouper overboard to avoid a fine and was charged under a document-shredding statute that carries a twenty-year maximum. The question was not whether a fish is, in everyday language, a “tangible object”; everyone agreed that it is. The question was whether courts should read a broadly worded criminal statute narrowly. In my view, they should, but only when the statute’s context gives them a principled reason to do so.",
    "The plurality offers such a reason. Section 1519 places “tangible object” at the end of a list that begins with “record” and “document,” and its verbs, especially “makes a false entry in,” fit only things that store information. The provision was enacted in the Sarbanes-Oxley Act to fill a gap concerning financial records. Read in that setting, the words point to objects that record or preserve information, not to every physical thing in the world. This is not judicial rewriting; it is the ordinary way in which readers understand words in context.",
    "Justice Kagan’s dissent makes a powerful point: a statute that is broad is not therefore ambiguous, and destroying evidence is destroying evidence whatever form it takes. Admittedly, the plurality’s reading leaves some serious obstruction, such as burning a body, outside §1519. Even so, such conduct is punishable under other provisions, and the dissent’s own concern about overcriminalization shows why caution is needed. A law that exposes anyone who disposes of any object to twenty years in prison gives prosecutors enormous leverage and gives citizens little warning of where the line is.",
    "That is why the rule of lenity matters. Criminal law must warn people in advance what conduct is forbidden. Chinese criminal law expresses the same idea in the principle of legality: no conduct may be punished unless the law expressly makes it a crime. When the words of a criminal statute can fairly bear two readings, choosing the narrower one respects both the citizen and the legislature, because it leaves to the legislature the decision to extend criminal liability.",
    "In the end, the choice is between a reading that treats words as isolated dictionary entries and one that reads them as part of a statute with a purpose. Courts should prefer the second, and if the legislature wants more, it can say so clearly.",
  ],
)

TERMS = [
    ("《美国法典》", "United States Code (U.S.C.)", "导读"),
    ("《美国制定法大全》", "United States Statutes at Large (Stat.)", "导读"),
    ("编；条；款；项", "title; section; subsection; paragraph（美国法典）", "导读"),
    ("编、章、节、条、款、项、目", "books (parts), chapters, sections, articles, paragraphs, subparagraphs, items", "导读·《立法法》第六十五条"),
    ("参议院报告", "Senate Report (S. Rep.)", "导读"),
    ("标题，条标题", "title; heading; caption", "¶76"),
    ("涵盖不足", "under-inclusiveness", "¶76"),
    ("妨碍司法", "obstruction of justice", "¶76、¶77"),
    ("按时间顺序编排", "ordered chronologically", "¶77"),
    ("阻止证人作证", "obstruct a witness from giving testimony", "¶78"),
    ("指使他人作伪证", "instigate another person to give false testimony", "¶78"),
    ("有期徒刑", "fixed-term imprisonment", "¶78"),
    ("拘役", "short-term custody（官方英译）; criminal detention", "¶78"),
    ("情节严重", "the circumstances are serious", "¶78、¶79"),
    ("帮助毁灭、伪造证据", "help any of the parties destroy or forge evidence", "¶79"),
    ("当事人", "party (to the proceedings)", "¶79"),
    ("司法工作人员", "judicial officer", "¶80"),
    ("从重处罚", "be given a heavier punishment", "¶80"),
    ("宽大原则", "rule of lenity", "¶81"),
    ("罪刑法定原则", "principle of legality (nullum crimen sine lege)", "¶81"),
]
