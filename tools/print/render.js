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
  await p.pdf({ path: path.join(OUT, 'obs_print.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: head, footerTemplate: foot,
    margin: { top: '18mm', bottom: '16mm', left: '17mm', right: '17mm' } });
  console.log('pages', n, '· page feet more than 15 mm short:', report || 'none');
  await b.close();
})();
