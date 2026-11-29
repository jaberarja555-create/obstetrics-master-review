// Print book: the app's front pages (cover, about the authors, about this edition, reviewers, references) as print-quality pictures
// (816 × 1152 px pages × 3 = 2448 × 3456, about 300 dpi on A4: the app page has the A4 shape). Needs the review copy:
//   OBS_KEY=<any 32-byte base64 key, for checking only> python3 build.py && node tools/print/front_shots.js
const path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const PAGES = ['a00_cover', 'a00b_authors', 'a00b1_about', 'a00b2_reviewers', 'a00e_refs'];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 3 });
  await p.goto('file://' + path.join(ROOT, 'build/review/index.html')); await p.waitForTimeout(2500);
  await p.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => 0))));
  for (const f of PAGES) {
    const ok = await p.evaluate(f => {
      const s = document.querySelector('section.page[data-file="' + f + '"]'); if (!s) return false;
      document.querySelectorAll('#shot').forEach(x => x.remove());
      const opw = s.closest('.pw'), pw = opw ? opw.cloneNode(false) : Object.assign(document.createElement('div'), { className: 'pw' });
      const bk = s.parentElement && s.parentElement.classList.contains('bk') ? s.parentElement.cloneNode(false) : Object.assign(document.createElement('div'), { className: 'bk' });
      const c = s.cloneNode(true);
      pw.id = 'shot'; pw.removeAttribute('style'); bk.removeAttribute('style');
      pw.style.cssText = 'position:fixed;left:0;top:0;width:816px;height:1152px;z-index:999999;margin:0;contain:none;content-visibility:visible;background:#fff';
      bk.style.cssText = 'width:816px;height:1152px;transform:none;margin:0';
      bk.appendChild(c); pw.appendChild(bk); document.body.appendChild(pw);
      document.getElementById('app').style.visibility = 'hidden';
      return true;
    }, f);
    if (!ok) { console.log('missing', f); continue; }
    await p.evaluate(() => Promise.all([...document.querySelectorAll('#shot img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
    await p.waitForTimeout(400);
    await (await p.$('#shot')).screenshot({ path: path.join(ROOT, 'build/print/front', f + '.png') });
    console.log('ok', f);
  }
  await b.close();
})();
