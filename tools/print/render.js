// Print book → PDF (A4) with a running head and page numbers. Usage: node tools/print/render.js [title] [first page number]
// Reads build/print/obs_print.html (tools/print/build.py), writes build/print/obs_print.pdf.
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const title = process.argv[2] || 'Obstetrics Master Review';
const first = +(process.argv[3] || 1);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'build/print/obs_print.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const head = `<div style="width:100%;margin:0 13mm;font:600 7.5pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between;border-bottom:.5pt solid #d6d3d1;padding-bottom:1.2mm">
    <span><b style="color:#44403c">Obstetrics Master Review</b> · 4th edition</span><span>${title}</span></div>`;
  const foot = `<div style="width:100%;margin:0 13mm;font:600 7.5pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between">
    <span>Student Master Note Series</span><span style="color:#44403c" class="pn"></span></div>
    <script>document.currentScript&&0</script>`;
  await p.pdf({
    path: path.join(ROOT, 'build/print/obs_print.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: head,
    footerTemplate: `<div style="width:100%;margin:0 13mm;font:600 7.5pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between"><span>Student Master Note Series</span><span style="color:#44403c">Page <span class="pageNumber"></span></span></div>`,
    margin: { top: '16mm', bottom: '15mm', left: '13mm', right: '13mm' }
  });
  await b.close();
  console.log('ok');
})();
