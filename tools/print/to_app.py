"""The app's book = the print book (owner, 5 Dec 2026: «change the Obstetrics app as the print book, except each chapter keeps its own
colour theme; no Rapid Review; the content and pages as in the print book»).

    APP=1 python3 tools/print/build.py 1 2 3 4 5 6 7 && node tools/print/app_pages.js && python3 tools/print/to_app.py

reads build/print/app.json (every A4 page of the print layout as it stands, made by app_pages.js) and writes the app's book:
  content/book/NNN_<key>.html  one app page per print page (the A4 sheet, scaled to the app page 816 × 1152: same shape),
                               after the app's own front pages (cover, authors, this edition, reviewers, references) and a one-page Contents
  content/book/meta.json       pages (label, topic, key), topics (first page), chapters; kv = page-key version (see src/shell.html PKEY),
                               kvold = pages per topic in the old layout (page marks are carried over once)
  content/book/pp.css          the print styles, limited to these pages (.ppx), fonts renamed PInter / PSrc / PCairo
  assets/fonts/pp-*.woff2      the print fonts (same files as the PDF, cut to the characters the book uses) so lines break as in print
  assets/img/pp_*.jpg          the picture panels the print build cuts out of collages
build.py uses content/book when it exists; content/pages stays the source of the full text (the print build reads it), the Rapid Review is
not part of the app's book any more.
"""
import json, os, re, shutil, html
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
C = os.path.join(ROOT, 'content')
BOOK = os.path.join(C, 'book')
PR = os.path.join(ROOT, 'build', 'print')
APPW, APPH = 816, 1152
MM = 96 / 25.4
SCALE = min(APPW / (210 * MM), APPH / (297 * MM))
FRONT = [('a00_cover', '001'), ('a00b_authors', '002'), ('a00b1_about', '003'), ('a00b2_reviewers', '004'), ('a00e_refs', '007')]
FONTS = {'Inter': 'PInter', 'Src': 'PSrc', 'Cairo': 'PCairo'}


def scope_css(css):
    """every rule of the print CSS limited to .ppx; @page and the print @font-face dropped; fonts renamed"""
    out, i, n = [], 0, len(css)
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

    def block(s, pos):           # returns end index of the {...} block starting at s[pos] == '{'
        d = 0
        for j in range(pos, len(s)):
            if s[j] == '{': d += 1
            elif s[j] == '}':
                d -= 1
                if d == 0: return j
        return len(s) - 1

    def sel_split(sel):
        parts, d, cur = [], 0, ''
        for ch in sel:
            if ch == '(': d += 1
            elif ch == ')': d -= 1
            if ch == ',' and d == 0:
                parts.append(cur); cur = ''
            else:
                cur += ch
        parts.append(cur)
        return [p.strip() for p in parts if p.strip()]

    def pre(sel):
        s = re.sub(r'\.(-?[A-Za-z_][\w-]*)', lambda m: '.q-' + m.group(1), sel.strip())   # the page's own class names (see QCLS)
        m = re.match(r'^(:root|html|body)\b(.*)$', s)
        if m:
            rest = m.group(2).strip()
            return '.ppx' + ((' ' + rest) if rest and not rest.startswith((':', '.', '[')) else rest)
        return '.ppx ' + s

    def decl(d):
        for a, b in FONTS.items():
            d = re.sub(r"(?<![\w-])'%s'(?![\w-])" % a, "'%s'" % b, d)
            d = re.sub(r'(?<![\w\'-])%s(?![\w\'-])' % a, b, d)
        return d

    def walk(s):
        res, k = [], 0
        while k < len(s):
            ob = s.find('{', k)
            if ob < 0: break
            head = s[k:ob].strip()
            cb = block(s, ob)
            body = s[ob + 1:cb]
            if head.startswith('@media'):
                if 'print' not in head:
                    res.append(head + '{' + walk(body) + '}')
            elif head.startswith(('@page', '@font-face')):
                pass
            elif head.startswith('@'):
                res.append(head + '{' + body + '}')
            elif head:
                res.append(','.join(pre(x) for x in sel_split(head)) + '{' + decl(body) + '}')
            k = cb + 1
        return ''.join(res)
    return walk(css)


