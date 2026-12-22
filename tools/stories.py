"""Convert story markup to app JSON and check kanji grade + readings."""
import json, re, sys
from sudachipy import dictionary
TOK = dictionary.Dictionary().tokenizer()
KD = json.load(open(__import__('os').environ.get('KANJI_JSON', '/tmp/kd/kanji.json')))  # davidluzgouveia/kanji-data kanji.json
G4_2020 = set("茨媛岡潟岐熊香佐埼崎滋鹿縄井沖栃奈梨阪阜賀群徳富城")
G5_2020 = set("囲紀喜救型航告殺士史象賞貯停堂得毒費粉脈歴")   # moved 4 -> 5 in the 2020 table
G6_2020 = set("胃腸恩券承舌銭退敵俵預")                      # moved 4/5 -> 6 in the 2020 table
def grade2020(k, old):
    if k in G4_2020: return 4
    if k in G5_2020: return 5
    if k in G6_2020: return 6
    return old
def grade(k):
    g = (KD.get(k) or {}).get('grade')
    g = grade2020(k, g if g and g <= 6 else 9)
    return g
KANJI = re.compile(r'[一-鿿々]')
NOGRADE = set('々')
FIX={'日本':'にほん','明日':'あした','四人':'よにん','四年生':'よねんせい','二日目':'ふつかめ','十周':'じっしゅう','今日':'きょう','市場':'いちば','米':'こめ','一本':'いっぽん','四時':'よじ','十日':'とおか','高さ':'たかさ','上':'うえ'}
def kata2hira(s): return ''.join(chr(ord(c)-96) if 'ァ' <= c <= 'ヶ' else c for c in s)
def reading(s): return ''.join(FIX.get(m.surface()) or kata2hira(m.reading_form()) for m in TOK.tokenize(s))
def ruby(s):
    out = []
    for m in TOK.tokenize(s):
        w = m.surface()
        if not KANJI.search(w): out.append(w); continue
        r = FIX.get(w) or kata2hira(m.reading_form())
        # strip shared kana tail/head so ruby sits on kanji only
        a, b = w, r
        tail = ''
        while a and b and a[-1] == b[-1] and not KANJI.match(a[-1]): tail = a[-1]+tail; a, b = a[:-1], b[:-1]
        head = ''
        while a and b and a[0] == b[0] and not KANJI.match(a[0]): head += a[0]; a, b = a[1:], b[1:]
        out.append(f"{head}{{{a}|{b}}}{tail}")
    return ''.join(out)
def parse(path):
    stories, cur = [], None
    for line in open(path, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line.strip(): continue
        if line.startswith('@ '):
            sid, title, lv = [x.strip() for x in line[2:].split('|')]
            cur = {"id": sid, "title": f"{title} (Grade {lv})", "level": int(lv), "tokens": [], "qs": []}
            stories.append(cur)
        elif line.startswith('Q '):
            p = [x.strip() for x in line[2:].split('|')]
            opts = p[1:-1]; a = [i for i, o in enumerate(opts) if o.startswith('*')][0]
            cur["qs"].append({"t": "choice", "q": p[0], "opts": [o.lstrip('*') for o in opts], "a": a, "why": p[-1]})
        elif line.startswith('W '):
            q, m = [x.strip() for x in line[2:].split('|')]
            cur["write"] = {"q": q, "model": m}
        else:
            for m in re.finditer(r'\{([^|{}]+)\|([^|{}]+)\|([^{}]+)\}|([^{}]+)', line):
                cur["tokens"].append([m[1], m[2], m[3]] if m[1] else m[4])
    return stories
def check(st):
    issues = []; lv = st["level"]
    text = ''.join(t if isinstance(t, str) else t[0] for t in st["tokens"])
    for t in st["tokens"]:
        if isinstance(t, str):
            if KANJI.search(t): issues.append(f"kanji outside token: {t}")
        else:
            r = reading(t[0])
            if r != t[1]: issues.append(f"reading? {t[0]} given {t[1]} sudachi {r}")
    others = [q["q"] for q in st["qs"]] + [o for q in st["qs"] for o in q["opts"]] + [st["write"]["q"], st["write"]["model"]]
    for s in [text, st["title"]] + others:
        for k in set(KANJI.findall(s)):
            if k not in NOGRADE and grade(k) > lv: issues.append(f"above grade: {k}(G{grade(k)}) in {s[:20]}")
    return text, others, issues
if __name__ == '__main__':
    out = []
    for p in sys.argv[2:]:
        for st in parse(p):
            text, others, issues = check(st)
            print(st["id"], st["title"], len(text.replace(' ', '')), 'chars', len(st["qs"]), 'qs')
            for i in issues: print('   !', i)
            st["_ruby"] = {s: ruby(s) for s in others if KANJI.search(s)}
            out.append(st)
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
