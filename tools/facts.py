# -*- coding: utf-8 -*-
"""列出讲义里需要核实的事实说法：python3 tools/facts.py 课号 [--all]

扫描这一课各部分讲解、标注说明、题目解析、对照卡片、题库提示里提到的法律名称、条号、条约、判例、机构、年份，
逐条列出（不扫课文原文和参考译文）。交付前对每一条：
  - 本次制作中检索核实过的：在那句话末尾注明出处，如“（来源：全国人大网）”，以后就不再列出；
  - 核实发现说错了的：改正，并注明出处；
  - 没有核实的：在那句话里写“待核”，并记进 进度.md 的待核清单。
默认只列既没写“待核”、也没写“来源”的；加 --all 全部列出。"""
import os, re, sys, importlib

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "content")); sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import shutil; shutil.rmtree(os.path.join(HERE, "content", "__pycache__"), ignore_errors=True)
from course import LESSONS

FACT = re.compile(
    r"第[〇一二三四五六七八九十百零\d]+(?:条|款)|§\s*\d|\bArt(?:icle|\.)\s*\d|U\.S\.C\.|C\.F\.R\."
    r"|(?:1[6-9]|20)\d\d\s*年[^，。；]{0,12}(?:修订|修正|施行|生效|废止|设立|成立|通过|加入|颁布)")
MARK = re.compile(r"\{[a-z]\|[^|{}]*\|([^{}]*)\}")
SKIP_KEYS = {"en", "zh", "q", "opts", "key", "n", "id", "file", "paras_src"}  # 课文原文、参考译文、题干与选项不扫

def strings(obj, path, out):
    if isinstance(obj, str):
        out.append((path, obj))
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k == "en" and isinstance(v, str):  # 原文不扫，但标注里的说明要扫
                for g in MARK.findall(v): out.append((path + ".标注", g))
            elif k not in SKIP_KEYS:
                strings(v, f"{path}.{k}", out)
    elif isinstance(obj, (list, tuple)):
        for i, v in enumerate(obj): strings(v, f"{path}[{i}]", out)

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    no = int(sys.argv[1]); show_all = "--all" in sys.argv
    if no == 100 and not show_all:
        print("示范课的法条、日期等说法已由框架作者逐条核对（全国人大网、最高人民法院网等），不再列出；要看全部请加 --all。"); return
    L = next((x for x in LESSONS if x["no"] == no), None)
    if not L: sys.exit(f"course.py 里没有第 {no} 课")
    mods = [p["content"] for p in L["parts"] if p.get("status") == "ready" and p.get("content")]
    if os.path.exists(os.path.join(HERE, "content", f"l{no}_bank.py")): mods.append(f"l{no}_bank")
    src = ""
    for f in sorted(os.listdir(os.path.join(HERE, "sources"))):
        if re.match(rf"^(?:L|HW|ANS|NOTES?){no:02d}\b", f) or re.match(rf"^[A-Z]+{no:02d}[.\-_]", f):
            try: src += open(os.path.join(HERE, "sources", f), encoding="utf-8").read()
            except Exception: pass
    sq = re.sub(r"\s+", "", src)
    def from_book(sent):
        """这句话里的每个法条、条约、日期说法都能在本课资料里原样找到，就算课本自己的内容，不列。"""
        toks = [re.sub(r"\s+", "", m.group(0)) for m in FACT.finditer(sent)]
        return bool(sq) and all(t in sq for t in toks)
    rows, seen = [], set()
    for name in mods:
        mod = importlib.import_module(name)
        out = []
        for k in dir(mod):
            if k.isupper() and k not in ("LT", "EN"): strings(getattr(mod, k), k, out)
        for path, text in out:
            for sent in re.split(r"(?<=[。；！？])", text):
                sent = sent.strip()
                if not sent or not FACT.search(sent) or (not show_all and from_book(sent)): continue
                tag = "待核" if "待核" in sent else "有来源" if re.search(r"来源|出处|已核|见 ?http", sent) else "需确认"
                key = (name, sent)
                if key in seen: continue
                seen.add(key)
                if show_all or tag == "需确认": rows.append((name, path, tag, sent))
    for name, path, tag, sent in rows:
        print(f"[{tag}] {name}.py  {path}\n    {sent[:300]}")
    total = len(rows)
    print(f"\n第 {no} 课：{total} 句{'（全部）' if show_all else '既没写“待核”也没写来源'}的事实说法。"
          "逐条处理：检索核实的注明来源；没核实的写“待核”并记进 进度.md 待核清单。")

if __name__ == "__main__":
    main()
