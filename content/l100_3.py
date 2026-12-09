# -*- coding: utf-8 -*-
# 示范课（第 0 课）第 3 部分：判例精读——Alito 大法官协同意见（全文）与 Kagan 大法官反对意见（选段）。
# 原文：美国联邦最高法院判决书（Slip Opinion），见 sources/L100.md；美国联邦政府作品，不受著作权保护。讲解、译文、导读为讲义自编。
# 本部分在页首加“案件一览”和“三份意见对照”两个导读（PRE），正文段落里的脚注编号不录入，脚注内容放进讲解。

def _pk(n):
    return f'<a class="pk-link" href="#" data-peek="100|{n}" title="在旁边打开这一段">¶{n}</a>'

def _pks(*ns):
    return "、".join(_pk(n) for n in ns)

PRE = [
("info", "案件一览", f'''
<section class="part casecard" id="l100-3-info">
  <header class="part-h">
    <p class="kicker">案件信息</p>
    <h2>案件一览</h2>
    <p class="intro">本部分读判决书的另外两份意见：Alito 大法官只同意判决结果、理由另写的<b>协同意见</b>，和 Kagan 大法官代表四位大法官写的<b>反对意见</b>。三份意见用的是同一套解释工具，却得出不同结论，最适合用来练习“根据课文段落用英文回答问题”。先看下面两张表。</p>
  </header>
  <div class="tablebox"><table>
    <tbody>
      <tr><th>案件名称</th><td><span class="en">John L. Yates, Petitioner v. United States</span><br>约翰·L. 耶茨（调卷令申请人）诉美国</td></tr>
      <tr><th>审理法院</th><td><span class="en">Supreme Court of the United States</span>　美国联邦最高法院</td></tr>
      <tr><th>辩论与判决</th><td><span class="en">Argued November 5, 2014 — Decided February 25, 2015</span>　2014 年 11 月 5 日辩论，2015 年 2 月 25 日宣判</td></tr>
      <tr><th>判例引注</th><td><span class="en">574 U.S. 528 (2015)</span>　《美国判例汇编》第 574 卷第 528 页；案号 <span class="en">No. 13–7451</span></td></tr>
      <tr><th>审级经过</th><td>① 2011 年 8 月，佛罗里达州中区联邦地区法院陪审团裁决有罪，判处监禁 30 天、监督释放三年（{_pk(15)}）；② 第十一巡回上诉法院以“有形物品”的字典含义维持原判，<span class="en">733 F.3d 1059 (2013)</span>（{_pk(16)}）；③ 最高法院批准调卷令，推翻并发回（{_pk(17)}、{_pk(46)}）</td></tr>
      <tr><th>适用法律</th><td><span class="en">18 U.S.C. §1519</span>（萨班斯—奥克斯利法第 802 节）；对照条文 <span class="en">§2232(a)</span>、<span class="en">§1512(c)(1)</span></td></tr>
      <tr><th>争议问题</th><td>把尺寸不足的鱼扔回海里，是否构成第 1519 条所说的毁灭、隐匿“有形物品”（<span class="en">tangible object</span>）？换言之，“有形物品”是指一切实物，还是只指用于记录或保存信息的物品？</td></tr>
      <tr><th>判决要旨</th><td><span class="en">A “tangible object” within §1519’s compass is one used to record or preserve information.</span>　第 1519 条范围内的“有形物品”，是用于记录或保存信息的物品（相对多数意见，{_pk(7)}、{_pk(46)}）。</td></tr>
      <tr><th>法官意见</th><td><b>相对多数意见</b>（4 人）：Ginsburg 执笔，首席大法官 Roberts 与 Breyer、Sotomayor 加入；<b>协同意见</b>（1 人）：Alito，只同意判决结果；<b>反对意见</b>（4 人）：Kagan 执笔，Scalia、Kennedy、Thomas 加入</td></tr>
      <tr><th>判决结果</th><td><span class="en">Reversed and remanded</span>　以 5 比 4 推翻第十一巡回上诉法院的判决，发回重审</td></tr>
    </tbody>
  </table></div>
  <div class="casenotes">
    <div class="note"><span class="tag k-t">术语</span><p><span class="en">plurality opinion</span>（相对多数意见）：支持判决结果的意见中票数最多、但不过半数的那一份。本案 Ginsburg 的意见只有 4 票，Alito 同意结果但理由不同，所以“判决”是 5 票，“理由”没有 5 票。下级法院后来引用本案时，通常把 Alito 意见中较窄的理由（“与记录、文件类似的东西”）与 Ginsburg 的理由结合起来理解。</p></div>
    <div class="note"><span class="tag k-r">联系</span><p>本案的票型打破了常见的“保守派对自由派”格局：首席大法官 Roberts 与三位自由派大法官站在一起，而反对意见由自由派的 Kagan 执笔，保守派的 Scalia、Kennedy、Thomas 加入。分歧不在政治立场，而在解释方法：重视字面含义（文本主义）还是重视语境与立法目的。这也说明法律解释方法本身就是一个独立的争论领域。</p></div>
    <div class="note"><span class="tag k-s">句式</span><p>判决书里三种意见的标题写法：<span class="en">JUSTICE GINSBURG announced the judgment of the Court and delivered an opinion</span>（相对多数）；<span class="en">JUSTICE ALITO, concurring in the judgment</span>（协同判决结果）；<span class="en">JUSTICE KAGAN, with whom JUSTICE SCALIA, JUSTICE KENNEDY, and JUSTICE THOMAS join, dissenting</span>（反对）。不同意见之间互相引用时，用 <span class="en">ante</span>（见前文）、<span class="en">post</span>（见后文）指代对方的页码。</p></div>
  </div>
</section>'''),
("map", "三份意见对照", f'''
<section class="part casecard cmp3" id="l100-3-map">
  <header class="part-h">
    <p class="kicker">判决结构</p>
    <h2>三份意见逐项对照</h2>
    <p class="intro">同一个问题，三份意见怎么回答。前两列是支持推翻原判的两份意见，第三列是反对意见。点 ¶ 编号可以在旁边打开对应段落；“—”表示这份意见没有讨论这一点。</p>
  </header>
  <div class="tablebox"><table>
    <thead><tr><th>问题</th><td><b>相对多数</b>（Ginsburg）</td><td><b>协同</b>（Alito）</td><td><b>反对</b>（Kagan）</td></tr></thead>
    <tbody>
      <tr><th>字面含义</th><td>词典定义值得考虑，但不具有决定性；同一个词在不同语境中含义可以不同（{_pks(22, 23, 24)}）</td><td>—</td><td>通常含义就是“有物理形态的独立物品”，鱼当然在内，连多数意见也承认（{_pk(57)}）</td></tr>
      <tr><th>并列名词</th><td>观其伴而知其义、同类规则：与“记录、文件”并列，限于用于记录或保存信息的物品（{_pks(34, 35, 38, 39)}）</td><td>应当是“与记录、文件类似的东西”，比如电子邮件和硬盘里的文件（{_pks(48, 49, 50)}）</td><td>这两条准则用来消除歧义，不是制造歧义；三者的共同特征是“可以作为证据”，鱼也具备（{_pks(61, 62)}）</td></tr>
      <tr><th>“any”</th><td>Gustafson 案中列举以 any 开头，照样作限缩解释（{_pk(34)}）</td><td>—</td><td>any 表示“任何种类的”，说明适用范围宽（{_pk(58)}）</td></tr>
      <tr><th>动词</th><td>“伪造”“作虚假记载”只能用于记录类物品（{_pks(36, 37)}）</td><td>“你怎么在一条鱼里作虚假记载？”（{_pks(51, 52)}）</td><td>法律从不要求每个动词都能搭配每个名词；越是想写宽，越会出现不搭配（{_pk(63)}）</td></tr>
      <tr><th>标题</th><td>标题只讲“记录”，虽无约束力，但是解释的线索（{_pk(28)}）</td><td>标题与名词、动词三者合起来，才足以扳倒天平（{_pks(53, 54)}）</td><td>标题不能限制正文的明确含义，而且标题本来就是缩写（{_pk(60)}）</td></tr>
      <tr><th>位置与冗余</th><td>放在专门条款之后；否则同时制定的第 1512 条 (c) 款 (1) 项会成为多余（{_pks(29, 32, 33)}）</td><td>—</td><td>第 73 章按时间顺序排列；两条各有对方管不到的情形，重叠不等于多余（本讲义未选，见 {_pk(29)}、{_pk(33)} 讲解）</td></tr>
      <tr><th>立法来源与目的</th><td>萨班斯法针对财务欺诈；《模范刑法典》罪名轻重、条件不同，不能照搬（{_pks(18, 41, 42, 43)}）</td><td>—</td><td>立法本意是堵住“自己销毁证据不算犯罪”的漏洞，适用于一切物证；藏尸与烧日记同样可责（{_pk(59)}）</td></tr>
      <tr><th>宽大原则</th><td>即使仍有疑问，也应作有利于被告的解释（{_pks(44, 45)}）</td><td>—（未讨论，只用条文本身的证据）</td><td>宽泛不等于含糊；文义清楚，没有适用余地（{_pk(64)}）</td></tr>
      <tr><th>真正的问题</th><td>不应把第 1519 条变成通用的毁灭证据罪，这一决定留给国会（{_pk(46)}）</td><td>本案应以狭窄的理由解决（{_pk(47)}）</td><td>问题出在过度犯罪化和刑罚过重，但法院无权改写法律（{_pks(66, 67, 68, 69)}）</td></tr>
    </tbody>
  </table></div>
</section>'''),
]

