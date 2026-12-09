# -*- coding: utf-8 -*-
"""示范课（第 0 课）· 课后作业（讲义自编，题目见 sources/HW100.md）。
Part A 术语汉译英 12 个；Part B 选择 6 道（点选即判）；Part C 简答 2 道（英文作答，交卷后看答案，AI 按 15 分制批改）；
Part D 段落英译汉 ¶82：Kagan 反对意见中反驳“避免冗余”的一段（判决书前面各部分都没有用过；原文见 sources/L100.md，美国联邦政府作品）；
Part E 句子汉译英 ¶83–¶87（dir="c2e"），中文句子和参考英译均为讲义自编。"""

# (中文, 参考英文, 其他可接受译法, 出处, 讲解)
TERMS = [
    ("有形物品", "tangible object", ["tangible objects", "tangible thing", "tangible item"], "¶2 ¶7",
     "本案的核心用语。相对多数意见的结论：«a “tangible object” within §1519’s compass is one used to record or preserve information»（[¶46]）。"),
    ("毁灭证据", "spoliation of evidence", ["destruction of evidence", "evidence spoliation", "destroying evidence", "evidence-tampering", "tampering with evidence"], "¶40 ¶46",
     "«spoliation» 只用于证据；相对多数意见拒绝把第 1519 条解释成 «a coverall spoliation of evidence statute»（[¶46]）。术语解说第 8 条。"),
    ("宽大原则", "rule of lenity", ["the rule of lenity", "principle of lenity", "lenity rule"], "¶44 ¶64",
     "刑事法律有疑义时作有利于被告人的解释。术语解说第 2 条。"),
    ("相对多数意见", "plurality opinion", ["plurality", "the plurality opinion", "plurality opinions"], "判例精读·案件一览",
     "支持判决结果的意见中人数最多、但不过半数的一份。本案 Ginsburg 的意见 4 票。术语解说第 7 条。"),
    ("反对意见", "dissenting opinion", ["dissent", "dissenting opinions", "the dissent"], "¶55–¶69",
     "Kagan 执笔、四位大法官的反对意见。也译“异议意见”。"),
    ("调卷令", "certiorari", ["writ of certiorari", "a writ of certiorari", "cert"], "¶17",
     "«We granted certiorari»（[¶17]）：最高法院决定受理上诉。拉丁语原意“使之确定”。"),
    ("发回重审", "remand", ["remand for further proceedings", "remand the case", "remanded"], "¶46",
     "«reversed, and the case is remanded for further proceedings»（[¶46]）。易混词 affirm / reverse / vacate / remand。"),
    ("立法史", "legislative history", ["legislative histories"], "¶32",
     "委员会报告、议员发言等立法资料，不要译成“立法历史”。术语解说第 6 条。"),
    ("兜底条款", "catchall provision", ["catchall", "catch-all provision", "catchall clause", "catch-all clause", "residual clause"], "¶50",
     "Congress enacts “catchall[s]” for “known unknowns”（[¶50]）。"),
    ("妨碍司法", "obstruction of justice", ["obstructing justice", "obstruct justice"], "¶62 ¶76",
     "《美国法典》第 18 编第 73 章的名称；我国刑法分则对应“妨害司法罪”一节。"),
    ("通常含义", "ordinary meaning", ["plain meaning", "ordinary sense", "the ordinary meaning"], "¶57",
     "«we generally give a statutory term its ordinary meaning»（[¶57]）。术语解说第 4 条。"),
    ("判决要旨", "holding", ["the holding", "holdings", "ratio decidendi"], "¶7 ¶46",
     "对争点的裁判结论，有先例约束力；与 dictum（附带意见）相对。易混词 holding / dictum。"),
]

