// Print book → PDF (A4): running head, page numbers, and no blank page feet.
// Usage: node tools/print/render.js "<running head>"   (reads build/print/obs_print.html from tools/print/build.py)
//
// Pictures, drawings, short boxes and short tables are never cut between pages, so one that does not fit at the foot of a page goes
// to the next page and leaves a blank foot. Each of them carries data-fl and two hidden marks (start, end). After each try the PDF's
// text positions (pdftotext -bbox) show where every page ends and where every piece starts; a piece that opens a page after a
// blank foot (more than GAP pt) is moved down past the next paragraph, so the paragraph fills the foot. Up to 10 tries.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'build/print');
const title = process.argv[2] || 'Obstetrics Master Review';
const MM = 72 / 25.4, TOP = 18 * MM, BOT = 841.89 - 16 * MM, GAP = 48;

const head = `<div style="width:100%;margin:0 17mm;font:600 7.6pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between;border-bottom:.5pt solid #d6d3d1;padding-bottom:1.4mm"><span><b style="color:#44403c">Obstetrics Master Review</b> · 4th edition</span><span>${title}</span></div>`;
const foot = `<div style="width:100%;margin:0 17mm;font:600 7.6pt Helvetica,Arial,sans-serif;color:#78716c;display:flex;justify-content:space-between"><span>Student Master Note Series</span><span style="color:#44403c"><span class="pageNumber"></span></span></div>`;
const opts = { format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: head, footerTemplate: foot,
  margin: { top: '18mm', bottom: '16mm', left: '17mm', right: '17mm' } };

