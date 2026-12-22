"""36-week plan per grade (Jun, 2026-12-22): 5 stories a week (Mon-Thu story + Fri longer writing),
36 weeks = 180 stories a year, holidays get a few specials. Weeks 1-12 are already written (kept from
the old 52-week plan in stories/curriculum/g*.json); weeks 13-36 take every unit not yet covered,
in textbook order, two small units in one week where needed. Kanji follow the 2020 grade table.
Usage: python3 tools/curriculum36.py stories/curriculum"""
import json, re, sys, os, collections
sys.path.insert(0, os.path.dirname(__file__))
import curriculum as C
import stories as S

# Jun: G1 katakana earlier (was September), G3 romaji kept in early autumn.
C.U[1] = [((6 if f == 'かたかな' else m), f, k) for m, f, k in C.U[1]]
MONTHS = [(4,4),(5,4),(6,4),(7,2),(9,4),(10,4),(11,3),(12,2),(1,3),(2,3),(3,3)]   # 36 weeks
SPECIALS = [('夏休み', 6, '旅の 寄り道(週2回の 短い 話)と 1学期の 漢字の ふり返り'),
            ('冬休み', 3, 'それまでの 旅の ふり返りと 書いた 作文の 見直し'),
            ('春休み', 3, '1年の 旅の まとめと 次の 学年の ノートの 予告')]
FRIDAY = {1:'作文の 日: 3文で 書く(だれが・何を・どう 思った)', 2:'作文の 日: 5文で 書く(はじめ・中・おわり)',
          3:'作文の 日: 2段落で 書く(したこと・思ったこと)', 4:'作文の 日: 3段落 200字(はじめ・中・終わり)',
          5:'作文の 日: 300字の 意見文(主張・理由・まとめ)', 6:'作文の 日: 400字(主張・事例・反論への 答え・まとめ)'}
ARC = {1:'ことばの たね', 2:'町の 地図', 3:'海を こえる 手紙', 4:'ぼくらの 町の 新聞', 5:'宇宙へ とどけ', 6:'ぼくらの 本'}
POEM = {1:'ちいさな たねを まきました', 2:'町の 道に 花が さいた', 3:'海を こえて 手紙が とどく',
        4:'伝えたい 思いを 言葉に のせて', 5:'遠い 星まで とどけ この 声', 6:'(空白)つづきは きみが 書いて'}
FRIENDS = ['うさぎの ララ', 'くまの ゴン', 'ねこの ソラ', 'ひよこの ピヨ']

def used_kanji():
    dec = json.JSONDecoder(); by = collections.defaultdict(set)
    for l in open('index.html', encoding='utf-8').read().split('\n'):
        s = l.strip()
        if s.startswith(('PASSAGES.push(', 'PASSAGES.unshift(')): d = dec.raw_decode(s[s.index('(')+1:])[0]
        elif s.startswith('{"id"'):
            try: d = dec.raw_decode(s.rstrip(','))[0]
            except Exception: continue
        else: continue
        txt = ''.join(t if isinstance(t, str) else t[0] for t in d['tokens'])
        by[d['level']] |= set(re.findall(r'[一-鿿]', txt))
    return by

def kanji_2020(g):
    ks = [k for k in S.KD if S.grade(k) == g]
    return sorted(ks, key=lambda k: S.KD[k].get('freq') or 9999)

def build(g, old, used):
    plan = []
    done = set(x['focus'] for x in old[:12])
    for x in old[:12]:
        plan.append(dict(x, written=True, kanji=[k for k in x['kanji'] if S.grade(k) == g]))
    rest = [(m, f, k) for m, f, k in C.U[g] if f not in done]
    rest = list(collections.OrderedDict(((f, (m, f, k)) for m, f, k in rest)).values())
    rest.sort(key=lambda u: (u[0] - 4) % 12)   # school-year order (stable within a month)
    weeks = [m for m, n in MONTHS for _ in range(n)][12:]           # 24 weeks
    # pair units so that they fit in 24 weeks, keeping order
    slots = [[] for _ in weeks]; extra = len(rest) - len(weeks)
    i = 0
    for w in range(len(weeks)):
        take = 2 if extra > 0 and w % max(1, len(weeks) // max(1, extra)) == 0 else 1
        if take == 2: extra -= 1
        slots[w] = rest[i:i+take]; i += take
    left = rest[i:]
    for j, u in enumerate(left): slots[-1 - j % len(slots)].append(u)
    todo = [k for k in kanji_2020(g) if k not in used[g]]
    cut = [round(len(todo) * w / len(weeks)) for w in range(len(weeks) + 1)]   # even spread
    for w, (m, units) in enumerate(zip(weeks, slots)):
        wk = 13 + w; chap = (wk - 1) // 4 + 1
        units = units or [(m, '漢字と ことばの ふくしゅう', '生活')]
        plan.append({'week': wk, 'month': m, 'season': C.SEASON[m],
                     'focus': '/'.join(u[1] for u in units), 'genre': units[0][2],
                     'review': False, 'written': False, 'protagonist': 'マチャ',
                     'friends': FRIENDS, 'arc': ARC[g], 'chapter': chap,
                     'days': ['月: 物語', '火: 物語', '水: 物語', '木: 物語', '金: ' + FRIDAY[g]],
                     'modern': [C.MODERN[(wk*2 + g) % len(C.MODERN)], C.MODERN[(wk*2 + g + 7) % len(C.MODERN)]],
                     'kanji': todo[cut[w]:cut[w+1]]})
    return {'grade': g, 'stories_per_year': 180, 'weeks': 36, 'per_week': 5,
            'arc': ARC[g], 'poem_line': POEM[g], 'friday': FRIDAY[g],
            'specials': [{'name': n, 'stories': c, 'content': t} for n, c, t in SPECIALS],
            'kanji_total': len(kanji_2020(g)), 'kanji_in_written': len(used[g] & set(kanji_2020(g))),
            'plan': plan}

if __name__ == '__main__':
    out = sys.argv[1]; used = used_kanji()
    for g in range(1, 7):
        old = json.load(open(f'{out}/g{g}.json'))
        old = old['plan'] if isinstance(old, dict) else old
        p = build(g, old, used)
        json.dump(p, open(f'{out}/g{g}.json', 'w'), ensure_ascii=False, indent=1)
        planned = set(k for x in p['plan'] for k in x['kanji']) | used[g]
        miss = [k for k in kanji_2020(g) if k not in planned]
        print(g, len(p['plan']), 'weeks; kanji', p['kanji_total'], 'written', p['kanji_in_written'], 'missing', ''.join(miss),
              '| units/week max', max(x['focus'].count('/')+1 for x in p['plan']))