SECTIONS = [
{
"id": "alito",
"kicker": "协同意见",
"title": "Alito：名词、动词、标题，三者合起来才够",
"range": "¶47–¶54",
"intro": "Alito 大法官的协同意见篇幅很短，但论证结构非常清楚：先说本案“应以狭窄的理由解决”，再分别看第 1519 条的名词、动词和标题，承认每一点单独都不够有力，合起来才足以支持耶茨。注意他怎样一边论证、一边主动交代自己论证的弱点（“This reading, of course, has its shortcomings”），这是很值得模仿的论证写法。",
"paras": [
{
"n": 47,
"en": "This case {c|can and should be resolved on narrow grounds|可以而且应当以狭窄的理由解决（narrow grounds：只解决本案所需的最窄理由）}. And {s|though the question is close|虽然问题很接近（两边都有道理、难以取舍）}, traditional tools of statutory construction confirm that John Yates {c|has the better of the argument|在论辩中占上风}. Three features of 18 U. S. C. §1519 {c|stand out to me|在我看来很突出}: the statute’s list of nouns, its list of verbs, and its title. {s|Although perhaps none of these features by itself would tip the case in favor of Yates, the three combined do so|although 让步；by itself：单独地；tip the case：使案件的天平倾斜；do so 代替 tip the case in favor of Yates}.",
"zh": "本案可以而且应当以狭窄的理由解决。虽然这个问题难以取舍，但传统的制定法解释工具证实，约翰·耶茨的主张更有道理。在我看来，《美国法典》第 18 编第 1519 条有三个特点很突出：该条的名词列表、动词列表和标题。虽然这三个特点也许单独任何一个都不足以使案件的天平向耶茨倾斜，但三者合在一起就足够了。",
"notes": [
("结构", [
  ("第一句", "This case can and should be resolved on narrow grounds（can and should 共用 be resolved）"),
  ("第三句", "Three features of 18 U. S. C. §1519 stand out to me: ① the statute’s list of nouns, ② its list of verbs, and ③ its title（冒号后列举）"),
  ("第四句", "Although perhaps none of these features by itself would tip the case in favor of Yates（让步）, the three combined do so（主句）"),
]),
("术语", "«concurring in the judgment»（协同判决结果）与 «concurring»（协同意见）不同：前者只同意判决结果，不同意多数意见的理由；后者同意多数意见，只是补充自己的看法。Alito 属于前者，所以他的理由要单独读。"),
("句式", "«resolve a case on narrow grounds»（以狭窄的理由解决案件）是司法克制的常用表述：只回答本案必须回答的问题，不作宽泛的宣示。对应的是 «on broad grounds»。Alito 的意思是：不必像 Ginsburg 那样给 tangible object 下一个“用于记录或保存信息”的定义，只要说明鱼不在其内即可。"),
("搭配", "«the question is close»（问题很接近、难以取舍）、«have the better of the argument»（论辩中占上风）、«tip the case / the balance in favor of»（使天平向……倾斜）、«stand out»（突出、显眼）。这些都是英文问答题里表达“权衡”的好用说法。"),
("语法", "«the three combined do so»：combined 是过去分词作后置定语（= the three when combined），do so 代替前面的 tip the case in favor of Yates，避免重复。«none … by itself would …, the three combined do so» 形成“单独不够、合起来够”的对比。"),
("法理", "这种“综合判断”的论证方式在法律推理中很常见：多个单独都不够强的理由，合起来可以达到证明标准。Alito 在 ¶54 引用 Al-Adahi v. Obama 案（证据的“聚合”），说的也是这个思路。Kagan 的反对意见则反驳：“三个错误论点加起来还是三个错误论点”。"),
]
},
{
"n": 48,
"en": "{s|Start with the nouns|祈使句开头：先看名词（论证分点的常用写法）}. Section 1519 refers to “any record, document, or tangible object.” The noscitur a sociis canon instructs that when a statute contains a list, each word in that list {t|presumptively|推定地（除非有相反理由）} has a “similar” meaning. See, e.g., Gustafson v. Alloyd Co., 513 U. S. 561, 576 (1995). A related canon, ejusdem generis teaches that general words following a list of specific words should usually be read {c|in light of|根据、参照} those specific words to mean something “similar.” See, e.g., Christopher v. SmithKline Beecham Corp., 567 U. S. ___, ___ (2012) (slip op., at 18). Applying these canons to §1519’s list of nouns, the term “tangible object” should refer to something similar to records or documents. A fish {c|does not spring to mind|不会立刻浮现在脑海中}—{s|nor does an antelope, a colonial farmhouse, a hydrofoil, or an oil derrick|nor 置于句首，倒装：……也不会}. All are “objects” that are “tangible.” But {s|who wouldn’t raise an eyebrow if|修辞问句：谁不会觉得奇怪呢？（raise an eyebrow：挑眉，表示惊讶、怀疑）} a neighbor, when asked to identify something similar to a “record” or “document,” said “crocodile”?",
"zh": "先看名词。第 1519 条所指的是“任何记录、文件或有形物品”。观其伴而知其义准则告诉我们，法律中列有一串词语时，推定其中每个词的含义都是“相似的”。参见古斯塔夫森诉阿洛伊德公司案，《美国判例汇编》第 513 卷第 561 页，第 576 页（1995 年）。与之相关的同类规则告诉我们，跟在一串具体词语之后的概括性词语，通常应当参照这些具体词语，理解为指“相似的”东西。参见克里斯托弗诉史克必成公司案，第 567 卷（2012 年）（单行本第 18 页）。把这两条准则用于第 1519 条的名词列表，“有形物品”一词应当指与记录或文件相似的东西。鱼不会浮现在人们的脑海中——羚羊、殖民时期的农舍、水翼船或者石油钻塔也不会。它们都是“有形的”“物品”。但是，如果问邻居什么东西与“记录”或“文件”相似，邻居回答“鳄鱼”，谁不会觉得奇怪呢？",
"notes": [
("结构", [
  ("第三句", "The noscitur a sociis canon instructs that when a statute contains a list（时间状语）, each word in that list presumptively has a “similar” meaning"),
  ("第五句", "A related canon, ejusdem generis（同位语）teaches that general words following a list of specific words should usually be read in light of those specific words to mean something “similar.”"),
  ("末句", "who wouldn’t raise an eyebrow if a neighbor, when asked to identify something similar to a “record” or “document,” said “crocodile”?"),
]),
("勘误", "原文 «A related canon, ejusdem generis teaches that …» 中，同位语 ejusdem generis 后面按规范应有逗号（«A related canon, ejusdem generis, teaches …»），对比多数意见 ¶38 的写法 «A canon related to noscitur a sociis, ejusdem generis, counsels»。这是判决书原文的标点疏漏，讲义照录。"),
("术语", "«presumptively»（推定地）在法律英语里表示“在没有相反理由时就这样认定”，名词 «presumption»（推定）：«presumption of innocence»（无罪推定）。Alito 用这个词说明两条准则只是“推定”，可以被其他理由推翻，这为他下一段承认“这种读法有缺点”埋下伏笔。"),
("句式", "«Start with the nouns.» 是祈使句，用来开启分点论证，后面依次是 «Next, consider …»（¶51）、«Finally, …»（¶53）。英文写作中按 Start with / Next / Finally 组织论点，层次清楚，问答题里可以直接借用。"),
("词汇", "Alito 列举的“东西”都很奇特：«antelope»（羚羊）、«colonial farmhouse»（殖民时期的农舍）、«hydrofoil»（水翼船）、«oil derrick»（石油钻塔）、«crocodile»（鳄鱼）。用离谱的例子说明“有形物品”如果包括一切，会多么荒唐，是一种归谬式修辞。Kagan 在 ¶65 用同样的“邻居”和“鳄鱼”反过来回敬他。"),
("搭配", "«spring to mind»（立刻浮现在脑海）、«raise an eyebrow»（表示惊讶或怀疑）、«in light of»（根据、参照）、«identify something similar to»（举出与……相似的东西）。"),
]
},
{
"n": 49,
"en": "This reading, {s|of course|插入语：当然（主动承认弱点）}, {c|has its shortcomings|有其缺点}. For instance, this is an {c|imperfect ejusdem generis case|不完全符合同类规则的情形} because “record” and “document” are themselves quite general. And there is a risk that “tangible object” {g|may be made superfluous|被动：可能被弄成多余的}—what is similar to a “record” or “document” {s|but yet is not one|但又不是记录或文件的东西（one 代替 a record or document）}? An e-mail, however, could be such a thing. See United States Sentencing Commission, Guidelines Manual §2J1.2 and comment. (Nov. 2003) (reading “records, documents, or tangible objects” to “includ[e]” what is found on “magnetic, optical, digital, other electronic, or other storage mediums or devices”). An e-mail, {c|after all|毕竟}, might not be a “document” if, as was “traditionally” so, a document was a “piece of paper with information on it,” not “information stored on a computer, electronic storage device, or any other medium.” Black’s Law Dictionary 587–588 (10th ed. 2014). E-mails might also not be “records” if records are limited to “minutes” or other formal writings “designed to {c|memorialize [past] events|记录（过去的）事件（memorialize：以书面形式记录）}.” {l|Id.|同上（指上文的《布莱克法律词典》）}, at 1465. A hard drive, however, is tangible and can contain files that are {c|precisely akin to|恰恰类似于} even these narrow definitions. Both “record” and “document” can be read more expansively, but adding “tangible object” to §1519 would {c|ensure beyond question that|确保毫无疑问地……} electronic files are included.",
"zh": "当然，这种读法也有其缺点。例如，本案并不是一个完全符合同类规则的情形，因为“记录”和“文件”本身就相当概括。而且，“有形物品”有可能被弄成多余的——什么东西与“记录”或“文件”相似，却又不是记录或文件呢？不过，电子邮件可能就是这样的东西。参见美国量刑委员会《量刑指南手册》第 2J1.2 节及评注（2003 年 11 月）（把“记录、文件或有形物品”理解为“包括”存储在“磁性、光学、数字、其他电子或其他存储介质或设备”上的内容）。毕竟，如果像“传统上”那样，把文件理解为“载有信息的纸张”，而不是“存储在电脑、电子存储设备或其他任何介质上的信息”，那么电子邮件就可能不是“文件”。《布莱克法律词典》第 587–588 页（第 10 版，2014 年）。如果记录仅限于“会议记录”或其他“旨在记录（过去）事件”的正式书面材料，电子邮件也可能不是“记录”。同上，第 1465 页。然而，硬盘是有形的，而且可以存储与即便是这些狭义定义也恰恰相符的文件。“记录”和“文件”都可以作较宽的解读，但在第 1519 条中加上“有形物品”，就能确保电子文件毫无疑问地被包括在内。",
"notes": [
("结构", [
  ("第三句", "there is a risk that “tangible object” may be made superfluous—what is similar to a “record” or “document” but yet is not one?（破折号后用设问说明风险）"),
  ("第六句", "An e-mail might not be a “document” if, as was “traditionally” so, a document was a “piece of paper …,” not “information stored on …”"),
  ("末句", "Both “record” and “document” can be read more expansively, but adding “tangible object” to §1519 would ensure beyond question that electronic files are included"),
]),
("句式", "«This reading, of course, has its shortcomings.» 是主动承认己方论证弱点的写法，再逐一回应，比回避弱点更有说服力。英文论证中常见的类似开头有 «Admittedly, …»、«To be sure, …»（¶50）、«This argument is not without difficulty»。"),
("法理", "Alito 发现了自己读法的一个漏洞：如果 tangible object 只能指“与记录、文件相似但又不是记录、文件的东西”，那它还剩下什么？他的回答是：电子邮件、硬盘里的电子文件。按传统定义，文件是“载有信息的纸张”，电子文件不一定算；加上 tangible object 就能确保把它们包括进来。这样 tangible object 就有了独立的作用，不会成为多余。"),
("词汇", "«memorialize» 在法律英语中意为“以书面形式记录下来”（不是“纪念”）：«memorialize the agreement in writing»（把协议写成书面形式）。«minutes»（会议记录）作此义时总用复数。"),
("搭配", "«be akin to»（类似于）、«after all»（毕竟）、«beyond question»（毫无疑问）、«read sth expansively»（对……作宽泛解读）。"),
("语法", "«as was “traditionally” so» 是插入的方式状语从句，as 代替前面整个命题（文件是载有信息的纸张），意为“正如传统上那样”。这种 «as is / was so» 的用法在正式文本中常见：«as is often the case»（正如通常那样）。"),
]
},
{
"n": 50,
"en": "{s|To be sure|诚然、当然（承认对方观点的一部分）}, “tangible object” presumably can capture more than just e-mails; Congress enacts “{t|catchall[s]|兜底条款}” for “{c|known unknowns|已知的未知（知道会有、但想不到具体是什么的东西）}.” Republic of Iraq v. Beaty, 556 U. S. 848, 860 (2009). But where noscitur a sociis and ejusdem generis apply, “known unknowns” should be similar to {c|known knowns|已知的已知（已经列出来的东西）}, {l|i.e.|即}, here, records and documents. {s|This is especially true because|这一点尤其如此，因为……} reading “tangible object” too broadly could {c|render “record” and “document” superfluous|使“记录”和“文件”成为多余}.",
"zh": "诚然，“有形物品”想必可以涵盖的不只是电子邮件；国会制定“兜底条款”，就是为了应对“已知的未知”。伊拉克共和国诉比蒂案，《美国判例汇编》第 556 卷第 848 页，第 860 页（2009 年）。但是，在观其伴而知其义和同类规则适用的场合，“已知的未知”应当与“已知的已知”——在本案中就是记录和文件——相似。这一点尤其如此，因为对“有形物品”作过宽的解读，可能使“记录”和“文件”成为多余。",
"notes": [
("词汇", "«known unknowns»（已知的未知）这个说法因 2002 年美国国防部长拉姆斯菲尔德的一段话而广为人知：有些事我们知道自己知道（known knowns），有些事我们知道自己不知道（known unknowns），还有些事我们不知道自己不知道（unknown unknowns）。最高法院在 Beaty 案中借用它说明兜底条款的作用，Alito 和 Kagan（¶65 讲解）都引用了这句话，却得出相反结论。"),
("术语", "«catchall»（兜底条款）指在列举之后概括其他情形的条款，如 «or other object»、«or otherwise»。引文中的 «catchall[s]» 是法院把原文单数改为复数。兜底条款的范围多大，正是同类规则要回答的问题。"),
("句式", "«To be sure, A; … But B.» 是先让步、后转折的经典结构（与 ¶42 的 «True, …. But …» 相同）。«This is especially true because …» 用来加强论点，问答题中很好用。"),
("法理", "Alito 的推理：兜底条款确实是为了涵盖立法者没有想到的东西，但适用同类规则时，这些“没想到的东西”应当与已经列出的东西同类。反对意见则认为，兜底条款的意义恰恰在于涵盖那些不会“浮现在脑海中”的东西，所以不该用“像不像记录”来限制它。"),
]
},
{
"n": 51,
"en": "{s|Next, consider §1519’s list of verbs|祈使句：接着看动词列表（分点论证的第二点）}: “alters, destroys, mutilates, conceals, covers up, falsifies, or makes a false entry in.” Although many of those verbs could apply to nouns {c|as far-flung as|像……那样相去甚远的} salamanders, satellites, or sand dunes, the last phrase in the list—“makes a false entry in”—{c|makes no sense outside of|在……之外讲不通} {t|filekeeping|文档保管、档案记录}. {s|How does one make a false entry in a fish?|修辞问句：怎么能在一条鱼里作虚假记载？} “Alters” and especially “falsifies” are also {c|closely associated with|与……密切相关} filekeeping. {s|Not one of the verbs, moreover, cannot be applied to filekeeping|双重否定：没有一个动词不能用于文档保管 = 所有动词都能用于文档保管}—certainly not in the way that “makes a false entry in” is always {c|inconsistent with the aquatic|与水中之物不相容（aquatic 名词化：水生的东西，戏指鱼）}.",
"zh": "接着看第 1519 条的动词列表：“变造、毁灭、毁损、隐匿、掩盖、伪造，或者在……中作虚假记载”。虽然其中许多动词可以用于蝾螈、卫星、沙丘这类相去甚远的名词，但列表中的最后一个短语——“在……中作虚假记载”——离开文档保管就讲不通。怎么能在一条鱼里作虚假记载呢？“变造”尤其是“伪造”也与文档保管密切相关。而且，这些动词没有一个不能用于文档保管——至少不会像“在……中作虚假记载”总是与水中之物格格不入那样。",
"notes": [
("结构", [
  ("第二句", "Although many of those verbs could apply to nouns as far-flung as salamanders, satellites, or sand dunes（让步）, the last phrase in the list—“makes a false entry in”—makes no sense outside of filekeeping（主句）"),
  ("末句", "Not one of the verbs, moreover, cannot be applied to filekeeping—certainly not in the way that “makes a false entry in” is always inconsistent with the aquatic"),
]),
("语法", "«Not one of the verbs … cannot be applied to filekeeping» 是双重否定，等于“每个动词都能用于文档保管”。破折号后的 «certainly not in the way that …» 补充说：没有哪个动词会像 make a false entry in 不能用于鱼那样不能用于文档。双重否定加补充，是这一段最难的句子，翻译时要先理顺逻辑。"),
("词汇", "Alito 又用了一串押头韵的例子：«salamanders, satellites, or sand dunes»（蝾螈、卫星、沙丘），都以 s 开头。«the aquatic» 是形容词名词化，戏指“水里的东西”。这种幽默和头韵是美国最高法院判决书常见的修辞，阅读时可以体会，翻译时不必强求保留。"),
("句式", "«How does one make a false entry in a fish?» 是本案最常被引用的一句话，一个修辞问句就点出了政府读法的荒谬。写英文论证时，适当用修辞问句可以加强语气，但正式文书中不宜多用。"),
("搭配", "«make no sense»（讲不通、没有意义）、«be closely associated with»（与……密切相关）、«be inconsistent with»（与……不一致、不相容）、«as far-flung as»（像……那样相距甚远的）。"),
("法理", "Alito 的动词论证与多数意见 ¶36 相同，但更进一步：不仅 falsify、make a false entry in 指向记录，其余动词也都“可以”用于记录。所以从动词看，名词所属的类别是“文档”。Kagan 在 ¶63 反驳：alter、destroy、conceal 显然也能用于鱼，不能因为最后两个动词就缩小名词的范围。"),
]
},
{
"n": 52,
"en": "{s|Again, the Government is not without a response|双重否定：政府也并非无话可说（= has a response）}. One can imagine Congress trying to write a law so broadly that not every verb {c|lines up with|与……对应、对得上} every noun. But failure to “line up” may suggest that something {c|has gone awry|出了差错} in one’s interpretation of a text. {s|Where, as here, each of a statute’s verbs applies to a certain category of nouns|where 引导条件；as here：如本案那样}, there is some reason to think that Congress {c|had that category in mind|心里想的是那一类}. Categories, of course, are often {t|underinclusive or overinclusive|涵盖不足或涵盖过度（立法分类的固有问题）}—§1519, for instance, applies to a bomb-threatening letter but not a bomb. But this does not mean that categories are not useful or that Congress does not enact them. See, e.g., Vance v. Bradley, 440 U. S. 93, 108–109 (1979). Here, focusing on the verbs, the category of nouns appears to be filekeeping. {s|This observation is not dispositive, but neither is it nothing|不是决定性的，但也不是毫无意义（neither 句首倒装）}. The Government also contends that §1519’s verbs {c|cut both ways|两头都说得通、对双方都有利有弊} because it is unnatural to apply “falsifies” to tangible objects, and that is certainly true. One does not falsify the outside casing of a hard drive, but one could falsify or alter data physically recorded on that hard drive.",
"zh": "政府对此也并非无话可说。可以想象，国会有意把一部法律写得非常宽泛，以至于并非每个动词都能与每个名词对上。但是，“对不上”可能表明，对文本的解释在某个地方出了差错。如果像本案这样，一部法律的每个动词都适用于某一类名词，就有理由认为国会心里想的就是那一类。当然，分类往往会涵盖不足或涵盖过度——例如，第 1519 条适用于一封以炸弹相威胁的信，却不适用于炸弹本身。但这并不意味着分类没有用处，或者国会不制定分类。参见万斯诉布拉德利案，《美国判例汇编》第 440 卷第 93 页，第 108–109 页（1979 年）。在本案中，着眼于动词，名词所属的类别似乎是文档保管。这一观察不是决定性的，但也不是毫无意义。政府还主张，第 1519 条的动词两头都说得通，因为把“伪造”用于有形物品是不自然的，这一点当然是对的。没有人会伪造硬盘的外壳，但人们可以伪造或变造实际记录在该硬盘上的数据。",
"notes": [
("结构", [
  ("第二句", "One can imagine Congress trying to write a law so broadly that not every verb lines up with every noun（so … that 结果状语）"),
  ("第四句", "Where, as here, each of a statute’s verbs applies to a certain category of nouns, there is some reason to think that Congress had that category in mind"),
]),
("句式", "«The Government is not without a response.»（政府并非无话可说。）是用双重否定委婉地引出对方的反驳。同一段末的 «This observation is not dispositive, but neither is it nothing.»（这一观察不是决定性的，但也不是毫无意义。）也是谨慎的权衡写法。Alito 全篇都在“承认弱点、再说明为什么仍然成立”，语气克制。"),
("术语", "«underinclusive / overinclusive»（涵盖不足 / 涵盖过度）是美国宪法审查和立法分类中常用的概念：一条规则总会漏掉一些本应包括的情形，也会包括一些本不该包括的情形。Alito 的例子是：第 1519 条管“以炸弹相威胁的信”（是记录），却不管“炸弹”（不是记录），这是分类的代价，但不能因此否定分类。"),
("搭配", "«line up with»（与……对上）、«go awry»（出差错）、«have sth in mind»（心里想着）、«cut both ways»（两头都说得通；对双方都有利有弊）、«one does not …, but one could …»（没人会……，但可以……）。"),
("词汇", "«awry» /əˈraɪ/ 意为“出错、歪斜”，常用 «go awry»（出问题）。«bomb-threatening letter» 是“以炸弹相威胁的信”，复合形容词中间用连字符，这是讲义整理原文时保留连字符的例子之一。"),
("法理", "Alito 回应政府的一个反驳：动词不搭配，也可能是国会故意写宽。他的回答是：如果所有动词都指向同一类名词，就“有理由”认为国会想的是那一类。这是一种概率性的推理，不是确定性的结论，所以他说这一点“不是决定性的”，要和名词、标题合起来看。"),
]
},
{
"n": 53,
"en": "Finally, my analysis {c|is influenced by|受到……的影响} §1519’s title: “Destruction, alteration, or falsification of records in Federal investigations and bankruptcy.” (Emphasis added.) This too {c|points toward|指向} filekeeping, not fish. Titles can be useful devices to resolve “‘doubt about the meaning of a statute.’” Porter v. Nussle, 534 U. S. 516, 527–528 (2002) (quoting Almendarez-Torres v. United States, 523 U. S. 224, 234 (1998)); see also Lawson v. FMR LLC, 571 U. S. ___, ___–___ (2014) (SOTOMAYOR, J., dissenting) (slip op., at 4–6). The title is especially valuable here because it {c|reinforces|加强、印证} what the text’s nouns and verbs independently suggest—that {s|no matter how other statutes might be read|无论其他法律怎样解释（让步状语）}, this particular one does not cover every noun in the universe {c|with tangible form|具有有形形态的}.",
"zh": "最后，我的分析受到第 1519 条标题的影响：“在联邦调查和破产案件中毁灭、变造或伪造记录”。（着重号为本人所加。）这一标题同样指向文档保管，而不是鱼。标题可以是解决“‘对法律含义的疑问’”的有用工具。波特诉纳斯尔案，《美国判例汇编》第 534 卷第 516 页，第 527–528 页（2002 年）（引用阿尔门达雷斯—托雷斯诉美国案，第 523 卷第 224 页，第 234 页（1998 年））；另见劳森诉 FMR 公司案，第 571 卷（2014 年）（索托马约尔大法官的反对意见）（单行本第 4–6 页）。本案中标题尤其有价值，因为它印证了法条的名词和动词各自所显示的意思——无论其他法律怎样解释，这一条并不涵盖世间一切具有有形形态的名词。",
"notes": [
("术语", "«(Emphasis added.)» 这里是 Alito 自己加的着重号：他把标题中的 records 排成斜体，强调标题只讲“记录”。在协同意见里，“本院”要改成“本人”，因为这只是一位大法官的意见。"),
("术语", "引注中 «(SOTOMAYOR, J., dissenting)» 表示所引的是 Lawson 案中 Sotomayor 大法官的反对意见。引用反对意见作为依据并不常见，因为反对意见不具有先例效力，只有说服力（«persuasive authority»）。"),
("搭配", "«be influenced by»（受……影响）、«point toward»（指向）、«reinforce what … suggest»（印证……所显示的）、«no matter how …»（无论怎样……）。"),
("语法", "«resolve “‘doubt about the meaning of a statute.’”» 中有双层引号：外层是 Alito 引用 Porter 案，内层是 Porter 案引用 Almendarez-Torres 案。这和 ¶28 的 «internal quotation marks omitted»（省略内层引号）正好相反：Alito 选择保留内层引号。"),
("法理", "Alito 与多数意见都用标题，但定位不同：多数意见把标题列为第一条“线索”（¶28），Alito 把它放在最后，只作为印证。Kagan 抓住多数意见“从标题开始分析”这一点大力反驳（¶60）。从论证策略看，Alito 的安排更稳妥：标题只能帮助解决疑义，不能单独决定含义。"),
]
},
{
"n": 54,
"en": "Titles, of course, are also not dispositive. Here, {s|if the list of nouns did not already suggest that|与现在事实相反的虚拟语气：假如名词列表本身没有显示……} “tangible object” should mean something similar to records or documents, especially when read {c|in conjunction with|连同、结合} §1519’s {c|peculiar list of verbs|特别的动词列表} with their focus on filekeeping, then the title would not be enough {c|on its own|单独}. In conjunction with those other two textual features, however, the Government’s argument, {s|though colorable|虽然表面上说得通（colorable：貌似有理的）}, becomes {c|too implausible to accept|太不可信而无法接受（too … to …）}. See, e.g., Washington State Dept. of Social and Health Servs. v. Guardianship Estate of Keffeler, 537 U. S. 371, 384–385 (2003) (focusing on the “product of [two] canons of construction” which was “confirmed” by other interpretative evidence); cf. Al-Adahi v. Obama, 613 F. 3d 1102, 1105–1106 ({t|CADC|哥伦比亚特区巡回上诉法院} 2010) ({c|aggregating evidence|综合证据}).",
"zh": "当然，标题也不是决定性的。在本案中，如果名词列表本身没有显示“有形物品”应当指与记录或文件相似的东西——尤其是结合第 1519 条那个侧重于文档保管的特别动词列表来读——那么仅凭标题是不够的。然而，结合另外两个文本特征，政府的论点虽然表面上说得通，却变得太不可信而无法接受。参见华盛顿州社会和卫生服务部诉凯弗勒监护财产案，《美国判例汇编》第 537 卷第 371 页，第 384–385 页（2003 年）（着眼于“［两条］解释准则的综合结果”，该结果又得到其他解释性证据的“证实”）；参照阿达希诉奥巴马案，《联邦判例汇编》第三辑第 613 卷第 1102 页，第 1105–1106 页（哥伦比亚特区巡回上诉法院 2010 年）（综合证据）。",
"notes": [
("结构", [
  ("第二句条件", "if the list of nouns did not already suggest that “tangible object” should mean something similar to records or documents, especially when read in conjunction with §1519’s peculiar list of verbs with their focus on filekeeping"),
  ("第二句主句", "then the title would not be enough on its own"),
  ("第三句", "In conjunction with those other two textual features, however, the Government’s argument, though colorable, becomes too implausible to accept"),
]),
("术语", "«colorable» 意为“表面上说得通的、貌似有理的”，与 colour（外观、名义）同源：«colorable argument»（表面上说得通的论点、有一定道理的主张），«colorable claim»（表面上成立的请求）。Alito 承认政府的论点“说得通”，只是结合三个特征后“太不可信”。这种措辞体现了协同意见的克制。"),
("语法", "«if … did not already suggest …, then the title would not be enough» 是与现在事实相反的虚拟语气：事实是名词列表“已经显示了”，所以标题“足以”起印证作用。用虚拟语气说明标题本身的分量有限，是一种严谨的写法。"),
("搭配", "«in conjunction with»（结合、连同）、«on its own»（单独地）、«too implausible to accept»（太不可信而无法接受）、«aggregate evidence»（综合证据）、«the product of two canons»（两条准则的综合结果）。"),
("术语", "«CADC» 是哥伦比亚特区巡回上诉法院（United States Court of Appeals for the District of Columbia Circuit）的引注缩写。Al-Adahi v. Obama 是关塔那摩被拘留者的人身保护令案件，法院在其中强调应当综合全部证据，而不是逐项孤立地评估。Alito 借用它说明自己“合起来看”的方法。"),
("法理", "到这里可以把 Alito 与 Ginsburg 的差别归纳为两点：① 理由范围：Alito 只用文本内的三个特征（名词、动词、标题），不用立法背景、条文位置、避免冗余和宽大原则；② 结论措辞：Alito 说 tangible object 是“与记录、文件相似的东西”，Ginsburg 说是“用于记录或保存信息的物品”。写问答题比较两份意见时，从这两点切入最清楚。"),
]
},
]
},
{
"id": "kagan1",
"kicker": "反对意见 · 引言与 I",
"title": "Kagan：“有形物品”就是有形的物品",
"range": "¶55–¶59",
"intro": "Kagan 大法官代表四位大法官写的反对意见，文风鲜明，论证有力，是美国最高法院近年最常被引用的反对意见之一。引言先亮出结论：tangible object 的含义“宽泛，但清楚”。第 I 部分从文本出发，依次用通常含义、周围的词语和刑事政策来支持字面解释。",
"paras": [
{
"n": 55,
"en": "A criminal law, 18 U. S. C. §1519, prohibits {c|tampering with|篡改、毁坏} “any record, document, or tangible object” {c|in an attempt to|企图、为了} obstruct a federal investigation. This case {c|raises the question whether|提出了……的问题} the term “tangible object” means the same thing in §1519 as it means in everyday language—any object {c|capable of being touched|可以触摸的}. {s|The answer should be easy: Yes.|答案应当很简单：是。（先亮结论）} The term “tangible object” is {s|broad, but clear|宽泛，但清楚（全篇的核心论点：宽泛 ≠ 含糊）}. Throughout the U. S. Code and many States’ laws, it {c|invariably|一律、总是} covers physical objects of all kinds. And in §1519, context {c|confirms what bare text says|印证了光看文字就能得出的含义}: All the words surrounding “tangible object” show that Congress meant the term to have a wide range. That fits with Congress’s {c|evident purpose|明显的目的} in enacting §1519: to punish those who alter or destroy physical evidence—any physical evidence—with the intent of {c|thwarting federal law enforcement|阻挠联邦执法}.",
"zh": "一部刑事法律——《美国法典》第 18 编第 1519 条——禁止为妨碍联邦调查而篡改“任何记录、文件或有形物品”。本案提出的问题是：“有形物品”一词在第 1519 条中的含义，是否与它在日常语言中的含义相同，即任何可以触摸的物品。答案应当很简单：是。“有形物品”一词宽泛，但清楚。在整部《美国法典》和许多州的法律中，它一律涵盖各种各样的实物。而在第 1519 条中，语境印证了单看文字就能得出的含义：“有形物品”周围的所有词语都表明，国会有意让这一用语具有宽泛的范围。这也符合国会制定第 1519 条的明显目的：惩罚那些意图阻挠联邦执法而变造或毁灭物证——任何物证——的人。",
"notes": [
("结构", [
  ("第二句", "This case raises the question whether the term “tangible object” means the same thing in §1519 as it means in everyday language—any object capable of being touched"),
  ("第六句", "And in §1519, context confirms what bare text says: All the words surrounding “tangible object” show that Congress meant the term to have a wide range"),
  ("末句", "That fits with Congress’s evident purpose in enacting §1519: to punish those who alter or destroy physical evidence—any physical evidence—with the intent of thwarting federal law enforcement"),
]),
("句式", "«The answer should be easy: Yes.» 开门见山、斩钉截铁，是 Kagan 文风的典型。«broad, but clear»（宽泛，但清楚）是全篇的核心论点，在 ¶64 又以 «Section 1519 is very broad. It is also very clear.» 再次出现。写英文问答题概括反对意见时，可以直接用这四个字。"),
("句式", "«physical evidence—any physical evidence—» 用破折号重复并加强，强调“任何”物证都包括在内。这种重复强调的写法在演讲式文风中常见。"),
("法理", "Kagan 也用“语境”和“立法目的”，但得出相反结论：周围的词（any、一长串动词）显示国会想写宽；立法目的是惩罚毁灭证据，鱼也是证据。可见文本、语境、目的这些解释工具本身并不自动导向某一结论，关键在于怎样界定“语境”和“目的”。"),
("搭配", "«raise the question whether»（提出……的问题）、«tamper with»（篡改）、«in an attempt to»（企图）、«thwart»（阻挠）、«meant the term to have a wide range»（有意使该用语范围宽泛）。"),
("词汇", "«bare text»（光秃秃的文字、单纯的文本）与 context（语境）相对。«invariably»（无一例外地、一律）语气很强，Kagan 用它强调各地法律中 tangible object 从来都指一切实物。"),
]
},
{
"n": 56,
"en": "The plurality instead interprets “tangible object” to cover “only objects one can use to record or preserve information.” {l|Ante|拉丁语“在前”，指本判决书前文，此处指相对多数意见}, at 7. The concurring opinion similarly, {s|if more vaguely|if 引导让步：虽然更含糊些}, contends that “tangible object” should refer to “something similar to records or documents”—and shouldn’t include colonial farmhouses, crocodiles, or fish. Ante, at 1 (ALITO, J., concurring in judgment). In my view, {c|conventional tools of statutory construction|常规的制定法解释工具} all lead to a more conventional result: {s|A “tangible object” is an object that’s tangible|同义反复的修辞：有形物品就是有形的物品}. I would apply the statute that Congress enacted and {t|affirm the judgment below|维持原判（below：下级法院的）}.",
"zh": "相对多数意见则把“有形物品”解释为只涵盖“可以用来记录或保存信息的物品”。见前文第 7 页。协同意见也同样（虽然更含糊些）主张，“有形物品”应当指“与记录或文件相似的东西”——而不应包括殖民时期的农舍、鳄鱼或鱼。见前文第 1 页（阿利托大法官协同判决结果的意见）。在我看来，常规的制定法解释工具都会导向一个更常规的结果：“有形物品”就是有形的物品。我会适用国会所制定的法律，维持原判。",
"notes": [
("拉丁", "«Ante»（在前）与 ¶41 讲过的 «post»（在后）相对：反对意见写在最后，引用前面的相对多数意见和协同意见时用 «ante, at 7»（见前文第 7 页）。同一判决书内，各意见都按自己的页码编号，所以 ante, at 7 指相对多数意见第 7 页，ante, at 1 (ALITO, J., …) 指协同意见第 1 页。"),
("句式", "«A “tangible object” is an object that’s tangible.»（有形物品就是有形的物品。）是故意的同义反复，用最朴素的说法讽刺对方把简单问题复杂化。注意 Kagan 在正式判决书里用了缩写 that’s，这在最高法院判决书中并不多见，体现了她口语化、有感染力的文风。"),
("语法", "«similarly, if more vaguely, contends» 中的 «if more vaguely» 是 if 引导的省略让步，意为“虽然更含糊些”。这种 «if + 形容词 / 副词» 的插入在正式英语中常见：«a useful, if imperfect, tool»（一个有用但不完美的工具）。"),
("术语", "«affirm the judgment below»（维持下级法院的判决）：below 指下级法院，«the court below»（原审法院）、«the decision below»（原判）。反对意见的结论用 «I would affirm»（我会维持），虚拟语气，因为这不是法院的判决。"),
("句式", "«conventional tools … lead to a more conventional result» 用同一个词 conventional 前后呼应：常规的工具得出常规的结果，暗示多数意见用常规工具得出了反常的结果。这种文字游戏和 Ginsburg 的海洋比喻一样，是判决书修辞的一部分。"),
]
},
{
"n": 57,
"en": "While the plurality starts its analysis with §1519’s heading, see ante, at 10 (“We note first §1519’s caption”), I would begin with §1519’s text. {s|When Congress has not supplied a definition, we generally give a statutory term its ordinary meaning|法律没有定义时，按通常含义理解（文义解释的基本规则）}. See, e.g., Schindler Elevator Corp. v. United States {l|ex rel.|拉丁语 ex relatione 的缩写：依……的告发（用于由私人代表政府提起的诉讼）} Kirk, 563 U. S. ___, ___ (2011) (slip op., at 5). {s|As the plurality must acknowledge|正如相对多数意见也不得不承认的}, the ordinary meaning of “tangible object” is “a discrete thing that possesses physical form.” Ante, at 7 ({c|punctuation and citation omitted|省略了标点与引注}). A fish is, {c|of course|当然}, a discrete thing that possesses physical form. {s|See generally|引注信号词：概括地参见（提供背景资料）} Dr. Seuss, One Fish Two Fish Red Fish Blue Fish (1960). So the ordinary meaning of the term “tangible object” in §1519, {s|as no one here disputes|插入语：正如本案中无人争议的那样}, covers fish (including too-small red grouper).",
"zh": "相对多数意见从第 1519 条的标题开始分析，见前文第 10 页（“我们首先注意到第 1519 条的标题”），而我会从第 1519 条的文本开始。国会没有提供定义时，我们一般赋予法律用语以其通常含义。参见辛德勒电梯公司诉美国（依柯克告发）案，《美国判例汇编》第 563 卷（2011 年）（单行本第 5 页）。正如相对多数意见也不得不承认的，“有形物品”的通常含义是“具有物理形态的独立物品”。见前文第 7 页（省略标点与引注）。鱼当然是具有物理形态的独立物品。概括地参见苏斯博士：《一条鱼两条鱼红色的鱼蓝色的鱼》（1960 年）。所以，正如本案中无人争议的那样，第 1519 条中“有形物品”一词的通常含义涵盖鱼（包括过小的红石斑鱼）。",
"notes": [
("句式", "«While the plurality starts …, I would begin with …» 用 while 引出对比：对方从标题开始，我从文本开始。Kagan 借此暗示多数意见的分析顺序本身就有问题（¶60 展开）。写比较类问答题时，«While A …, B …» 是最常用的对比句式。"),
("术语", "«ex rel.»（ex relatione，依……的告发）出现在案名中，表示诉讼由私人以政府名义提起，常见于《虚假申报法》（«False Claims Act»）下的“公益代位诉讼”（«qui tam action»）：私人告发者（relator）代表美国起诉，胜诉后分得部分赔偿。«United States ex rel. Kirk» 即“美国（依柯克告发）”。"),
("词汇", "Kagan 在最高法院判决书里引用了苏斯博士的儿童绘本《一条鱼两条鱼红色的鱼蓝色的鱼》（«One Fish Two Fish Red Fish Blue Fish»），并用 «See generally»（概括地参见）这个正式的引注信号词，形成强烈的幽默反差。这是本案最出名的细节之一，说明判决书也可以有个性和趣味。"),
("搭配", "«give a statutory term its ordinary meaning»（赋予法律用语通常含义，与 ¶16 相同）、«supply a definition»（提供定义）、«as no one here disputes»（正如无人争议）、«punctuation and citation omitted»（省略标点与引注）。"),
("法理", "这一段是文本主义（«textualism»）的标准推理：法律没有定义 → 用通常含义 → 通常含义包括鱼 → 结论。Kagan 抓住一个关键事实：连多数意见也承认 tangible object 的“通常含义”包括鱼（¶22），争议只在于要不要因语境而偏离通常含义。"),
]
},
{
"n": 58,
"en": "Begin with the way the surrounding words in §1519 {c|reinforce the breadth of|加强……的宽度} the term at issue. Section 1519 refers to “any” tangible object, thus indicating ({c|in line with|与……一致} that word’s plain meaning) a tangible object “{c|of whatever kind|任何种类的}.” Webster’s Third New International Dictionary 97 (2002). This Court {c|has time and again recognized|一再承认} that “any” has “an expansive meaning,” bringing {c|within a statute’s reach|纳入法律的适用范围} all types of the item (here, “tangible object”) to which the law refers. Department of Housing and Urban Development v. Rucker, 535 U. S. 125, 131 (2002); see, e.g., Republic of Iraq v. Beaty, 556 U. S. 848, 856 (2009); Ali v. Federal Bureau of Prisons, 552 U. S. 214, 219–220 (2008). And the adjacent {c|laundry list of|一长串（laundry list：洗衣单，比喻冗长的清单）} verbs in §1519 (“alters, destroys, mutilates, conceals, covers up, falsifies, or makes a false entry”) further shows that Congress wrote a statute with a wide scope. Those words are supposed to ensure—{s|just as “tangible object” is meant to|插入：正如“有形物品”也意在如此}—that §1519 covers {c|the whole world of evidence-tampering, in all its prodigious variety|篡改证据的整个世界，形形色色、无所不包}. See United States v. Rodgers, 466 U. S. 475, 480 (1984) (rejecting a “narrow, technical definition” of a statutory term when it “{c|clashes strongly|严重冲突（clash with：与……冲突）}” with “sweeping” language in the same sentence).",
"zh": "先看第 1519 条中周围的词语是怎样加强争议用语的宽度的。第 1519 条所指的是“任何”有形物品，这就表明（与该词的通常含义一致）是“任何种类的”有形物品。《韦氏第三版新国际词典》第 97 页（2002 年）。本院一再承认，“任何”一词具有“扩张性的含义”，会把法律所指事物（本案中是“有形物品”）的所有种类都纳入法律的适用范围。住房与城市发展部诉鲁克案，《美国判例汇编》第 535 卷第 125 页，第 131 页（2002 年）；另参见伊拉克共和国诉比蒂案，第 556 卷第 848 页，第 856 页（2009 年）；阿里诉联邦监狱局案，第 552 卷第 214 页，第 219–220 页（2008 年）。而第 1519 条中紧挨着的那一长串动词（“变造、毁灭、毁损、隐匿、掩盖、伪造，或者作虚假记载”），进一步表明国会写的是一条适用范围宽泛的法律。这些词语——正如“有形物品”一样——意在确保第 1519 条涵盖篡改证据的整个领域，形形色色，无所不包。见美国诉罗杰斯案，第 466 卷第 475 页，第 480 页（1984 年）（某一法律用语的“狭窄、技术性的定义”与同一句中“全面”的措辞“严重冲突”时，拒绝采用这种定义）。",
"notes": [
("结构", [
  ("第二句", "Section 1519 refers to “any” tangible object, thus indicating (in line with that word’s plain meaning) a tangible object “of whatever kind.”"),
  ("第三句", "This Court has time and again recognized that “any” has “an expansive meaning,” bringing within a statute’s reach all types of the item … to which the law refers"),
  ("第五句", "Those words are supposed to ensure—just as “tangible object” is meant to—that §1519 covers the whole world of evidence-tampering"),
]),
("法理", "Kagan 抓住 «any» 一词：最高法院多次说过 any 有“扩张性的含义”。这正是多数意见 ¶34 预先回应的一点——Gustafson 案的列举也以 any 开头，照样作了限缩。两份意见对 any 的分量判断不同：Kagan 认为 any 加强了宽度，Ginsburg 认为 any 挡不住并列词语的限缩作用。"),
("词汇", "«laundry list»（洗衣单）比喻“一长串、冗长的清单”，带一点贬义或戏谑。«prodigious»（巨大的、惊人的）、«in all its prodigious variety»（形形色色、无所不包）。«evidence-tampering» 是复合名词，连字符保留（讲义整理原文时就是这样判断的，见 sources/L100.md 说明）。"),
("句式", "«Begin with …» 和 Alito 的 «Start with …» 一样，是分点论证的开头。«Those words are supposed to ensure—just as “tangible object” is meant to—that …» 把比较插在动词和宾语从句之间，破折号隔开，读的时候先跳过插入语，理顺主干。"),
("搭配", "«time and again»（一再、反复）、«in line with»（与……一致）、«bring within a statute’s reach»（纳入法律的适用范围）、«clash with»（与……冲突）。"),
("术语", "引注中的分号：«Rucker, 535 U. S. 125, 131 (2002); see, e.g., Beaty, …; Ali, …» 用分号把多个引注隔开。第一个直接支持论点（无信号词），后面用 «see, e.g.,»（参见，例如）列举更多例子。这是美国判决书 string cite 的标准格式（参看 ¶23 讲解）。"),
]
},
{
"n": 59,
"en": "As Congress recognized in using a broad term, {s|giving immunity to those who destroy non-documentary evidence has no sensible basis in penal policy|动名词短语作主语：给……豁免，在刑事政策上没有合理依据}. A person who hides a murder victim’s body is {s|no less culpable than|no less … than：与……同样（可责），不比……轻} one who burns the victim’s diary. A fisherman, like John Yates, who dumps undersized fish to avoid a fine is no less {t|blameworthy|应受谴责的、有过错的} than one who shreds his vessel’s {t|catch log|渔获日志} for the same reason. Congress thus treated both offenders in the same way. It understood, in enacting §1519, that {s|destroying evidence is destroying evidence|同义反复：毁灭证据就是毁灭证据}, whether or not that evidence takes documentary form.",
"zh": "正如国会在使用一个宽泛的用语时所认识到的，对毁灭非文件类证据的人给予豁免，在刑事政策上没有任何合理依据。藏匿谋杀被害人尸体的人，其可责程度丝毫不亚于烧毁被害人日记的人。像约翰·耶茨这样为逃避罚款而倒掉尺寸不足的鱼的渔民，其应受谴责的程度也丝毫不亚于出于同样原因粉碎渔船渔获日志的人。因此，国会对这两种行为人一视同仁。它在制定第 1519 条时就认识到，毁灭证据就是毁灭证据，无论该证据是否采取文件的形式。",
"notes": [
("句式", "«no less … than» 意为“与……同样，不比……差 / 轻”，注意它是肯定意思：«A is no less culpable than B» = A 和 B 同样可责。区分 «no more … than»（与……同样不）：«He is no more a lawyer than I am»（他和我一样不是律师）。这一对是阅读和翻译中的难点。"),
("术语", "«culpable»（可归责的、有罪过的）与 «blameworthy»（应受谴责的）同义，刑法上 «culpability» 指罪责、可责性。«penal policy»（刑事政策）指国家运用刑罚的目的与原则。Kagan 从刑事政策的角度论证：同样是毁灭证据，不应因证据的形式（文件还是实物）而区别对待。"),
("句式", "«destroying evidence is destroying evidence» 与 ¶56 的 «A “tangible object” is an object that’s tangible» 一样是同义反复，强调“本质相同，不应区别对待”。英语中这种句式很常见：«A contract is a contract»（合同就是合同）、«Business is business»。"),
("法理", "这是反对意见最有力的论点之一：藏尸体和烧日记，扔鱼和粉碎渔获日志，在妨碍司法上性质相同。按多数意见的读法，第 1519 条只管烧日记、粉碎日志，不管藏尸体、扔鱼，这在刑事政策上说不通。多数意见在脚注 8（¶45 讲解）回应：藏尸体这类严重行为可以用其他罪名处罚。"),
("词汇", "«dump»（倒掉、丢弃）、«shred»（用碎纸机粉碎）、«catch log»（渔获日志，记录捕捞数量、地点等的航海文件）。Kagan 有意选了一个与本案最接近的对照：同一个渔民，扔鱼和粉碎渔获日志，为什么一个不算、一个算？"),
]
},
]
},
{
"id": "kagan2",
"kicker": "反对意见 · II",
"title": "逐条反驳：标题、两条拉丁准则、动词、宽大原则与“邻居”",
"range": "¶60–¶65",
"intro": "第 II 部分逐条反驳多数意见和协同意见的理由。本讲义选了最典型的六段：标题不能限制正文；两条拉丁语准则是用来消除歧义而不是制造歧义的；记录、文件和物品的共同特征是“证据”；动词不必与名词一一对应；宽泛不等于含糊；以及对 Alito“邻居与鳄鱼”的回敬。关于条文位置与避免冗余的两段反驳，讲义在 ¶29、¶33 的讲解中已有概述。",
"paras": [
{
"n": 60,
"en": "The plurality’s analysis starts with §1519’s title: “Destruction, alteration, or falsification of records in Federal investigations and bankruptcy.” See ante, at 10; see also ante, at 3–4 (opinion of ALITO, J.). {s|That’s already a sign something is amiss|这已经是一个不对劲的信号（something is amiss：出了问题）}. {s|I know of no other case in which|据我所知，没有任何其他案件……（强调前所未有）} we have begun our interpretation of a statute with the title, or relied on a title to {c|override the law’s clear terms|推翻法律的明确规定}. Instead, we have followed “{s|the wise rule that the title of a statute and the heading of a section cannot limit the plain meaning of the text|标题规则：法律名称和条文标题不能限制正文的明确含义}.” Trainmen v. Baltimore & Ohio R. Co., 331 U. S. 519, 528–529 (1947).",
"zh": "相对多数意见的分析从第 1519 条的标题开始：“在联邦调查和破产案件中毁灭、变造或伪造记录”。见前文第 10 页；另见前文第 3–4 页（阿利托大法官的意见）。这本身就是一个不对劲的信号。据我所知，本院从来没有在任何其他案件中从标题开始解释一部法律，或者依据标题推翻法律的明确规定。相反，我们一直遵循“一条明智的规则，即法律的名称和条文的标题不能限制正文的明确含义”。铁路员工兄弟会诉巴尔的摩—俄亥俄铁路公司案，《美国判例汇编》第 331 卷第 519 页，第 528–529 页（1947 年）。",
"notes": [
("句式", "«I know of no other case in which …»（据我所知，没有其他任何案件……）是强调“史无前例”的常用说法，用来指出对方做法反常。类似的有 «This Court has never before suggested …»（¶63）、«To my knowledge, no court has ever …»。"),
("法理", "Kagan 引用的“明智规则”与多数意见 ¶28 引用的 Almendarez-Torres 案并不矛盾：标题可以用来“解决疑义”，但不能“限制明确含义”。分歧在于第 1519 条正文是否“明确”。Kagan 认为明确，所以标题没有用武之地；多数意见认为结合语境有疑义，所以标题可以帮助解决。这说明解释规则的适用往往取决于前一个判断。"),
("术语", "«Trainmen» 是 Brotherhood of Railroad Trainmen（铁路员工兄弟会）的简称，最高法院引注中常把长案名简写。«override» 意为“推翻、优先于”：«override a veto»（推翻否决），«override the clear terms»（推翻明确规定）。"),
("搭配", "«something is amiss»（有些不对劲）、«a sign that …»（……的信号）、«begin one’s interpretation with»（从……开始解释）、«rely on sth to do»（依靠……来做）。"),
("法理", "原文接下来一段说明“明智规则”的理由：标题几乎必然是“缩写”，不可能提到正文的每一项。第 1519 条的标题只提“毁灭、变造或伪造”，没提“毁损、隐匿、掩盖”；只提“记录”，没提“文件”。如果标题能限制正文，那么隐匿证据也不归第 1519 条管了，这显然不对。讲义未选这一段，写问答题时可以引用这个反例。"),
]
},
{
"n": 61,
"en": "{s|As an initial matter|首先（论证的第一层）}, this Court uses noscitur a sociis and ejusdem generis {s|to resolve ambiguity, not create it|对比：用来消除歧义，而不是制造歧义（it 指 ambiguity）}. Those principles are “useful rule[s] of construction where words are of {c|obscure or doubtful meaning|晦涩或可疑的含义}.” Russell Motor Car Co. v. United States, 261 U. S. 514, 520 (1923). But when words have a clear definition, and all other contextual clues support that meaning, the canons cannot properly defeat Congress’s decision to {c|draft broad legislation|起草宽泛的立法}. See, e.g., Ali, 552 U. S., at 227 (rejecting the invocation of these canons as an “{c|attempt to create ambiguity where the statute’s text and structure suggest none|企图在法律文本和结构都没有显示歧义的地方制造歧义}”).",
"zh": "首先，本院运用观其伴而知其义和同类规则，是为了消除歧义，而不是制造歧义。这两项原则是“在词语含义晦涩或可疑时有用的解释规则”。拉塞尔汽车公司诉美国案，《美国判例汇编》第 261 卷第 514 页，第 520 页（1923 年）。但是，当词语有明确的定义，而其他所有语境线索都支持这一含义时，这些准则就不能正当地推翻国会制定宽泛立法的决定。参见阿里案，第 552 卷第 227 页（拒绝援引这些准则，认为那是“企图在法律文本和结构都没有显示歧义的地方制造歧义”）。",
"notes": [
("句式", "«to resolve ambiguity, not create it» 是简洁有力的对比，常被引用。«As an initial matter»（首先、第一层）用于引出论证的第一个层次，下一段以 «Anyway»（无论如何）进入第二层：即使适用这两条准则，也得不出多数意见的结论。这种“先说不该用，再说用了也不对”的两层反驳，是论辩的常用结构。"),
("法理", "这是对两条拉丁语准则地位的根本争论：它们是“发现歧义之后才用的工具”，还是“判断有没有歧义时就要用的工具”？Kagan 主张前者，多数意见实际上采用了后者（¶23：文义是否明确本身要结合语境判断）。在我国法律解释理论中，体系解释也是确定文义的一部分，不必等到文义不明时才使用，更接近多数意见的思路。"),
("搭配", "«resolve ambiguity»（消除歧义）、«defeat a decision»（推翻、挫败某一决定）、«draft legislation»（起草立法）、«invoke a canon»（援引准则）、«contextual clues»（语境线索）。"),
("术语", "引注 «Ali, 552 U. S., at 227» 是“短引注”（«short form citation»）：同一判例在前文已完整引用过（¶58），后面再引时只写案名简称、卷号和页码。阅读时遇到短引注，往前找完整引注即可。"),
]
},
{
"n": 62,
"en": "{s|Anyway|无论如何（退一步说：即使适用这两条准则）}, assigning “tangible object” its ordinary meaning {c|comports with|与……相符} noscitur a sociis and ejusdem generis {s|when applied, as they should be, with attention to §1519’s subject and purpose|when applied 省略了 they are；as they should be 插入：正如它们应当被适用的那样}. Those canons require identifying a {c|common trait|共同特征} that links all the words in a statutory phrase. See, e.g., Graham County Soil and Water Conservation Dist. v. United States ex rel. Wilson, 559 U. S. 280, 289, n. 7 (2010); Ali, 552 U. S., at 224–226. In responding to that demand, the plurality characterizes records and documents as things that preserve information—{s|and so they are|确实如此（让步）}. But {s|just as much|同样地、也同样是}, they are things that provide information, and thus potentially serve as evidence relevant to matters under review. And in a statute pertaining to obstruction of federal investigations, that {c|evidentiary function|证据功能} {c|comes to the fore|突显出来、成为首要的}. The destruction of records and documents prevents law enforcement agents from gathering facts relevant to official inquiries. {s|And so too does the destruction of tangible objects|so 置于句首倒装：有形物品的毁灭也是如此}—of whatever kind. Whether the item is a fisherman’s {t|ledger|账簿、分类账} or an undersized fish, throwing it overboard has the identical effect on the administration of justice. See supra, at 7. For purposes of §1519, records, documents, and (all) tangible objects are therefore {c|alike|相同的、同类的}.",
"zh": "无论如何，在适用观其伴而知其义和同类规则时，如果像应当做的那样关注第 1519 条的主题和目的，那么赋予“有形物品”以通常含义，与这两条准则是相符的。这两条准则要求找出一个把法律用语中所有词语联系在一起的共同特征。参见格雷厄姆县水土保持区诉美国（依威尔逊告发）案，《美国判例汇编》第 559 卷第 280 页，第 289 页注 7（2010 年）；阿里案，第 552 卷第 224–226 页。在回应这一要求时，相对多数意见把记录和文件描述为保存信息的东西——它们确实如此。但同样地，它们也是提供信息的东西，因而可能成为与正在审查的事项相关的证据。而在一部关于妨碍联邦调查的法律中，这种证据功能就突显出来了。毁灭记录和文件，会妨碍执法人员收集与官方调查有关的事实。毁灭有形物品——无论什么种类——也是如此。无论是渔民的账簿还是尺寸不足的鱼，把它扔进海里，对司法运作的影响完全相同。见上文第 7 页。因此，就第 1519 条而言，记录、文件和（一切）有形物品是同类的。",
"notes": [
("结构", [
  ("第一句", "assigning “tangible object” its ordinary meaning（动名词短语作主语）comports with noscitur a sociis and ejusdem generis when applied, as they should be, with attention to §1519’s subject and purpose"),
  ("第四句", "the plurality characterizes records and documents as things that preserve information—and so they are"),
  ("第五句", "But just as much, they are things that provide information, and thus potentially serve as evidence relevant to matters under review"),
]),
("法理", "这是本案最精彩的交锋点：同类规则要求找“共同特征”，但记录、文件有不止一个特征。多数意见选了“保存信息”，于是鱼被排除；Kagan 选了“提供信息、可作证据”，于是鱼被包括。哪个特征才是“相关的”？Kagan 说要看法律的主题：这是一部妨碍调查的法律，所以“证据功能”才是关键。这说明同类规则本身不能机械适用，确定“类”的标准离不开立法目的。"),
("句式", "«and so they are»（它们确实如此）是让步的简短说法，先承认对方说的对，再用 «But just as much, …» 补充对方忽略的一面。«And so too does the destruction of tangible objects» 是 so + 助动词 + 主语 的倒装，意为“……也是如此”。"),
("搭配", "«comport with»（与……相符，正式用语）、«a common trait»（共同特征）、«come to the fore»（突显出来）、«pertaining to»（关于、涉及）、«for purposes of §1519»（就第 1519 条而言）。"),
("词汇", "«ledger»（账簿、分类账）与 ¶59 的 «catch log»（渔获日志）作用相近，都是渔民的“记录”。Kagan 反复把“鱼”和“记录鱼的本子”放在一起对比，让读者感到区别对待的不合理。«(all) tangible objects» 中的括号是作者自己加的强调：“一切”有形物品。"),
]
},
{
"n": 63,
"en": "And the plurality’s {c|invocation of|援引} §1519’s verbs {s|does nothing to buttress|对……毫无支撑作用（buttress：支撑、加强）} its canon-based argument. See ante, at 14–15; ante, at 2–3 (opinion of ALITO, J.). The plurality observes that §1519 prohibits “falsif[ying]” or “mak[ing] a false entry in” a tangible object, and no one can do those things to, {s|say|插入语：比如说}, a murder weapon (or a fish). Ante, at 14. But {c|of course|当然} someone can alter, destroy, mutilate, conceal, or cover up such a tangible object, and §1519 prohibits those actions too. {s|The Court has never before suggested that|本院以前从未表示过……} all the verbs in a statute need to {c|match up with|与……匹配} all the nouns. See Robers v. United States, 572 U. S. ___, ___ (2014) (slip op., at 4) (“[T]he law does not require legislators to write extra language specifically exempting, phrase by phrase, applications in respect to which a portion of a phrase is not needed”). And for good reason. {s|It is exactly when Congress sets out to draft a statute broadly—to include every imaginable variation on a theme—that such mismatches will arise|强调句 It is … that …：正是在……的时候，才会出现……}. To respond by narrowing the law, as the plurality does, is thus to {c|flout|蔑视、无视} both what Congress wrote and what Congress wanted.",
"zh": "而相对多数意见援引第 1519 条的动词，对它以准则为基础的论证毫无支撑作用。见前文第 14–15 页；前文第 2–3 页（阿利托大法官的意见）。相对多数意见指出，第 1519 条禁止“伪造”有形物品或“在其中作虚假记载”，而没有人能对，比如说，一件凶器（或一条鱼）做这些事。见前文第 14 页。但是，当然有人能够变造、毁灭、毁损、隐匿或掩盖这样的有形物品，而第 1519 条同样禁止这些行为。本院以前从未表示过，一部法律中的所有动词都需要与所有名词相匹配。见罗伯斯诉美国案，《美国判例汇编》第 572 卷（2014 年）（单行本第 4 页）（“法律并不要求立法者逐句额外写明，在某一短语的一部分不需要适用的情形下予以排除”）。这样做是有充分理由的。正是在国会着手把一部法律写得宽泛——包括一个主题下一切可以想象的变化——的时候，才会出现这种不匹配。因此，像相对多数意见那样以缩小法律的范围来回应，就是既无视国会所写的，也无视国会所要的。",
"notes": [
("结构", [
  ("强调句", "It is exactly when Congress sets out to draft a statute broadly—to include every imaginable variation on a theme—that such mismatches will arise"),
  ("末句", "To respond by narrowing the law, as the plurality does,（不定式短语作主语）is thus to flout both what Congress wrote and what Congress wanted"),
]),
("句式", "«It is exactly when … that …» 是强调句，强调时间状语：“正是在……的时候，才……”。去掉 It is … that 后句子仍然完整：Such mismatches will arise exactly when Congress sets out to …。判断强调句的方法就是看去掉 it is 和 that 后句子是否成立。"),
("句式", "«what Congress wrote and what Congress wanted»（国会所写的和国会所要的）概括了法律解释的两个基准：文本和意图。Kagan 说多数意见两者都违背了；多数意见 ¶43 则反过来用这句话回敬她。这句话值得记下，写问答题时可以借用。"),
("法理", "Kagan 的反驳：动词不匹配不说明问题，因为想写宽的法律自然会有不匹配。这与 Alito ¶52 预先回应的正是同一个反驳：Alito 承认“国会可能有意写宽以至于动词名词对不上”，但认为如果所有动词都指向同一类名词，就“有理由”认为国会心里想的是那一类。两人对同一事实作出了不同的推论。"),
("搭配", "«buttress an argument»（支撑论点）、«match up with»（匹配）、«set out to do»（着手做）、«every imaginable variation on a theme»（一个主题下一切可以想象的变化）、«flout»（蔑视、公然违反）。注意 flout（蔑视）与 flaunt（炫耀）常被混用，是易混词。"),
("语法", "«no one can do those things to, say, a murder weapon» 中的 «say» 是插入语，意为“比如说”，相当于 for example。口语和正式写作中都常见：«Take, say, a contract for the sale of goods.»"),
]
},
{
"n": 64,
"en": "Finally, {s|when all else fails|当一切其他办法都不管用时（讽刺对方把宽大原则当作最后一招）}, the plurality invokes the rule of lenity. See ante, at 18. But {s|even in its most robust form|即使按其最强的形式}, that rule only {c|kicks in|开始起作用（口语）} when, “after all legitimate tools of interpretation have been exhausted, ‘a reasonable doubt persists’ regarding whether Congress has made the defendant’s conduct a federal crime.” Abramski v. United States, 573 U. S. ___, ___ (2014) (SCALIA, J., dissenting) (slip op., at 12) (quoting Moskal v. United States, 498 U. S. 103, 108 (1990)). No such doubt {c|lingers|残留、徘徊} here. The plurality points to the breadth of §1519, see ante, at 18, {s|as though breadth were equivalent to ambiguity|as though 引导虚拟：好像宽泛就等于含糊似的}. It is not. Section 1519 is very broad. It is also very clear. Every traditional tool of statutory interpretation points in the same direction, toward “object” meaning object. Lenity {c|offers no proper refuge from|不能正当地成为……的避难所} that straightforward (even though {c|capacious|容量大的、宽泛的}) construction.",
"zh": "最后，在一切其他办法都不管用时，相对多数意见援引了宽大原则。见前文第 18 页。但是，即使按其最强的形式，这一原则也只有在“用尽一切正当的解释工具之后，对国会是否已将被告人的行为规定为联邦犯罪‘仍然存在合理怀疑’”时才起作用。阿布拉姆斯基诉美国案，《美国判例汇编》第 573 卷（2014 年）（斯卡利亚大法官的反对意见）（单行本第 12 页）（引用莫斯卡尔诉美国案，第 498 卷第 103 页，第 108 页（1990 年））。本案不存在这样的怀疑。相对多数意见指出第 1519 条的宽泛，好像宽泛就等于含糊似的。并非如此。第 1519 条非常宽泛，同时也非常清楚。每一种传统的制定法解释工具都指向同一个方向：“物品”就是指物品。宽大原则不能正当地成为规避这一直截了当（尽管宽泛）的解释的避难所。",
"notes": [
("结构", [
  ("第二句", "that rule only kicks in when, “after all legitimate tools of interpretation have been exhausted, ‘a reasonable doubt persists’ regarding whether Congress has made the defendant’s conduct a federal crime.”"),
  ("第五句", "The plurality points to the breadth of §1519, … as though breadth were equivalent to ambiguity"),
]),
("句式", "«Section 1519 is very broad. It is also very clear.» 两个短句并列，呼应 ¶55 的 «broad, but clear»，是反对意见的核心论点：宽泛（«breadth»）不等于含糊（«ambiguity»）。一个词可以覆盖很多东西，但含义并不模糊。这对区分在法律解释中非常重要。"),
("法理", "宽大原则的适用门槛是争论焦点：多数意见（¶44）说“如果仍有任何疑问”就适用；Kagan 引 Scalia 的话说，只有“用尽一切解释工具之后仍存在合理怀疑”才适用。门槛越高，宽大原则用得越少。有意思的是，Kagan 引用的是 Scalia 在另一案中的反对意见，而 Scalia 本人在本案中加入了 Kagan 的反对意见。"),
("语法", "«as though breadth were equivalent to ambiguity» 用虚拟语气（were），表示与事实相反：“好像宽泛就等于含糊似的（其实不等于）”。«as though / as if» 后接虚拟语气，表达对方的假设不成立，是论辩中讽刺对方的常用写法。"),
("搭配", "«when all else fails»（当一切其他办法都不管用时，带讽刺）、«kick in»（开始起作用）、«exhaust all tools»（用尽一切工具）、«a reasonable doubt persists»（仍存在合理怀疑）、«offer no refuge from»（不能成为逃避……的避难所）。"),
("联系", "我国刑法理论中也有类似讨论：罪刑法定原则禁止类推，但并不禁止扩张解释，只要扩张后仍在用语“可能的文义”范围之内。Kagan 的立场相当于说：把鱼算作“有形物品”根本不是扩张，而是通常含义；多数意见的立场则是：结合语境，鱼已经超出了这一用语在本条中的合理含义。"),
]
},
{
"n": 65,
"en": "But §1519’s meaning should not {c|hinge on|取决于} the odd game of {t|Mad Libs|填词游戏（一种美国流行的文字游戏：在句子空格中填词，常产生滑稽效果）} the concurrence proposes. No one reading §1519 needs to {c|fill in a blank|填空} after the words “records” and “documents.” That is because Congress, quite helpfully, already did so—adding the term “tangible object.” The issue in this case is what that term means. So if the concurrence wishes to ask its neighbor a question, I’d recommend a more {c|pertinent|相关的、切题的} one: Do you think a fish (or, if the concurrence prefers, a crocodile) is a “tangible object”? {s|As to that query, “who wouldn’t raise an eyebrow” if the neighbor said “no”?|借用 Alito 的原话反问：对这个问题，如果邻居回答“不是”，谁不会觉得奇怪呢？}",
"zh": "但是，第 1519 条的含义不应取决于协同意见提出的那种古怪的填词游戏。读第 1519 条的人，谁也不需要在“记录”和“文件”后面填空。这是因为国会已经很贴心地填好了——加上了“有形物品”一词。本案的问题是这个词是什么意思。所以，如果协同意见想问邻居一个问题，我建议问一个更切题的：你认为一条鱼（或者，如果协同意见愿意的话，一条鳄鱼）是“有形物品”吗？对于这个问题，如果邻居回答“不是”，“谁不会觉得奇怪呢”？",
"notes": [
("词汇", "«Mad Libs» 是美国家喻户晓的填词游戏：一个故事里留出空格，标注词性（名词、动词等），玩的人不看上下文随便填词，结果往往荒诞可笑。Kagan 用它讽刺 Alito 的“问邻居什么东西和记录、文件相似”：法律已经写了 tangible object，不需要再去“填空”。"),
("句式", "«As to that query, “who wouldn’t raise an eyebrow” if the neighbor said “no”?» 原封不动地借用 Alito ¶48 的原话来反问，是典型的“以子之矛攻子之盾”。最高法院的不同意见之间这样点名交锋，是美国判决书的一大特色，也让判决书读起来像一场辩论。"),
("法理", "两人的分歧在于“该问邻居什么问题”：Alito 问“什么东西和记录、文件相似”，这是在用同类规则缩小范围；Kagan 问“鱼是不是有形物品”，这是在用通常含义。问题怎样提，往往就决定了答案。原文接下来一段，Kagan 还用 Beaty 案的“已知的未知”反驳 Alito ¶50：兜底词的作用正是涵盖那些“不会浮现在脑海中”的东西。"),
("搭配", "«hinge on»（取决于）、«fill in a blank»（填空）、«a more pertinent question»（一个更切题的问题）、«if … prefers»（如果……愿意的话）、«as to»（至于、关于）。"),
("语法", "«Congress, quite helpfully, already did so»：did so 代替 filled in a blank；quite helpfully 是插入的评论性副词（“很贴心地”），带有讽刺语气。评论性副词（«fortunately»、«notably»、«tellingly»）在判决书中常用来表达态度。"),
]
},
]
},
{
"id": "kagan3",
"kicker": "反对意见 · III 与结语",
"title": "真正的问题：过度犯罪化，但法院不能改写法律",
"range": "¶66–¶69",
"intro": "第 III 部分是反对意见最耐人寻味的地方：Kagan 承认多数意见的担忧有道理，第 1519 条“是一部坏法律”，甚至是联邦刑法“更深层病症的一个标志”；但她认为，法律好坏是国会的事，法院无权用解释来改写。这几段把本案从“鱼是不是有形物品”提升到了司法权与立法权的关系。",
"paras": [
{
"n": 66,
"en": "{s|If none of the traditional tools of statutory interpretation can produce today’s result, then what accounts for it?|设问：如果传统解释工具都得不出今天的结果，那是什么造成了这个结果？（account for：解释、说明……的原因）} The plurality {c|offers a clue|提供了线索} when it emphasizes the {c|disproportionate penalties|不相称的刑罚} §1519 imposes if the law is read broadly. See ante, at 17–18. Section 1519, the plurality objects, would then “expose[ ] individuals to 20-year prison sentences for tampering with any physical object that might have evidentiary value in any federal investigation into any offense.” Ante, at 18. That {c|brings to the surface|使……浮出水面} the real issue: {t|overcriminalization|过度犯罪化（把过多行为规定为犯罪）} and excessive punishment in the U. S. Code.",
"zh": "如果没有任何一种传统的制定法解释工具能够得出今天的结果，那么是什么造成了这个结果？相对多数意见强调，如果对第 1519 条作宽泛的解读，它施加的刑罚就会不相称，这就提供了一条线索。见前文第 17–18 页。相对多数意见反对说，那样的话第 1519 条就会“使个人因篡改在任何联邦犯罪调查中可能具有证据价值的任何实物而面临 20 年监禁”。见前文第 18 页。这就使真正的问题浮出水面：《美国法典》中的过度犯罪化和刑罚过重。",
"notes": [
("术语", "«overcriminalization»（过度犯罪化）指把过多的行为规定为犯罪、刑罚过重，是近几十年美国刑法学界和政界讨论的热点。联邦刑法条文据估计有数千条，加上行政法规中的刑事罚则更多，普通人很难知道自己的行为是否犯罪。Kagan 在反对意见里直接点出这一问题，非常少见。"),
("句式", "«If none of …, then what accounts for it?» 用设问引出下文的分析。«account for» 在这里是“说明……的原因”：«What accounts for the difference?»（造成差异的原因是什么？）。另一常见义是“占（比例）”：«Exports account for 30% of GDP»。"),
("语法", "引文中的 «expose[ ]» 是法院对引文的改动：多数意见原话是 exposes，Kagan 改成原形以配合 would，方括号里留空表示删去了字母 s。这和 ¶37 的 «alte[r]» 是同一种标注方法，只是这里是删字。"),
("搭配", "«offer a clue»（提供线索）、«disproportionate penalties»（不相称的刑罚）、«expose sb to»（使某人面临）、«bring to the surface»（使浮出水面、揭示）、«the real issue»（真正的问题）。"),
("法理", "Kagan 的意思是：多数意见表面上是在作文本解释，实际上是被“刑罚太重”的担忧所驱动，用解释来减轻一部过于严厉的法律的后果。这种“以解释之名、行修法之实”的指责，是文本主义者批评目的解释的常见论点。"),
]
},
{
"n": 67,
"en": "Now as to this statute, I think the plurality somewhat—{s|though only somewhat|插入：虽然只是有点儿}—{c|exaggerates the matter|夸大了问题}. The plurality omits from its description of §1519 the requirement that a person act “knowingly” and with “the intent to impede, obstruct, or influence” federal law enforcement. And in highlighting §1519’s {t|maximum penalty|法定最高刑}, the plurality {c|glosses over|掩饰、轻描淡写地带过} the absence of any {t|prescribed minimum|法定最低刑}. (Let’s not forget that Yates’s sentence was not 20 years, but 30 days.) Congress presumably enacts laws with high maximums and no minimums when it thinks the prohibited conduct may {c|run the gamut from major to minor|从严重到轻微无所不包（run the gamut：涵盖全部范围）}. That is {c|assuredly|无疑地} true of acts obstructing justice. Compare this case with the following, all of which properly come within, but now fall outside, §1519: McRae, 702 F. 3d, at 834–838 (burning human body to {c|thwart|阻挠} murder investigation); Maury, 695 F. 3d, at 243–244 (altering cement mixer to impede inquiry into amputation of employee’s fingers); United States v. Natal, 2014 U. S. Dist. LEXIS 108852, *24–*26 (D Conn., Aug. 7, 2014) (repainting van to cover up evidence of fatal arson).",
"zh": "就这部法律而言，我认为相对多数意见有点儿——虽然只是有点儿——夸大了问题。相对多数意见在描述第 1519 条时，略去了行为人须“明知”并“意图妨碍、阻挠或影响”联邦执法这一要件。而且，在强调第 1519 条的最高刑时，相对多数意见对它没有规定任何最低刑这一点轻描淡写地带过了。（别忘了，耶茨被判的不是 20 年，而是 30 天。）国会大概是在认为所禁止的行为可能从严重到轻微无所不包时，才制定最高刑很高而没有最低刑的法律的。妨碍司法的行为无疑就是这样。把本案与下列案件比较一下，这些案件本来都应当属于、但现在却落在了第 1519 条之外：麦克雷案，《联邦判例汇编》第三辑第 702 卷第 834–838 页（焚烧人的尸体以阻挠谋杀调查）；莫里案，第 695 卷第 243–244 页（改动水泥搅拌机，以妨碍对一名雇员手指被截断事故的调查）；美国诉纳塔尔案，2014 U. S. Dist. LEXIS 108852，*24–*26（康涅狄格州联邦地区法院，2014 年 8 月 7 日）（重新粉刷厢式货车，以掩盖致人死亡的纵火的证据）。",
"notes": [
("结构", [
  ("第二句", "The plurality omits from its description of §1519（介词短语提前）the requirement that a person act “knowingly” and with “the intent to …”（宾语较长，后置）"),
  ("第六句", "Congress presumably enacts laws with high maximums and no minimums when it thinks the prohibited conduct may run the gamut from major to minor"),
  ("第八句", "Compare this case with the following, all of which properly come within, but now fall outside, §1519（两个动词短语共用宾语 §1519）"),
]),
("语法", "«the requirement that a person act “knowingly”» 中 that 从句用动词原形 act（不是 acts），这是 requirement、demand、insist 等词后的虚拟语气（should 省略）。法律英语中极常见：«The rule requires that the notice be in writing.»（规则要求通知采用书面形式。）"),
("术语", "«maximum penalty / prescribed minimum»（法定最高刑 / 法定最低刑）。美国联邦刑法有些罪规定了强制性最低刑（«mandatory minimum»），法官不能判得更低；第 1519 条只有最高刑 20 年，没有最低刑，所以法官可以只判 30 天。Kagan 用这一点说明第 1519 条的实际后果并没有多数意见说的那么可怕。"),
("词汇", "«run the gamut»（涵盖全部范围），gamut 原指音阶的全部音域：«emotions running the gamut from joy to despair»（从喜悦到绝望的各种情绪）。«gloss over»（掩饰、轻描淡写地带过）与 ¶41 的 gloss（释义）不是一回事。"),
("法理", "Kagan 举的三个案子——焚尸、改动水泥搅拌机、重新粉刷货车——都是用实物而非文件毁灭证据的严重行为。按多数意见的读法，它们都“落在第 1519 条之外”。多数意见在脚注 8（见 ¶45 讲解）回应说，这些被告都已因其他罪名受到重罚，不会逍遥法外。"),
("搭配", "«exaggerate the matter»（夸大问题）、«gloss over»（轻描淡写地带过）、«come within / fall outside»（落入 / 落在……之外）、«Let’s not forget that …»（别忘了……）。"),
]
},
{
"n": 68,
"en": "Most {t|district judges|联邦地区法院法官（初审法官）}, as Congress knows, will recognize differences between such cases and prosecutions like this one, and will try to {c|make the punishment fit the crime|罚当其罪}. {s|Still and all|尽管如此（口语）}, I tend to think, for the reasons the plurality gives, that §1519 is a bad law—too broad and {c|undifferentiated|不加区分的}, with too-high maximum penalties, which give {t|prosecutors|检察官} too much {c|leverage|筹码、影响力} and {t|sentencers|量刑者（判刑的法官）} too much discretion. And {s|I’d go further|我还要更进一步说}: In those ways, §1519 is unfortunately {s|not an outlier, but an emblem of a deeper pathology|not A but B：不是一个例外，而是一种更深层病症的标志} in the federal criminal code.",
"zh": "正如国会所知道的，大多数联邦地区法院法官都会认识到这类案件与本案这样的起诉之间的差别，并会努力做到罚当其罪。尽管如此，出于相对多数意见所给出的理由，我倾向于认为第 1519 条是一部坏法律——过于宽泛、不加区分，最高刑过高，给了检察官过多的筹码，也给了量刑者过多的裁量权。而且我还要更进一步说：在这些方面，第 1519 条遗憾地并不是一个例外，而是联邦刑法典中一种更深层病症的标志。",
"notes": [
("句式", "«I tend to think … that §1519 is a bad law» 出自一位反对意见作者之口，非常罕见：她认为这部法律不好，却仍主张按字面适用。这正是她下一段要说明的：法律的好坏与法院能不能改写它是两回事。«I’d go further»（我还要更进一步）则把批评从一部法律扩大到整个联邦刑法。"),
("术语", "«leverage»（筹码、谈判优势）在这里指检察官可以用重罪的威胁迫使被告认罪协商（«plea bargaining»）。美国绝大多数刑事案件以认罪协商结案，法定刑越高，检察官的筹码越大。«sentencer»（量刑者）指作出刑罚判决的法官。"),
("词汇", "«an outlier»（离群值、例外）与 «an emblem»（标志、象征）对比；«pathology»（病理、病症）是医学词汇，用来比喻制度性的问题。«undifferentiated»（不加区分的）指一部法律对轻重不同的行为一视同仁。"),
("搭配", "«make the punishment fit the crime»（罚当其罪，源自吉尔伯特与沙利文的歌剧唱词）、«still and all»（尽管如此）、«give sb too much leverage / discretion»（给某人过多的筹码 / 裁量权）。"),
("联系", "“罚当其罪”在我国刑法中对应罪责刑相适应原则：《刑法》第五条规定“刑罚的轻重，应当与犯罪分子所犯罪行和承担的刑事责任相适应”。Kagan 所说的“过于宽泛、不加区分”的问题，在我国刑法学中也常被讨论，例如兜底条款、口袋罪的适用范围。"),
]
},
{
"n": 69,
"en": "But {s|whatever the wisdom or folly of §1519|让步状语：无论第 1519 条是明智还是愚蠢（省略了 may be）}, this Court {c|does not get to rewrite the law|无权改写法律（get to do：获准做、有机会做）}. “{s|Resolution of the pros and cons of whether a statute should sweep broadly or narrowly is for Congress|对法律宽窄利弊的权衡由国会决定（be for sb：由某人决定）}.” Rodgers, 466 U. S., at 484. If judges disagree with Congress’s choice, we are {c|perfectly entitled to|完全有权} say so—in lectures, in law review articles, and even in {t|dicta|附带意见（判决中不构成判决要旨的论述，单数 dictum）}. But we are not entitled to replace the statute Congress enacted with an alternative {c|of our own design|我们自己设计的}. {t|I respectfully dissent.|我谨表示反对。（反对意见的固定结束语）}",
"zh": "但是，无论第 1519 条是明智还是愚蠢，本院都无权改写法律。“一部法律应当宽泛还是狭窄，其利弊的权衡由国会决定。”罗杰斯案，《美国判例汇编》第 466 卷第 484 页。如果法官不同意国会的选择，我们完全有权说出来——在讲座中、在法律评论文章中，甚至在附带意见中。但是，我们无权用我们自己设计的替代方案取代国会所制定的法律。我谨表示反对。",
"notes": [
("法理", "这一段是反对意见的落脚点：司法权与立法权的分工。法官可以批评法律，但不能借解释之名改写法律。值得注意的是，多数意见的结论 ¶46 也用了同样的分权理由（“把这一重要决定留给国会”）。双方都说自己在尊重国会：多数意见认为国会没有要制定一条通用的毁灭证据罪，Kagan 认为国会写下的字就已经制定了。分歧最终落在“国会到底写了什么”这一解释问题上。"),
("术语", "«dicta»（附带意见，单数 «dictum»，全称 «obiter dictum»）指判决中不构成判决要旨、对后案没有约束力的论述。Kagan 说法官可以在 dicta 中批评法律，是因为附带意见不影响案件结果。对应地，«holding»（判决要旨，¶7 讲解）具有先例约束力。"),
("句式", "«I respectfully dissent.»（我谨表示反对。）是美国最高法院反对意见的固定结束语。有时大法官为表达强烈不满会省略 respectfully，只写 «I dissent.»，这在法律界会被视为一种态度表示。"),
("搭配", "«whatever the wisdom or folly of»（无论……明智还是愚蠢）、«get to do»（获准、有权做）、«the pros and cons»（利弊）、«be entitled to»（有权）、«replace A with B»（用 B 取代 A）、«of one’s own design»（自己设计的）。"),
("联系", "在我国，法律的修改、废止由全国人大及其常委会进行，法律解释权也属于全国人大常委会；最高人民法院可以就审判中具体应用法律的问题作出司法解释，但不得违背法律的原意。Kagan“法院不能改写法律”的立场，与我国法上司法解释不得创设新的法律规范、不得超越立法原意的要求，思路相通。"),
]
},
]
},
]

