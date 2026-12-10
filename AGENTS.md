# 给 AI 的说明（AGENTS.md）

这是一个“法律英语精读讲义”框架。使用者把自己的课本、作业、答案放进 `sources/`，由你按 `docs/制作手册.md` 在 `content/` 里写讲义内容、在 `course.py` 里登记，运行 `python3 build.py` 得到一个单文件网页（`dist/` 里），最后把这个网页交给使用者。

**开工前先完整阅读 `docs/制作手册.md`，再读根目录的 `进度.md`（有的话）。** 第一次开工、还没有 `进度.md` 时，按制作手册第一章“开始”的步骤做。示范课（Lesson 0，内部课号 100，`content/l100_*.py`）是各部分的样板。

## 必须遵守

1. 用中文回复。每做一个部分，先给方案，使用者同意后再动手。
2. 课文一字不改：讲义原文从 `sources/` 复制，与纸质课本逐字一致；写完运行 `python3 tools/verbatim.py 课号`。自己抄错的改成和课本一致，只有课本本身错了才写“勘误”。
3. 不要编造课本、作业、答案里没有的内容；缺资料就问使用者。法条、官方英文名、案名、日期等，课本里没有的要检索核实并注明来源；只凭记忆写的一律写“待核”，并记进 `进度.md` 的待核清单。中国法律的英文以全国人大官方英译为准，查不到就说明。
4. 不要改网页代码（`app.js`、`shell.html`、`build.py`、`base.css`、`site.css`、`web/`、`tools/`）。生成器报错时改内容，不改生成器；确实是框架的问题，告诉使用者，记进 `进度.md` 的“已知问题”。
5. 段落编号一旦用了就不改（学习记录按编号保存）。课号 0 和 100 不能用。
6. **不要 git commit、git push，也不要建议使用者推送到任何仓库。** 这个框架的原仓库只有作者能改；使用者做的讲义只留在自己电脑上，或者用进度包（`tools/pack.py`）带走。`sources/` 里的课本、课件、作业、答案只供使用者自己学习，不要放到任何公开的地方。
7. 每做完一步就更新 `进度.md`。每做完一个部分，都把当前的网页交给使用者看：本地工具告诉他 `dist/` 里的文件位置；云端对话（如 claude.ai）运行 `python3 tools/pack.py`，把生成的进度包和网页 zip 都发给他。
8. 一课全部做完，按制作手册第五章检查，把 `dist/` 里的网页文件交给使用者，并列出待核清单和已知问题。

## 常用命令

```bash
python3 tools/new_lesson.py 3 "English Title" "中文标题"   # 给第 3 课搭架子（--text-parts、--case-parts、--no-hw 见制作手册 3.1）
python3 build.py                                            # 生成网页
python3 tools/verbatim.py 3                                 # 逐字核对
python3 tools/rebalance_keys.py content/l3_4.py             # 选择题正确答案集中在一个字母时，自动分散
python3 tools/new_lesson.py 3 --bank                        # 各部分做完后生成题库文件
python3 tools/facts.py 3                                    # 列出还没注明来源、也没写“待核”的法条与日期说法
python3 tools/pack.py                                       # 云端：打进度包并压缩网页；python3 tools/pack.py 进度包-….zip 恢复
python3 tools/pack.py --web                                 # 云端交付：把网页压成 zip 发给使用者
```

---

开发框架本身（改网页代码、改示范课）的人另读 `docs/开发手册.md`。
