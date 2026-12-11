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
  const TAG = process.env.TAG ? '_' + process.env.TAG : '', HM = Math.floor(262.6 * 96 / 25.4);
  const fs0 = require('fs');
  const load = async () => { await p.goto('file://' + path.join(OUT, 'obs_print.html'), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); };
  // every title on one line (Surgery print rule, owner, 9 Dec 2026: «some titles are so long that they split into 2 lines, which is bad»): a
  // title that wraps is set a little smaller, step by step, down to its floor; one that still wraps there is listed
  const FIT = [['.cov h1', .6], ['.cov li span', .72], ['.tt b', .7], ['h2', .74], ['h3', .78], ['h4', .78], ['.box .bh', .8]];
  const fitTitles = () => p.evaluate((FIT) => {
    const nl = el => { const r = document.createRange(), tops = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) { if (!t.textContent.trim()) continue; r.selectNodeContents(t);
        [...r.getClientRects()].forEach(q => { if (q.height > 2 && q.width > 1 && !tops.some(x => Math.abs(x - q.top) < 4)) tops.push(q.top); }); }
      return tops.length; };
    const still = [];
    FIT.forEach(([sel, floor]) => document.querySelectorAll(sel).forEach(el => {
      if (nl(el) <= 1) return;
      const f0 = parseFloat(getComputedStyle(el).fontSize); let k = 1;
      while (nl(el) > 1 && k > floor) { k = Math.max(floor, k - 0.02); el.style.setProperty('font-size', (f0 * k).toFixed(2) + 'px', 'important'); }
      if (nl(el) > 1) { el.style.removeProperty('font-size'); still.push(el.textContent.trim().slice(0, 70)); }
    }));
    return still;
  }, FIT);
  let n = 0;
  const lay = async (tight, hlim, tabp, cutx, pcut) => { await load(); const still = await fitTitles(); if (still.length && !tight.length && !lay.said) { lay.said = 1; console.log('titles on two lines:', still.join(' | ')); }
    await p.evaluate(([t, h, tp, cx, dbg, pc, lx]) => { window.__pcut = pc || {}; window.__tight = t; window.__loose = {}; window.__hlim = h || {}; window.__tabp = tp || {}; window.__cutx = cx || {}; window.__dbg = dbg; window.__lxpage = lx; },
      [tight, hlim || {}, tabp || {}, cutx || {}, process.env.DBG || '', pcut || {}, +(process.env.LXPAGE || 0)]);
    await p.addScriptTag({ path: path.join(__dirname, 'paginate.js') }); return p.evaluate(() => window.paginate()); };
  if (process.env.DBG) p.on('console', m => { if (/^(chain|low|sq)/.test(m.text())) console.log(m.text()); });
  const ends = () => p.evaluate(() => Object.fromEntries((window.__topicEnds || []).map(t => [t.tp, t])));
  // the text keeps one size in the whole book (no topic is set in larger type to fill its pages); every topic opens a new page, so each
  // topic is laid out on its own (Surgery print rules, owner, 11 Dec 2026: «these changes also I want them in the Obstetric pdf»).
  // A topic whose last page holds only a few lines is first tried a little tighter (kept when it saves that page). Then every topic is
  // laid out with its pages cut at a few heights (CUTS × page) and keeps the one that leaves the least badly empty page feet: a gap beyond
  // what the filling can take (ABSORB) counts by its square, a last page holding only a few lines, each extra page, table stubs, titles low
  // on a page, section ends carried to the top of the next page and pictures parted from their text count too.
  const ABSORB = 85, CUTS = [1, 0.97, 0.94, 0.91, 0.88, 0.85, 0.82];
  const SEPW = (+process.env.SEPW || 210) ** 2;
  const cost = t => t.gaps.reduce((a, g) => a + Math.max(0, g - ABSORB) ** 2, 0) + (t.fill < 40 ? ((40 - t.fill) * 10) ** 2 : 0) + t.pages * 240 ** 2 + t.stubs * 150 ** 2 + t.low
    + (t.tails || []).reduce((a, h) => a + ((190 - h) * 2) ** 2, 0)
    + (t.seps || []).reduce((a, x) => a + (x.k === 'apart' ? SEPW : SEPW / 2), 0);
  let tight = [], hlim = {}, tabp = {};
  // (owner, 11 Dec 2026: «some pages look crowded while there is enough space in the next page»): when a topic's last page is mostly empty
  // and the page before it is full, the foot of that page goes on to the last page (window.__pcut); kept per topic when the topic keeps its
  // pages, no picture is parted from its text, no table stub or low title is added and no other page gets emptier
  const BALF = 60, BALG = 95, BALT = 160;
  const gapc = gs => gs.reduce((a, g) => a + Math.max(0, g - ABSORB) ** 2, 0);
  const better = (b, a) => b.pages <= a.pages && b.fill > a.fill + 2 && (b.seps || []).length <= (a.seps || []).length && b.stubs <= a.stubs
    && b.low <= a.low + 2000 && gapc(b.gaps.slice(0, -1)) <= gapc(a.gaps.slice(0, -1)) + 1 && b.gaps[b.gaps.length - 1] <= Math.max(285, a.gaps[a.gaps.length - 1]);
  const balance = async (cutx, pcut, cur) => {
    const tries = {};
    for (let round = 0; round < 3; round++) {
      const tryp = Object.assign({}, pcut), tried = {};
      Object.values(cur).forEach(t => { const pn = t.pen, g = t.gaps[t.gaps.length - 1];
        if (!pn || t.pages < 2 || t.fill >= BALF || g == null || g >= BALG) return;
        const k = t.tp + '|' + (t.pages - 2); if (pcut[k]) return;
        const n0 = tries[k] = (tries[k] || 0) + 1; if (n0 > 2) return;
        const room = (100 - t.fill) * HM / 100, X = Math.round(Math.min(BALT - g, (room - g) / 2) / n0);
        if (X < 40) return;
        tryp[k] = Math.round(pn.foot - X); tried[t.tp] = k; });
      if (!Object.keys(tried).length) break;
      await lay(tight, hlim, tabp, cutx, tryp);
      const e2 = await ends(); let kept = 0;
      Object.keys(tried).forEach(tp => { if (e2[tp] && better(e2[tp], cur[tp])) { pcut[tried[tp]] = tryp[tried[tp]]; kept++; }
        else if (process.env.BALDBG && e2[tp]) { const a = cur[tp], b = e2[tp];
          console.log('  not kept', tp, '| pages', a.pages, '>', b.pages, '| fill', a.fill, '>', b.fill, '| gaps', a.gaps.slice(-2).join(','), '>', b.gaps.slice(-2).join(','),
            '| seps', (a.seps || []).length, '>', (b.seps || []).length, '| stubs', a.stubs, '>', b.stubs, '| low', a.low, '>', b.low, '| cut at', tryp[tried[tp]]); } });
      console.log('balanced topic ends, round', round + 1, '· tried', Object.keys(tried).length, '· kept', kept);
      n = await lay(tight, hlim, tabp, cutx, pcut); cur = await ends();
    }
    return cur;
  };
  if (process.env.USEPLAN) {           // USEPLAN=1: lay the book out with the last plan (build/print/plan.json) instead of searching again
    const pl = JSON.parse(fs0.readFileSync(path.join(OUT, 'plan' + TAG + '.json'), 'utf8'));
    tight = pl.tight || []; hlim = pl.hlim || {}; tabp = pl.tabp || {}; const cutx = pl.cutx || {}, pcut = process.env.REBAL ? {} : (pl.pcut || {});
    n = await lay(tight, hlim, tabp, cutx, pcut); console.log('laid out with the last plan · pages', n);
    if (process.env.REBAL) { await balance(cutx, pcut, await ends()); fs0.writeFileSync(path.join(OUT, 'plan' + TAG + '.json'), JSON.stringify({ tight, hlim, tabp, cutx, pcut })); }
  } else {
    n = await lay([]);
    console.log('pages', n);
    const e1 = await ends();
    const cand = Object.values(e1).filter(t => t.pages > 1 && t.fill < 25).map(t => t.tp);
    if (cand.length) {
      n = await lay(cand);
      const e2 = await ends();
      tight = cand.filter(tp => e2[tp] && e2[tp].pages < e1[tp].pages);
      console.log('tighter topics:', tight.join(' · ') || 'none');
    }
    // each cut height is tried twice: tables may be cut into uneven parts (each such stub costs), or never (the table moves on whole)
    const best = {}, all1 = Object.fromEntries(Object.keys(e1).map(tp => [tp, 1]));
    for (const f of CUTS) for (const strict of [0, 1]) {
      const hl = {}; if (f < 1) Object.keys(e1).forEach(tp => { hl[tp] = Math.round(HM * f); });
      n = await lay(tight, hl, strict ? all1 : {});
      const e = await ends();
      Object.values(e).forEach(t => { const c = cost(t); if (!best[t.tp] || c < best[t.tp].c) best[t.tp] = { c, f, strict }; });
    }
    Object.keys(best).forEach(tp => { if (best[tp].f < 1) hlim[tp] = Math.round(HM * best[tp].f); if (best[tp].strict) tabp[tp] = 1; });
    n = await lay(tight, hlim, tabp);
    // then a page break that still leaves a short section end at the top of the next page is moved up, kept when its topic costs less
    const cutx = {};
    let cur = await ends();
    for (let round = 0; round < 3; round++) {
      const tryx = Object.assign({}, cutx); let any = false;
      Object.values(cur).forEach(t => (t.tails || []).forEach((h, k) => { const id = t.tbid[k]; if (id) { tryx[id] = (tryx[id] || 0) + Math.max(40, 220 - h); any = true; } }));
      Object.values(cur).forEach(t => (t.seps || []).forEach(x => { if (x.bid && !tryx[x.bid]) { tryx[x.bid] = x.need; any = true; } }));
      if (!any) break;
      n = await lay(tight, hlim, tabp, tryx);
      const e2 = await ends(); let kept = 0;
      Object.values(e2).forEach(t => { if (cur[t.tp] && cost(t) < cost(cur[t.tp]) - 1) { Object.keys(tryx).filter(id => id.split(':')[0] === t.tp).forEach(id => { cutx[id] = tryx[id]; }); kept++; } });
      console.log('moved page breaks, round', round + 1, '· topics better', kept);
      n = await lay(tight, hlim, tabp, cutx); cur = await ends();
      if (!kept) break;
    }
    const pcut = {};
    cur = await balance(cutx, pcut, cur);
    const nt = Object.values(cur).reduce((a, t) => a + (t.tails || []).length, 0);
    console.log('pictures with their text on the next page:', Object.values(cur).reduce((a, t) => a + (t.seps || []).length, 0));
    console.log('section ends under 190 px at the top of a page:', nt, '· small (under 130 px):', Object.values(cur).reduce((a, t) => a + (t.tails || []).filter(h => h < 130).length, 0));
    fs0.writeFileSync(path.join(OUT, 'plan' + TAG + '.json'), JSON.stringify({ tight, hlim, tabp, cutx, pcut }));
    const cnt = {}; Object.values(best).forEach(x => { cnt[x.f] = (cnt[x.f] || 0) + 1; });
    console.log('topics by cut height:', Object.keys(cnt).sort().reverse().map(f => f + ' ×' + cnt[f]).join(' · '), '· pages', n);
  }
  // no text may run past the foot of a page (it would be hidden)
  { const over = await p.evaluate(() => window.__over || []); if (over.length) { console.error('STOP: text runs past the page foot on body pages', over.join(' ')); process.exit(1); } }
  // titles in the lower part of a page, and mid-topic pages more than 60 px short (a list for checking)
  { const st = await p.evaluate((HM) => { const sh = [...document.querySelectorAll('.pg')], lows = [], gaps = [];
      sh.forEach((s, i) => { const top = s.getBoundingClientRect().top, l = s.lastElementChild, u = l ? l.getBoundingClientRect().bottom - top : 0;
        if (s.dataset.mid && !s.dataset.tend && !s.querySelector('.cov,.abl,.gll') && HM - u > 60) gaps.push('p' + (i + 1) + ':' + Math.round(HM - u));
        [...s.children].forEach((c, k) => { if (!k || !c.matches('h2,h3,h4')) return; const y = c.getBoundingClientRect().top - top;
          if (y > 0.6 * HM) lows.push('p' + (i + 1) + ' ' + Math.round(100 * y / HM) + '% (' + Math.round(u - c.getBoundingClientRect().bottom + top) + ' px under) ' + c.textContent.trim().slice(0, 40)); }); });
      return { lows, gaps }; }, HM);
    console.log('titles below 60 % of a page:', st.lows.length, st.lows.join(' · '));
    console.log('mid-topic pages more than 60 px short:', st.gaps.length, st.gaps.join(' ')); }
  if (process.env.LAYONLY) { console.log('laid out only (LAYONLY)'); await b.close(); return; }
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
  require('child_process').execFileSync('python3', ['-c', "import sys; sys.path.insert(0, '" + __dirname + "'); import build; build.flat('ishrah/img/mr/smra-mark.webp')"]);
  const shots = ['a00_cover', 'a00b_authors', 'a00b1_about', 'a00b2_reviewers', 'a00e_refs'].filter(f => fs.existsSync(path.join(FR, f + '.png')));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const css = fs.readFileSync(path.join(OUT, 'obs_print.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1].replace(/@page\{[^}]*\}/, '@page{size:A4;margin:0}');
  // Contents = ONE page laid out as in the app (owner, 2 Dec 2026: «organise the contents in the beginning as in the app, in one perfect
  // page»; then «the colours are bad for printing»): per chapter a heading bar, its topics as tiles three to a row (number, title, page),
  // Abbreviations first and Glossary last; in the print book's own colours (the light blue and black of the topic titles: a blue number
  // tab and a light blue bar, white tiles with a thin border; no photographs, no colour gradients). The list is scaled to fill the page
  // down to its footer (transform, measured as drawn).
  const chs = toc.filter(c => !c.bm), lists = toc.filter(c => c.bm);
  const glo = lists.find(c => c.name === 'Glossary');
  chs.forEach((c, i) => { c.end = i + 1 < chs.length ? chs[i + 1].page - 1 : (glo ? glo.page - 1 : c.page); });
  const ntop = chs.reduce((a, c) => a + c.topics.length, 0);
  const listCard = c => `<div class="tc-c tc-x"><div class="tc-t"><b>${esc(c.name)}</b><span class="ld"></span><em>${c.page}</em></div></div>`;
  const chapCard = c => `<div class="tc-c"><div class="tc-b"><span class="ey">Chapter ${c.n}</span><div class="bt"><b>${esc(c.name)}</b><span class="mt">${c.topics.length} topics · pages ${c.page}–${c.end}</span></div></div>` +
      `<div class="tc-g">${c.topics.map(t => `<div class="tc-t"><i>${esc(t.no)}</i><b>${esc(t.title)}</b><em>${t.page}</em></div>`).join('')}</div></div>`;
  const front = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    .fp{width:210mm;height:297mm;break-after:page;overflow:hidden}.fp img{width:100%;height:100%;object-fit:cover;display:block}
    .ctc{position:relative;width:210mm;height:297mm;padding:9mm 12.5mm 0;break-after:page;overflow:hidden;background:#fff}
    .ctc-h{position:relative;height:21mm;border-radius:2.6mm;background:#eef1f7;border-bottom:.8mm solid #c99a3b;display:flex;align-items:center;padding:0 6mm}
    .ctc-h b{display:block;font:700 25pt/1 'Src',serif;color:#1c2b4a}
    .ctc-h span{display:block;margin-top:1.6mm;font:700 7.4pt Inter,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#4b5563}
    .ctc-h img{position:absolute;right:5mm;top:50%;height:16mm;transform:translateY(-50%)}
    .ctc-l{margin-top:5mm;display:flex;flex-direction:column;gap:9px;transform-origin:0 0}
    .tc-b{display:flex;align-items:stretch;color:#1c1917}
    .tc-b .ey{position:relative;z-index:1;display:flex;align-items:center;background:var(--tb);color:#fff;border-radius:6px 0 0 6px;
      padding:5px 18px 5px 10px;font:800 7.6pt Inter,sans-serif;letter-spacing:1.5px;text-transform:uppercase;
      clip-path:polygon(0 0,calc(100% - 11px) 0,100% 50%,calc(100% - 11px) 100%,0 100%)}
    .tc-b .bt{flex:1;display:flex;align-items:center;gap:10px;margin-left:-11px;padding:5px 14px 5px 20px;background:var(--tbl);border-radius:0 18px 18px 0}
    .tc-b b{flex:1;font:800 11.5pt Inter,sans-serif;color:#1c1917}
    .tc-b .mt{font:600 7.4pt Inter,sans-serif;color:#3f4b5b}
    .tc-g{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:5px 0 0 4px}
    .tc-t{display:flex;align-items:center;gap:6px;padding:3px 8px 3px 4px;border-radius:5px;background:#fff;border:.6pt solid #cfdceb;min-height:21px}
    .tc-t i{flex:none;font:800 7.4pt Inter,sans-serif;font-style:normal;color:#1c1917;background:var(--tbl);border-radius:3px;padding:2px 4px;min-width:25px;text-align:center}
    .tc-t b{flex:1;font:600 8pt/1.2 Inter,sans-serif;color:#1c1917}
    .tc-t em{font:700 7.8pt Inter,sans-serif;font-style:normal;color:#1c1917}
    .tc-x .tc-t{border:0;border-radius:0 18px 18px 0;background:var(--tbl);border-left:4px solid var(--tb);padding:5px 14px 5px 10px}
    .tc-x .tc-t b{flex:none;font:800 10pt Inter,sans-serif}.tc-x .ld{flex:1;border-bottom:1pt dotted #8ea4bd;margin:0 4px 3px}.tc-x em{font-size:9pt}
    .ctc-f{position:absolute;left:12.5mm;right:12.5mm;bottom:7mm;display:flex;justify-content:space-between;border-top:.5pt solid #d6dce5;padding-top:2mm;
      font:700 6.8pt Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#6b7280}
    </style></head><body>` +
    shots.map(f => `<div class="fp"><img src="front/${f}.png"></div>`).join('') +
    `<section class="ctc"><div class="ctc-h"><div><b>Contents</b><span>Obstetrics Master Review · ${chs.length} chapters · ${ntop} topics</span></div><img src="flat/smra-mark.png" alt=""></div>` +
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
