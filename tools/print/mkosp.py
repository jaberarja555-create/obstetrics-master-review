from bs4 import BeautifulSoup
import glob, re
groups=[("Instruments",[1,2,4,5]),("Contraception, bedside tests, scans and drugs",[6,7,12,8,9,10,11,13])]
spots={}; cur=None; tail=[]
for f in sorted(glob.glob('content/pages/*osp*')):
    s=BeautifulSoup(open(f).read(),'html.parser')
    for el in s.select('.mh, .spot'):
        if 'mh' in el.get('class'):
            cur=int(el.select_one('.mhn').get_text()); spots.setdefault(cur,[])
        else: spots[cur].append(el)
def cell(sp):
    img=sp.find('img')
    nm=sp.select_one('.nm'); ar=nm.select_one('.ar'); art=ar.get_text(' ',strip=True) if ar else ''
    if ar: ar.extract()
    name=nm.decode_contents().strip()
    us=sp.select_one('.us').decode_contents().strip()
    pic='<td class="sp">%s</td>'%('<img src="%s" alt="">'%img['src'] if img else '')
    return pic+'<td><b>%s</b> <span class="ar">%s</span><br/>%s</td>'%(name,art,us)
out=[]
for t,hs in groups:
    cells=[cell(sp) for h in hs for sp in spots[h]]
    if len(cells)%2: cells.append('<td class="sp"></td><td></td>')
    rows=''.join('<tr>%s%s</tr>'%(cells[i],cells[i+1]) for i in range(0,len(cells),2))
    out.append('<sec t="%s">\n<table class="t spt"><tbody>\n%s\n</tbody></table>\n</sec>'%(t,rows))
open('content/print/short/osp.html','w').write('\n'.join(out)+'\n')
print(sum(len(v) for v in spots.values()))
