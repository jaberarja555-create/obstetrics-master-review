"""Print book: front matter (no page numbers) + the chapters (numbered from 1) → build/print/obs_print.pdf

Double-sided (owner, 13 Dec 2026): the body must start on a right-hand page, so a blank page is added when the front matter has an odd
number of pages. No bleed file (owner, 13 Dec 2026: «leave the print bleed»): the A4 file goes to the print shop as it is."""
import os
from pypdf import PdfReader, PdfWriter

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'build', 'print')
front, body = PdfReader(os.path.join(OUT, 'front.pdf')), PdfReader(os.path.join(OUT, 'body.pdf'))
W, H = float(body.pages[0].mediabox.width), float(body.pages[0].mediabox.height)

w = PdfWriter()
for pg in front.pages:
    w.add_page(pg)
if len(front.pages) % 2:
    w.add_blank_page(W, H)
for pg in body.pages:
    w.add_page(pg)
w.write(os.path.join(OUT, 'obs_print.pdf'))
print('obs_print.pdf:', len(w.pages), 'pages', '(blank page added after the front matter)' if len(front.pages) % 2 else '')
