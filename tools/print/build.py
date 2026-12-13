"""Print book (owner, 29 Nov 2026: «a PDF to print for the students: A4, fair number of pages, nothing missed, easy language,
some colour but not too much, OSCE in the same book»).

The app pages (content/pages) are made for a phone: 13 pt, one column, large pictures, wide spacing (about 215 words a page). This tool
reads the SAME pages, joins every section that the app divided between pages, and writes one HTML laid out for A4 paper: serif text
in one column (owner, 29 Nov 2026: the two-column draft left blank spaces and bad lines), pictures one height per row, the chapter
colour on topic bands, section titles and table rules; boxes have only their title tag coloured; two short boxes sit side by side.
The app's tap meanings become text: an abbreviation is written in full the first time in each chapter, and the chapter ends with its
abbreviations and a short glossary of the words the app explains. tools/print/render.js turns the HTML into the PDF.

Usage: python3 tools/print/build.py 1 [2 ...]   →  build/print/obs_print.html
"""
import json, os, re, sys, html, copy
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES = os.path.join(ROOT, 'content', 'pages')
OUT = os.path.join(ROOT, 'build', 'print')
PART = os.environ.get('PART', '')          # main = the book without OSCE · osce = only the OSCE parts (for the OSCE book)
OSCE_SEC = re.compile(r'\(OSCE\b|OSCE station', re.I)
OSCE_NO = int(os.environ.get('OSCE_NO', '0') or 0)   # PART=osce: the chapter number of Obstetrics in the OSCE book
# PART=osce: the Obstetrics part of the OSCE book = chapter 7 (OSCE) and the OSCE station sections of other topics, in exam order
OSCE_PLAN = [('oa', ''), ('oh', ''), ('oe', ''), ('obp', ''), ('ov', ''), ('nl', 'Normal Delivery & Episiotomy'), ('ol', 'Partogram & CTG'),
             ('pph', 'Postpartum Haemorrhage Drill'), ('ht', 'Eclampsia Drill'), ('sd', 'Shoulder Dystocia Drill'), ('cp', 'Cord Prolapse Drill'),
             ('oem', ''), ('osp', ''), ('oco', '')]
OSCE_WHOLE = {t for t, title in OSCE_PLAN if not title}     # chapter 7 topics: printed whole
IMG = '../../assets/img/'
TEXT_MM = 176.0          # the text width on A4 with 17 mm side margins
PIC_MM = 52.0            # tallest picture row
PIC_TALL = {'ap_vasa_ill.jpg': 80.0}   # pictures whose own labels need more height to be read (owner's pictures, 3 Dec 2026)
MIN_PT = 7.0             # smallest label size allowed in a drawing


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
        # the meaning ends at «: » (an explanation follows); «Protein:creatinine ratio» keeps both words (owner saw «PCR (protein)»)
        t = re.split(r':\s', data or '')[0].strip()
        t = re.sub(r'(?<=\w):(?=\w)', '–', t)
        # a meaning that has its own brackets is written with a comma, so the text never shows «((…))»
        return re.sub(r'\s*\(([^()]*)\)', r', \1', t)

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
            before = ''
            for x in sp.previous_elements:
                if x is block:
                    break
                if isinstance(x, NavigableString):
                    before = str(x) + before
            if before.count('(') > before.count(')'):
                in_head = True        # already inside brackets: «white cell count (WBC)» stays as written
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
def svg_width(svg):
    """the printed width of a drawing: wide enough that its smallest label is MIN_PT, never wider than the text"""
    vb = svg.get('viewbox') or svg.get('viewBox') or ''
    parts = vb.replace(',', ' ').split()
    if len(parts) != 4:
        return None
    w = float(parts[2])
    sizes = [float(x) for x in re.findall(r'font-size[=:]"?\s*([\d.]+)', str(svg))] or [9.0]
    need = w * (MIN_PT * 0.3528) / min(sizes)
    return max(90.0, min(TEXT_MM, need))


def tidy(root, ch):
    for a in root.select('[style]'):
        if 'lbw' in (a.get('class') or []):
            m = re.search(r'width:(\d+)px;height:(\d+)px', a['style'])
            if m:
                a['style'] = 'aspect-ratio:%s/%s' % (m.group(1), m.group(2))
            continue
        if a.name == 'col':
            continue
        if a.find_parent('svg') is not None or a.name == 'svg':
            continue
        if 'lbt' in (a.get('class') or []):
            continue
        del a['style']
    for img in root.find_all('img'):
        src = img.get('src', '')
        if src.startswith('img/'):
            img['src'] = IMG + src[4:]
    for fig in root.select('div.fig'):
        svg = fig.find('svg')
        if svg is not None:
            mm = svg_width(svg)
            if mm:
                svg['style'] = 'width:%.0fmm' % mm
    for t in root.select('table.t'):
        cols = 0
        tr = t.find('tr')
        if tr:
            cols = sum(int(c.get('colspan', 1)) for c in tr.find_all(['th', 'td'], recursive=False))
        # the table sizes its own columns for paper (the app's column widths were made for a phone), and a short header stays on one
        # line (owner, 29 Nov 2026: «the table title bar looks disorganised»: «Weeks from / LMP» broke while its neighbours did not)
        for cg in t.find_all('colgroup'):
            cg.decompose()
        for th in t.select('thead th'):
            if len(th.get_text(' ', strip=True)) <= 30:
                th['class'] = th.get('class', []) + ['nw']


def est_mm(box, width_mm):
    """rough printed height of a box at a given width (9 pt text)"""
    chars = len(box.get_text(' ', strip=True))
    per_line = width_mm * 0.62          # characters per mm at 9 pt
    rows = len(box.select('li, .r, .q, .a, tr, p, .eq'))
    return 8 + (chars / per_line + rows * 0.6) * 4.1


def small_box(b):
    return isinstance(b, Tag) and 'box' in b.get('class', []) and not b.find(['table', 'img', 'svg', 'figure']) and est_mm(b, 84) < 70


def pair_boxes(root):
    """two small boxes one after the other sit side by side when their heights are close (saves room, no blank half)"""
    # inside one row
    for x in root.select('div.xrow, div.two'):
        kids = [k for k in x.children if isinstance(k, Tag)]
        if len(kids) == 2 and all(small_box(k) for k in kids):
            h = [est_mm(k, 84) for k in kids]
            if min(h) / max(h) >= 0.75:
                x['class'] = ['pair']
    # two neighbouring blocks that each hold one small box
    for x in list(root.select('div.xsec')):
        if not x.parent:
            continue
        kids = [k for k in x.find_all(recursive=False) if isinstance(k, Tag)]
        inner = kids[0].find_all(recursive=False) if len(kids) == 1 and kids[0].name == 'div' and 'pair' not in kids[0].get('class', []) else None
        if not inner or len(inner) != 1 or not small_box(inner[0]):
            continue
        n = next_tag(x)
        if not isinstance(n, Tag) or 'xsec' not in n.get('class', []):
            continue
        nk = [k for k in n.find_all(recursive=False)]
        ni = nk[0].find_all(recursive=False) if len(nk) == 1 and nk[0].name == 'div' and 'pair' not in nk[0].get('class', []) else None
        if not ni or len(ni) != 1 or not small_box(ni[0]):
            continue
        h = [est_mm(inner[0], 84), est_mm(ni[0], 84)]
        if min(h) / max(h) < 0.75:
            continue
        p = BeautifulSoup('<div class="pair"></div>', 'html.parser').div
        x.insert_before(p)
        p.append(inner[0].extract())
        p.append(ni[0].extract())
        x.decompose()
        n.decompose()


def mark_floats(root, start):
    """pieces that must not be cut between pages get a number; render.js moves one down past the next paragraph when it
    leaves a blank foot on the page before it"""
    n = start
    for x in root.select('figure, div.fig, div.pair, div.box, table.t'):
        if x.find_parent(['figure']) is not None or (x.name == 'div' and x.find_parent('div', class_='pair') is not None):
            continue
        if x.name == 'table':
            if len(x.find_all('tr')) > 7:
                x['class'] = x.get('class', []) + ['long']
                continue            # long tables break between rows
        elif x.name == 'div' and 'box' in x.get('class', []) and est_mm(x, TEXT_MM) > 80:
            x['class'] = x.get('class', []) + ['brk']     # a long box may break
            continue
        n += 1
        x['data-fl'] = str(n)
    return n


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


OBVIOUS = {'umbilicus'}     # labels everyone knows (owner, 29 Nov 2026: «a label like umbilicus is not needed»)


def tidy_labels(root):
    for lb in list(root.select('.lbt')):
        if lb.get_text(' ', strip=True).lower() in OBVIOUS:
            m = re.search(r'left:([\d.]+)%;top:([\d.]+)%', lb.get('style', ''))
            svg = lb.find_parent(class_='lbw').find('svg')
            if m and svg is not None:
                x, y = float(m.group(1)), float(m.group(2))
                for ln in svg.find_all('line'):
                    if abs(float(ln.get('x1', -99)) - x) < 0.6 and abs(float(ln.get('y1', -99)) - y) < 0.6:
                        ln.decompose()
            lb.decompose()


def tidy_boxes(root):
    """distinguishing rows: clue · · · → answer; a clinical picture of more than three parts or long parts is a list"""
    for r in root.select('.rs .r'):
        to = r.find(class_='to')
        pass      # clue | → answer in two columns, no dotted leader (owner: «what are those lines»)
    # clinical picture (owner, 29 Nov 2026: the chips and lists looked distorted): one layout for every card: the findings as one
    # line of text joined by «+», the answer under them after an arrow, all in black
    for eq in root.select('.eq'):
        kids = [k for k in eq.children if isinstance(k, Tag)]
        parts = [k for k in kids if 'c' in k.get('class', [])]
        ans = next((k for k in kids if 'ans' in k.get('class', [])), None)
        if not parts or ans is None:
            continue
        # one flowing line, «finding + finding + finding = answer» (owner, 29 Nov 2026: no line for each finding, no wasted space)
        line = ' <i>+</i> '.join('<span>%s</span>' % k.decode_contents().strip() for k in parts)
        eq.replace_with(BeautifulSoup('<p class="eqs">%s <i>=</i> <b>%s</b></p>' % (line, ans.decode_contents().strip()), 'html.parser'))


