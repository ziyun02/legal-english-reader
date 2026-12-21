# -*- coding: utf-8 -*-
"""示范课（第 0 课）题库：单元测、模拟测、术语表与闪卡、专项练习共用。全部讲义自编。
TERMS 核心术语（期末第一题术语英译汉的题源）；正文、判例、作业段落里标注过的术语（t、l 类）和翻译与写作的术语表自动收录，
与核心术语重复或不宜出题的列进 SKIP_AUTO。TRANS 段落英译汉（参考译文用讲义各段已有的译文）。QA 阅读问答（5 个评分要点 + 参考答案）。
标签：hw 作业原题（权重 3）、case 判例精读（权重 0.5）、lt 术语与复习；示范课没有课堂笔记，不用 ppt。"""

EXTRA = {}

# (英文, 中文, 其他可接受的中文译法, 出处, 级别 c=核心, 标签, 提示)
TERMS = [
  # —— 作业 Part A 的 12 个术语（作业是汉译英，这里按考试题型改成英译汉）
  ("tangible object", "有形物品", ["有形物", "有形的物品", "有体物"], "¶2 ¶7", "c", "hw", "本案核心用语；相对多数意见限于用于记录或保存信息的物品"),
  ("spoliation of evidence", "毁灭证据", ["销毁证据", "证据毁灭", "毁损证据"], "¶40 ¶46", "c", "hw", "spoliation 只用于证据"),
  ("rule of lenity", "宽大原则", ["从宽解释规则", "宽大解释原则", "有利于被告原则"], "¶44 ¶64", "c", "hw lt", "刑事法律有疑义时作有利于被告人的解释"),
  ("plurality opinion", "相对多数意见", ["相对多数法官意见", "多数派意见（不过半数）"], "判例精读", "c", "hw lt", "支持结果的意见中人数最多、但不过半数"),
  ("dissenting opinion", "反对意见", ["异议意见", "不同意见"], "¶55", "c", "hw lt", "不同意判决结果的意见"),
  ("certiorari", "调卷令", ["调审令", "移送令", "复审令"], "¶17", "c", "hw", "最高法院决定受理上诉：grant certiorari"),
  ("remand", "发回重审", ["发回", "发回下级法院重审"], "¶46", "c", "hw", "reversed and remanded 推翻并发回"),
  ("legislative history", "立法史", ["立法沿革", "立法资料", "立法过程资料"], "¶32", "c", "hw lt", "不要译成“立法历史”"),
  ("catchall provision", "兜底条款", ["兜底规定", "概括条款", "一般条款"], "¶50", "c", "hw", "也作 catchall、residual clause"),
  ("obstruction of justice", "妨碍司法", ["妨害司法", "妨碍司法罪"], "¶62", "c", "hw lt", "《美国法典》第 18 编第 73 章的名称"),
  ("ordinary meaning", "通常含义", ["普通含义", "一般含义", "日常含义"], "¶57", "c", "hw lt", "法律没有定义时按通常含义理解"),
  ("holding", "判决要旨", ["判决理由（要旨）", "裁判要旨", "判决结论"], "¶7 ¶46", "c", "hw", "有先例约束力；与 dictum 相对"),
  # —— 正文
  ("record", "记录", ["纪录"], "¶3", "c", "", "§1519 的第一个名词"),
  ("document", "文件", ["文书"], "¶3", "c", "", "§1519 的第二个名词"),
  ("statute", "制定法", ["成文法", "法律", "法规"], "¶1", "c", "", "立法机关通过的成文法，与判例法相对"),
  ("statutory construction", "制定法解释", ["法律解释", "成文法解释"], "¶44 ¶47", "c", "lt", "= statutory interpretation"),
  ("canon of construction", "解释准则", ["解释规则", "法律解释准则", "解释原则"], "¶33 ¶61", "c", "lt", "如 noscitur a sociis、ejusdem generis"),
  ("noscitur a sociis", "观其伴而知其义", ["词义由上下文决定", "根据上下文解释原则", "同伴词规则"], "¶34 ¶48", "c", "lt", "拉丁语：由其同伴而知之"),
  ("ejusdem generis", "同类规则", ["同类解释规则", "同类原则", "同类解释原则"], "¶38 ¶48", "c", "lt", "兜底词只包括与具体列举同类的东西"),
  ("canon against surplusage", "避免冗余规则", ["反冗余准则", "避免多余解释规则", "反冗余规则"], "¶33", "c", "lt", "使每个词、每个条文都有效力"),
  ("superfluous", "多余的", ["冗余的", "赘余的"], "¶33 ¶50", "c", "", "render superfluous 使……成为多余"),
  ("caption", "条文标题", ["标题", "条标题"], "¶28", "c", "lt", "也作 heading"),
  ("Sarbanes-Oxley Act", "萨班斯—奥克斯利法", ["萨班斯法", "萨班斯-奥克斯利法案", "《2002 年公众公司会计改革和投资者保护法》"], "¶7 ¶18", "c", "", "2002 年，安然事件后的公司治理与会计改革立法"),
  ("conviction", "定罪", ["有罪判决", "判定有罪"], "¶6", "c", "", "与 acquittal（无罪判决）相对"),
  ("judgment of acquittal", "无罪判决", ["宣告无罪的判决", "无罪裁决"], "¶13", "c", "", "move for a judgment of acquittal 申请作出无罪判决"),
  ("indict", "起诉（大陪审团）", ["以起诉书起诉", "提起公诉", "大陪审团起诉"], "¶12", "c", "", "名词 indictment 起诉书"),
  ("supervised release", "监督释放", ["监督释放期", "出狱后监督"], "¶15", "c", "", "刑满释放后一段时间内接受监督"),
  ("precedent", "先例", ["判例", "前例"], "¶15", "c", "", "controlling precedent 有约束力的先例"),
  ("dispositive", "决定性的", ["起决定作用的", "具有决定性的"], "¶24 ¶54", "c", "", "be dispositive of"),
  ("Model Penal Code", "《模范刑法典》", ["模范刑法典", "示范刑法典"], "¶41", "c", "", "美国法学会 1962 年起草的示范法"),
  ("misdemeanor", "轻罪", ["微罪"], "¶42", "c", "", "与 felony（重罪）相对"),
  ("felony", "重罪", ["严重犯罪"], "¶43", "c", "", "一般指可处一年以上监禁的犯罪"),
  ("ambiguity", "歧义", ["含糊", "模糊性", "不明确"], "¶44 ¶61", "c", "", "ambiguous 有歧义的"),
  ("fair warning", "公平警示", ["公平告知", "事先警示", "公正警告"], "¶45", "c", "lt", "刑法应当事先清楚告知什么是犯罪"),
  ("reverse", "推翻（原判）", ["撤销原判", "改判", "推翻"], "¶17 ¶46", "c", "", "reversed and remanded"),
  ("affirm", "维持（原判）", ["维持原判", "确认"], "¶16 ¶56", "c", "", "与 reverse 相对"),
  ("Court of Appeals", "上诉法院", ["联邦上诉法院", "巡回上诉法院"], "¶16", "c", "", "the Eleventh Circuit 第十一巡回上诉法院"),
  ("evidence-tampering", "篡改证据", ["干扰证据", "毁损证据"], "¶58", "c", "", "tamper with evidence"),
  ("federal investigation", "联邦调查", ["联邦政府的调查"], "¶3", "c", "", "§1519 要求意图妨碍联邦调查"),
  # —— 判例精读
  ("concurring in the judgment", "仅同意判决结果", ["协同判决结果", "同意判决结果的意见", "结果协同意见"], "¶47", "c", "case lt", "同意结果、不同意理由"),
  ("concurring opinion", "协同意见", ["同意意见", "附和意见", "并存意见"], "¶56", "c", "case lt", "同意结果，另写理由"),
  ("overcriminalization", "过度犯罪化", ["犯罪化过度", "过度入罪"], "¶66", "c", "case", "把过多行为规定为犯罪、刑罚过重"),
  ("dicta", "附带意见", ["旁论", "判决附带意见", "附随意见"], "¶69", "c", "case", "单数 dictum；没有先例约束力"),
  ("prescribed minimum", "法定最低刑", ["法定最低刑罚", "规定的最低刑"], "¶67", "c", "case", "§1519 只有最高刑，没有最低刑"),
  ("culpable", "应受谴责的", ["有罪过的", "可归责的", "有过错的"], "¶59", "c", "case", "名词 culpability 罪责"),
  ("affirm the judgment below", "维持原判", ["维持下级法院的判决", "维持原审判决"], "¶56", "c", "case", "below 指下级法院"),
  # —— 术语与复习、翻译与写作
  ("principle of legality", "罪刑法定原则", ["罪刑法定", "法无明文规定不为罪原则"], "¶86 · 术语与复习", "c", "lt", "《刑法》第三条"),
  ("judicial interpretation", "司法解释", ["司法上的解释"], "¶87 · 术语与复习", "c", "lt", "我国最高人民法院、最高人民检察院的解释"),
  ("United States Code", "《美国法典》", ["美国法典", "联邦法典"], "导读", "c", "", "缩写 U.S.C."),
  ("fixed-term imprisonment", "有期徒刑", ["定期徒刑"], "¶78", "c", "", "我国主刑之一"),
  ("short-term custody", "拘役", ["短期拘禁"], "¶78", "c", "", "全国人大官方英译；也译 criminal detention"),
  ("judicial officer", "司法工作人员", ["司法人员"], "¶80", "c", "", "《刑法》第九十四条"),
  ("Statutes at Large", "《美国制定法大全》", ["美国制定法大全", "制定法汇编"], "导读", "c", "", "缩写 Stat.，按通过时间编排"),
  ("Senate Report", "参议院报告", ["参议院委员会报告"], "导读 · 完形填空", "c", "", "缩写 S. Rep.，立法史的主要材料"),
  ("official proceeding", "正式程序", ["正式的诉讼程序", "官方程序"], "¶31 ¶82", "c", "", "§1512(c)(1) 保护的对象，§1515 有法定定义"),
  ("party", "当事人", ["诉讼当事人", "一方当事人"], "¶79", "c", "", "any of the parties 任何一方当事人"),
]

