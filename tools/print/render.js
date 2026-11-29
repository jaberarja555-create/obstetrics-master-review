// Print book → PDF (A4) with a running head and page numbers. Usage: node tools/print/render.js "<running head>"
// Reads build/print/obs_print.html (tools/print/build.py), lays the pages out with tools/print/paginate.js (our own page maker:
// see that file), writes the topic pages into the chapter covers, then prints build/print/obs_print.pdf.
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'build/print');
const title = process.argv[2] || 'Obstetrics Master Review';
const head = `<div style="width:100%;margin:0 17mm;font:600 7.6pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between;border-bottom:.5pt solid #d6d3d1;padding-bottom:1.4mm"><span><b style="color:#44403c">Obstetrics Master Review</b> · 4th edition</span><span>${title}</span></div>`;
const foot = `<div style="width:100%;margin:0 17mm;font:600 7.6pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between"><span>Student Master Note Series</span><span style="color:#44403c"><span class="pageNumber"></span></span></div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 1000 } });
  await p.goto('file://' + path.join(OUT, 'obs_print.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.addScriptTag({ path: path.join(__dirname, 'paginate.js') });
  const n = await p.evaluate(() => window.paginate());
  const report = await p.evaluate(() => {
    const MM = 96 / 25.4, sh = [...document.querySelectorAll('.pg')], map = {};
    sh.forEach((s, i) => s.querySelectorAll('.tt').forEach(t => { const no = t.querySelector('span').textContent; if (!map[no]) map[no] = i + 1; }));
    document.querySelectorAll('em[data-pg]').forEach(e => { e.textContent = map[e.dataset.pg] || ''; });
    return sh.map((s, i) => { const l = s.lastElementChild; const u = l ? l.getBoundingClientRect().bottom - s.getBoundingClientRect().top : 0; return [i + 1, Math.round((s.clientHeight - u) / MM)]; })
      .filter(x => x[1] > 15).map(x => 'p' + x[0] + ':' + x[1] + 'mm').join(' ');
  });
  await p.pdf({ path: path.join(OUT, 'body.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: head, footerTemplate: foot,
    margin: { top: '18mm', bottom: '16mm', left: '17mm', right: '17mm' } });
  console.log('pages', n, '· page feet more than 15 mm short:', report || 'none');

  // front matter (owner, 29 Nov 2026: «where are the book cover, about the authors, the contents…»): the app's own front pages as
  // print-quality pictures (tools/print/front_shots.js) and a Contents page with the page numbers of this print, no running head
  const toc = await p.evaluate(() => {
    const out = [];
    [...document.querySelectorAll('.pg')].forEach((s, i) => {
      const cov = s.querySelector('.cov');
      if (cov) out.push({ n: cov.querySelector('.cno').textContent.replace(/\D/g, ''), name: cov.querySelector('h1').textContent, style: s.getAttribute('style') || '', page: i + 1, topics: [] });
      s.querySelectorAll('.tt').forEach(t => { const c = out[out.length - 1]; if (c) c.topics.push({ no: t.querySelector('span').textContent, title: t.querySelector('b').textContent, page: i + 1 }); });
    });
    return out;
  });
  const fs = require('fs'), FR = path.join(OUT, 'front');
  const shots = ['a00_cover', 'a00b_authors', 'a00b1_about', 'a00b2_reviewers', 'a00e_refs'].filter(f => fs.existsSync(path.join(FR, f + '.png')));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const css = fs.readFileSync(path.join(OUT, 'obs_print.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1].replace(/@page\{[^}]*\}/, '@page{size:A4;margin:0}');
  const front = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    .fp{width:210mm;height:297mm;break-after:page;overflow:hidden}.fp img{width:100%;height:100%;object-fit:cover;display:block}
    .toc{width:210mm;min-height:297mm;padding:20mm 20mm 16mm;break-after:page}
    .toc .th{display:flex;justify-content:space-between;align-items:center;border-bottom:.6pt solid var(--line);padding-bottom:4mm}
    .toc .th img{height:15mm}.toc h1{font:800 26pt Inter,sans-serif;color:#1c1917;margin:8mm 0 6mm}
    .toc .ch{margin:0 0 5mm;break-inside:avoid}
    .toc .chh{display:flex;align-items:baseline;gap:3mm;padding:2mm 3mm;background:var(--ch-tint);border-left:1.6mm solid var(--ch);border-radius:0 1.4mm 1.4mm 0;font:800 11pt Inter,sans-serif;color:var(--ch-dark)}
    .toc .chh i{font-style:normal;color:var(--ch);font-size:9pt;letter-spacing:.12em;text-transform:uppercase}.toc .chh b{flex:1}.toc .chh em{font-style:normal}
    .toc .tp{display:flex;align-items:baseline;gap:2mm;padding:1.6mm 3mm 1.6mm 6mm;font:500 10pt Inter,sans-serif;color:#1c1917}
    .toc .tp i{font-style:normal;font-weight:800;color:var(--ch);min-width:9mm}.toc .tp .ld{flex:1;border-bottom:1pt dotted #a8a29e;margin-bottom:1mm}.toc .tp em{font-style:normal;font-weight:700}
    </style></head><body>` +
    shots.map(f => `<div class="fp"><img src="front/${f}.png"></div>`).join('') +
    `<section class="toc"><div class="th"><img src="../../ishrah/img/mr/logo-smra.webp"><b style="font:700 9pt Inter,sans-serif;color:#57534e;letter-spacing:.1em;text-transform:uppercase">Obstetrics Master Review · 4th edition</b></div><h1>Contents</h1>` +
    toc.map(c => `<div class="ch" style="${c.style}"><div class="chh"><i>Chapter ${c.n}</i><b>${esc(c.name)}</b><em>${c.page}</em></div>` +
      c.topics.map(t => `<div class="tp"><i>${esc(t.no)}</i><span>${esc(t.title)}</span><span class="ld"></span><em>${t.page}</em></div>`).join('') + '</div>').join('') +
    `</section></body></html>`;
  fs.writeFileSync(path.join(OUT, 'front.html'), front);
  const f = await b.newPage();
  await f.goto('file://' + path.join(OUT, 'front.html'), { waitUntil: 'load' }); await f.evaluate(() => document.fonts.ready);
  await f.pdf({ path: path.join(OUT, 'front.pdf'), format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  require('child_process').execFileSync('python3', [path.join(__dirname, 'merge.py')], { stdio: 'inherit' });
  await b.close();
})();