def flat(src):
    """a picture with see-through parts put on white (build/print/flat/<name>.png); returns its path from build/print. A see-through
    picture becomes a soft mask in the PDF, which some phone viewers draw as a coloured patch (Surgery print, owner, 10 Dec 2026)"""
    from PIL import Image
    name = os.path.splitext(os.path.basename(src))[0] + '.png'
    os.makedirs(os.path.join(OUT, 'flat'), exist_ok=True)
    with Image.open(os.path.join(ROOT, src)) as im:
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        bg.convert('RGB').save(os.path.join(OUT, 'flat', name))
    return 'flat/' + name


def img_height(src):
    """height in pixels of a picture file of assets/img (0 when unknown)"""
    try:
        from PIL import Image
        with Image.open(os.path.join(ROOT, 'assets', 'img', os.path.basename(src))) as im:
            return im.height
    except Exception:
        return 0


def img_ratio(src):
    """width / height of a picture file of assets/img"""
    try:
        from PIL import Image
        with Image.open(os.path.join(ROOT, 'assets', 'img', os.path.basename(src))) as im:
            return im.width / im.height
    except Exception:
        return 1.4


# ---------------------------------------------------------------- pictures made of several panels (owner, 2 Dec 2026)
# «such pictures are not visible well: cut them into parts and put them in a clear and nice order». A collage is cut into its panels
# (boxes in the original picture, without the tiny labels printed in it) and printed as a row (or rows) of larger panels, each with its
# own label under it (number + name). bg = the collage's background colour, made white so the panels sit on the page. The cut panels are
# written to build/print/img/ at every build.
SPLIT = {
    'ond_mechanism.jpg': {'per_row': 4, 'bg': (237, 247, 255), 'panels': [
        ((30 + 244 * (k % 4), 20 if k < 4 else 308, 30 + 244 * (k % 4) + 245, 210 if k < 4 else 500), t) for k, t in enumerate([
            'Head floating before engagement', 'Engagement, flexion, descent', 'Further descent, internal rotation',
            'Complete rotation, beginning extension', 'Complete extension', 'Restitution (external rotation)',
            'Delivery of the anterior shoulder', 'Delivery of the posterior shoulder'])]},
    'ui_degrees.jpg': {'per_row': 4, 'cap': '<b>Degrees of uterine inversion</b>', 'panels': [
        ((26, 34, 233, 226), 'First degree'), ((248, 34, 490, 226), 'Second degree'),
        ((26, 265, 233, 458), 'Third degree'), ((248, 265, 490, 458), 'Fourth degree')]},
    'br_types.jpg': {'per_row': 3, 'wipe': [(0, 276, 90, 290)], 'panels': [
        ((0, 30, 200, 290), 'Frank breech'), ((200, 30, 410, 290), 'Complete breech'), ((410, 30, 600, 290), 'Footling breech')]},
    # owner, 3 Dec 2026: the cardinal movements (4.1) were seven small drawings with tiny labels
    'nl_mechanism.jpg': {'per_row': 4, 'cap': '<b>Cardinal movements of labour</b>', 'panels': [
        ((2, 4, 137, 146), 'Engagement'), ((140, 4, 275, 146), 'Descent'), ((276, 4, 406, 146), 'Flexion'),
        ((406, 4, 547, 146), 'Internal rotation'), ((2, 192, 170, 322), 'Extension'), ((172, 192, 335, 322), 'External rotation'),
        ((335, 192, 547, 322), 'Expulsion')]},
}


def cut_panels(name, sp):
    from PIL import Image
    im = Image.open(os.path.join(ROOT, 'assets', 'img', name)).convert('RGB')
    px = im.load()
    for (x0, y0, x1, y1) in sp.get('wipe', []):          # a mark printed on the picture (not part of the drawing)
        for y in range(y0, min(y1, im.height)):
            for x in range(x0, min(x1, im.width)):
                px[x, y] = (255, 255, 255)
    os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
    out = []
    for k, (box, label) in enumerate(sp['panels'], 1):
        c = im.crop(box)
        if sp.get('bg'):
            bg = sp['bg']
            cp = c.load()
            for y in range(c.height):
                for x in range(c.width):
                    r, g, b = cp[x, y]
                    if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) < 30:
                        cp[x, y] = (255, 255, 255)
        f = '%s_%d.jpg' % (name.rsplit('.', 1)[0], k)
        c.save(os.path.join(OUT, 'img', f), quality=93)
        out.append(('img/' + f, c.width / c.height, label))
    return out


def split_pictures(root):
    for fig in root.select('figure'):
        imgs = fig.select('img')
        if len(imgs) != 1:
            continue
        name = os.path.basename(imgs[0].get('src', ''))
        sp = SPLIT.get(name)
        if not sp:
            continue
        panels = cut_panels(name, sp)
        n = sp['per_row']
        rows = [panels[i:i + n] for i in range(0, len(panels), n)]
        html_rows = []
        for row in rows:
            h = min(PIC_MM, (TEXT_MM - 4 * (n - 1)) / sum(ar for _, ar, _ in row))
            html_rows.append('<div class="fsr">%s</div>' % ''.join(
                '<div class="fsc" style="width:%.1fmm"><div class="fp fsi" style="width:%.1fmm;height:%.1fmm"><img alt="" src="%s"></div>'
                '<div class="fsl"><b>%d</b><span>%s</span></div></div>' % (h * ar, h * ar, h, src, panels.index((src, ar, lab)) + 1, html.escape(lab))
                for src, ar, lab in row))
        fps = fig.select_one('.fps')
        new = BeautifulSoup('<div class="fsp">%s</div>' % ''.join(html_rows), 'html.parser')
        if fps is not None:
            fps.replace_with(new)
        else:
            imgs[0].replace_with(new)
        fig['class'] = fig.get('class', []) + ['fsplit']
        cap = fig.select_one('figcaption')
        if sp.get('cap') and cap is not None:
            fn = cap.select_one('.fn')
            cap.clear()
            if fn is not None:
                cap.append(fn)
                cap.append(' ')
            cap.append(BeautifulSoup(sp['cap'], 'html.parser'))


def size_pictures(root):
    """every picture row is one height, as tall as the text width allows (at most PIC_MM).
    Pictures without label boxes (.fp > img) get their size too (owner, 1 Dec 2026: three of them came out wider than the page, cut off,
    and made Chrome shrink every page of the book to about 83 %)."""
    for fig in root.select('figure'):
        if 'fsplit' in fig.get('class', []):
            continue
        # one box per picture, in order: a labelled picture (.lbw) or a plain one (.fp > img); a figure may mix both
        # (owner's pictures of 3 Dec 2026: 2.4.1 has two plain photos and a labelled drawing)
        boxes = []
        for el in fig.select('.lbw, .fp'):
            if 'lbw' in el.get('class', []):
                boxes.append(el)
            elif el.find('img', recursive=False) is not None and el.select_one('.lbw') is None:
                el['class'] = el.get('class', []) + ['fpi']
                boxes.append(el)
        if not boxes:
            continue
        ars = []
        for b in boxes:
            m = re.search(r'aspect-ratio:(\d+)/(\d+)', b.get('style', ''))
            if m:
                ars.append(int(m.group(1)) / int(m.group(2)))
            elif b.find('img', recursive=False) is not None:
                ars.append(img_ratio(b.find('img', recursive=False).get('src', '')))
            else:
                ars.append(1.4)
        top = max([PIC_TALL.get(os.path.basename(i.get('src', '')), PIC_MM) for i in fig.select('img')] or [PIC_MM])
        h = min(top, (TEXT_MM - 4 * (len(boxes) - 1)) / sum(ars))
        # a small picture file is not blown up (Surgery print rule, owner, 11 Dec 2026: «it is just about good visibility, not the size»):
        # at most 1.3 times its own size on the page
        for b in boxes:
            im = b.find('img')
            fh = img_height(im.get('src', '')) if im is not None else 0
            if fh:
                h = min(h, 1.3 * fh * 25.4 / 96)
        for b, ar in zip(boxes, ars):
            b['style'] = 'width:%.1fmm;height:%.1fmm' % (h * ar, h)
        # a narrow picture row takes its caption beside it, so the row has no empty space on both sides
        # (owner, 3 Dec 2026: the single pictures sat in the middle of a wide white band)
        wide = h * sum(ars) + 4 * (len(boxes) - 1)
        cap = fig.find('figcaption', recursive=False)
        if cap is not None and wide <= TEXT_MM - 62:
            fig['class'] = fig.get('class', []) + ['fside']


