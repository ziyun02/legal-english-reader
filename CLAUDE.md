# 精读讲义框架 · 开发手册（给在本仓库工作的 AI 看）

本仓库 `ziyun02/legal-english-reader` 是一个通用的“法律英语精读讲义”框架：使用者放入自己的教材、作业和答案，交给自己的 AI 编程工具生成讲义内容，最后得到一个可以双击打开、填自己的 API key 就能批改的单文件网页。

它从作者私有的课程讲义项目改写而来，但**本仓库只放代码、通用手册、提示词和自建的示范课**。

## 一、规则（必须遵守）

1. **用中文回复**。每一项开工前先给方案，作者同意后再动手。
2. **不放受版权保护的教学材料**：不放任何教材课文、练习、注释，老师的课件、译文、答案，以及据此写成的译文、讲解、题库。示范课只用不受著作权保护或自己写的材料（美国联邦法院判决原文、中国法律法规及全国人大官方英译、讲义自编内容），并在文件里注明来源。
3. **不放个人信息**：不出现作者的姓名、学校、专业方向、本地路径、邮箱。
4. **提交身份**：`git config user.name ziyun02`，`git config user.email 172715007+ziyun02@users.noreply.github.com`。提交说明末尾保留系统给的 Co-Authored-By 署名行。
5. **不动作者的其他仓库和 claude.ai 上的讲义**：作者的其他仓库 只读，可以参考，不推送、不发布。
6. **不新增对 claude.ai 专有功能的依赖**。课程相关的文字一律从 `course.py` 读取，不写死在 `app.js`、`shell.html`、`build.py` 里。
7. 仓库暂为私有。许可证与公开时机按“开源与合规分析结论”（作者项目资料库）执行，公开前不加 LICENSE。

## 二、结构

| 文件 | 作用 |
|---|---|
| `course.py` | 课程配置：网站名、学生背景、每课的叫法、标签名、考试题型与分值、课程目录 `LESSONS`。 |
| `content/l{N}_{k}.py` | 第 N 课第 k 部分的内容（只放数据）。格式同作者原项目（见各部分样板）。 |
| `build.py` | 生成器：`python3 build.py` → `out/`（开发与测试用，不含 AI 接口）和 `dist/<网站名>.html`（单文件，内嵌各部分、题库和 `web/shim.js`）。 |
| `app.js`、`shell.html`、`base.css`、`site.css` | 前端。界面文字里的课程信息来自目录 JSON 里的 `course`。 |
| `web/shim.js` | AI 接口转接层：提供 `window.claude.use("sample" / "downloads" / "db" / "user")`，`sample` 转给用户自己的 API（DeepSeek、通义千问、智谱、Kimi、Anthropic、OpenAI、Gemini）。设置存在 localStorage `legal-english-reader-ai`，不进备份。 |
| `tools/` | 检查与测试（playwright）。 |

## 检查与测试

```bash
python3 build.py
(cd out && nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
NODE_PATH=$(npm root -g) node tools/check.js 100      # 示范课各部分桌面与手机：报错、横向溢出
NODE_PATH=$(npm root -g) node tools/test_scratch.js   # 临时精读（out/，模拟 window.claude）
NODE_PATH=$(npm root -g) node tools/test_ai.js        # AI 接口（dist/ 单文件，模拟 DeepSeek、Anthropic 服务器）
NODE_PATH=$(npm root -g) node tools/test_practice.js  # 阅读与练习（词汇、完形、阅读选择与简答批改、判断，模拟 window.claude）
NODE_PATH=$(npm root -g) node tools/test_tw.js        # 翻译与写作（导读、分步翻译、收录、作文与汉译英批改提示词）
NODE_PATH=$(npm root -g) node tools/test_review.js    # 术语与复习（自编术语解说、原文例证、对照表、易混词、勘误汇总）
NODE_PATH=$(npm root -g) node tools/test_hw.js        # 课后作业（术语、选择、简答批改、段落英译汉、句子汉译英）
NODE_PATH=$(npm root -g) node tools/test_bank.js      # 题库（规模、单元测、问答通读、术语表与闪卡开放）；可带课号，默认 100
NODE_PATH=$(npm root -g) node tools/test_mock.js      # 模拟测、专项练习、成绩分析、纸质试卷、术语总复习（按目录里有题库的课）
NODE_PATH=$(npm root -g) node tools/test_restore.js   # 导出备份与从备份恢复
python3 tools/verbatim.py 100                         # 逐字核对第 100 课（示范课）原文与 sources/L100.md
python3 tools/verbatim.py 100 --spaces                # 另查空格与标点（页眉、脚注、换行处的提示可忽略）
```