MC = [
    {"q": "To prevent federal authorities from confirming that he had harvested undersized fish, Yates ___.",
     "opts": ["sold the fish at the dock before the inspection", "ordered a crew member to toss the suspect catch into the sea", "altered the catch measurement verification form", "refused to let Officer Jones board the vessel"], "key": "B",
     "ev": [(2, "Yates ordered a crew member to toss the suspect catch into the sea")],
     "ex": "依据正文 [¶2]。C 是干扰项：测量表是另一名渔检员填写的（[¶10]），耶茨没有改动它——如果改了，那就是典型的“伪造记录”，正落在第 1519 条的核心范围内。"},
    {"q": "Which of Yates’s two convictions did he NOT contest before the Supreme Court?",
     "opts": ["The conviction under §1519", "The conviction under §2232(a)", "Both convictions", "Neither conviction"], "key": "B",
     "ev": [(6, "Yates does not contest his conviction for violating §2232(a)")],
     "ex": "正文 [¶6]：耶茨对第 2232 条 (a) 款（毁灭财产以阻止扣押）的定罪没有异议，只争第 1519 条。所以本案只回答“鱼是不是第 1519 条的有形物品”。"},
    {"q": "According to the plurality, a “tangible object” within §1519 is one ___.",
     "opts": ["that possesses physical form", "that might have evidentiary value in any federal investigation", "used to record or preserve information", "similar to a crocodile or an oil derrick"], "key": "C",
     "ev": [(7, "must be one used to record or preserve information")],
     "ex": "判决要旨（[¶7]、[¶46]）。A 是词典定义，双方都承认鱼符合它；B 是反对意见的思路（三者的共同特征是“证据”，[¶62]）；D 是 Alito 举的反例（[¶48]）。"},
    {"q": "Justice Alito wrote separately because he ___.",
     "opts": ["agreed with the result but thought the case should be resolved on narrow grounds", "disagreed with the result and would affirm the conviction", "agreed with every part of the plurality’s reasoning", "believed the rule of lenity alone decided the case"], "key": "A",
     "ev": [(47, "This case can and should be resolved on narrow grounds")],
     "ex": "判例精读 [¶47]：Alito 只同意判决结果（concurring in the judgment），理由只用名词、动词、标题三个文本特征；他没有用宽大原则（D 错，见阅读二 [¶75]）。"},
    {"q": "In Justice Kagan’s view, the rule of lenity applies only when ___.",
     "opts": ["a criminal statute is very broad", "the penalty seems too harsh", "a reasonable doubt persists after all legitimate tools of interpretation have been exhausted", "the statute’s title is narrower than its text"], "key": "C",
     "ev": [(64, "a reasonable doubt persists")],
     "ex": "判例精读 [¶64]，Kagan 引斯卡利亚的话。A 正是她反驳的：宽泛不等于含糊（as though breadth were equivalent to ambiguity）。"},
    {"q": "Why did the plurality find the Model Penal Code provision an unreliable guide to the meaning of §1519?",
     "opts": ["Because the MPC was drafted after §1519", "Because the MPC offense was a misdemeanor limited to pending proceedings, while §1519 is a felony punishable by up to 20 years", "Because the MPC does not mention records or documents", "Because Congress never read the MPC"], "key": "B",
     "ev": [(43, "It describes not a misdemeanor, but a felony punishable by up to 20 years in prison")],
     "ex": "正文 [¶42]–[¶43]：《模范刑法典》（1962）把这一罪定为轻罪，并限于行为人相信正式程序正在进行或即将开始；第 1519 条是最高 20 年的重罪，连尚未开始的调查也包括。A 错：MPC 早得多。"},
]

