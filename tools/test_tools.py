# -*- coding: utf-8 -*-
"""测试三个 Python 工具：python3 tools/test_tools.py
在临时目录里复制一份框架来测，不动当前文件夹。
- rebalance_keys.py：只改答案集中的题组；选项、选项释义、解析里的字母一起换，正确的词不变；
- pack.py：打包、解包还原；包里有越界文件时整包拒绝；
- verbatim.py：在行末被脚注整块隔开的句子不报，任何一处改字都报。"""
import os, sys, shutil, subprocess, tempfile, zipfile, importlib.util

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = 0
def ok(c, msg):
    global fails
    print(("  ✓ " if c else "  ✗ ") + msg)
    if not c: fails += 1
def run(cwd, *a):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1")
    return subprocess.run([sys.executable, *a], cwd=cwd, capture_output=True, text=True, env=env)
def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

tmp = tempfile.mkdtemp(prefix="ler-tools-")
W = os.path.join(tmp, "fw")
shutil.copytree(HERE, W, ignore=shutil.ignore_patterns(".git", "out", "dist", "node_modules", "__pycache__", "进度包-*.zip", ".pack-backup", "进度.md"))
for f in os.listdir(os.path.join(W, "content")):
    if not f.startswith("l100_") and f.endswith(".py") and f[1:2].isdigit(): os.remove(os.path.join(W, "content", f))

print("rebalance_keys.py")
q = '''dict(q="Q{i}", opts=["right{i}", "w1", "w2", "w3"], key="A",
     glos=[("n.", "", "对{i}", "原文"), ("n.", "", "错1", "形近"), ("n.", "", "错2", ""), ("n.", "", "错3", "")],
     ex=["选 A。", "B «w1» 形近；C «w2»、D «w3» 意思不对。"])'''
src = "V1 = dict(id='v1', items=[\n" + ",\n".join(q.format(i=i) for i in range(8)) + "])\n" + \
      "R1 = dict(id='r1', qs=[dict(q='x', opts=['a', 'b'], key='B'), dict(q='y', opts=['a', 'b'], key='A')])\n"
f = os.path.join(tmp, "l9_4.py"); open(f, "w", encoding="utf-8").write(src)
r = run(W, "tools/rebalance_keys.py", f)
ok(r.returncode == 0, "运行成功")
m = load(f, "rb1")
keys = [it["key"] for it in m.V1["items"]]
ok(max(keys.count(k) for k in set(keys)) <= 4 and len(set(keys)) >= 3, "答案分散：" + "".join(keys))
good = True
for i, it in enumerate(m.V1["items"]):
    k = "ABCD".index(it["key"])
    good &= it["opts"][k] == f"right{i}" and it["glos"][k][2] == f"对{i}"
    txt = it["ex"][1]
    for w in ("w1", "w2", "w3"):
        pos = "ABCD"[it["opts"].index(w)]
        good &= (pos + " «" + w + "»") in txt
    good &= it["ex"][0] == f"选 {it['key']}。"
ok(good, "正确的词、选项释义、解析里的字母一起换到新位置")
ok(m.R1["qs"][0]["key"] == "B" and m.R1["qs"][1]["key"] == "A", "题目少于 5 道的题组不动")
r = run(W, "tools/rebalance_keys.py", f)
ok(r.returncode != 0 and "没有需要改写" in (r.stdout + r.stderr), "再运行一次：已经分散，不再改动")

print("pack.py")
open(os.path.join(W, "sources", "L09.md"), "w", encoding="utf-8").write("Lesson 9 text\n")
shutil.copy(f, os.path.join(W, "content", "l9_4.py"))
open(os.path.join(W, "进度.md"), "w", encoding="utf-8").write("# 进度\n")
r = run(W, "tools/pack.py")
zips = [x for x in os.listdir(W) if x.startswith("进度包-") and x.endswith(".zip")]
ok(r.returncode == 0 and len(zips) == 1, "打包成功")
names = zipfile.ZipFile(os.path.join(W, zips[0])).namelist()
ok({"进度.md", "course.py", "content/l9_4.py", "sources/L09.md", "manifest.json"} <= set(names), "包里有进度、course.py、内容文件、资料")
ok(not any(n.startswith(("content/l100_", "sources/L100", "tools/", "app.js", "build.py")) for n in names), "示范课和网页代码不进包")
W2 = os.path.join(tmp, "fw2"); shutil.copytree(W, W2, ignore=shutil.ignore_patterns("进度包-*.zip"))
for x in ("content/l9_4.py", "sources/L09.md", "进度.md"): os.remove(os.path.join(W2, x))
r = run(W2, "tools/pack.py", os.path.join(W, zips[0]))
ok(r.returncode == 0 and os.path.exists(os.path.join(W2, "content", "l9_4.py")) and os.path.exists(os.path.join(W2, "sources", "L09.md")), "在另一份框架里解包还原")
ok(os.path.isdir(os.path.join(W2, ".pack-backup")), "被覆盖的 course.py 先备份")
evil = os.path.join(tmp, "evil.zip")
with zipfile.ZipFile(evil, "w") as z:
    z.writestr("content/l9_1.py", "x = 1"); z.writestr("build.py", "print('x')"); z.writestr("../x.txt", "x")
before = open(os.path.join(W2, "build.py"), encoding="utf-8").read()
r = run(W2, "tools/pack.py", evil)
ok(r.returncode != 0 and "build.py" in (r.stdout + r.stderr), "包里有网页代码或 ../ 时整包拒绝")
ok(open(os.path.join(W2, "build.py"), encoding="utf-8").read() == before and not os.path.exists(os.path.join(W2, "content", "l9_1.py")), "拒绝时一个文件也不写")
bad = os.path.join(tmp, "bad.zip")
with zipfile.ZipFile(bad, "w") as z: z.writestr("content/l9_2.py", "def (:")
r = run(W2, "tools/pack.py", bad)
ok(r.returncode != 0 and not os.path.exists(os.path.join(W2, "content", "l9_2.py")), "内容文件有语法错误时整包拒绝")

print("verbatim.py")
book = ("As noted above, courts were extremely reluctant to adjudicate claims. If U.S. law did not apply, the\n\n"
        "5\n  Infringing mark：侵权商标。\n6\n  Copyright law：著作权法。\n\n"
        "complaint was dismissed. Many other countries adopted a simi-\n\nlar approach to the (non-)application of foreign law.\n")
open(os.path.join(W, "sources", "L09.md"), "w", encoding="utf-8").write(book)
def para(text):
    open(os.path.join(W, "content", "l9_1.py"), "w", encoding="utf-8").write(
        "SECTIONS = [dict(id='a', paras=[dict(n=1, en=%r, zh='', notes=[])])]\n" % text)
    os.remove(os.path.join(W, "content", "l9_4.py")) if os.path.exists(os.path.join(W, "content", "l9_4.py")) else None
    return run(W, "tools/verbatim.py", "9").stdout
right = "As noted above, courts were extremely reluctant to adjudicate claims. If U.S. law did not apply, the complaint was dismissed. Many other countries adopted a similar approach to the (non-)application of foreign law."
ok("0 处对不上" in para(right), "被脚注隔开的短句、行末断词：不报")
for a, b in (("dismissed", "rejected"), ("reluctant", "reluctent"), ("similar", "similiar"), ("foreign law", "foreign laws")):
    ok("1 处对不上" in para(right.replace(a, b)), f"改一处（{a} → {b}）：报")

shutil.rmtree(tmp, ignore_errors=True)
print("全部通过" if not fails else f"{fails} 项未通过")
sys.exit(1 if fails else 0)
