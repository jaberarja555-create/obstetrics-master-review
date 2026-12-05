// Print book: the app's front pages (cover, about the authors, about this edition, reviewers, references) as print-quality pictures
// (816 × 1152 px pages × 3 = 2448 × 3456, about 300 dpi on A4: the app page has the A4 shape). Needs the review copy:
//   OBS_KEY=<any 32-byte base64 key, for checking only> python3 build.py && node tools/print/front_shots.js
const path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const PAGES = ['a00_cover', 'a00b_authors', 'a00b1_about', 'a00b2_reviewers', 'a00e_refs'];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 3 });
  // navy = the original cover and the print book's colour (the app opens in lavender by default)
  await p.addInitScript(() => { try { localStorage.setItem('orr-pal', 'navy'); localStorage.setItem('orr-mode', 'day'); } catch (e) {} });
  await p.goto('file://' + path.join(ROOT, 'build/review/index.html')); await p.waitForTimeout(2500);
  await p.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => 0))));
  // the new SMRA emblem in place of the old round OB seal (owner, 29 Nov 2026: «I see the old logo on pages such as the authors»)
  const MARK = 'file://' + path.join(ROOT, 'ishrah/img/mr/smra-mark.webp');
  await p.evaluate(m => {
    const st = document.createElement('style');
    st.textContent = '.toc-h::after,.au-ban::after{background-image:url("' + m + '")!important;filter:drop-shadow(0 2px 6px rgba(0,0,0,.35))!important}';
    document.head.appendChild(st);
    window.__mark = m;
  }, MARK);
  for (const f of PAGES) {
    const ok = await p.evaluate(f => {
      const s = document.querySelector('section.page[data-file="' + f + '"]'); if (!s) return false;
      document.querySelectorAll('#shot').forEach(x => x.remove());
      const opw = s.closest('.pw'), pw = opw ? opw.cloneNode(false) : Object.assign(document.createElement('div'), { className: 'pw' });
      const bk = s.parentElement && s.parentElement.classList.contains('bk') ? s.parentElement.cloneNode(false) : Object.assign(document.createElement('div'), { className: 'bk' });
      const c = s.cloneNode(true);
      c.querySelectorAll('img').forEach(i => { if (/logo\d*\.webp/.test(i.getAttribute('src') || '')) i.src = window.__mark; });
      pw.id = 'shot'; pw.removeAttribute('style'); bk.removeAttribute('style');
      pw.style.cssText = 'position:fixed;left:0;top:0;width:816px;height:1152px;z-index:999999;margin:0;contain:none;content-visibility:visible;background:#fff';
      bk.style.cssText = 'width:816px;height:1152px;transform:none;margin:0';
      bk.appendChild(c); pw.appendChild(bk); document.body.appendChild(pw);
      document.getElementById('app').style.visibility = 'hidden';
      return true;
    }, f);
    if (!ok) { console.log('missing', f); continue; }
    // light print (owner, 29 Nov 2026: «fewer solid bars and heavy areas»): dark panels become a light navy tint with dark text; the book
    // cover itself is left as it is
    if (f !== 'a00_cover') await p.evaluate(() => {
      const lum = c => { const m = (c || '').match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,\/]+([\d.]+))?/); if (!m) return null;
        if (m[4] !== undefined && +m[4] < 0.5) return null; return (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) / 255; };
      const shot = document.getElementById('shot');
      const dark = [];
      shot.querySelectorAll('*').forEach(el => {
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if (r.width * r.height < 1500) return;
        let L = lum(cs.backgroundColor);
        if (/gradient/.test(cs.backgroundImage)) { const g = cs.backgroundImage.match(/rgba?\([^)]*\)/g) || []; const ls = g.map(lum).filter(x => x !== null); if (ls.length) L = ls.reduce((a, b) => a + b) / ls.length; }
        if (L !== null && L < 0.4) dark.push(el);
      });
      dark.forEach(el => { el.style.setProperty('background', '#eef1f7', 'important'); el.style.setProperty('box-shadow', 'none', 'important'); });
      // pseudo-elements (the emblem in the banner) keep their picture; light text inside the lightened panels becomes dark navy
      dark.forEach(el => [el, ...el.querySelectorAll('*')].forEach(x => { const L = lum(getComputedStyle(x).color); if (L !== null && L > 0.72) x.style.setProperty('color', '#1c2b4a', 'important'); }));
    });
    await p.evaluate(() => Promise.all([...document.querySelectorAll('#shot img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
    await p.waitForTimeout(400);
    await (await p.$('#shot')).screenshot({ path: path.join(ROOT, 'build/print/front', f + '.png') });
    console.log('ok', f);
  }
  await b.close();
})();
