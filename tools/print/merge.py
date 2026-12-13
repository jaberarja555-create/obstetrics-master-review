"""Print book: front matter (no page numbers) + the chapters (numbered from 1) → build/print/obs_print.pdf

Double-sided (owner, 13 Dec 2026): the body must start on a right-hand page, so a blank page is added when the front matter has an odd
number of pages. A second file, obs_print_bleed.pdf, is for the print shop: every page is 3 mm larger on each side (bleed), the A4 page
sits in the middle (its TrimBox), the book cover is enlarged a little so its picture reaches the bleed edge, and each chapter edge tab
(build/print/tabs.json, written by render.js) is carried on into the bleed so no white line shows at the edge after cutting."""
import io, json, os
from pypdf import PdfReader, PdfWriter, PageObject, Transformation
from pypdf.generic import RectangleObject
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'build', 'print')
BLEED = 3 * mm
front, body = PdfReader(os.path.join(OUT, 'front.pdf')), PdfReader(os.path.join(OUT, 'body.pdf'))
W, H = float(body.pages[0].mediabox.width), float(body.pages[0].mediabox.height)

w = PdfWriter()
for pg in front.pages:
    w.add_page(pg)
if len(front.pages) % 2:
    w.add_blank_page(W, H)
nfront = len(w.pages)
for pg in body.pages:
    w.add_page(pg)
w.write(os.path.join(OUT, 'obs_print.pdf'))
print('obs_print.pdf:', len(w.pages), 'pages', '(blank page added after the front matter)' if len(front.pages) % 2 else '')

# the print-shop file with 3 mm bleed
tabs = {}
try:
    for t in json.load(open(os.path.join(OUT, 'tabs.json'))):
        tabs[nfront + t['page'] - 1] = t
except FileNotFoundError:
    pass
src = PdfReader(os.path.join(OUT, 'obs_print.pdf'))
bw = PdfWriter()
BW, BH = W + 2 * BLEED, H + 2 * BLEED
for i, pg in enumerate(src.pages):
    new = PageObject.create_blank_page(width=BW, height=BH)
    if i == 0:      # the cover picture fills the page: enlarge it to the bleed edge (keeps its shape, centred)
        k = max(BW / W, BH / H)
        new.merge_transformed_page(pg, Transformation().scale(k, k).translate((BW - W * k) / 2, (BH - H * k) / 2))
    else:
        new.merge_transformed_page(pg, Transformation().translate(BLEED, BLEED))
    t = tabs.get(i)
    if t:
        buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(BW, BH)); c.setFillColor(t['col']); c.setStrokeColor(t['col'])
        y = BH - BLEED - (t['top'] + t['h']) * mm
        x = BW - BLEED - 1 * mm if t['right'] else 0      # overlaps the tab by 1 mm and runs out to the bleed edge
        c.rect(x, y, BLEED + 1 * mm, t['h'] * mm, fill=1, stroke=0)
        c.save(); buf.seek(0)
        new.merge_page(PdfReader(buf).pages[0])
    new.mediabox = RectangleObject([0, 0, BW, BH])
    new.bleedbox = RectangleObject([0, 0, BW, BH])
    new.trimbox = RectangleObject([BLEED, BLEED, BLEED + W, BLEED + H])
    bw.add_page(new)
bw.write(os.path.join(OUT, 'obs_print_bleed.pdf'))
print('obs_print_bleed.pdf:', len(bw.pages), 'pages, 216 × 303 mm with the A4 trim box in the middle')