# 自动收录时跳过（与核心术语重复的写法、过于宽泛或不宜出题的标注）
SKIP_AUTO = {
  "tangible object", "tangible objects", "“tangible object”", "rule of lenity", "the rule of lenity", "plurality", "the plurality", "dissent",
  "certiorari", "remanded", "legislative history", "catchall", "catchall[s]", "obstruction of justice", "ordinary meaning", "holding",
  "noscitur a sociis", "ejusdem generis", "surplusage canon", "superfluous", "caption", "conviction", "judgment of acquittal",
  "supervised release", "precedent", "dispositive", "misdemeanor", "felony", "ambiguity", "fair warning", "affirm the judgment below",
  "overcriminalization", "dicta", "prescribed minimum", "culpable", "court of appeals", "evidence-tampering", "model penal code",
  "sarbanes-oxley act", "sarbanes-oxley act of 2002", "within §1519’s compass", "(emphasis added.)",
  # 判例引注、页码、案号、固定结束语等不宜作术语题；翻译与写作术语表里与核心术语重复或写法过长的
  "announced the judgment of the court", "join", "title 11", "destruction or removal of property to prevent seizure", "was enacted as part of", "116 stat. 745", "50 cfr §622.37(d)(2)(ii) (effective april 2, 2007)", "16 u. s. c. §§1857(1)(a), (g), 1858(a), (g)", "app. 91–92", "set out supra, at 1–2", "latin phrase [about] construction of a statute", "no. 2:10–cr–66–ftm–29spc (md fla., aug. 8, 2011)", "united states v. hunt, 526 f. 3d 739, 744 (ca11 2008)", "on appeal", "733 f. 3d 1059, 1064 (2013)", "black’s law dictionary 1592 (9th ed. 2009)", "572 u. s. ___ (2014)", "brief for united states 46", "s. rep. no. 107–146", "infra", "webster’s third new international dictionary 1555 (2002)", "robinson v. shell oil co., 519 u. s. 337, 341 (1997)", "dispositive of", "fed. rule crim. proc. 16(a)(1)(e)", "criminal procedure", "hand, j.", "words are chameleons, which reflect the color of their environment", "internal quotation marks omitted", "148 cong. rec. 12518, 13088–13089 (2002)", "marx v. general revenue corp.", "slip op.", "a word is known by the company it keeps", "united states sentencing commission, guidelines manual", "comment., n. 1", "esp.", "ali, mpc §241.7(1), p. 175 (1962)", "model penal code (mpc)", "comment 3", "reversed", "remanded for further proceedings", "it is so ordered.", "i respectfully dissent.", "cadc", "ex rel.", "mad libs", "official proceeding[s]", "united states code (u.s.c.)", "united states statutes at large (stat.)", "title; section; subsection; paragraph（美国法典）", "books (parts), chapters, sections, articles, paragraphs, subparagraphs, items", "senate report (s. rep.)", "title; heading; caption", "short-term custody（官方英译）; criminal detention", "principle of legality (nullum crimen sine lege)", "party (to the proceedings)", "emphasis added", "id.", "ibid.", "ante", "post", "supra", "cf.", "i.e.", "e.g.",
}

