"""Build the Obstetrics Master Review.

  python3 build.py            -> build/site/   (Cloudflare deploy: free pages + locked placeholders + encrypted content.bin)
                                 build/review/index.html (whole book open, for the authors / artifact)

The AES key that opens content.bin is NOT in this repo. It is read from $OBS_KEY_FILE (default ../secret/licence_key.txt)
or $OBS_KEY. It must stay the same key that Supabase gives activated devices (table obs_secret, column k).
"""
import os, re, json, gzip, glob, shutil, hashlib, base64, html as H
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

R = os.path.dirname(os.path.abspath(__file__))
C = os.path.join(R, 'content')
OUT = os.path.join(R, 'build')
FREE = json.load(open(os.path.join(C, 'access.json')))['free']        # topic ids open in the free trial

def load(n): return json.load(open(os.path.join(C, n), encoding='utf-8'))
def dump(o): return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

# The app's book is the print book (owner, 5 Dec 2026): tools/print/to_app.py writes content/book (pages, meta.json, pp.css) from the print
# layout; content/pages stays the full-text source the print build reads. Without content/book the old app pages are used.
BOOKD = os.path.join(C, 'book') if os.path.exists(os.path.join(C, 'book', 'meta.json')) else ''
meta = json.load(open(os.path.join(BOOKD, 'meta.json'), encoding='utf-8')) if BOOKD else load('meta.json')
decks, qbank = load('decks.json'), load('qbank.json')
audio = {}   # owner, 10 Nov 2026: the audio lectures are no longer used (video lectures and slides replace them); assets/audio is not shipped
topics = [t for t in meta['topics'] if t['id'] != 'rr']
TT = {t['id']: t['title'] for t in topics}
files = sorted(glob.glob(os.path.join(BOOKD or os.path.join(C, 'pages'), '*.html')))
pages = [(re.match(r'\d+_(.+)\.html', os.path.basename(f)).group(1), open(f, encoding='utf-8').read()) for f in files]
from termify import termify
pages = [(f, termify(f, s)) for f, s in pages]   # meanings of abbreviations and difficult words (content/terms.json)

# Speed (owner, 13 Nov 2026: "Obstetrics and Surgery open slower than Pediatrics"): how the spare room of a page is spread (shell.html
# fillPage: --ft, --fgap) used to be measured on the phone every time a page was opened, about 20 layouts a page. It is now measured ONCE
# by `node tools/fill.js` (the app's own fillPage, in a browser) and kept in content/fill.json. Every page carries data-h (a hash of its
# HTML); a page whose HTML and the styles are the same as when it was measured also carries data-fl, and the phone just applies it.
# After a change of content or styles the hash differs, data-fl is left out and the phone measures as before until fill.js is run again.
def _styles():
    sh = open(os.path.join(R, 'src', 'shell.html'), encoding='utf-8').read()
    return ''.join(re.findall(r'<style[^>]*>(.*?)</style>', sh, flags=re.S)) + open(os.path.join(R, 'src', 'v2.css'), encoding='utf-8').read()
FLCSS = hashlib.sha1(_styles().encode()).hexdigest()[:12]
try:
    _fl = json.load(open(os.path.join(C, 'fill.json'), encoding='utf-8'))
    _fl = _fl.get('pages', {}) if _fl.get('css') == FLCSS else {}
except Exception:
    _fl = {}
def _mark(s):
    h = hashlib.sha1(s.encode()).hexdigest()[:10]
    return s.replace('<section', '<section data-h="%s"' % h + (' data-fl="%s"' % _fl[h] if h in _fl else ''), 1)
pages = [(f, _mark(s)) for f, s in pages]

def topic_of(f):
    return re.sub(r'\d+$', '', f.split('_', 1)[1]) if f.startswith('c') and '_' in f else ''

def locked(f):
    if f.startswith(('x900', 'y00')): return False   # Rapid Review and drugs covers stay open
    if f.startswith('x9') or bool(re.match(r'y\d', f)): return True
    t = topic_of(f)
    return bool(t) and t not in FREE

LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'

def placeholder(f, sec):
    name = 'Rapid review' if f.startswith('x9') else 'Obstetric drugs' if re.match(r'y\d', f) else TT.get(topic_of(f), '')
    name = name[0].upper() + name[1:] if name else name
    body = (f'<div class="body"><div class="lockpg"><div class="lki">{LOCK_SVG}</div><div class="lkt">{H.escape(name)}</div>'
            '<div class="lkar" dir="rtl"><b>هذه الصفحة للمشتركين</b><span>النسخة المجانية تفتح الموضوع الأول من كل فصل. اشترك لتفتح الكتاب كاملًا مع كل البطاقات وبنك الأسئلة.</span></div>'
            '<button type="button" class="lkb" data-sub="1" dir="rtl">اضغط هنا للاشتراك</button></div></div>')
    sec = re.sub(r' data-fl="[^"]*"', '', sec, count=1)   # a lock page has nothing to spread
    if re.match(r'<section[^>]*class="page pp ', sec):
        # a page of the print-book layout (content/book) has no .body/.ftr: the whole page becomes the lock page, in the old page frame
        # (owner, 5 Dec 2026); the real page comes from content.bin for a subscriber
        head = re.match(r'<section[^>]*>', sec).group(0).replace('class="page pp ', 'class="page lkpp ', 1)
        return head + body + '<div class="ftr"></div></section>'
    out = re.sub(r'<div class="body">.*(?=<div class="ftr">)', lambda m: body, sec, count=1, flags=re.S)
    assert out != sec, 'a locked page was not replaced: ' + f     # never ship a locked page open
    return out

def key():
    k = os.environ.get('OBS_KEY')
    if not k:
        p = os.environ.get('OBS_KEY_FILE', os.path.join(R, '..', 'secret', 'licence_key.txt'))
        k = open(p).read().strip()
    b = base64.b64decode(k)
    assert len(b) == 32, 'licence key must be 32 bytes (base64)'
    return b

def en_css(css):
    """English app language: the app's Arabic screens are laid out right-to-left; every v2 rule that sets that direction, right
    alignment or a mirrored icon gets a left-to-right twin under html[data-lang="en"]."""
    out = []
    for sel, body in re.findall(r'([^{}@]+)\{([^{}]*)\}', css):
        d = []
        if 'direction:rtl' in body: d.append('direction:ltr')
        if 'text-align:right' in body: d.append('text-align:left')
        if 'transform:scaleX(-1)' in body: d.append('transform:none')
        if d and '%' not in sel:
            out.append(','.join('html[data-lang="en"] ' + s.strip() for s in sel.split(',') if s.strip()) + '{' + ';'.join(d) + '}')
    out.append('html[data-lang="en"] #app [lang="ar"]:not(.page):not(.page *),html[data-lang="en"] .sheet [lang="ar"],html[data-lang="en"] .v2wel [dir="rtl"]{direction:ltr}')
    out.append('html[data-lang="en"] .v2bk .v2ic{transform:scaleX(-1)}')
    return '\n/* English language: left-to-right twins (made by build.py en_css) */\n' + '\n'.join(out) + '\n'

