"""逐字核对：python3 tools/verbatim.py 11
把第 N 课已写好的段落原文（去掉标注后）与 sources/L{NN}.md 课本文字比对，报告对不上的段落。
比对时忽略空白、数字（脚注编号）和引号样式差异，句子被脚注隔开一处的不报；对不上时给出课本里最接近的片段，方便判断是自己抄错还是课本本身的问题。
只有确认课本本身有误时，才写“勘误”；自己抄错的，改成和课本一致。"""
import sys, os, re, importlib, difflib
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "content")); sys.path.insert(0, HERE)
no = int(sys.argv[1])
SPACES = "--spaces" in sys.argv  # 另查空格与标点：python3 tools/verbatim.py 100 --spaces
R = re.compile(r"\{[tlsgcx]\|([^|{}]+)\|[^{}]+\}")
def norm(s): return re.sub(r"[\s\d]+", "", s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace("—", "-").replace("–", "-"))
src = open(os.path.join(HERE, "sources", f"L{no:02d}.md"), encoding="utf-8").read()
_hw = os.path.join(HERE, "sources", f"HW{no:02d}.md")  # 作业原题（如汉译英句子）不在课本里，也一并比对
if os.path.exists(_hw): src += "\n" + open(_hw, encoding="utf-8").read()
# 判决书页眉（pdftotext -layout 提取时夹在句子中间）不算原文：Cite as …、页码 + 案名、Opinion of …、… J., concurring / dissenting。
# 只在原文文件里写了 <!-- verbatim: strip-page-headers --> 时才去掉（示范课 L100.md 写了）；课本原文不写，一行也不删，
# 以免课本里单独成行的案名标题（如 “MARBURY v. MADISON”）、“Opinion of the Court” 之类被当成页眉。
_HDR = re.compile(r"^[ \t]*(Cite as:.*|\d*[ \t]+[A-Z][A-Z.,'& ]+ v\. [A-Z][A-Z.,'& ]+[ \t]*\d*|Opinion of .*|[A-Z][A-Z.]+, (C\. )?J\., (concurring|dissenting).*)[ \t]*$", re.M)
if "<!-- verbatim: strip-page-headers -->" in src: src = _HDR.sub("", src)
S = norm(re.sub(r"[（(][^（）()]*[\u4e00-\u9fff][^（）()]*[）)]", "", src))  # 课本判例里夹注的中文释义不算原文
S_RAW = norm(src)  # 中文原文（如汉译英）里本来就有的括号内容不能删，这里另存一份原样的
paras, seen = [], set()
for name in sorted(os.listdir(os.path.join(HERE, "content"))):
    m = re.match(rf"l{no}_(\d+)\.py$", name)
    if not m: continue
    mod = importlib.import_module(name[:-3])
    def walk(o):
        if isinstance(o, dict):
            if "n" in o and isinstance(o.get("en"), str) and (name, o["n"], o["en"]) not in seen:  # 同一段（同号同文）既在 R1 里又在 SETS 里时只查一次；同号不同文的照样都查
                seen.add((name, o["n"], o["en"])); paras.append((name, o["n"], R.sub(r"\1", o["en"])))
            for v in o.values(): walk(v)
        elif isinstance(o, (list, tuple)):
            for v in o: walk(v)
    for k in dir(mod):
        if k.isupper(): walk(getattr(mod, k))
# 术语解说的课本原文（content/l{N}_lt.py 里的 LT、EN）也要逐字一致，一并核对（标签用块名，如 LT lt1a）
_lt = os.path.join(HERE, "content", f"l{no}_lt.py")
if os.path.exists(_lt):
    ltm = importlib.import_module(f"l{no}_lt")
    for d in ("LT", "EN"):
        for k, v in (getattr(ltm, d, {}) or {}).items():
            paras.append((f"l{no}_lt.py", f"{d} {k}", v["en"] if isinstance(v, dict) else v))
bad = 0
for f, n, t in paras:
    for piece in re.split(r"(?<=[.;:?!。；：])\s+", t):
        p = norm(piece)
        if len(p) < 25 or p in S or p in S_RAW: continue
        chunks = [p[i:i + 24] for i in range(0, len(p) - 12, 24)]
        miss = [c for c in chunks if c not in S and c not in S_RAW]
        if len(miss) <= 1 and len(chunks) > 2: continue  # 只差一处，多半是课本里脚注、页眉把句子隔开了
        bad += 1
        p = norm(piece); i = S.find(p[:20])
        near = S[i:i + len(p) + 20] if i >= 0 else "（找不到开头）"
        print(f"{f} {n if isinstance(n, str) else '¶' + str(n)}: 对不上\n  讲义: {piece}\n  课本: {near}\n")
print(f"共检查 {len(paras)} 段，{bad} 处对不上")

if SPACES:
    # 上面的比对忽略空白，查不出“标点前多了空格”“省略号前少了空格”这类问题。这里按原样（只把连续空白并成一个空格）再找一遍，
    # 列出每段与课本开始不一致的位置。页眉、页码、脚注把句子隔开，或者课本换行处把一个词拆成两半，也会列出来，这些可以忽略。
    flat = re.sub(r"\s+", " ", src)
    hits = 0
    for f, n, t in paras:
        t = re.sub(r"\s+", " ", t).strip(); i = 0
        while i < len(t):
            lo, hi = 0, len(t) - i
            while lo < hi:
                mid = (lo + hi + 1) // 2
                if t[i:i + mid] in flat: lo = mid
                else: hi = mid - 1
            j = i + lo
            if j >= len(t): break
            hits += 1
            print(f"{f} ¶{n}: …{t[max(0, j - 30):j]}⟦{t[j:j + 20]}⟧")
            i = j + 1
    print(f"空格与标点：{hits} 处与课本按原样不一致（页眉、脚注、换行处的可以忽略，其余请对照课本）")