CSS = r"""
/* static TrueType fonts (tools/print/fonts_ttf.py): Chromium embeds the app's CFF / variable fonts as Type 3, which looks distorted on phones and printers */
@font-face{font-family:'Src';src:url(../../assets/fonts/print/sourceserif4-400.ttf) format('truetype');font-weight:100 500;font-style:normal}
@font-face{font-family:'Src';src:url(../../assets/fonts/print/sourceserif4-600.ttf) format('truetype');font-weight:550 650;font-style:normal}
@font-face{font-family:'Src';src:url(../../assets/fonts/print/sourceserif4-700.ttf) format('truetype');font-weight:651 900;font-style:normal}
@font-face{font-family:'Inter';src:url(../../assets/fonts/print/inter-400.ttf) format('truetype');font-weight:400}
@font-face{font-family:'Inter';src:url(../../assets/fonts/print/inter-500.ttf) format('truetype');font-weight:500}
@font-face{font-family:'Inter';src:url(../../assets/fonts/print/inter-600.ttf) format('truetype');font-weight:600}
@font-face{font-family:'Inter';src:url(../../assets/fonts/print/inter-700.ttf) format('truetype');font-weight:700}
@font-face{font-family:'Inter';src:url(../../assets/fonts/print/inter-800.ttf) format('truetype');font-weight:800}
@font-face{font-family:'Cairo';src:url(../../assets/fonts/print/cairo-400.ttf) format('truetype');font-weight:100 500;unicode-range:U+0600-06FF,U+FB50-FEFF}
@font-face{font-family:'Cairo';src:url(../../assets/fonts/print/cairo-700.ttf) format('truetype');font-weight:501 900;unicode-range:U+0600-06FF,U+FB50-FEFF}
@page{size:A4;margin:0}
:root{--ink:#1c1917;--muted:#57534e;--ink-2:#44403c;--rule:#d6d3d1;--line:#e7e5e4;--gold:#b7791f;--gold-soft:#fdf3dc;--hi:#fde68a;
  --trap:#c2410c;--trap-bg:#fff;--guide:#1d4ed8;--guide-bg:#fff;--next-bg:#fff}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Src','Inter','Cairo',serif;font-size:10.8pt;line-height:1.45;color:var(--ink);font-variant-numeric:lining-nums;hyphens:manual;orphans:3;widows:3}
b,strong{font-weight:650}
p{margin:0 0 5pt;text-align:justify}
.chap{break-before:page}
.chap:first-child{break-before:auto}
/* chapter opening: the chapter picture with its title, then its topics */
/* chapter cover: a page of its own (owner, 29 Nov 2026) */
.cov{height:262mm;display:flex;flex-direction:column}
.cov .ctop{display:flex;align-items:center;justify-content:space-between;gap:5mm;padding-bottom:4mm;border-bottom:.6pt solid var(--line)}
.cov .ctop img{height:19mm;width:auto}
.cov .ctop div{text-align:right}
.cov .ctop b{font:800 11pt/1.1 Inter,'Cairo',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ink)}
.cov .ctop span{display:block;font:500 8pt Inter,'Cairo',sans-serif;color:var(--muted);margin-top:.8mm;letter-spacing:.04em}
.cov .cno{margin:11mm 0 0;font:800 10pt Inter,'Cairo',sans-serif;letter-spacing:.32em;text-transform:uppercase;color:var(--ch)}
.cov .cno::after{content:'';display:block;width:16mm;height:1.6pt;background:var(--ch);margin-top:3mm}
.cov h1{font:800 31pt/1.08 Inter,'Cairo',sans-serif;color:var(--ch-dark);margin:5mm 0 8mm;letter-spacing:-.01em}
.cov .cpic{flex:1;min-height:70mm;border-radius:3mm;overflow:hidden;background:var(--ch-tint)}
.cov .cpic img{display:block;width:100%;height:100%;object-fit:cover}
.cov .cin{margin-top:8mm}
.cov .cin h3{font:800 8.5pt Inter,'Cairo',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--ch);margin:0 0 2mm}
.cov ol{list-style:none;margin:0;padding:0;columns:var(--cc,1);column-gap:8mm}
.cov li{display:flex;align-items:baseline;gap:3mm;padding:2.2mm 0;border-top:.5pt solid var(--ch-line);break-inside:avoid;font:600 10.5pt/1.3 Inter,'Cairo',sans-serif}
.cov li i{font-style:normal;font-weight:800;color:var(--ch);min-width:9mm}
.cov li span{flex:1}
.cov li small{display:block;font:400 8.2pt/1.35 Inter,'Cairo',sans-serif;color:var(--muted);margin-top:.6mm}
.cov li em{font:700 10pt Inter,'Cairo',sans-serif;font-style:normal;color:var(--ch-dark);min-width:8mm;text-align:right}
.cov .cbot{margin-top:6mm;padding-top:3mm;border-top:1.4pt solid var(--ch);display:flex;justify-content:space-between;font:600 8pt Inter,'Cairo',sans-serif;color:var(--muted)}
.tmk{position:absolute;font:3pt/1 Inter,'Cairo',sans-serif;color:#fff}
.tt,h2{position:relative}
/* topic */
.tt{display:flex;margin:8mm 0 1.6mm;break-after:avoid}
.cov+.topic .tt{margin-top:0}
.tt span{background:#fff;color:var(--ch);font:800 13.5pt/1 Inter,'Cairo',sans-serif;padding:2.2mm 3.2mm;border:1pt solid var(--ch);border-radius:1.6mm 0 0 1.6mm}
.tt b{flex:1;background:var(--ch-tint-2);color:var(--ch-dark);font:800 13.5pt/1 Inter,'Cairo',sans-serif;padding:2.2mm 4mm;border:1pt solid var(--ch);border-left:0;border-radius:0 1.6mm 1.6mm 0}
.tsub{font:500 9pt Inter,'Cairo',sans-serif;color:var(--muted);margin:0 0 3mm 1mm;break-after:avoid}
/* sections */
h2{font:700 12.4pt/1.3 Inter,'Cairo',sans-serif;color:var(--ch-dark);margin:5mm 0 2mm;padding:0 0 1.2mm;border-bottom:.6pt solid var(--ch-line);break-after:avoid}
h2 .sn{color:var(--ch);margin-right:2.2mm}
.sec:first-child h2{margin-top:2mm}
h3,h4{font:700 11pt Inter,'Cairo',sans-serif;color:var(--ch-dark);margin:3mm 0 1.2mm;break-after:avoid}
ul,ol{margin:0 0 5pt;padding-left:5mm}
li{margin:0 0 1.8pt}
ul.b{list-style:none;padding-left:4.5mm}
ul.b>li{position:relative}
ul.b>li::before{content:'';position:absolute;left:-3.6mm;top:.55em;width:1.6mm;height:1.6mm;border-radius:50%;background:var(--ch)}
.small,p.small{font-size:9.8pt;color:var(--ink-2)}
.dose{font-family:Inter,'Cairo',sans-serif;font-size:9.8pt;font-weight:600}
.abx small{font-size:inherit;font-weight:400}
/* tables: one colour, thin rules */
table.t{width:100%;border-collapse:collapse;margin:2.5mm 0 4.5mm;font:400 9.7pt/1.4 Inter,'Cairo',sans-serif;border-top:.9pt solid var(--ch);border-bottom:.9pt solid var(--ch)}
table.t th{background:var(--ch-tint-2);color:var(--ch-dark);text-align:left;font-weight:700;padding:1.8mm 2.4mm;border-bottom:.7pt solid var(--ch);vertical-align:middle;line-height:1.25}
table.t th.nw{white-space:nowrap}
table.t td{padding:1.4mm 2.4mm;border-bottom:.4pt solid var(--line);vertical-align:top}
table.t tr:last-child td{border-bottom:0}
table.t.spt{font-size:9.1pt;line-height:1.3}table.t.spt td{padding:1.2mm 1.6mm}table.t.spt td.sp{width:20mm;padding:1.2mm 0 1.2mm 0;vertical-align:middle}table.t.spt td.sp img{display:block;width:20mm;height:17mm;object-fit:contain}table.t.spt .ar{font-size:7.6pt;color:var(--muted,#555);font-weight:400}
table.t td.hl{font-weight:700;color:var(--ch-dark)}
table.t thead{display:table-header-group}
table.t tr{break-inside:avoid}
/* no lonely lines (owner, 29 Nov 2026: «relevant info starts on a new page as one line»): a table, a list and the rows of a box keep at least
   two rows together at the start and at the end of a page; the sentence that introduces a long table stays with it
   (only inside the piece: a rule on its first or last row would pass to the whole table and glue it to its neighbours) */
table.t tbody tr:first-child:not(:last-child),.rs .r:first-child:not(:last-child),ul>li:first-child:not(:last-child),ol>li:first-child:not(:last-child){break-after:avoid}
table.t tbody tr:last-child:not(:first-child),.rs .r:last-child:not(:first-child),ul>li:last-child:not(:first-child),ol>li:last-child:not(:first-child){break-before:avoid}
p:has(+table.t.long){break-after:avoid}
.newpage{break-before:page}
table.t td[rowspan]{border-left:.4pt solid var(--line)}
/* light print (owner, 29 Nov 2026: the printer: fewer colours; «light colours, especially fewer solid bars and heavy areas, but keep the
   design»): topic number and picture letters outlined, picture labels white with dark text, table rules thinner, header rows the lightest
   tint; box title bars stay filled in their colour (owner: «leave these in nice design»), everything inside a box is black */
/* boxes: only the title tag is coloured */
.box{margin:3mm 0 4mm;padding:2.6mm 3.4mm 2.2mm;background:#faf9f7;border:.5pt solid #e7e5e4;border-radius:2mm;font-size:10.3pt;line-height:1.42;break-inside:avoid}
.box.brk{break-inside:auto}
.box .bh{display:block;width:fit-content;break-after:avoid;font:800 7.2pt/1 Inter,'Cairo',sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#fff;background:var(--bc,var(--ch));padding:1mm 2.2mm;border-radius:1mm;margin:0 0 2mm}
.box p:last-child,.box ul:last-child,.box ol:last-child{margin-bottom:0}
/* box colours from the book cover's navy and gold (owner, 29 Nov 2026: «use better colours than these greens and purple»; then «the yellow one is bad»):
   (owner, same day: «distinguishing, pseudocyesis, hospital protocol bar colours I didn't like»): scenario light green, clinical picture maroon, distinguishing apricot, trap light red, protocol teal, key points periwinkle;
   older note: distinguishing steel blue, trap rust, protocol slate, local practice taupe */
.box.case{--bc:#4caf6e}.box.pic{--bc:#8c2f39}.box.dif{--bc:#e8892b}.box.trap{--bc:#d64545}.box.guide{--bc:#1a9a9a}.box.next{--bc:#2b8fd6}.box.loc{--bc:#e0528f}.box.core{--bc:#5a6fd6}
/* design A (owner, 29 Nov 2026: shown A band / B edge / C tag, chose A): a full-width colour band on top with the title in white, the
   box white with a fine border, the text inside black */
.box{background:#fff!important;padding:0 0 2.2mm!important;border:.6pt solid #cfcac4;border-radius:2mm;overflow:hidden}
.box>*:not(.bh):not(.mk){margin-left:3.2mm!important;margin-right:3.2mm!important}
.box .bh{display:block!important;width:auto!important;margin:0 0 2mm!important;padding:1.4mm 3.2mm!important;border-radius:0!important;background:var(--bc,var(--ch))!important;color:#fff!important;font-size:8.2pt!important;border:0!important}
.box.boxcont{padding-top:2.2mm!important}
.box .box{margin-top:2mm!important}
.box .box{margin:2.5mm 0 0;background:#fff}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin:3mm 0 4mm;align-items:stretch;break-inside:avoid}
.pair>.box{margin:0}
.unpair>.box{margin:3mm 0 4mm}
.xrow,.two{display:block}
.qa .q{margin:0 0 1.2mm}
.qa .a{font-weight:650;border-top:.5pt dashed #d6d3d1;padding-top:1.2mm}
.qa .a::before{content:'Answer  ';font:800 7.2pt Inter,'Cairo',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#57534e}
.fl>b{display:block;font:700 9.8pt Inter,'Cairo',sans-serif;margin:0 0 1.5mm}
.eqs{margin:0;font:400 9.8pt/1.55 Inter,'Cairo',sans-serif;color:#1c1917;text-align:left}
.eqs i{font-style:normal;font-weight:800;color:#78716c;margin:0 1.3mm}
.eqs b{font-weight:800}
.rs .r{display:flex;align-items:flex-end;gap:1.6mm;padding:1.1mm 0;border-bottom:.4pt solid #ece8e4;font:400 9.5pt/1.35 Inter,'Cairo',sans-serif}
.rs .r>span:first-child{flex:0 1 auto}
.rs .r .ld{flex:1 1 6mm;min-width:6mm;border-bottom:1.1pt dotted #a8a29e;margin-bottom:1.1mm}
.rs .r .to::before{content:'→';margin-right:1.4mm;font-weight:800;color:#78716c}
.rs .r:last-child{border-bottom:0}
.rs .r,.qa .q,.qa .a,.eq,.fl{break-inside:avoid}
.box.brk>.bh+*{break-before:avoid}
.rs .to{flex:0 0 auto;max-width:52%;font-weight:700;color:#1c1917;text-align:right}
.ladder{margin:2mm 0 2.5mm;font:400 9.6pt Inter,'Cairo',sans-serif;break-inside:avoid}
.ladder .st{display:flex;justify-content:space-between;gap:3mm;padding:1.4mm 2.4mm;margin:0 0 1mm;border-radius:1mm;background:var(--ch-tint-2);border-left:1.2mm solid var(--ch-line)}
.ladder .st.dark{border-left-color:var(--ch)}
.ladder .st.gold{border-left-color:var(--ch-mid)}
/* drawings and pictures */
.fig{margin:3mm 0 4.5mm;break-inside:avoid;text-align:center}
.fig svg{display:block;height:auto;margin:0 auto;max-width:100%}
.cap{font:400 9.1pt/1.4 Inter,'Cairo',sans-serif;color:var(--ink-2);margin:2mm auto 0;max-width:160mm;text-align:center}
.cap b{color:var(--ch-dark)}
figure{margin:3mm 0 4.5mm;break-inside:avoid}
figure .fps{display:flex;gap:4mm;justify-content:center;align-items:flex-end}
/* a collage cut into its panels (split_pictures): rows of panels, each with a numbered label under it */
figure .fsp{display:flex;flex-direction:column;align-items:center;gap:3.2mm}
figure .fsr{display:flex;gap:4mm;justify-content:center;align-items:flex-start}
figure .fsc{display:flex;flex-direction:column;align-items:center}
figure .fp.fsi{border:.5pt solid #d6dee8;border-radius:1.6mm;overflow:hidden;background:#fff}
figure .fp.fsi>img{display:block;width:100%;height:100%;object-fit:contain}
figure .fsl{display:flex;gap:1.4mm;align-items:flex-start;justify-content:center;margin-top:1.3mm;font:600 8.2pt/1.25 Inter,'Cairo',sans-serif;
  color:#1c1917;text-align:center}
figure .fsl b{flex:none;width:4.3mm;height:4.3mm;border-radius:50%;background:var(--tb);color:#fff;font:800 7pt/4.3mm Inter,sans-serif;text-align:center}
figure .fp{position:relative;flex:none}
figure .fp.fpi>img{display:block;width:100%;height:100%;object-fit:contain;border-radius:1.6mm}
.pg img{max-width:100%}
figure .lbw{position:relative;border-radius:1.6mm;overflow:hidden}
figure .lbw img{display:block;width:100%;height:100%;object-fit:cover}
figure .lbw svg{position:absolute;inset:0;width:100%;height:100%}
figure .lbt{position:absolute;transform:translate(-50%,-50%);font:700 7.6pt/1.15 Inter,'Cairo',sans-serif;color:#111;background:#fff;border:.6pt solid #44403c;padding:.5mm 1.4mm;border-radius:.8mm;white-space:nowrap}
figure .lbs line{vector-effect:non-scaling-stroke;stroke-linecap:round}
figure .lbs line.o{stroke:#fff;stroke-width:2.6px}
figure .lbs line.i{stroke:#111827;stroke-width:1.5px}
figure .fk{position:absolute;left:1.2mm;top:1.2mm;font:800 7.4pt Inter,'Cairo',sans-serif;background:#fff;color:var(--ch-dark);border:.7pt solid var(--ch);border-radius:50%;width:4.4mm;height:4.4mm;display:grid;place-items:center}
figure figcaption{font:400 9.1pt/1.4 Inter,'Cairo',sans-serif;color:var(--ink-2);margin:2mm auto 0;max-width:160mm;text-align:center}
figure figcaption .fn{font-weight:700;color:var(--ch-dark)}
/* a narrow picture with its caption beside it (size_pictures: fside) */
figure.fside{display:flex;align-items:center;justify-content:center;gap:6mm}
figure.fside>.fps{flex:none;justify-content:flex-start}
figure.fside>figcaption{flex:0 1 auto;max-width:82mm;margin:0;text-align:left;padding-left:4mm;border-left:1.2pt solid var(--ch-line)}
figure.fside>figcaption .fn{display:block;margin-bottom:.8mm}
.fwrap{display:block}
/* sheets made by paginate.js: one A4 text area each */
.pg{width:176mm;height:262.6mm;overflow:hidden;position:relative}
/* the printed sheet: running head (this page's own chapter), the text area, the page number */
.sheet{width:210mm;height:297mm;position:relative;overflow:hidden;break-after:page}
.sheet:last-child{break-after:auto}
.sheet>.pg{position:absolute;top:18mm;left:17mm}
.sheet .rh{position:absolute;top:9mm;left:17mm;right:17mm;display:flex;justify-content:space-between;padding-bottom:1.4mm;border-bottom:.5pt solid #d6d3d1;font:600 7.6pt Inter,'Cairo',sans-serif;color:#78716c}
.sheet .rh b{color:#44403c}
.sheet .rf{position:absolute;bottom:8mm;left:17mm;right:17mm;display:flex;justify-content:space-between;font:600 7.6pt Inter,'Cairo',sans-serif;color:#78716c}
.sheet .rf b{color:#44403c}
.sheet.vs .rh,.sheet.vs .rf{flex-direction:row-reverse}
.sheet .etab{position:absolute;display:flex;align-items:center;justify-content:center;z-index:5}
.sheet .etab.r{right:0;border-radius:1.6mm 0 0 1.6mm}.sheet .etab.l{left:0;border-radius:0 1.6mm 1.6mm 0}
.sheet .etab b{font:800 10pt/1 Inter,sans-serif;color:#fff}
.tt.bm b{border-radius:1.6mm}
.pg>:first-child{margin-top:0!important}
.pg .cov{height:100%}
.splitA{text-align-last:justify}
.boxcont>.bh{display:none}
/* the hidden marks render.js reads to find blank page feet */
[data-fl]{position:relative}
.mk{position:absolute;left:0;font:3pt/1 Inter,'Cairo',sans-serif;color:#fff;white-space:nowrap}
.mk.s{top:0}.mk.e{bottom:0}
/* end of chapter */
.endm{margin-top:8mm;padding-top:3mm;border-top:1.3pt solid var(--ch)}
.endm h2{border:0;margin:2mm 0}
.ar,[dir=rtl]{font-family:'Cairo','Src',sans-serif}
table.t td.ar,table.t th.ar{direction:rtl;text-align:right}
table.t.spt td:empty{border:0!important;background:none!important}
table.t.spt tr.spw td.sp img{width:auto;height:34mm;max-width:100%;margin:0 auto}

/* black-and-white chapter pages (owner, 29 Nov 2026: «the pages still look coloured: keep the chapter pages white and black, only specific
   things get colours, and reduce the density of the design-A bars»). Colour stays only on: the photos and drawings, a thin chapter colour
   on the topic title bar, and the box title bars, now a light tint of their colour with the title in that colour. Headings, tables,
   bullets, rules, picture letters and captions are black and grey. */
/* title bars light blue (owner, 29 Nov 2026: «for the title use light blue») */
:root{--tb:#5b9bd5;--tbl:#e4f0fa}
/* titles: the colour is in the bar shapes, the title text stays black (owner, 29 Nov 2026: «not text colour, I said bar design and shape») */
h3,h4{color:#1c1917}
h2{display:flex;align-items:center;gap:0;color:#1c1917;border:0;padding:0;font-size:12.4pt;border-radius:1.2mm 0 0 1.2mm;
  background:linear-gradient(90deg,var(--tbl) 0,var(--tbl) 40%,#fff 100%)}
h2 .sn{align-self:stretch;display:flex;align-items:center;margin:0 3mm 0 0;padding:1.3mm 4.6mm 1.3mm 2.6mm;background:var(--tb);color:#fff;
  border-radius:1.2mm 0 0 1.2mm;clip-path:polygon(0 0,calc(100% - 2.6mm) 0,100% 50%,calc(100% - 2.6mm) 100%,0 100%)}
ul.b>li::before{background:#57534e}
/* table header bars in the light blue of the title bars (owner, 29 Nov 2026: «the table bars look grey, use something better») */
table.t{border-top:1.4pt solid var(--tb);border-bottom:.9pt solid var(--tb)}
table.t th{background:var(--tbl);color:#1c1917;border-bottom:.7pt solid var(--tb)}
/* a visible grid so every cell is clearly divided (owner, 29 Nov 2026: «lines inside tables must be visible») */
table.t th,table.t td{border:.55pt solid var(--tbline,#a9bccf)!important}
table.t th{border-top:1.4pt solid var(--tb)!important;border-bottom:.8pt solid var(--tb)!important}
table.t tr:last-child td{border-bottom:.9pt solid var(--tb)!important}
table.t td[rowspan]{border-left:.55pt solid var(--tbline,#a9bccf)}
table.t td.hl{color:#1c1917}
.ladder .st{background:#f5f5f4;border-left-color:#d6d3d1}
.ladder .st.dark{border-left-color:#44403c}
.ladder .st.gold{border-left-color:#a8a29e}
figure .fk{color:#1c1917;border-color:#44403c}
figure figcaption .fn,.cap b{color:#1c1917}
.tt{display:flex;align-items:stretch;gap:0;border:0;padding:0;background:none}
.tt span{position:relative;z-index:1;display:flex;align-items:center;background:var(--tb);color:#fff;border:0;border-radius:1.6mm 0 0 1.6mm;
  padding:2.2mm 6mm 2.2mm 3.4mm;font:800 14pt/1 Inter,'Cairo',sans-serif;clip-path:polygon(0 0,calc(100% - 3.4mm) 0,100% 50%,calc(100% - 3.4mm) 100%,0 100%)}
.tt b{flex:1;display:flex;align-items:center;margin-left:-3.4mm;padding:2.2mm 5mm 2.2mm 6.4mm;background:var(--tbl);color:#1c1917;border:0;
  border-radius:0 6mm 6mm 0;font:800 15pt/1.15 Inter,'Cairo',sans-serif}
.tsub{margin-top:1.6mm}
/* box title bars: a light tint of the box colour with a small solid arrow of that colour at its start; black title */
.box{border-color:color-mix(in srgb,var(--bc,#44403c) 26%,#fff)!important}
.box .bh{position:relative;background:color-mix(in srgb,var(--bc,#44403c) 13%,#fff)!important;color:#1c1917!important;border:0!important;
  padding:1.5mm 3.2mm 1.5mm 7.4mm!important;font:800 7.7pt/1 Inter,'Cairo',sans-serif!important;letter-spacing:.1em!important}
.box .bh::before{content:'';position:absolute;left:0;top:0;bottom:0;width:5mm;background:var(--bc,#44403c);
  clip-path:polygon(0 0,55% 0,100% 50%,55% 100%,0 100%)}
.endm{border-top-color:#44403c}

/* the book's lists (owner, 2 Dec 2026: «organise all the abbreviations in one place at the beginning … like a professional book; the word
   definition place I don't like its organisation»; then «the abbreviations take a lot of pages … look bad in organisation and
   tidiness»): Abbreviations before chapter 1 as a two-column table (short form bold in its own column, one line per entry where it
   fits, a hairline under each row), one Glossary after the last chapter in two columns (bold term, its explanation after it, later lines
   indented under the term); letter headings are light blue bars like the book's table headers, text black. paginate.js lays out
   the columns (.lcs > .lc): full pages fill every column, the last page is balanced. */
.tt.bm b{margin-left:0;border-radius:6mm;padding-left:4.4mm}
/* each chapter's glossary (owner, 11 Dec 2026): its title bar in the chapter's light colour with the chapter named at the right */
.tt.glo b{justify-content:space-between;border-left:1.6mm solid var(--tb)}
.tt.glo b small{font:800 7.4pt Inter,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#4b5563}
.topic.glo .gll .lt{border-left-color:var(--tb)}
.gll,.abl{display:block!important;margin:3mm 0 0}
.lcs{display:flex;align-items:flex-start}
.lcs>.lc{flex:1 1 0;min-width:0;display:flow-root}
.lcs>.lc+.lc{margin-left:5mm;padding-left:5mm;border-left:.5pt solid #d5e2f0;align-self:stretch}
/* abbreviations: a two-column table, one line per entry where it fits; short form bold in its own column, a hairline under each row */
.abl{font:400 8.6pt/1.32 Inter,'Cairo',sans-serif;color:#1c1917}
.abl .ge{display:grid;grid-template-columns:17mm minmax(0,1fr);column-gap:2mm;break-inside:avoid;padding:.5mm 1mm;border-bottom:.35pt solid #e2e8ef}
.abl .ge b{font-weight:800;color:#1c1917}
/* glossary: bold term, its explanation after it, later lines indented under the term */
.gll{font:400 9.6pt/1.5 Inter,'Cairo',sans-serif;color:#1c1917}
.gll .ge{break-inside:avoid;margin:0 0 2.2mm;padding-left:4mm;text-indent:-4mm}
.gll .ge b{font-weight:800;color:#1c1917;margin-right:1.2mm}
/* letter headings: a light blue bar like the table headers of the book */
.gll .lt,.abl .lt{break-after:avoid;break-inside:avoid;display:block;font:800 9.4pt/1 Inter,'Cairo',sans-serif;color:#1c1917;
  background:var(--tbl);border-left:1.2mm solid var(--tb);padding:1.1mm 2.2mm;margin:2.6mm 0 .8mm}
.gll .lt{margin-bottom:1.6mm}
.gll .lt:first-child,.abl .lt:first-child{margin-top:0}
/* distinguishing rows: clue | → answer, no dotted leader (owner: «what are those lines in the orange table») */
.rs .r{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);gap:4mm;align-items:baseline;padding:1.6mm 0!important}
.rs .r .ld{display:none}
.rs .to{text-align:left!important;max-width:none!important}
/* more air on every page (owner, same day: «this page and others look congested») */
body{line-height:1.55}
p{margin:0 0 6.5pt}
li{margin:0 0 2.6pt}
h2{margin:7mm 0 3mm!important}
.sec:first-child h2{margin-top:3mm!important}
.box{margin:4mm 0 4.5mm!important;line-height:1.55}
.box>p,.box .qa .q{margin-bottom:2mm}
table.t{margin:3.5mm 0 5.5mm!important;line-height:1.5}
table.t td{padding:1.9mm 2.8mm!important}
table.t th{padding:2mm 2.8mm!important}
figure,.fig{margin:4.5mm 0 6mm!important}

/* a topic set a little tighter so its last few lines do not take a page of their own (render.js passes the topics, paginate.js marks .tg) */
.pg p.tg{margin-bottom:4.5pt!important;line-height:1.47}
.pg h2.tg{margin:5mm 0 2.4mm!important}
.pg .box.tg{margin:3mm 0 3.4mm!important;line-height:1.47}
.pg table.t.tg{margin:2.6mm 0 4mm!important;line-height:1.42}
.pg table.t.tg td{padding:1.4mm 2.4mm!important}.pg table.t.tg th{padding:1.5mm 2.4mm!important}
.pg figure.tg,.pg .fig.tg{margin:3mm 0 4mm!important}
.pg ul.tg li,.pg ol.tg li{margin-bottom:1.6pt}

/* bigger text (owner, 1 Dec 2026: «in general the text is small») and spare room spent in the text itself (same day: «why is the text forced
   up there, small and congested, while there is empty space»; then «annoying space between boxes or between a title and the first line»):
   the gaps between blocks and under titles stay small and FIXED; spare room makes the text a little larger and its lines a little more open.
   --lx (whole topic, render.js, 0–3): text up to +2.2 % per step, line spacing; --px (one page, paginate.js, 0–2.5): line spacing only. */
.pg>p{font-size:calc(10.8pt*(1 + .022*var(--lx,0)))!important;line-height:calc(1.52 + .03*var(--lx,0) + .04*var(--px,0))!important;margin:0 0 calc(5.5pt + .6pt*var(--lx,0) + .8pt*var(--px,0))!important}
.pg>ul,.pg>ol{font-size:calc(10.8pt*(1 + .022*var(--lx,0)));line-height:calc(1.52 + .03*var(--lx,0) + .04*var(--px,0));margin:0 0 5.5pt}
.pg>ul>li,.pg>ol>li{margin-bottom:calc(2pt + .4pt*var(--lx,0) + .6pt*var(--px,0))!important}
.pg>table.t{font-size:calc(9.7pt*(1 + .022*var(--lx,0)))!important;line-height:calc(1.45 + .03*var(--lx,0) + .04*var(--px,0))!important;margin:2.4mm 0 4mm!important}
.pg>table.t.spt{font-size:calc(9.1pt*(1 + .022*var(--lx,0)))!important}
.pg>table.t td{padding:calc(1.6mm + .2mm*var(--lx,0) + .3mm*var(--px,0)) 2.6mm!important}
.pg>table.t th{padding:calc(1.7mm + .15mm*var(--lx,0) + .2mm*var(--px,0)) 2.6mm!important}
.pg>.box{font-size:calc(10.3pt*(1 + .022*var(--lx,0)))!important;line-height:calc(1.5 + .03*var(--lx,0) + .04*var(--px,0))!important;margin:3.4mm 0 4mm!important}
.pg>.box>p,.pg>.box>ul>li,.pg>.box>ol>li{margin-bottom:calc(1.6mm + .2mm*var(--lx,0) + .3mm*var(--px,0))}
.pg>h2{margin:6mm 0 2.4mm!important}
.pg>figure,.pg>.fig{margin:3.4mm 0 4.6mm!important}
.pg.pg>:first-child{margin-top:0!important}
.pg .gll.tg,.pg .abl.tg{line-height:1.36!important}
.pg .gll.tg .ge,.pg .abl.tg .ge{margin-bottom:.9mm!important}
.pg .gll.tg .lt,.pg .abl.tg .lt{margin:2.2mm 0 1.2mm!important}

/* one text size in the whole book (owner, 11 Dec 2026, Surgery rules brought over: «real textbook standard»): render.js no longer sets
   --lx, so the text is 10.8 pt everywhere; the room left on a page opens only the spacing (--px) */
/* a photograph beside the text that explains it (paginate.js sideBy): text on the left, the picture with its caption under it on the right */
.fsb{display:flex;gap:5mm;align-items:flex-start;margin:3.4mm 0 4.6mm}
.fsb>.fst{flex:1 1 auto;min-width:0}
.fsb>.fst>:first-child{margin-top:0!important}
.fsb>.fst>:last-child{margin-bottom:0!important}
.fsb>figure{flex:none;margin:.8mm 0 0!important}
.fsb>figure figcaption{text-align:left;margin:1.6mm 0 0}
.pg .fst>p{font-size:10.8pt;line-height:calc(1.52 + .04*var(--px,0));margin:0 0 calc(5.5pt + .8pt*var(--px,0))}
.pg .fst>ul,.pg .fst>ol{font-size:10.8pt;line-height:calc(1.52 + .04*var(--px,0));margin:0 0 5.5pt}
.pg .fst>ul>li,.pg .fst>ol>li{margin-bottom:calc(2pt + .6pt*var(--px,0))}
/* a page set closer so that a section ends on it (paginate.js data-sq, with --px below 0): less space between the blocks too */
.pg[data-sq]>h2{margin:4.4mm 0 2mm!important}
.pg[data-sq]>h3,.pg[data-sq]>h4{margin:2.4mm 0 1mm!important}
.pg[data-sq]>.box{margin:2.6mm 0 3mm!important}
.pg[data-sq]>table.t{margin:2mm 0 3mm!important}
.pg[data-sq]>ul,.pg[data-sq]>ol{margin-bottom:4pt!important}
.pg[data-sq]>figure,.pg[data-sq]>.fig,.pg[data-sq]>.fsb{margin:2.6mm 0 3.4mm!important}
.pg.pg[data-sq]>:first-child{margin-top:0!important}

"""