SA = [
    dict(q="Explain how the plurality used the canon against surplusage to support its reading of “tangible object.”", sa=True,
         points=[
             "Section 1512(c)(1), passed at the same time as part of the Sarbanes-Oxley Act, prohibits corruptly destroying a “record, document, or other object” with intent to impair its availability for use in an official proceeding, and “other object” covers any physical object (¶30–¶32).",
             "If “tangible object” in §1519 already covered all physical objects, Congress would have had no reason to enact §1512(c)(1), because virtually any act violating §1512(c)(1) would also violate §1519, which reaches any matter within federal jurisdiction (¶32).",
             "The Government admitted that the two provisions “significantly overlap” and never explained what independent function §1512(c)(1) would serve (¶33).",
             "The plurality therefore resisted a reading of §1519 that would render superfluous an entire provision passed in proximity as part of the same Act (¶33).",
             "Within §1519 itself, the Government’s unbounded reading would also render the specific words “record” and “document” misleading surplusage (¶39); Justice Kagan replied that the provisions merely overlap and each reaches conduct the other does not (¶82).",
         ],
         ref=("The plurality used the canon against surplusage in two ways. First, it compared §1519 with §1512(c)(1), which Congress passed at the same time as part of the Sarbanes-Oxley Act. "
              "Section 1512(c)(1) prohibits corruptly destroying a “record, document, or other object” with the intent to impair its availability for use in an official proceeding, and everyone agreed that “other object” covers any physical object. "
              "If “tangible object” in §1519 also covered every physical object, Congress would have had no reason to enact §1512(c)(1), because virtually any act that violates §1512(c)(1) would violate §1519 as well, since §1519 reaches any matter within the jurisdiction of a federal department or agency. "
              "The Government conceded that the two provisions “significantly overlap” and could not explain what independent function §1512(c)(1) would serve, so the plurality resisted a reading that would render superfluous an entire provision passed in proximity as part of the same Act. "
              "Second, within §1519 itself, reading “tangible object” to capture objects as dissimilar as documents and fish would make the specific words “record” and “document” misleading surplusage. "
              "Justice Kagan responded that the two provisions only overlap, since each applies to conduct the other does not, and overlap is common in criminal law."),
         ev=[(32, "then Congress had no reason to enact §1512(c)(1)"), (33, "We resist a reading of §1519 that would render superfluous an entire provision passed in proximity as part of the same Act"), (39, "would render those words misleading surplusage")],
         ctx=[30, 31, 32, 33, 39],
         ex=["答题结构：先说“两种用法”（条文之间、条文之内），再分别展开。第一种用法要写出推理链：两条同时通过 → §1512(c)(1) 涵盖一切物品 → 如果 §1519 也涵盖一切物品，§1512(c)(1) 就没有独立作用 → 法院不接受使同一法律中的条文成为多余的解释。",
             "最后一句写反对意见的回应，能显示你看到了争论的两面（第 5 个要点）。反对意见的原文就是本作业 Part D 的段落 [¶82]。术语解说第 3 条、答题表达“引用依据”一组可以参考。"]),
    dict(q="Why did Justice Kagan call §1519 “a bad law” but still dissent?", sa=True,
         points=[
             "She agreed with the plurality that §1519 is too broad and undifferentiated, with too-high maximum penalties that give prosecutors too much leverage and sentencers too much discretion (¶68).",
             "She saw §1519 as an emblem of a deeper pathology in the federal criminal code: overcriminalization and excessive punishment, which she thought was the real reason behind the plurality’s result (¶66, ¶68).",
             "She thought the plurality somewhat exaggerated the problem: §1519 requires knowing conduct and intent to obstruct, and it has no minimum sentence—Yates received only 30 days (¶67).",
             "Most district judges will recognize the differences between serious and minor cases and try to make the punishment fit the crime (¶68).",
             "But whatever the wisdom or folly of §1519, the Court does not get to rewrite the law; how broadly a statute should sweep is for Congress, and judges may voice disagreement in lectures, articles or dicta (¶69).",
         ],
         ref=("Justice Kagan agreed with the plurality that §1519 is a bad law. In her view it is too broad and undifferentiated, and its high maximum penalty gives prosecutors too much leverage and sentencers too much discretion. "
              "She even described it as an emblem of a deeper pathology in the federal criminal code, namely overcriminalization and excessive punishment, and suggested that this concern, rather than the traditional tools of interpretation, explains the plurality’s result. "
              "At the same time, she thought the plurality exaggerated the problem: §1519 requires that a person act knowingly and with the intent to obstruct, it sets no minimum sentence, and Yates himself was sentenced to only 30 days. Most district judges will try to make the punishment fit the crime. "
              "She nevertheless dissented because, whatever the wisdom or folly of §1519, the Court does not get to rewrite the law. Deciding how broadly a statute should sweep is for Congress. "
              "Judges may criticize Congress’s choice in lectures, articles or dicta, but they may not replace the statute Congress enacted with one of their own design."),
         ev=[(68, "§1519 is a bad law"), (67, "the absence of any prescribed minimum"), (69, "this Court does not get to rewrite the law")],
         ctx=[66, 67, 68, 69],
         ex=["这是一道“看似矛盾”的题，答案的关键是区分两个问题：法律好不好（政策问题）和法院能不能改（权限问题）。Kagan 对第一个问题的回答和相对多数意见相同，对第二个问题的回答不同。",
             "写作时可以用 «Although …, she still …» 或 «She agreed that … . Nevertheless, …» 把两层意思连起来；结尾落在分权：«The choice belongs to Congress, not the courts.» 判例精读 [¶66]–[¶69] 的讲解和写作题的提纲二可以参考。"]),
]

