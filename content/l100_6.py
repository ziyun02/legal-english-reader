# -*- coding: utf-8 -*-
"""示范课（第 0 课）· 术语与复习：一 术语解说（8 条，全部讲义自编，没有课本原文；用 ("w", …) 自编解说块和 ("q", 段号, 原句) 判决原文例证块）、
二 术语表与闪卡（题库做好后自动出现）、三 美国制定法解释方法与我国法律解释方法对照（5 组 18 张）、四 易混词与小测（11 组 25 题）、
五 问答答题表达（5 组）、六 勘误汇总（自动收集）。不新增 ¶。
例证原句出自 Yates v. United States, 574 U.S. 528 (2015) 判决书（美国联邦政府作品）；我国法条按现行有效版本编号，供学习参考。"""

PARAS = []

def _t(title, rows):  # 整理小表：(英文, 中文说明)
    return ("table", title, rows)

LT_TERMS = [
    dict(no=1, en="noscitur a sociis / ejusdem generis", zh="观其伴而知其义；同类规则", blocks=[
        ("w", ["«noscitur a sociis»（拉丁语，“由其同伴而知之”）：一串并列的词，要互相参照着理解，每个词的含义受同列其他词的限制。«ejusdem generis»（“同一种类的”）：具体词语后面跟着概括性词语（兜底词）时，兜底词只包括与前面具体词语同类的东西。",
               "两条准则的关系：前者管“并列的词互相限制”，后者管“兜底词受前面列举的限制”，后者可以看成前者的一种特殊情形。适用的难点在于“同类”的标准：记录、文件和物品的共同特征，可以是“保存信息”（相对多数意见），也可以是“可以作为证据”（反对意见）。"]),
        ("q", 34, "a word is known by the company it keeps"),
        ("q", 61, "this Court uses noscitur a sociis and ejusdem generis to resolve ambiguity, not create it"),
    ], ppt=[_t("整理：本案三份意见怎样用这两条准则", [
        ("Ginsburg（相对多数）", "“有形物品”与“记录、文件”并列，限于用于记录或保存信息的物品 [¶34]–[¶39]"),
        ("Alito（协同）", "应当指“与记录、文件相似的东西”，如电子文件 [¶48]–[¶50]"),
        ("Kagan（反对）", "两条准则用来消除歧义，不是制造歧义；三者的共同特征是“证据” [¶61]–[¶62]"),
    ])], notes=[
        ("拉丁", "读音：noscitur a sociis /ˈnɒskɪtə(r) ɑː ˈsəʊʃiɪs/，ejusdem generis /iːˈdʒuːsdem ˈdʒenərɪs/。考试写英文答案时直接用拉丁语原文，斜体或加引号；中文译名“观其伴而知其义”“同类规则”（也译“同类解释规则”“同类原则”）。"),
        ("术语", "相关说法：«catchall / residual clause»（兜底条款）、«general words / specific words»（概括词 / 具体词）、«statutory enumeration»（法律列举）。Ginsburg 在 [¶38] 给出的定义可以直接背：«Where general words follow specific words in a statutory enumeration, the general words are [usually] construed to embrace only objects similar in nature to those objects enumerated by the preceding specific words.»"),
        ("法理", "两条准则的基础是“立法者是理性的”这一假定：立法者把几个词放在一起，是因为它们有共同之处；如果兜底词什么都包括，前面的列举就失去意义（[¶38] 引用的判例说：同类规则是为了避免概括词使具体词语变得毫无意义）。反对的一方则说：兜底词的价值恰恰在于涵盖想不到的东西（阅读二 [¶73]）。"),
        ("联系", "我国刑法解释中常用“同类解释”：《刑法》第一百一十四条“以其他危险方法危害公共安全”中的“其他危险方法”，通说认为应当与放火、决水、爆炸、投放危险物质的危险性相当；第二百二十五条第（四）项“其他严重扰乱市场秩序的非法经营行为”，最高人民法院 2011 年通知（法发〔2011〕155 号）要求不能随意扩大适用，有关司法解释未作明确规定的，应当逐级请示最高人民法院。"),
        ("搭配", "«apply / invoke / rely on a canon»（适用 / 援引 / 依据某一准则）；«a word is known by the company it keeps»（词因其伴而知其义）；«read A in light of B»（参照 B 理解 A，[¶48]）。"),
    ]),
    dict(no=2, en="rule of lenity", zh="宽大原则（从宽解释规则）", blocks=[
        ("w", ["刑事法律的含义在用尽其他解释工具之后仍然模糊不清时，应当作有利于被告人的解释。理由有二：一是“公平警示”，刑法必须事先让人知道什么行为是犯罪；二是分权，规定犯罪和刑罚是立法机关的事，不应由法院或检察官通过扩张解释来扩大。",
               "本案的争点是适用门槛：相对多数意见说“如果仍有任何疑问”就适用 [¶44]；反对意见说只有“用尽一切正当解释工具之后仍存在合理怀疑”才适用，宽泛不等于含糊 [¶64]；协同意见没有用到它 [¶75]。"]),
        ("q", 44, "ambiguity concerning the ambit of criminal statutes should be resolved in favor of lenity"),
        ("q", 64, "as though breadth were equivalent to ambiguity"),
    ], ppt=[_t("整理：与宽大原则相关的概念", [
        ("rule of lenity", "宽大原则：法律含义有疑义时作有利于被告人的解释"),
        ("fair warning / fair notice", "公平警示：刑法应当事先清楚地告知什么是犯罪 [¶45]"),
        ("void for vagueness", "因含糊而无效：过于含糊的刑法违反正当程序（宪法层面的要求）"),
        ("in dubio pro reo", "拉丁语“存疑时有利于被告”，大陆法上多用于事实认定"),
        ("strict construction of penal statutes", "刑事法律严格解释，宽大原则的传统说法"),
    ])], notes=[
        ("术语", "«lenity» /ˈlenəti/ 是“宽大、仁慈”，与 lenient（宽大的）同根。«the rule of lenity» 也说 «the principle of lenity»。«ambit»（范围）是正式用语，[¶44] 的 «the ambit of criminal statutes» 即“刑事法律的适用范围”。"),
        ("法理", "宽大原则是“最后的手段”（tie-breaker）：先用文本、语境、结构、立法史，仍然打平时才用。所以反对意见讽刺多数意见 «when all else fails, the plurality invokes the rule of lenity»（[¶64]）。考试回答“宽大原则什么时候适用”时，要写出这个顺序。"),
        ("联系", "我国没有“宽大原则”这一解释规则，最接近的是《刑法》第三条罪刑法定原则：“法律明文规定为犯罪行为的，依照法律定罪处刑；法律没有明文规定为犯罪行为的，不得定罪处刑。”“存疑有利于被告”在我国主要用于事实认定（证据不足的，应当作出无罪判决，《刑事诉讼法》第二百条第（三）项），能否用于法律解释，学界有争论。"),
        ("句式", "«If our recourse to traditional tools of statutory construction leaves any doubt …, we would invoke the rule that …»（[¶44]）：先说条件，再说适用宽大原则。写作时可以模仿：«Even if doubt remained, the rule of lenity would require …»。"),
        ("搭配", "«invoke / apply the rule of lenity»（援引 / 适用宽大原则）；«resolve ambiguity in favor of the defendant»（作有利于被告人的解释）；«the rule of lenity has no application here»（本案没有适用宽大原则的余地）。"),
    ]),
    dict(no=3, en="canon against surplusage", zh="避免冗余规则（反冗余准则）", blocks=[
        ("w", ["解释法律时，应当尽量使每一个词、每一个条文都有独立的作用，避免把某一部分解释成多余的（superfluous / surplusage）。本案中这条规则用了两次：一是条文之间，第 1519 条如果涵盖一切物品，同时通过的第 1512 条 (c) 款 (1) 项就成了多余 [¶33]；二是条文之内，“有形物品”如果包括一切实物，前面的“记录、文件”就成了多余 [¶39]、[¶50]。",
               "反对意见的回应：两条各有对方管不到的情形，只是重叠，不是多余；刑法中条文重叠很常见（英译汉 [¶77] 之后一段，讲义在 [¶33] 讲解中概述）。"]),
        ("q", 33, "We resist a reading of §1519 that would render superfluous an entire provision passed in proximity as part of the same Act"),
        ("q", 39, "would render those words misleading surplusage"),
    ], ppt=[_t("整理：一组同义说法", [
        ("superfluous", "多余的：render X superfluous 使 X 成为多余"),
        ("surplusage", "冗余（名词）：the canon against surplusage 反冗余准则"),
        ("redundant / redundancy", "重复的 / 重复（一般用语）"),
        ("overlap", "重叠：两条规定的适用范围部分重合，并不使任何一条多余"),
        ("give effect to every word", "使每个词都有效力：反冗余准则的正面说法"),
    ])], notes=[
        ("术语", "«surplusage» /ˈsɜːpləsɪdʒ/ 是法律英语特有的词，指法律文本中多余的部分。«render … superfluous»（使……成为多余）是这条准则的固定说法，判决书里经常出现。"),
        ("法理", "反冗余准则和同类规则一样以“理性立法者”为前提：立法者不会写无用的词。但这条推定在实践中常被推翻，因为立法者为了“保险起见”常常重复规定（belt-and-suspenders，既系皮带又背吊带）。Kagan 在 [¶33] 讲解中概述的那段就是这个意思。"),
        ("联系", "我国刑法理论中，两个条文的构成要件部分重合，称为“法条竞合”，一般按特别法优于普通法处理，并不认为其中一条是多余的。这和 Kagan 说的“重叠不等于多余”是同一个道理。"),
        ("句式", "«We resist a reading of §1519 that would render superfluous an entire provision …»（[¶33]）：render 的宾语 an entire provision … 很长，被放到 superfluous 之后，形成 «render + 补语 + 长宾语» 的倒装。阅读时先找到 superfluous 修饰的是谁。"),
        ("搭配", "«the canon against surplusage is strongest when …»（当……时，反冗余准则最有力，[¶33]）；«avoid surplusage»；«the surplusage canon doesn’t come into play»（反冗余准则用不上）。"),
    ]),
    dict(no=4, en="ordinary meaning / plain meaning", zh="通常含义；明确含义（字面含义规则）", blocks=[
        ("w", ["法律没有给某个词下定义时，一般按它的通常含义（ordinary meaning）理解；如果文字的含义明确（plain），法院就按字面适用，不必再找其他依据，这叫 «plain meaning rule»（明确含义规则）。",
               "本案双方都承认“有形物品”的通常含义包括鱼 [¶22]、[¶57]，分歧在于：判断文字是否“明确”时，要不要结合语境。相对多数意见说要（[¶23]：词义不能孤立地确定）；反对意见说语境恰恰印证了字面含义（[¶55]）。"]),
        ("q", 57, "When Congress has not supplied a definition, we generally give a statutory term its ordinary meaning"),
        ("q", 23, "the meaning of a word cannot be determined in isolation, but must be drawn from the context in which it is used"),
    ], ppt=[_t("整理：几种说法的区别", [
        ("ordinary meaning", "通常含义：普通人理解的意思"),
        ("plain meaning", "明确含义：文字清楚、没有歧义时的意思"),
        ("literal meaning", "字面含义：只看字面，可能脱离语境"),
        ("dictionary definition", "词典定义：值得考虑，但不具有决定性 [¶24]"),
        ("statutory definition", "法定定义：法律自己给出的定义，优先适用（如 §1515(a)(1) 对 official proceeding 的定义）"),
    ])], notes=[
        ("术语", "«textualism»（文本主义）：主张以法律文本的通常含义为准，代表人物是斯卡利亚大法官（他加入了本案的反对意见）。与之相对的是 «purposivism»（目的主义），重视立法目的。本案说明两派并不截然对立：相对多数意见也在讲文本，只是讲“语境中的文本”。"),
        ("法理", "通常含义按什么时候的语言来理解？美国法一般按法律制定时的含义（original public meaning）。第 1519 条 2002 年通过，“有形物品”的通常含义古今没有变化，所以本案不涉及这个问题。"),
        ("联系", "我国法律解释首先是文义解释。《民法典》第一百四十二条规定，有相对人的意思表示的解释，应当按照所使用的词句，结合相关条款、行为的性质和目的、习惯以及诚信原则，确定意思表示的含义——“词句”在先，“相关条款”“目的”随后，和本案“先文字、再语境”的顺序相同。"),
        ("句式", "«Whether a statutory term is unambiguous … does not turn solely on dictionary definitions of its component words.»（[¶23]）：whether 从句作主语，«turn on»（取决于）。答题时可以改写为：«Whether the words are clear depends not only on the dictionary but also on the context.»"),
        ("搭配", "«give a term its ordinary meaning»（按通常含义理解某词）；«the plain text / language of the statute»（法律的明确文字）；«bear consideration»（值得考虑，[¶24]）；«be dispositive of»（对……起决定作用）。"),
    ]),
    dict(no=5, en="title, caption, heading; position in the code", zh="法律名称与条文标题；条文位置", blocks=[
        ("w", ["美国法律的条文通常有标题（section heading / caption），法典的编、章也有标题。规则是：标题可以用来解决对条文含义的疑问，但不能限制正文的明确含义 [¶28]、[¶60]。因为标题几乎必然是“缩写”，不可能提到正文的每一项（英译汉 [¶76]）。",
               "条文在法典中的位置（放在哪一章、哪几条之后）也可以作为体系解释的线索 [¶29]。反对意见认为，第 73 章按时间顺序编号，第 1519 条排在第 19 位只是“排队”的结果，不承载含义（英译汉 [¶77]）。"]),
        ("q", 28, "That heading conveys no suggestion that the section prohibits spoliation of any and all physical evidence, however remote from records"),
        ("q", 60, "the wise rule that the title of a statute and the heading of a section cannot limit the plain meaning of the text"),
    ], ppt=[_t("整理：与标题有关的词", [
        ("title (of a statute)", "法律名称；也指法典的“编”（Title 18）"),
        ("section heading / caption", "条文标题"),
        ("chapter heading", "章标题：Chapter 73 Obstruction of Justice"),
        ("whole act rule", "整体解释规则：结合整部法律理解某一条"),
        ("under-inclusive", "涵盖不足：标题列举得比正文少 [¶76]"),
    ])], notes=[
        ("术语", "«caption» 在法律英语中有几个意思：条文标题（本案）；诉讼文书首部的当事人与案号部分（case caption）；图片说明。«heading» 是一般用语。«title» 有歧义：可以是一部法律的名称，也可以是法典的“编”，看语境区分。"),
        ("法理", "相对多数意见把标题列为第一条线索，协同意见把它放在最后作为印证，反对意见认为标题根本不该用。比较三份意见对标题的不同定位，是问答题的好题目（参看判例精读页首的对照表）。"),
        ("联系", "我国法律条文没有条标题，汇编里的“【妨害作证罪】”是编者加的，罪名以最高人民法院、最高人民检察院关于罪名的司法解释为准。但章节标题在体系解释中常被用来确定法益：第三百零七条放在分则第六章第二节“妨害司法罪”，说明它保护的是司法活动的正常进行。"),
        ("搭配", "«tools available for the resolution of a doubt»（可用于解决疑问的工具，[¶28]）；«supply cues»（提供线索）；«cannot undo or limit the plain meaning of the text»（不能推翻或限制正文的明确含义）。"),
    ]),
    dict(no=6, en="legislative history", zh="立法史（立法沿革资料）", blocks=[
        ("w", ["法律在制定过程中留下的材料：委员会报告（committee report，如 S. Rep. No. 107–146）、议员发言、听证记录、法案的修改过程等。它们可以帮助了解立法目的，但不是法律本身，文本主义者对其价值持怀疑态度。",
               "本案双方都引用了同一份参议院报告：相对多数意见强调它说的“反销毁文件”（[¶18]），反对意见强调它说的“广泛适用于任何物证”（完形填空）。立法史的局限由此可见：材料很多，各方都能找到对自己有利的说法。"]),
        ("q", 32, "The legislative history reveals that §1512(c)(1) was drafted and proposed after §1519"),
        ("q", 18, "Section 1519 cured a conspicuous omission by imposing liability on a person who destroys records himself"),
    ], ppt=[_t("整理：常见的立法史材料", [
        ("committee report (S. Rep. / H. R. Rep.)", "委员会报告：最受重视的立法史材料"),
        ("floor statements / debates", "议员在全院会议上的发言、辩论"),
        ("hearings", "听证会记录"),
        ("drafting history", "起草过程：法案文本的修改沿革"),
        ("model laws (e.g., MPC)", "示范法：立法的来源之一，本案 [¶41]–[¶43]"),
    ])], notes=[
        ("术语", "«legislative history» 不能译成“立法历史”（像在讲一国立法的历史），通常译“立法史”“立法沿革”或“立法资料”。相关词：«legislative intent»（立法意图）、«legislative purpose»（立法目的）、«statutory history»（法律文本本身的修改沿革，与立法史有区别）。"),
        ("法理", "完形填空第一句 Kagan 说立法史 «for those who care about it»（对那些在意它的人来说），是在照顾加入她意见的斯卡利亚大法官：斯卡利亚一贯反对使用立法史，理由是只有经过两院通过、总统签署的文本才是法律，委员会报告和议员发言没有经过这一程序。"),
        ("联系", "我国的历史解释常用全国人大常委会法制工作委员会关于法律草案的说明、审议结果的报告，以及法工委编写的法律释义。它们同样不是法律本身，但在理解立法目的时很有分量。"),
        ("搭配", "«the legislative history reveals / confirms that …»（立法史表明 / 证实……）；«resort to legislative history»（求助于立法史）；«legislative history, for those who care about it, …»（立法史——对在意它的人来说——……）。"),
    ]),
    dict(no=7, en="plurality / concurring / dissenting opinion", zh="相对多数意见；协同意见；反对意见", blocks=[
        ("w", ["美国上诉法院和最高法院的判决由多名法官作出，每位法官可以写自己的意见。获得过半数法官同意的意见是 «majority opinion»（多数意见，即“法院意见” opinion of the Court）；支持判决结果的法官中人数最多、但不过半数的是 «plurality opinion»（相对多数意见）；同意结果、另写理由的是 «concurring opinion»（协同意见）；不同意结果的是 «dissenting opinion»（反对意见）。",
               "本案：Ginsburg 相对多数意见 4 票，Alito 同意判决结果 1 票，Kagan 反对意见 4 票，判决结果 5 比 4。没有一种理由获得 5 票，所以后来引用本案时，通常要把 Alito 较窄的理由一起考虑（判例精读“案件一览”）。"]),
        ("q", 47, "This case can and should be resolved on narrow grounds"),
        ("q", 69, "I respectfully dissent"),
    ], ppt=[_t("整理：判决书中的意见类型", [
        ("opinion of the Court / majority opinion", "法院意见 / 多数意见：获得过半数法官支持"),
        ("plurality opinion", "相对多数意见：支持结果的意见中人数最多、但不过半数"),
        ("concurring opinion", "协同意见（同意意见）：同意多数意见，另作补充"),
        ("concurring in the judgment", "仅同意判决结果：同意结果，不同意理由"),
        ("dissenting opinion", "反对意见（异议意见）：不同意判决结果"),
        ("per curiam", "法庭意见：不署名、以法院名义发表"),
    ])], notes=[
        ("术语", "引用时的写法：«(opinion of GINSBURG, J.)»、«(ALITO, J., concurring in judgment)»、«(KAGAN, J., dissenting)»；J. 是 Justice 的缩写，复数 JJ.，首席大法官 C. J.。互相引用时用 «ante»（前文）和 «post»（后文），见判例精读 [¶56] 讲解。"),
        ("法理", "反对意见不具有先例效力，但有说服力，有时多年后会成为多数意见。Holmes 大法官在 Lochner 案中的反对意见就是著名的例子。本案反对意见对“过度犯罪化”的批评（[¶66]–[¶68]）也常被学者引用。"),
        ("联系", "我国合议庭评议时，如果意见分歧，按多数人的意见作出决定，但少数人的意见应当写入笔录（《刑事诉讼法》第一百八十四条）。裁判文书一般不公开少数意见，所以中国判决书里看不到“协同意见”“反对意见”。"),
        ("句式", "反对意见的固定结束语 «I respectfully dissent.»；协同意见常以 «I concur in the judgment» 或 «I join the opinion of the Court» 开头；多数意见结尾常有 «It is so ordered.»（[¶46]）。"),
        ("搭配", "«deliver / announce the opinion of the Court»（宣布法院意见）；«join an opinion»（加入某一意见）；«write separately»（另写意见）；«the Court is divided 5 to 4»（法院以 5 比 4 分歧）。"),
    ]),
    dict(no=8, en="obstruction of justice / spoliation of evidence", zh="妨碍司法；毁灭证据", blocks=[
        ("w", ["«obstruction of justice»（妨碍司法）是一类罪名的总称，指以各种方式干扰调查、审判等司法活动，《美国法典》第 18 编第 73 章即以此为名，包括第 1512 条（篡改证人、被害人或线人）和第 1519 条（在联邦调查中毁灭、变造或伪造记录）。",
               "«spoliation of evidence»（毁灭证据）指毁灭、变造或隐匿证据，在民事诉讼中也是一个重要概念：一方毁灭了应当保存的证据，法院可以作出对其不利的推定（adverse inference）。本案的问题就是第 1519 条是不是一条“一般性的毁灭证据罪”（general spoliation statute）[¶40]、[¶46]。"]),
        ("q", 40, "It is highly improbable that Congress would have buried a general spoliation statute covering objects of any and every kind in a provision targeting fraud in financial record-keeping"),
        ("q", 62, "in a statute pertaining to obstruction of federal investigations, that evidentiary function comes to the fore"),
    ], ppt=[_t("整理：毁灭证据的一组动词（第 1519 条）", [
        ("alter", "变造：改变原有内容或状态"),
        ("destroy", "毁灭：使不复存在"),
        ("mutilate", "毁损：使残缺不全"),
        ("conceal / cover up", "隐匿 / 掩盖"),
        ("falsify", "伪造：使内容虚假"),
        ("make a false entry in", "在……中作虚假记载"),
    ])], notes=[
        ("术语", "«spoliation» /ˌspəʊliˈeɪʃn/ 和 «spoil»（破坏）同根，但只用于证据：«spoliation of evidence»。相关词：«evidence-tampering»（篡改证据）、«document-shredding»（销毁文件，本案多次出现）、«adverse inference»（不利推定）、«litigation hold»（诉讼保全通知，要求保存相关证据）。"),
        ("联系", "我国刑法分则第六章第二节“妨害司法罪”与美国的 obstruction of justice 大体对应，包括伪证罪（第三百零五条）、辩护人诉讼代理人毁灭证据伪造证据妨害作证罪（第三百零六条）、妨害作证罪和帮助毁灭伪造证据罪（第三百零七条，本课汉译英 [¶78]–[¶80]）、虚假诉讼罪（第三百零七条之一）等。"),
        ("联系", "民事诉讼中的“证据妨碍”：《最高人民法院关于民事诉讼证据的若干规定》（2019 年修正）第九十五条规定，一方当事人控制证据无正当理由拒不提交，对待证事实负有举证责任的当事人主张该证据的内容不利于控制人的，人民法院可以认定该主张成立——和美国法上的 adverse inference 思路相同。"),
        ("搭配", "«obstruct justice / a federal investigation»（妨碍司法 / 联邦调查）；«with the intent to impede, obstruct, or influence»（意图妨碍、阻挠或影响，[¶3]）；«tamper with evidence / a witness»（篡改证据 / 干扰证人）。"),
    ]),
]