# one colour scheme for the whole print book, from the cover's navy (owner, 29 Nov 2026: «all the chapters the same design, not like the app»)
# each chapter keeps its own light colour (owner, 11 Dec 2026: «each chapter in the Obstetric keep their light unique color»):
# the tab (--tb) and the light bar (--tbl) of topic and section titles, table headers and list letters take the chapter's hue
CH_LIGHT = {1: ('#e0a03a', '#fbefd9', '#d9b27a'), 2: ('#8b6fd1', '#eee8fa', '#b3a3dd'), 3: ('#c9558f', '#fae6f0', '#d9a0bd'),
            4: ('#5b9bd5', '#e4f0fa', '#a9bccf'), 5: ('#e07b54', '#fce9e0', '#e0ab95'), 6: ('#4caf7d', '#e2f4ea', '#9ccdb2'),
            7: ('#3aa7b8', '#def2f5', '#92cbd5')}


def ch_pal(ch):
    tb, tbl, line = CH_LIGHT.get(ch, ('#5b9bd5', '#e4f0fa', '#a9bccf'))
    return PRINT_PAL + ';--tb:%s;--tbl:%s;--tbline:%s' % (tb, tbl, line)


PRINT_PAL = '--ch:#1f3a5f;--ch-dark:#14263f;--ch-mid:#4a6a92;--ch-tint:#e6ecf4;--ch-tint-2:#f3f6fa;--ch-line:#c9d5e4;--ch-line2:#dfe6ef;--ch-wash:#fafbfd'


