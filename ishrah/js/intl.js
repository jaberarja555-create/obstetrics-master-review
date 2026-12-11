/* International Exams (owner, 11 Dec 2026: «make the section such as USMLE, MRCP, MRCOG, MRCS; in future we will add more; then inside, for
   example USMLE: QBank, posts, books, videos, experiences. Make all the sections and organisation; for now we build the USMLE QBank Step 1»).
   One reusable set of pages driven by js/intl-exams.js (window.INTL): a new exam = one entry there, no new page.
     #intl                         the hub: every exam as a card + «more exams coming soon»
     #intl/<exam>[/<part>]         the exam's page: its colours, its parts (Step 1 · Step 2 CK · Step 3 …), the five sections, my progress
     #intl/<exam>/<part>/<section> a section: QBank opens the QBank app; the other four show «قريبًا» until their content exists
     #qb/<exam>/<part>             the QBank app (/qbank/) full-screen in a frame, like the Permanent Exam
   The International section (id `special`) home shows the hub at its top. */
(function () {
  var A = IS.A, esc = IS.esc, X = window.INTL;
  if (!X) return;
  var QV = '1';   /* bump with qbank/sw.js C so a page that kept the frame loads the new version */
  var lastPart = function (e) { try { return localStorage.getItem('intl-part-' + e.id) || e.parts[0].id; } catch (x) { return e.parts[0].id; } };
  var setPart = function (e, p) { try { localStorage.setItem('intl-part-' + e.id, p); } catch (x) {} };
  var themeVars = function (e) { var t = e.theme; return '--ip:' + t.p + ';--ip2:' + t.p2 + ';--iacc:' + t.acc + ';--itint:' + t.tint + ';--isoft:' + t.soft; };
  var nm = function (o) { return IS.lang === 'en' ? o.name : (o.ar || o.name); };
  var ICON = {
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><path d="M19 5l-5.5 5.5M19 5v-2.6M19 5h2.6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5V19c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5z"/><path d="M12 6v13.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6"/><path d="M12 6.4l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="currentColor" stroke="none"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M14 4c3.5 0 6 2.5 6 6-1.5 4-5 7-9 8.5L5.5 13C7 9 10 5.5 14 4z"/><circle cx="14.5" cy="9.5" r="1.8"/><path d="M6.5 14.5L4 20l5.5-2.5" stroke-linecap="round"/></svg>'
  };
  IS.INTL_ICON = ICON;

  function ring(pct) {
    var r = 26, c = 2 * Math.PI * r, d = c * Math.max(0, Math.min(100, pct)) / 100;
    return '<svg class="iring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + r + '" class="iring-b"/><circle cx="32" cy="32" r="' + r + '" class="iring-f" stroke-dasharray="' + d.toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle">' + pct + '%</text></svg>';
  }

  /* ---------- the hub ---------- */
  function examCard(e) {
    var open = e.open.length > 0;
    return '<a class="iex" href="#intl/' + e.id + '" style="' + themeVars(e) + '">' +
      '<span class="iex-art"><img src="' + esc(e.img) + '" alt="" loading="lazy"></span>' +
      (open ? '' : '<span class="iex-lock" title="' + esc(A('قريبًا', 'Coming soon')) + '">' + ICON.lock + '</span>') +
      '<span class="iex-top">' + X.flag(e.flag, 'iflag') + '<b lang="en" dir="ltr">' + esc(e.name) + '</b></span>' +
      '<span class="iex-full" lang="en" dir="ltr">' + esc(e.full) + '</span>' +
      '<span class="iex-parts" lang="en" dir="ltr">' + e.parts.map(function (p) { return '<i class="' + (X.isOpen(e, p.id) ? 'on' : '') + '">' + esc(p.name) + '</i>'; }).join('') + '</span>' +
      '<span class="iex-go">' + esc(open ? A('ابدأ التحضير', 'Start preparation') : A('قريبًا', 'Coming soon')) + ICON.arrow + '</span></a>';
  }
  function hub(inner) {
    return '<div class="intl' + (inner ? ' intl-in' : '') + '">' +
      (inner ? '' : '<section class="ihero"><div class="ihero-tx"><span class="ichip">' + ICON.globe + esc(A('الامتحانات الدولية', 'International exams')) + '</span>' +
        '<h1 lang="en" dir="ltr">Prepare for global practice</h1><p>' + esc(A('بنوك أسئلة، منشورات، كتب، فيديو وتجارب لكل امتحان دولي، في مكان واحد.', 'QBanks, posts, books, videos and experiences for every international exam, in one place.')) + '</p></div>' +
        '<div class="ihero-art"><img src="img/choice_usmle_wide.webp" alt=""></div></section>') +
      '<div class="ihead"><span class="ihead-ic">' + ICON.globe + '</span><div><h2>' + esc(A('الامتحانات الدولية', 'International exams')) + '</h2><p>' +
        esc(A('اختر امتحانك. كل امتحان فيه بنك الأسئلة والمنشورات والكتب والفيديو والتجارب.', 'Choose your exam. Each one has its QBank, posts, books, videos and experiences.')) + '</p></div></div>' +
      '<div class="iex-grid">' + X.exams.map(examCard).join('') + '</div>' +
      '<div class="isoon">' + ICON.rocket + '<div><b>' + esc(A('امتحانات أخرى قريبًا', 'More exams coming soon')) + '</b><small>' +
        esc(A('PLAB · MRCPCH · AMC · MCCQE وغيرها، تضاف إلى هذا المكان نفسه.', 'PLAB · MRCPCH · AMC · MCCQE and more will be added here.')) + '</small></div></div></div>';
  }
  IS.intlHub = hub;

  /* ---------- an exam's page ---------- */
  function examPage(e, pid) {
    var p = X.part(e, pid) || X.part(e, lastPart(e)) || e.parts[0]; setPart(e, p.id);
    var open = X.isOpen(e, p.id), pr = X.progress(e.id, p.id);
    var tabs = '<div class="ipt" role="tablist" lang="en" dir="ltr">' + e.parts.map(function (q) {
      return '<a role="tab" href="#intl/' + e.id + '/' + q.id + '" class="' + (q.id === p.id ? 'on' : '') + '">' + esc(q.name) + (X.isOpen(e, q.id) ? '' : '<i>' + ICON.lock + '</i>') + '</a>'; }).join('') + '</div>';
    var tiles = X.sections.map(function (s) {
      var live = s.id === 'qbank' && open;
      return '<a class="isec' + (live ? ' live' : '') + '" href="#intl/' + e.id + '/' + p.id + '/' + s.id + '"><span class="isec-ic">' + ICON[s.ic] + '</span>' +
        '<b>' + esc(nm(s)) + '</b><small>' + esc(IS.lang === 'en' ? s.d : s.dAr) + '</small>' +
        (live ? '<em class="ilive">' + esc(A('متاح', 'Open')) + '</em>' : '<em class="isoonb">' + esc(A('قريبًا', 'Soon')) + '</em>') + '</a>';
    }).join('');
    var prog = '<section class="iprog"><div class="iprog-h"><b>' + esc(A('تقدّمي في ', 'My progress · ')) + '<span lang="en" dir="ltr">' + esc(e.name + ' ' + p.name) + '</span></b>' +
      (open ? '<a href="#qb/' + e.id + '/' + p.id + '">' + esc(A('افتح بنك الأسئلة', 'Open the QBank')) + ICON.arrow + '</a>' : '') + '</div>' +
      (open ? '<div class="iprog-b">' + ring(pr.used && pr.total ? Math.round(pr.used * 100 / pr.total) : 0) + '<ul>' +
        '<li><b>' + pr.used + '</b><span>' + esc(A('سؤال أُجيب عنه', 'answered')) + '</span></li>' +
        '<li><b>' + Math.max(0, pr.total - pr.used) + '</b><span>' + esc(A('متبقٍّ', 'remaining')) + '</span></li>' +
        '<li><b>' + (pr.used ? pr.pct + '%' : '—') + '</b><span>' + esc(A('الدقة', 'accuracy')) + '</span></li></ul></div>'
        : '<p class="imute">' + esc(A('هذا الجزء قيد الإعداد. ستظهر الأقسام هنا حين تكتمل.', 'This part is being prepared. Its sections appear here when ready.')) + '</p>') + '</section>';
    return '<div class="intl iexam" style="' + themeVars(e) + '">' +
      '<section class="ixh"><img class="ixh-art" src="' + esc(e.hero || e.img) + '" alt=""><div class="ixh-tx">' +
        '<a class="ixh-back" href="#intl">' + ICON.globe + esc(A('الامتحانات الدولية', 'International exams')) + '</a>' +
        '<h1 lang="en" dir="ltr">' + X.flag(e.flag, 'iflag big') + esc(e.name) + '</h1><p lang="en" dir="ltr">' + esc(e.full) + '</p>' +
        (IS.lang === 'en' ? '' : '<small>' + esc(e.ar) + '</small>') + '</div></section>' +
      tabs + '<p class="ipnote"><b lang="en" dir="ltr">' + esc(p.name) + '</b> · ' + esc(IS.lang === 'en' ? p.note : p.noteAr) + '</p>' +
      '<div class="isecs">' + tiles + '</div>' + prog + '</div>';
  }

  /* ---------- a section ---------- */
  function sectionPage(e, p, s) {
    if (s.id === 'qbank' && X.isOpen(e, p.id)) { setTimeout(function () { IS.go('qb/' + e.id + '/' + p.id); }, 0); return '<div class="bk-wait"><span class="spin"></span></div>'; }
    return '<div class="intl iexam" style="' + themeVars(e) + '"><section class="isecp"><a class="ixh-back dark" href="#intl/' + e.id + '/' + p.id + '">' + ICON.arrow + '<span lang="en" dir="ltr">' + esc(e.name + ' · ' + p.name) + '</span></a>' +
      '<span class="isecp-ic">' + ICON[s.ic] + '</span><h1>' + esc(nm(s)) + '</h1><p>' + esc(IS.lang === 'en' ? s.d : s.dAr) + '</p>' +
      '<div class="isecp-soon">' + esc(A('هذا القسم قيد الإعداد ويُفتح قريبًا.', 'This section is being prepared and opens soon.')) + '</div>' +
      '<a class="btn pri" href="#intl/' + e.id + '/' + p.id + '">' + esc(A('العودة إلى ', 'Back to ')) + '<span lang="en" dir="ltr">' + esc(e.name) + '</span></a></section></div>';
  }

  IS.page('intl', function (arg) {
    var a = String(arg || '').split('/').filter(Boolean), e = a[0] && X.exam(a[0]);
    if (!e) return hub(false);
    if (a[2]) { var p = X.part(e, a[1]), s = X.sections.filter(function (x) { return x.id === a[2]; })[0]; if (p && s) return sectionPage(e, p, s); }
    return examPage(e, a[1]);
  });

  /* ---------- the QBank app in a frame (as the Permanent Exam, js/examapp.js) ---------- */
  var FR = null, CUR = '', FROM = /^#qb\b/.test(location.hash) ? '' : location.hash.slice(1);
  function host() { var h = document.getElementById('qb-host'); if (!h) { h = document.createElement('div'); h.id = 'qb-host'; h.hidden = true; document.body.appendChild(h); } return h; }
  function show(eid, pid) {
    var h = host(), src = '/qbank/?x=' + encodeURIComponent(eid) + '&p=' + encodeURIComponent(pid) + '&v=' + QV;
    if (!FR || CUR !== src) {
      h.innerHTML = '';
      FR = document.createElement('iframe'); FR.className = 'bk-fr'; FR.title = 'SMRA QBank'; FR.src = src; FR.setAttribute('allow', 'clipboard-write'); CUR = src;
      h.appendChild(FR);
      h.insertAdjacentHTML('beforeend', '<button type="button" class="bk-back" data-act="qb-back" aria-label="' + esc(A('العودة إلى المنصة', 'Back to the platform')) + '"><span>SMRA</span></button>');
    }
    h.hidden = false; document.documentElement.classList.add('bk-open');
  }
  function hide() { var h = document.getElementById('qb-host'); if (h) h.hidden = true; if (!/^#book\//.test(location.hash)) document.documentElement.classList.remove('bk-open'); }
  IS.page('qb', function (arg) {
    var a = String(arg || '').split('/'), e = X.exam(a[0]), p = e && X.part(e, a[1]);
    if (!e || !p || !X.isOpen(e, p.id)) { setTimeout(function () { IS.go(e ? 'intl/' + e.id : 'intl'); }, 0); return '<div class="bk-wait"><span class="spin"></span></div>'; }
    setTimeout(function () { show(e.id, p.id); }, 0);
    return '<div class="bk-wait"><span class="spin"></span></div>';
  });
  IS.ACT['qb-back'] = function () { hide(); var m = CUR.match(/x=([\w-]+)&p=([\w-]+)/); IS.go(FROM && !/^qb\b/.test(FROM) ? FROM : m ? 'intl/' + m[1] + '/' + m[2] : 'intl'); };
  window.addEventListener('hashchange', function () { if (!/^#qb\b/.test(location.hash)) { hide(); FROM = location.hash.slice(1); } });
  window.addEventListener('message', function (ev) {
    if (!FR || ev.source !== FR.contentWindow) return;
    var d = ev.data; if (!d || d.qb == null) return;
    if (d.qb === 'back') IS.ACT['qb-back']();
    if (d.qb === 'go' && d.link) { hide(); IS.go(String(d.link).replace(/^#/, '')); }
  });

  /* ---------- the International section home starts with the hub ---------- */
  var on0 = IS.onRoute;
  IS.onRoute = function (name, arg, main) {
    if (on0) try { on0(name, arg, main); } catch (e) {}
    var sec = IS.mySection && IS.mySection(); if (name !== 'home' || !sec || sec.id !== 'special') return;
    var tries = 0;
    (function put() {
      var m = document.getElementById('main'); if (!m || m.querySelector('.intl-home')) return;
      var t = m.querySelector('.mh-title') || m.querySelector('.ptitle');
      if (!t) { if (++tries < 25) setTimeout(put, 150); return; }
      t.insertAdjacentHTML('afterend', '<div class="intl-home">' + hub(true) + '</div>');
    })();
  };
})();