# (编号, 段落, 标签, [(段中原句, [他人译文（示范课没有，留空）], 讲解)])
TRANS = [
  # —— 正文（上）
  ("tr01", [2], "", [
    ("To prevent federal authorities from confirming that he had harvested undersized fish, Yates ordered a crew member to toss the suspect catch into the sea.", [],
     "目的状语前置；作业 Part E 第 1 句就是把它译回英文。")]),
  ("tr02", [7], "", [
    ("A tangible object captured by §1519, we hold, must be one used to record or preserve information.", [],
     "判决要旨；we hold 是插入语，译文提前：“我们认为，……”。作业 Part E 第 2 句。")]),
  ("tr03", [11], "", []),
  ("tr04", [13], "", []),
  ("tr05", [14], "", [
    ("The trial judge expressed misgivings about reading “tangible object” as broadly as the Government urged", [],
     "express misgivings about 对……表示疑虑；as broadly as 与……一样宽泛。")]),
  ("tr06", [15], "", []),
  # —— 正文（下）
  ("tr07", [18], "", [
    ("Section 1519 cured a conspicuous omission by imposing liability on a person who destroys records himself.", [],
     "cure an omission 弥补疏漏；impose liability on 对……课以责任。")]),
  ("tr08", [23], "", []),
  ("tr09", [24], "", []),
  ("tr10", [28], "", []),
  ("tr11", [33], "", [
    ("We resist a reading of §1519 that would render superfluous an entire provision passed in proximity as part of the same Act.", [],
     "render + 补语 + 长宾语的倒装；passed in proximity 时间上相近地通过。")]),
  ("tr12", [39], "", []),
  ("tr13", [40], "", []),
  ("tr14", [43], "", []),
  ("tr15", [44], "", []),
  ("tr16", [46], "", []),
  # —— 判例精读
  ("tr17", [47], "case", []),
  ("tr18", [51], "case", [
    ("How does one make a false entry in a fish?", [], "本案最常被引用的一句；修辞问句照译即可。")]),
  ("tr19", [55], "case", [
    ("The term “tangible object” is broad, but clear.", [], "反对意见的核心论点：宽泛不等于含糊。")]),
  ("tr20", [59], "case", []),
  ("tr21", [64], "case", []),
  ("tr22", [68], "case", []),
  ("tr23", [69], "case", [
    ("But whatever the wisdom or folly of §1519, this Court does not get to rewrite the law.", [], "让步状语 whatever the wisdom or folly of；作业 Part E 第 3 句。")]),
  # —— 课后作业
  ("tr24", [82], "hw", []),
]

