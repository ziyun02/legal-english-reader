"""逐字核对：python3 tools/verbatim.py 11
把第 N 课已写好的段落原文（去掉标注后）与 sources/L{NN}.md 课本文字比对，报告对不上的段落。
比对时忽略空白、数字（脚注编号）和引号样式差异，行末断词接回；句子在行末被脚注、页眉整块隔开一处的不报，其余任何一处不同都报；对不上时给出课本里最接近的片段，方便判断是自己抄错还是课本本身的问题。
只有确认课本本身有误时，才写“勘误”；自己抄错的，改成和课本一致。"""
import sys, os, re, importlib, difflib
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "content")); sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import shutil; shutil.rmtree(os.path.join(HERE, "content", "__pycache__"), ignore_errors=True)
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
def strip_zh(t):
    """课本判例里夹注的中文释义不算原文：去掉含中文的括号（由内向外，可嵌套，如“（(年代……)）”），再去掉因此留下的空括号。"""
    while True:
        t2 = re.sub(r"[（(][^（）()]*[\u4e00-\u9fff][^（）()]*[）)]", "", t)
        t2 = re.sub(r"[（(][ \t]*[）)]", "", t2)
        if t2 == t: return t
        t = t2
S = norm(strip_zh(src))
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
def line_ends(text):
    """按 norm 之后的位置，记下课本每一行在哪里结束（下一行从哪里开始）。"""
    ends, pos = set(), 0
    for line in text.split("\n"):
        pos += len(norm(line)); ends.add(pos)
    return ends
_SRC_NC = strip_zh(src)
_DEHY = lambda t: re.sub(r"(?<=[A-Za-z])-[ \t]*\n(?:[ \t]*\n)*(?=[ \t]*[a-z])", "\n", t)  # 行末断词“liti-\ngation”接回去；真连字符的词另有原样版本兜底
# 英文句子另用一份去掉全部中文夹注的版本比对：课本里有些夹注括号不配对、跨行或嵌套（如“libertarian(思想或行动等的)自由论者）Cato”），上面的规则去不干净
_CJK = re.compile(r"[（(]?[（(\s\d]*[\u4e00-\u9fff](?:[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef\s\d,;:()（）\-]*[\u4e00-\u9fff）)])?")
_SRC_EN = _CJK.sub(" ", src)
VARIANTS = [(norm(t), line_ends(t)) for t in (_SRC_NC, src, _DEHY(_SRC_NC), _DEHY(src), _SRC_EN, _DEHY(_SRC_EN))]

def split_ok(p, T, ends, gap=6000):
    """句子被课本里的脚注、页眉、页码整块隔开时：前一截在课本里恰好到某一行行末为止，
    后一截从隔开的那块之后某一行的行首开始，两截相隔不远，就算对得上。"""
    for k in range(3, len(p) - 2):
        a, b = p[:k], p[k:]
        i = T.find(a)
        while i >= 0:
            if i + k in ends:
                j = T.find(b, i + k + 1)
                while 0 <= j <= i + k + gap:
                    if j in ends: return True
                    j = T.find(b, j + 1)
            i = T.find(a, i + 1)
    return False

bad = 0
for f, n, t in paras:
    for piece in re.split(r"(?<=[.;:?!。；：])\s+", t):
        p = norm(piece)
        if len(p) < 25 or any(p in T for T, _ in VARIANTS): continue
        if any(split_ok(p, T, E) for T, E in VARIANTS): continue  # 句子被课本里的脚注、页眉整块隔开一处
        bad += 1
        p = norm(piece); i = S.find(p[:20])
        near = S[i:i + len(p) + 20] if i >= 0 else "（找不到开头）"
        print(f"{f} {n if isinstance(n, str) else '¶' + str(n)}: 对不上\n  讲义: {piece}\n  课本: {near}\n")
print(f"共检查 {len(paras)} 段，{bad} 处对不上")
if bad:
    print("对不上的，先对照纸质课本：是自己抄错就改讲义；是 sources 里的文字提取有误（顺序错乱、漏字、乱码）就把 sources 改成和纸质课本一致；"
          "纸质课本本身就是这样（错字、错印），讲义照录并写“勘误”，这一处会一直报，在进度文件里记一笔即可。")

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

