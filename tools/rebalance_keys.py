# -*- coding: utf-8 -*-
"""把选择题的正确答案分散到各个选项：python3 tools/rebalance_keys.py content/l3_4.py [V1,V2,CZ]

网页不打乱选项，如果正确答案总在 A，做题的人很快会发现规律（python3 build.py 会提示）。
这个工具逐题把正确选项和另一个位置的选项对调，同时改 key、glos（选项释义表）的顺序，
以及解析（ex、law）里“B «词»”“A、B、D 形近”“所以选 C。”这类提到选项字母的地方。
不写第二个参数时处理文件里所有带 opts 和 key 的题目（必须直接用 dict(...) 写）；已经分散的题组不动；易混词小测（CONFUSE）各组合在一起分配。
先备份或确认已提交（git），改完运行 build，并抽查几题解析里的字母。"""
import ast, re, random, sys
LET = "ABCDE"
def rebalance(path, set_names=None, seed=1):
    b = open(path, "rb").read()
    tree = ast.parse(b)
    starts = [0]
    for line in b.split(b"\n"): starts.append(starts[-1] + len(line) + 1)
    off = lambda ln, col: starts[ln - 1] + col
    span = lambda n: (off(n.lineno, n.col_offset), off(n.end_lineno, n.end_col_offset))
    groups = {}
    def collect(node, label):
        for sub in ast.walk(node):
            if isinstance(sub, ast.Call) and getattr(sub.func, "id", "") == "dict":
                kw = {k.arg: k.value for k in sub.keywords}
                if "opts" in kw and "key" in kw and isinstance(kw["key"], ast.Constant) and kw["key"].value in list(LET):
                    groups.setdefault(label, []).append(kw)
    for node in tree.body:
        if isinstance(node, ast.Assign) and isinstance(node.targets[0], ast.Name) and (set_names is None or node.targets[0].id in set_names):
            if node.targets[0].id == "CONFUSE":
                for i, g in enumerate(node.value.elts): collect(g, f"CONFUSE{i}")
            else: collect(node.value, node.targets[0].id)
    edits = []
    rnd = random.Random(seed)
    allq = [(lab, kw) for lab, items in groups.items() for kw in items]
    # 按组打散：同一组里各位置尽量均匀；CONFUSE 各小组合起来均匀
    buckets = {}
    for lab, kw in allq: buckets.setdefault("CONFUSE" if lab.startswith("CONFUSE") else lab, []).append(kw)
    stats = {}
    for lab, items in buckets.items():
        ks = [kw["key"].value for kw in items]
        if len(ks) < 5 or max(ks.count(x) for x in set(ks)) / len(ks) <= 0.6: continue  # 已经分散的组不动
        k = min(len(kw["opts"].elts) for kw in items)
        targets = [i % k for i in range(len(items))]; rnd.shuffle(targets)
        for kw, t in zip(items, targets):
            n = len(kw["opts"].elts); cur = LET.index(kw["key"].value)
            if t >= n: t = t % n
            stats.setdefault(lab, []).append(LET[t])
            if t == cur: continue
            mp = {LET[cur]: LET[t], LET[t]: LET[cur]}
            for lst in [kw["opts"]] + ([kw["glos"]] if "glos" in kw and isinstance(kw["glos"], ast.List) else []):
                el = lst.elts
                if len(el) != n: sys.exit(f"{lab}: glos 与 opts 数目不同")
                (a0, a1), (c0, c1) = span(el[cur]), span(el[t])
                edits.append((a0, a1, b[c0:c1])); edits.append((c0, c1, b[a0:a1]))
            s0, s1 = span(kw["key"]); edits.append((s0, s1, f'"{LET[t]}"'.encode()))
            for f in ("ex", "law"):
                v = kw.get(f)
                if v is None: continue
                for c in (v.elts if isinstance(v, ast.List) else [v]):
                    if not isinstance(c, ast.Constant): continue
                    c0, c1 = span(c); seg = b[c0:c1].decode()
                    new = re.sub(r"(?<![A-Za-z«])([A-E])(?=( «|、|\s*形近|。))", lambda m: mp.get(m.group(1), m.group(1)), seg)
                    if new != seg: edits.append((c0, c1, new.encode()))
    # 同一片段若既被选项交换又被字符串改写，不会重叠：选项与 ex 是不同节点
    edits.sort(key=lambda e: e[0], reverse=True)
    last = None
    for s0, s1, rep in edits:
        assert last is None or s1 <= last, "重叠编辑"
        b = b[:s0] + rep + b[s1:]; last = s0
    open(path, "wb").write(b)
    return stats
if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    st = rebalance(sys.argv[1], sys.argv[2].split(",") if len(sys.argv) > 2 else None, 1)
    if not st: sys.exit("没有需要改写的题组：要么答案已经分散，要么题目不是直接用 dict(opts=…, key=…) 写的（用了自定义函数包装的，工具读不懂，请改成 dict 写法或手工调整）。")
    for lab, ks in st.items(): print(f"{lab}：正确答案依次为 {' '.join(ks)}")
    print("已改写。请运行 python3 build.py 确认，再打开网页抽查几题的解析。")
