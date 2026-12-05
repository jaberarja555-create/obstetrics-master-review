"""Print book: which Rapid Review facts are not in the chapter text?

For every topic of the chosen chapters, each Rapid Review fact (content/rr/<topic>.json, facts joined by " · ", exam scenarios
"sc" and traps "tr") is checked against the plain text of the topic's pages: a fact counts as present when every number in it and
most of its key words are found in the topic. Usage: python3 tools/print/rrcheck.py 1 [2 ...]  → build/print/rrmissing.json
"""
import json, os, re, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES = os.path.join(ROOT, 'content', 'pages')
STOP = set('the a an of and or in on at to for with by is are be was as from that this it its not no than then into after before over under per each any all most more less only also when which who what how does do can may will within about very'.split())


def plain(s):
    s = re.sub(r'<svg[\s\S]*?</svg>', ' ', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s).replace(' ', ' ').replace('\xa0', ' ')
    return re.sub(r'\s+', ' ', s).lower()


def norm_num(t):
    return t.replace('–', '-').replace('—', '-').replace(',', '')


def nums(s):
    return [norm_num(x) for x in re.findall(r'\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?', s)]


def words(s):
    return [w for w in re.findall(r'[a-z][a-z\-]{3,}', s) if w not in STOP]


def topic_text(tid):
    out = []
    for f in sorted(os.listdir(PAGES)):
        m = re.match(r'\d+_c\d+s\d+p\d+(?:x\d+)?_([a-z]+)\d+\.html$', f)
        if m and m.group(1) == tid:
            out.append(plain(open(os.path.join(PAGES, f), encoding='utf-8').read()))
    return ' '.join(out)


def present(fact, text):
    p = plain(fact)
    tn = norm_num(text)
    ns = nums(p)
    if any(n not in tn and n.split('-')[0] not in tn for n in ns):
        return False, 'number'
    ws = words(p)
    if not ws:
        return True, ''
    hit = sum(1 for w in ws if w[:6] in text)
    return (hit / len(ws) >= 0.7), 'words %d/%d' % (hit, len(ws))


def split_top(s):
    out, depth, cur = [], 0, ''
    i = 0
    while i < len(s):
        c = s[i]
        if c in '([':
            depth += 1
        elif c in ')]':
            depth -= 1
        if depth == 0 and s.startswith(' · ', i):
            out.append(cur); cur = ''; i += 3; continue
        cur += c; i += 1
    out.append(cur)
    return [x.strip() for x in out if x.strip()]


def check(ch):
    meta = json.load(open(os.path.join(ROOT, 'content', 'meta.json'), encoding='utf-8'))
    res = {}
    for t in meta['topics']:
        if t.get('ch') != ch:
            continue
        p = os.path.join(ROOT, 'content', 'rr', t['id'] + '.json')
        if not os.path.exists(p):
            continue
        rr = json.load(open(p, encoding='utf-8'))
        text = topic_text(t['id'])
        miss = []
        for sec in rr.get('f', []):
            title, body = sec[0], sec[1]
            extra = sec[2] if len(sec) > 2 and isinstance(sec[2], dict) else {}
            for fact in split_top(body):
                ok, why = present(fact, text)
                if not ok:
                    miss.append({'sec': title, 'kind': 'fact', 'html': fact, 'why': why})
            for k in ('sc', 'tr'):
                for x in extra.get(k, []):
                    ok, why = present(x, text)
                    if not ok:
                        miss.append({'sec': title, 'kind': k, 'html': x, 'why': why})
        res[t['id']] = {'no': t['no'], 'title': t['title'], 'missing': miss}
    return res


if __name__ == '__main__':
    chs = [int(x) for x in sys.argv[1:]] or [1]
    out = {}
    for ch in chs:
        out.update(check(ch))
    os.makedirs(os.path.join(ROOT, 'build', 'print'), exist_ok=True)
    json.dump(out, open(os.path.join(ROOT, 'build', 'print', 'rrmissing.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for tid, r in out.items():
        print(r['no'], r['title'], len(r['missing']), 'not found')
        for m in r['missing']:
            print('   [%s|%s] %s :: %s' % (m['kind'], m['why'], m['sec'], plain(m['html'])[:150]))