CMP = [
    ("一　文义解释", "从文字出发。本案双方都承认“有形物品”的通常含义包括鱼，分歧在于语境能不能改变这一含义。", [
        dict(zh="通常含义", en="ordinary meaning", text="法律没有定义时按通常含义理解 [¶57]；“有形物品”的词典含义是“具有物理形态的独立物品” [¶22]",
             uk="«plain meaning rule»：文字明确时按字面适用；文本主义（textualism）的出发点",
             cn="文义解释，是法律解释的起点。《民法典》第一百四十二条：意思表示的解释首先“按照所使用的词句”",
             say="When a statute does not define a term, courts generally give it its ordinary meaning."),
        dict(zh="词典定义", en="dictionary definitions", text="相对多数意见：词典定义值得考虑，但不具有决定性 [¶24]",
             uk="法院常引《韦氏词典》《布莱克法律词典》，但词典往往给出多个义项，还要看语境",
             cn="法律用语有法定含义的，按法定含义：如《刑法》第九十四条“司法工作人员”、第九十九条“以上、以下、以内，包括本数”",
             say="Dictionary definitions bear consideration, but they are not dispositive of a term’s meaning in a statute."),
        dict(zh="法定定义", en="statutory definitions", text="第 1515 条给第 1512 条的 official proceeding 下了定义（英译汉 [¶77] 之后的一段，讲义在 [¶33] 讲解中概述）",
             uk="法律自己的定义优先于通常含义",
             cn="《刑法》总则第五章“其他规定”（第九十一条至第一百零一条）集中规定公共财产、国家工作人员、司法工作人员等用语的含义",
             say="Where the legislature has defined a term, that definition controls."),
    ]),
    ("二　体系解释", "把一个词放回所在的条文、章节和整部法律中理解。本案的大部分争论都在这一组。", [
        dict(zh="观其伴而知其义", en="noscitur a sociis", text="“有形物品”与“记录、文件”并列，应作同类理解 [¶34]–[¶35]、[¶48]",
             uk="并列的词互相限制含义",
             cn="体系解释：结合上下文和相关条款理解用语，《民法典》第一百四十二条“结合相关条款”",
             say="Under noscitur a sociis, a word is known by the company it keeps."),
        dict(zh="同类规则", en="ejusdem generis", text="兜底词只包括与前面具体词语同类的东西 [¶38]；Kagan：同类的标准应是“证据” [¶62]",
             uk="兜底条款（catchall）受前面列举的限制",
             cn="同类解释：《刑法》第一百一十四条“其他危险方法”应与放火、决水、爆炸、投放危险物质相当；第二百二十五条第（四）项兜底条款不得随意扩大（法发〔2011〕155 号）",
             say="General words following specific words are construed to embrace only things similar to those specifically enumerated."),
        dict(zh="避免冗余", en="canon against surplusage", text="宽泛解读会使同时通过的第 1512 条 (c) 款 (1) 项成为多余 [¶33]；反对意见：重叠不等于多余",
             uk="使每个词、每个条文都有效力",
             cn="法条竞合：构成要件部分重合的两个条文按特别法优于普通法等规则处理，不认为其中一条多余",
             say="Courts are reluctant to read a statute so as to render another provision superfluous."),
        dict(zh="标题与位置", en="titles, headings and placement", text="标题只讲“记录” [¶28]；条文位于专门条款之后 [¶29]；反对意见：标题只是缩写 [¶76]，条号只是排队 [¶77]",
             uk="标题可以解决疑问，不能限制明确的正文",
             cn="我国法律条文没有条标题；章节标题常用于确定罪名保护的法益（第三百零七条位于“妨害司法罪”一节）",
             say="The title of a statute and the heading of a section cannot limit the plain meaning of the text."),
        dict(zh="同词同义", en="identical words, same meaning", text="反对意见：同一部法律中“记录、文件或物品”的相同措辞应作同样理解（阅读一 [¶71]）",
             uk="同一法律中相同的词推定含义相同；但相对多数意见说同一个词在不同条文中可以有不同含义 [¶24]",
             cn="刑法学上的“概念的相对性”：同一用语在不同条文中可以有不同含义，如“暴力”在抢劫罪和妨害公务罪中的程度要求不同",
             say="Identical words used in different parts of the same act are normally presumed to have the same meaning."),
    ]),
    ("三　历史与目的解释", "看立法时的材料和法律要解决的问题。本案说明，同一份立法史可以被双方用来支持相反的结论。", [
        dict(zh="立法史", en="legislative history", text="参议院报告：相对多数意见读出“反销毁文件” [¶18]，反对意见读出“广泛适用于任何物证”（完形填空）",
             uk="委员会报告、议员发言等；文本主义者对其价值持怀疑态度",
             cn="历史解释：全国人大常委会法制工作委员会关于法律草案的说明、审议结果的报告、法律释义",
             say="The legislative history, for those who care about it, confirms what the text indicates."),
        dict(zh="立法目的", en="statutory purpose", text="萨班斯法针对财务欺诈和销毁文件 [¶18]、[¶40]；反对意见：目的是惩罚毁灭任何证据 [¶55]",
             uk="purposivism（目的主义）：按法律要解决的问题来理解文字",
             cn="目的解释：多数法律第一条规定立法目的，如《刑法》第一条“为了惩罚犯罪，保护人民”",
             say="The statute should be read in light of the problem Congress set out to solve."),
        dict(zh="示范法来源", en="model laws as sources", text="政府主张用语来自《模范刑法典》第 241.7 条；相对多数意见：两者罪名轻重和条件不同，不能照搬 [¶41]–[¶43]",
             uk="借用的用语可能带着来源中的含义，但要看是否“原样照搬”",
             cn="我国立法借鉴外国法时，解释也会参考来源国的理解，但以我国法律的体系和目的为准",
             say="Borrowed language does not necessarily carry its original meaning when the context differs."),
    ]),
    ("四　刑法特有的解释规则", "刑法剥夺自由甚至生命，所以对解释的限制最严。", [
        dict(zh="宽大原则", en="rule of lenity", text="有疑义时作有利于被告人的解释 [¶44]–[¶45]；反对意见：宽泛不等于含糊 [¶64]",
             uk="用尽解释工具后仍有合理怀疑时才适用（tie-breaker）",
             cn="《刑法》第三条罪刑法定原则；“存疑有利于被告”主要用于事实认定（《刑事诉讼法》第二百条第（三）项）",
             say="Ambiguity concerning the ambit of criminal statutes should be resolved in favor of lenity."),
        dict(zh="公平警示与明确性", en="fair warning; void for vagueness", text="宽大原则确保刑法提供公平警示 [¶45]；耶茨很难预见自己会以重罪被起诉 [¶42]",
             uk="过于含糊的刑法违反正当程序，因含糊而无效（void for vagueness）",
             cn="罪刑法定原则的派生要求“明确性”：刑法规定应当明确，使公民能够预见自己行为的法律后果",
             say="A criminal statute must give fair warning of the conduct it makes a crime."),
        dict(zh="扩张解释与类推", en="broad construction vs. analogy", text="反对意见：把鱼算作有形物品只是通常含义，不是扩张 [¶57]；相对多数意见：拒绝创设一般性的毁灭证据罪 [¶46]",
             uk="美国联邦法院没有“类推定罪”的权力，联邦犯罪必须由国会规定",
             cn="1997 年《刑法》废除了 1979 年刑法第七十九条的类推制度；通说认为扩张解释允许，类推解释禁止，界限在于是否超出用语“可能的文义”",
             say="Courts may interpret a criminal statute, but they may not extend it by analogy to conduct the legislature has not prohibited."),
        dict(zh="罚当其罪", en="proportionality of punishment", text="相对多数意见担心 20 年刑期 [¶40]、[¶66]；反对意见：没有最低刑，耶茨只判 30 天 [¶67]",
             uk="«make the punishment fit the crime»；过度犯罪化（overcriminalization）的批评 [¶68]",
             cn="《刑法》第五条罪责刑相适应原则：刑罚的轻重，应当与犯罪分子所犯罪行和承担的刑事责任相适应",
             say="The punishment should be proportionate to the seriousness of the offense."),
    ]),
    ("五　谁来解释，谁来修改", "法律解释的主体和效力，两国差别最大。", [
        dict(zh="法院解释与先例", en="judicial interpretation and precedent", text="最高法院的解释对下级法院有约束力；本案判决后，第 1519 条的“有形物品”按“用于记录或保存信息”理解 [¶46]",
             uk="«stare decisis»（遵循先例）",
             cn="最高人民法院发布的指导性案例，各级人民法院审判类似案例时应当参照（《最高人民法院关于案例指导工作的规定》第七条）",
             say="The Supreme Court’s interpretation of a federal statute binds the lower federal courts."),
        dict(zh="立法机关修法", en="congressional response", text="相对多数意见“把这一重要决定留给国会” [¶46]；反对意见：法院无权改写法律 [¶69]",
             uk="国会不同意法院的解释，可以修改法律（congressional override）",
             cn="立法解释：法律的规定需要进一步明确具体含义，或者法律制定后出现新的情况需要明确适用依据的，由全国人大常委会解释（《立法法》第四十八条）",
             say="If the legislature disagrees with the courts’ reading, it can amend the statute."),
        dict(zh="司法解释", en="judicial interpretation (PRC)", text="美国没有对应制度：联邦法院只在具体案件中解释法律，不发布抽象的解释，也不提供咨询意见（advisory opinion）",
             uk="美国联邦法院只审理具体的“案件或争议”（cases or controversies）",
             cn="最高人民法院、最高人民检察院作出的属于审判、检察工作中具体应用法律的解释，应当主要针对具体的法律条文，并符合立法的目的、原则和原意（《立法法》第一百一十九条）",
             say="Unlike Chinese courts, American federal courts interpret statutes only in deciding actual cases."),
    ]),
]