def fonts(text):
    """the print fonts as woff2, cut to the characters of the book (kerning and every layout feature kept, so the lines break as in print)"""
    src = os.path.join(ROOT, 'assets', 'fonts', 'print')
    dst = os.path.join(ROOT, 'assets', 'fonts')
    chars = set(text) | set(chr(c) for c in range(0x20, 0x7f)) | set('–—‘’“”•·…→←↑↓≥≤±×°µ')
    faces = []
    for fn in sorted(os.listdir(src)):
        if not fn.endswith('.ttf'): continue
        fam, w = fn[:-4].rsplit('-', 1)
        name = {'inter': 'PInter', 'sourceserif4': 'PSrc', 'cairo': 'PCairo'}[fam]
        out = os.path.join(dst, 'pp-%s-%s.woff2' % (fam, w))
        opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']; opt.name_IDs = ['*']; opt.notdef_outline = True
        opt.hinting = False; opt.desubroutinize = True
        f = TTFont(os.path.join(src, fn))
        sub = subset.Subsetter(opt)
        sub.populate(unicodes=[ord(c) for c in chars])
        sub.subset(f)
        f.flavor = 'woff2'
        f.save(out)
        wt = int(w)
        if name == 'PSrc':      # the print CSS gives each serif file a range of weights
            rng = {400: '100 500', 600: '550 650', 700: '651 900'}[wt]
        elif name == 'PCairo':
            rng = {400: '100 500', 700: '501 900'}[wt]
        else:
            rng = str(wt)
        faces.append("@font-face{font-family:'%s';src:url(fonts/%s) format('woff2');font-weight:%s;font-style:normal;font-display:block%s}" % (
            name, os.path.basename(out), rng, ';unicode-range:U+0600-06FF,U+FB50-FEFF' if name == 'PCairo' else ''))
    return ''.join(faces)


def qcls(s):
    """every class inside a print page gets the prefix q- (QCLS): the app has its own rules for names such as frow, box, bh, lt, nw, tc-c,
    which turned picture rows into grids and changed sizes on these pages"""
    return re.sub(r'(\sclass=")([^"]*)(")', lambda m: m.group(1) + ' '.join('q-' + c for c in m.group(2).split()) + m.group(3), s)


def fix_paths(s, panels):
    """picture paths of the print build (relative to build/print) → the app's img/; panels cut by the print build → img/pp_<name>"""
    def pan(m):
        n = m.group(1)
        if not os.path.exists(os.path.join(PR, 'img', n)): return m.group(0)
        panels.add(n)
        return 'src="img/pp_%s"' % n
    s = re.sub(r'src="img/([^"/]+)"', pan, s)
    return s.replace('../../assets/img/', 'img/').replace('../../ishrah/img/mr/logo-smra.webp', 'img/logo-smra.webp')


SEE = re.compile(r'(\b[Ss]ee (?:also |topic |section )?)(\d\.\d{1,2}(?:\.\d+)?(?:(?:,| and| or) \d\.\d{1,2}(?:\.\d+)?)*)')
NUM = re.compile(r'\d\.\d{1,2}(?:\.\d+)?')


def see_links(s, pno):
    """«(see 2.2)» in the text: a tap opens that topic, as in the app (owner, 5 Dec 2026: «click to go to the topic works as before»)"""
    def link(m):
        def one(n):
            no = '.'.join(n.group(0).split('.')[:2])
            return '<span class="q-xr" data-p="%d">%s</span>' % (pno[no], n.group(0)) if no in pno else n.group(0)
        return m.group(1) + NUM.sub(one, m.group(2))
    parts, svg = re.split(r'(<[^>]+>)', s), 0
    for j, x in enumerate(parts):
        if x.startswith('<'):
            if re.match(r'<svg\b', x): svg += 1
            elif x.startswith('</svg'): svg -= 1
        elif not svg and 'ee ' in x:
            parts[j] = SEE.sub(link, x)
    return ''.join(parts)