# (编号, 段落, 标签, 题目, [评分要点 3–6 条], 参考答案)
QA = [
  ("qa01", [2, 8, 9, 10, 11], "", "What did John Yates do, and why was he charged under §1519?",
   ["耶茨是商业渔民，在墨西哥湾联邦水域捕到尺寸不足的红石斑鱼（undersized red grouper in federal waters）",
    "渔检员琼斯在海上量出 72 条鱼低于 20 英寸的最低尺寸，开出罚单，并让耶茨把这些鱼留在木箱里带回港口",
    "耶茨让船员把量过的鱼扔进海里，换上其他的鱼（thrown overboard … replaced the tossed grouper）",
    "回港后再量，鱼比海上记录的略长，琼斯起疑，一名船员承认了换鱼",
    "因此他被控毁灭、隐匿、掩盖鱼以妨碍联邦调查，违反第 1519 条（to impede a federal investigation）"],
   "John Yates, a commercial fisherman, caught undersized red grouper in federal waters in the Gulf of Mexico. "
   "During an offshore inspection, Officer Jones measured the catch, found 72 fish shorter than the 20-inch minimum, issued a citation, and told Yates to keep those fish in wooden crates until the boat returned to port. "
   "Instead, Yates directed a crew member to throw the measured fish overboard and replace them with other fish from the catch. "
   "When the fish were measured again at the dock, they were slightly longer than the lengths recorded at sea, and a crew member admitted the switch. "
   "Yates was therefore charged with destroying, concealing, and covering up undersized fish to impede a federal investigation, in violation of §1519."),
  ("qa02", [7, 46], "", "What did the plurality hold about the meaning of “tangible object” in §1519, and what was the result of the case?",
   ["§1519 禁止为妨碍联邦调查而毁灭、隐匿“任何记录、文件或有形物品”（any record, document, or tangible object）",
    "相对多数意见认为，第 1519 条所说的有形物品是用于记录或保存信息的物品（used to record or preserve information）",
    "鱼不是这种物品，所以扔鱼不构成第 1519 条的犯罪",
    "法院拒绝把第 1519 条解释成一般性的毁灭证据罪，把这一决定留给国会（a coverall spoliation of evidence statute … leaving that important decision to Congress）",
    "判决结果：推翻第十一巡回上诉法院的判决，发回重审（reversed and remanded）"],
   "{+The plurality held that+} a “tangible object” within §1519’s compass is one used to record or preserve information. "
   "{+Although a+} fish is no doubt an object that is tangible, it would cut §1519 loose from its financial-fraud mooring to hold that it encompasses any and all objects, whatever their size or significance, destroyed with obstructive intent. "
   "{+The plurality resisted+} reading §1519 expansively to create a coverall spoliation of evidence statute, leaving that important decision to Congress. "
   "{+As a result, the+} judgment of the U. S. Court of Appeals for the Eleventh Circuit {+was+} reversed, and the case {+was+} remanded for further proceedings."),
  ("qa03", [22, 23, 24], "", "Why did the plurality say that dictionary definitions of “tangible” and “object” do not settle the case?",
   ["政府依据词典定义：有形的物品是具有物理形态的独立物品，所以包括海里的鱼（covers the waterfront）",
    "法律用语是否明确，不只取决于构成它的单词的词典定义（does not turn solely on dictionary definitions）",
    "还要看用语本身、使用它的具体语境和整部法律的更大语境（specific context … broader context of the statute as a whole）",
    "词义不能孤立地确定，必须从使用它的语境中得出（cannot be determined in isolation）",
    "所以词典定义值得考虑，但不具有决定性（bear consideration, but … not dispositive）"],
   "The Government relied on dictionary definitions, under which a “tangible object” is a discrete thing that possesses physical form, a meaning that would include fish from the sea. "
   "The plurality answered that whether a statutory term is unambiguous does not turn solely on the dictionary definitions of its component words. "
   "The plainness or ambiguity of statutory language is determined by the language itself, the specific context in which it is used, and the broader context of the statute as a whole, because the meaning of a word cannot be determined in isolation. "
   "Therefore, although the dictionary definitions bear consideration, they are not dispositive of the meaning of “tangible object” in §1519."),
  ("qa04", [28, 29], "", "How did the plurality use §1519’s caption and its position in the Criminal Code?",
   ["标题是“在联邦调查和破产案件中毁灭、变造或伪造记录”，只提记录，没有暗示禁止毁灭一切物证（caption … records）",
    "标题虽然没有约束力，但提供了线索：国会无意让“有形物品”涵盖一切实物（not commanding … supply cues）",
    "标题和条文用来解决对法律含义的疑问（tools available for the resolution of a doubt）",
    "第 1519 条排在第 73 章几条专门性规定之后，而不是放在一般性的妨碍司法条款中（specialized provisions）",
    "反对意见：标题只是缩写，不能限制正文的明确含义；条号只是按时间顺序排列（¶60、¶76、¶77）"],
   "The plurality noted first that §1519’s caption reads “Destruction, alteration, or falsification of records in Federal investigations and bankruptcy,” which suggests nothing about the spoliation of any and all physical evidence. "
   "Although such headings are not commanding, they supply cues that Congress did not intend “tangible object” to sweep in physical objects of every kind, because titles and headings are tools for resolving doubt about a statute’s meaning. "
   "The plurality also pointed out that Congress placed §1519 at the end of Chapter 73, after several specialized provisions, rather than among the chapter’s broad, general obstruction provisions. "
   "Justice Kagan replied that a title is only an abridgment that cannot limit the plain text, and that §1519’s number simply reflects the chapter’s chronological order."),
  ("qa05", [30, 31, 32, 33, 39], "hw", "Explain how the plurality used the canon against surplusage to support its reading of “tangible object.”",
   ["同时通过的第 1512 条 (c) 款 (1) 项禁止毁灭“记录、文件或其他物品”，“其他物品”包括一切实物（¶30–¶32）",
    "如果第 1519 条的“有形物品”也包括一切实物，国会就没有理由制定第 1512 条 (c) 款 (1) 项，因为违反后者的行为几乎都会违反前者（¶32）",
    "政府承认两条“大幅重叠”，却说不出第 1512 条 (c) 款 (1) 项有什么独立作用（¶33）",
    "法院不接受使同一法律中邻近通过的整个条文成为多余的解释（render superfluous an entire provision，¶33）",
    "在第 1519 条内部，宽泛的读法也会使“记录”“文件”成为多余（¶39）；反对意见：两条只是重叠，各有对方管不到的情形（¶82）"],
   "The plurality used the canon against surplusage in two ways. First, it compared §1519 with §1512(c)(1), which Congress passed at the same time as part of the Sarbanes-Oxley Act. "
   "Section 1512(c)(1) prohibits corruptly destroying a “record, document, or other object,” and “other object” covers any physical object. "
   "If “tangible object” in §1519 also covered every physical object, Congress would have had no reason to enact §1512(c)(1), because virtually any act that violates it would violate §1519 as well. "
   "Since the Government could not explain what independent function §1512(c)(1) would serve, the plurality resisted a reading that would render superfluous an entire provision passed as part of the same Act. "
   "Second, reading “tangible object” to cover objects as dissimilar as documents and fish would make the words “record” and “document” misleading surplusage. "
   "Justice Kagan replied that the two provisions merely overlap, since each applies to conduct the other does not."),
  ("qa06", [34, 35, 36, 37, 38], "", "How did the plurality apply noscitur a sociis and ejusdem generis to §1519?",
   ["观其伴而知其义：词因其伴而知其义，避免赋予一个词与其相伴词语不一致的宽泛含义（a word is known by the company it keeps）",
    "“有形物品”是“记录、文件”之后的最后一项，应参照它们理解，限于用于记录或保存信息的物品",
    "动词列表也指向记录：“伪造”“在……中作虚假记载”只能用于记录类物品（falsifies … makes a false entry in）",
    "同类规则：具体词语之后的概括词只包括与具体词语性质相似的东西（similar in nature to those objects enumerated）",
    "所以“有形物品”不包括鱼这样与记录、文件毫不相似的东西"],
   "Under noscitur a sociis, a word is known by the company it keeps, so courts avoid giving one word a meaning so broad that it is inconsistent with its accompanying words. "
   "In §1519, “tangible object” is the last item in a list that begins with “record” and “document,” and it should therefore be read to refer to objects that, like records and documents, are used to record or preserve information. "
   "The verbs in §1519 point the same way, since “falsifies” and “makes a false entry in” make sense only for objects that store information. "
   "Under the related canon of ejusdem generis, general words following specific words in a statutory list are construed to embrace only objects similar in nature to those specifically enumerated. "
   "Applying both canons, the plurality concluded that “tangible object” does not include a fish."),
  ("qa07", [18, 40], "", "What role did the purpose of the Sarbanes-Oxley Act play in the plurality’s reasoning?",
   ["萨班斯法是在安然大规模会计欺诈和安达信系统性销毁文件曝光之后制定的（Enron … Arthur Andersen）",
    "政府也承认第 1519 条旨在禁止公司为掩盖财务违法而销毁文件（corporate document-shredding）",
    "以前的法律只处罚说服他人销毁文件，第 1519 条弥补了自己销毁记录不受处罚这一明显疏漏（a conspicuous omission）",
    "国会不太可能把一条涵盖一切物品的一般性毁灭证据罪，埋在一条针对财务记录造假的规定里（highly improbable）",
    "所以第 1519 条应当按其目的理解为针对记录类物品"],
   "The Sarbanes-Oxley Act was prompted by the exposure of Enron’s massive accounting fraud and by revelations that its auditor, Arthur Andersen, had systematically destroyed potentially incriminating documents. "
   "The Government itself acknowledged that §1519 was intended to prohibit corporate document-shredding to hide evidence of financial wrongdoing. "
   "Before the Act, federal law punished only persuading another person to destroy documents, and §1519 cured this conspicuous omission by punishing a person who destroys records himself. "
   "In light of this purpose, the plurality found it highly improbable that Congress would have buried a general spoliation statute covering objects of every kind in a provision aimed at fraud in financial record-keeping."),
  ("qa08", [41, 42, 43], "", "Why did the plurality reject the Government’s argument based on the Model Penal Code?",
   ["政府主张：“记录、文件或有形物品”来自 1962 年《模范刑法典》第 241.7 条，该条被理解为涵盖一切物证",
    "法院认为这一推论没有根据（the inference is unwarranted）",
    "《模范刑法典》把该罪定为轻罪，并限于行为人相信正式程序或调查正在进行或即将开始（a misdemeanor … pending or about to be instituted）",
    "第 1519 条是最高 20 年的重罪，连尚未开始的调查也包括，明显没有这些限制",
    "差别如此重大，示范法中的含义不能可靠地说明国会在第 1519 条中赋予的含义"],
   "The Government argued that Congress borrowed the phrase “record, document, or tangible object” from a 1962 Model Penal Code provision that was understood to cover all physical evidence. "
   "The plurality found the inference unwarranted. The MPC provision ranked the offense as a misdemeanor and applied only where the actor believed that an official proceeding or investigation was pending or about to begin. "
   "Section 1519, by contrast, describes a felony punishable by up to 20 years in prison and covers conduct intended to impede any federal investigation, even one not yet on the verge of commencement. "
   "Given these significant differences, the meaning of the MPC language was not a reliable indicator of what Congress meant in §1519."),
  ("qa09", [44, 45, 64], "", "What is the rule of lenity, and how did the plurality and the dissent disagree about it?",
   ["宽大原则：刑事法律适用范围有疑义时，应作有利于被告人的解释（ambiguity … resolved in favor of lenity）",
    "理由：确保刑法对违法行为提供公平警示，并在立法机关、检察官和法院之间取得适当平衡（fair warning）",
    "相对多数意见：如果用传统解释工具后对“有形物品”的含义仍有任何疑问，就适用宽大原则（any doubt）",
    "反对意见：只有用尽一切正当解释工具后仍存在合理怀疑时才适用（a reasonable doubt persists）",
    "反对意见还认为宽泛不等于含糊，第 1519 条非常宽泛但也非常清楚，没有适用余地（broad … also very clear）"],
   "The rule of lenity requires that ambiguity concerning the ambit of a criminal statute be resolved in favor of the defendant. "
   "It ensures that criminal statutes give fair warning of the conduct they make illegal and strikes the appropriate balance between the legislature, the prosecutor, and the court in defining criminal liability. "
   "The plurality said that if traditional tools of statutory construction left any doubt about the meaning of “tangible object,” it would invoke the rule in Yates’s favor. "
   "Justice Kagan replied that the rule applies only when, after all legitimate tools of interpretation have been exhausted, a reasonable doubt persists. "
   "In her view, §1519 is very broad but also very clear, and breadth is not the same as ambiguity, so lenity had no role to play."),
  ("qa10", [47, 48, 51, 53, 54], "case", "On what grounds did Justice Alito concur in the judgment?",
   ["他认为本案应以狭窄的理由解决；问题虽然难以取舍，但耶茨的主张更有道理（narrow grounds … the question is close）",
    "名词：观其伴而知其义、同类规则表明“有形物品”应指与记录、文件相似的东西，鱼不在其列（crocodile）",
    "动词：“在……中作虚假记载”离开文档保管就讲不通（How does one make a false entry in a fish?）",
    "标题：只提记录，印证了名词和动词所显示的意思",
    "三个特征单独都不足以使案件向耶茨倾斜，合在一起就足够了（the three combined do so）"],
   "Justice Alito agreed with the result but wrote separately to resolve the case on narrow grounds. Although the question was close, he thought three features of §1519 gave Yates the better argument. "
   "First, under noscitur a sociis and ejusdem generis, the list of nouns suggests that “tangible object” should mean something similar to records or documents, which a fish is not. "
   "Second, the list of verbs, especially “makes a false entry in,” makes sense only in the context of filekeeping; as he asked, how does one make a false entry in a fish? "
   "Third, the title of §1519 refers to records and so points toward filekeeping rather than fish. "
   "Although none of these features alone would tip the case in Yates’s favor, the three combined do so."),
  ("qa11", [55, 57, 58, 59], "case", "Why did Justice Kagan think that a fish is a “tangible object” under §1519?",
   ["通常含义：有形物品就是具有物理形态的独立物品，连相对多数意见也承认鱼符合（ordinary meaning … covers fish）",
    "周围的词语加强了宽度：any 表示“任何种类的”，一长串动词表明国会想涵盖篡改证据的一切形式",
    "第 1512 条的相同措辞历来被解释为涵盖一切物证（阅读一 ¶70、¶71）",
    "立法目的：惩罚意图阻挠联邦执法而毁灭任何物证的人（any physical evidence）",
    "刑事政策：藏尸与烧日记、扔鱼与粉碎渔获日志同样可责，毁灭证据就是毁灭证据（destroying evidence is destroying evidence）"],
   "Justice Kagan argued that the term “tangible object” is broad, but clear. Its ordinary meaning is a discrete thing that possesses physical form, and even the plurality admitted that a fish fits that definition. "
   "The surrounding words reinforce this breadth: “any” means a tangible object of whatever kind, and the long list of verbs shows that Congress meant to cover the whole world of evidence-tampering. "
   "This reading fits Congress’s evident purpose of punishing anyone who destroys physical evidence with the intent of thwarting federal law enforcement. "
   "Moreover, there is no sensible reason to treat a person who hides a body or dumps undersized fish more leniently than one who burns a diary or shreds a catch log, because destroying evidence is destroying evidence."),
  ("qa12", [60, 61, 62, 63], "case", "How did Justice Kagan respond to the plurality’s use of the title, the Latin canons, and the verbs?",
   ["标题：本院从未从标题开始解释法律，标题和条文标题不能限制正文的明确含义（the wise rule）",
    "两条拉丁准则用来消除歧义，而不是制造歧义（to resolve ambiguity, not create it）",
    "即使适用这两条准则，记录、文件和物品的共同特征是“提供信息、可作证据”，在妨碍调查的法律中证据功能最重要（evidentiary function）",
    "动词：没有人能“伪造”凶器或鱼，但可以毁灭、隐匿它们，第 1519 条同样禁止这些行为",
    "法律从不要求每个动词都与每个名词匹配，国会越想写宽，越会出现不匹配（mismatches will arise）"],
   "Justice Kagan rejected each argument in turn. She noted that the Court had never begun interpreting a statute with its title, and that the title of a statute and the heading of a section cannot limit the plain meaning of the text. "
   "She argued that noscitur a sociis and ejusdem generis are used to resolve ambiguity, not to create it, and that in any event the common trait of records, documents, and tangible objects is that they provide information and may serve as evidence, a function that comes to the fore in a statute about obstructing investigations. "
   "As for the verbs, although no one can falsify a fish, one can destroy or conceal it, and §1519 prohibits those acts too. "
   "The Court has never required every verb in a statute to match every noun; such mismatches arise precisely when Congress drafts broadly."),
  ("qa13", [66, 67, 68, 69], "hw", "Why did Justice Kagan call §1519 “a bad law” but still dissent?",
   ["她同意相对多数意见的担忧：第 1519 条过于宽泛、不加区分，最高刑过高，给检察官过多筹码、给量刑者过多裁量权（¶68）",
    "这是联邦刑法过度犯罪化、刑罚过重这一更深层病症的标志，也是相对多数意见结论的真正原因（¶66、¶68）",
    "但相对多数意见有所夸大：第 1519 条要求明知和妨碍意图，也没有最低刑，耶茨只被判 30 天（¶67）",
    "多数地区法院法官会区分轻重，力求罚当其罪（¶68）",
    "无论这部法律明智与否，法院都无权改写法律；宽窄的取舍由国会决定，法官可以在讲座、文章、附带意见中批评（¶69）"],
   "{+Justice Kagan agreed+}, for the reasons the plurality gives, that §1519 is a bad law—too broad and undifferentiated, with too-high maximum penalties, which give prosecutors too much leverage and sentencers too much discretion. "
   "{+In her view,+} §1519 is unfortunately not an outlier, but an emblem of a deeper pathology in the federal criminal code. "
   "But {+she still dissented because,+} whatever the wisdom or folly of §1519, {+the+} Court does not get to rewrite the law{+;+} resolution of the pros and cons of whether a statute should sweep broadly or narrowly is for Congress. "
   "{+Judges+} are perfectly entitled to say so {+if they disagree with Congress’s choice, but they+} are not entitled to replace the statute Congress enacted with an alternative of {+their+} own design."),
  ("qa14", [32, 18], "lt", "What is legislative history, and why can it be used to support opposite conclusions in Yates?",
   ["立法史指法律制定过程中留下的材料，如委员会报告、议员发言、法案起草沿革（committee reports …）",
    "相对多数意见用立法史说明第 1512 条 (c) 款 (1) 项是在第 1519 条之后起草的（¶32），并强调参议院报告讲的是反销毁文件",
    "反对意见引用同一份参议院报告：第 1519 条要“广泛适用于任何毁灭或伪造物证的行为”（完形填空）",
    "立法史材料多而杂，各方都能找到对自己有利的说法，这是它作为解释依据的局限",
    "文本主义者（如斯卡利亚）认为只有经过立法程序的文本才是法律，对立法史持怀疑态度（for those who care about it）"],
   "Legislative history consists of the materials produced while a law is being made, such as committee reports, floor statements, and the drafting history of a bill. "
   "In Yates, the plurality used it to show that §1512(c)(1) was drafted after §1519 and emphasized the Senate Report’s concern with corporate document-shredding. "
   "The dissent relied on the same Senate Report, which said that §1519 should apply broadly to any acts to destroy or fabricate physical evidence. "
   "Because such materials are extensive and varied, each side can usually find statements that support its reading, which is one reason textualists such as Justice Scalia are skeptical of using legislative history at all."),
  ("qa15", [44, 69], "lt", "Compare the American rule of lenity with the principle of legality in Chinese criminal law.",
   ["宽大原则是解释规则：刑事法律的含义有疑义时作有利于被告人的解释（¶44）",
    "罪刑法定是我国刑法的基本原则：法律没有明文规定为犯罪行为的，不得定罪处刑（《刑法》第三条，作业 ¶86）",
    "两者都保障公平警示、限制司法擅自扩大刑罚范围，体现规定犯罪是立法机关的权力（¶45、¶69）",
    "不同：宽大原则在用尽其他解释工具后才适用；罪刑法定约束立法和司法全过程，并据此废除了类推制度（1997 年）",
    "我国“存疑有利于被告”主要用于事实认定，能否用于法律解释有争论"],
   "The rule of lenity is an American rule of statutory interpretation: when the scope of a criminal statute remains ambiguous, courts resolve the doubt in favor of the defendant. "
   "The principle of legality is a basic principle of Chinese criminal law, under Article 3 of the Criminal Law: an act that is not explicitly provided by law to be a crime may not be punished. "
   "Both protect fair warning and reflect the idea that defining crimes is a task for the legislature, not for courts or prosecutors. "
   "They differ in scope. Lenity is a tie-breaker used only after the other tools of interpretation have been exhausted, whereas the principle of legality governs both legislation and adjudication, and it led China to abolish criminal punishment by analogy in 1997. "
   "In China, the idea of resolving doubt in the defendant’s favor is applied mainly to questions of fact rather than to the interpretation of law."),
]