GREEK = {'α': 'a', 'β': 'b', 'γ': 'g', 'δ': 'd', 'µ': 'm', 'μ': 'm'}


def sortkey(k):
    """alphabetical order that files β-hCG under B and ignores case, hyphens and brackets"""
    k = ''.join(GREEK.get(c, c) for c in k)
    return re.sub(r'[^a-z0-9 ]', '', k.lower())


def lettered(items, fmt):
    """entries grouped under their first letter (A, B, C …)"""
    out, cur = [], None
    for k, v in items:
        f = sortkey(k)[:1]
        L = f.upper() if f.isalpha() else '#'
        if L != cur:
            out.append('<div class="lt">%s</div>' % L)
            cur = L
        out.append(fmt(k, v))
    return ''.join(out)


# ---------------------------------------------------------------- the book's lists (owner, 2 Dec 2026)
# «organise all the abbreviations in one place at the beginning and tidy them, like a professional book; and the word definition place
# I don't like its organisation»: ONE list of abbreviations before chapter 1 (every abbreviation the print text uses, found in the text
# itself, with its meaning in that topic) and ONE glossary after the last chapter (instead of a «Words explained» list after each chapter).
# content/print/lists.json holds the tidy wording: ab_fix / ab_extra for abbreviations, gl for the glossary (merged terms, full eponyms).
LISTS = json.load(open(os.path.join(ROOT, 'content', 'print', 'lists.json'), encoding='utf-8'))
_TJ = json.load(open(os.path.join(ROOT, 'content', 'terms.json'), encoding='utf-8'))
AB_ALL = dict(_TJ['abbreviations'])
AB_ALL.update({k: v for k, v in LISTS['ab_extra'].items() if k not in AB_ALL})
AB_TOPIC = _TJ['by_topic']
_abkeys = sorted(set(AB_ALL) | set(AB_TOPIC), key=len, reverse=True)
AB_RE = re.compile(r'(?<![\w\-–])(%s)(s?)(?![\w])(?!-[A-Z](?![a-z]))' % '|'.join(re.escape(k) for k in _abkeys))