def v2(shell):
    """App redesign (owner, 10 Nov 2026): src/v2.css, v2.html (<!--TOP--> <!--VIEWS--> <!--NAV-->) and v2.js are laid over the old shell."""
    rd = lambda n: open(os.path.join(R, 'src', n), encoding='utf-8').read()
    _rd = rd
    def rd(n):
        s = _rd(n)
        if n == 'v2.css': return s + en_css(s)
        if n == 'v2.js':   # the search and language layers run inside v2's own closure
            s = s.rstrip(); assert s.endswith('})();')
            return s[:-5] + '\n' + _rd('v2.search.js') + '\n' + _rd('v2.tools.js') + '\n' + _rd('v2.lang.js') + '\n})();'
        return s
    top, rest = rd('v2.html').split('<!--TOP-->')[1].split('<!--VIEWS-->')
    vw, nav = rest.split('<!--NAV-->')
    def ins(s, anchor, new, before=True):
        assert s.count(anchor) == 1, anchor
        return s.replace(anchor, new + anchor if before else anchor + new)
    # first paint is already the new app (owner, 11 Nov 2026: the old look flashed before the new one): colour and mode are set in the
    # head from what the student chose, the welcome screen is in the page from the start, and the browser bar takes the app colour
    assert shell.count('<meta name="theme-color" content="#172e48">') == 1
    shell = shell.replace('<meta name="theme-color" content="#172e48">', '<meta name="theme-color" content="#F5F1FC"><script>(function(){var r=document.documentElement,p="lav",m="day";try{p=localStorage.getItem("orr-pal")||p;m=localStorage.getItem("orr-mode")||m}catch(e){}r.setAttribute("data-pal",p);r.setAttribute("data-theme",m==="night"||(m==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light")})()</script>')
    i = shell.rindex('</style>')
    shell = shell[:i] + rd('v2.css') + shell[i:]
    shell = ins(shell, '<div class="app" id="app">', top, False)
    shell = ins(shell, '<div class="ap" id="ap" hidden>', vw)
    j = shell.index('</nav>', shell.index('<nav class="tabs" id="tabs">')) + 6
    shell = shell[:j] + nav + shell[j:]
    return ins(shell, 'refreshCont();\n});\n</script>', rd('v2.js') + '\n', True).replace(rd('v2.js') + '\nrefreshCont();\n});', 'refreshCont();\n' + rd('v2.js') + '\n});')

