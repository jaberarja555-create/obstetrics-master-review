"""Print book: front matter (no page numbers) + the chapters (numbered from 1) → build/print/obs_print.pdf"""
import os
from pypdf import PdfWriter
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'build', 'print')
w = PdfWriter()
for f in ('front.pdf', 'body.pdf'):
    w.append(os.path.join(OUT, f))
w.write(os.path.join(OUT, 'obs_print.pdf'))
print('obs_print.pdf:', len(w.pages), 'pages')
