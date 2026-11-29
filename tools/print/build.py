"""Print book (owner, 29 Nov 2026: «a PDF to print for the students: A4, fair number of pages, nothing missed, easy language,
some colour but not too much, OSCE in the same book»).

The app pages (content/pages) are made for a phone: 13 pt, one column, large pictures, wide spacing (about 215 words a page). This tool
reads the SAME pages, joins every section that the app divided between pages, and writes one HTML laid out for A4 paper: serif text
in two columns, tables and wide drawings across the page, small pictures, the chapter colour on headings and box titles only.
The app's tap meanings become text: an abbreviation is written in full the first time in each chapter, and the chapter ends with its
abbreviations and a short glossary of the words the app explains. tools/print/render.js turns the HTML into the PDF.

Usage: python3 tools/print/build.py 1 [2 ...]   →  build/print/obs_print.html
"""
import json, os, re, sys, html, copy
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES = os.path.join(ROOT, 'content', 'pages')
OUT = os.path.join(ROOT, 'build', 'print')
IMG = '../../assets/img/'
COL_MM = 88.0            # one text column on A4 with 13 mm margins and a 7 mm gap
WIDE_MM = 184.0          # the whole text width
MIN_PT = 6.2             # smallest label size allowed in a drawing


def meta():
    return json.load(open(os.path.join(ROOT, 'content', 'meta.json'), encoding='utf-8'))


def chapter_colours():
    s = open(os.path.join(ROOT, 'src', 'shell.html'), encoding='utf-8').read()
    return dict(re.findall(r'\.c(\d)\{(--ch:[^}]*)\}', s))


def page_files(ch):
    out = []
    for f in sorted(os.listdir(PAGES)):
        m = re.match(r'\d+_c%ds\d+p\d+(?:x\d+)?_([a-z]+)\d+\.html$' % ch, f)
        if m:
            out.append((m.group(1), f))
    return out


def blocks(ch):
    """every .blk of the chapter in reading order, as (topic id, data-id, element)"""
    for tid, f in page_files(ch):
        soup = BeautifulSoup(open(os.path.join(PAGES, f), encoding='utf-8').read(), 'html.parser')
        main = soup.select_one('.main')
        if not main:
            continue
        for b in main.find_all('div', class_='blk', recursive=False):
            yield tid, b.get('data-id', ''), b


def merge(ch):
    """join the pieces of one section that the app spread over several pages"""
    topics = {}
    order = []
    last = None
    for tid, did, b in blocks(ch):
        if tid not in topics:
            topics[tid] = []
            order.append(tid)
        if last is not None and did and did == last[0] and last[2] == tid:
            prev = last[1]
            pmc, nmc = prev.select_one('.mc'), b.select_one('.mc')
            if pmc is not None and nmc is not None:
                kids = list(nmc.children)
                first = next((k for k in kids if isinstance(k, Tag)), None)
                plast = [k for k in pmc.children if isinstance(k, Tag)]
                plast = plast[-1] if plast else None
                # a table cut between pages with its header repeated: one table again
                if first is not None and plast is not None and first.name == 'table' and plast.name == 'table':
                    th1, th2 = plast.find('thead'), first.find('thead')
                    if (th1 is None) == (th2 is None) and (th1 is None or th1.get_text() == th2.get_text()):
                        tb = plast.find('tbody') or plast
                        for tr in (first.find('tbody') or first).find_all('tr', recursive=False):
                            tb.append(tr.extract())
                        first.extract()
                # a list cut between pages
                elif first is not None and plast is not None and first.name in ('ul', 'ol') and first.name == plast.name:
                    for li in first.find_all('li', recursive=False):
                        plast.append(li.extract())
                    first.extract()
                for k in list(nmc.children):
                    pmc.append(k.extract())
            else:
                for k in list(b.children):
                    prev.append(k.extract())
            continue
        topics[tid].append(b)
        last = (did, b, tid)
    return order, topics


