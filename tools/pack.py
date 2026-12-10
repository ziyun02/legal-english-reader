# -*- coding: utf-8 -*-
"""进度包：在云端对话（如 claude.ai）里做讲义时，用它把做到一半的东西带到下一个对话。

  python3 tools/pack.py                 # 打包：生成 进度包-日期-时间.zip，并把当前网页压成 zip，两个都发给使用者
  python3 tools/pack.py 进度包-….zip    # 解包：新对话里，使用者上传进度包后运行，恢复到上次的状态
  python3 tools/pack.py --list 进度包-….zip   # 只看包里有什么，不解开
  python3 tools/pack.py --web           # 交付：把 dist/ 里的网页单独压成 zip，云端对话发这个（直接发 .html 常被平台拿去预览，点不动也不好下载）

包里放的是使用者自己的东西：进度.md、course.py、content/ 里各课的内容文件（示范课除外）、sources/ 里的资料
（示范课的原文除外），外加一份 manifest.json（打包时的框架版本、时间、文件清单）。网页代码不进包：
新对话里重新下载的框架就是最新的。

解包时只接受上面这几类文件，路径里有别的（../、绝对路径、网页代码、工具脚本）就整包拒绝，一个文件也不写；
会被覆盖的现有文件先备份到 .pack-backup/日期-时间/。本地工具（Cursor、Trae、桌面版 Claude 等）文件一直留在
自己电脑上，用不着进度包。"""
import os, re, sys, json, zipfile, shutil, subprocess, datetime

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEMO = {"L100.md", "L100-yates.pdf", "HW100.md"}
ALLOWED = [
    re.compile(r"^进度\.md$"),
    re.compile(r"^course\.py$"),
    re.compile(r"^content/l(?!100_)\d+_[A-Za-z0-9_]+\.py$"),
    re.compile(r"^sources/(?!\.)[^/\\]+$"),
    re.compile(r"^manifest\.json$"),
]

def framework_version():
    """框架版本：git 仓库里取当前提交号；从 GitHub 下载的 ZIP 里读 VERSION（打包时由 GitHub 填入“提交号 日期”）。"""
    try:
        v = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=HERE, capture_output=True, text=True, timeout=10).stdout.strip()
        if v: return v
    except Exception:
        pass
    try:
        v = open(os.path.join(HERE, "VERSION"), encoding="utf-8").read().split()[0]
        return v if not v.startswith("$") else "unknown"
    except Exception:
        return "unknown"

def files_to_pack():
    out = []
    for name in ("进度.md", "course.py"):
        if os.path.exists(os.path.join(HERE, name)): out.append(name)
    for name in sorted(os.listdir(os.path.join(HERE, "content"))):
        if re.match(r"^l(?!100_)\d+_[A-Za-z0-9_]+\.py$", name): out.append("content/" + name)
    src = os.path.join(HERE, "sources")
    if os.path.isdir(src):
        for name in sorted(os.listdir(src)):
            if name not in DEMO and not name.startswith(".") and os.path.isfile(os.path.join(src, name)): out.append("sources/" + name)
    return out

def pack():
    files = files_to_pack()
    if "进度.md" not in files: print("注意：还没有 进度.md（按 docs/制作手册.md 第一章，开始做讲义时就应该建好）。")
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M")
    path = os.path.join(HERE, f"进度包-{stamp}.zip")
    man = {"framework": framework_version(), "time": stamp, "files": files}
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in files: z.write(os.path.join(HERE, f), f)
        z.writestr("manifest.json", json.dumps(man, ensure_ascii=False, indent=1))
    size = os.path.getsize(path) / 1e6
    print(f"已打包 {len(files)} 个文件：{os.path.relpath(path, HERE)}（{size:.1f} MB）")
    print("请把这个文件发给使用者保存。下一个对话里，使用者上传它并说“继续做讲义”，运行 python3 tools/pack.py <文件名> 恢复。")
    if os.path.isdir(os.path.join(HERE, "dist")) and any(f.endswith(".html") for f in os.listdir(os.path.join(HERE, "dist"))): web()
    else: print("dist/ 里还没有网页：先运行 python3 build.py，再运行 python3 tools/pack.py --web。")

def web():
    d = os.path.join(HERE, "dist")
    pages = [f for f in os.listdir(d) if f.endswith(".html")] if os.path.isdir(d) else []
    if not pages: sys.exit("dist/ 里还没有网页，先运行 python3 build.py。")
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M")
    path = os.path.join(HERE, f"{os.path.splitext(pages[0])[0]}-{stamp}.zip")
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in pages: z.write(os.path.join(d, f), f)
    print(f"已压缩网页：{os.path.relpath(path, HERE)}。请把它也发给使用者：下载、解压，覆盖上次的同名文件（同一个文件夹），再双击 .html 用浏览器打开——"
          "学习记录跟着文件位置走，换了位置或文件名要先在旧网页“导出完整备份”，再在新网页“从备份恢复”。")

def check(z):
    names = [i.filename for i in z.infolist() if not i.is_dir()]
    bad = [n for n in names if n.startswith("/") or "\\" in n or ".." in n.split("/") or not any(p.match(n) for p in ALLOWED)]
    return names, bad

def unpack(path, list_only=False):
    with zipfile.ZipFile(path) as z:
        names, bad = check(z)
        man = json.loads(z.read("manifest.json")) if "manifest.json" in names else {}
        if list_only:
            print(f"打包时间：{man.get('time', '?')}，框架版本：{man.get('framework', '?')}")
            for n in names: print(" ", n)
            if bad: print("不能解开的文件：", bad)
            return
        if bad:
            sys.exit("这个包里有不该有的文件，整包没有解开：\n  " + "\n  ".join(bad) + "\n进度包只能包含 进度.md、course.py、content/l<课号>_*.py、sources/ 下的资料。")
        for n in names:  # 先检查内容文件能不能读，再动手写
            if n.endswith(".py"):
                try: compile(z.read(n).decode("utf-8"), n, "exec")
                except Exception as e: sys.exit(f"{n} 不是有效的 Python 文件，整包没有解开：{e}")
        stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
        backup = os.path.join(HERE, ".pack-backup", stamp)
        for n in names:
            if n == "manifest.json": continue
            dst = os.path.join(HERE, n)
            if os.path.exists(dst):
                os.makedirs(os.path.dirname(os.path.join(backup, n)), exist_ok=True)
                shutil.copy2(dst, os.path.join(backup, n))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, "wb") as f: f.write(z.read(n))
    shutil.rmtree(os.path.join(HERE, "content", "__pycache__"), ignore_errors=True)
    print(f"已恢复 {len([n for n in names if n != 'manifest.json'])} 个文件（打包时间 {man.get('time', '?')}）。被覆盖的原文件备份在 {os.path.relpath(backup, HERE)}/。")
    now = framework_version()
    if man.get("framework") not in (None, "unknown") and now != "unknown" and man["framework"] != now:
        print(f"注意：打包时的框架版本是 {man['framework']}，现在是 {now}。框架更新过：先运行 python3 build.py，"
              "报错就按 docs/制作手册.md 的现行格式改内容文件；course.py 里示范课那几行以新框架为准（git diff course.py 可以对比）。")
    print("下一步：读 进度.md，运行 python3 build.py 和 python3 tools/verbatim.py <课号>，确认和上次一样，再接着做。")

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: pack()
    elif a == ["--web"]: web()
    elif a[0] == "--list" and len(a) == 2: unpack(a[1], list_only=True)
    elif len(a) == 1 and a[0].endswith(".zip"): unpack(a[0])
    else: sys.exit(__doc__)