CONFUSE = [
    dict(title="tangible / intangible / physical", words=[
        ("tangible", "有形的，可触摸的：tangible object 有形物品、tangible property 有形财产"),
        ("intangible", "无形的：intangible property 无形财产（如知识产权、债权）"),
        ("physical", "物理的、实物的：physical evidence 物证、physical form 物理形态"),
    ], ex=[(57, "a discrete thing that possesses physical form"), (62, "the destruction of tangible objects")],
    qs=[
        dict(q="Patents, copyrights and debts are examples of ___ property.", opts=["real", "tangible", "physical", "intangible"], key="D",
             ex="专利、著作权、债权没有物理形态，是无形财产 «intangible property»。«real property» 是不动产（土地、房屋），与 personal property（动产）相对。"),
        dict(q="The ordinary meaning of “tangible object” is “a discrete thing that possesses ___ form.”", opts=["legal", "intangible", "formal", "physical"], key="D",
             ex="判例精读 [¶57] 引用的定义：具有物理形态的独立物品。tangible 的核心就是 physical form。"),
    ]),
    dict(title="record / document / file / entry", words=[
        ("record", "记录：为保存事实而作的书面或电子记载；会议记录 minutes"),
        ("document", "文件：载有信息的纸张或电子文件"),
        ("file", "档案、卷宗；电子文件"),
        ("entry", "（账簿、记录中的）一条记载：make a false entry in 作虚假记载"),
    ], ex=[(51, "makes no sense outside of filekeeping"), (49, "a document was a “piece of paper with information on it,”")],
    qs=[
        dict(q="How does one make a false ___ in a fish?", opts=["entry", "record", "file", "document"], key="A",
             ex="判例精读 [¶51]：«make a false entry in»（在……中作虚假记载）是固定搭配，entry 是一条记载。"),
        dict(q="Under the traditional definition quoted by Justice Alito, a ___ was a “piece of paper with information on it.”", opts=["document", "record", "entry", "file"], key="A",
             ex="判例精读 [¶49] 引《布莱克法律词典》对 document 的传统定义；record 则是“旨在记录过去事件”的正式书面材料。"),
    ]),
    dict(title="alter / destroy / mutilate / conceal / falsify", words=[
        ("alter", "变造：改变内容或状态"),
        ("destroy", "毁灭：使不复存在"),
        ("mutilate", "毁损：使残缺"),
        ("conceal", "隐匿：藏起来"),
        ("falsify", "伪造：使内容虚假（forge 多指伪造签名、文书）"),
    ], ex=[(3, "Whoever knowingly alters, destroys, mutilates, conceals, covers up, falsifies, or makes a false entry in")],
    qs=[
        dict(q="Tossing undersized fish overboard so that inspectors cannot find them is best described as an attempt to ___ evidence.", opts=["destroy or conceal", "falsify", "mutilate", "forge"], key="A",
             ex="把鱼扔进海里，使证据灭失或无法找到，属于毁灭或隐匿。falsify、forge 指使内容虚假，用于鱼不通——这正是相对多数意见和协同意见的论点（[¶36]、[¶51]）。"),
        dict(q="Under Article 307 of China’s Criminal Law, whoever helps any of the parties destroy or ___ evidence may be punished.", opts=["forget", "forge", "forgive", "forgo"], key="B",
             ex="汉译英 [¶79] 官方英译：«destroy or forge evidence»。其余三个是形近词：forget（忘记）、forgive（原谅）、forgo（放弃）。"),
    ]),
    dict(title="statute / act / code / law", words=[
        ("statute", "制定法：立法机关通过的成文法（与判例法相对）"),
        ("Act", "法、法案（已通过）：the Sarbanes-Oxley Act"),
        ("code", "法典：按主题编排的法律汇编，the United States Code"),
        ("law", "法律（总称）；一部法律"),
    ], ex=[(40, "a general spoliation statute"), (33, "passed in proximity as part of the same Act")],
    qs=[
        dict(q="Section 1519 was enacted as part of the Sarbanes-Oxley ___ of 2002.", opts=["Report", "Code", "Bill", "Act"], key="D",
             ex="单行法的名称用 Act：the Sarbanes-Oxley Act of 2002。它的条文后来被编入 the United States Code（《美国法典》）。Bill 是尚未通过的法案。"),
        dict(q="Federal criminal laws are compiled by subject in Title 18 of the United States ___.", opts=["Statutes at Large", "Act", "Code", "Reports"], key="C",
             ex="按主题编排的是 Code（法典）；Statutes at Large 按通过时间编排；Reports 是判例汇编。参看翻译与写作导读。"),
    ]),
    dict(title="ambiguous / vague / broad", words=[
        ("ambiguous", "有歧义的：可以有两种以上的理解"),
        ("vague", "含糊的：界限不清，无法确定范围"),
        ("broad", "宽泛的：适用范围大，但含义可以是清楚的"),
    ], ex=[(64, "as though breadth were equivalent to ambiguity")],
    qs=[
        dict(q="Justice Kagan argued that §1519 is very ___ but also very clear.", opts=["ambiguous", "broad", "vague", "ambivalent"], key="B",
             ex="判例精读 [¶64]：«Section 1519 is very broad. It is also very clear.» 宽泛不等于含糊。ambivalent 是“（态度）矛盾的”，不用来形容法律用语。"),
        dict(q="A criminal statute so ___ that ordinary people cannot tell what it prohibits may be void under the Due Process Clause.", opts=["narrow", "broad", "vague", "lenient"], key="C",
             ex="«void for vagueness»（因含糊而无效）是美国宪法上的规则。broad 的法律未必无效，只要范围清楚。"),
    ]),
    dict(title="affirm / reverse / vacate / remand", words=[
        ("affirm", "维持（原判）"),
        ("reverse", "推翻（原判，改判）"),
        ("vacate", "撤销（原判，使其无效，常与发回连用）"),
        ("remand", "发回（下级法院重审）"),
    ], ex=[(46, "is therefore reversed, and the case is remanded for further proceedings"), (56, "affirm the judgment below")],
    qs=[
        dict(q="Justice Kagan would have ___ the Eleventh Circuit’s judgment upholding Yates’s conviction.", opts=["reversed", "affirmed", "remanded", "vacated"], key="B",
             ex="反对意见认为原判正确，所以会“维持”原判：«I would … affirm the judgment below»（判例精读 [¶56]）。"),
        dict(q="The judgment of the Court of Appeals is ___, and the case is remanded for further proceedings.", opts=["remanded", "affirmed", "reversed", "dismissed"], key="C",
             ex="正文 [¶46]：«reversed, and the case is remanded»（推翻并发回）。维持原判就不会发回。"),
    ]),
    dict(title="majority / plurality / concurring / dissenting", words=[
        ("majority opinion", "多数意见：过半数法官支持"),
        ("plurality opinion", "相对多数意见：支持结果的意见中人数最多，但不过半数"),
        ("concurring opinion", "协同意见：同意结果，另写理由"),
        ("dissenting opinion", "反对意见：不同意结果"),
    ], ex=[(56, "The concurring opinion similarly, if more vaguely, contends")],
    qs=[
        dict(q="Justice Ginsburg’s opinion in Yates, joined by three other Justices, is a ___ opinion.", opts=["per curiam", "majority", "dissenting", "plurality"], key="D",
             ex="4 票不过半数（共 9 位大法官），但在支持结果的意见中人数最多，所以是 plurality opinion。判决结果 5 票，是加上了 Alito 的协同意见。"),
        dict(q="Justice Alito agreed with the result but not with all of the plurality’s reasoning, so he wrote an opinion ___.", opts=["concurring in the judgment", "dissenting", "for the Court", "per curiam"], key="A",
             ex="只同意判决结果、不同意理由的意见，标题写作 «concurring in the judgment»（参看术语解说第 7 条）。"),
    ]),
    dict(title="proscribe / prescribe", words=[
        ("proscribe", "禁止：the actions §1519 proscribes"),
        ("prescribe", "规定；开处方：prescribed minimum 法定最低刑"),
    ], ex=[(36, "the list of actions §1519 proscribes"), (67, "the absence of any prescribed minimum")],
    qs=[
        dict(q="Section 1519 does not ___ any minimum sentence; it sets only a maximum of 20 years.", opts=["prescribe", "proscribe", "prohibit", "describe"], key="A",
             ex="“规定”最低刑用 prescribe（[¶67] «prescribed minimum»）。proscribe 是“禁止”，意思几乎相反。"),
        dict(q="Making a false entry in a record is one of the actions §1519 ___.", opts=["prescribes", "proscribes", "describes", "subscribes"], key="B",
             ex="法律“禁止”的行为：proscribe（[¶36]）。"),
    ]),
    dict(title="construe / construct; construction / interpretation", words=[
        ("construe", "解释（法律、合同）：construe a statute narrowly"),
        ("construct", "建造、构建"),
        ("construction", "解释（construe 的名词）；建造（construct 的名词）"),
        ("interpretation", "解释（一般用语）"),
    ], ex=[(47, "traditional tools of statutory construction")],
    qs=[
        dict(q="Courts generally ___ criminal statutes narrowly when their meaning is uncertain.", opts=["constrain", "construct", "construe", "consult"], key="C",
             ex="“解释”法律用 construe；construct 是建造。statutory construction = statutory interpretation（判例精读 [¶47]、阅读与练习词汇二第 8 题）。"),
        dict(q="“Canons of ___” such as noscitur a sociis help courts determine the meaning of statutory words.", opts=["construction", "constriction", "construct", "consternation"], key="A",
             ex="«canons of construction»（解释准则）是固定说法。"),
    ]),
    dict(title="holding / dictum / reasoning", words=[
        ("holding", "判决要旨：对争点的裁判结论，有先例约束力"),
        ("dictum (pl. dicta)", "附带意见：判决中不构成要旨的论述，没有约束力"),
        ("reasoning / rationale", "判决理由"),
    ], ex=[(69, "and even in dicta")],
    qs=[
        dict(q="The ___ of Yates is that a “tangible object” within §1519 is one used to record or preserve information.", opts=["caption", "dictum", "dissent", "holding"], key="D",
             ex="对争点的裁判结论是 holding（正文 [¶7]、[¶46]）。dictum 是附带意见，没有约束力。"),
        dict(q="Justice Kagan said judges may criticize a statute in lectures, in law review articles, and even in ___.", opts=["holdings", "dicta", "statutes", "verdicts"], key="B",
             ex="判例精读 [¶69]：«and even in dicta»。法官可以在附带意见里批评法律，因为附带意见不影响案件结果。"),
    ]),
    dict(title="evidence / proof / testimony", words=[
        ("evidence", "证据（不可数）：a piece of evidence、physical evidence 物证"),
        ("proof", "证明；证明结果：burden of proof 证明责任"),
        ("testimony", "证言（不可数）：give testimony 作证、false testimony 伪证"),
    ], ex=[(59, "destroying evidence is destroying evidence")],
    qs=[
        dict(q="Whoever instigates another person to give false ___ shall be punished under Article 307.", opts=["evidence", "testimony", "proof", "witness"], key="B",
             ex="汉译英 [¶78] 官方英译：«give false testimony»（作伪证）。testimony 是证人的陈述；evidence 是各种证据的总称。"),
        dict(q="The fisherman threw away the physical ___ before the inspectors returned.", opts=["proof", "evidences", "evidence", "testimony"], key="C",
             ex="evidence 不可数，没有 evidences 这种形式（有的非官方《刑法》英译本就写成了 evidences）。physical evidence 是“物证”。"),
    ]),
]

