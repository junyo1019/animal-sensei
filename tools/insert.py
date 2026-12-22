"""Insert converted stories (from stories.py output JSON) into index.html after the last RUBY block."""
import json, re, sys
FIXES = [(r'\{何\|なん\}(?=[をがにかも])', '{何|なに}'), (r'\{一\|いち\}ぴき', '{一|いっ}ぴき'),
         (r'\{四\|よん\}\{(年生|人)', r'{四|よ}{\1'), (r'\{一回\|いちかい\}', '{一回|いっかい}'), (r'\{パン屋\|ぱんや\}', 'パン{屋|や}'), (r'\{草\|くさ\}の \{間\|ま\}', '{草|くさ}の {間|あいだ}'),
         (r'\{言\|ゆ\}う', '{言|い}う'), (r'\{何時\|いつ\}', '{何時|なんじ}'), (r'\{何\|なん\}\{分\|ぶん\}', '{何|なん}{分|ぷん}'),
         (r'\{一\|いち\}\{分\|ふん\}', '{一|いっ}{分|ぷん}'), (r'\{(二十|三十|十)\|(\w+?)じゅう\}\{分\|ふん\}', r'{\1|\2じゅっ}{分|ぷん}'),
         (r'\{十\|じゅう\}\{分\|ふん\}', '{十|じゅっ}{分|ぷん}'), (r'\{何\|なに\}に \{数\|すう\}', '{何|なに}に {数|かず}'),
         (r'\{毎月\|まいつき\} \{一\|いち\}\{日\|にち\}', '{毎月|まいつき} {一日|ついたち}'), (r'\{三\|さん\}\{十分\|じゅうぶん\}', '{三十分|さんじゅっぷん}'),
         (r'やる\{方\|かた\}', 'やる{方|ほう}'), (r'\{一\|いち\}\{週間\|しゅうかん\}', '{一|いっ}{週間|しゅうかん}'),
         (r'\{一\|いち\}か\{月\|げつ\}', '{一|いっ}か{月|げつ}'), (r'\{四\|よん\}\{時\|じ\}', '{四|よ}{時|じ}'),
         ]
PLAIN = [('「{明|あきら}」は、「{日|にち}」と 「{月|がつ}」', '「{明|めい}」は、「{日|ひ}」と 「{月|つき}」'), ('「{持|もち}」', '「{持|じ}」'),
         ('{一|いち}{日|にち}{中|ちゅう}', '{一日中|いちにちじゅう}'), ('に {一|いち}{日|にち}', 'に {一日|いちにち}')]
def fix(r):
    for a, b in FIXES: r = re.sub(a, b, r)
    for a, b in PLAIN: r = r.replace(a, b)
    return r
st = json.load(open(sys.argv[1])); label = sys.argv[2]
ruby, lines = {}, []
for s in st:
    for k, v in s.pop('_ruby').items(): ruby[k] = fix(v)
    lines.append('PASSAGES.push(' + json.dumps(s, ensure_ascii=False) + ');')
block = f'// --- {label} ---\n' + '\n'.join(lines) + '\nObject.assign(RUBY,' + json.dumps(ruby, ensure_ascii=False) + ');'
L = open('index.html').read().split('\n')
i = [n for n, l in enumerate(L) if l.startswith('Object.assign(RUBY,')][-1]
L.insert(i + 1, block); open('index.html', 'w').write('\n'.join(L))
for v in ruby.values():
    if '回' in v or '方' in v: print(v)