# 问答题的“答题思路：审题 → 定位 → 取舍 → 组织”（可选，建议每道都写；示范课写了 qa02、qa13 两道作样板）。
# 参考答案“原文版”：尽量照抄原文，{+…+} 标出对原文的改动（显示时标色）。格式见制作手册“题库”一节；片段必须是该段原文的逐字子串，生成时会核对。
GUIDE = {
    "qa02": dict(
        sk="问两件事：① 相对多数意见对 “tangible object” 下了什么结论（holding）；② 案件的结果（judgment）。先写结论，再用一句话交代理由，最后写判决结果。",
        loc=[("hold … “tangible object”", 46, "we hold that a “tangible object” within §1519’s compass is one used to record or preserve information", "结论在 ¶46 最完整；¶7 末句是同一结论的另一种说法。"),
             ("tangible object", 7, "A tangible object captured by §1519, we hold, must be one used to record or preserve information", ""),
             ("result of the case", 46, "is therefore reversed, and the case is remanded for further proceedings", "判决结果的固定说法。")],
        take=[(7, "A fish is no doubt an object that is tangible", "destroyed with obstructive intent"),
              (46, "we resist reading §1519 expansively", "Leaving that important decision to Congress"),
              (46, "we hold that", "for further proceedings")],
        drop=[(7, "Section 1519 was enacted as part of the Sarbanes-Oxley Act of 2002, 116 Stat. 745, legislation designed to protect investors and restore trust in financial markets following the collapse of Enron Corporation.", "立法背景，属于理由的展开，题目没问。"),
              (7, "fish can be seen, caught, and handled, and a catch, as this case illustrates, is vulnerable to destruction", "举例说明鱼是有形的，删掉不影响意思。"),
              (46, "advisable as such a measure might be", "让步插入语，删掉。"),
              (46, "It is so ordered.", "判决书程式语，不进答案。")],
        org=[("we hold that a “tangible object” within §1519’s compass is one used to record or preserve information.", "we hold 换成第三人称 The plurality held，结论原样保留。",
              "{+The plurality held that+} a “tangible object” within §1519’s compass is one used to record or preserve information."),
             ("A fish is no doubt an object that is tangible; … But it would cut §1519 loose from its financial-fraud mooring to hold that it encompasses any and all objects, whatever their size or significance, destroyed with obstructive intent.", "“分号 + But”的让步改成 Although 从句，中间的举例删掉。",
              "{+Although a+} fish is no doubt an object that is tangible, it would cut §1519 loose from its financial-fraud mooring to hold that it encompasses any and all objects, whatever their size or significance, destroyed with obstructive intent."),
             ("we resist reading §1519 expansively to create a coverall spoliation of evidence statute, advisable as such a measure might be. Leaving that important decision to Congress, …", "we 换成 The plurality，改过去时；删掉让步插入语，分词短语移到句末。",
              "{+The plurality resisted+} reading §1519 expansively to create a coverall spoliation of evidence statute, leaving that important decision to Congress."),
             ("The judgment of the U. S. Court of Appeals for the Eleventh Circuit is therefore reversed, and the case is remanded for further proceedings.", "加 As a result 呼应题干的 result；is 改成 was。",
              "{+As a result, the+} judgment of the U. S. Court of Appeals for the Eleventh Circuit {+was+} reversed, and the case {+was+} remanded for further proceedings.")],
        tip="holding 类的题，答案第一句就写结论，用原文的 hold 句最稳妥。"),
    "qa13": dict(
        sk="问“为什么”，而且带转折：① 她为什么说 §1519 是 bad law（批评的内容）；② 为什么仍然反对（法院无权改写法律）。按“同意批评 → 但是 → 反对的理由”两层组织，第二层是重点。",
        loc=[("a bad law", 68, "that §1519 is a bad law—too broad and undifferentiated, with too-high maximum penalties, which give prosecutors too much leverage and sentencers too much discretion", "批评的具体内容紧跟在 bad law 后面。"),
             ("still dissent", 69, "this Court does not get to rewrite the law", "But 开头的这一段就是她反对的理由。"),
             ("dissent", 69, "I respectfully dissent.", "")],
        take=[(68, "for the reasons the plurality gives", "sentencers too much discretion"),
              (68, "§1519 is unfortunately not an outlier", "a deeper pathology in the federal criminal code"),
              (69, "whatever the wisdom or folly of §1519", "with an alternative of our own design")],
        drop=[(66, "If none of the traditional tools of statutory interpretation can produce today’s result, then what accounts for it?", "¶66–¶67 分析相对多数意见的真实动机、指出它夸大其词，题目没问。"),
              (67, "Now as to this statute, I think the plurality somewhat—though only somewhat—exaggerates the matter.", "同上，反驳细节不进答案。"),
              (68, "Most district judges, as Congress knows, will recognize differences between such cases and prosecutions like this one", "法官会区别对待，是旁支论点。"),
              (69, "Rodgers, 466 U. S., at 484.", "判例引注不写进答案。"),
              (69, "in lectures, in law review articles, and even in dicta", "列举可以省略，保留“可以批评”的意思即可。")],
        org=[("Still and all, I tend to think, for the reasons the plurality gives, that §1519 is a bad law—too broad and undifferentiated, with too-high maximum penalties, which give prosecutors too much leverage and sentencers too much discretion.", "I tend to think 改成 Justice Kagan agreed，破折号后的解释照抄。",
              "{+Justice Kagan agreed+}, for the reasons the plurality gives, that §1519 is a bad law—too broad and undifferentiated, with too-high maximum penalties, which give prosecutors too much leverage and sentencers too much discretion."),
             ("And I’d go further: In those ways, §1519 is unfortunately not an outlier, but an emblem of a deeper pathology in the federal criminal code.", "删掉第一人称的 And I’d go further，加 In her view 说明是她的看法。",
              "{+In her view,+} §1519 is unfortunately not an outlier, but an emblem of a deeper pathology in the federal criminal code."),
             ("But whatever the wisdom or folly of §1519, this Court does not get to rewrite the law. “Resolution of the pros and cons of whether a statute should sweep broadly or narrowly is for Congress.”", "保留 But 点出转折，补上 she still dissented because 回应题干；引语去掉引号，用分号接上。",
              "But {+she still dissented because,+} whatever the wisdom or folly of §1519, {+the+} Court does not get to rewrite the law{+;+} resolution of the pros and cons of whether a statute should sweep broadly or narrowly is for Congress."),
             ("If judges disagree with Congress’s choice, we are perfectly entitled to say so—in lectures, in law review articles, and even in dicta. But we are not entitled to replace the statute Congress enacted with an alternative of our own design.", "we 改成 judges / they，两句合成一句，列举删掉。",
              "{+Judges+} are perfectly entitled to say so {+if they disagree with Congress’s choice, but they+} are not entitled to replace the statute Congress enacted with an alternative of {+their+} own design.")],
        tip="“为什么……但仍然……”的题，两层都要答到，评分要点通常各占一半。"),
}