ANSWER = [
    ("概括一份意见的观点", "问“某位大法官怎么看”时，第一句给结论，第二句说主要理由。主语用大法官或意见本身。", [
        ("The plurality held that a “tangible object” within §1519 is one used to record or preserve information.", "相对多数意见认为，第 1519 条范围内的“有形物品”是用于记录或保存信息的物品。"),
        ("Justice Kagan argued that the term “tangible object” is broad, but clear.", "卡根大法官认为，“有形物品”一词宽泛，但清楚。"),
        ("Justice Alito concurred in the judgment on narrow grounds.", "阿利托大法官以狭窄的理由同意判决结果。"),
    ]),
    ("引用依据", "问答题按要点、依据、表达评分，依据要具体到条文、段落或解释准则。", [
        ("Relying on noscitur a sociis, the plurality read “tangible object” in light of “record” and “document.”", "相对多数意见依据观其伴而知其义准则，参照“记录”和“文件”来理解“有形物品”。"),
        ("The plurality also pointed to §1519’s caption, which refers only to records.", "相对多数意见还指出，第 1519 条的标题只提到记录。"),
        ("As the dissent noted, the same words in §1512 have long been read to cover all physical evidence.", "正如反对意见指出的，第 1512 条中的相同措辞历来被解释为涵盖一切物证。"),
    ]),
    ("比较两份意见", "比较题要写出“相同点 + 分歧点”，分歧点要落到具体的解释工具上。", [
        ("Both opinions agree that a fish is a tangible object in the ordinary sense of the words.", "两份意见都同意，按通常含义，鱼是有形物品。"),
        ("They part ways on whether context narrows that ordinary meaning.", "它们的分歧在于语境是否缩小了这一通常含义。"),
        ("While the plurality relied on context and purpose, the dissent emphasized the statutory text.", "相对多数意见依据语境和目的，反对意见则强调法律文本。"),
    ]),
    ("让步与反驳", "先承认对方最有力的论点，再说明为什么不成立，显得论证全面。", [
        ("Admittedly, the dissent’s reading follows the dictionary definition.", "诚然，反对意见的读法符合词典定义。"),
        ("Even so, reading the term so broadly would render “record” and “document” superfluous.", "即便如此，作如此宽泛的解读会使“记录”和“文件”成为多余。"),
        ("That argument proves too much: it would make §1519 a general ban on the spoliation of any evidence.", "这个论点证明得太多了：它会使第 1519 条成为一般性的毁灭证据罪。"),
    ]),
    ("下结论", "最后一句回到题目，可以点出本案的意义。", [
        ("In short, the case turned on how much weight context should carry against ordinary meaning.", "简言之，本案取决于语境相对于通常含义应当有多大分量。"),
        ("Whatever the wisdom of §1519, the choice of how broadly to punish belongs to Congress.", "无论第 1519 条是否明智，刑罚范围宽窄的选择属于国会。"),
        ("Yates thus illustrates both the uses and the limits of the traditional canons of construction.", "耶茨案由此说明了传统解释准则的用处和局限。"),
    ]),
]