PARAS = [
 {"n": 82,
  "en": "The plurality’s third argument, relying on the {t|surplusage canon|避免冗余准则（术语解说第 3 条）}, {s|at least invokes a known tool of statutory construction—but it too comes to nothing|at least …—but …：至少……，但……（先让一步再否定）}. {s|Says the plurality|倒装：the plurality says，引出对方原话}: If read naturally, §1519 “would {c|render superfluous|使……成为多余}” §1512(c)(1), which Congress passed “as part of the same act.” Ante, at 13. But that is not so: Although the two provisions {c|significantly overlap|大幅重叠}, {s|each applies to conduct the other does not|each … the other：两者各自适用于对方不适用的行为（does not 后省略 apply to）}. The key difference between the two is that §1519 protects the integrity of “matter[s] within the jurisdiction of any [federal] department or agency” {s|whereas|而（表对比）} §1512(c)(1) safeguards “{t|official proceeding[s]|正式程序（§1515(a)(1)(A) 有法定定义）}” as defined in §1515(a)(1)(A). Section 1519’s language often applies more broadly than §1512(c)(1)’s, as the plurality notes. For example, an FBI investigation counts as a matter within a federal department’s jurisdiction, but {c|falls outside|落在……之外} the statutory definition of “official proceeding” as construed by courts. See, e.g., United States v. Gabriel, 125 F. 3d 89, 105, n. 13 (CA2 1997). But {c|conversely|反过来}, §1512(c)(1) sometimes {c|reaches more widely than|适用范围比……更广} §1519. For example, because an “official proceeding” includes any “proceeding before a judge or court of the United States,” §1512(c)(1) prohibits tampering with evidence in {t|federal litigation between private parties|私人当事人之间的联邦诉讼（即联邦法院审理的民事诉讼）}. See §1515(a)(1)(A); United States v. Burge, 711 F. 3d 803, 808–810 (CA7 2013); United States v. Reich, 479 F. 3d 179, 185–187 (CA2 2007) (Sotomayor, J.). By contrast, §1519 wouldn’t ordinarily operate in that context because a federal court isn’t a “department or agency.” See Hubbard v. United States, 514 U. S. 695, 715 (1995). So the surplusage canon {c|doesn’t come into play|用不上、不起作用}. {s|Overlap—even significant overlap—abounds in the criminal law|破折号插入递进：重叠——甚至是大幅重叠——在刑法中比比皆是}. See Loughrin v. United States, 573 U. S. ___, ___ – ___, n. 4 (2014) (slip op., at 6–7, n. 4). {s|This Court has never thought that of such ordinary stuff surplusage is made|倒装：surplusage is made of such ordinary stuff（冗余是由这种寻常材料构成的）}. See ibid.; Connecticut Nat. Bank v. Germain, 503 U. S. 249, 253 (1992).",
  "zh": "相对多数意见的第三个论点依据的是避免冗余准则，这至少援引了一种公认的制定法解释工具——但它同样站不住脚。相对多数意见说：如果按自然的含义理解，第 1519 条“会使”国会“作为同一部法律的一部分”通过的第 1512 条 (c) 款 (1) 项“成为多余”。见前文第 13 页。但事实并非如此：这两条规定虽然大幅重叠，却各自适用于对方不适用的行为。两者的关键区别在于，第 1519 条保护的是“任何［联邦］部门或机构管辖范围内的事项”的完整性，而第 1512 条 (c) 款 (1) 项保护的是第 1515 条 (a) 款 (1) 项 (A) 目所定义的“正式程序”。正如相对多数意见所指出的，第 1519 条的措辞往往比第 1512 条 (c) 款 (1) 项适用得更广。例如，联邦调查局的调查属于联邦部门管辖范围内的事项，但按照法院的解释，它不在“正式程序”的法定定义之内。参见，例如，美国诉加布里埃尔案，《联邦判例汇编》第三辑第 125 卷第 89 页，第 105 页注 13（第二巡回上诉法院 1997 年）。但反过来，第 1512 条 (c) 款 (1) 项有时比第 1519 条适用得更广。例如，由于“正式程序”包括任何“在美国法官或法院面前进行的程序”，第 1512 条 (c) 款 (1) 项禁止在私人当事人之间的联邦诉讼中篡改证据。见第 1515 条 (a) 款 (1) 项 (A) 目；美国诉伯奇案，第 711 卷第 803 页，第 808–810 页（第七巡回上诉法院 2013 年）；美国诉赖克案，第 479 卷第 179 页，第 185–187 页（第二巡回上诉法院 2007 年）（索托马约尔法官）。相比之下，第 1519 条在这种情形下通常不起作用，因为联邦法院不是“部门或机构”。见哈伯德诉美国案，《美国判例汇编》第 514 卷第 695 页，第 715 页（1995 年）。所以，避免冗余准则用不上。重叠——甚至是大幅重叠——在刑法中比比皆是。见劳克林诉美国案，第 573 卷，注 4（2014 年）（单行本第 6–7 页注 4）。本院从来不认为冗余是由这种寻常的东西构成的。见同上；康涅狄格国民银行诉杰曼案，第 503 卷第 249 页，第 253 页（1992 年）。",
  "notes": [
    ("结构", [
      ("论点", "The plurality’s third argument … at least invokes a known tool …—but it too comes to nothing."),
      ("对方原话", "Says the plurality: If read naturally, §1519 “would render superfluous” §1512(c)(1) …"),
      ("反驳", "But that is not so: Although the two provisions significantly overlap, each applies to conduct the other does not."),
      ("例①", "§1519 更广：FBI 调查属于联邦部门管辖的事项，但不是“正式程序”"),
      ("例②", "§1512(c)(1) 更广：私人之间的联邦诉讼是“正式程序”，但法院不是“部门或机构”"),
      ("结论", "So the surplusage canon doesn’t come into play. Overlap … abounds in the criminal law."),
    ]),
    ("联系", "本段就是正文 [¶33] 讲解里概述的那段反驳，也是本作业简答第 1 题第 5 个要点的依据。原文脚注 3（讲义不录编号）回应相对多数意见对 Hubbard 案的质疑：第 1519 条“与……事项有关”这一短语仍然要求所涉事项在联邦部门或机构的管辖范围内，法院不在其列，所以联邦政府从未依第 1519 条追诉私人诉讼中的篡改证据，而是用第 1512 条 (c) 款 (1) 项。脚注 4：第 1512 条 (c) 款 (1) 项在保险监管程序中也比第 1519 条宽，因为保险监管主要由州而不是联邦机构负责。"),
    ("句式", "本段有两处倒装要读顺：«Says the plurality: …» = The plurality says: …（引语前的倒装，口语和新闻中常见）；«This Court has never thought that of such ordinary stuff surplusage is made.» = … that surplusage is made of such ordinary stuff，介词短语 of such ordinary stuff 提前，读起来像格言，翻译时还原语序：“本院从来不认为冗余是由这种寻常的东西构成的”。"),
    ("句式", "«each applies to conduct the other does not» 中 does not 后面省略了 apply to，conduct 后省略了关系代词 that。翻译：“各自适用于对方不适用的行为”。这一句是全段的论点，译准了，后面两个例子就是在证明它。"),
    ("术语", "«official proceeding»（正式程序）是第 1515 条 (a) 款 (1) 项定义的法定概念，包括联邦法院的程序、国会的程序、联邦机构的程序等，但法院解释认为 FBI 的调查不算。«matter within the jurisdiction of any department or agency»（联邦部门或机构管辖范围内的事项）则是第 1519 条的用语。翻译时两者都要用固定的译法，前后一致。"),
    ("词汇", "«comes to nothing»（落空、毫无结果）、«abound in»（在……中大量存在）、«come into play»（开始起作用）、«conversely»（反过来说）、«by contrast»（相比之下）。这几个词是写英文比较、反驳时的常用连接语。"),
    ("联系", "本段的论证思路——两个条文“各有对方管不到的情形”，所以只是重叠、不是多余——和我国刑法理论处理法条竞合时的分析相同：先比较两个条文的构成要件，找出各自独有的部分，再决定适用哪一条。"),
  ]},
 {"n": 83, "dir": "c2e",
  "en": "耶茨{t|命令|ordered（order sb to do）}一名{t|船员|crew member}把{t|可疑的渔获|the suspect catch}{t|扔进海里|toss … into the sea}，以防{t|联邦当局|federal authorities}{t|证实|confirm}他{t|捕捞|harvest}了{t|尺寸不足的鱼|undersized fish}。",
  "zh": "Yates ordered a crew member to toss the suspect catch into the sea to prevent federal authorities from confirming that he had harvested undersized fish.",
  "notes": [
    ("联系", "本句改写自正文 [¶2]：«To prevent federal authorities from confirming that he had harvested undersized fish, Yates ordered a crew member to toss the suspect catch into the sea.» 原文把目的状语放在句首，参考英译放在句末，两种都可以。"),
    ("句式", "“以防……”译 «to prevent sb from doing sth» 或 «so that … could not …»；“证实他捕捞了……”是宾语从句，捕捞发生在证实之前，用过去完成时 had harvested。"),
    ("词汇", "«harvest» 用于渔业时指“捕捞”，比 catch 正式；«the suspect catch»（可疑的渔获）中 suspect 是形容词“可疑的”，catch 是名词“渔获”。“尺寸不足的”undersized，见正文 [¶8]–[¶10]。"),
  ]},
 {"n": 84, "dir": "c2e",
  "en": "{t|相对多数意见|the plurality}认为，第1519条中的“{t|有形物品|tangible object}”是指{t|用于记录或保存信息|used to record or preserve information}的物品。",
  "zh": "The plurality held that a “tangible object” within §1519 is one used to record or preserve information.",
  "notes": [
    ("联系", "本句就是判决要旨（正文 [¶7]、[¶46]），英文原话：«A tangible object captured by §1519, we hold, must be one used to record or preserve information.» 背下来，期末问答题几乎一定用得上。"),
    ("句式", "“A 是指……的物品”：英文用代词 one 代替 object，避免重复：«is one used to …»（过去分词短语作后置定语）。“认为”在判决语境中用 held（裁判、判定），比 believed、thought 准确。"),
    ("术语", "“相对多数意见”可以写 «the plurality»（单用即可）或 «the plurality opinion»；不能写 the majority，因为它没有过半数。"),
  ]},
 {"n": 85, "dir": "c2e",
  "en": "{t|反对意见|the dissent}认为，{s|无论这部法律是否明智|whatever the wisdom or folly of the statute（让步）}，法院都{t|无权改写|has no power to rewrite / does not get to rewrite}国会制定的法律。",
  "zh": "The dissent argued that, whatever the wisdom or folly of the statute, the Court has no power to rewrite the law that Congress enacted.",
  "notes": [
    ("联系", "本句改写自判例精读 [¶69]：«But whatever the wisdom or folly of §1519, this Court does not get to rewrite the law.» 参考英译借用了 whatever the wisdom or folly of 这一让步说法。"),
    ("句式", "“无论……是否……”可以译 «whatever the wisdom or folly of …»（正式、简洁）、«whether or not the statute is wise» 或 «regardless of whether …»。让步状语插在 that 和主语之间，前后用逗号隔开。"),
    ("搭配", "“无权做某事”：«have no power / authority to do»、«not be entitled to do»、口语化的 «not get to do»（Kagan 原话）。“国会制定的法律”：«the law (that) Congress enacted»，也可以说 «the statute Congress passed»。"),
  ]},
 {"n": 86, "dir": "c2e",
  "en": "根据{t|罪刑法定原则|the principle of legality（nullum crimen sine lege）}，法律没有{t|明文规定|explicitly provide}为犯罪行为的，不得{t|定罪处刑|conviction and punishment}。",
  "zh": "Under the principle of legality, an act that is not explicitly provided by law to be a crime shall not be subjected to conviction and punishment.",
  "notes": [
    ("联系", "本句后半句是《刑法》第三条的内容。全国人大网站发布的《刑法》英译本中，第三条前半句是 «Anyone who commits an act explicitly provided by law to be a crime shall be subjected to conviction and punishment in accordance with the law»，参考英译的后半句按同样的措辞写成。《刑法》英译本有几个版本，措辞不尽相同，考试时意思准确即可。"),
    ("句式", "“……的，不得……”：法律条文的否定式规定用 «shall not»；“法律没有明文规定为犯罪行为的”可以作 an act 的定语从句（an act that is not explicitly provided by law to be a crime），也可以用 where 引导条件：«Where an act is not expressly defined by law as a crime, …»。"),
    ("术语", "罪刑法定原则：«the principle of legality»，拉丁语 «nullum crimen sine lege, nulla poena sine lege»（法无明文规定不为罪，法无明文规定不处罚）。与美国的宽大原则（rule of lenity）的关系，见术语与复习对照表第四组和写作加练题。"),
  ]},
 {"n": 87, "dir": "c2e",
  "en": "在我国，{t|法律解释权|the power to interpret laws}属于{t|全国人民代表大会常务委员会|the Standing Committee of the National People’s Congress}；{t|最高人民法院|the Supreme People’s Court}可以就{t|审判工作中具体应用法律的问题|questions concerning the specific application of laws in adjudication}作出解释。",
  "zh": "In China, the power to interpret laws is vested in the Standing Committee of the National People’s Congress, and the Supreme People’s Court may interpret questions concerning the specific application of laws in adjudication.",
  "notes": [
    ("联系", "依据：《立法法》第四十八条第一款（法律解释权属于全国人民代表大会常务委员会）；《立法法》第一百一十九条和 1981 年《全国人民代表大会常务委员会关于加强法律解释工作的决议》（凡属于法院审判工作中具体应用法律、法令的问题，由最高人民法院进行解释）。对比美国：法律解释由法院在具体案件中作出，国会不同意可以修改法律（术语与复习对照表第五组）。"),
    ("句式", "“……权属于……”：«the power to … is vested in …»（正式的法律英语说法），也可以说 «belongs to»。分号前后是两个独立分句，英文可以用分号，也可以用 and 连接。"),
    ("术语", "机构名称用官方译名：全国人民代表大会常务委员会 «the Standing Committee of the National People’s Congress»（NPCSC），最高人民法院 «the Supreme People’s Court»，最高人民检察院 «the Supreme People’s Procuratorate»。“司法解释”是 «judicial interpretation»。"),
  ]},
]

