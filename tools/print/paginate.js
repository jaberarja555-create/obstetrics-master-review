// Obstetrics print book: our own page maker (owner, 29 Nov 2026: «a main title starts at the end of a page, some information starts on a
// new page as one line»; Chrome's own page breaking ignored «keep this sentence with the table», and every rule moved the blank space
// elsewhere). Runs inside the page (render.js). Every chapter becomes .pg sheets of exactly one A4 text area (176 × 262.6 mm).
// Rules brought over from the Surgery print book (owner, 11 Dec 2026: «these changes also I want them in the Obstetric pdf»):
//  · a paragraph that does not fit is cut between lines (at least 2 lines on each side), a list between items, a table between rows
//    (header repeated; a table up to TABWHOLE is not cut, a cut one keeps 3 rows on each side, a tall row is cut between its lines), a long box
//    between its parts (its title and at least 2 rows / lines stay together);
//  · every topic opens a new page; a title never starts below HEADMAX, and below HEADSOFT only with its section (or UNDERMIN of it) under it;
//    a short sentence that introduces a table, list or picture goes with it;
//  · when the end of a section runs past the foot by less than SQOVER, the page is set a little closer (data-sq) so the section ends there;
//  · a picture and the text that explains it stay on one page (page set closer, picture up to 20 % smaller, picture beside its text);
//  · the room left on a page opens the line spacing first (--px), then a little before titles and around boxes, tables and pictures.
window.paginate = function () {
  // H = where the current topic's pages are cut (HMAX, or less when the topic is shared evenly over its pages: window.__hlim);
  // the room left is still filled to the real foot (HMAX)
  const MM = 96 / 25.4, HMAX = Math.floor(262.6 * MM), SPREAD = 12, LXPAGE = window.__lxpage || 3.5;
  // owner, 10 Dec 2026 («a lot of titles appear down in the page and some topics in a new page … not organized well»): every topic opens
  // a new page; a title (section, part band, small title) never starts in the lowest part of a page (below HEADMAX) and keeps at least
  // three lines, items or rows of what it introduces with it; a table of up to TABWHOLE px is never cut, a longer one keeps at least
  // three rows on each side
  // when keeping to these rules would leave more than GAPBIG empty at the foot, a looser form is used: the title may start down to
  // HEADMAX2 with two lines, items or rows after it, and a table of six rows or more may be cut (three rows on each side)
  const HEADMAX = 0.75 * HMAX, TABWHOLE = 0.55 * HMAX, GAPBIG = 220, HEADMAX2 = 0.75 * HMAX, TABPART = 0.3;
  // owner, 10 Dec 2026 (second look: «the same problem, some titles start at the end of a page and some topics end in the beginning of
  // pages»): below HEADSOFT a title is placed only when its whole section fits under it, or at least UNDERMIN of it (6 lines; 8 lines,
  // UNDERLOW, for a title below 60 % of the page); never below HEADMAX
  const HEADSOFT = 0.45 * HMAX, UNDERMIN = 142, UNDERLOW = window.__underlow || 142;
  // (Obstetrics) a title with less of its section under it is still placed when moving it on would leave more than GAPHUGE empty: it then
  // needs only UNDERHUGE (three lines) under it and must start in the upper 62 % of the page (72 % with four lines under it)
  const GAPHUGE = 300, UNDERHUGE = 80;
  const SQOVER = 120, SQMIN = -2.5;      // a page may be set closer when the end of a section runs over by less than SQOVER px
  // (owner, 13 Dec 2026: «let us do what we did on the Surgery book»): a topic follows on the same page when at least TTROOM is left
  // under its title band (a topic used to open a new page); chapter covers keep their own page
  const TTROOM = window.__ttroom || 62 * MM;
  const EXPLMAX = 400, FIGSWAP = window.__figswap || GAPBIG, FIGTEXT = !window.__nofigtext, FIGMOVE = window.__figmove != null ? window.__figmove : GAPBIG;                   // a picture and the text after it (up to EXPLMAX px) stay on one page
  let H = HMAX;
  const HLIM = window.__hlim || {}, TABP = window.__tabp || {}, STUBS = {}, CUTX = window.__cutx || {};
  // (owner, 11 Dec 2026: «some pages look crowded while there is enough space in the next page»): one page of a topic may be cut lower
  // (PCUT['<topic>|<page of the topic, from 0>'] = px, render.js: the page before a mostly empty last page), so that its foot goes on
  // to the last page; HFOOT = the lowest a page set closer may reach (the real foot, or that lower cut)
  const PCUT = window.__pcut || {};
  let tpName = '', tpK = 0, HFOOT = HMAX;
  let HT = HMAX;    // the current topic's cut height; one block may be placed with a lower one (CUTX, render.js: a page break moved up so that
                    // a section does not end with a few lines at the top of the next page)
  const sheets = [];
  const holder = document.createElement('div'); holder.id = 'sheets'; document.body.appendChild(holder);
  const newPage = (chap) => { const p = document.createElement('div'); p.className = 'pg ' + chap.className; p.setAttribute('style', chap.getAttribute('style') || ''); p.dataset.head = chap.dataset.head || ''; p.dataset.ch = chap.dataset.ch || (chap.className.match(/\bc(\d+)\b/) || [])[1] || ''; holder.appendChild(p); sheets.push(p); return p; };
  const used = (pg) => { const l = pg.lastElementChild; if (!l) return 0; return l.getBoundingClientRect().bottom + parseFloat(getComputedStyle(l).marginBottom || 0) - pg.getBoundingClientRect().top; };
  // the last block's own bottom margin may fall below the foot (it is space, not ink)
  const fits = (pg) => { const top = pg.getBoundingClientRect().top; let m = 0; for (const c of pg.children) m = Math.max(m, c.getBoundingClientRect().bottom - top); return m <= H + 1; };
  const isHead = (b) => b.matches('.tt,.tsub,h2,h3,h4,h5');
  const isText = (b) => !isHead(b) && (b.matches('p,ul,ol,table.t,.box.brk') || (b.matches('.box') && b.getBoundingClientRect().height > 42 * MM));
  const keepNext = (b, nx) => isHead(b) || (!!nx && b.matches('p') && ((nx.matches('table,ul,ol,.ladder') && b.textContent.length < 260) || (nx.matches('figure,.fig') && (b.textContent.length < 170 || /:\s*$/.test(b.textContent)))));

  // ---- splitting: returns the part that goes to the next page, or null (nothing is changed then) -------------------------
  function lines(el) {
    const r = document.createRange(); r.selectNodeContents(el);
    const out = [];
    [...r.getClientRects()].forEach(q => { if (q.height < 2) return; const l = out.find(x => Math.abs(x.top - q.top) < 3); if (l) l.bottom = Math.max(l.bottom, q.bottom); else out.push({ top: q.top, bottom: q.bottom }); });
    return out.sort((a, b) => a.top - b.top);
  }
  function splitText(el, pg) {
    let ls = lines(el); if (ls.length < 4) return null;
    const lim = pg.getBoundingClientRect().top + H;
    let n = ls.filter(l => l.bottom <= lim).length;
    if (n > ls.length - 2) n = ls.length - 2;
    if (n < 2) return null;
    window.scrollBy(0, ls[n].top - 300);              // the line must be on the screen for caretRangeFromPoint
    ls = lines(el);
    const c = document.caretRangeFromPoint(el.getBoundingClientRect().left + 1, ls[n].top + 2);
    if (!c || !el.contains(c.startContainer)) return null;
    const r = document.createRange(); r.setStart(c.startContainer, c.startOffset); r.setEnd(el, el.childNodes.length);
    const b = el.cloneNode(false); b.appendChild(r.extractContents());
    el.classList.add('splitA'); b.classList.add('splitB');
    if (!fits(pg)) { join(el, b); return null; }
    return b;
  }
  // min = the fewest rows / items on each side (a table of tall rows may leave one row on a side: Medicine book)
  function splitRows(rows, pg, make, min = 2) {
    if (rows.length < 2 * min) return null;
    const lim = pg.getBoundingClientRect().top + H;
    let k = rows.length;
    while (k > 0 && rows[k - 1].getBoundingClientRect().bottom > lim) k--;
    if (rows.length - k < min) k = rows.length - min;
    if (k < min) return null;
    return make(rows.slice(k));
  }
  // the text of an element line by line, from its text only (a list or paragraph box would cover several lines at once)
  function textLines(el) {
    const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange();
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      if (!t.textContent.trim()) continue; r.selectNodeContents(t);
      [...r.getClientRects()].forEach(q => { if (q.height < 2 || q.width < 1) return; const l = out.find(x => Math.abs(x.top - q.top) < 3);
        if (l) { l.bottom = Math.max(l.bottom, q.bottom); l.left = Math.min(l.left, q.left); } else out.push({ top: q.top, bottom: q.bottom, left: q.left }); });
    }
    return out.sort((a, b) => a.top - b.top);
  }
  // a tall table row cut by the page foot is cut itself, as in a printed textbook (owner, 9 Dec 2026: a tall «Causes» row moved whole to the
  // next page and left a fifth of the page empty): every cell keeps its lines above the foot (at least 2), the rest goes into the same row of
  // the continued table, where the row's label is shown again. Returns that row, or null (the row is then as it was).
  function splitRow(row, pg) {          // the space under the cut (cell padding, list spacing) is not known before: tried with more and more room
    for (const m of [8, 26, 44, 62]) { const c = cutRow(row, pg, m); if (c) return c; }
    return null;
  }
  function cutRow(row, pg, m) {
    if (row.querySelector('img,svg,figure,.frow,.two') || [...row.cells].some(c => (c.rowSpan || 1) > 1)) return null;
    const cells = [...row.cells], saved = cells.map(c => c.innerHTML), cont = row.cloneNode(false);
    const undo = () => { cells.forEach((c, i) => { c.innerHTML = saved[i]; }); return null; };
    const clean = el => [...el.querySelectorAll('li,p,ul,ol,b,strong,span,em,i')].reverse().forEach(x => { if (!x.textContent.trim() && !x.querySelector('img,svg,br')) x.remove(); });
    for (let i = 0; i < cells.length; i++) {
      const td = cells[i], lim = pg.getBoundingClientRect().top + H - m;
      let ls = textLines(td);                                  // (a cell box is as tall as its row: its text decides)
      if (!ls.length || ls[ls.length - 1].bottom <= lim) {     // the cell's text ends above the foot: its label is shown again, other cells stay empty
        const c = i === 0 ? td.cloneNode(true) : td.cloneNode(false); if (i === 0) c.classList.add('rcont'); cont.appendChild(c); continue;
      }
      const n = ls.filter(l => l.bottom <= lim).length;
      if (n < 2 || ls.length - n < 2) return undo();             // at least two lines of the cell on each side
      window.scrollBy(0, ls[n].top - 300);                   // the line must be on the screen for caretRangeFromPoint
      ls = textLines(td);
      const c = document.caretRangeFromPoint(ls[n].left + 1, ls[n].top + 2);
      if (!c || !td.contains(c.startContainer)) return undo();
      const li = c.startContainer.parentElement && c.startContainer.parentElement.closest('li');
      let mid = false;                                        // cut inside a list item: its rest on the next page has no second bullet
      if (li && td.contains(li)) { const q = document.createRange(); q.setStart(li, 0); q.setEnd(c.startContainer, c.startOffset); mid = !!q.toString().trim(); }
      const r = document.createRange(); r.setStart(c.startContainer, c.startOffset); r.setEnd(td, td.childNodes.length);
      const nc = td.cloneNode(false); nc.appendChild(r.extractContents());
      if (mid) { const f = nc.querySelector('li'); if (f) f.classList.add('lic'); }
      clean(td); clean(nc);
      if (!nc.textContent.trim() || !td.textContent.trim()) return undo();
      cont.appendChild(nc);
    }
    const lim = pg.getBoundingClientRect().top + H;
    if (row.getBoundingClientRect().bottom > lim + 1) return undo();
    cont._of = row; row._saved = saved;
    return cont;
  }
  function split(b, pg) {
    let out = null;
    if (b.matches('p')) return splitText(b, pg);
    if (b.matches('.abl,.gll')) return null;      // laid out by columns()
    if (b.matches('ul,ol')) {
      const items = [...b.children];
      out = splitRows(items, pg, rest => { const c = b.cloneNode(false); rest.forEach(x => c.appendChild(x)); if (b.matches('ol')) { const st = (+b.getAttribute('start') || 1) + items.length - rest.length; c.setAttribute('start', st); c.style.counterReset = 'o ' + (st - 1); } c.classList.add('splitB'); return c; });
    } else if (b.matches('table')) {
      const body = b.tBodies[0]; if (!body) return null;
      // both parts keep the same column widths (a continued table must look like the same table)
      // (a colgroup written by the book gives only hints to the browser: the widths it actually drew are fixed here)
      if (b.style.tableLayout !== 'fixed') {
        const cells = [...(b.tHead ? b.tHead.rows[0] : body.rows[0]).cells];
        if (cells.every(c => (c.colSpan || 1) === 1)) {
          const W = b.getBoundingClientRect().width, cg = document.createElement('colgroup');
          cells.forEach(c => { const col = document.createElement('col'); col.style.width = (100 * c.getBoundingClientRect().width / W).toFixed(2) + '%'; cg.appendChild(col); });
          const old = b.querySelector(':scope>colgroup'); if (old) old.remove();
          b.prepend(cg); b.style.tableLayout = 'fixed';
        }
      }
      const tall = body.rows.length && (body.getBoundingClientRect().height / body.rows.length) > 70;
      const make = rest => { const c = b.cloneNode(false); const cg = b.querySelector(':scope>colgroup'); if (cg) c.appendChild(cg.cloneNode(true)); if (b.tHead) c.appendChild(b.tHead.cloneNode(true)); const tb = document.createElement('tbody'); rest.forEach(x => tb.appendChild(x)); c.appendChild(tb); c.removeAttribute('data-fl'); return c; };
      // a tall row that starts well above the foot is cut between its lines
      const rows = [...body.rows], lim = pg.getBoundingClientRect().top + H, k = rows.findIndex(r => r.getBoundingClientRect().bottom > lim);
      if (k >= 0) {
        const rr = rows[k].getBoundingClientRect();
        if (lim - rr.top > 110 && rr.height > 140) { const cr = splitRow(rows[k], pg); if (cr) out = make([cr, ...rows.slice(k + 1)]); }
      }
      // a short table is not cut, unless moving it on would leave a big gap (then three rows on each side)
      const gapAt = H - (b.getBoundingClientRect().top - pg.getBoundingClientRect().top);
      // (Obstetrics: tables of four or five long rows are common; such a table is cut, two rows on each side, rather than leave a big gap)
      if (!out && !tall && b.getBoundingClientRect().height <= TABWHOLE && pg.children.length > 1 && !((b.dataset.cut || gapAt > GAPBIG) && body.rows.length >= 4)) return null;
      if (!out) out = splitRows([...body.rows], pg, rest => { const c = b.cloneNode(false); const cg = b.querySelector(':scope>colgroup'); if (cg) c.appendChild(cg.cloneNode(true)); if (b.tHead) c.appendChild(b.tHead.cloneNode(true)); const tb = document.createElement('tbody'); rest.forEach(x => tb.appendChild(x)); c.appendChild(tb); c.removeAttribute('data-fl'); return c; }, tall ? 1 : body.rows.length >= 6 ? 3 : 2);
    } else if (b.matches('.box')) {
      const kids = [...b.children], lim = pg.getBoundingClientRect().top + H;
      let k = kids.length;
      while (k > 0 && kids[k - 1].getBoundingClientRect().bottom > lim) k--;
      const c = b.cloneNode(false); c.classList.add('boxcont'); c.classList.remove('brk'); c.removeAttribute('data-fl');
      // the part cut by the page foot may itself be cut between its rows, items or lines
      let inner = null;
      const part = kids[k];
      if (part && part.getBoundingClientRect().top < lim - 10 * MM) {
        if (part.matches('.rs')) inner = splitRows([...part.children], pg, rest => { const d = part.cloneNode(false); rest.forEach(x => d.appendChild(x)); return d; });
        else if (part.matches('p,ul,ol,table')) inner = split(part, pg);
      }
      const content = k + (inner ? 1 : 0) - (kids[0] && kids[0].matches('.bh') ? 1 : 0);
      if (content < 1 || (!inner && k >= kids.length)) { if (inner) join(part, inner); return null; }
      if (inner) c.appendChild(inner);
      kids.slice(k + (inner ? 1 : 0)).forEach(x => c.appendChild(x));
      if (!c.children.length) return null;
      out = c;
    }
    if (out && !fits(pg)) { join(b, out); return null; }
    // a table no taller than a page is cut only when each part holds at least TABPART of it (no stub of one row on either page)
    // (window.__tabp: per topic, 1 = keep to this rule; otherwise such a cut is allowed and counted in __topicEnds as a stub)
    if (out && b.matches('table') && pg.children.length > 1) {
      const h1 = b.getBoundingClientRect().height; pg.appendChild(out); const h2 = out.getBoundingClientRect().height; out.remove();
      if (h1 + h2 <= HMAX - 60 && (h1 < TABPART * (h1 + h2) || h2 < TABPART * (h1 + h2))) {
        if (TABP[b.dataset.tp]) { join(b, out); return null; }
        STUBS[b.dataset.tp] = (STUBS[b.dataset.tp] || 0) + 1;
      }
    }
    return out;
  }
  function join(a, b) {     // undo a split
    if (a.matches('table')) {
      const tb = a.tBodies[0], f = b.tBodies[0].rows[0];
      if (f && f._of) { const o = f._of; [...o.cells].forEach((c, i) => { c.innerHTML = o._saved[i]; }); f.remove(); }   // a cut row is whole again
      [...b.tBodies[0].rows].forEach(r => tb.appendChild(r));
    }
    else if (a.matches('.box')) {
      const first = b.firstElementChild, last = a.lastElementChild;
      if (first && last && first !== last && first.tagName === last.tagName && first.className.replace('splitB', '').trim() === last.className.replace('splitA', '').trim() && first.matches('.rs,ul,ol,p,table')) { join(last, first); }
      while (b.firstChild) a.appendChild(b.firstChild);
    } else { while (b.firstChild) a.appendChild(b.firstChild); a.normalize(); a.classList.remove('splitA'); }
    b.remove();
  }
  // the book's Abbreviations and Glossary (two columns each): columns laid out here, entry by entry (owner, 2 Dec 2026). CSS columns
  // lost entries when Chrome printed them inside a fixed page. A page that is not the list's last fills its columns to the foot one after
  // the other; a letter heading never ends a column; the list's last page uses the lowest column height that still holds its entries,
  // so its columns end about level.
  function columns(b, room) {
    const kids = [...b.children]; kids.forEach(k => k.remove());
    const wrap = document.createElement('div'); wrap.className = 'lcs';
    const cols = [...Array(2)].map(() => { const c = document.createElement('div'); c.className = 'lc'; wrap.appendChild(c); return c; });
    b.appendChild(wrap);
    // the height of a column's entries (the columns are stretched to the tallest one for their dividing lines)
    const h = c => { const l = c.lastElementChild; return l ? l.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(l).marginBottom) || 0) - c.getBoundingClientRect().top : 0; };
    const fill = T => {
      cols.forEach(c => c.replaceChildren());
      let i = 0;
      for (const col of cols) {
        while (i < kids.length) { col.appendChild(kids[i]); if (h(col) > T) { kids[i].remove(); break; } i++; }
        while (col.lastElementChild && col.lastElementChild.matches('.lt')) { col.lastElementChild.remove(); i--; }
      }
      return i;
    };
    const i = fill(room);
    if (i < kids.length) { const rest = b.cloneNode(false); kids.slice(i).forEach(k => rest.appendChild(k)); return rest; }
    let lo = 0, hi = room;
    for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; if (fill(m) >= kids.length) hi = m; else lo = m; }
    fill(hi);
    return null;
  }
  // the least of a block that must come right after a title
  function minStart(b, loose) {
    const t = b.getBoundingClientRect().top, k = loose ? 1 : 2;
    let h = b.getBoundingClientRect().height;
    const nrows = b.matches('table') && b.tBodies[0] ? b.tBodies[0].rows.length : 0;
    if (b.matches('p')) { const ls = lines(b); if (ls.length >= 2 * k + 1) h = ls[k].bottom - t; }
    else if (b.matches('ul,ol') && b.children.length >= 2 * k + 1) h = b.children[k].getBoundingClientRect().bottom - t;
    else if (nrows >= 2 && b.tBodies[0].getBoundingClientRect().height / nrows > 70)       // a table of tall rows: two rows (one when loose)
      h = b.tBodies[0].rows[loose ? 0 : 1].getBoundingClientRect().bottom - t;
    else if (nrows && b.getBoundingClientRect().height <= TABWHOLE && !(loose && nrows >= 4)) h = b.getBoundingClientRect().height;
    else if (nrows >= 6) h = b.tBodies[0].rows[2].getBoundingClientRect().bottom - t;
    else if (nrows >= 4) h = b.tBodies[0].rows[1].getBoundingClientRect().bottom - t;
    else if (b.matches('table') && b.tBodies[0] && b.tBodies[0].rows.length >= 2 && b.tBodies[0].getBoundingClientRect().height / b.tBodies[0].rows.length > 70)
      h = b.tBodies[0].rows[0].getBoundingClientRect().bottom - t;     // a table of tall rows may start with one row
    else if (b.matches('.abl,.gll')) h = Math.min(h, 30 * MM);
    else if (b.matches('.box') && b.children.length >= 3) h = b.children[Math.min(2, b.children.length - 1)].getBoundingClientRect().bottom - t;
    return h;
  }
  function blocksOf(chap) {
    const out = [], tight = window.__tight || [], loose = window.__loose || {};
    let nb = 0;
    const walk = (el, tp) => [...el.children].forEach(c => {
      let t2 = tp;
      if (c.matches('article.topic')) { const s = c.querySelector('.tt span'); t2 = s ? s.textContent.trim() : tp; nb = 0; }
      if (c.matches('article.topic,section.sec,.fwrap,div.xsec,div.xrow,div.two,.unpair,.tb,.endm')) walk(c, t2);
      else { c.dataset.bid = (t2 || '') + ':' + (nb++); if (t2) { c.dataset.tp = t2; if (tight.includes(t2)) c.classList.add('tg'); } out.push(c); }
    });
    // the book's Abbreviations and Glossary are not topics (they are never set tighter or looser)
    walk(chap, '');
    return out;
  }
  function spread(pg, ok) {
    const kids = [...pg.children]; if (kids.length < 3) return;
    const left = H - used(pg); if (left <= 2) return;
    // (owner, 10 Dec 2026: «the space between titles and lines is big»): a title keeps its text close under it; the room goes between
    // the other blocks (before titles, between paragraphs, tables and boxes)
    // and the text of one section stays together: the room goes before a section title (double share), before a sub-title, and
    // around boxes, tables and pictures; none between two paragraphs or a paragraph and its list
    const BLK = '.box,figure,.fig,.fsb,table,.ladder,.pair';
    const open = kids.map((k, i) => {
      if (!i || kids[i - 1].matches('h2,h3,h4,.tt,.tsub')) return 0;
      if (k.matches('.tt')) return 2.5;
      if (k.matches('h2')) return 2;
      if (k.matches('h3,h4')) return 1.5;
      return k.matches(BLK) || kids[i - 1].matches(BLK) ? 1 : 0;
    });
    const nOpen = open.reduce((a, b) => a + b, 0); if (!nOpen) return;
    const each = Math.min(SPREAD * 0.8, left / nOpen);
    // the gap between two blocks is the larger of the upper one's bottom margin and the lower one's top margin (margins collapse)
    const base = kids.map((k, i) => Math.max(parseFloat(getComputedStyle(k).marginTop) || 0, i ? parseFloat(getComputedStyle(kids[i - 1]).marginBottom) || 0 : 0));
    const set = d => kids.slice(1).forEach((k, i) => k.style.setProperty('margin-top', (base[i + 1] + open[i + 1] * d) + 'px', 'important'));
    let d = each; set(d);
    while (d > 0 && (!fits(pg) || (ok && !ok()))) { d -= 0.25; set(d); }
    if (d <= 0) set(0);
  }
  // two blocks side by side that do not fit: their parts go one under the other
  function unpair(t) { return [...t.children].map((k, n) => { k.classList.add('brk'); k.dataset.tp = t.dataset.tp || ''; k.dataset.bid = (t.dataset.bid || '') + '.' + n; return k; }); }
  // a picture drawn at a share of its own size (k = 1: as made); the first sizes are kept on the elements
  const BOXES = '.lbw,.fp.fpi,.fp.fsi';
  function figScale(f, k) {
    f.querySelectorAll(BOXES).forEach(x => { if (!x.dataset.fw0) { x.dataset.fw0 = parseFloat(x.style.width); x.dataset.fh0 = parseFloat(x.style.height); }
      x.style.width = (x.dataset.fw0 * k) + 'mm'; x.style.height = (x.dataset.fh0 * k) + 'mm'; });
    const sv = f.matches('.fig') && f.querySelector(':scope>svg'); if (sv) { if (!sv.dataset.fw0) sv.dataset.fw0 = sv.getBoundingClientRect().width; sv.style.width = (sv.dataset.fw0 * k) + 'px'; }
  }
  // a photograph and the text after it side by side (text on the left, the picture in a column of at most 42 % of the width, 380 px high);
  // kept when the page then holds it (set a little closer if needed), otherwise everything goes back as it was
  function sideBy(f, pg) {
    const im = f.querySelectorAll(BOXES), cap = f.querySelector('figcaption');
    if (!f.matches('figure') || im.length !== 1 || f.matches('.fsplit')) return false;
    const w0 = parseFloat(im[0].style.width), h0 = parseFloat(im[0].style.height), r = w0 / h0;        // (mm)
    let w = 0.42 * 176, h = w / r; if (h > 95) { h = 95; w = h * r; }
    if (w < 48 || w < 0.8 * w0) return false;
    const after = []; for (let x = f.nextElementSibling; x; x = x.nextElementSibling) after.push(x);
    if (!after.length || !after.every(x => x.matches('p,ul,ol'))) return false;
    const wrap = document.createElement('div'), st = document.createElement('div');
    wrap.className = 'fsb'; st.className = 'fst'; wrap.dataset.tp = f.dataset.tp || ''; wrap.dataset.bid = f.dataset.bid || '';
    const cw0 = cap ? cap.style.width : '';
    const fs = f.classList.contains('fside'); f.classList.remove('fside');
    f.replaceWith(wrap); after.forEach(x => st.appendChild(x)); wrap.appendChild(st); wrap.appendChild(f);
    im[0].style.width = w + 'mm'; im[0].style.height = h + 'mm'; if (cap) cap.style.width = w + 'mm';
    const h1 = H; H = HFOOT; const kids = [...pg.children]; let v0 = null; pg.dataset.sq = '0';
    for (const v of [0, -1, -2, SQMIN]) { kids.forEach(x => x.style.setProperty('--px', v)); if (fits(pg)) { v0 = v; break; } }
    H = h1;
    if (v0 !== null) { if (v0 < 0) pg.dataset.sq = v0; else delete pg.dataset.sq; return true; }
    delete pg.dataset.sq; kids.forEach(x => x.style.removeProperty('--px'));
    im[0].style.width = w0 + 'mm'; im[0].style.height = h0 + 'mm'; if (cap) cap.style.width = cw0; if (fs) f.classList.add('fside');
    wrap.replaceWith(f); let at = f; after.forEach(x => { at.after(x); at = x; });
    return false;
  }
  function shrink(b, room) {
    const h = b.getBoundingClientRect().height; if (h <= room) return true;
    const k = room / h; if (k < 0.85) return false;           // a picture keeps its size (at most 15 % smaller), or it opens the next page
    figScale(b, k * Math.min(1, ...[...b.querySelectorAll(BOXES)].map(x => parseFloat(x.style.width) / (+x.dataset.fw0 || parseFloat(x.style.width))), 1));
    return true;
  }

  document.querySelectorAll('section.chap').forEach(chap => {
    H = HT = HFOOT = HMAX; tpName = ''; tpK = 0;
    const cov = chap.querySelector('.cov');
    if (cov) { const cp = newPage(chap); cp.classList.add('cvp'); cp.appendChild(cov); }
    const bl = blocksOf(chap);
    let pg = newPage(chap);
    const setHT = () => { const pc = PCUT[tpName + '|' + tpK]; HT = pc || HLIM[tpName] || HMAX; HFOOT = pc || HMAX; if (pc) pg.dataset.pcut = pc; };
    const turn = () => { pg.dataset.mid = '1'; pg = newPage(chap); tpK++; setHT(); };     // filled and spread when every page is made
    // the block that opens the next page takes along the titles (and introducing sentence) left at the foot of this one
    const turnFor = () => {
      const tail = []; let l = pg.lastElementChild;
      while (l && l.dataset.keep === '1') { tail.unshift(l); l = l.previousElementSibling; }
      if (tail.length && tail.length < pg.children.length) { tail.forEach(x => x.remove()); turn(); tail.forEach(x => pg.appendChild(x)); }
      else turn();
    };
    let i = 0, guard = 0;
    while (i < bl.length && guard++ < 5000) {
      const b = bl[i];
      H = HT;
      if (CUTX[b.dataset.bid] && !b.dataset.cutdone) { H = HT - CUTX[b.dataset.bid]; b.dataset.cutdone = '1'; }
      if (keepNext(b, bl[i + 1])) {
        let j = i; while (j < bl.length && keepNext(bl[j], bl[j + 1])) j++;
        // a topic follows on the same page when there is room for its start (Surgery print: 200–300 pages without losing a fact)
        const chain = bl.slice(i, j), next = bl[j], before = pg.children.length;
        if (b.matches('.tt')) { tpName = b.dataset.tp || ''; tpK = before ? -1 : 0; setHT(); H = HT; }     // a topic is cut at its own limit (shared evenly over its pages)
        chain.forEach(c => pg.appendChild(c));
        let ok = fits(pg);
        if (b.matches('.tt') && before && ok && H - (chain[0].getBoundingClientRect().top - pg.getBoundingClientRect().top) < TTROOM) ok = false;   // room for the start of the topic
        if (ok && before && chain[0].getBoundingClientRect().top - pg.getBoundingClientRect().top > HEADMAX) ok = false;   // no title low on a page
        // below HEADSOFT: only with its whole section, or with its section filling the page to within SECGAP of the foot
        let lowBad = false, lowY = 0, lowUnder = 0;
        if (ok && before && !b.matches('.tt') && isHead(chain[0])) {
          const top = pg.getBoundingClientRect().top, y = chain[0].getBoundingClientRect().top - top;
          if (y > HEADSOFT) {
            const add = []; let k = j, foot = used(pg), whole = false;
            const endSec = chain[0].matches('h2') ? (x => x.matches('h2,.tt')) : (x => isHead(x));
            while (k < bl.length && !endSec(bl[k])) {
              let x = bl[k]; if (isHead(x)) break;                     // a sub-title starts a part of its own (judged when it comes)
              // a short sentence that introduces a table or list goes with it: both, or the first part of the table, must fit
              let intro = false;
              if (keepNext(x, bl[k + 1]) && !isHead(bl[k + 1])) {
                pg.appendChild(x); add.push(x);
                if (x.getBoundingClientRect().top - pg.getBoundingClientRect().top > HEADMAX) break;     // (it would open the next page itself)
                x = bl[k + 1]; k++; intro = true;
                if (!fits(pg)) break;
              }
              pg.appendChild(x); add.push(x);
              if (fits(pg)) { foot = used(pg); k++; if (k >= bl.length || endSec(bl[k])) whole = true; continue; }
              // the block that crosses the foot: cut it as the page maker would, measure, and put it back together
              if (isText(x) && !x.matches('.pair')) {
                const st = STUBS[x.dataset.tp], r = split(x, pg);
                // (after a sentence that introduces it, the part on this page must be as much as the page maker asks for there: three
                // items, rows or lines; otherwise the sentence and its list open the next page and do not count here)
                const enough = !intro || (x.matches('ul,ol') ? x.children.length >= 3 : x.matches('table') ? (x.tBodies[0] ? x.tBodies[0].rows.length : 0) >= 2 : x.matches('p') ? lines(x).length >= 3 : true);
                if (r) { if (enough) foot = used(pg); join(x, r); }
                if (st === undefined) delete STUBS[x.dataset.tp]; else STUBS[x.dataset.tp] = st;
              } else if (x.matches('.pair')) {
                // a pair that does not fit is laid one box under the other: its first box (with the table or list a short sentence
                // introduces) is tried in its place, on copies
                x.remove(); add.pop();
                const kids = [...((x.children[0] || {}).children || [])], cp = [];
                if (kids.length) { cp.push(kids[0].cloneNode(true)); if (kids[1] && keepNext(kids[0], kids[1])) cp.push(kids[1].cloneNode(true)); }
                cp.forEach(c => { c.dataset.tp = x.dataset.tp || ''; pg.appendChild(c); });
                const lc = cp[cp.length - 1];
                if (cp.length && fits(pg)) foot = used(pg);
                else if (cp.length && isText(lc)) {
                  lc.remove(); const introFits = fits(pg); pg.appendChild(lc);
                  if (introFits) {
                    const st = STUBS[x.dataset.tp], r = split(lc, pg); if (r) foot = used(pg);
                    if (st === undefined) delete STUBS[x.dataset.tp]; else STUBS[x.dataset.tp] = st;
                  }
                }
                cp.forEach(c => c.remove());
              }
              break;
            }
            add.forEach(x => x.remove());
            // (measured again from the page's top: cutting a paragraph scrolls the window)
            const under = foot - (chain[chain.length - 1].getBoundingClientRect().bottom - pg.getBoundingClientRect().top);
            if (window.__dbg && b.dataset.tp === window.__dbg) console.log('low', chain.map(c => c.textContent.trim().slice(0, 25)).join(' | '), 'y', Math.round(y), 'foot', Math.round(foot), 'under', Math.round(under), 'whole', whole, 'H', H);
            if (!whole && under < (y > 0.6 * HMAX ? UNDERLOW : UNDERMIN)) { ok = false; lowBad = true; lowY = y; lowUnder = under; }
          }
        }
        if (ok && next && next.matches('.pair')) {       // a box pair after a title: the two boxes go one under the other when the pair does not fit
          pg.appendChild(next); const fitsPair = fits(pg); next.remove();
          if (!fitsPair) { chain.forEach(c => c.remove()); bl.splice(j, 1, ...unpair(next)); continue; }
        }
        const nextFits = loose => {                      // the next block fits whole, or at least its first part (3 lines, rows or items; 2 when loose)
          const u0 = used(pg); pg.appendChild(next);
          const r = fits(pg) || (isText(next) && u0 + parseFloat(getComputedStyle(next).marginTop || 0) + minStart(next, loose) <= H - 2);
          next.remove(); return r;
        };
        if (ok && next) ok = nextFits(false);
        // the looser form, when moving the title on would leave a big gap at the foot of this page (a title below HEADSOFT has already
        // shown that UNDERMIN / UNDERLOW of its section fits under it: owner, 11 Dec 2026, page 158 left two thirds empty)
        if (!ok && !lowBad && before && !b.matches('.tt') && fits(pg)) {
          chain.forEach(c => c.remove()); const gap = H - used(pg); chain.forEach(c => pg.appendChild(c));
          if (gap > GAPBIG && chain[0].getBoundingClientRect().top - pg.getBoundingClientRect().top <= HEADMAX2 && (!next || nextFits(true))) {
            ok = true; if (next && next.matches('table')) next.dataset.cut = '1';
          }
        }
        if (!ok && lowBad && before && fits(pg)) {
          chain.forEach(c => c.remove()); const gap = HFOOT - used(pg); chain.forEach(c => pg.appendChild(c));     // (the real foot of the page)
          if (gap > GAPHUGE && lowY <= 0.72 * HMAX && lowUnder >= (lowY > 0.62 * HMAX ? UNDERHUGE + 20 : UNDERHUGE) && (!next || nextFits(true))) { ok = true; if (next && next.matches('table')) next.dataset.cut = '1'; }
        }
        // a title whose photograph does not fit: the photograph beside its text, under the title, when that fits in the room left
        if (!ok && before && FIGTEXT && next && next.matches('figure') && !b.matches('.tt') && chain[0].getBoundingClientRect().top - pg.getBoundingClientRect().top <= HEADMAX) {
          let e2 = j + 1; while (e2 < bl.length && bl[e2].matches('p,ul,ol') && !keepNext(bl[e2], bl[e2 + 1])) e2++;
          if (e2 > j + 1) {
            const tx = bl.slice(j + 1, e2); pg.appendChild(next); tx.forEach(x => pg.appendChild(x));
            if (sideBy(next, pg)) { chain.forEach(c => { c.dataset.keep = '1'; }); i = e2; continue; }
            next.remove(); tx.forEach(x => x.remove());
          }
        }
        // a title whose picture (or short table) does not fit: the text that follows the picture comes first, under the title, and the
        // picture opens the next page, as in a printed textbook (only when moving the title on would leave a big gap; for a picture
        // FIGSWAP, and the separation counts in the topic's layout choice, render.js)
        if (!ok && before && !b.matches('.tt') && next && !isText(next) && (!next.matches('figure,.fig') || FIGSWAP) || (!ok && before && !b.matches('.tt') && next && next.matches('table') && isHead(chain[chain.length - 1]))) {
          const after = bl[j + 1];
          if (after && after.matches('p,ul,ol,table.t') && !keepNext(after, bl[j + 2]) && !after.dataset.swapped) {
            chain.forEach(c => c.remove()); const gap = H - used(pg); chain.forEach(c => pg.appendChild(c));
            const u0 = used(pg); pg.appendChild(after);
            const room = fits(pg) || (isText(after) && u0 + parseFloat(getComputedStyle(after).marginTop || 0) + minStart(after) <= H - 2);
            after.remove();
            if (gap > (next.matches('figure,.fig') ? FIGSWAP : GAPBIG) && room && chain[0].getBoundingClientRect().top - pg.getBoundingClientRect().top <= HEADMAX) {
              after.dataset.swapped = '1'; if (next.matches('figure,.fig')) { next.dataset.swapf = '1'; next.dataset.swch = chain[0].dataset.bid || ''; }
              bl.splice(j, 2, after, next);
              chain.forEach(c => c.remove()); continue;
            }
          }
        }
        if (window.__dbg && b.dataset.tp === window.__dbg) console.log('chain', chain.map(c => c.textContent.trim().slice(0, 30)).join(' | '), 'ok', ok, 'used', Math.round(used(pg)), 'next', next && next.tagName, next && Math.round(next.getBoundingClientRect().height));
        if (!ok && before) { chain.forEach(c => c.remove()); if (b.matches('.tt')) pg.dataset.tend = '1'; turn(); chain.forEach(c => pg.appendChild(c)); }
        else if (b.matches('.tt') && tpK < 0) { tpK = 0; setHT(); }
        chain.forEach(c => { c.dataset.keep = '1'; });
        i = j; continue;
      }
      if (b.matches('.abl,.gll')) {
        pg.appendChild(b);
        const room = H - (b.getBoundingClientRect().top - pg.getBoundingClientRect().top) - 2;
        if (room < 25 * MM && pg.children.length > 1) { b.remove(); turnFor(); continue; }
        const rest = columns(b, room);
        if (rest) { turn(); bl[i] = rest; continue; }
        i++; continue;
      }
      pg.appendChild(b);
      if (fits(pg)) { i++; continue; }
      // (owner, 10 Dec 2026: «some topics end in the beginning of pages») when the end of a section runs only a little past the foot,
      // the page is set slightly closer (line spacing, paragraph and table-row spacing: --px below 0, at most SQMIN), as printers do,
      // so the section ends on its own page instead of leaving a few lines or rows at the top of the next
      if (pg.children.length > 1 && !b.matches('.abl,.gll')) {
        let e = i + 1; while (e < bl.length && e - i < 5 && !isHead(bl[e])) e++;
        if (e >= bl.length || isHead(bl[e])) {
          const more = bl.slice(i + 1, e); more.forEach(x => pg.appendChild(x));
          // (up to the real foot of the page, even when the topic is planned a little shorter: HT)
          const h0 = H; H = HFOOT;
          if (window.__dbg && b.dataset.tp === window.__dbg) console.log('sq', b.tagName, b.textContent.trim().slice(0, 30), '+' + more.length, 'over', Math.round(used(pg) - H), 'H', h0);
          if (used(pg) - H < SQOVER) {
            const kids = [...pg.children]; pg.dataset.sq = '0';            // data-sq also closes up the space between the blocks (print.css)
            let v0 = 0; for (const v of [-1, -2, SQMIN]) { kids.forEach(k => k.style.setProperty('--px', v)); if (fits(pg)) { v0 = v; break; } }
            if (window.__dbg && b.dataset.tp === window.__dbg) console.log('sq result', v0 || 'no', Math.round(used(pg) - H));
            if (v0) { pg.dataset.sq = v0; H = h0; i = e; continue; }
            delete pg.dataset.sq; kids.forEach(k => k.style.removeProperty('--px'));
          }
          H = h0;
          more.forEach(x => x.remove());
        }
      }
      // (owner, 10 Dec 2026, on a chart of the Pediatrics book: «the text speaks about the chart, how can it be on another page»): the
      // paragraphs and lists that follow a picture, up to the next box, table or title, are not cut from it. The page is first set a
      // little closer and then the picture made up to 20 % smaller; if that is not enough, the picture (with its title) opens the next
      // page together with its text when that leaves at most GAPBIG empty here. Otherwise the text runs on to the next page, and the
      // separation counts in __topicEnds (seps): render.js then tries that page break moved up and keeps whichever costs less.
      if (FIGTEXT && b.matches('p,ul,ol') && pg.children.length > 1) {
        let f = b.previousElementSibling; while (f && f.matches('p,ul,ol')) f = f.previousElementSibling;
        if (f && f.matches('figure,.fig')) {
          let e = i + 1; while (e < bl.length && bl[e].matches('p,ul,ol') && !keepNext(bl[e], bl[e + 1])) e++;
          const more = bl.slice(i + 1, e); more.forEach(x => pg.appendChild(x));
          const expl = used(pg) - (f.getBoundingClientRect().bottom - pg.getBoundingClientRect().top);
          if (window.__dbg && b.dataset.tp === window.__dbg) console.log('sq figure text', Math.round(expl), 'over', Math.round(used(pg) - H));
          if (expl <= EXPLMAX) {
            const h0 = H; H = HFOOT; const kids = [...pg.children]; let v0 = null; pg.dataset.sq = '0';
            for (const k of [1, 0.92, 0.85, 0.8]) {
              figScale(f, k);
              for (const v of [0, -1, -2, SQMIN]) { kids.forEach(x => x.style.setProperty('--px', v)); if (fits(pg)) { v0 = v; break; } }
              if (v0 !== null) break;
            }
            H = h0;
            if (v0 !== null) { pg.dataset.sq = v0; i = e; continue; }
            delete pg.dataset.sq; kids.forEach(x => x.style.removeProperty('--px')); figScale(f, 1);
            // then the picture beside its text, as textbooks set a photograph in a narrow column (one photograph only)
            if (sideBy(f, pg)) { i = e; continue; }
            more.forEach(x => x.remove()); b.remove();
            // the picture opens the next page with the titles kept before it and the text already under it
            const grp = [];
            for (let x = pg.lastElementChild; x && x !== f; x = x.previousElementSibling) grp.unshift(x);
            grp.unshift(f); for (let x = f.previousElementSibling; x && x.dataset.keep === '1'; x = x.previousElementSibling) grp.unshift(x);
            // (only when that leaves at most GAPBIG empty here; otherwise the picture stays and its text runs on to the next page)
            const gapIf = H - (grp[0].getBoundingClientRect().top - pg.getBoundingClientRect().top);
            if (grp[0] !== pg.firstElementChild && gapIf <= FIGMOVE) { grp.forEach(x => x.remove()); turn(); grp.forEach(x => pg.appendChild(x)); continue; }
            pg.appendChild(b);
          } else more.forEach(x => x.remove());
        }
      }
      if (pg.children.length === 1) {                                   // taller than a page by itself: cut it if it can be cut
        if (isText(b)) { const rest = split(b, pg); if (rest) { turn(); bl[i] = rest; continue; } }
        i++; continue;
      }
      if (isText(b)) { const rest = split(b, pg); if (rest) { turn(); bl[i] = rest; continue; } }
      b.remove();
      const room = H - used(pg);
      if (b.matches('.pair')) { bl.splice(i, 1, ...unpair(b)); continue; }
      if (b.matches('figure,.fig') && shrink(b, room - 3 * MM)) { pg.appendChild(b); if (fits(pg)) { i++; continue; } b.remove(); }
      // a photograph that does not fit at the foot: beside its text, when that fits in the room left
      if (FIGTEXT && b.matches('figure') && pg.children.length) {
        let e2 = i + 1; while (e2 < bl.length && bl[e2].matches('p,ul,ol') && !keepNext(bl[e2], bl[e2 + 1])) e2++;
        if (e2 > i + 1) {
          const tx = bl.slice(i + 1, e2); pg.appendChild(b); tx.forEach(x => pg.appendChild(x));
          if (sideBy(b, pg)) { i = e2; continue; }
          b.remove(); tx.forEach(x => x.remove());
        }
      }
      // following paragraphs fill this page first; the piece opens the next page
      // (past a picture only when the gap would be big: the text after a picture explains it, owner, 10 Dec 2026)
      if ((!isText(b) && (!FIGTEXT || !b.matches('figure,.fig') || room > GAPBIG) && room > 20 * MM) || (b.matches('table') && room > 40 * MM)) {   // only paragraphs, lists and tables move up past a picture, a short box or a whole table
        let k = i + 1, done = false;
        while (k < bl.length && bl[k].matches('p,ul,ol,table.t') && !keepNext(bl[k], bl[k + 1])) {
          pg.appendChild(bl[k]);
          if (fits(pg)) { k++; continue; }
          const rest = split(bl[k], pg);
          if (rest) { const moved = bl.slice(i + 1, k + 1); bl.splice(i, k - i + 1, ...moved, b, rest); i += moved.length; done = true; break; }
          bl[k].remove(); break;
        }
        if (!done && k > i + 1) { const moved = bl.slice(i + 1, k); bl.splice(i, k - i, ...moved, b); i += moved.length; done = true; }
        if (done && b.matches('figure,.fig')) b.dataset.swapf = '1';
        if (done) { turn(); continue; }
      }
      // a box may continue on the next page when a good part of it fits here
      if (b.matches('.box') && room > 28 * MM) { pg.appendChild(b); const rest = split(b, pg); if (rest) { turn(); bl[i] = rest; continue; } b.remove(); }
      turnFor();
    }
    pg.dataset.tend = '1';                                        // the chapter's last page ends its last topic
  });
  document.querySelectorAll('section.chap').forEach(c => c.remove());
  H = HMAX;                                     // the room left is filled to the real foot of the page
  const last = {}, count = {};
  const gaps = {}, low = {};
  // the section of the title kids[k] of page s goes on to the next page (no later title here, and the next page does not open with one)
  const runsOn = (s, si, k) => { const kids = [...s.children], nx = sheets[si + 1];
    if (s.dataset.tend || !nx || kids.slice(k + 1).some(isHead)) return false;
    const f = nx.firstElementChild; return !!f && !isHead(f) && !f.matches('.tt,.cov'); };
  // a title in the lower part of a page counts against its topic's layout (render.js chooses each topic's layout by these figures)
  sheets.forEach((s, si) => { const top = s.getBoundingClientRect().top, kids = [...s.children];
    kids.forEach((c, k) => { if (!isHead(c) || c.matches('.tt') || !c.dataset.tp) return; const y = (c.getBoundingClientRect().top - top) / HMAX;
      if (y > 0.6) low[c.dataset.tp] = (low[c.dataset.tp] || 0) + Math.round(((y - 0.6) * 2000) ** 2);
      // (owner, 10 Dec 2026: «titles start at the end of a page»): a title in the lower half whose section runs on to the next page with
      // less than UNDERMIN of it under the title costs like a 300 px gap (a moved page break may cut its table after one row)
      if (k && y > 0.5 && runsOn(s, si, k) && kids[kids.length - 1].getBoundingClientRect().bottom - c.getBoundingClientRect().bottom < UNDERMIN)
        low[c.dataset.tp] = (low[c.dataset.tp] || 0) + 300 ** 2; }); });
  const penS = {};
  sheets.forEach(s => { const tps = new Set([...s.children].map(c => c.dataset.tp).filter(Boolean));
    tps.forEach(tp => { last[tp] = Math.round(100 * used(s) / H); count[tp] = (count[tp] || 0) + 1;
      if (!s.dataset.tend) { (gaps[tp] = gaps[tp] || []).push(Math.round(H - used(s))); penS[tp] = s; } }); });
  const pcutK = {}; Object.keys(PCUT).forEach(k => { pcutK[k.split('|')[0]] = 1; });
  // the page before a topic's last page: the block at its foot and where it ends (render.js may move some of it to the last page when
  // that page is mostly empty and this one full: owner, 11 Dec 2026, «some pages look crowded while there is enough space in the next page»)
  const pen = {};
  Object.keys(penS).forEach(tp => { const s = penS[tp], ks = [...s.children], l = ks[ks.length - 1]; if (!l) return;
    pen[tp] = { bid: l.dataset.bid || '', foot: Math.round(l.getBoundingClientRect().bottom - s.getBoundingClientRect().top), ht: HLIM[tp] || HMAX,
      sb: l.classList.contains('splitB') && l === ks[0], cut: !!CUTX[l.dataset.bid] }; });
  // per topic: pages, how full its last page is, and the room left at the foot of each of its other pages (before any filling)
  // section tails: the end of a section carried to the top of the next page of the same topic, when it is short there (px), and the block
  // at the foot of the page before it (render.js may move that page break up: window.__cutx)
  const tails = {}, tbid = {};
  sheets.forEach((s, i) => {
    const kids = [...s.children], f0 = kids.find(c => c.dataset.tp), tp = f0 && f0.dataset.tp, nx = sheets[i + 1];
    if (!tp || !nx || s.dataset.tend) return;
    const nk = [...nx.children]; if (!nk.length || nk.some(c => c.matches('.tt,.cov'))) return;
    let k = 0; while (k < nk.length && !isHead(nk[k])) k++;
    if (k > 0 && (k < nk.length || nx.dataset.tend)) {
      const h = nk[k - 1].getBoundingClientRect().bottom - nx.getBoundingClientRect().top;
      if (h < 200) { (tails[tp] = tails[tp] || []).push(Math.round(h)); (tbid[tp] = tbid[tp] || []).push(kids[kids.length - 1].dataset.bid); }
    }
  });
  // pictures whose text runs on to the next page: 'apart' (the picture ends its page) or 'split' (some of its text is under it); bid = the
  // block that opens the picture's group (its title when kept with it), need = how much lower the page must be cut to move it on
  const seps = {};
  sheets.forEach((s, i) => {
    const kids = [...s.children], nx = sheets[i + 1] && sheets[i + 1].firstElementChild, top = s.getBoundingClientRect().top;
    kids.forEach((f, k) => {
      if (!f.matches('figure,.fig') || !f.dataset.tp || !nx || !nx.matches('p,ul,ol') || nx.dataset.tp !== f.dataset.tp) return;
      const after = kids.slice(k + 1); if (!after.every(x => x.matches('p,ul,ol'))) return;
      let g = f; while (g.previousElementSibling && g.previousElementSibling.dataset.keep === '1') g = g.previousElementSibling;
      if (g === kids[0]) return;
      const ht = HLIM[f.dataset.tp] || HMAX;
      (seps[f.dataset.tp] = seps[f.dataset.tp] || []).push({ k: after.length ? 'split' : 'apart', bid: g.dataset.bid, need: Math.round(ht - (g.getBoundingClientRect().top - top) + 4) });
    });
  });
  // a picture whose text was put before it, on the page before (swap): bid = the title that would have to open the next page instead
  sheets.forEach((s, i) => {
    const kids = [...s.children]; if (!i) return;
    kids.forEach((f, k) => {
      if (!f.matches('figure,.fig') || !f.dataset.swapf || !kids.slice(0, k).every(x => isHead(x) || x.dataset.keep === '1')) return;
      const pv = sheets[i - 1], g = f.dataset.swch ? pv.querySelector('[data-bid="' + f.dataset.swch + '"]') : null, ht = HLIM[f.dataset.tp] || HMAX;
      (seps[f.dataset.tp] = seps[f.dataset.tp] || []).push({ k: 'swap', bid: g ? g.dataset.bid : '', need: g ? Math.round(ht - (g.getBoundingClientRect().top - pv.getBoundingClientRect().top) + 4) : 0 });
    });
  });
  window.__topicEnds = Object.keys(last).map(tp => ({ tp, pages: count[tp], fill: last[tp], gaps: gaps[tp] || [], stubs: STUBS[tp] || 0, low: low[tp] || 0,
    tails: tails[tp] || [], tbid: tbid[tp] || [], seps: seps[tp] || [], pen: pen[tp] || null }));
  // per chapter: its number of pages and how full its last page is (render.js sets a chapter tighter when its last page holds only a few lines)
  const ce = {};
  sheets.forEach(s => { const c = s.dataset.ch; if (!c) return; ce[c] = ce[c] || { ch: c, pages: 0, fill: 0 }; ce[c].pages++; ce[c].fill = Math.round(100 * used(s) / H); });
  window.__chapEnds = Object.values(ce);
  // pages whose text runs past the foot of the text area (render.js stops the build)
  window.__over = sheets.map((s, i) => { if (s.querySelector('.cov')) return null; const top = s.getBoundingClientRect().top; let m = 0;
    for (const c of s.children) m = Math.max(m, c.getBoundingClientRect().bottom - top); return m > H + 2 ? (i + 1) + ':' + Math.round(m - H) + 'px' : null; }).filter(Boolean);
  // the room left on a page goes into the text first (line spacing, a little paragraph, list and table-row spacing: --px, owner, 1 Dec 2026:
  // «why is the text forced up there, small and congested, while there is empty space»), then a little between the blocks (at most
  // SPREAD each: the owner finds big gaps between boxes and under titles annoying)
  // a topic's last page is not stretched to the foot: it takes the topic's usual line spacing and ends where its text ends
  const pxOf = {};
  sheets.forEach((pg, si) => {
    // the last title of the page, when its section runs on to the next page, stays where the page maker put it (or above 70 % of the page)
    let okT = null;
    { const ks = [...pg.children]; let k = ks.length - 1; while (k > 0 && !isHead(ks[k])) k--;
      if (k > 0 && !ks[k].matches('.tt') && runsOn(pg, si, k)) { const t = ks[k], top0 = () => t.getBoundingClientRect().top - pg.getBoundingClientRect().top;
        // (a title with only a few lines under it is not pushed lower at all)
        const under = ks[ks.length - 1].getBoundingClientRect().bottom - t.getBoundingClientRect().bottom;
        const lim = under < UNDERMIN ? top0() + 6 : Math.max(top0(), 0.70 * HMAX); okT = () => top0() <= lim + 1; } }
    if (!pg.querySelector('.cov,.gll,.abl') && pg.children.length) {
      const kids = [...pg.children], tp = (kids.find(k => k.dataset.tp) || {}).dataset?.tp || '';
      const set = d => kids.forEach(k => k.style.setProperty('--px', d));
      const sq = pg.dataset.sq ? +pg.dataset.sq : 0;          // a page set closer keeps at least that (it may open up again when it can)
      if (pg.dataset.tend) {
        const v = pxOf[tp] && pxOf[tp].length ? pxOf[tp].reduce((a, b) => a + b, 0) / pxOf[tp].length : 0;
        set(Math.max(v, sq)); if (!fits(pg)) set(sq);
        return;
      }
      let lo = sq, hi = LXPAGE, v = hi;
      const good = () => fits(pg) && (!okT || okT());
      set(hi); if (!good()) { for (let n = 0; n < 8; n++) { const m = (lo + hi) / 2; set(m); if (good()) lo = m; else hi = m; } v = lo; set(lo); }
      (pxOf[tp] = pxOf[tp] || []).push(v);
    }
    if (pg.dataset.mid) spread(pg, okT);
  });
  return sheets.length;
};
