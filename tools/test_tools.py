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
ok("已压缩网页" in r.stdout or "还没有网页" in r.stdout, "打包时一并压缩网页（没有网页时提示先生成）")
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

print("facts.py / pack.py --web / build.py 报错信息")
fx = os.path.join(W, "content", "l9_1.py")
SEC = "SECTIONS = [dict(id='a', kicker='一', title='t', range='¶1', intro='', paras=[dict(n=1, en='x', zh='', notes=["
open(fx, "w", encoding="utf-8").write(SEC +
    "('联系', '我国《著作权法》第二十二条规定署名权保护期不受限制。'),"
    "('联系', '《民事诉讼法》第一百七十七条规定二审处理（来源：全国人大网）。'),"
    "('联系', '《商标法》第五十七条（待核）。'),"
    "('联系', 'If U.S. law did not apply, the complaint was dismissed.')])])]\n")
import re as _re
c = open(os.path.join(W, "course.py"), encoding="utf-8").read()
if '"no": 9,' not in c:
    r = run(W, "tools/new_lesson.py", "9", "Nine", "第九课", "--no-case", "--no-hw")
c = open(os.path.join(W, "course.py"), encoding="utf-8").read()
c = c.replace('{"id": "l9-1", "title": "正文（上）", "sub": "", "status": "planned", "content": "l9_1"}',
              '{"id": "l9-1", "title": "正文（上）", "sub": "", "status": "ready", "file": "parts/l9-1.html", "paras": [1], "content": "l9_1"}')
open(os.path.join(W, "course.py"), "w", encoding="utf-8").write(c)
out = run(W, "tools/facts.py", "9").stdout
ok("第二十二条" in out and "第一百七十七条" not in out and "第五十七条" not in out, "facts.py：只列既没写来源也没写“待核”的说法")
ok("不再列出" in run(W, "tools/facts.py", "100").stdout, "facts.py：示范课不列")
open(fx, "a", encoding="utf-8").write("SECTIONS[0]['paras'][0]['notes'].append(('修辞', 'x'))\n")
r = run(W, "build.py")
ok(r.returncode != 0 and "讲解类别“修辞”不存在" in r.stderr, "讲解类别写错时报清楚的中文提示")
if not (r.returncode != 0 and "讲解类别“修辞”不存在" in r.stderr): print(r.stderr[-600:])
open(fx, "w", encoding="utf-8").write(SEC + "])])]\n")
r = run(W, "build.py")
ok(r.returncode == 0, "build.py 生成成功")
if r.returncode: print(r.stderr[-600:])
r = run(W, "tools/pack.py", "--web")
ok(r.returncode == 0 and any(x.endswith(".zip") and not x.startswith("进度包") for x in os.listdir(W)), "pack.py --web 把网页压成 zip")

print("course.py 的抽题权重")
c = open(os.path.join(W, "course.py"), encoding="utf-8").read()
c = c.replace('"weights": {"hw": 3, "ppt": 3, "case": 0.5, "lt": 1, "other": 1}', '"weights": {"hw": 5, "ppt": 2, "case": 0.2, "lt": 1, "other": 1}')
open(os.path.join(W, "course.py"), "w", encoding="utf-8").write(c)
r = run(W, "build.py")
import json as _json
bk = _json.load(open(os.path.join(W, "out", "parts", "bank-l100.json"), encoding="utf-8"))
def ws(kind, tag): return {x["w"] for x in bk[kind] if tag in x["tags"].split()}
ok(r.returncode == 0 and ws("terms", "hw") == {5} and ws("trans", "hw") == {5} and ws("qa", "hw") == {5}, "改了 exam.weights 后，作业原题的术语、翻译、问答权重都变成 5")
ok(ws("terms", "case") <= {0.2, 5, 2}, "判例术语权重按配置（0.2，带 hw/ppt 的取较大）")
ok(all("w" in x for x in bk["terms"]), "每个术语都有权重")

shutil.rmtree(tmp, ignore_errors=True)
print("全部通过" if not fails else f"{fails} 项未通过")
sys.exit(1 if fails else 0)