HW = dict(
    tm_tail="本作业为讲义自编，参考译法见各题讲解。注意期末考的是<b>英译汉</b>，这些术语已收进单元测题库，标为“作业原题”。",
    mc=("Part B · Multiple Choice", "选择题", "6 道，点选项立即判分，解析里附原文依据，点“原文依据”可以在旁边打开那一段。"),
    sa=("Part C · Brief Answer", "简答题",
        "2 道，用英文作答，随写随存。点“交卷”后显示评分要点和参考答案，也可以请 AI 按期末“阅读与问答”的标准批改（15 分）。“原文依据”可以在旁边打开对应段落。这两题也作为“作业原题”收进了题库。"),
    tr=("Part D · English–Chinese Translation", "段落英译汉",
        "Kagan 反对意见中反驳“避免冗余”的一段（¶82），判决书前面各部分都没有选用。可以试译、提交批改，参考译文默认收起。它也作为“作业原题”收进了单元测。"),
    ce=("Part E · Sentence Translation", "句子汉译英",
        "5 个句子：前三句改写自本课判决（讲解注明出自哪一段），后两句讲我国的罪刑法定和法律解释。在“我的英译”里写英文，可以提交给 AI 批改；参考英译默认收起。"),
    foot="本作业的题目、中文句子和参考答案均为讲义自编（原题见 sources/HW100.md）；Part D 原文出自 Yates v. United States, 574 U.S. 528 (2015) 判决书 Kagan 大法官的反对意见（美国联邦政府作品）。",
)