def ab_meaning(tok, tid):
    if tok in AB_TOPIC:
        return AB_TOPIC[tok].get(tid, AB_TOPIC[tok]['*'])
    if tok in LISTS['ab_fix']:
        return LISTS['ab_fix'][tok]
    m = AB_ALL[tok]
    m = re.split(r':\s', m)[0].strip()                     # «PE: a clot …» → the name only
    m = re.sub(r'(?<=\w):(?=\w)', '–', m)
    return m[:1].upper() + m[1:]


def ab_scan(root, tid, used):
    """every abbreviation in a topic's printed text (figures and tables too); a plural (LFTs) is filed under its singular. A hyphen may
    follow (HIV-positive, OPV-0) but not a single capital letter: «DOPE-A» is another mnemonic, «PAPP-A» its own abbreviation"""
    for m in AB_RE.finditer(root.get_text(' ')):
        tok = m.group(1)
        if m.group(2) and not tok[-1].isupper():
            continue
        if tok.endswith('s') and (tok[:-1] in AB_ALL or tok[:-1] in LISTS['ab_fix']):
            tok = tok[:-1]
        mean = ab_meaning(tok, tid)
        used.setdefault(tok, [])
        if mean.lower() not in (x.lower() for x in used[tok]):
            used[tok].append(mean)


def gl_entry(term, mean):
    """the glossary's wording of one term: the tidy entry of lists.json, or the app's meaning made into a plain sentence"""
    k = term.lower()
    if k in LISTS['gl']:
        return LISTS['gl'][k]
    d = mean.strip()
    for a, b in ((r'\be\.g\.,?\s*', 'for example '), (r'\bi\.e\.,?\s*', 'that is, '), (r'\s*>\s*', ' more than '), (r'\s*<\s*', ' below '),
                 (r'(\d)\s*wk\b', r'\1 weeks'), (r'\bwk\b', 'weeks'), (r'\s*=\s*', ': ')):
        d = re.sub(a, b, d)
    d = d[:1].upper() + d[1:]
    if not d.endswith('.'):
        d += '.'
    return [term[:1].upper() + term[1:], d]


# ---------------------------------------------------------------- very difficult words: a short meaning at the first use
# owner, 12 Dec 2026: «no glossary; only the very difficult words get a short, direct meaning the first time they appear; common words such
# as hypovolaemia or necrosis need none». content/print/hardwords.json = [forms, meaning]; written in brackets after the word the first time
# it appears in each chapter (as the abbreviations are); not in titles, box titles, wide tables, drawings, picture labels or captions, not
# inside brackets, and not when the sentence explains the word itself («liquor (amniotic fluid)», «lochia, the discharge …», «… is …»), a
# table row label (its row explains it) or already holds its meaning. Same rules as the Surgery print book.
HW = json.load(open(os.path.join(ROOT, 'content', 'print', 'hardwords.json'), encoding='utf-8'))['words']
HW_OF = {f.lower().replace('’', "'"): i for i, (fs, m) in enumerate(HW) for f in fs}
HW_RE = re.compile(r'(?<![\w\-])(%s)(?![\w\-])' % '|'.join(re.escape(f).replace("'", "['’]") for f in sorted(HW_OF, key=len, reverse=True)), re.I)
HW_EXPLAINED = re.compile(r'^\s*(,\s*(a|an|the|i\.e\.|that is|meaning)\b|\s(is|are)\s+(a|an|the)\b|\s(means|refers to|describes)\b)', re.I)
HW_STOP = {'with', 'from', 'that', 'into', 'like', 'when', 'than', 'their', 'there', 'this', 'which', 'the', 'and', 'for', 'are', 'its', 'not', 'one'}
HW_SKIP_TAGS = ('h1', 'h2', 'h3', 'h4', 'h5', 'th', 'svg', 'figure', 'figcaption')
HW_SKIP_CLS = {'tt', 'tsub', 'bh', 'lbt', 'fk', 'abx', 'ar', 'cov', 'ge', 'mh', 'sn', 'fn'}
HW_USED, HW_SKIP = [], []


def hw_stems(t):
    return {w[:4] for w in re.findall(r'[a-z]{3,}', t.lower()) if w not in HW_STOP}


def hw_follow(node, block, n=110):
    """the text that follows a text piece inside its block (the next pieces, across bold and spans)"""
    out, x = '', node.next_element
    while x is not None and len(out) < n:
        if isinstance(x, Tag) and x is not block and block is not None and block not in x.parents:
            break
        if isinstance(x, NavigableString):
            out += str(x)
        x = x.next_element
    return out