RECAP_TITLE = "论辩与反驳的常用句式"
RECAP_INTRO = "协同意见和反对意见里，让步、转折、反问、借力打力的说法特别多，写英文问答题、比较不同观点时都能直接用。"
RECAP_HEAD = ("句式", "含义", "出处", "说明")
RECAP = [
("can and should be resolved on narrow grounds", "可以而且应当以狭窄理由解决", "¶47", "司法克制：只回答本案必须回答的问题"),
("none … by itself …, the three combined do so", "单独都不够，合起来就够了", "¶47", "综合论证的写法"),
("This reading, of course, has its shortcomings.", "当然，这种读法有其缺点。", "¶49", "主动承认弱点，再逐一回应"),
("To be sure, …. But …", "诚然……，但是……", "¶50", "先让步后转折"),
("not dispositive, but neither is it nothing", "不是决定性的，但也不是毫无意义", "¶52", "谨慎的权衡"),
("broad, but clear", "宽泛，但清楚", "¶55 ¶64", "反对意见的核心论点：宽泛不等于含糊"),
("While A starts with …, I would begin with …", "A 从……开始，我会从……开始", "¶57", "对比两种分析路径"),
("no less culpable than", "可责程度不亚于", "¶59", "no less … than 表示“同样”"),
("to resolve ambiguity, not create it", "用来消除歧义，而不是制造歧义", "¶61", "对比式的简洁反驳"),
("and so they are. But just as much, …", "确实如此。但同样地，……", "¶62", "承认对方，再补充对方忽略的一面"),
("It is exactly when … that …", "正是在……的时候，才……", "¶63", "强调句"),
("as though breadth were equivalent to ambiguity", "好像宽泛就等于含糊似的", "¶64", "as though + 虚拟，讽刺对方的前提"),
("whatever the wisdom or folly of …", "无论……是明智还是愚蠢", "¶69", "让步状语"),
("I respectfully dissent.", "我谨表示反对。", "¶69", "反对意见的固定结束语"),
]