function readPages(pdf) {
  const txt = path.join(OUT, 'try.html');
  execFileSync('pdftotext', ['-bbox', pdf, txt], { stdio: 'ignore' });
  const s = fs.readFileSync(txt, 'utf8'), pages = [];
  s.split('<page ').slice(1).forEach(pg => {
    const words = [];
    pg.replace(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g, (m, a, b, c, d, w) => { words.push({ y0: +b, y1: +d, w }); });
    pages.push(words);
  });
  return pages;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 665, height: 1000 } });   // the A4 text width, so heights measure as printed
  await p.goto('file://' + path.join(OUT, 'obs_print.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('[data-fl]').forEach(el => {
    const n = el.dataset.fl, s = document.createElement('span'), e = document.createElement('span');
    s.className = 'mk s'; s.textContent = 'qS' + n + 'q'; e.className = 'mk e'; e.textContent = 'qE' + n + 'q';
    if (el.tagName === 'TABLE') { const c = el.querySelectorAll('th,td'); c[0].prepend(s); c[c.length - 1].append(e); }
    else { el.prepend(s); el.append(e); }
  }));
  const tmp = path.join(OUT, 'try.pdf'), tries = {};
  let moved = 0;
  for (let k = 0; k < 10; k++) {
    await p.pdf(Object.assign({ path: tmp }, opts));
    const pages = readPages(tmp);
    const want = [];
    for (let i = 1; i < pages.length; i++) {
      const prev = pages[i - 1].filter(w => w.y0 > TOP - 2 && w.y1 < BOT + 2);
      const last = prev.length ? Math.max(...prev.map(w => w.y1)) : TOP;
      if (BOT - last < GAP) continue;
      const st = pages[i].map(w => /^qS([\d_]+)q$/.exec(w.w) && { id: /^qS([\d_]+)q$/.exec(w.w)[1], y: w.y0 }).filter(Boolean).filter(x => x.y < TOP + 70);
      if (st.length) want.push({ id: st[0].id, gap: Math.round(BOT - last), page: i });
    }
    const did = await p.evaluate(list => {
      const out = [];
      const block = el => { let u = el; while (u.parentElement && u.parentElement.children.length === 1 && !u.parentElement.matches('.tb,article,section.sec')) u = u.parentElement; return u; };
      const textish = el => el && /^(P|UL|OL|TABLE)$/.test(el.tagName);
      list.forEach(w => {
        const el = document.querySelector('[data-fl="' + w.id + '"]'); if (!el) return;
        const u = block(el);
        let n = u.nextElementSibling;
        if (!n && u.parentElement.matches('section.sec')) n = u.parentElement.nextElementSibling;   // end of a section: the next continuation
        while (n && !textish(n) && n.firstElementChild && !n.matches('h2,section.sec:not(.cont),[data-fl],.pair,.xsec') ) n = n.firstElementChild;
        if (n && n.matches('section.sec.cont')) n = n.firstElementChild;
        if (textish(n) && w.n <= 3) { n.after(u); out.push(w.id + ' moved (' + w.gap + 'pt, p' + w.page + ')'); return; }
        // it cannot move down without passing a heading: make it fit instead
        const gapPx = w.gap * 96 / 72 - 14, h = el.getBoundingClientRect().height;
        if (el.matches('.pair')) {                       // two boxes side by side → one under the other, each on its own
          const kids = [...el.children].filter(k => k.matches('.box'));
          kids.forEach((k, i) => { k.dataset.fl = w.id + '_' + i; const s = document.createElement('span'), e = document.createElement('span');
            s.className = 'mk s'; s.textContent = 'qS' + k.dataset.fl + 'q'; e.className = 'mk e'; e.textContent = 'qE' + k.dataset.fl + 'q'; k.prepend(s); k.append(e); });
          el.querySelectorAll(':scope>.mk').forEach(m => m.remove());
          el.classList.remove('pair'); el.classList.add('unpair'); el.removeAttribute('data-fl'); out.push(w.id + ' unpaired'); return;
        }
        if (el.matches(".box") && h > 60) { el.classList.add('brk'); el.removeAttribute('data-fl'); out.push(w.id + ' may break'); return; }
        if (el.matches('table') ) { el.removeAttribute('data-fl'); out.push(w.id + ' table may break'); return; }
        if (el.matches('figure,.fig') && gapPx > h * 0.62) {   // a picture or drawing a little too tall: smaller, to fit the foot
          const k = Math.max(0.62, (gapPx - 4) / h);
          el.querySelectorAll('.lbw').forEach(x => { x.style.width = (parseFloat(x.style.width) * k) + 'mm'; x.style.height = (parseFloat(x.style.height) * k) + 'mm'; });
          const sv = el.querySelector(':scope>svg'); if (sv) sv.style.width = (sv.getBoundingClientRect().width * k) + 'px';
          el.removeAttribute('data-fl'); out.push(w.id + ' smaller x' + k.toFixed(2)); return;
        }
      });
      return out;
    }, want.map(w => Object.assign(w, { n: (tries[w.id] = (tries[w.id] || 0) + 1) })).filter(w => w.n <= 5));
    if (!did.length) break;
    moved += did.length;
    console.log('try', k + 1, 'moved', did.join(', '));
  }
  // the page of every topic, written into the chapter cover's list (the cover's height is fixed, so nothing moves)
  await p.pdf(Object.assign({ path: tmp }, opts));
  const tp = {};
  readPages(tmp).forEach((ws, i) => ws.forEach(w => { const m = /^qT([\d.]+)q$/.exec(w.w); if (m && !tp[m[1]]) tp[m[1]] = i + 1; }));
  await p.evaluate(tp => document.querySelectorAll('em[data-pg]').forEach(e => { e.textContent = tp[e.dataset.pg] || ''; }), tp);
  await p.pdf(Object.assign({ path: path.join(OUT, 'obs_print.pdf') }, opts));
  const pages = readPages(path.join(OUT, 'obs_print.pdf'));
  const gaps = pages.map((ws, i) => { const c = ws.filter(w => w.y0 > TOP - 2 && w.y1 < BOT + 2); return [i + 1, Math.round(BOT - (c.length ? Math.max(...c.map(w => w.y1)) : TOP))]; })
    .filter(g => g[1] > GAP).map(g => 'p' + g[0] + ':' + Math.round(g[1] / MM) + 'mm');
  console.log('pages', pages.length, 'pieces moved', moved, 'blank feet over', Math.round(GAP / MM), 'mm:', gaps.join(' ') || 'none');
  await b.close();
})();