# ---------------------------------------------------------------- abbreviations and tap meanings
class Terms:
    def __init__(self):
        self.seen = set()
        self.abbr = {}
        self.gloss = {}

    def full(self, data):
        t = (data or '').split(':')[0].strip()
        return t

    def lower_first(self, t):
        if len(t) > 1 and t[0].isupper() and t[1].islower():
            return t[0].lower() + t[1:]
        return t

    def run(self, root):
        for sp in list(root.select('span.ab')):
            ab = sp.get_text().strip()
            full = self.full(sp.get('data-a'))
            if ab and full:
                self.abbr.setdefault(ab, full)
            in_head = sp.find_parent(['h1', 'h2', 'h3', 'th']) is not None or sp.find_parent(class_='bh') is not None
            block = sp.find_parent(['p', 'li', 'td', 'div'])
            ctx = block.get_text(' ').lower() if block else ''
            key = ab
            if key not in self.seen and not in_head and full and full.lower() not in ctx:
                self.seen.add(key)
                sp.replace_with(BeautifulSoup('<span class="abx">%s <small>(%s)</small></span>' % (html.escape(ab), html.escape(self.lower_first(full))), 'html.parser'))
                continue
            if full and full.lower() in ctx:
                self.seen.add(key)
            sp.unwrap()
        for sp in list(root.select('span.gl')):
            d = sp.get('data-a') or ''
            if ':' in d:
                term, mean = d.split(':', 1)
                term = term.strip()
                if term and term.lower() not in (k.lower() for k in self.gloss):
                    self.gloss[term] = mean.strip()
            sp.unwrap()


# ---------------------------------------------------------------- drawings and pictures
def svg_place(svg):
    """one column, or the whole width, so that the smallest label prints at MIN_PT or more"""
    vb = svg.get('viewbox') or svg.get('viewBox') or ''
    parts = vb.replace(',', ' ').split()
    if len(parts) != 4:
        return 'col', None
    w = float(parts[2])
    sizes = [float(x) for x in re.findall(r'font-size[=:]"?\s*([\d.]+)', str(svg))] or [9.0]
    small = min(sizes)
    need = w * (MIN_PT * 0.3528) / small          # mm
    if need <= COL_MM:
        return 'col', None
    return 'wide', min(WIDE_MM, need)


def tidy(root, ch):
    for a in root.select('[style]'):
        if 'lbw' in (a.get('class') or []):
            m = re.search(r'width:(\d+)px;height:(\d+)px', a['style'])
            if m:
                a['style'] = 'aspect-ratio:%s/%s' % (m.group(1), m.group(2))
                a['data-w'] = m.group(1)
            continue
        if a.name in ('col',):
            continue
        if a.name in ('svg', 'path', 'line', 'text', 'rect', 'circle', 'g', 'tspan', 'polygon', 'polyline', 'ellipse', 'span') and a.find_parent('svg') is not None:
            continue
        if 'lbt' in (a.get('class') or []):
            continue
        del a['style']
    for img in root.find_all('img'):
        src = img.get('src', '')
        if src.startswith('img/'):
            img['src'] = IMG + src[4:]
    # drawings: column or whole width
    for fig in root.select('div.fig'):
        svg = fig.find('svg')
        if svg is None:
            continue
        where, mm = svg_place(svg)
        if where == 'wide':
            fig['class'] = fig.get('class', []) + ['wide']
            svg['style'] = 'width:%.0fmm' % mm
    # picture rows: three or more pictures across the page
    for fig in root.select('figure.frow'):
        n = len(fig.select('.fp'))
        if n >= 3:
            fig['class'] = fig.get('class', []) + ['wide']
    # wide tables: three or more columns go across the page
    for t in root.select('table.t'):
        cols = 0
        tr = t.find('tr')
        if tr:
            cols = sum(int(c.get('colspan', 1)) for c in tr.find_all(['th', 'td'], recursive=False))
        if cols >= 3:
            t['class'] = t.get('class', []) + ['wide']
        cg = t.find('colgroup')
        if cg and cols < 3:
            cg.decompose()


def next_tag(t):
    """the element that follows t in reading order (its next sibling, or the next sibling of an ancestor)"""
    x = t
    while x is not None:
        n = x.next_sibling
        while n is not None and not isinstance(n, Tag):
            if str(n).strip():
                return None
            n = n.next_sibling
        if n is not None:
            return n
        x = x.parent
    return None