新增存储集合时，同时加进 `exportJSON()`、`RSN`、`rsParse()`、`rsCount()`、`rsMerge()`、`rsPush()`，并补测试。

示范课的原文是公有领域材料，自编作业原题也可以公开，作为例外提交（`.gitignore` 里 `sources/*` 只放行 `L100*` 和 `HW100.md`）；使用者自己的课本放在 `sources/`，不会上传。

存储：学习记录在 localStorage，前缀 `ler-<course.id>-`；段落键统一为 `l{课号}-p{段号}`。

### 示范课与使用者自己课本的边界（放入课文原件时注意）

- **课号**：示范课占用课号 100（`content/l100_*`、`sources/L100*`、`.gitignore` 里放行 `L100*`、学习记录键 `l100-p…`），使用者自己的课不要用 100；课号 0 留给临时精读（段落键 `l0-p…`），`build.py` 遇到课号 0 或重复课号会报错。页面上想显示别的课号，用 `shown`。
- **逐字核对的页眉处理**：`tools/verbatim.py` 只有在原文文件里写了 `<!-- verbatim: strip-page-headers -->` 时才去掉判决书页眉（示范课 `L100.md` 写了）。课本原文不要加这一行，核对时一行也不删。
- **页脚**：阅读与练习的内容文件写了 `FOOT` 才用自定义页脚；不写时沿用“题目与阅读原文据课本……课后练习”，适合按课本练习做的课。
- **完形填空**的短文不编 ¶，`verbatim.py` 不核对；课本的完形短文要人工对照。
- `tools/test_practice.js`、`test_tw.js`、`test_review.js`、`test_hw.js`、`test_restore.js` 按示范课写（`test_bank.js` 可带课号，`test_mock.js` 按目录里有题库的课），删掉示范课后要改成使用者自己的课或不再运行。
- **AI 提示词里的“正在学习……”**：用 `course.py` 这一课的 `"book"`（示范课写“法律英语文本”），没写就用全站的 `textbook`（课本名）。讲解里“勘误”的名称用 `labels.err`（现为“原文勘误”，只放课本课时可改成“教材勘误”）。
- **页脚**还有两处：`course.py` 某课写了 `"source"`，精读部分页脚写“原文据……”这一出处；翻译与写作内容文件写了 `FOOT` 就用它，否则沿用“翻译和写作题目据课本……”。

## 三、进度