def hard_first(root, seen, ch):
    """the meaning goes in brackets after the word; when the word already has a bracket that does not explain it («quickening (16–20
    weeks)») the meaning opens that bracket («quickening (the first fetal movements felt by the mother; 16–20 weeks)»)"""
    root.smooth()        # one text piece where the app's marks were unwrapped
    for node in list(root.find_all(string=True)):
        if not node.strip():
            continue
        if node.find_parent(HW_SKIP_TAGS) is not None or any(set(x.get('class') or []) & HW_SKIP_CLS for x in node.parents if isinstance(x, Tag)):
            continue
        td = node.find_parent('td')
        tr = td.find_parent('tr') if td is not None else None
        if tr is not None and len(tr.find_all(['td', 'th'], recursive=False)) > 3:
            continue
        block = node.find_parent(['p', 'li', 'td', 'div'])
        ctx = (tr if tr is not None else block).get_text(' ').lower() if block is not None else ''
        txt = str(node)
        out, last, changed = [], 0, False
        for m in HW_RE.finditer(txt):
            i = HW_OF.get(m.group(1).lower().replace('’', "'"))
            if i is None or i in seen:
                continue
            mean = HW[i][1]
            after = txt[m.end():]
            if len(after.strip()) < 40:
                after += hw_follow(node, block)
            st = hw_stems(mean)
            why, into = '', None
            br = re.match(r'^(\s*)\(([^()]*)', after)
            if br:
                if st & hw_stems(br.group(2)[:80]):
                    why = 'explained in the bracket after it'
                elif m.end() + len(br.group(1)) < len(txt) and txt[m.end() + len(br.group(1))] == '(':
                    into = m.end() + len(br.group(1)) + 1          # the bracket is in this text piece: the meaning opens it
                else:
                    why = 'a bracket follows it'
            elif HW_EXPLAINED.match(after):
                why = 'explained after it'
            elif re.match(r'^\s*[:=–—-]', after) and st & hw_stems(after[:80]):
                why = 'explained after it'
            elif td is not None and td.find_previous_sibling(['td', 'th']) is None and len(tr.find_all(['td', 'th'], recursive=False)) > 1 \
                    and len(ctx) - len(td.get_text(' ')) > 30:
                why = 'row label explained by its row'
            else:
                keys = [w for w in re.findall(r'[a-z]{4,}', mean.lower()) if w not in HW_STOP]
                if keys and sum(w in ctx for w in keys) >= max(2, len(keys) * 0.6):
                    why = 'meaning already in the block'
            if why:
                seen.add(i)
                HW_SKIP.append((ch, HW[i][0][0], why, (txt[max(0, m.start() - 60):m.end()] + after[:40]).replace('\n', ' ')))
                continue
            before = ''
            for x in node.previous_elements:
                if x is block:
                    break
                if isinstance(x, NavigableString):
                    before = str(x) + before
            before += txt[:m.start()]
            if before.count('(') > before.count(')'):
                continue
            seen.add(i)
            HW_USED.append((ch, HW[i][0][0], (before[-70:] + '[' + m.group(1) + ']' + after[:50]).replace('\n', ' ')))
            if into is not None:
                out.append(html.escape(txt[last:into], quote=False))
                out.append('%s; ' % html.escape(mean, quote=False))
                last = into
            else:
                out.append(html.escape(txt[last:m.end()], quote=False))
                out.append(' <span class="abx"><small>(%s)</small></span>' % html.escape(mean, quote=False))
                last = m.end()
            changed = True
        if changed:
            out.append(html.escape(txt[last:], quote=False))
            node.replace_with(BeautifulSoup(''.join(out), 'html.parser'))

BM_STYLE = '--ch:#1f3a68;--ch-dark:#10203d;--ch-mid:#4a6aa5;--ch-tint:#e6ecf6;--ch-tint-2:#f3f6fb;--ch-line:#cdd8ea;--ch-line2:#e3e9f3;--ch-wash:#fafbfe'


def ab_section(used):
    items = sorted(used.items(), key=lambda x: (sortkey(x[0]), x[0]))
    def fmt(k, v):
        mean = v[0] if len(v) == 1 else '; '.join('%d. %s' % (i, x) for i, x in enumerate(v, 1))
        return '<div class="ge"><b>%s</b><span>%s</span></div>' % (html.escape(k), html.escape(mean))
    return ('<section class="chap bm" data-head="Abbreviations" style="%s"><div class="tt bm"><b>Abbreviations</b></div>'
            '<div class="tsub">Each abbreviation is also written in full the first time it appears in a chapter.</div><div class="abl">%s</div></section>' % (BM_STYLE, lettered(items, fmt)))


def ch_glossary(gloss, ch, name):
    items = sorted(gloss.items(), key=lambda x: sortkey(x[0]))
    return ('<article class="topic glo"><div class="tt bm glo"><b>Glossary<small>Chapter %d</small></b></div>'
            '<div class="tsub">The medical words of this chapter, each with a short explanation, in alphabetical order.</div>'
            '<div class="gll">%s</div></article>' % (ch, lettered(items, lambda k, v: '<div class="ge"><b>%s</b> %s</div>' % (html.escape(k), html.escape(v)))))


def gl_section(gloss):
    items = sorted(gloss.items(), key=lambda x: sortkey(x[0]))
    return ('<section class="chap bm" data-head="Glossary" style="%s"><div class="tt bm"><b>Glossary</b></div>'
            '<div class="tsub">The medical words used in this book, each with a short explanation, in alphabetical order.</div>'
            '<div class="gll">%s</div></section>' % (BM_STYLE, lettered(items, lambda k, v: '<div class="ge"><b>%s</b> %s</div>' % (html.escape(k), html.escape(v)))))


# ---------------------------------------------------------------- shorter print text (owner, 1 Dec 2026)
# «make the print book about 200 pages or a little more: keep the facts, reduce the wording and the unnecessary pictures».
# content/print/short/<topic id>.html is a shortened text of one topic, used ONLY by the print book (the app keeps its full text).
# It is written in simple markup: <sec t="Section title"> … </sec> (numbered in order), ordinary <p>, <ul class="b">, <table class="t">
# (row labels td.hl), boxes as in the app (<div class="box dif|trap|core|guide|loc|next"><div class="bh">Title</div>…</div>,
# distinguishing rows <div class="rs"><div class="r"><span>clue</span><span class="to">answer</span></div></div>), and <fig n="k"/> =
# the k-th figure of the app's topic, copied as it is. Abbreviations and the words the app explains are marked again from the app's
# own text of that topic, so the print book still writes each abbreviation in full once and lists the words at the chapter end.
SHORT = os.path.join(ROOT, 'content', 'print', 'short')


def short_blocks(tid, orig):
    path = os.path.join(SHORT, tid + '.html')
    if not os.path.exists(path):
        return None
    ab, gl, figs = {}, {}, []
    for b in orig:
        for sp in b.select('span.ab'):
            ab.setdefault(sp.get_text().strip(), sp.get('data-a'))
        for sp in b.select('span.gl'):
            t = sp.get_text().strip()
            if t:
                gl.setdefault(t.lower(), sp.get('data-a'))
        for f in b.select('figure, div.fig'):
            if f.find_parent(['figure']) is None and f.find_parent(class_='fig') is None:
                figs.append(f)
    for k in LISTS['ab_extra']:                   # the print spelling of an abbreviation the app writes otherwise (APTT → aPTT)
        same = next((a for a in ab if a.lower() == k.lower() and a != k), None)
        if same:
            ab.setdefault(k, ab[same])
    soup = BeautifulSoup(open(path, encoding='utf-8').read(), 'html.parser')
    for f in list(soup.find_all('fig')):
        k = int(f.get('n', 0))
        if not 1 <= k <= len(figs):
            raise SystemExit('%s: there is no figure %d (the topic has %d)' % (tid, k, len(figs)))
        g = figs[k - 1]
        inner = g.select_one('figure') if g.name == 'div' else None
        if inner is not None and inner.select_one('figcaption') is not None:
            g = inner       # a picture with its own caption: the app's note under it repeats the text (3.2.1 grading of praevia)
        f.replace_with(BeautifulSoup(str(g), 'html.parser'))
    # <spots n="k"/> = the k-th row of instrument cards (div.spots) of the app's topic, printed as one figure: the pictures in a row
    # lettered a, b, c, and the caption gives each name and its use (owner, 3 Dec 2026: the speculum instruments of 7.5).
    spots = [s for b in orig for s in b.select('div.spots')]
    for f in list(soup.find_all('spots')):
        k = int(f.get('n', 0))
        if not 1 <= k <= len(spots):
            raise SystemExit('%s: there is no instrument row %d (the topic has %d)' % (tid, k, len(spots)))
        pics, caps = [], []
        for i, sp in enumerate(spots[k - 1].select('div.spot')):
            img, nm, us = sp.find('img'), sp.select_one('.nm'), sp.select_one('.us')
            if img is None:
                continue
            for a in nm.select('.ar'):
                a.decompose()
            ltr = 'abcdefgh'[i]
            pics.append('<div class="fp"><img alt="" src="%s"><span class="fk">%s</span></div>' % (img.get('src', ''), ltr))
            caps.append('(%s) <b>%s</b>: %s' % (ltr, nm.get_text(' ', strip=True), us.decode_contents() if us else ''))
        f.replace_with(BeautifulSoup('<figure class="bf frow fwide"><div class="fps">%s</div><figcaption><span class="fn">Figure</span> %s</figcaption></figure>'
                                     % (''.join(pics), ' '.join(caps)), 'html.parser'))
    alts = []
    if gl:
        alts.append('(?P<g>(?i:%s))' % '|'.join(re.escape(w) for w in sorted(gl, key=len, reverse=True)))
    if ab:
        alts.append('(?P<a>%s)' % '|'.join(re.escape(w) for w in sorted(ab, key=len, reverse=True)))
    pat = re.compile(r'(?<![\w\-])(?:%s)(?![\w\-])' % '|'.join(alts)) if alts else None

    def rep(m):
        if m.group('g') if gl else None:
            t = m.group('g')
            return '<span class="gl" data-a="%s">%s</span>' % (html.escape(gl[t.lower()]), html.escape(t, quote=False))
        t = m.group('a')
        return '<span class="ab" data-a="%s">%s</span>' % (html.escape(ab[t]), html.escape(t, quote=False))
    for node in list(soup.find_all(string=True)) if pat else []:
        if node.find_parent(['svg', 'figure', 'script', 'style']) is not None or node.find_parent(class_=['ab', 'gl', 'fig', 'bh']) is not None:
            continue
        s, out, last = str(node), [], 0
        for m in pat.finditer(s):
            out.append(html.escape(s[last:m.start()], quote=False))
            out.append(rep(m))
            last = m.end()
        if not out:
            continue
        out.append(html.escape(s[last:], quote=False))
        node.replace_with(BeautifulSoup(''.join(out), 'html.parser'))
    blks = []
    secs = soup.find_all('sec', recursive=False)
    # PART=main: the OSCE stations inside a topic go to the separate OSCE book (owner, 12 Dec 2026: «all the OSCE as one separate pdf
    # book»); PART=osce keeps only them
    if PART == 'main':
        secs = [x for x in secs if not OSCE_SEC.search(x.get('t', ''))]
    elif PART == 'osce' and tid not in OSCE_WHOLE and any(OSCE_SEC.search(x.get('t', '')) for x in secs):
        secs = [x for x in secs if OSCE_SEC.search(x.get('t', ''))]
    if PART == 'osce' and tid not in OSCE_WHOLE:   # in the OSCE book every section is a station: «(OSCE station)» is not repeated in its title
        for x in secs:
            x['t'] = re.sub(r'\s*\((?:OSCE station|OSCE)\)|\s*OSCE station:?', '', x.get('t', '')).strip()
    for i, sec in enumerate(secs, 1):
        b = BeautifulSoup('<div class="blk" data-id="%s:s%d"><div class="mrow c1"><div class="mb"><div class="mh"><span class="mhn">%d</span>%s</div>'
                          '<div class="mc">%s</div></div></div></div>' % (tid, i, i, sec.get('t', ''), sec.decode_contents()), 'html.parser').div
        blks.append(b)
    return blks