def first_tag(t):
    while isinstance(t, Tag) and t.name in ('section', 'div') and 'sec' in ' '.join(t.get('class', [])):
        kids = [k for k in t.children if isinstance(k, Tag) or str(k).strip()]
        if not kids or not isinstance(kids[0], Tag):
            return None
        t = kids[0]
    return t


def join_tables(root):
    """two tables with the same header one after the other (the app cut them into separate blocks) become one table"""
    for t in list(root.select('table.t')):
        if not t.parent:
            continue
        while True:
            n = next_tag(t)
            f = first_tag(n) if n is not None else None
            if f is None or f.name != 'table' or 't' not in f.get('class', []):
                break
            h1, h2 = t.find('thead'), f.find('thead')
            if h1 is None or h2 is None or h1.get_text() != h2.get_text():
                break
            tb = t.find('tbody') or t
            for tr in (f.find('tbody') or f).find_all('tr', recursive=False):
                tb.append(tr.extract())
            holder = f.parent
            f.decompose()
            while holder is not None and holder is not root and not holder.get_text(strip=True) and not holder.find(['img', 'svg']):
                up = holder.parent
                holder.decompose()
                holder = up


def keep_heads(root):
    """a section title followed straight away by something printed across the page goes across the page with it"""
    for h in root.find_all('h2'):
        n = next_tag(h)
        cls = n.get('class', []) if isinstance(n, Tag) else []
        if isinstance(n, Tag) and 'wide' in cls:
            h['class'] = h.get('class', []) + ['wide']


def section_html(b, tno, ch):
    """a .blk → print markup"""
    mb = b.select_one('.mrow > .mb')
    if mb is not None and mb.select_one('.mh'):
        mh = mb.select_one('.mh')
        n = mh.select_one('.mhn')
        num = n.get_text().strip() if n else ''
        if n:
            n.decompose()
        title = mh.decode_contents().strip()
        mc = mb.select_one('.mc')
        body = mc.decode_contents() if mc else ''
        rest = ''.join(str(x) for x in b.select('.mrow > .mb ~ *'))
        return '<section class="sec"><h2><span class="sn">%s.%s</span>%s</h2>%s%s</section>' % (tno, num, title, body, rest)
    if mb is not None:
        mc = mb.select_one('.mc')
        return '<section class="sec cont">%s</section>' % (mc.decode_contents() if mc else mb.decode_contents())
    return '<div class="xsec">%s</div>' % b.decode_contents()