| 阶段 | 内容 | 状态 |
|---|---|---|
| 0 | 新仓库，只复制代码 | ✅ |
| 1a | `course.py` 配置；生成器读配置；段落键统一 | ✅ |
| 1b | 前端去掉写死的课程信息（提示词、考试题型与分值、标签、存储前缀）；“Claude”改称“AI”；去掉外部字体 | ✅ |
| 1c | AI 设置加 Anthropic（Claude） | ✅（模拟服务器测过，未用真实 key 测过） |
| 1d | 临时精读：首页入口、`#scratch`，粘贴英文 → AI 返回标注片段、译文、讲解；标注只落在原文逐字出现、互不重叠的片段上；段落键 `l0-p{n}`，试译、批改、提问、高亮、收录与正文共用；存储键 `scratch`，已加进备份与恢复 | ✅ |
| 1f | 没填 API key 时选中文字仍显示“问 AI”，点了由 `need-ai` 事件让 shim 打开 AI 设置；shim 在没有设置时沿用较早网页版的 `legal-web-ai`（只读） | ✅ |
| 1e | 测试 | ✅ 全部按示范课重写：`test_scratch`、`test_ai`、`test_practice`（含简答）、`test_tw`、`test_review`、`test_hw`（含汉译英）、`test_bank`、`test_mock`、`test_restore` |
| 2 | 示范课：Yates v. United States (2015)，内部编号 100、页面显示 Lesson 0（`course.py` 的 `shown`）。原文 `sources/L100.md`（由 `sources/L100-yates.pdf` 用 pdftotext -layout 提取，行末断词已按原件处理） | ✅ |
| 2.1 | 正文（上）：Ginsburg 意见引言与第 I 部分，¶1–¶17，两节 | ✅ |
| 2.2 | 正文（下）：第 II 部分 A–C 与结论，¶18–¶46，五节；略去两段（A 的连续判例引注与 Atlantic Cleaners 引文、B 的第 73 章编排一段），讲解中概述 | ✅ |
| 2.3 | 判例精读：页首“案件一览”“三份意见逐项对照”；Alito 协同意见全文（¶47–¶54）、Kagan 反对意见选段（¶55–¶69，引言与 I、II 六段、III 与结语），四节；略去的反驳段在讲解中概述。`tools/verbatim.py` 比对时去掉判决书页眉 | ✅ |
| 2.4 | 阅读与练习（题目自编）：词汇两组各 10 题（句子取自 ¶1–¶69）、完形 15 空（Kagan 立法史一段，不编 ¶）、阅读一 ¶70–¶71（5 选择 + 2 简答）、阅读二 ¶72–¶75（10 判断），材料均为 Kagan 反对意见未选段落；内容文件可写 `FOOT` 改页脚；测试 `tools/test_practice.js` | ✅ |
| 2.5 | 翻译与写作：导读“法律条文的层级与引注的翻译”（自编；我国层级名称据《立法法》第六十五条官方英译）；英译汉 ¶76–¶77（Kagan 驳标题、驳条文位置）；汉译英 ¶78–¶80（《刑法》第三百零七条，参考译文为全国人大官方英译，拘役作 short-term custody；中英文均附在 `sources/L100.md`）；写作 ¶81（自编题 + 加练）。`course.py` 每课可写 `source` 改正文页脚，翻译与写作内容文件可写 `FOOT`；测试 `tools/test_tw.js` | ✅ |
| 2.6 | 术语与复习：术语解说 8 条（自编；生成器新增块类型 `("w", 文字)` 讲义解说、`("q", 段号, 原句)` 原文例证，没有 `l{N}_lt.py` 也能生成；`RV` 可写 `lt_h`、`lt_label`、`lt_self_label`、`lt_quote_label`、`err_intro`，不写时沿用课本课的说法）；对照表“美国制定法解释方法与我国法律解释方法”5 组 18 张；易混词 11 组 22 题；答题表达 5 组；不新增 ¶。测试 `tools/test_review.js`；另用原课程 Lesson 7 回归过课本原文的写法 | ✅ |
| 2.7 | 课后作业（自编，原题 `sources/HW100.md`）：术语 12、选择 6、简答 2（AI 15 分制）、段落英译汉 ¶82（Kagan 驳避免冗余）、句子汉译英 ¶83–¶87；题库 `l100_bank.py`：核心术语 56（自动收录后共 135）、英译汉 24 段、问答 15 道（作业原题 2）。生成器：汉译英段落的标注不再自动收进英译汉术语，翻译与写作术语表也按 `SKIP_AUTO` 过滤 | ✅ |
| 3 | 给使用者的 AI 制作手册、提示词、资料准备指南 | 待做 |
| 4 | 按手册从零做一课实测，改手册与代码 | 待做 |
| 5 | 使用教程、README、许可证、公开与 Release | 待做（等作者确认许可证） |
| 6 | 网页里“粘贴课文、自动生成整课讲解” | 以后 |