def main():
    shell = v2(open(os.path.join(R, 'src', 'shell.html'), encoding='utf-8').read())
    if BOOKD:   # the print styles of the book's pages (limited to .ppx) and its fonts
        i = shell.rindex('</style>')
        shell = shell[:i] + open(os.path.join(BOOKD, 'pp.css'), encoding='utf-8').read() + shell[i:]
    # a picture for every topic (video lecture cards): its first figure, else its chapter picture
    timg = {}
    for f, s in pages:
        t = topic_of(f)
        if t and t not in timg:
            mm = re.search(r'<img[^>]+src="(img/[^"]+)"', s)
            if mm: timg[t] = mm.group(1)
    for t in topics:
        if t['id'] not in timg:
            c = 'img/chcov%d.jpg' % t['ch']
            timg[t['id']] = c if os.path.exists(os.path.join(R, 'assets', c)) else 'img/ban%d.jpg' % t['ch']
    TOTALS = {'cards': sum(len(d['cards']) for d in decks.values()),
              'qs': sum(len(q.get('items', [])) if q.get('type') == 'emq' else 1 for ch in qbank for q in ch['questions'])}
    order = [t['id'] for t in topics]
    info = {'locked': {t: 1 for t in order if t not in FREE},
            'free_names': [TT[t][0].upper() + TT[t][1:] for t in order if t in FREE],
            'order': order, 'tot': TOTALS, 'timg': timg, 'flcss': FLCSS}
    lk_pages = {f: s for f, s in pages if locked(f)}
    sale_pages = ''.join(placeholder(f, s) if f in lk_pages else s for f, s in pages)
    free_decks = {k: v for k, v in decks.items() if k in FREE}
    lk_decks = {k: v for k, v in decks.items() if k not in FREE}
    free_qb, lk_qb = [], []
    for ch in qbank:
        qs = ch['questions']
        free_qb.append(dict(ch, questions=[q for q in qs if q.get('topic') in FREE]))
        lk_qb.append(ch)   # the unlocked app replaces the question bank with the whole bank

    def fill(s, pg, dk, qb, inf):
        rrp = next((i + 1 for i, p in enumerate(meta['pages']) if p['f'].startswith('x9')), 0)   # 0 = no Rapid Review (the print-book layout)
        drp = next((i + 1 for i, p in enumerate(meta['pages']) if p['f'].startswith('y0')), 0)   # 0 = drugs archived
        pill = f"{len(topics)} topics · {len(meta['pages'])} pages"
        s = s.replace('{{RRP}}', str(rrp)).replace('{{DRP}}', str(drp)).replace('{{PILL}}', pill)
        return (s.replace('{{PAGES}}', pg).replace('{{META}}', dump(meta)).replace('{{DECKS}}', dump(dk))
                 .replace('{{QBANK}}', dump(qb)).replace('{{AUDIO}}', dump(audio)).replace('{{OBS_INFO}}', dump(inf)))

    # ---- deploy folder ----
    site = os.path.join(OUT, 'site')
    if os.path.exists(site): shutil.rmtree(site)
    shutil.copytree(os.path.join(R, 'site_static'), site)
    for d in ('img', 'fonts'):
        if os.path.exists(os.path.join(R, 'assets', d)):
            shutil.copytree(os.path.join(R, 'assets', d), os.path.join(site, d), ignore=shutil.ignore_patterns('print'))   # fonts/print = the PDF's TrueType files
    open(os.path.join(site, 'index.html'), 'w', encoding='utf-8').write(fill(shell, sale_pages, free_decks, free_qb, info))
    payload = gzip.compress(json.dumps({'pages': lk_pages, 'decks': lk_decks, 'qbank': lk_qb}, ensure_ascii=False).encode())
    iv = os.urandom(12)
    open(os.path.join(site, 'content.bin'), 'wb').write(iv + AESGCM(key()).encrypt(iv, payload, None))
    ver = hashlib.sha1(b''.join(open(os.path.join(site, n), 'rb').read() for n in ('index.html', 'licence.js', 'licence-config.js', 'sbmini.js', 'sw.js'))).hexdigest()[:10]   # a new version → a new saved copy
    swp = os.path.join(site, 'sw.js')
    sw = open(swp).read()
    imgs = sorted('img/' + n for n in os.listdir(os.path.join(site, 'img'))) if os.path.exists(os.path.join(site, 'img')) else []
    assets = ["./", "index.html", "content.bin", "licence.js", "sbmini.js", "licence-config.js", "manifest.json", "icon.png", "icon-192.png", "apple-touch-icon.png"] + imgs + sorted('fonts/' + n for n in os.listdir(os.path.join(site, 'fonts')) if n.endswith(('.woff', '.woff2')))
    sw = re.sub(r"var C='[^']*',ASSETS=\[.*?\]", lambda m: f"var C='orr-{ver}',ASSETS=" + json.dumps(assets), sw, count=1, flags=re.S)
    open(swp, 'w').write(sw)

    # ---- review copy: whole book open, no activation ----
    rv = fill(shell, ''.join(s for f, s in pages), decks, qbank, {'locked': {}, 'free_names': [], 'order': order, 'tot': TOTALS, 'timg': timg, 'flcss': FLCSS})
    rv = re.sub(r'<script src="(licence-config|sbmini|licence)\.js"></script>', '', rv)
    rv = rv.replace('<html lang="en">', '<html lang="en" class="unlocked">', 1)
    rv = rv.replace('</body>', '<script>window.__boot&&window.__boot()</script></body>', 1)
    rvd = os.path.join(OUT, 'review')
    if os.path.exists(rvd): shutil.rmtree(rvd)
    os.makedirs(rvd)
    for d in ('img', 'fonts'):
        if os.path.exists(os.path.join(site, d)): shutil.copytree(os.path.join(site, d), os.path.join(rvd, d))
    for n in ('icon.png', 'icon-192.png', 'apple-touch-icon.png'): shutil.copy(os.path.join(site, n), rvd)
    open(os.path.join(OUT, 'review', 'index.html'), 'w', encoding='utf-8').write(rv)
    print(f'{len(pages)} pages | locked {len(lk_pages)} | content.bin {os.path.getsize(os.path.join(site, "content.bin"))} | ver {ver}')

if __name__ == '__main__':
    main()
