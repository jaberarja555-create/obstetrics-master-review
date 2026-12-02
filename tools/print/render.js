// Print book → PDF (A4): the running head of each page names its own chapter; page numbers. Usage: node tools/print/render.js
// Reads build/print/obs_print.html (tools/print/build.py), lays the pages out with tools/print/paginate.js (our own page maker:
// see that file), writes the topic pages into the chapter covers, then prints build/print/obs_print.pdf.
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'build/print');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 1000 } });
  await p.goto('file://' + path.join(OUT, 'obs_print.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  // a topic whose last page holds only a few lines is set a little tighter so it ends on its own page (owner, 29 Nov 2026)
  // Each topic starts on a new page, so topics are laid out independently. A topic whose last page holds only a few lines is set a little
  // tighter (.tg) when that saves the page; a topic whose last page is part-empty is set looser (--lx 1–5: text up to 11 % larger, a little more line
  // spacing) as long as it keeps its number of pages, so its text spreads down its pages (owner, 1 Dec 2026: «why is the text
  // forced up there, small and congested, while there is empty space on the same page»).
  let n = 0;
  const lv = {}, base = {}, done = new Set(), tried = new Set();
  for (let pass = 0; pass < 9; pass++) {
    if (pass) { await p.reload({ waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); }
    const tight = Object.keys(lv).filter(t => lv[t] < 0), loose = {};
    Object.keys(lv).forEach(t => { if (lv[t] > 0) loose[t] = lv[t]; });
    await p.evaluate(([t, l]) => { window.__tight = t; window.__loose = l; }, [tight, loose]);
    await p.addScriptTag({ path: path.join(__dirname, 'paginate.js') });
    n = await p.evaluate(() => window.paginate());
    const ends = await p.evaluate(() => window.__topicEnds || []);
    console.log('pass', pass, 'pages', n, '·', ends.map(e => e.tp + ' ' + e.pages + 'p ' + e.fill + '%' + (lv[e.tp] ? ' L' + lv[e.tp] : '')).join(' · '));
    let changed = false;
    ends.forEach(e => {
      const t = e.tp, l = lv[t] || 0;
      if (!(t in base)) base[t] = e.pages;
      if (done.has(t)) return;
      if (l < 0) {                                   // tight tried: keep it only when it saved a page
        if (e.pages < base[t]) { base[t] = e.pages; done.add(t); } else { lv[t] = 1; changed = true; }
        return;
      }
      if (l > 0 && e.pages > base[t]) { lv[t] = l - 1; done.add(t); changed = true; return; }   // one step too loose: back
      if (l === 0 && e.pages > 1 && e.fill < 35 && !tried.has(t)) { tried.add(t); lv[t] = -1; changed = true; return; }
      if (e.fill < 85 && l < 5) { lv[t] = l + 1; changed = true; return; }
      done.add(t);
    });
    if (!changed) break;
    if (pass === 8) {                                // last pass: undo any step not yet checked
      Object.keys(lv).forEach(t => { if (!done.has(t) && lv[t] > 0) lv[t] -= 1; if (!done.has(t) && lv[t] < 0) lv[t] = 0; });
      await p.reload({ waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
      const t2 = Object.keys(lv).filter(t => lv[t] < 0), l2 = {}; Object.keys(lv).forEach(t => { if (lv[t] > 0) l2[t] = lv[t]; });
      await p.evaluate(([t, l]) => { window.__tight = t; window.__loose = l; }, [t2, l2]);
      await p.addScriptTag({ path: path.join(__dirname, 'paginate.js') });
      n = await p.evaluate(() => window.paginate());
    }
  }
  const report = await p.evaluate(() => {
    const MM = 96 / 25.4, sh = [...document.querySelectorAll('.pg')], map = {};
    sh.forEach((s, i) => s.querySelectorAll('.tt:not(.bm)').forEach(t => { const no = t.querySelector('span').textContent; if (!map[no]) map[no] = i + 1; }));
    document.querySelectorAll('em[data-pg]').forEach(e => { e.textContent = map[e.dataset.pg] || ''; });
    return sh.map((s, i) => { const l = s.lastElementChild; const u = l ? l.getBoundingClientRect().bottom - s.getBoundingClientRect().top : 0; return [i + 1, Math.round((s.clientHeight - u) / MM)]; })
      .filter(x => x[1] > 15).map(x => 'p' + x[0] + ':' + x[1] + 'mm').join(' ');
  });
  // each text area goes on a sheet with its own running head (the chapter of that page) and its page number; covers have neither
  await p.evaluate(() => {
    let n = 0;
    document.querySelectorAll('.pg').forEach(pg => {
      n++;
      const sh = document.createElement('div'); sh.className = 'sheet'; pg.before(sh); sh.appendChild(pg);
      if (pg.querySelector('.cov')) return;
      sh.insertAdjacentHTML('afterbegin', '<div class="rh"><span><b>Obstetrics Master Review</b> · 4th edition</span><span></span></div>');
      sh.querySelector('.rh span:last-child').textContent = pg.dataset.head || '';
      sh.insertAdjacentHTML('beforeend', '<div class="rf"><span>Student Master Note Series</span><b>' + n + '</b></div>');
    });
  });
  // anything wider than the sheet made Chrome shrink EVERY page to fit (about 83 %: the footer sat at 81 % of the page, owner 1 Dec 2026:
  // «text doesn't fit the page»): list it, clip it, and print at the CSS page size with no shrinking
  const wide = await p.evaluate(() => { const W = document.querySelector('.sheet').getBoundingClientRect().width, out = [];
    document.querySelectorAll('.sheet *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 2 && out.length < 8) out.push('page ' + ([...document.querySelectorAll('.sheet')].indexOf(e.closest('.sheet')) + 1) + ' ' + (e.getAttribute('src') || e.className || e.tagName) + ' ' + Math.round(r.right)); });
    document.documentElement.style.cssText += ';width:210mm;overflow:hidden'; document.body.style.cssText += ';width:210mm;overflow:hidden;margin:0'; return out; });
  if (wide.length) { console.error('STOP: wider than the page, Chrome would shrink every page:', wide.join(' · ')); process.exit(1); }
  await p.pdf({ path: path.join(OUT, 'body.pdf'), preferCSSPageSize: true, scale: 1, format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  console.log('pages', n, '· page feet more than 15 mm short:', report || 'none');

  // front matter (owner, 29 Nov 2026: «where are the book cover, about the authors, the contents…»): the app's own front pages as
  // print-quality pictures (tools/print/front_shots.js) and a Contents page with the page numbers of this print, no running head
  const toc = await p.evaluate(() => {
    const out = [];
    [...document.querySelectorAll('.pg')].forEach((s, i) => {
      const cov = s.querySelector('.cov');
      if (cov) out.push({ n: cov.querySelector('.cno').textContent.replace(/\D/g, ''), name: cov.querySelector('h1').textContent, style: s.getAttribute('style') || '', page: i + 1, topics: [] });
      s.querySelectorAll('.tt:not(.bm)').forEach(t => { const c = out[out.length - 1]; if (c) c.topics.push({ no: t.querySelector('span').textContent, title: t.querySelector('b').textContent, page: i + 1 }); });
    });
    // the book's lists (owner, 2 Dec 2026): Abbreviations before chapter 1, the Glossary after the last chapter
    const at = h => [...document.querySelectorAll('.pg')].findIndex(s => s.dataset.head === h);
    const st = '--ch:#1f3a68;--ch-dark:#10203d;--ch-tint:#e6ecf6';
    if (at('Abbreviations') >= 0) out.unshift({ n: '', name: 'Abbreviations', style: st, page: at('Abbreviations') + 1, topics: [], bm: 1 });
    if (at('Glossary') >= 0) out.push({ n: '', name: 'Glossary', style: st, page: at('Glossary') + 1, topics: [], bm: 1 });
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
    .toc .th img{height:15mm}.toc h1{font:800 26pt Inter,'Cairo',sans-serif;color:#1c1917;margin:8mm 0 6mm}
    .toc .ch{margin:0 0 5mm;break-inside:avoid}
    .toc .chh{display:flex;align-items:baseline;gap:3mm;padding:2mm 3mm;background:var(--ch-tint);border-left:1.6mm solid var(--ch);border-radius:0 1.4mm 1.4mm 0;font:800 11pt Inter,'Cairo',sans-serif;color:var(--ch-dark)}
    .toc .chh i{font-style:normal;color:var(--ch);font-size:9pt;letter-spacing:.12em;text-transform:uppercase}.toc .chh b{flex:1}.toc .chh em{font-style:normal}
    .toc .tp{display:flex;align-items:baseline;gap:2mm;padding:1.6mm 3mm 1.6mm 6mm;font:500 10pt Inter,'Cairo',sans-serif;color:#1c1917}
    .toc .tp i{font-style:normal;font-weight:800;color:var(--ch);min-width:9mm}.toc .tp .ld{flex:1;border-bottom:1pt dotted #a8a29e;margin-bottom:1mm}.toc .tp em{font-style:normal;font-weight:700}
    </style></head><body>` +
    shots.map(f => `<div class="fp"><img src="front/${f}.png"></div>`).join('') +
    `<section class="toc"><div class="th"><img src="../../ishrah/img/mr/logo-smra.webp"><b style="font:700 9pt Inter,'Cairo',sans-serif;color:#57534e;letter-spacing:.1em;text-transform:uppercase">Obstetrics Master Review · 4th edition</b></div><h1>Contents</h1>` +
    toc.map(c => `<div class="ch" style="${c.style}"><div class="chh"><i>${c.bm ? '' : 'Chapter ' + c.n}</i><b>${esc(c.name)}</b><em>${c.page}</em></div>` +
      c.topics.map(t => `<div class="tp"><i>${esc(t.no)}</i><span>${esc(t.title)}</span><span class="ld"></span><em>${t.page}</em></div>`).join('') + '</div>').join('') +
    `</section></body></html>`;
  fs.writeFileSync(path.join(OUT, 'front.html'), front);
  const f = await b.newPage();
  await f.goto('file://' + path.join(OUT, 'front.html'), { waitUntil: 'load' }); await f.evaluate(() => document.fonts.ready);
  await f.pdf({ path: path.join(OUT, 'front.pdf'), format: 'A4', preferCSSPageSize: true, scale: 1, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  require('child_process').execFileSync('python3', [path.join(__dirname, 'merge.py')], { stdio: 'inherit' });
  await b.close();
})();
