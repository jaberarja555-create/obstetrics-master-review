// The app's book = the print book (owner, 5 Dec 2026: «change the Obstetrics app as the print book, except each chapter keeps its own
// colour theme; no Rapid Review; the content and pages as in the print book»).
// Usage: APP=1 python3 tools/print/build.py 1 2 3 4 5 6 7 && node tools/print/app_pages.js && python3 tools/print/to_app.py
// Lays the print book out exactly as render.js does (same passes, same page maker), then, instead of a PDF, saves every A4 page as it
// stands (running head, page number = the APP page number, chapter covers with their topic pages) and a one-page Contents with the app's
// page numbers, in build/print/app.json. to_app.py turns that into the app's pages (content/book/).
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'build/print');
const FRONT = +(process.env.FRONT || 6);           // app pages before chapter 1: cover, authors, about, reviewers, references, contents
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 1000 } });
  await p.goto('file://' + path.join(OUT, 'obs_print.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  // ---- the same passes as render.js (tight / loose topics) ----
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
    console.log('pass', pass, 'pages', n);
    let changed = false;
    ends.forEach(e => {
      const t = e.tp, l = lv[t] || 0;
      if (!(t in base)) base[t] = e.pages;
      if (done.has(t)) return;
      if (l < 0) { if (e.pages < base[t]) { base[t] = e.pages; done.add(t); } else { lv[t] = 1; changed = true; } return; }
      if (l > 0 && e.pages > base[t]) { lv[t] = l - 1; done.add(t); changed = true; return; }
      if (l === 0 && e.pages > 1 && e.fill < 35 && !tried.has(t)) { tried.add(t); lv[t] = -1; changed = true; return; }
      if (e.fill < 85 && l < 5) { lv[t] = l + 1; changed = true; return; }
      done.add(t);
    });
    if (!changed) break;
    if (pass === 8) {
      Object.keys(lv).forEach(t => { if (!done.has(t) && lv[t] > 0) lv[t] -= 1; if (!done.has(t) && lv[t] < 0) lv[t] = 0; });
      await p.reload({ waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
      const t2 = Object.keys(lv).filter(t => lv[t] < 0), l2 = {}; Object.keys(lv).forEach(t => { if (lv[t] > 0) l2[t] = lv[t]; });
      await p.evaluate(([t, l]) => { window.__tight = t; window.__loose = l; }, [t2, l2]);
      await p.addScriptTag({ path: path.join(__dirname, 'paginate.js') });
      n = await p.evaluate(() => window.paginate());
    }
  }
  // ---- the pages as the app shows them ----
  // no Abbreviations or Glossary pages in the app (owner, 5 Dec 2026: «keep them as they were in the app: hover or tap a word and it gives
  // the meaning; the explanation can be better in the app»): the meanings come from content/terms.json on every page; APP_LISTS=1 keeps them
  const res = await p.evaluate(([FRONT, LISTS]) => {
    if (!LISTS) document.querySelectorAll('.pg').forEach(pg => { if (/^(Abbreviations|Glossary)$/.test(pg.dataset.head || '')) pg.remove(); });
    const sh = [...document.querySelectorAll('.pg')], map = {};
    sh.forEach((s, i) => s.querySelectorAll('.tt:not(.bm)').forEach(t => { const no = t.querySelector('span').textContent; if (!map[no]) map[no] = FRONT + i + 1; }));
    document.querySelectorAll('em[data-pg]').forEach(e => { const n = map[e.dataset.pg]; e.textContent = n || ''; const li = e.closest('li'); if (n && li) li.dataset.p = n; });   // a tap on a chapter cover's topic opens it, as in the app
    const pages = sh.map((pg, i) => {
      const app = FRONT + i + 1;
      const s = document.createElement('div'); s.className = 'sheet'; pg.before(s); s.appendChild(pg);
      const cov = !!pg.querySelector('.cov');
      if (!cov) {
        s.insertAdjacentHTML('afterbegin', '<div class="rh"><span><b>Obstetrics Master Review</b> · 4th edition</span><span></span></div>');
        s.querySelector('.rh span:last-child').textContent = pg.dataset.head || '';
        s.insertAdjacentHTML('beforeend', '<div class="rf"><span>Student Master Note Series</span><b>' + app + '</b></div>');
      }
      const top = s.getBoundingClientRect().top;
      const kids = [...pg.children];
      return {
        app, cov, head: pg.dataset.head || '', cls: pg.className, style: pg.getAttribute('style') || '',
        tps: [...new Set(kids.map(c => c.dataset.tp).filter(Boolean))],
        tt: [...pg.querySelectorAll('.tt:not(.bm) span')].map(x => x.textContent),
        ttl: [...pg.querySelectorAll('.tt:not(.bm)')].map(x => [x.querySelector('span').textContent, x.querySelector('b') ? x.querySelector('b').textContent : '']),
        h2: (pg.querySelector('h2') ? pg.querySelector('h2').textContent.replace(/^\s*[\d.]+\s*/, '').trim() : ''),
        bottom: kids.length ? Math.round(Math.max(...kids.map(c => c.getBoundingClientRect().bottom - top))) : 0,
        html: s.outerHTML
      };
    });
    return { pages, map };
  }, [FRONT, process.env.APP_LISTS === '1']);
  // ---- Contents: one page, as the print book's, in each chapter's own colours, with the app's page numbers ----
  const toc = [];
  res.pages.forEach(pg => {
    if (pg.cov) {
      const m = pg.html.match(/class="cno">Chapter (\d+)</), h1 = pg.html.match(/<h1>([\s\S]*?)<\/h1>/);
      toc.push({ n: m[1], name: h1 ? h1[1] : '', style: pg.style, page: pg.app, topics: [] });
    }
    pg.ttl.forEach(([no, title]) => {
      const c = toc[toc.length - 1];
      if (c && !c.topics.some(t => t.no === no)) c.topics.push({ no, title: title.replace(/&/g, '&amp;').replace(/</g, '&lt;'), page: pg.app });
    });
  });
  const at = h => (res.pages.find(x => x.head === h) || {}).app;
  const ab = at('Abbreviations'), gl = at('Glossary');
  toc.forEach((c, i) => { c.end = i + 1 < toc.length ? toc[i + 1].page - 1 : (gl ? gl - 1 : res.pages[res.pages.length - 1].app); });
  const ntop = toc.reduce((a, c) => a + c.topics.length, 0);
  const NAVY = '--tb:#1f3a68;--tbl:#e6ecf6';
  const listCard = (name, page) => `<div class="tc-c tc-x" style="${NAVY}"><div class="tc-t" data-p="${page}"><b>${name}</b><span class="ld"></span><em>${page}</em></div></div>`;
  const chapCard = c => `<div class="tc-c" style="${c.style}"><div class="tc-b" data-p="${c.page}"><span class="ey">Chapter ${c.n}</span><div class="bt"><b>${c.name}</b><span class="mt">${c.topics.length} topics · pages ${c.page}–${c.end}</span></div></div>` +
    `<div class="tc-g">${c.topics.map(t => `<div class="tc-t" data-p="${t.page}"><i>${t.no}</i><b>${t.title}</b><em>${t.page}</em></div>`).join('')}</div></div>`;
  const ctc = `<div class="sheet"><section class="ctc"><div class="ctc-h"><div><b>Contents</b><span>Obstetrics Master Review · ${toc.length} chapters · ${ntop} topics</span></div><img src="img/smra-mark.webp" alt=""></div>` +
    `<div class="ctc-l">${ab ? listCard('Abbreviations', ab) : ''}${toc.map(chapCard).join('')}${gl ? listCard('Glossary', gl) : ''}</div>` +
    `<div class="ctc-f"><span>Obstetrics Master Review · 4th edition · 2026</span><span>Student Master Note Series</span></div></section></div>`;
  const CTC_CSS = fs.readFileSync(path.join(__dirname, 'render.js'), 'utf8').match(/\.ctc\{position:relative[\s\S]*?(?=\n\s*<\/style>)/)[0];   // the Contents part only (.fp there = a front picture page, not the chapters' picture box)
  const css = await p.evaluate(() => document.querySelector('style').textContent);
  const contents = await p.evaluate(([html, extra]) => {
    const st = document.createElement('style'); st.textContent = extra; document.head.appendChild(st);
    const w = document.createElement('div'); w.innerHTML = html; document.body.appendChild(w);
    const l = w.querySelector('.ctc-l'), ft = w.querySelector('.ctc-f');
    const W = l.getBoundingClientRect().width, lim = ft.getBoundingClientRect().top - 3 * 96 / 25.4;
    const set = k => { l.style.transform = 'scale(' + k + ')'; l.style.width = (W / k) + 'px'; };
    let lo = 0.6, hi = 1.6;
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; set(m); if (l.getBoundingClientRect().bottom <= lim) lo = m; else hi = m; }
    set(lo);
    return w.firstElementChild.outerHTML;
  }, [ctc.replace('src="img/', 'src="../../assets/img/'), CTC_CSS]);
  fs.writeFileSync(path.join(OUT, 'app.json'), JSON.stringify({ front: FRONT, css: css + '\n' + CTC_CSS, contents: contents.replace('src="../../assets/img/', 'src="img/'), pages: res.pages }));
  console.log('app pages', res.pages.length, '· first chapter page', FRONT + 1, '· saved build/print/app.json');
  await b.close();
})();