def topic_article(t, tno, title, ch, orig, terms, hw_seen, used, fl):
    """one topic of the print book as an <article> (its own figure numbers, abbreviations and hard words)"""
    body = []
    short = short_blocks(t['id'], orig)
    for b in (short if short is not None else orig):
        tidy(b, ch)
        body.append(section_html(b, tno, ch))
    soup = BeautifulSoup('<div class="tb">%s</div>' % ''.join(body), 'html.parser')
    root = soup.select_one('.tb')
    join_tables(root)
    for cell in root.select('table td, table th'):
        first = next((x for x in cell.descendants if isinstance(x, NavigableString) and x.strip()), None)
        if first is not None and re.match(r'\s*\d+[.)]\s', str(first)):
            first.replace_with(re.sub(r'^(\s*\d+[.)])\s+', '\\1\u00a0', str(first)))
    tidy_labels(root)
    tidy_boxes(root)
    # boxes are never put side by side any more (owner, 29 Nov 2026: a narrow distinguishing box showed broken dotted lines)
    split_pictures(root)
    size_pictures(root)
    # figures are numbered again in reading order within each topic (the print book keeps only some of the app's figures,
    # so the app's numbers would skip: owner, 3 Dec 2026 «in the organized way we did»)
    for k, fn in enumerate(root.select('figure figcaption .fn'), 1):
        fn.string = 'Figure %s.%d' % (tno, k)
    terms.run(root)
    hard_first(root, hw_seen, ch)
    ab_scan(root, t['id'], used)
    fl = mark_floats(root, fl)
    return ('<article class="topic"><div class="tt"><span>%s</span><b>%s</b></div><div class="tsub">%s</div>%s</article>' % (
        tno, html.escape(title), html.escape('' if PART == 'osce' else t.get('sub', '')), root.decode_contents())), fl


# print-only topic titles (owner, 13 Dec 2026: «Urine dipstick will not come as an OSCE station»: the dipstick moved to 1.3 Antenatal care,
# 7.4 keeps the blood pressure station only)
PRINT_TITLE = {'obp': {'title': 'Blood pressure measurement', 'sub': 'Cuff · Korotkoff sounds · grading the blood pressure'},
               # Instruments, drugs & spotters close the book (owner, 13 Dec 2026): counselling becomes 7.7
               'oco': {'no': '7.7'}, 'osp': {'no': '7.8'}}
PRINT_LAST = ['osp']


def build(chs):
    if PART == 'osce':
        return build_osce()
    M = meta()
    COL = chapter_colours()
    out = []
    fl = 0
    used = {}        # every abbreviation (listed at the front); no glossary (owner, 12 Dec 2026): very difficult words are explained at their first use
    for ch in chs:
        terms = Terms()
        hw_seen = set()
        info = next(c for c in M['chapters'] if c['n'] == ch)
        tps = [dict(t, **PRINT_TITLE.get(t['id'], {})) for t in M['topics'] if t.get('ch') == ch]
        tps.sort(key=lambda t: t['id'] in PRINT_LAST)
        order, topics = merge(ch)
        cov = 'chcov%d.jpg' % ch
        cover = IMG + cov if os.path.exists(os.path.join(ROOT, 'assets', 'img', cov)) else IMG + 'ban%d.jpg' % ch
        h = ['<section class="chap c%d" style="%s" data-head="Chapter %d · %s">' % (ch, ch_pal(ch), ch, html.escape(info['name']))]
        many = len(tps) > 5
        h.append('<section class="cov"%s><div class="ctop"><img src="%s" alt="SMRA"><div><b>Obstetrics Master Review</b><span>Student Master Review Series · 4th edition · 2026</span></div></div>'
                 '<div class="cno">Chapter %d</div><h1>%s</h1><div class="cpic"><img src="%s" alt=""></div>'
                 '<div class="cin"><h3>In this chapter</h3><ol>%s</ol></div><div class="cbot"><span>Obstetrics Master Review</span><span>Chapter %d</span></div></section>' % (
                 ' style="--cc:2"' if many else '', flat('ishrah/img/mr/logo-smra.webp'), ch, html.escape(info['name']), cover,
                 ''.join('<li><i>%s</i><span>%s</span><em data-pg="%s"></em></li>' % (t['no'], html.escape(t['title']), t['no']) for t in tps), ch))
        # (no sub-lines under the topic names: Surgery print rule, owner, 9 Dec 2026: «no explanations on the chapter openers»)
        for t in tps:
            if t['id'] not in topics:
                continue
            art, fl = topic_article(t, t['no'], t['title'], ch, topics[t['id']], terms, hw_seen, used, fl)
            h.append(art)
        h.append('</section>')
        out.append(''.join(h))
    out.insert(0, ab_section(used))
    doc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Obstetrics Master Review · print</title><style>%s</style></head><body>%s</body></html>' % (CSS, ''.join(out))
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, 'obs_print.html')
    open(p, 'w', encoding='utf-8').write(doc)
    json.dump({'used': HW_USED, 'skipped': HW_SKIP}, open(os.path.join(OUT, 'hardwords_used.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(p, '· very difficult words explained', len(HW_USED))



def build_osce():
    """PART=osce: the Obstetrics part of the OSCE book (owner, 12 Dec 2026: «all the OSCE as one separate pdf book»): one chapter
    numbered OSCE_NO, its topics from OSCE_PLAN numbered N.1, N.2 …; no abbreviations list (the OSCE book spells words out at first use)"""
    M = meta()
    n = OSCE_NO or 7
    used, terms, hw_seen, fl = {}, Terms(), set(), 0
    byid = {t['id']: t for t in M['topics']}
    merged = {}
    arts, names = [], []
    for k, (tid, title) in enumerate(OSCE_PLAN, 1):
        t = byid[tid]
        ch = t['ch']
        if ch not in merged:
            merged[ch] = merge(ch)[1]
        tno = '%d.%d' % (n, k)
        art, fl = topic_article(t, tno, title or t['title'], 7, merged[ch][tid], terms, hw_seen, used, fl)
        arts.append(art)
        names.append((tno, title or t['title']))
    # cross-references to topics of this part take their OSCE book numbers ("(7.2)" → "(4.2)", "(4.2)" Partogram → "(4.7)")
    old = {byid[tid]['no']: '%d.%d' % (n, k) for k, (tid, _) in enumerate(OSCE_PLAN, 1)}
    def ref(m):
        return re.sub(r'\d\.\d{1,2}', lambda x: old.get(x.group(0), x.group(0)), m.group(0))
    arts = [re.sub(r'\((?:see )?\d\.\d{1,2}(?:\s*(?:[–,]|and)\s*\d\.\d{1,2})*\)', ref, x) for x in arts]
    arts = [x.replace('instrumental delivery (4.5–4.14)', 'instrumental delivery (4.5, 4.6)') for x in arts]   # speculum and VE, delivery
    cov = 'chcov7.jpg'
    cover = IMG + cov if os.path.exists(os.path.join(ROOT, 'assets', 'img', cov)) else IMG + 'ban7.jpg'
    h = ['<section class="chap c7" style="%s" data-head="Chapter %d · Obstetrics">' % (ch_pal(7), n)]
    h.append('<section class="cov" style="--cc:2"><div class="ctop"><img src="%s" alt="SMRA"><div><b>OSCE Master Review</b><span>Student Master Review Series · 1st edition · 2026</span></div></div>'
             '<div class="cno">Chapter %d</div><h1>Obstetrics</h1><div class="cpic"><img src="%s" alt=""></div>'
             '<div class="cin"><h3>In this chapter</h3><ol>%s</ol></div><div class="cbot"><span>From Obstetrics Master Review</span><span>Chapter %d</span></div></section>' % (
             flat('ishrah/img/mr/logo-smra.webp'), n, cover,
             ''.join('<li><i>%s</i><span>%s</span><em data-pg="%s"></em></li>' % (no, html.escape(tt), no) for no, tt in names), n))
    h += arts
    h.append('</section>')
    doc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>OSCE Master Review · Obstetrics</title><style>%s</style></head><body>%s</body></html>' % (CSS, ''.join(h))
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, 'obs_print_osce.html')
    open(p, 'w', encoding='utf-8').write(doc)
    print(p, '· topics', len(arts))

if __name__ == '__main__':
    build([int(x) for x in sys.argv[1:]] or [1])