def main():
    d = json.load(open(os.path.join(PR, 'app.json'), encoding='utf-8'))
    meta = json.load(open(os.path.join(C, 'meta.json'), encoding='utf-8'))
    topics = [t for t in meta['topics'] if t['id'] != 'rr']
    by_no = {t['no']: t for t in topics}
    if os.path.exists(BOOK): shutil.rmtree(BOOK)
    os.makedirs(BOOK)
    pages, out = [], []          # meta pages, (key, html)
    for f, num in FRONT:
        src = open(os.path.join(C, 'pages', '%s_%s.html' % (num, f)), encoding='utf-8').read()
        lab = next(p['label'] for p in meta['pages'] if p['f'] == f)
        out.append((f, src))
        pages.append({'label': lab, 't': '', 'f': f})
    assert len(out) + 1 == d['front'], 'app_pages.js FRONT must be the front pages + Contents'
    panels = set()
    wrap = lambda key, n, cls, inner: '<section class="page pp %s" id="p%d" data-file="%s"><div class="ppx">%s</div></section>' % (cls, n, key, inner)
    out.append(('a01_contents', None))
    pages.append({'label': 'Contents', 't': '', 'f': 'a01_contents'})
    cur, kn, ab, gl, label = None, {}, 0, 0, ''
    for pg in d['pages']:
        n = pg['app']
        m = re.search(r'\bc(\d)\b', pg['cls'])
        ch = int(m.group(1)) if m else 0
        if pg['cov']:
            key, t, label = 'k%d_cover' % ch, '', 'Chapter %d · %s' % (ch, next(c['name'] for c in meta['chapters'] if c['n'] == ch))
            cur = None
        elif pg['head'] == 'Abbreviations':
            ab += 1; key, t, label = 'a02_abbr%d' % ab, '', 'Abbreviations'
        elif pg['head'] == 'Glossary':
            gl += 1; key, t, label = 'z9_gloss%d' % gl, '', 'Glossary'
        else:
            no = pg['tps'][0] if pg['tps'] else cur
            if pg['tt']: no = pg['tt'][0] if not pg['tps'] else pg['tps'][0]
            tp = by_no[no]
            if tp['no'] != cur: label = ''
            cur = tp['no']
            t = tp['id']
            kn[t] = kn.get(t, 0) + 1
            key = 'c%dp%03d_%s%d' % (ch, n, t, kn[t])
            label = pg['h2'] or label or tp['title']
        body = qcls(fix_paths(pg['html'], panels))
        out.append((key, wrap(key, n, 'c%d' % ch if ch else 'c0', body)))
        pages.append({'label': label, 't': t, 'f': key})
    # Contents page
    ci = [k for k, _ in out].index('a01_contents')
    out[ci] = ('a01_contents', wrap('a01_contents', ci + 1, 'c0', qcls(fix_paths(d['contents'], panels))))
    # first page of every topic
    first = {}
    for i, p in enumerate(pages):
        if p['t'] and p['t'] not in first: first[p['t']] = i + 1
    pno = {t['no']: first[t['id']] for t in topics if t['id'] in first}
    for i, (k, s) in enumerate(out):
        s = re.sub(r'(<section\b[^>]*?\bid=")p\d+(")', lambda m: m.group(1) + 'p%d' % (i + 1) + m.group(2), s, count=1)
        if k.startswith('c'):
            s = see_links(s, pno)
        open(os.path.join(BOOK, '%03d_%s.html' % (i + 1, k)), 'w', encoding='utf-8').write(s)
    nt = [dict(t, p=first[t['id']]) for t in topics if t['id'] in first]
    kvold = {}
    for p in meta['pages']:
        if p.get('t') and p['t'] != 'rr': kvold[p['t']] = kvold.get(p['t'], 0) + 1
    json.dump({'pages': pages, 'topics': nt, 'chapters': meta['chapters'], 'kv': 'p', 'kvold': kvold},
              open(os.path.join(BOOK, 'meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # picture panels cut by the print build
    for p in sorted(panels):
        shutil.copy(os.path.join(PR, 'img', p), os.path.join(ROOT, 'assets', 'img', 'pp_' + p))
    # styles: the page box, the print CSS limited to .ppx, the fonts
    text = re.sub(r'<[^>]+>', ' ', ' '.join(s for _, s in out if s))
    text = html.unescape(text) + html.unescape(d['css'])
    css = ('.bk section.page.pp{position:relative;width:%dpx;height:%dpx;padding:0;margin:0;overflow:hidden;background:#fff;color:#1c1917}'
           '.bk section.page.pp>.ppx{position:absolute;left:0;top:0;width:210mm;height:297mm;transform:scale(%.5f);transform-origin:0 0;text-align:left}'
           '.ppx [data-p]{cursor:pointer}'
           '.ppx .q-xr{color:var(--tb,#1f3a68);font-weight:600;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px;padding:6px 8px;margin:-6px -8px}'   # a bigger place to tap; the text does not move
           # the app's body settings that would change the letters (Inter's alternate glyphs and tabular figures) are not inherited
           # the tap meanings the app adds (span.gl, span.ab) stay plain text: the app also has an old .ab rule (a 40 px round badge)
           '.bk section.page.pp .ppx :is(.gl,.ab){display:inline;width:auto;height:auto;border-radius:0;background:none;color:inherit;position:static;padding:0;margin:0;font:inherit;place-items:normal}'
           '.bk section.page.pp .ppx{font-feature-settings:normal;font-variant-numeric:normal;letter-spacing:normal;word-spacing:normal;text-transform:none;font-kerning:auto;-webkit-text-size-adjust:none;text-size-adjust:none}' % (APPW, APPH, SCALE))
    css = fonts(text) + css + scope_css(d['css'])
    open(os.path.join(BOOK, 'pp.css'), 'w', encoding='utf-8').write(css)
    print('book: %d pages (%d front, contents, %d print pages) · %d topics · %d picture panels · css %d KB · scale %.4f' % (
        len(out), len(FRONT), len(d['pages']), len(nt), len(panels), len(css) // 1024, SCALE))


if __name__ == '__main__':
    main()
