"""print short files: a long paragraph made of 3+ labelled parts («<b>Label:</b> …») becomes a bullet list (owner, 1 Dec 2026: «congested»)"""
import glob, re, sys
from bs4 import BeautifulSoup, NavigableString
for f in sorted(glob.glob('content/print/short/*.html')):
    raw = open(f, encoding='utf-8').read()
    s = BeautifulSoup(raw, 'html.parser')
    changed = 0
    for p in list(s.find_all('p')):
        if p.find_parent(class_='box') or p.find_parent('td'):
            continue
        kids = list(p.children)
        labs = [k for k in kids if getattr(k, 'name', None) == 'b' and k.get_text().strip().endswith(':')]
        if len(labs) < 3 or len(p.get_text()) <= 250:
            continue
        lead, items, cur = [], [], None
        for k in kids:
            if k in labs:
                cur = [k]; items.append(cur)
            elif cur is None:
                lead.append(k)
            else:
                cur.append(k)
        out = ''
        lt = ''.join(str(x) for x in lead).strip()
        if lt:
            out += '<p>%s</p>' % lt
        out += '<ul class="b">%s</ul>' % ''.join('<li>%s</li>' % ''.join(str(x) for x in it).strip() for it in items)
        p.replace_with(BeautifulSoup(out, 'html.parser'))
        changed += 1
    if changed:
        open(f, 'w', encoding='utf-8').write(str(s))
        print(f, changed)