CSS = r"""
@font-face{font-family:'Src';src:url(../../assets/fonts/sourceserif4-latin.woff2) format('woff2');font-weight:200 900;font-style:normal}
@font-face{font-family:'Inter';src:url(../../assets/fonts/inter-400.woff) format('woff');font-weight:400}
@font-face{font-family:'Inter';src:url(../../assets/fonts/inter-500.woff) format('woff');font-weight:500}
@font-face{font-family:'Inter';src:url(../../assets/fonts/inter-600.woff) format('woff');font-weight:600}
@font-face{font-family:'Inter';src:url(../../assets/fonts/inter-700.woff) format('woff');font-weight:700}
@font-face{font-family:'Inter';src:url(../../assets/fonts/inter-800.woff) format('woff');font-weight:800}
@font-face{font-family:'Cairo';src:url(../../assets/fonts/cairo-arabic-400-normal.woff2) format('woff2');font-weight:400;unicode-range:U+0600-06FF,U+FB50-FEFF}
@font-face{font-family:'Cairo';src:url(../../assets/fonts/cairo-arabic-700-normal.woff2) format('woff2');font-weight:700;unicode-range:U+0600-06FF,U+FB50-FEFF}
@page{size:A4;margin:16mm 13mm 15mm 13mm}
:root{--ink:#1c1917;--muted:#57534e;--rule:#d6d3d1;--line:#e7e5e4;--trap:#c2410c;--trap-bg:#fff4ec;--guide:#1d4ed8;--guide-bg:#eef3ff;--next-bg:#eef6ff;
  --gold:#b7791f;--gold-soft:#fdf3dc;--hi:#fde68a;--ink-2:#44403c;
  --case:#0f766e;--case-bg:#effaf8;--pic:#15803d;--pic-bg:#f0faf3;--dif:#6d28d9;--dif-bg:#f6f2ff;--loc:#3f7d20}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Src',Georgia,serif;font-size:9.6pt;line-height:1.38;color:var(--ink);font-variant-numeric:lining-nums;hyphens:auto;-webkit-hyphens:auto}
b,strong{font-weight:650}
p{margin:0 0 4.2pt;text-align:justify}
.chap{break-before:page}
.chap:first-child{break-before:auto}
/* chapter opener: a band, not a whole page */
.cho{display:grid;grid-template-columns:62mm 1fr;gap:6mm;align-items:stretch;margin:0 0 6mm;padding:0 0 5mm;border-bottom:1.2pt solid var(--ch)}
.cho img{width:62mm;height:44mm;object-fit:cover;border-radius:2.5mm;display:block}
.cho .cn{font:700 8.5pt Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ch);margin:1mm 0 1.5mm}
.cho h1{font:800 21pt/1.12 Inter,sans-serif;color:var(--ch-dark);margin:0 0 3mm}
.cho ol{list-style:none;margin:0;padding:0;font:500 8.6pt/1.35 Inter,sans-serif;color:var(--ink-2)}
.cho li{display:flex;gap:2.2mm;padding:1.1mm 0;border-top:.5pt solid var(--ch-line)}
.cho li i{font-style:normal;font-weight:700;color:var(--ch);min-width:7mm}
.cho li small{display:block;color:var(--muted);font-weight:400;font-size:7.6pt}
/* topic */
.topic{break-before:auto}
.tt{column-span:all;display:flex;align-items:baseline;gap:3mm;margin:2mm 0 1mm;padding:2.2mm 3.2mm;background:var(--ch);color:#fff;border-radius:1.6mm;break-after:avoid}
.tt b{font:800 13.5pt Inter,sans-serif}
.tt span{font:800 13.5pt Inter,sans-serif;opacity:.75}
.tsub{column-span:all;font:500 8pt Inter,sans-serif;color:var(--muted);margin:0 0 3mm;padding:0 1mm;break-after:avoid}
.topic+.topic .tt{margin-top:6mm}
.cols{column-count:2;column-gap:7mm;column-rule:.4pt solid var(--line);column-fill:balance}
/* sections */
.sec,.xsec{margin:0 0 3.6mm}
h2{font:700 10.6pt/1.25 Inter,sans-serif;color:var(--ch-dark);margin:1.4mm 0 1.8mm;padding:0 0 1mm;border-bottom:.8pt solid var(--ch-line);break-after:avoid;break-inside:avoid}
h2 .sn{color:var(--ch);margin-right:2mm;font-weight:800}
h2.wide{column-span:all}
h3,h4{font:700 9.4pt Inter,sans-serif;color:var(--ch-dark);margin:2mm 0 1mm;break-after:avoid}
ul,ol{margin:0 0 4pt;padding-left:4.2mm}
li{margin:0 0 1.3pt}
ul.b{list-style:none;padding-left:3.6mm}
ul.b>li{position:relative}
ul.b>li::before{content:'';position:absolute;left:-3mm;top:.52em;width:1.5mm;height:1.5mm;border-radius:50%;background:var(--ch-mid)}
.small,p.small{font-size:8.6pt;color:var(--ink-2)}
.dose{font-family:Inter,sans-serif;font-size:8.6pt;font-weight:600;white-space:nowrap}
.abx small{font-size:inherit;font-weight:400}
/* tables */
table.t{width:100%;border-collapse:collapse;margin:1.5mm 0 3.4mm;font:400 8pt/1.32 Inter,sans-serif;break-inside:auto}
table.t.wide{column-span:all;margin:2.5mm 0 4mm}
table.t th{background:var(--ch);color:#fff;text-align:left;font-weight:700;padding:1.3mm 1.8mm;vertical-align:bottom}
table.t td{padding:1.15mm 1.8mm;border-bottom:.45pt solid var(--ch-line);vertical-align:top}
table.t tr:nth-child(even) td{background:var(--ch-wash)}
table.t td.hl{font-weight:700;color:var(--ch-dark)}
table.t thead{display:table-header-group}
table.t tr{break-inside:avoid}
/* boxes: only the title tag is coloured */
.box{margin:2mm 0 3.6mm;padding:2mm 2.6mm 1.6mm;border-left:1.3mm solid var(--bc,var(--ch));background:var(--bb,var(--ch-tint-2));border-radius:0 1.4mm 1.4mm 0;break-inside:avoid;font-size:9pt}
.box .bh{font:800 7.4pt Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--bc,var(--ch));margin:0 0 1.2mm}
.box p:last-child,.box ul:last-child{margin-bottom:0}
.box.case{--bc:var(--case);--bb:var(--case-bg)}
.box.pic{--bc:var(--pic);--bb:var(--pic-bg)}
.box.dif{--bc:var(--dif);--bb:var(--dif-bg)}
.box.trap{--bc:var(--trap);--bb:var(--trap-bg)}
.box.guide{--bc:var(--guide);--bb:var(--guide-bg)}
.box.next{--bc:var(--guide);--bb:var(--next-bg)}
.box.loc{--bc:var(--loc);--bb:#f3f8ef;font-size:8.6pt}
.box.core{--bc:var(--ch);--bb:var(--ch-tint-2)}
.xrow,.two{display:block}
.qa .q{margin:0 0 1mm}
.qa .a{font-weight:600}
.qa .a::before{content:'Answer: ';font:800 7.4pt Inter,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--bc,var(--ch))}
.fl>b{display:block;font:700 8.6pt Inter,sans-serif;margin:0 0 1mm}
.eq{display:flex;flex-wrap:wrap;align-items:center;gap:1mm 1.4mm;font:500 8.2pt Inter,sans-serif}
.eq .c{background:#fff;border:.5pt solid var(--bc,var(--ch-line));border-radius:1mm;padding:.5mm 1.6mm}
.eq .p{font-weight:800;color:var(--muted)}
.eq .ans{background:var(--bc,var(--ch));color:#fff;border-radius:1mm;padding:.5mm 1.8mm;font-weight:700}
.rs .r{display:grid;grid-template-columns:1fr auto;gap:2mm;padding:.9mm 0;border-bottom:.45pt solid rgba(0,0,0,.08);font:400 8.2pt/1.3 Inter,sans-serif}
.rs .r:last-child{border-bottom:0}
.rs .to{font-weight:700;color:var(--bc,var(--ch));text-align:right}
.ladder{margin:1.5mm 0 2mm;font:400 8.2pt Inter,sans-serif}
.ladder .st{display:flex;justify-content:space-between;gap:2mm;padding:1.2mm 2mm;margin:0 0 .8mm;border-radius:1mm;background:var(--ch-tint)}
.ladder .st.dark{background:var(--ch);color:#fff}
.ladder .st.gold{background:var(--ch-tint-2);border:.5pt solid var(--ch-line)}
/* drawings and pictures */
.fig{margin:2mm 0 3.4mm;break-inside:avoid}
.fig svg{display:block;width:100%;height:auto;margin:0 auto}
.fig.wide{column-span:all;margin:3mm 0 4mm}
.cap{font:400 7.8pt/1.35 Inter,sans-serif;color:var(--ink-2);margin:1.2mm 0 0}
.cap b{color:var(--ch-dark)}
figure{margin:2mm 0 3.6mm;break-inside:avoid}
figure.wide{column-span:all}
figure .fps{display:flex;gap:2mm;justify-content:center;align-items:flex-end}
figure .fp{position:relative;flex:1 1 0;min-width:0}
figure .lbw{position:relative;width:100%;max-height:52mm;overflow:hidden;border-radius:1.2mm}
figure .lbw img{display:block;width:100%;height:100%;object-fit:cover}
figure .lbw svg{position:absolute;inset:0;width:100%;height:100%}
figure .lbt{position:absolute;transform:translate(-50%,-50%);font:700 6.6pt/1.15 Inter,sans-serif;color:#111;background:rgba(255,255,255,.88);padding:.4mm 1mm;border-radius:.8mm;white-space:nowrap}
figure .fk{position:absolute;left:1mm;top:1mm;font:800 7pt Inter,sans-serif;background:var(--ch);color:#fff;border-radius:50%;width:4mm;height:4mm;display:grid;place-items:center}
figure figcaption,figure .fc{font:400 7.8pt/1.35 Inter,sans-serif;color:var(--ink-2);margin-top:1.2mm}
.fwrap{display:block}
/* end of chapter: abbreviations and glossary */
.endm{column-span:all;margin-top:6mm;padding-top:3mm;border-top:1.2pt solid var(--ch)}
.endm h2{font-size:12pt}
.abl,.gll{column-count:3;column-gap:5mm;font:400 7.6pt/1.35 Inter,sans-serif;margin:0 0 5mm}
.abl div,.gll div{break-inside:avoid;margin:0 0 .8mm}
.abl b{color:var(--ch-dark);margin-right:1.2mm}
.gll b{color:var(--ch-dark)}
[dir=rtl],.ar{font-family:'Cairo',sans-serif}
"""