RV = dict(
    toc_cmp="中美法律解释方法对照",
    lt_h="术语解说（讲义自编）",
    lt_self_label="讲义解说",
    lt_label="术语解说",
    lt_quote_label="判决原文例证",
    lt_kicker="一 · 本课核心术语",
    lt_intro="示范课没有课本的“术语解说”，这 8 条是讲义为本课选的核心术语，全部自编：每条先是讲义解说，再摘一两句判决原文作例证（点 ¶ 可以在旁边打开原段），然后是标“整理”的小表和讲解。"
             "解说可以高亮、批注、选中提问。这一节以下的二至五节（术语表与闪卡、对照表、易混词、答题表达）是复习模块。",
    gl_intro="全课术语与单元测题库同步：正文、判例里标注过的术语，翻译与写作的术语表，以及本部分的核心术语都会在这里。期末第一题是术语英译汉，闪卡默认英文在前。",
    gl_wait="示范课的题库在第七部分（课后作业与题库）做，做好后术语表和闪卡会自动出现在这里。在此之前，可以在前几部分点“收录”把术语存进收录本。",
    cmp_kicker="三 · 法理",
    cmp_h="美国制定法解释方法与我国法律解释方法对照",
    cmp_intro="把本案用到的解释方法，按文义、体系、历史与目的、刑法特有规则、解释主体五组，和我国法律解释的相应做法放在一起。只做概念对应，很多做法两国并不完全相同，卡片上直接写明。"
              "我国法条按现行有效版本编号（《刑法》2023 年修正、《刑事诉讼法》2018 年修正、《立法法》2023 年修正）；“答题可用”一栏是问答题里可以直接用的英文句子。",
    cmp_labels=("本案中的用法", "美国法上的说法", "我国法上的对应", "答题可用"),
    ans_wait="示范课的问答题库在第七部分做，做好后这里会出现“通读全部问答题”和“单元测”的入口。",
    err_intro="前五部分和本部分讲解里标出的判决书原文疏漏，共 {n} 条，按段落排列。点 ¶ 编号可以在旁边打开原文。",
    foot="术语解说、对照表、易混词和答题表达均为讲义自编；原文例证出自 Yates v. United States, 574 U.S. 528 (2015) 判决书（美国联邦政府作品）。我国法条据现行有效版本，供学习参考。",
)
