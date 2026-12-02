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
  // Contents = ONE page in the app's design (owner, 2 Dec 2026: «organise the contents in the beginning as in the app, in one perfect
  // page»): a header like the other front pages, then per chapter the app's band (chapter colour fading into its picture, «Chapter N»,
  // title, «n topics · p a–b») over its topics as tiles three to a row (number badge, title, page). Colours and pictures come from the
  // app's own contents page (content/pages/*_a01_contents.html); the page numbers are this print's. The whole list is scaled
  // to fill the page down to its footer (transform, measured as drawn).
  const appToc = fs.readFileSync(path.join(ROOT, 'content/pages', fs.readdirSync(path.join(ROOT, 'content/pages')).find(x => /_a01_contents\.html$/.test(x))), 'utf8');
  const look = {};
  for (const m of appToc.matchAll(/style="--c:([^;"]+);--cd:([^;"]+)"><div class="tc-b"[^>]*style="--img:url\(img\/([^)]+)\)"><span class="ey">Chapter (\d+)/g)) look[m[4]] = { c: m[1], cd: m[2], img: m[3] };
  const chs = toc.filter(c => !c.bm), lists = toc.filter(c => c.bm);
  const glo = lists.find(c => c.name === 'Glossary');
  chs.forEach((c, i) => { c.end = i + 1 < chs.length ? chs[i + 1].page - 1 : (glo ? glo.page - 1 : c.page); });
  const ntop = chs.reduce((a, c) => a + c.topics.length, 0);
  const listCard = c => `<div class="tc-c tc-x" style="--c:#1f3a68;--cd:#10203d"><div class="tc-t"><i>${c.name === 'Glossary' ? 'G' : 'A'}</i><b>${esc(c.name)}</b><span class="ld"></span><em>${c.page}</em></div></div>`;
  const chapCard = c => { const L = look[c.n] || { c: '#1f3a68', cd: '#10203d', img: '' };
    return `<div class="tc-c" style="--c:${L.c};--cd:${L.cd}"><div class="tc-b" style="--img:url(../../assets/img/${L.img})"><span class="ey">Chapter ${c.n}</span><b>${esc(c.name)}</b><span class="mt">${c.topics.length} topics · p ${c.page}–${c.end}</span></div>` +
      `<div class="tc-g">${c.topics.map(t => `<div class="tc-t"><i>${esc(t.no)}</i><b>${esc(t.title)}</b><em>${t.page}</em></div>`).join('')}</div></div>`; };
  const front = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    .fp{width:210mm;height:297mm;break-after:page;overflow:hidden}.fp img{width:100%;height:100%;object-fit:cover;display:block}
    .ctc{position:relative;width:210mm;height:297mm;padding:9mm 12.5mm 0;break-after:page;overflow:hidden;background:#fff}
    .ctc-h{position:relative;height:21mm;border-radius:2.6mm;background:#eef1f7;border-bottom:.8mm solid #c99a3b;display:flex;align-items:center;padding:0 6mm}
    .ctc-h b{display:block;font:700 25pt/1 'Src',serif;color:#1c2b4a}
    .ctc-h span{display:block;margin-top:1.6mm;font:700 7.4pt Inter,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#8a6a1f}
    .ctc-h img{position:absolute;right:5mm;top:50%;height:16mm;transform:translateY(-50%)}
    .ctc-l{margin-top:4mm;display:flex;flex-direction:column;gap:5px;transform-origin:0 0}
    .tc-c{border-radius:10px;overflow:hidden;background:#fff;border:1px solid #e3e8ef}
    .tc-b{position:relative;height:33px;padding:0 14px;display:flex;align-items:center;gap:10px;color:#fff;background:var(--img) right center/cover,var(--c)}
    .tc-b::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--cd) 0,var(--c) 45%,transparent 92%)}
    .tc-b>*{position:relative}
    .tc-b .ey{font:800 6.85pt Inter,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#f3d488}
    .tc-b b{font:800 11.5pt Inter,sans-serif;letter-spacing:-.1px}
    .tc-b .mt{margin-left:auto;font:700 7.3pt Inter,sans-serif;color:#fff;background:rgba(0,0,0,.3);padding:3px 8px;border-radius:20px}
    .tc-g{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px 5px 5px;background:#fafbfd}
    .tc-t{display:flex;align-items:center;gap:6px;padding:3px 7px 3px 3px;border-radius:6px;background:#fff;border:1px solid #e6ebf1;min-height:21px}
    .tc-t i{flex:none;font:800 7pt Inter,sans-serif;font-style:normal;color:#fff;background:var(--c);border-radius:4px;padding:2px 4px;min-width:24px;text-align:center}
    .tc-t b{flex:1;font:700 7.9pt/1.2 Inter,sans-serif;color:#152a42}
    .tc-t em{font:800 7.5pt Inter,sans-serif;font-style:normal;color:var(--c)}
    .tc-x{border-color:#dfe5ee}.tc-x .tc-t{border:0;border-radius:0;padding:4px 10px 4px 5px;background:#f6f8fb}
    .tc-x .tc-t b{flex:none;font-size:8.6pt}.tc-x .ld{flex:1;border-bottom:1pt dotted #b8c0cc;margin:0 2px 3px}
    .ctc-f{position:absolute;left:12.5mm;right:12.5mm;bottom:7mm;display:flex;justify-content:space-between;border-top:.5pt solid #d6dce5;padding-top:2mm;
      font:700 6.8pt Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#6b7280}
    </style></head><body>` +
    shots.map(f => `<div class="fp"><img src="front/${f}.png"></div>`).join('') +
    `<section class="ctc"><div class="ctc-h"><div><b>Contents</b><span>Obstetrics Master Review · ${chs.length} chapters · ${ntop} topics</span></div><img src="../../ishrah/img/mr/smra-mark.webp" alt=""></div>` +
    `<div class="ctc-l">${lists.filter(c => c !== glo).map(listCard).join('')}${chs.map(chapCard).join('')}${glo ? listCard(glo) : ''}</div>` +
    `<div class="ctc-f"><span>Obstetrics Master Review · 4th edition · 2026</span><span>Student Master Note Series</span></div></section></body></html>`;
  fs.writeFileSync(path.join(OUT, 'front.html'), front);
  const f = await b.newPage();
  await f.goto('file://' + path.join(OUT, 'front.html'), { waitUntil: 'load' }); await f.evaluate(() => document.fonts.ready);
  // the contents fill the page: the largest scale at which the list still ends above the footer
  const z = await f.evaluate(() => {
    const l = document.querySelector('.ctc-l'), ft = document.querySelector('.ctc-f'); if (!l) return 0;
    const W = l.getBoundingClientRect().width, lim = ft.getBoundingClientRect().top - 3 * 96 / 25.4;
    const set = k => { l.style.transform = 'scale(' + k + ')'; l.style.width = (W / k) + 'px'; };
    let lo = 0.6, hi = 1.6;
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; set(m); if (l.getBoundingClientRect().bottom <= lim) lo = m; else hi = m; }
    set(lo); return lo;
  });
  console.log('contents scale', z.toFixed(3));
  await f.pdf({ path: path.join(OUT, 'front.pdf'), format: 'A4', preferCSSPageSize: true, scale: 1, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  require('child_process').execFileSync('python3', [path.join(__dirname, 'merge.py')], { stdio: 'inherit' });
  await b.close();
})();