def build(chs):
    M = meta()
    COL = chapter_colours()
    out = []
    for ch in chs:
        terms = Terms()
        info = next(c for c in M['chapters'] if c['n'] == ch)
        tps = [t for t in M['topics'] if t.get('ch') == ch]
        order, topics = merge(ch)
        cov = 'chcov%d.jpg' % ch
        cover = IMG + cov if os.path.exists(os.path.join(ROOT, 'assets', 'img', cov)) else IMG + 'ban%d.jpg' % ch
        h = ['<section class="chap c%d" style="%s">' % (ch, COL.get(str(ch), ''))]
        h.append('<header class="cho"><img src="%s" alt=""><div><div class="cn">Chapter %d</div><h1>%s</h1><ol>%s</ol></div></header>' % (
            cover, ch, html.escape(info['name']),
            ''.join('<li><i>%s</i><span>%s<small>%s</small></span></li>' % (t['no'], html.escape(t['title']), html.escape(t.get('sub', ''))) for t in tps)))
        for t in tps:
            if t['id'] not in topics:
                continue
            body = []
            for b in topics[t['id']]:
                tidy(b, ch)
                body.append(section_html(b, t['no'], ch))
            soup = BeautifulSoup('<div class="cols">%s</div>' % ''.join(body), 'html.parser')
            join_tables(soup)
            keep_heads(soup)
            terms.run(soup)
            h.append('<article class="topic"><div class="cols"><div class="tt"><span>%s</span><b>%s</b></div><div class="tsub">%s</div>%s</div></article>' % (
                t['no'], html.escape(t['title']), html.escape(t.get('sub', '')), soup.select_one('.cols').decode_contents()))
        ab = sorted(terms.abbr.items(), key=lambda x: x[0].lower())
        gl = sorted(terms.gloss.items(), key=lambda x: x[0].lower())
        h.append('<div class="endm"><h2>Abbreviations in Chapter %d</h2><div class="abl">%s</div><h2>Words explained (Chapter %d)</h2><div class="gll">%s</div></div>' % (
            ch, ''.join('<div><b>%s</b>%s</div>' % (html.escape(k), html.escape(v)) for k, v in ab), ch,
            ''.join('<div><b>%s</b>: %s</div>' % (html.escape(k[0].upper() + k[1:]), html.escape(v)) for k, v in gl)))
        h.append('</section>')
        out.append(''.join(h))
    doc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Obstetrics Master Review · print</title><style>%s</style></head><body>%s</body></html>' % (CSS, ''.join(out))
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, 'obs_print.html')
    open(p, 'w', encoding='utf-8').write(doc)
    print(p)


if __name__ == '__main__':
    build([int(x) for x in sys.argv[1:]] or [1])
