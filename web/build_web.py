#!/usr/bin/env python3
"""打包网页版：python3 web/build_web.py
先运行原来的 build.py 生成 out/，再把 out/index.html、out/parts/ 下的各课内容与题库、web/shim.js
合成一个可以双击打开的 HTML 文件：dist/法律英语精读讲义-网页版.html。

不改 app.js、shell.html、content/ 等原文件：网页版与 Claude 版的文字差异在这里替换。
每条替换都断言命中次数，原仓库同步过来的改动让某条替换失效时，打包会直接报错，提醒来这里更新。
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out")
DIST = os.path.join(ROOT, "dist")
NAME = "法律英语精读讲义-网页版.html"

# (原文, 网页版, 期望出现次数；None 表示至少 1 次) —— 只作用于 index.html（含 app.js 与 shell.html）
INDEX_REPLACE = [
    # 出错时优先显示转接层给出的具体原因（key 无效、额度用完、模型名不对等）
    ('return "连接中断了，请再试一次。";', 'return (e && e.msg) || "连接中断了，请再试一次。";', 1),
    ('批改和提问功能需要在 claude.ai 中登录后打开本页才能使用。', '批改和提问功能需要先点右上角“AI 设置”，填入 OpenAI 或 Gemini 的 API key。', 1),
    ('内容保存在本浏览器（在 claude.ai 中打开可同步到账号）', '内容保存在本浏览器（网页版不会自动同步，请定期“导出完整备份”）', 1),
    ('"已暂存在本浏览器，连上账号后自动补传"', '"已保存在本浏览器"', 1),
    ('"已保存在本浏览器，连上账号存储后会自动同步。"', '"已保存在本浏览器。"', 1),
    ('注意：这份备份导出时讲义还没连上账号存储，可能只含当时这个浏览器里的内容。', '这份备份来自网页版，或导出时 Claude 版还没连上账号，只含当时那个浏览器里的内容。', 1),
    ('保存在你的账号里', '保存在这个浏览器里', None),
    ('<title>法律英语精读讲义</title>', '<title>法律英语精读讲义 · 网页版</title>', 1),
]
# 所有文件：界面上的 “Claude” 改称 “AI”（只换大写的产品名；代码里的 window.claude 是小写，不受影响）
ALL_REPLACE = [("Claude", "AI")]


def sub(text, old, new, n, where):
    got = text.count(old)
    if (n is None and got < 1) or (n is not None and got != n):
        sys.exit(f"[build_web] 替换失效：{where} 里“{old[:40]}”出现 {got} 次（应为 {n or '≥1'}）。原仓库代码可能改了，请更新 web/build_web.py。")
    return text.replace(old, new)


def main():
    subprocess.run([sys.executable, os.path.join(ROOT, "build.py")], cwd=ROOT, check=True)
    html = open(os.path.join(OUT, "index.html"), encoding="utf-8").read()
    for old, new, n in INDEX_REPLACE:
        html = sub(html, old, new, n, "index.html")
    for old, new in ALL_REPLACE:
        html = html.replace(old, new)
    assert "window.claude" in html and "window.AI" not in html, "代码里的 window.claude 不应被替换"

    files = {}
    pdir = os.path.join(OUT, "parts")
    for fn in sorted(os.listdir(pdir)):
        if not (fn.endswith(".html") or fn.endswith(".json")):
            continue
        t = open(os.path.join(pdir, fn), encoding="utf-8").read()
        for old, new in ALL_REPLACE:
            t = t.replace(old, new)
        files["parts/" + fn] = t
    # 目录里登记的每个文件都必须打包进来
    for m in re.finditer(r'"(?:file|bank)":\s*"(parts/[^"]+)"', html):
        assert m.group(1) in files, "缺少打包文件：" + m.group(1)

    shim = open(os.path.join(ROOT, "web", "shim.js"), encoding="utf-8").read()
    # JSON 里的 </ 会提前结束 <script>，转义成 <\/
    data = json.dumps(files, ensure_ascii=False).replace("</", "<\\/")
    inject = "<script>window.__WEB_FILES = " + data + ";</script>\n<script>\n" + shim + "\n</script>\n"
    anchor = '<script type="application/json" id="catalog">'
    html = sub(html, anchor, inject + anchor, 1, "index.html")
    # 网页版不需要 claude.ai 的封面图与视口提示
    html = re.sub(r'<link rel="artifact-thumbnail"[^>]*>\n?', "", html)
    html = re.sub(r'<meta name="claude:[^>]*>\n?', "", html)

    os.makedirs(DIST, exist_ok=True)
    path = os.path.join(DIST, NAME)
    open(path, "w", encoding="utf-8").write(html)
    print(f"[build_web] {path}  {os.path.getsize(path) / 1e6:.1f} MB，内含 {len(files)} 个文件")


if __name__ == "__main__":
    main()
