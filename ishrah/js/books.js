/* The three books inside SMRA (ishrah/PLAN-one-platform.md, stage 2; owner, 22 Nov 2026: «the books with their features open inside the
   platform»). `#books` = the shelf; `#book/<id>` = the book full screen, served from the same address (/books/<id>/, functions/books), so it
   keeps every feature of the book (reader, highlights, notes, pen, flashcards, question bank, Rapid Review, progress, sync, subscription).
   A small handle at the edge and the book's own «المكتبة» button come back to SMRA; the device Back button works too. The books shelf also
   shows at the top of My Library. Until stage 3 the book keeps its own subscription system. */
(function () {
  'use strict';
  var A = IS.A, esc = IS.esc, ic = IS.ic, N = IS.N;
  var authors = 'Dr. Arja · Dr. Alabass';   /* short (owner, 29 Nov 2026: «the text is too much; just Dr Arja, Dr Alabass») */
  var BOOKS = IS.BOOKS = [
    { id: 'surgery', en: 'Surgery Master Review', ar: 'الجراحة', subject: 'Surgery', feedback: '3b3f6050-a5c1-450d-bf8c-4904dd066f5b' },
    { id: 'pediatrics', en: 'Pediatric Master Review', ar: 'الأطفال', subject: 'Pediatrics', feedback: '0bda629d-0d58-49b2-a837-aeb13802d96c' },
    { id: 'obstetrics', en: 'Obstetrics Master Review', ar: 'النساء والتوليد', subject: 'Obstetrics', feedback: 'f3a4b512-3cb4-40f5-93e0-a1566552970b' },
    { id: 'medicine', en: 'Medicine Master Review', ar: 'الباطنية', subject: 'Medicine', feedback: '1392693e-4143-425b-a659-ad1de0eeb63b' }
  ];
  function book(id) { return BOOKS.find(function (b) { return b.id === id; }); }
  IS.masterBook = function (id) { return BOOKS.find(function (b) { return b.feedback === id; }); };
  var bookFeedback = new Map();
  function progressKey(b, reader) { return 'master-progress/' + reader + '/' + b.id; }
  function progressMarkup(b) {
    var s = IS.LS.get(progressKey(b, DB.uid() || 'guest'), null);
    if (!s) return '';
    var counts = [s.pages.total ? N(s.pages.read) + '/' + N(s.pages.total) + ' ' + esc(A('صفحة', 'pages')) : '', s.q.answered ? N(s.q.answered) + ' ' + esc(A('سؤال', 'MCQs')) : ''].filter(Boolean);
    var pct = s.pages.total ? Math.round(100 * s.pages.read / s.pages.total) : 0;
    return '<div class="bk-progress bkp2">' + (s.pages.total ? '<span class="bkp-bar"><i style="width:' + pct + '%"></i></span><b>' + pct + '%</b>' : '') +
      '<small>' + counts.join(' · ') + '</small></div>';
  }
  function feedbackMarkup(b, row) {
    return IS.bkBar(row, 'books/' + b.id);
  }
  /* every book card has the same small tools as the library files (owner, 29 Nov 2026: «all the books the same buttons: paid or free, the
     pin, the admin and the edit button»): a Paid tag before the stars, 📌 for everyone, ✏️ and 🛡️ for the team. ✏️ edits the title, authors
     and description the card shows (the book's files row, the same team edit as a library file; supabase/071_book_cards.sql). */
  function teamEdit() { return !!(IS.ME && (IS.can('library', 'approve') || (IS.MFA_NEEDED && IS.team && IS.team()))); }
  function editBtn(id) { return '<button type="button" class="cm-b cm-edit" data-act="bk-edit" data-k="file" data-id="' + esc(id) + '" aria-label="' + esc(A('تعديل', 'Edit')) + '" title="' + esc(A('تعديل', 'Edit')) + '">✏️</button>'; }
  function addEdit(h, id) {
    if (!teamEdit() || h.indexOf('cm-edit') >= 0) return h;
    var at = h.indexOf('<button type="button" class="cm-b cm-mng1"');
    return at >= 0 ? h.slice(0, at) + editBtn(id) + h.slice(at) : h.replace(/<\/span>$/, editBtn(id) + '</span>');
  }
  IS.bkTools = function (id) { return addEdit(IS.cardMenu ? IS.cardMenu('file', id) : '<span class="cm-tools"></span>', id); };
  /* the tools follow the account (a card drawn before the account loaded, or redrawn by the pin button) */
  function syncEdit() {
    IS.$$(':is(.bk-card,.lb)>.cm-tools').forEach(function (t) {
      var pb = t.querySelector('.cm-pinb'), has = t.querySelector('.cm-edit'); if (!pb) return;
      if (teamEdit() && !has) t.outerHTML = addEdit(t.outerHTML, pb.dataset.id);
      else if (!teamEdit() && has) has.parentNode.removeChild(has);
    });
  }
  IS.bkSyncTools = syncEdit;
  setInterval(syncEdit, 4000);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest(':is(.bk-card,.lb) .cm-pinb')) setTimeout(syncEdit, 0); }, true);
  IS.ACT['bk-edit'] = function (b) { return IS.MFA_NEEDED ? IS.ACT.manage(b) : IS.ACT['mng-edit'](b); };
  IS.bkPaid = function () { return '<span class="ptag paid sm">' + ic('tag') + esc(A('مدفوع', 'Paid')) + '</span>'; };
  IS.bkBar = function (row, route) { return IS.feedVoteBar('file', row, true, route).replace('<div class="fv-rate">', '<div class="fv-rate">' + IS.bkPaid()); };
  /* what the team edited shows on the card: title, authors line, a short description */
  IS.bkApply = function (card, row) {
    if (!card || !row) return;
    var t = card.querySelector('.bk-tx>h2 a'), a = card.querySelector('.bk-authors bdi'), p = card.querySelector('.bk-authors');
    var ttl = row.title && card.classList.contains('lb') ? String(row.title).replace(/\s*Master Review\s*$/i, '') : row.title;
    if (t && ttl && t.textContent !== ttl) t.textContent = ttl;
    if (a && row.author && a.textContent !== row.author) a.textContent = row.author;
    var ab = card.querySelector('.bk-about'), txt = String(row.about || '').trim();
    if (txt && p) { if (!ab) { p.insertAdjacentHTML('beforeend', '<span class="bk-about" dir="auto"></span>'); ab = p.querySelector('.bk-about'); } ab.textContent = txt; }
    else if (ab) ab.parentNode.removeChild(ab);
    syncEdit();
  };
  /* small chips instead of long lines (owner, 29 Nov 2026) */
  /* the chips fill their line (owner, 29 Nov 2026: «smaller, on one line, or ordered in two lines; no empty spaces»): each card measures
     its chips; if they fit beside the cover they stay on one line (class one), otherwise they make two even rows (class two); every chip
     stretches, so no line ends with a gap. A ResizeObserver re-measures on a new width (rotation, side menu, language). */
  function fitChips(el) {
    if (!el.isConnected || !el.clientWidth) return;
    el.classList.add('meas'); el.classList.toggle('one', false); el.classList.toggle('two', false);
    var over = el.scrollWidth > el.clientWidth + 1;
    el.classList.toggle('meas', false); el.classList.add(over ? 'two' : 'one');
  }
  var chipRO = window.ResizeObserver ? new ResizeObserver(function (list) { list.forEach(function (e) { fitChips(e.target); }); }) : null;
  var chipT = 0;
  function watchChips() {
    IS.$$('.bk-chips:not([data-fit])').forEach(function (el) { el.setAttribute('data-fit', ''); if (chipRO) chipRO.observe(el); else fitChips(el); });
  }
  new MutationObserver(function () { clearTimeout(chipT); chipT = setTimeout(watchChips, 40); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { IS.$$('.bk-chips').forEach(fitChips); });
  IS.bkChips = function (list) { return '<div class="bk-chips">' + list.map(function (c) { return '<span class="' + (c[1] || '') + '">' + esc(c[0]) + '</span>'; }).join('') + '</div>'; };
  function card(b) {
    var href = '#book/' + b.id, row = bookFeedback.get(b.feedback);
    return '<article class="bk-card" data-master-book="' + b.id + '">' + IS.bkTools(b.feedback) + '<a href="' + href + '" class="bk-cv" aria-label="' + esc(b.en) +
      '"><img src="' + IS.U('img/books/' + b.id + '.webp') + '" alt="" width="480" height="678" loading="lazy" decoding="async"></a>' +
      '<div class="bk-tx"><span class="bk-subject">' + esc(A(b.ar, b.subject)) + '</span><h2 lang="en" dir="auto"><a href="' + href + '">' + esc(b.en) +
      '</a></h2><p class="bk-authors"><bdi lang="en" dir="ltr">' + esc(authors) + '</bdi></p>' +
      IS.bkChips(b.chips ? b.chips() : [[A('معاينة مجانية', 'Free preview'), 'free'], [A('أسئلة', 'MCQs')], [A('بطاقات', 'Flashcards')], [A('مراجعة سريعة', 'Rapid Review')]]) +
      '<div data-bk-progress>' + progressMarkup(b) + '</div>' +
      '<a class="btn ghost sm bk-read" href="' + href + '">' + ic('open') + esc(A('افتح الكتاب', 'Open the book')) + '</a></div>' +
      '<div class="bk-feedback" data-bk-feedback' + (row ? '' : ' hidden') + '>' + (row ? feedbackMarkup(b, row) : '') + '</div></article>';
  }
  IS.bookCard = card;
  IS.booksShelf = function () {
    return '<section class="bk-shelf"><header><h2>📚 ' + esc(A('كتب Master Review', 'Master Review books')) + '</h2><a href="#books">' + esc(A('الكل', 'All')) + '</a></header>' +
      '<div class="bk-row">' + BOOKS.map(card).join('') + '</div></section>';
  };
  /* the books page in the look of the old Student Master Review library (owner, 10 Dec 2026: «this library looks very nice, even better
     than the look in SMRA library»): each card of the grid (the Master Review books and the HO Guide / Permanent Exam cards that hoapp.js and
     examapp.js add) becomes a library card: cover on a stand with an acrylic edge and a cream plinth, the title with «Master Review» under it,
     a gold rule, «متاح الآن» and the edition, a short description, then the tools, progress, the open button and the feedback bar. The card
     loses the class bk-card (its shelf rules) and takes lb; every hook (data-master-book, data-bk-feedback, .bk-tx>h2 a, .cm-tools) is kept. */
  var LBX = {
    surgery: { ed: ['الطبعة الأولى', '1st edition'] },
    pediatrics: { ed: ['الطبعة الأولى', '1st edition'] },
    obstetrics: { ed: ['الطبعة الرابعة', '4th edition'] },
    medicine: { ed: ['الطبعة الأولى', '1st edition'] },
    exam: { d: ['بنك أسئلة المجلس الطبي', 'Medical Council question bank'] }
  };
  function lbify(c) {
    if (!c.classList.contains('bk-card')) return;
    var id = c.getAttribute('data-master-book') || (c.classList.contains('ho-book') ? 'ho' : c.classList.contains('exam-book') ? 'exam' : ''), x = LBX[id] || {};
    c.classList.remove('bk-card'); c.classList.add('lb');
    var cv = c.querySelector('.bk-cv'); if (cv && !cv.querySelector('.lb-pl')) cv.insertAdjacentHTML('beforeend', '<i class="lb-ac" aria-hidden="true"></i><i class="lb-pl" aria-hidden="true"></i>');
    var h = c.querySelector('.bk-tx>h2'), a = h && h.querySelector('a');
    if (a && !h.querySelector('.lb-series')) {
      var series = /Master Review\s*$/i.test(a.textContent) ? 'Master Review' : '';
      a.textContent = a.textContent.replace(/\s*Master Review\s*$/i, '');
      if (series) h.insertAdjacentHTML('beforeend', '<span class="lb-series" lang="en" dir="ltr">' + esc(series) + '</span>');
      h.insertAdjacentHTML('afterend', '<i class="lb-gl" aria-hidden="true"></i><div class="lb-meta"><span class="lb-ok">' + esc(A('متاح الآن', 'Available now')) + '</span>' +
        (x.ed ? '<span class="lb-ed">' + esc(A(x.ed[0], x.ed[1])) + '</span>' : '') + '</div>' + (x.d ? '<p class="lb-desc">' + esc(A(x.d[0], x.d[1])) + '</p>' : ''));
    }
    /* an install button on every card, beside the open button (owner, 10 Dec 2026: «why the pediatric has no place to install the book»:
       the only install buttons were one card at the very foot of the page, under the House Officer shelf) */
    var rd = c.querySelector('.bk-read');
    if (rd && (book(id) || id === 'ho' || id === 'exam') && !c.querySelector('.lb-inst')) {
      var w = document.createElement('div'); w.className = 'lb-acts'; rd.parentNode.insertBefore(w, rd); w.appendChild(rd);
      w.insertAdjacentHTML('beforeend', '<button type="button" class="btn lb-inst" data-act="lb-install" data-v="' + id + '"><span aria-hidden="true">📲</span>' + esc(A('ثبّت', 'Install')) + '</button>');
    }
  }
  /* each shelf watches its grid: the HO Guide and Permanent Exam cards come later (hoapp.js and examapp.js put them in the FIRST .bk-grid
     of the page, which is the House Officer shelf; CSS order shows the Clinical shelf first); an empty shelf stays hidden */
  var lbMO = [];
  function lbWatch() {
    lbMO.forEach(function (m) { m.disconnect(); }); lbMO = [];
    IS.$$('.lbp .lb-shelf').forEach(function (sh) {
      var g = sh.querySelector('.lb-grid'); if (!g) return;
      var run = function () { IS.$$('.bk-card', g).forEach(lbify); sh.hidden = !g.children.length; };
      run(); var m = new MutationObserver(run); m.observe(g, { childList: true }); lbMO.push(m);
    });
  }
  function lbShelf(cls, ar, en, inner) {
    return '<section class="lb-shelf ' + cls + '"' + (inner ? '' : ' hidden') + '><header class="lb-sh-h"><h2>' + esc(A(ar, en)) + '</h2></header>' +
      '<div class="bk-grid lb-grid">' + inner + '</div><i class="lb-plank" aria-hidden="true"></i></section>';
  }
  IS.page('books', function (arg) {
    var parts = String(arg || '').split('/'), selected = book(parts[0]);
    if (arg && !selected) return null;
    if (selected) return '<section class="bk-page bk-detail"><a class="btn ghost sm" href="#books">' + ic('back') +
      esc(A('كل كتب Master Review', 'All Master Review books')) + '</a><div class="bk-grid">' + card(selected) + '</div></section>';
    setTimeout(lbWatch, 0);
    return '<section class="bk-page lbp"><header class="lb-head"><h1 tabindex="-1">' + esc(A('مكتبة Master Review', 'Master Review library')) + '</h1><p>' +
      esc(A('كتب المراجعة الكاملة مع أدوات المذاكرة: الأسئلة والبطاقات والمراجعة السريعة.', 'The full review books with their study tools: questions, flashcards and Rapid Review.')) + '</p></header>' +
      '<div class="lb-shelves">' + lbShelf('lb-sh-ho', 'طبيب الامتياز', 'House Officer', '') +
      lbShelf('lb-sh-cl', 'الكتب السريرية', 'Clinical books', BOOKS.map(card).join('')) + '</div>' +
      '<div class="bk-inst"><h2>📲 ' + esc(A('ثبّت كتابًا كتطبيق مستقل', 'Install a book as its own app')) + '</h2><p class="mut">' +
      esc(A('يظهر الكتاب على شاشة هاتفك بأيقونته ويفتح مباشرة، بنفس حسابك وبياناتك، وزر SMRA على الجانب ينقلك إلى المنصة.', 'The book gets its own icon on your phone and opens straight away, with the same account and data; the SMRA button on the side takes you to the platform.')) +
      '</p><div class="bk-ibtns">' + BOOKS.map(function (b) { return '<button type="button" class="btn ghost" data-act="bk-install" data-v="' + b.id + '"><img src="' + IS.U('img/apps/' + b.id + '-192.png') + '" alt="">' + esc(A('ثبّت ', 'Install ')) + '<bdi lang="en" dir="ltr">' + esc(b.en.replace(' Master Review', '')) + '</bdi></button>'; }).join('') + '</div></div></section>';
  });
  /* the book, full screen; the frame is kept while the person moves around SMRA, so coming back is instant */
  var FR = {};
  function host() { var h = document.getElementById('bk-host'); if (!h) { h = document.createElement('div'); h.id = 'bk-host'; h.hidden = true; document.body.appendChild(h); } return h; }
  function showBook(id) {
    var h = host(), b = book(id); if (!b) return;
    Object.keys(FR).forEach(function (k) { FR[k].hidden = k !== id; });
    if (!FR[id]) {
      var f = document.createElement('iframe'); f.className = 'bk-fr'; f.title = b.en; f.src = '/books/' + id + '/';
      f.setAttribute('allow', 'fullscreen; clipboard-write; autoplay');
      FR[id] = f;
      f.addEventListener('load', function () { f.swAt = swOf(f); f.contentWindow.postMessage({ smr: 'getStats' }, location.origin); });
      h.appendChild(f); quiet(f, id);
    }
    if (!h.querySelector('.bk-back')) h.insertAdjacentHTML('beforeend', '<button type="button" class="bk-back" data-act="bk-back" aria-label="' + esc(A('العودة إلى المنصة', 'Back to the platform')) + '"><span>SMRA</span></button>');
    if (stale(FR[id])) reloadFrame(FR[id]);
    FR[id].bookReader = DB.uid() || 'guest';
    FR[id].contentWindow.postMessage({ smr: 'getStats' }, location.origin);
    h.hidden = false; document.documentElement.classList.add('bk-open');
    try { localStorage.setItem('ish-lastbook', id); } catch (e) {}
  }
  /* inside the academy the book opens straight to its content (owner, 22 Nov 2026: «the books should open without welcome; the welcome now
     is for the app itself»): the frame is on the same address, so its welcome screen, its tour and its first-opening choices are hidden as
     soon as its page exists, and the tour is marked as seen */
  var PX = { surgery: 'srr', pediatrics: 'prr', obstetrics: 'orr', medicine: 'mrr' };
  function quiet(f, id) {
    try { localStorage.setItem(PX[id] + '-btour', '1'); } catch (e) {}
    var n = 0, t = setInterval(function () {
      n++; var d = null; try { d = f.contentDocument; } catch (e) {}
      if (d && d.head && d.location && /\/books\//.test(d.location.pathname) && !d.getElementById('smra-quiet')) {
        var st = d.createElement('style'); st.id = 'smra-quiet';
        st.textContent = '#v2wel,#v2chz,.v2bt{display:none!important}';
        d.head.appendChild(st);
      }
      if (d) subFix(f);
      if (n > 200) clearInterval(t);   /* 10 s, also after the book reloads itself */
      if (d && d.getElementById('smra-quiet') && d.readyState === 'complete' && n > 40) clearInterval(t);
    }, 50);
    f.addEventListener('load', function () { quiet2(f); });
  }
  /* the old subscription window (owner, 10 Dec 2026: a student saw «عندك كود تفعيل؟ PMR-XXXX-XXXX» inside Pediatrics): the books still
     carry their first app under the new one, and its click handler sent every «اضغط هنا للاشتراك» of a locked page ([data-sub]) to the old
     chooser and the old code sheet. Inside SMRA those taps now open the book's new subscription screen (window.__v2sub). */
  function subFix(f) {
    try {
      var d = f.contentDocument, w = f.contentWindow;
      if (!d || !d.documentElement || d.documentElement.hasAttribute('data-smra-sub') || !/\/books\//.test(d.location.pathname)) return;
      d.documentElement.setAttribute('data-smra-sub', '');
      d.addEventListener('click', function (e) {
        var t = e.target && e.target.closest && e.target.closest('[data-sub],[data-choose]');
        if (!t || typeof w.__v2sub !== 'function') return;
        e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
        try { var sh = d.getElementById('sheet'); if (sh && !sh.hidden && sh.contains(t)) sh.hidden = true; } catch (x) {}
        w.__v2sub();
      }, true);
    } catch (e) {}
  }
  function quiet2(f) { subFix(f); try { var d = f.contentDocument; if (d && d.head && !d.getElementById('smra-quiet')) { var st = d.createElement('style'); st.id = 'smra-quiet'; st.textContent = '#v2wel,#v2chz,.v2bt{display:none!important}'; d.head.appendChild(st); } } catch (e) {} }
  /* a new version of a book reaches the phone (owner, 10 Dec 2026: the Medicine book kept 663 questions and the old chapter pictures): the
     book frame stays loaded while the person moves around SMRA, so the book's new saved copy (its service worker) was ready but the page in
     the frame was never loaded again. When the frame's worker has changed since the page loaded, the frame is reloaded: out of sight 2.5 s
     after the person leaves the book (after its sync on hide), or before it is shown again. Leaving a book also asks for a new version. */
  function swOf(f) { try { return f.contentWindow.navigator.serviceWorker.controller; } catch (e) { return null; } }
  function stale(f) { var c = swOf(f); return !!(f && f.swAt && c && c !== f.swAt); }
  function swCheck(f) { try { f.contentWindow.navigator.serviceWorker.getRegistration().then(function (g) { if (g) g.update().catch(function () {}); }).catch(function () {}); } catch (e) {} }
  function reloadFrame(f) { f.swAt = null; try { f.contentWindow.location.reload(); } catch (e) { f.src = f.src; } }
  function hideBook() {
    var h = document.getElementById('bk-host');
    if (h && !h.hidden) {
      var frame = h.querySelector('.bk-fr:not([hidden])');
      if (frame) frame.contentWindow.postMessage({ smr: 'hide' }, location.origin);
      if (frame) { swCheck(frame); if (stale(frame)) setTimeout(function () { if (frame.hidden || h.hidden) reloadFrame(frame); }, 2500); }
      h.hidden = true;
    }
    document.documentElement.classList.remove('bk-open');
  }
  IS.page('book', function (id) {
    if (!book(id)) return null;
    setTimeout(function () { showBook(id); }, 0);
    return '<div class="bk-wait"><span class="spin"></span></div>';
  });
  /* the page the person came from (the book's own page changes also go into the browser history, so «back» is not used) */
  var FROM = /^#book\//.test(location.hash) ? '' : location.hash.slice(1);
  /* opened as the book's own app (/?app=<book>): the SMRA handle goes into the platform */
  IS.ACT['bk-back'] = function () { hideBook(); IS.go(FROM && !/^book\//.test(FROM) ? FROM : window.ISH_APP ? 'home' : 'books'); };
  /* installing a book as its own app (owner, 22 Nov 2026): the install file of a page is fixed when it opens, so the button first opens
     /?app=<book>#book/<book> (index.html then offers apps/<book>.webmanifest), then shows the install window or the steps for the phone */
  var BIP = null;
  window.addEventListener('beforeinstallprompt', function (e) { if (window.ISH_APP) { e.preventDefault(); BIP = e; } });
  IS.ACT['lb-install'] = function (b) {
    var id = b.getAttribute('data-v'); if (book(id)) return IS.ACT['bk-install'](b);
    var a = window.InstPop && window.InstPop.apps[id];
    location.href = a ? a.url : '/' + (id === 'exam' ? 'exam' : 'ho') + '/?install=1';
  };
  IS.ACT['bk-install'] = function (b) {
    var id = b.getAttribute('data-v'); if (!book(id)) return;
    if (window.ISH_APP !== id) { location.href = '/?app=' + id + (window.InstPop ? '&install=1' : '') + '#book/' + id; if (!window.InstPop) try { sessionStorage.setItem('ish-inst', id); } catch (e) {} return; }   /* ?install=1: the install pop-up (js/instpop.js) shows at once */
    instSheet(id);
  };
  function instSheet(id) {
    var b = book(id), name = b.en.replace(' Master Review', ''), ua = navigator.userAgent || '';
    var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document), android = /Android/.test(ua);
    var steps = ios ? [A('افتح هذه الصفحة في Safari.', 'Open this page in Safari.'), A('اضغط زر المشاركة ⬆️ أسفل الشاشة.', 'Tap the Share button ⬆️ at the bottom.'), A('اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».', 'Choose «Add to Home Screen», then «Add».')] :
      android ? [A('افتح هذه الصفحة في Chrome.', 'Open this page in Chrome.'), A('اضغط ⋮ في أعلى الشاشة.', 'Tap ⋮ at the top.'), A('اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'Choose «Install app» or «Add to Home screen».')] :
      [A('في Chrome أو Edge اضغط زر التثبيت في شريط العنوان، أو القائمة ← «تثبيت».', 'In Chrome or Edge press the install button in the address bar, or the menu → «Install».')];
    IS.sheet('📲 ' + esc(A('ثبّت كتاب ', 'Install ')) + '<bdi lang="en" dir="ltr">' + esc(name) + '</bdi>',
      '<div class="bk-isheet"><img src="' + IS.U('img/apps/' + id + '-192.png') + '" alt=""><p>' + esc(A('سيظهر الكتاب على شاشة هاتفك بأيقونته ويفتح مباشرة. زر SMRA على الجانب ينقلك إلى المنصة، وحسابك وبياناتك نفسها.', 'The book will appear on your phone with its own icon and open straight away. The SMRA button on the side takes you to the platform; your account and data are the same.')) + '</p>' +
      (standalone && window.ISH_APP === id ? '<p class="note ok">' + esc(A('أنت تستعمل الكتاب كتطبيق الآن.', 'You are using the book as an app now.')) + '</p>' :
        BIP ? '<button type="button" class="btn pri wide" id="bkInstGo">' + esc(A('ثبّت الآن', 'Install now')) + '</button>' :
        '<ol class="bk-steps">' + steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>') + '</div>', { nofocus: 1 });
    var go = document.getElementById('bkInstGo');
    if (go) go.onclick = function () { var e = BIP; BIP = null; IS.closeSheet(); e.prompt(); e.userChoice.then(function (c) { if (c && c.outcome === 'accepted') IS.toast(A('ثُبّت الكتاب. تجده على شاشة هاتفك.', 'Installed. You will find the book on your home screen.')); }).catch(function () {}); };
  }
  if (window.ISH_APP) { var want = ''; try { want = sessionStorage.getItem('ish-inst'); sessionStorage.removeItem('ish-inst'); } catch (e) {}
    if (want === window.ISH_APP) setTimeout(function () { instSheet(want); }, 1500); }
  /* leaving #book/… hides the book (the frame stays loaded) */
  window.addEventListener('hashchange', function () { if (!/^#book\//.test(location.hash)) { hideBook(); FROM = location.hash.slice(1); } });
  /* the book's own «المكتبة» button */
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
    var b = BOOKS.find(function (entry) { return FR[entry.id] && FR[entry.id].contentWindow === e.source; });
    if (!b) return;
    if (e.data.smr === 'library') { hideBook(); IS.go('books'); }
    if (e.data.smr !== 'stats' || !e.data.s || !FR[b.id].bookReader) return;
    var reader = FR[b.id].bookReader;
    if (reader !== (DB.uid() || 'guest')) return;
    var s = e.data.s;
    function counts(group, name) {
      var total = Number(group.total), done = Number(group[name]);
      total = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
      return { total: total, [name]: Number.isFinite(done) ? Math.max(0, Math.min(total, Math.floor(done))) : 0 };
    }
    if (!s.pages || !s.q) return;
    IS.LS.set(progressKey(b, reader), { pages: counts(s.pages, 'read'), q: counts(s.q, 'answered') });
    IS.$$('[data-master-book="' + b.id + '"] [data-bk-progress]').forEach(function (el) { el.innerHTML = progressMarkup(b); });
  });
  /* Every book ready without internet, even one never opened (owner, 22 Nov 2026: «if someone opens the app but no book, the second time
     he opens a book he should not need internet»), and no waiting (the last opened book is ready at once).
     While the app is online and the person is not touching it, each book that has no saved copy yet is loaded once in a hidden frame, one at a
     time: its own service worker saves the book on the phone (page, scripts, pictures). Not on data-saver connections. The last opened book
     is then kept ready (hidden) so it opens instantly. */
  var TOUCH = Date.now();
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, function () { TOUCH = Date.now(); }, { passive: true, capture: true }); });
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function idle() { while (Date.now() - TOUCH < 4000 || document.hidden) { await sleep(1500); } }
  async function saved(id) {
    try { var r = await navigator.serviceWorker.getRegistration('/books/' + id + '/'); return !!(r && r.active && r.scope.indexOf('/books/' + id + '/') > 0); } catch (e) { return false; }
  }
  /* Light saving (owner, 22 Nov 2026: «I feel slowness»): loading each book in a hidden frame ran a whole second app on the phone. Now only
     the book's own service worker is installed (/books/<id>/sw.js, scope /books/<id>/): it saves the book page and scripts at once and the
     pictures in the background by itself, with no page drawn. Obstetrics keeps its locked content in content.bin, which is put into the same
     saved copy. Nothing stays loaded in memory; a book opens quickly from its saved copy. */
  var PX2 = { surgery: 'srr', pediatrics: 'prr', obstetrics: 'orr', medicine: 'mrr' };
  async function extras(id) {
    try {
      var keys = await caches.keys(), k = keys.filter(function (x) { return x.indexOf(PX2[id] + '-') === 0 && !/-audio$/.test(x); })[0]; if (!k) return;
      var c = await caches.open(k), u = '/books/' + id + '/content.bin';
      if (await c.match(u)) return;
      var r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(u, r);
    } catch (e) {}
  }
  var PREP = false;
  IS.prepareBooks = async function () {
    if (PREP || !('serviceWorker' in navigator) || !navigator.onLine) return;
    if (navigator.connection && navigator.connection.saveData) return;
    PREP = true;
    try {
      for (var i = 0; i < BOOKS.length; i++) {
        var id = BOOKS[i].id;
        if (!(await saved(id))) {
          await idle(); if (!navigator.onLine) break;
          try { await navigator.serviceWorker.register('/books/' + id + '/sw.js', { scope: '/books/' + id + '/' }); } catch (e) { continue; }
          var t0 = Date.now();
          while (!(await saved(id)) && Date.now() - t0 < 120000) await sleep(2000);
        }
        if (id === 'obstetrics') await extras(id);
      }
    } finally { PREP = false; }
  };
  if (window.top === window.self) {
    setTimeout(function () { IS.prepareBooks(); }, 12000);
    window.addEventListener('online', function () { setTimeout(function () { IS.prepareBooks(); }, 8000); });
  }
  IS.loadBookFeedback = function (root) { return loadBookFeedback(root, false); };
  async function loadBookFeedback(root, openComments) {
    var cards = IS.$$('[data-master-book]', root);
    if (!cards.length) return;
    var ids = cards.map(function (el) { return book(el.dataset.masterBook).feedback; });
    if (!DB.live) {
      await Promise.all(ids.map(async function (id) {
        if (!(await DB.one('files', id))) await DB.ins('files', {
          id: id, kind: 'master_review', spec: 'master-review', cat: 'clinical', status: 'published', title: IS.masterBook(id).en
        });
      }));
    }
    var rows = await DB.q('files', { in: { id: ids }, eq: { status: 'published' } });
    rows.forEach(function (row) {
      bookFeedback.set(row.id, row);
      var b = IS.masterBook(row.id);
      var card = cards.find(function (el) { return el.dataset.masterBook === b.id; });
      if (!card.isConnected) return;
      IS.bkApply(card, row);
      var feedback = card.querySelector('[data-bk-feedback]');
      if (feedback.querySelector('.feed-comment-panel:not([hidden]), .rx-pick:not([hidden]), .library-rating[aria-expanded="true"]')) return;
      feedback.innerHTML = feedbackMarkup(b, row);
      feedback.hidden = false;
      IS.hydrateFeedReactions(feedback);
      if (openComments) IS.openFeedComments(feedback);
    });
  }
  /* The shelf sits between the library filters and uploaded files. */
  var r0 = IS.onRoute;
  /* My Library shows only the study space's own books (owner, 29 Nov 2026: «in library show only related contents of the specific section»):
     the three Master Review books in Medicine → Clinical, the HO Guide and the Permanent Exam in Medicine → House Officer, none elsewhere */
  function shelfForSection(main) {
    var sh = main.querySelector('.bk-shelf'); if (!sh) return;
    var sec = IS.mySection && IS.mySection(), spec = IS.SPEC, sid = sec && sec.id;
    /* Clinical: the Master Review books now sit in their own groups inside the library (js/library.js mrItems) */
    var keep = spec !== 'medicine' ? [] : sid === 'clinical' ? [] : sid === 'house' ? ['ho', 'exam'] : [];
    Array.prototype.forEach.call(sh.querySelectorAll('.bk-card'), function (c) {
      var kind = c.classList.contains('ho-book') ? 'ho' : c.classList.contains('exam-book') ? 'exam' : c.hasAttribute('data-master-book') ? 'master' : '';
      if (keep.indexOf(kind) < 0) c.remove();
    });
    if (!sh.querySelector('.bk-card')) sh.remove();
    else { var h = sh.querySelector('header h2'); if (h && sid === 'house') h.textContent = '📚 ' + A('أدوات طبيب الامتياز', 'House Officer tools'); }
  }
  IS.onRoute = function (name, arg, main) {
    if (r0) try { r0.apply(this, arguments); } catch (e) {}
    if (name !== 'library' && name !== 'books') return;
    var shelf = main.querySelector('.bk-shelf');
    if (name === 'library' && (!shelf || !shelf.querySelector('[data-master-book]'))) {
      if (shelf) shelf.remove();
      var at = main.querySelector('.mh-lib'), title = main.querySelector('.mh-title');
      if (at) at.insertAdjacentHTML('afterbegin', IS.booksShelf());
      else if (title) title.insertAdjacentHTML('afterend', IS.booksShelf());
    }
    if (name === 'books' && !arg) lbWatch();
    if (name === 'library') shelfForSection(main);
    loadBookFeedback(main, name === 'books' && /\/comments$/.test(arg)).catch(function () {});
  };
})();
