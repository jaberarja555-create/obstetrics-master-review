/* SMRA Permanent Exam — app. Design: the owner's picture (12 Dec 2026): Sudan flag and Khartoum on the Nile, the Meroe pyramids,
   SMRA logo, navy side menu with the Sudan map, Home on one screen (free version card, results, six subjects, overall progress).
   Data: window.EXAM (developer copy) or window.EXAM_SAMPLE (free preview); the whole bank is js/data.enc, opened with the key.
   Subscription (owner, 12 Dec 2026: «like the Master Review books»): the books' shared system (book 'pex'): request with plan,
   optional receipt, edit or cancel while it waits, approval in the Master Review admin, link a second device. A key given by the
   SMRA platform to an SMRA buyer still opens the bank too. */
(function () {
  'use strict';

  var E = window.EXAM || { exams: [], subjects: [], questions: [], total: 0, groups: [] };
  var D = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function AR() { return D.lang === 'ar'; }
  function A(ar, en) { return AR() ? ar : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d) { try { var x = localStorage.getItem('ex-' + k); return x == null ? d : JSON.parse(x); } catch (e) { return d; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem('ex-' + k); else localStorage.setItem('ex-' + k, JSON.stringify(v)); } catch (e) {} }
  function get2(k, d) { try { var x = localStorage.getItem(k); return x == null ? d : JSON.parse(x); } catch (e) { return d; } }
  function put2(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function N(x) { return (+x || 0).toLocaleString('en'); }
  function digits(s) { return String(s || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); }

  /* ---------- icons ---------- */
  var I = {
    back: '<path d="m15 6-6 6 6 6"/>', fwd: '<path d="m9 6 6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
    exams: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    chart: '<path d="M5 20V12M10 20V8M15 20v-6M20 20V5M3 21h18"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5"/>',
    mark: '<path d="M6.5 3h11a1 1 0 0 1 1 1v17l-6.5-4.5L5.5 21V4a1 1 0 0 1 1-1z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 2H9.8l-.4 2.5a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.5h4.4l.4-2.5a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    cam: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>', cross: '<path d="M18 6 6 18M6 6l12 12"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>', grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
    marker: '<path d="m14.6 4.2 5.2 5.2-8.9 8.9H5.7v-5.2z"/><path d="M3.5 21h9"/>', flag: '<path d="M5 21V4M5 4h11l-1.5 3L16 10H5"/>',
    shuffle: '<path d="M16 4h4v4M20 4l-6 6M4 20l16-16M16 20h4v-4M4 4l6 6"/>', order: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>', link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    sync: '<path d="M20 11a8 8 0 0 0-14.3-4.5L4 8.5M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.5L20 15.5M20 20v-4.5h-4.5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    qm: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17h.01"/>',
    cal: '<rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16M9 15.5l2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    steth: '<path d="M6 3H5v6a4.5 4.5 0 0 0 9 0V3h-1"/><path d="M9.5 13.5V16a5 5 0 0 0 10 0v-2.5"/><circle cx="19.5" cy="11.5" r="2"/>',
    scalpel: '<path d="M14 4.5 20.5 2 18 8.5 9.5 17l-3-3z"/><path d="M6.5 14 3 21l7-3.5"/>',
    uterus: '<path d="M8.5 7.5c-.3 3.9 1 7 3.5 7s3.8-3.1 3.5-7c-1.2-.9-5.8-.9-7 0z"/><path d="M8.5 7.5C7.2 5.4 5.2 5.2 4.1 6.6c-.9 1.2-.3 3 1.4 3.2M15.5 7.5c1.3-2.1 3.3-2.3 4.4-.9.9 1.2.3 3-1.4 3.2"/><path d="M12 14.5V18M9.8 21.2 12 18l2.2 3.2"/>',
    child: '<circle cx="12" cy="6.5" r="3"/><path d="M6 21v-4.5A6 6 0 0 1 12 11a6 6 0 0 1 6 5.5V21"/><path d="M9.5 21v-4M14.5 21v-4"/>',
    people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20a6 6 0 0 1 12 0M14.5 20a5 5 0 0 1 6.5-4.6"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15.5 10.5h1M15.5 16.5h1"/>'
  };
  function ic(n, c) { return '<svg class="ic' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || I.layers) + '</svg>'; }

  /* ---------- data ---------- */
  var Q = {}, EXM = {}, SUBN = {}, FREE = {};
  var LOCKED = false, OPEN_BY = '', DV = '2';
  function setData(obj) {
    if (obj) E = obj;
    LOCKED = !!(E && E.sample);
    Q = {}; (E.questions || []).forEach(function (q) { Q[q.g] = q; });
    EXM = {}; (E.exams || []).forEach(function (x) { EXM[x.id] = x; });
    SUBN = {}; (E.subjects || []).forEach(function (s) { SUBN[s[0]] = s[1]; });
    FREE = {}; (E.free || []).forEach(function (id) { FREE[id] = 1; });
  }
  setData(E);
  /* the six subjects, in the order of the owner's picture, each with its picture and sign */
  var SUBM = { MED: ['s-med', 'steth', 'Medicine'], SURG: ['s-surg', 'scalpel', 'Surgery'], PAED: ['s-paed', 'child', 'Paediatrics'],
    OBG: ['s-obg', 'uterus', 'Obstetrics & Gynaecology'], COMM: ['s-comm', 'people', 'Community Medicine'], OTHER: ['s-other', 'clip', 'Other / Mixed'] };
  function subName(code) { return (SUBM[code] || [])[2] || SUBN[code] || code; }
  function subjectsList() { var L = (E.subjects || []).slice(); if (!L.length) L = Object.keys(SUBM).map(function (k) { return [k, SUBM[k][2], 0]; }); return L; }

  /* ---------- answers, favourites ---------- */
  function seen() { return get('seen', {}); }
  function marks() { return get('mark', {}); }
  function markOn(g) { return !!marks()[g]; }
  function toggleMark(g) { var m = marks(); if (m[g]) delete m[g]; else m[g] = 1; put('mark', m); }
  function record(g, chosen, correct) { var s = seen(); s[g] = { a: chosen, c: correct ? 1 : 0, t: Date.now() }; put('seen', s); }
  function qsOfExam(id) { var out = []; (E.questions || []).forEach(function (q) { if ((q.x || []).indexOf(id) >= 0) out.push(q.g); }); return out; }
  function qsOfSubject(code) { var out = []; (E.questions || []).forEach(function (q) { if (q.s === code) out.push(q.g); }); return out; }
  function ntotal() { return (E && E.total) || 4206; }
  function stats() {
    var s = seen(), ans = 0, cor = 0; Object.keys(s).forEach(function (g) { ans++; if (s[g].c) cor++; });
    return { answered: ans, correct: cor, wrong: ans - cor, pct: ans ? Math.round(100 * cor / ans) : 0, unused: Math.max(0, ntotal() - ans), marked: Object.keys(marks()).length };
  }
  function subStats(code) {
    var s = seen(), qs = qsOfSubject(code), a = 0, c = 0; qs.forEach(function (g) { if (s[g]) { a++; if (s[g].c) c++; } });
    var full = 0; subjectsList().forEach(function (x) { if (x[0] === code) full = x[2]; });
    return { n: qs.length, full: full || qs.length, a: a, c: c, p: a ? Math.round(100 * c / a) : 0 };
  }

  /* ---------- question levels (owner, 28 Nov 2026) ---------- */
  var LV_FIX = {};
  var LVN = { 1: ['سهل', 'Easy'], 2: ['متوسط', 'Medium'], 3: ['صعب', 'Hard'] };
  function level(q) {
    if (!q) return 2;
    if (q.d >= 1 && q.d <= 3) return q.d;
    if (LV_FIX[q.g]) return LV_FIX[q.g];
    var t = String(q.q || ''), w = t.split(/\s+/).filter(Boolean).length;
    var opt = (q.o || []).join(' ').split(/\s+/).length / Math.max(1, (q.o || []).length);
    var vignette = /\b\d{1,3}\s*[- ]?(years?|yrs?|y\/o|months?|weeks?|days?)[- ]?old\b|\b(presents?|presented|presenting|complain(s|ed|ing)?|brought|admitted|attended|came)\b|\b(pt|patient|man|woman|boy|girl|child|baby|neonate|infant|lady|gentleman|primigravida|multigravida|G\d+P\d+)\b/i.test(t);
    var reason = /next step|best (initial |next )?(management|treatment|investigation|step)|most appropriate|management|how (to|would you) manage|treatment of choice|investigation of choice|most likely|diagnosis|what (is|would) (the|you)|cause of (his|her|this)/i.test(t);
    var except = /\b(EXCEPT|NOT)\b/.test(t) || /\b(false|incorrect|least likely|is not|are not)\b/i.test(t);
    var calc = /\bcalculat|\bhow many\b|\bwhat is (the|his|her) (dose|rate|ratio)/i.test(t) && /\d/.test(t);
    var recall = /is called|is defined|refers to|stands for|is known as|definition|normal (value|range|level)|drug of choice|which of the following is (a|an|the)\b|the commonest|the most common/i.test(t);
    if (calc || (except && (vignette || w > 20)) || (vignette && reason && w >= 28) || (vignette && w >= 45) || w >= 75) return 3;
    var pic = /\b(shown|picture|image|photo|x-?ray|ecg|ct|mri|film)\b/i.test(t);
    if (!q.img && !pic && !vignette && !except && (recall || w <= 12) && opt <= 6) return 1;
    return 2;
  }
  window.__exLevel = level;

  /* ---------- router ---------- */
  function go(h) { if (location.hash.slice(1) === h) render(); else location.hash = h; }
  window.addEventListener('hashchange', render);
  function route() { return location.hash.replace(/^#/, '').split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); }
  function theme() { return D.dataset.theme || 'light'; }

  /* ---------- shell: header, side menu (tablets and computers), bottom bar (phones) ---------- */
  var NAV = [['home', 'home', 'الرئيسية', 'Home'], ['exams', 'exams', 'الامتحانات', 'Exams'], ['progress', 'chart', 'تقدمي', 'Progress'],
    ['subjects', 'layers', 'المواد', 'Subjects'], ['marked', 'mark', 'المفضلة', 'Favourites'], ['build/incorrect', 'target', 'الأخطاء', 'Mistakes'], ['sub', 'crown', 'الاشتراك', 'Subscription']];
  var BNAV = [['home', 'home', 'الرئيسية', 'Home'], ['exams', 'exams', 'الامتحانات', 'Exams'], ['subjects', 'layers', 'المواد', 'Subjects'], ['progress', 'chart', 'تقدمي', 'Progress'], ['more', 'more', 'المزيد', 'More']];
  function shell() {
    var r = route()[0] || 'home', key = r === 'build' && route()[1] === 'incorrect' ? 'build/incorrect' : r === 'pay' ? 'sub' : r;
    if (!$('#hb .hb-c')) $('#hb').innerHTML = '<img class="hb-l" src="img/sd/h3-l.webp" alt="" width="668" height="178" decoding="async"><img class="hb-r" src="img/sd/h3-r.webp" alt="" width="544" height="178" decoding="async">' +
      '<div class="hb-c"><img class="hb-logo" src="img/logo-smra.webp" alt="SMRA · Sudan Master Review Academy" width="480" height="172" decoding="async"><span class="hb-pill">Permanent Exam</span></div><div class="hb-e"></div>';
    $('#hb .hb-e').innerHTML = '<button class="hb-b bellb" data-act="notes" aria-label="' + A('الإشعارات', 'Notifications') + '">' + ic('bell') + (unread() ? '<i class="bdg">' + Math.min(unread(), 9) + '</i>' : '') + '</button>' +
      '<button class="hb-b av" data-act="profile" aria-label="' + A('الملف الشخصي', 'Profile') + '">' + avatar() + '</button>';
    $('#sb').innerHTML = '<nav class="sb-n">' + NAV.map(function (n) {
      return '<button data-go="' + n[0] + '" class="' + (key === n[0] ? 'on' : '') + '">' + ic(n[1]) + '<span>' + A(n[2], n[3]) + '</span></button>';
    }).join('') + '<button data-act="settings">' + ic('gear') + '<span>' + A('الإعدادات', 'Settings') + '</span></button></nav><img class="sb-map" src="img/sd/map3.webp" alt="" width="276" height="320" decoding="async">';
    var bkey = ['home', 'exams', 'subjects', 'progress'].indexOf(key) >= 0 ? key : 'more';
    $('#bn').innerHTML = BNAV.map(function (n) { return '<button data-go="' + n[0] + '" class="' + (bkey === n[0] ? 'on' : '') + '">' + ic(n[1]) + '<span>' + A(n[2], n[3]) + '</span></button>'; }).join('');
    document.body.classList.remove('running');
  }
  function pageHead(title, sub, back) {
    $('#ph').innerHTML = title ? '<div class="pt">' + (back !== false ? '<button class="pt-b" data-act="back" aria-label="' + A('رجوع', 'Back') + '">' + ic('back') + '</button>' : '') +
      '<div class="pt-t"><h1 dir="auto">' + esc(title) + '</h1>' + (sub ? '<p dir="auto">' + esc(sub) + '</p>' : '') + '</div></div>' : '';
    document.title = title ? title + ' · SMRA Permanent Exam' : 'SMRA Permanent Exam';
  }

  /* accuracy ring of the results card */
  function ring(pct, size, stroke) {
    size = size || 84; stroke = stroke || 8; var r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return '<svg class="rg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--rgt)" stroke-width="' + stroke + '"/>' +
      (pct > 0 ? '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--rgc)" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + c * (1 - Math.min(100, pct) / 100) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' : '') + '</svg>';
  }
  function streakN() { var st = get('streak', { d: '', n: 0 }), y = new Date(Date.now() - 864e5).toDateString(); return st.d === new Date().toDateString() || st.d === y ? st.n : 0; }
  function resultsCard(compact) {
    var st = stats();
    var tiles = [['qm', N(st.answered), A('مجاب', 'Answered'), 'q'], ['check', N(st.correct), A('صحيح', 'Correct'), 'ok'], ['cross', N(st.wrong), A('خطأ', 'Wrong'), 'bad'], ['cal', N(streakN()), A('يوم متتالٍ', 'Day streak'), 'cal']];
    return '<button class="rc' + (compact ? ' sm' : '') + '" data-go="progress" aria-label="' + A('تقدمي', 'Progress') + '"><span class="rc-r"><span class="rc-rg">' + ring(st.pct, 84, 8) + '<b>' + st.pct + '%</b></span><small>' + A('الدقة', 'Accuracy') + '</small></span><i class="rc-d"></i>' +
      '<span class="rc-m"><span class="rc-g">' + tiles.map(function (t) { return '<span class="rc-t ' + t[3] + '"><i class="rc-i">' + ic(t[0]) + '</i><b>' + t[1] + '</b><small>' + t[2] + '</small></span>'; }).join('') + '</span>' +
      '<span class="rc-n">' + ic('layers') + '<span>' + A(N(st.unused) + ' سؤال لم تُجب عنها بعد من ' + N(ntotal()), N(st.unused) + ' of ' + N(ntotal()) + ' questions not tried yet') + '</span></span></span></button>';
  }

  /* ---------- HOME (one screen, owner's picture) ---------- */
  function home() {
    pageHead('', '', false);
    var h = '<div class="hm">';
    if (LOCKED) {
      h += '<section class="pv"><img class="pv-img" src="img/sd/steth.webp" alt="" width="416" height="130" decoding="async"><span class="pv-ic">' + ic('crown') + '</span>' +
        '<span class="pv-t"><b>' + A('النسخة التجريبية المجانية', 'Free Version') + '</b><small>' + A('تدرّب مجانًا على ' + N(freeCount()) + ' سؤالًا مع الشرح' + papersAr() + '، واشترك لفتح ' + N(ntotal()) + ' سؤال.',
          'Practise ' + N(freeCount()) + ' questions with explanations' + (freeExams().length ? ' and ' + freeExams().length + ' full paper' + (freeExams().length > 1 ? 's' : '') : '') + ' for free; subscribe to open all ' + N(ntotal()) + '.') + '</small></span>' +
        '<span class="pv-a">' + (reqPending() ? '<span class="chip wait">' + ic('timer') + A('طلبك قيد المراجعة', 'Request under review') + '</span>' : '<button class="btn gold" data-go="sub">' + ic('crown') + A('اشترك', 'Subscribe') + '</button>') +
        '<button class="btn ghost" data-go="build/all">' + ic('play') + A('ابدأ مجانًا', 'Start free') + '</button></span></section>';
    } else {
      h += '<button class="pv mk" data-go="build/mock"><img class="pv-img" src="img/sd/steth.webp" alt="" width="416" height="130" decoding="async"><span class="pv-ic">' + ic('play') + '</span>' +
        '<span class="pv-t"><b>' + A('امتحان تجريبي', 'Mock Exam') + '</b><small>' + A('200 سؤال عشوائي بزمن محدد، مثل الامتحان الحقيقي', '200 random questions, timed like the real exam') + '</small></span>' + ic('fwd', 'pv-ch') + '</button>';
    }
    h += resultsCard() + '<div class="sg">' + subjectsList().map(function (su) { return subjCard(su[0]); }).join('') + '</div>';
    var st = stats(), op = Math.round(100 * st.answered / Math.max(1, ntotal()));
    h += '<button class="pf" data-go="progress"><span class="pf-l">' + ic('chart') + '<b>' + A('أدائي حسب المادة', 'My performance by subject') + '</b></span><span class="pf-t"><i style="width:' + (st.answered ? Math.max(2, op) : 0) + '%"></i></span>' +
      '<span class="pf-v"><b>' + op + '%</b><small>' + A('معدل التقدم العام', 'Overall progress') + '</small></span></button>';
    return h + '</div>';
  }
  function subjCard(code, big) {
    var m = SUBM[code] || ['s-other', 'clip', code], x = subStats(code), line;
    if (LOCKED) line = x.n ? A(N(x.n) + ' مجانًا من ' + N(x.full), N(x.n) + ' free of ' + N(x.full)) : A('للمشتركين · ' + N(x.full) + ' سؤال', 'Subscribers · ' + N(x.full) + ' questions');
    else line = x.a ? A(N(x.a) + ' مجاب · ' + x.p + '% صحيح', N(x.a) + ' answered · ' + x.p + '% right') : A('لم تبدأ بعد · ' + N(x.n) + ' سؤال', 'Not started · ' + N(x.n) + ' questions');
    var pa = x.n ? Math.round(100 * x.a / x.n) : 0;
    return '<button class="sj sj-' + code.toLowerCase() + (big ? ' big' : '') + '" data-go="build/subject/' + code + '"><img class="sj-img" src="img/sd/' + m[0] + '.webp" alt="" decoding="async">' +
      '<span class="sj-ch">' + ic('fwd') + '</span><span class="sj-ic">' + ic(m[1]) + '</span><span class="sj-t"><b dir="ltr">' + esc(m[2]) + '</b><small>' + (LOCKED && !x.n ? ic('lock') : '') + line + '</small>' +
      (big ? '<i class="sj-p"><i style="width:' + pa + '%"></i></i>' : '') + '</span></button>';
  }
  function papersAr() { var n = freeExams().length; return n === 1 ? ' وامتحان كامل' : n === 2 ? ' وامتحانين كاملين' : n > 2 ? ' و' + n + ' امتحانات كاملة' : ''; }
  function freeCount() { return (E.questions || []).filter(function (q) { return !q.b; }).length; }
  function freeExams() { return (E.exams || []).filter(function (x) { return FREE[x.id]; }); }

  /* ---------- EXAMS ---------- */
  var GRPN = { 'Past papers': ['الدورات السابقة', 'Past papers'], 'Pool': ['البنك', 'Pool'], 'Sheets': ['الشيتات', 'Sheets'], 'Fageery': ['الفقيري', 'Fageery'] };
  function shortTitle(t, g) {
    t = String(t || '').replace(/Perminant|Perminent/gi, 'Permanent').replace(/Permanent(?=\d)/, 'Permanent ').replace(/\s*quizzes\s*$/i, '').trim();
    if (g === 'Past papers' && /^Permanent\s+\S/.test(t) && !/^Permanent Pool/i.test(t)) t = t.replace(/^Permanent\s+/, '');
    t = t.replace(/^(\d{1,2})(dec|may|jan|nov|june|aug)\b/i, function (m, d, mo) { return d + ' ' + mo.charAt(0).toUpperCase() + mo.slice(1).toLowerCase(); }).replace(/(\d)(may|dec)\b/i, '$1 $2');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function examOpen(id) { return !LOCKED || !!FREE[id]; }
  function exams() {
    pageHead(A('الامتحانات', 'Exams'), A('الدورات السابقة والبنك والشيتات', 'Past papers, the pool and sheets'));
    var s = seen(), h = '<div class="pg">';
    h += '<button class="mockb" data-go="build/mock"><span class="mockb-p">' + ic('play') + '</span><span class="mockb-t"><b>' + A('امتحان تجريبي', 'Mock Exam') + '</b><small>' +
      (LOCKED ? A('من الأسئلة المجانية · بزمن محدد', 'From the free questions · timed') : A('200 سؤال عشوائي بزمن محدد', '200 random questions · timed')) + '</small></span>' + ic('fwd', 'mockb-ch') + '</button>';
    if (!(E.exams || []).length) {
      return h + '<section class="empty">' + ic('lock') + '<b>' + A('قائمة الامتحانات للمشتركين', 'The list of papers is for subscribers') + '</b><p>' +
        A('في النسخة المجانية تتدرّب على ' + N(freeCount()) + ' سؤالًا من كل المواد. اشترك لفتح كل الامتحانات السابقة والشيتات.', 'In the free version you practise ' + N(freeCount()) + ' questions from every subject. Subscribe to open every past paper and sheet.') +
        '</p><span class="row"><button class="btn gold" data-go="sub">' + ic('crown') + A('اشترك', 'Subscribe') + '</button><button class="btn ghost" data-go="build/all">' + ic('play') + A('الأسئلة المجانية', 'Free questions') + '</button></span></section></div>';
    }
    var byg = {}; (E.exams || []).forEach(function (x) { (byg[x.group] = byg[x.group] || []).push(x); });
    var gs = (E.groups || Object.keys(byg)).filter(function (g) { return byg[g]; }), cur = get('grp', gs[0]); if (gs.indexOf(cur) < 0) cur = gs[0];
    h += '<div class="tabs">' + gs.map(function (g) {
      var nm = GRPN[g] ? A(GRPN[g][0], GRPN[g][1]) : g, fr = LOCKED ? byg[g].filter(function (x) { return FREE[x.id]; }).length : 0;
      return '<button class="' + (g === cur ? 'on' : '') + '" data-act="exgrp" data-g="' + esc(g) + '">' + esc(nm) + ' <i>' + byg[g].length + '</i>' + (fr ? '<em>' + A('مجاني', 'free') + '</em>' : '') + '</button>';
    }).join('') + '</div>';
    var list = (byg[cur] || []).slice();
    if (LOCKED) list.sort(function (a, b) { return (FREE[b.id] ? 1 : 0) - (FREE[a.id] ? 1 : 0); });
    h += '<div class="exl">' + list.map(function (x) {
      var open = examOpen(x.id), qs = open ? qsOfExam(x.id) : [], done = qs.filter(function (gid) { return s[gid]; }).length, pct = qs.length ? Math.round(100 * done / qs.length) : 0;
      return '<button class="ex' + (open ? '' : ' lk') + '" data-go="' + (open ? 'build/exam/' + encodeURIComponent(x.id) : 'sub') + '" title="' + esc(x.title) + '"><span class="ex-i">' + ic(open ? 'exams' : 'lock') + '</span>' +
        '<span class="ex-t"><b dir="ltr">' + esc(shortTitle(x.title, cur)) + '</b><small>' + N(x.n) + ' ' + A('سؤال', 'questions') + (done ? ' · ' + pct + '%' : '') + '</small></span>' +
        (LOCKED ? (open ? '<em class="tag free">' + A('مجاني', 'Free') + '</em>' : '<em class="tag">' + A('للمشتركين', 'Subscribers') + '</em>') : '') +
        '<i class="ex-p"><i style="width:' + pct + '%"></i></i></button>';
    }).join('') + '</div>';
    return h + '</div>';
  }

  /* ---------- SUBJECTS ---------- */
  function subjects() {
    pageHead(A('المواد', 'Subjects'), LOCKED ? A('الأسئلة المجانية في كل مادة', 'The free questions of each subject') : A('اختر مادة للتدرّب', 'Choose a subject to practise'));
    return '<div class="pg"><div class="sg big">' + subjectsList().map(function (su) { return subjCard(su[0], true); }).join('') + '</div>' +
      (LOCKED ? lockNote(A('النسخة المجانية فيها ' + N(freeCount()) + ' سؤالًا موزعة على المواد. اشترك لفتح ' + N(ntotal()) + ' سؤال.', 'The free version has ' + N(freeCount()) + ' questions across the subjects. Subscribe to open all ' + N(ntotal()) + '.')) : '') + '</div>';
  }
  function lockNote(t) {
    return '<section class="lkn">' + ic('crown') + '<p>' + esc(t) + '</p>' + (reqPending() ? '<span class="chip wait">' + ic('timer') + A('طلبك قيد المراجعة', 'Under review') + '</span>' : '<button class="btn gold sm" data-go="sub">' + A('اشترك', 'Subscribe') + '</button>') + '</section>';
  }

  /* ---------- EXAM BUILDER (owner: «making exam looks bad») ---------- */
  function setName(kind, id) {
    return kind === 'all' ? A('كل الأسئلة', 'All questions') : kind === 'mock' ? A('امتحان تجريبي', 'Mock exam') : kind === 'exam' ? shortTitle((EXM[id] || {}).title || id, (EXM[id] || {}).group) :
      kind === 'subject' ? subName(id) : kind === 'marked' ? A('المفضلة', 'Favourites') : kind === 'incorrect' ? A('الأخطاء', 'Mistakes') : kind === 'unused' ? A('أسئلة لم تُحل', 'Unused questions') : kind;
  }
  function baseSet(kind, id) {
    var s = seen(), out;
    if (kind === 'exam') out = qsOfExam(id);
    else if (kind === 'subject') out = qsOfSubject(id);
    else if (kind === 'marked') out = Object.keys(marks()).map(Number);
    else if (kind === 'incorrect') out = Object.keys(s).filter(function (g) { return s[g].c === 0; }).map(Number);
    else if (kind === 'unused') out = (E.questions || []).filter(function (q) { return !s[q.g]; }).map(function (q) { return q.g; });
    else out = (E.questions || []).map(function (q) { return q.g; });
    return out.filter(function (g) { return Q[g] && !Q[g].b; });
  }
  function bySrc(list, src) {
    var s = seen(), m = marks();
    if (src === 'unused') return list.filter(function (g) { return !s[g]; });
    if (src === 'incorrect') return list.filter(function (g) { return s[g] && s[g].c === 0; });
    if (src === 'marked') return list.filter(function (g) { return m[g]; });
    return list;
  }
  function bset(kind) { var d = kind === 'mock' ? { m: 'timed', src: 'all', lv: 0, n: 200, ord: 'rnd' } : { m: 'tutor', src: 'all', lv: 0, n: 20, ord: 'seq' }; var b = get(kind === 'mock' ? 'bsetm' : 'bset', d); Object.keys(d).forEach(function (k) { if (b[k] == null) b[k] = d[k]; }); return b; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickList(kind, id, b) {
    var base = baseSet(kind, id), fixed = ['marked', 'incorrect', 'unused'].indexOf(kind) >= 0;
    var l = fixed ? base : bySrc(base, b.src);
    if (b.lv) l = l.filter(function (g) { return level(Q[g]) === b.lv; });
    if (b.ord === 'rnd' || kind === 'mock') l = shuffle(l.slice());
    var n = b.n === 'all' ? l.length : Math.min(+b.n || 20, l.length);
    return l.slice(0, n);
  }
  function builder(kind, id) {
    if (kind === 'exam' && !examOpen(id)) { go('sub'); return ''; }
    var b = bset(kind), base = baseSet(kind, id), fixed = ['marked', 'incorrect', 'unused'].indexOf(kind) >= 0;
    var srcL = fixed ? base : bySrc(base, b.src), lvc = { 1: 0, 2: 0, 3: 0 }; srcL.forEach(function (g) { lvc[level(Q[g])]++; });
    if (b.lv && !lvc[b.lv]) b.lv = 0;
    var avail = b.lv ? lvc[b.lv] : srcL.length, n = b.n === 'all' ? avail : Math.min(+b.n || 20, avail);
    var full = kind === 'subject' ? subStats(id).full : kind === 'exam' ? (EXM[id] || {}).n : kind === 'mock' || kind === 'all' ? ntotal() : 0;
    pageHead(setName(kind, id), N(base.length) + ' ' + A('سؤال متاح', 'questions available'));
    if (!base.length) {
      var msg = kind === 'marked' ? A('لم تضف أسئلة إلى المفضلة بعد. اضغط علامة المفضلة أثناء حل أي سؤال.', 'You have no favourite questions yet. Tap the bookmark while answering any question.')
        : kind === 'incorrect' ? A('لا توجد أخطاء بعد. أجب عن بعض الأسئلة أولًا.', 'No mistakes yet. Answer some questions first.')
        : kind === 'unused' ? A('أجبت عن كل الأسئلة المتاحة.', 'You have answered every available question.')
        : A('لا توجد أسئلة مجانية في ' + setName(kind, id) + '. أسئلتها كلها للمشتركين.', 'There are no free questions in ' + setName(kind, id) + '. All of them are for subscribers.');
      return '<div class="pg"><section class="empty">' + ic(kind === 'marked' ? 'mark' : kind === 'incorrect' ? 'target' : 'lock') + '<p>' + msg + '</p><span class="row">' +
        (LOCKED && !fixed ? '<button class="btn gold" data-go="sub">' + ic('crown') + A('اشترك', 'Subscribe') + '</button>' : '') + '<button class="btn ghost" data-go="subjects">' + ic('layers') + A('المواد', 'Subjects') + '</button></span></section></div>';
    }
    function opt(group, val, label, sub, cur, dis) { return '<button class="op' + (cur ? ' on' : '') + '" data-act="bopt" data-k="' + kind + '" data-o="' + group + '" data-v="' + val + '"' + (dis ? ' disabled' : '') + '><b>' + label + '</b>' + (sub != null ? '<small>' + sub + '</small>' : '') + '</button>'; }
    var s = seen(), m = marks(), cnt = { all: base.length, unused: base.filter(function (g) { return !s[g]; }).length, incorrect: base.filter(function (g) { return s[g] && s[g].c === 0; }).length, marked: base.filter(function (g) { return m[g]; }).length };
    var h = '<div class="pg bld">';
    if (LOCKED && full && full > base.length && kind !== 'marked' && kind !== 'incorrect') h += lockNote(A('في النسخة المجانية ' + N(base.length) + ' سؤال من أصل ' + N(full) + '. اشترك لفتح الباقي.', 'The free version has ' + N(base.length) + ' of ' + N(full) + ' questions. Subscribe to open the rest.'));
    h += '<div class="bg">';
    h += '<section class="st"><h2><i>1</i>' + A('نمط المذاكرة', 'Mode') + '</h2><div class="ops two">' +
      '<button class="op big' + (b.m === 'tutor' ? ' on' : '') + '" data-act="bopt" data-k="' + kind + '" data-o="m" data-v="tutor">' + ic('book') + '<b>' + A('نمط التعلّم', 'Tutor') + '</b><small>' + A('الإجابة والشرح بعد كل سؤال', 'Answer and explanation after each question') + '</small></button>' +
      '<button class="op big' + (b.m === 'timed' ? ' on' : '') + '" data-act="bopt" data-k="' + kind + '" data-o="m" data-v="timed">' + ic('timer') + '<b>' + A('نمط الامتحان', 'Timed exam') + '</b><small>' + A('دقيقة لكل سؤال، والنتيجة في النهاية', 'One minute a question, result at the end') + '</small></button></div></section>';
    if (!fixed && kind !== 'mock') h += '<section class="st"><h2><i>2</i>' + A('الأسئلة', 'Questions') + '</h2><div class="ops">' +
      opt('src', 'all', A('الكل', 'All'), N(cnt.all), b.src === 'all') + opt('src', 'unused', A('لم تُحل', 'Unused'), N(cnt.unused), b.src === 'unused', !cnt.unused) +
      opt('src', 'incorrect', A('الأخطاء', 'Mistakes'), N(cnt.incorrect), b.src === 'incorrect', !cnt.incorrect) + opt('src', 'marked', A('المفضلة', 'Favourites'), N(cnt.marked), b.src === 'marked', !cnt.marked) + '</div></section>';
    var sn = fixed || kind === 'mock' ? 2 : 3;
    h += '<section class="st"><h2><i>' + sn + '</i>' + A('المستوى', 'Level') + '</h2><div class="ops">' + opt('lv', 0, A('الكل', 'All'), N(srcL.length), !b.lv) +
      [1, 2, 3].map(function (l) { return opt('lv', l, '<i class="dot l' + l + '"></i>' + A(LVN[l][0], LVN[l][1]), N(lvc[l]), b.lv === l, !lvc[l]); }).join('') + '</div></section>';
    var counts = kind === 'mock' ? [50, 100, 200] : [10, 20, 40, 100];
    h += '<section class="st"><h2><i>' + (sn + 1) + '</i>' + A('عدد الأسئلة', 'Number of questions') + '</h2><div class="ops">' + counts.map(function (c) { return opt('n', c, N(c), null, String(b.n) === String(c), c > avail && c !== counts[0]); }).join('') +
      opt('n', 'all', A('الكل', 'All'), N(avail), b.n === 'all') + '</div>' +
      (kind !== 'mock' ? '<div class="ops two sm">' + opt('ord', 'seq', ic('order') + A('بالترتيب', 'In order'), null, b.ord !== 'rnd') + opt('ord', 'rnd', ic('shuffle') + A('عشوائي', 'Shuffled'), null, b.ord === 'rnd') + '</div>' : '') + '</section>';
    h += '</div><div class="bgo"><span><b>' + N(n) + ' ' + A('سؤال', 'questions') + '</b><small>' + (b.m === 'timed' ? A('نمط الامتحان · ', 'Timed · ') + n + ' ' + A('دقيقة', 'min') : A('نمط التعلّم', 'Tutor mode')) + '</small></span>' +
      '<button class="btn gold big" data-act="bstart" data-k="' + kind + '" data-i="' + esc(id || '') + '"' + (n ? '' : ' disabled') + '>' + ic('play') + A('ابدأ', 'Start') + '</button></div></div>';
    return h;
  }

  /* ---------- RUNNER (owner: «questions area looks bad») ---------- */
  var T = null;
  function fmt(ms) { var s = Math.round(ms / 1000), m = Math.floor(s / 60); return m + ':' + ('0' + (s % 60)).slice(-2); }
  function tick() {
    if (!T || !T.timed || T.review) return;
    var rem = Math.max(0, T.endAt - Date.now()), el = document.getElementById('tmr');
    if (el) { el.innerHTML = ic('timer') + fmt(rem); el.classList.toggle('low', rem < 60000); }
    if (rem <= 0) { clearInterval(T.timer); ACT.finish(); }
  }
  function startTest(kind, id, list, tutor) {
    if (!list.length) return;
    T = { kind: kind, id: id, list: list, i: 0, answers: {}, pick: {}, tutor: tutor, timed: !tutor, started: Date.now() };
    if (T.timed) { T.endAt = Date.now() + list.length * 60000; T.timer = setInterval(tick, 1000); }
    location.hash = 'q';
  }
  function runner() {
    if (!T) { go('home'); return; }
    document.body.classList.add('running');
    $('#ph').innerHTML = '';
    var g = T.list[T.i], q = Q[g], a = T.answers[g];
    var reveal = T.review || (T.tutor && a != null), pk = T.tutor ? T.pick[g] : a, H = hlOf(g), HL = hlOn(), lv = level(q);
    var h = '<div class="qr"><div class="qtop"><button class="qb" data-act="quit" aria-label="' + A('إنهاء', 'Quit') + '">' + ic('x') + '</button>' +
      '<span class="qtt"><b dir="auto">' + esc(T.review ? A('مراجعة: ', 'Review: ') + setName(T.kind, T.id) : setName(T.kind, T.id)) + '</b><small>' + A('سؤال ', 'Question ') + (T.i + 1) + A(' من ', ' of ') + T.list.length + '</small></span>' +
      (T.timed && !T.review ? '<span class="tmr" id="tmr">' + ic('timer') + fmt(Math.max(0, T.endAt - Date.now())) + '</span>' : '') +
      '<button class="qb' + (HL ? ' on' : '') + '" data-act="hlmode" aria-label="' + A('قلم التظليل', 'Highlighter') + '" aria-pressed="' + HL + '">' + ic('marker') + '</button>' +
      '<button class="qb" data-act="qmap" aria-label="' + A('خريطة الأسئلة', 'Question map') + '">' + ic('grid') + '</button></div>' +
      '<i class="qprog"><i style="width:' + Math.round(100 * (T.i + 1) / T.list.length) + '%"></i></i>';
    h += '<div class="qpanel"><article class="qcard"><div class="qchips"><span class="qn">' + (T.i + 1) + '</span><span class="chip">' + ic((SUBM[q.s] || [])[1] || 'layers') + '<span dir="ltr">' + esc(subName(q.s)) + '</span></span>' +
      '<span class="chip lv l' + lv + '">' + A(LVN[lv][0], LVN[lv][1]) + '</span>' + ((q.x || []).length > 1 ? '<span class="chip">' + ic('layers') + A('تكرر في ' + q.x.length + ' امتحانات', 'In ' + q.x.length + ' papers') + '</span>' : '') + '</div>' +
      '<p class="qtext hla' + (HL ? ' hlon' : '') + '" data-hk="q" dir="auto">' + markText(q.q, H.q) + '</p>';
    if (q.img) h += '<img class="qimg" src="' + esc(q.img) + '" alt="" decoding="async">';
    h += '<div class="opts">';
    q.o.forEach(function (op, k) {
      var cls = '';
      if (reveal) { if (k === q.a) cls = ' right'; else if (k === a) cls = ' wrong'; else cls = ' dim'; }
      else if (pk === k) cls = ' sel';
      h += '<button class="opt' + cls + '" data-opt="' + k + '"' + (reveal ? ' disabled' : '') + '><span class="k">' + String.fromCharCode(65 + k) + '</span><span class="ot" dir="auto">' + esc(op) + '</span>' +
        (reveal && (k === q.a || k === a) ? '<span class="m">' + ic(k === q.a ? 'check' : 'cross') + '</span>' : '') + '</button>';
    });
    h += '</div>';
    if (reveal) {
      var ok = a === q.a;
      h += '<section class="exp ' + (a == null ? 'skip' : ok ? 'ok' : 'bad') + '"><h3>' + ic(a == null ? 'info' : ok ? 'check' : 'cross') + '<span>' + (a == null ? A('لم تُجب · الإجابة الصحيحة ', 'Not answered · correct answer ') + String.fromCharCode(65 + q.a) : ok ? A('إجابة صحيحة', 'Correct') : A('الإجابة الصحيحة ', 'Correct answer ') + String.fromCharCode(65 + q.a)) + '</span></h3>' +
        '<p class="hla' + (HL ? ' hlon' : '') + '" data-hk="e" dir="auto">' + (q.e ? markText(q.e, H.e) : esc(A('لا يوجد شرح لهذا السؤال.', 'No explanation for this question.'))) + '</p></section>';
    }
    h += '</article></div>';
    var last = T.i >= T.list.length - 1, needSubmit = T.tutor && !T.review && a == null;
    h += '<div class="rbar"><button class="rb mk' + (markOn(g) ? ' on' : '') + '" data-act="mark" aria-label="' + A('المفضلة', 'Favourite') + '" aria-pressed="' + markOn(g) + '">' + ic('mark') + '<span>' + A('المفضلة', 'Favourite') + '</span></button>' +
      '<button class="rb" data-act="prev"' + (T.i === 0 ? ' disabled' : '') + ' aria-label="' + A('السابق', 'Previous') + '">' + ic('back', 'fl') + '</button>' +
      (needSubmit ? '<button class="rb pri" data-act="submit"' + (pk == null ? ' disabled' : '') + '>' + ic('check') + '<span>' + A('تأكيد الإجابة', 'Submit') + '</span></button>' +
          '<button class="rb" data-act="' + (last ? 'finish' : 'next') + '" aria-label="' + (last ? A('إنهاء', 'Finish') : A('التالي', 'Next')) + '">' + ic(last ? 'flag' : 'fwd', last ? '' : 'fl') + '</button>'
        : last ? '<button class="rb pri" data-act="finish">' + ic('flag') + '<span>' + (T.review ? A('انتهت المراجعة', 'End review') : A('إنهاء وعرض النتيجة', 'Finish')) + '</span></button>'
          : '<button class="rb pri" data-act="next"><span>' + A('التالي', 'Next') + '</span>' + ic('fwd', 'fl') + '</button>') + '</div></div>';
    $('#v').innerHTML = h;
    var p = $('.qpanel'); if (p) p.scrollTop = 0;
  }
  function choose(k) {
    if (!T || T.review) return;
    var g = T.list[T.i];
    if (T.tutor) { if (T.answers[g] != null) return; T.pick[g] = k; } else T.answers[g] = k;
    var pk = T.tutor ? T.pick[g] : T.answers[g];
    $$('.opt').forEach(function (b) { b.classList.toggle('sel', +b.dataset.opt === pk); });
    var sb = $('[data-act="submit"]'); if (sb) sb.disabled = false;
  }
  function submit() {
    var g = T.list[T.i], q = Q[g], k = T.pick[g];
    if (k == null || T.answers[g] != null) return;
    T.answers[g] = k; record(g, k, k === q.a); runner();
  }
  function mapSheet() {
    var s = '<h2 class="sh-t">' + ic('grid') + A('خريطة الأسئلة', 'Question map') + '</h2><div class="mapk"><span><i class="a"></i>' + A('مُجاب', 'Answered') + '</span>' + (T.tutor || T.review ? '<span><i class="ok"></i>' + A('صحيح', 'Right') + '</span><span><i class="bad"></i>' + A('خطأ', 'Wrong') + '</span>' : '') + '<span><i class="mk"></i>' + A('المفضلة', 'Favourite') + '</span></div><div class="map">';
    var m = marks();
    T.list.forEach(function (g, i) {
      var a = T.answers[g], c = a == null ? '' : (T.tutor || T.review) ? (a === Q[g].a ? ' ok' : ' bad') : ' a';
      s += '<button class="' + c + (i === T.i ? ' cur' : '') + (m[g] ? ' mk' : '') + '" data-act="jump" data-i="' + i + '">' + (i + 1) + '</button>';
    });
    sheet(s + '</div>' + (!T.review ? '<button class="btn gold wide" data-act="finish">' + ic('flag') + A('إنهاء وعرض النتيجة', 'Finish and see the result') + '</button>' : ''));
  }

  /* ---- highlighter: offsets in the plain text of the question (q) and the explanation (e), per question ---- */
  function hlOn() { return !!get('hlon', false); }
  function hlOf(g) { var all = get('hl', {}), h = all[g] || {}; return { q: h.q || [], e: h.e || [] }; }
  function hlSave(g, k, list) { var all = get('hl', {}); all[g] = all[g] || {}; all[g][k] = list; if (!list.length) delete all[g][k]; if (!all[g].q && !all[g].e) delete all[g]; put('hl', all); }
  function hlMerge(list) {
    list = list.filter(function (r) { return r[1] > r[0]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = []; list.forEach(function (r) { var l = out[out.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else out.push([r[0], r[1]]); });
    return out;
  }
  function markText(t, list) {
    t = String(t == null ? '' : t); var h = '', at = 0;
    hlMerge(list || []).forEach(function (r) { var a = Math.max(at, Math.min(r[0], t.length)), b = Math.min(r[1], t.length); if (b <= a) return;
      h += esc(t.slice(at, a)) + '<mark class="hl" data-a="' + a + '" data-b="' + b + '">' + esc(t.slice(a, b)) + '</mark>'; at = b; });
    return h + esc(t.slice(at));
  }
  function hlTake() {
    if (!T || !hlOn()) return false;
    var sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
    var r = sel.getRangeAt(0), box = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentNode).closest('.hla');
    if (!box) return false;
    var pre = document.createRange(); pre.selectNodeContents(box); pre.setEnd(r.startContainer, r.startOffset);
    var a = pre.toString().length, b = a + r.toString().length, txt = box.textContent;
    while (a < b && /\s/.test(txt[a])) a++; while (b > a && /\s/.test(txt[b - 1])) b--;
    if (b <= a) return false;
    var g = T.list[T.i], k = box.dataset.hk, H = hlOf(g), q = Q[g], list = hlMerge(H[k].concat([[a, b]]));
    hlSave(g, k, list); sel.removeAllRanges(); box.innerHTML = markText(k === 'q' ? q.q : q.e, list);
    return true;
  }
  var hlT = 0;
  document.addEventListener('selectionchange', function () { clearTimeout(hlT); if (T && hlOn()) hlT = setTimeout(hlTake, 650); });
  ['mouseup', 'touchend'].forEach(function (ev) { document.addEventListener(ev, function () { if (T && hlOn()) setTimeout(function () { clearTimeout(hlT); hlTake(); }, 30); }); });
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('mark.hl'); if (!m || !T || !hlOn()) return;
    var sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
    var box = m.closest('.hla'), g = T.list[T.i], k = box.dataset.hk, q = Q[g], a = +m.dataset.a, b = +m.dataset.b;
    var list = hlOf(g)[k].filter(function (r) { return r[1] <= a || r[0] >= b; });
    hlSave(g, k, list); box.innerHTML = markText(k === 'q' ? q.q : q.e, list);
  });

  /* ---------- finish, result, review ---------- */
  function bumpStreak() {
    var today = new Date().toDateString(), st = get('streak', { d: '', n: 0 });
    if (st.d === today) return;
    var y = new Date(Date.now() - 864e5).toDateString();
    st.n = st.d === y ? st.n + 1 : 1; st.d = today; put('streak', st);
  }
  function finish() {
    if (T.timer) clearInterval(T.timer);
    if (T.review) { var L = get('last', null); T = null; go(L && L.route ? L.route : 'home'); return; }
    if (T.timed) T.list.forEach(function (g) { var a = T.answers[g]; if (a != null) record(g, a, a === Q[g].a); });
    var total = T.list.length, ans = 0, cor = 0;
    T.list.forEach(function (g) { var a = T.answers[g]; if (a != null) { ans++; if (a === Q[g].a) cor++; } });
    var pct = ans ? Math.round(100 * cor / ans) : 0, rt = 'result/' + pct + '/' + cor + '/' + ans + '/' + total;
    var tests = get('tests', []); tests.unshift({ kind: T.kind, id: T.id, n: total, ans: ans, cor: cor, pct: pct, t: Date.now(), ms: Date.now() - T.started }); put('tests', tests.slice(0, 50));
    put('last', { kind: T.kind, id: T.id, list: T.list, answers: T.answers, tutor: T.tutor, route: rt });
    bumpStreak(); T = null; location.hash = rt;
  }
  function result() {
    var r = route(), pct = +r[1] || 0, cor = +r[2] || 0, ans = +r[3] || 0, total = +r[4] || 0, L = get('last', null);
    pageHead(A('النتيجة', 'Result'), L ? setName(L.kind, L.id) : '');
    var bs = {};
    if (L) L.list.forEach(function (g) { var a = L.answers[g]; if (a != null && Q[g]) { var s = Q[g].s; bs[s] = bs[s] || [0, 0]; bs[s][0]++; if (a === Q[g].a) bs[s][1]++; } });
    var wrong = L ? L.list.filter(function (g) { var a = L.answers[g]; return a != null && Q[g] && a !== Q[g].a; }).length : 0;
    var h = '<div class="pg res"><section class="rs"><span class="rs-rg">' + ring(pct, 132, 11) + '<b>' + pct + '%</b><small>' + A('صحيح', 'correct') + '</small></span>' +
      '<div class="rs-g"><span class="ok"><b>' + cor + '</b><small>' + A('صحيح', 'Correct') + '</small></span><span class="bad"><b>' + (ans - cor) + '</b><small>' + A('خطأ', 'Wrong') + '</small></span><span><b>' + (total - ans) + '</b><small>' + A('متروك', 'Skipped') + '</small></span></div>' +
      '<p class="rs-m">' + (pct >= 75 ? A('أداء ممتاز، واصل!', 'Excellent, keep going!') : pct >= 60 ? A('أداء جيد، راجع أخطاءك.', 'Good — review your mistakes.') : A('راجع الأخطاء وأعد المحاولة.', 'Review the mistakes and try again.')) + '</p></section>';
    if (L) h += '<div class="row wrap"><button class="btn gold" data-act="review">' + ic('book') + A('مراجعة الإجابات', 'Review answers') + '</button>' + (wrong ? '<button class="btn ghost" data-act="review" data-w="1">' + ic('target') + A('الأخطاء فقط', 'Mistakes only') + ' (' + wrong + ')</button>' : '') + '</div>';
    if (Object.keys(bs).length) h += '<section class="card"><h2 class="ch">' + A('حسب المادة', 'By subject') + '</h2>' + Object.keys(bs).map(function (s) {
      var p = Math.round(100 * bs[s][1] / bs[s][0]);
      return '<div class="br"><span class="br-n" dir="ltr">' + esc(subName(s)) + '</span><i class="br-t"><i class="' + (p >= 60 ? 'ok' : 'bad') + '" style="width:' + Math.max(3, p) + '%"></i></i><span class="br-v">' + bs[s][1] + '/' + bs[s][0] + '</span></div>';
    }).join('') + '</section>';
    return h + '<div class="row wrap"><button class="btn ghost" data-go="home">' + ic('home') + A('الرئيسية', 'Home') + '</button><button class="btn ghost" data-go="' + (L ? 'build/' + L.kind + (L.id ? '/' + encodeURIComponent(L.id) : '') : 'build/mock') + '">' + ic('sync') + A('امتحان جديد', 'New test') + '</button></div></div>';
  }

  /* ---------- PROGRESS ---------- */
  function progress() {
    pageHead(A('تقدمي', 'Progress'), A('أداؤك في كل مادة', 'Your performance in each subject'));
    var tab = get('prtab', 'sub'), tests = get('tests', []);
    var subj = subjectsList().map(function (su) { var x = subStats(su[0]); x.id = su[0]; return x; });
    var weak = subj.filter(function (x) { return x.a >= 3 && x.p < 60; }).sort(function (a, b) { return a.p - b.p; });
    var h = '<div class="pg">' + resultsCard(true) + '<div class="tabs">' + [['sub', A('حسب المادة', 'By subject'), ''], ['weak', A('نقاط الضعف', 'Weak areas'), weak.length], ['tests', A('اختباراتي', 'My tests'), tests.length]].map(function (t) {
      return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="prtab" data-t="' + t[0] + '">' + t[1] + (t[2] ? ' <i>' + t[2] + '</i>' : '') + '</button>'; }).join('') + '</div><section class="card list">';
    if (tab === 'tests') h += tests.length ? tests.slice(0, 30).map(function (t) {
        var name = setName(t.kind, t.id);
        return '<div class="lr"><span class="lr-i">' + ic('chart') + '</span><span class="lr-t"><b dir="auto">' + esc(name || t.kind) + '</b><small>' + new Date(t.t).toLocaleDateString(A('ar-EG-u-nu-latn', 'en-GB'), { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + t.ans + '/' + t.n + '</small></span><span class="lr-v ' + (t.pct >= 60 ? 'ok' : 'bad') + '">' + t.pct + '%</span></div>';
      }).join('') : '<p class="nil">' + A('لم تُنهِ أي اختبار بعد.', 'You have not finished a test yet.') + '</p>';
    else if (tab === 'weak') h += weak.length ? weak.map(function (w) {
        return '<button class="lr" data-go="build/subject/' + w.id + '"><span class="lr-i bad">' + ic('target') + '</span><span class="lr-t"><b dir="ltr">' + esc(subName(w.id)) + '</b><small>' + A(w.p + '% صحيح من ' + w.a + ' · اضغط للتدرّب', w.p + '% right of ' + w.a + ' · tap to practise') + '</small></span>' + ic('fwd', 'lr-ch fl') + '</button>';
      }).join('') : '<p class="nil">' + A('تظهر المادة هنا عندما تجيب 3 أسئلة أو أكثر منها وتكون إجاباتك الصحيحة أقل من 60%.', 'A subject shows here once you have answered 3 or more of its questions and under 60% of them are right.') + '</p>';
    else h += subj.map(function (x) {
        var col = !x.a ? '' : x.p >= 75 ? 'ok' : x.p >= 60 ? 'mid' : 'bad';
        return '<button class="lr" data-go="build/subject/' + x.id + '"><span class="lr-i">' + ic((SUBM[x.id] || [])[1] || 'layers') + '</span><span class="lr-t"><b dir="ltr">' + esc(subName(x.id)) + '</b><small>' + (x.a ? N(x.a) + ' ' + A('مجاب', 'answered') + ' · ' + x.c + ' ' + A('صحيح', 'right') : A('لم تبدأ بعد', 'Not started')) + '</small><i class="br-t"><i class="' + col + '" style="width:' + (x.a ? Math.max(3, x.p) : 0) + '%"></i></i></span><span class="lr-v ' + col + '">' + (x.a ? x.p + '%' : '—') + '</span></button>';
      }).join('');
    return h + '</section></div>';
  }

  /* ---------- FAVOURITES ---------- */
  function favourites() {
    pageHead(A('المفضلة', 'Favourites'), A('الأسئلة التي حفظتها', 'The questions you saved'));
    var m = marks(), list = Object.keys(m).map(Number).filter(function (g) { return Q[g]; });
    if (!list.length) return '<div class="pg"><section class="empty">' + ic('mark') + '<p>' + A('لم تضف أسئلة إلى المفضلة بعد. اضغط «المفضلة» أثناء حل أي سؤال لتجده هنا.', 'No favourites yet. Tap «Favourite» while answering a question to keep it here.') + '</p><span class="row"><button class="btn ghost" data-go="subjects">' + ic('layers') + A('المواد', 'Subjects') + '</button></span></section></div>';
    return '<div class="pg"><button class="btn gold wide" data-go="build/marked">' + ic('play') + A('تدرّب على المفضلة', 'Practise the favourites') + ' (' + list.length + ')</button><section class="card list">' + list.map(function (g) {
      var q = Q[g]; return '<div class="lr"><span class="lr-i">' + ic((SUBM[q.s] || [])[1] || 'layers') + '</span><span class="lr-t"><b dir="auto" class="cl2">' + esc(q.q) + '</b><small dir="ltr">' + esc(subName(q.s)) + '</small></span><button class="qb sm" data-act="unmark" data-g="' + g + '" aria-label="' + A('إزالة', 'Remove') + '">' + ic('trash') + '</button></div>';
    }).join('') + '</section></div>';
  }

  /* ---------- MORE (phones) ---------- */
  function more() {
    pageHead(A('المزيد', 'More'), '', false);
    var st = stats();
    var t = [['build/mock', 'play', A('امتحان تجريبي', 'Mock exam'), LOCKED ? A('من الأسئلة المجانية', 'Free questions') : A('200 سؤال بزمن', '200 timed')],
      ['marked', 'mark', A('المفضلة', 'Favourites'), N(st.marked) + ' ' + A('سؤال', 'questions')], ['build/incorrect', 'target', A('الأخطاء', 'Mistakes'), N(st.wrong) + ' ' + A('سؤال', 'questions')],
      ['build/unused', 'book', A('لم تُحل', 'Unused'), LOCKED ? N(Math.max(0, freeCount() - st.answered)) + ' ' + A('مجاني', 'free') : N(st.unused) + ' ' + A('سؤال', 'questions')],
      ['sub', 'crown', A('الاشتراك', 'Subscription'), LOCKED ? (reqPending() ? A('قيد المراجعة', 'Under review') : A('افتح البنك كاملًا', 'Open the whole bank')) : A('مفعّل', 'Active')], ['progress', 'chart', A('اختباراتي السابقة', 'Previous tests'), N(get('tests', []).length)]];
    return '<div class="pg"><div class="mg">' + t.map(function (x) { return '<button class="mt" data-go="' + x[0] + '"><span class="mt-i">' + ic(x[1]) + '</span><b>' + x[2] + '</b><small>' + x[3] + '</small></button>'; }).join('') + '</div>' +
      '<section class="card list">' + [['profile', 'user', A('ملفي الشخصي', 'My profile')], ['notes', 'bell', A('الإشعارات', 'Notifications')], ['settings', 'gear', A('المظهر واللغة وحجم الخط', 'Look, language and text size')]].map(function (r) {
        return '<button class="lr" data-act="' + r[0] + '"><span class="lr-i">' + ic(r[1]) + '</span><span class="lr-t"><b>' + r[2] + '</b></span>' + ic('fwd', 'lr-ch fl') + '</button>'; }).join('') + '</section></div>';
  }

  /* ================= SUBSCRIPTION through the books' system (book 'pex') ================= */
  var SBU = 'https://kgdmjeffeqfdlfnjnnek.supabase.co', SBK = 'sb_publishable_aUgkKc4QpItV4yKKViVFCg_dipnUdDl', BOOK = 'pex';
  var BANK = { acc: '4674587', name: 'سعاد عبدالكريم' };
  var PLANS = [{ id: 'm1', ar: 'شهر', en: '1 month', price: 15000 }, { id: 'month', ar: '3 أشهر', en: '3 months', price: 30000 }, { id: 'year', ar: 'سنة كاملة', en: 'One year', price: 50000 }, { id: 'life', ar: 'مدى الحياة', en: 'Lifetime', price: 100000 }];
  function plan(id) { if (id === 'device') return { id: 'device', ar: 'ربط جهاز', en: 'Link a device', price: 0 }; return PLANS.filter(function (p) { return p.id === id; })[0] || PLANS[0]; }
  function money(n) { return N(n) + A(' ج.س', ' SDG'); }
  function rpc(name, args) {
    return fetch(SBU + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {} return r.ok ? { data: d } : { error: d || { message: 'http ' + r.status } }; }); });
  }
  var DEV = get('sdev', '');
  if (!/^[0-9a-f]{32}$/.test(DEV)) { var rb = new Uint8Array(16); try { crypto.getRandomValues(rb); } catch (e) { for (var ri = 0; ri < 16; ri++) rb[ri] = Math.floor(Math.random() * 256); } DEV = Array.prototype.map.call(rb, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); put('sdev', DEV); }
  function kindOf() { var ua = navigator.userAgent; return (/Android|iPhone|iPod|iPad|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) ? 'phone' : 'computer'; }
  function labelOf() { var ua = navigator.userAgent; if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad'; if (/iPhone/.test(ua)) return 'iPhone'; if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet'; if (/Windows/.test(ua)) return 'Windows computer'; if (/Mac/.test(ua)) return 'Mac'; if (/Linux/.test(ua)) return 'Linux computer'; return 'Device'; }
  var REQ = get('req', null), PAY = { plan: get('plan2', 'year'), file: null, busy: false, edit: false };
  var PKEY = '', SMRA_PENDING = false;
  function reqPending() { return !!(REQ && REQ.status === 'pending'); }
  function fdate(t) { try { return new Date(t).toLocaleDateString(A('ar-EG-u-nu-latn', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function ago(at) {
    var m = Math.max(1, Math.round((Date.now() - new Date(at)) / 60000));
    return m < 60 ? A('قبل ' + m + ' دقيقة', m + ' min ago') : m < 1440 ? A('قبل ' + Math.round(m / 60) + ' ساعة', Math.round(m / 60) + ' h ago') : fdate(at);
  }
  function adopt(d) {
    put('k', d.key); put('exp', d.exp || null); put('plan', d.plan || null); if (d.name) put('sname', d.name);
    put('ended', null); put('wassub', 1); REQ = null; put('req', null);
    if (OPEN_BY !== 'obs') return unlock(d.key, 'obs').then(function (ok) { if (ok) toast(A('فُتح بنك الأسئلة كاملًا', 'The whole question bank is open')); });
    if (/^(sub|home)$/.test(route()[0] || 'home')) render();
    return Promise.resolve(true);
  }
  function relock() {
    put('k', null); put('ended', 1);
    if (OPEN_BY === 'obs') { OPEN_BY = ''; if (PKEY) { unlock(PKEY, 'smra'); return; } if (window.EXAM_SAMPLE) setData(window.EXAM_SAMPLE); LOCKED = true; T = null; render(); }
  }
  var POLLING = false;
  function poll() {
    if (POLLING || navigator.onLine === false) return Promise.resolve();
    if (OPEN_BY && OPEN_BY !== 'obs' && !get('k', '')) return Promise.resolve();
    POLLING = true;
    var done = function () { POLLING = false; };
    if (get('k', '')) return rpc('obs_check', { p_dev: DEV }).then(function (r) {
      var d = r.data; done(); if (r.error || !d) return;
      if (d.ok && d.key) { if (d.key !== get('k', '') || OPEN_BY !== 'obs') return adopt(d); put('exp', d.exp || null); put('plan', d.plan || null); if (d.name) put('sname', d.name); return; }
      if (/^(none|off|expired)$/.test(d.reason || '')) relock();
    }, done);
    return rpc('obs_request_status', { p_dev: DEV, p_kind: kindOf(), p_label: labelOf(), p_book: BOOK }).then(function (r) {
      var d = r.data; if (r.error || !d || !d.ok) { done(); return; }
      if (d.active) return rpc('obs_check', { p_dev: DEV }).then(function (q) { done(); if (q.data && q.data.ok && q.data.key) return adopt(q.data); }, done);
      done();
      var was = JSON.stringify(REQ);
      REQ = d.status === 'none' || d.status === 'cancelled' ? null : { status: d.status, plan: d.plan, t: d.created, reason: d.reason };
      put('req', REQ);
      if (JSON.stringify(REQ) !== was && /^(sub|home|subjects|exams|more)$/.test(route()[0] || 'home')) render();
    }, done);
  }
  setInterval(function () { if (!document.hidden && (reqPending() || route()[0] === 'sub')) poll(); }, 45000);
  setInterval(function () { if (!document.hidden) poll(); }, 600000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
  window.addEventListener('online', function () { poll(); });

  function subPage() {
    pageHead(A('الاشتراك', 'Subscription'), A('افتح ' + N(ntotal()) + ' سؤال مع الشرح', 'Open all ' + N(ntotal()) + ' questions with explanations'));
    var h = '<div class="pg sub">', ex = get('exp', null), pl = get('plan', null), pend = reqPending();
    if (!LOCKED) {
      h += '<section class="sbx ok"><h3>' + ic('crown') + A('اشتراكك مفعّل', 'Your subscription is active') + '</h3><p>' + (OPEN_BY === 'smra' ? A('مفتوح بحسابك في منصة SMRA.', 'Open through your SMRA account.') :
        (pl ? A('الخطة: ', 'Plan: ') + A(plan(pl).ar, plan(pl).en) + ' · ' : '') + (ex ? A('ينتهي في ', 'Ends on ') + fdate(ex) : A('بلا تاريخ انتهاء', 'No end date'))) + '</p>' +
        (OPEN_BY === 'obs' ? '<p class="mu">' + A('اشتراكك يفتح هاتفك وجهازك اللوحي وحاسوبك.', 'Your subscription opens your phone, tablet and computer.') + '</p><button class="btn ghost" data-act="pairnew">' + ic('link') + A('أضف جهازًا آخر', 'Add another device') + '</button><div id="prBox"></div>' : '') + '</section>';
      if (OPEN_BY !== 'obs' || !ex) return h + '</div>';
    }
    if (LOCKED && get('ended', 0)) h += '<section class="sbx"><h3>' + ic('lock') + A('انتهى اشتراكك', 'Your subscription has ended') + '</h3><p>' + A('إجاباتك ومفضلتك محفوظة، وتعود كما هي عند التجديد. الأسئلة المجانية ما زالت مفتوحة.', 'Your answers and favourites are kept and come back when you renew. The free questions stay open.') + '</p></section>';
    if (pend) h += '<section class="sbx wait"><h3>' + ic('timer') + A('طلبك قيد المراجعة', 'Your request is under review') + '</h3><p>' + (REQ.plan === 'device' ? A('طلب ربط هذا الجهاز', 'Request to link this device') : A('الخطة: ', 'Plan: ') + A(plan(REQ.plan).ar, plan(REQ.plan).en)) + (REQ.t ? ' · ' + A('أُرسل ', 'sent ') + ago(REQ.t) : '') + '</p>' +
      '<p class="mu">' + A('بعد موافقة الإدارة يُفتح البنك كاملًا على هذا الجهاز تلقائيًا، بلا كود.', 'Once the team approves it, the whole bank opens on this device by itself, with no code.') + '</p>' +
      '<span class="row wrap">' + (REQ.plan !== 'device' ? '<button class="btn ghost" data-act="reqedit">' + ic('pen') + A('تعديل الطلب', 'Edit the request') + '</button>' : '') + '<button class="btn ghost" data-act="repoll">' + ic('sync') + A('تحديث الحالة', 'Refresh') + '</button><button class="btn ghost bad" data-act="reqcancel">' + ic('trash') + A('إلغاء الطلب', 'Cancel the request') + '</button></span><p class="mu" id="rqMsg" role="status"></p></section>';
    if (!pend && REQ && REQ.status === 'rejected') h += '<section class="sbx bad"><h3>' + ic('info') + A('لم يُقبل طلبك', 'Your request was not accepted') + '</h3><p>' + esc(REQ.reason || A('راجع بيانات التحويل ثم أرسل الطلب من جديد.', 'Check the transfer details and send the request again.')) + '</p></section>';
    if (SMRA_PENDING && LOCKED) h += '<section class="sbx wait"><h3>' + ic('timer') + A('إيصالك في منصة SMRA قيد المراجعة', 'Your SMRA receipt is under review') + '</h3><p class="mu">' + A('يُفتح البنك تلقائيًا بعد الموافقة.', 'The bank opens by itself once it is approved.') + '</p></section>';
    if (LOCKED) h += '<section class="sbx fr"><h3>' + ic('book') + A('النسخة المجانية', 'Free version') + '</h3><ul><li>' + ic('check') + A(N(freeCount()) + ' سؤالًا مع الشرح من كل المواد', N(freeCount()) + ' questions with explanations from every subject') + '</li>' +
      (freeExams().length ? '<li>' + ic('check') + A('امتحانات كاملة مجانية: ', 'Whole free papers: ') + freeExams().map(function (x) { return '<bdi dir="ltr">' + esc(shortTitle(x.title, x.group)) + '</bdi>'; }).join(A('، ', ', ')) + '</li>' : '') +
      '<li>' + ic('check') + A('الامتحان التجريبي وتقييم التقدم على الأسئلة المجانية', 'The mock exam and progress on the free questions') + '</li></ul></section>';
    if (!pend) {
      h += '<h2 class="sh2">' + (LOCKED ? A('اختر خطة الاشتراك', 'Choose a plan') : A('تجديد الاشتراك', 'Renew')) + '</h2><div class="plans">' + PLANS.map(function (p) {
        return '<button class="pln' + (PAY.plan === p.id ? ' on' : '') + '" data-act="plan" data-p="' + p.id + '" aria-pressed="' + (PAY.plan === p.id) + '"><i></i><span>' + A(p.ar, p.en) + '</span><b dir="ltr">' + money(p.price) + '</b></button>';
      }).join('') + '</div><ul class="inc"><li>' + ic('check') + A(N(ntotal()) + ' سؤال من الدورات السابقة والبنك والشيتات والفقيري', N(ntotal()) + ' questions from past papers, the pool, sheets and Fageery') + '</li><li>' + ic('check') + A('الشرح لكل سؤال، والامتحان التجريبي، وتقييم التقدم', 'An explanation for every question, the mock exam and progress') + '</li><li>' + ic('check') + A('حتى 3 أجهزة: هاتف وجهاز لوحي وحاسوب', 'Up to 3 devices: phone, tablet and computer') + '</li></ul>' +
        '<button class="btn gold big wide" data-go="pay">' + ic('crown') + A('اشترك الآن', 'Subscribe now') + '</button>';
    }
    if (LOCKED) h += '<section class="sbx frm"><h3>' + ic('link') + A('مشترك على جهاز آخر؟', 'Subscribed on another device?') + '</h3><p class="mu">' + A('في جهازك المشترك افتح «الاشتراك» واضغط «أضف جهازًا آخر»، ثم اكتب هنا رقم الربط الذي يظهر هناك.', 'On your subscribed device open «Subscription» and tap «Add another device», then type the link number shown there.') + '</p>' +
      '<label class="fld"><span>' + A('رقم الربط', 'Link number') + '</span><input id="dvPin" type="tel" maxlength="9" dir="ltr" inputmode="numeric" placeholder="0000 0000" autocomplete="one-time-code"></label><button class="btn ghost" data-act="pairuse">' + ic('link') + A('ربط هذا الجهاز', 'Link this device') + '</button><p class="mu" id="pnMsg" role="status"></p>' +
      '<details><summary>' + A('لا أستطيع الوصول إلى جهازي المشترك', 'I cannot reach my subscribed device') + '</summary><p class="mu">' + A('اكتب اسمك ورقم الهاتف الذي اشتركت به، وسيُربط هذا الجهاز بعد موافقة الإدارة.', 'Write your name and the phone number you subscribed with; this device is linked once the team approves.') + '</p>' +
      '<label class="fld"><span>' + A('الاسم', 'Name') + '</span><input id="dvN" type="text" maxlength="60" value="' + esc(myName()) + '" dir="auto"></label><label class="fld"><span>' + A('رقم هاتف الاشتراك', 'Subscription phone number') + '</span><input id="dvP" type="tel" maxlength="20" value="' + esc(get('tel', '') || (ME && ME.phone) || '') + '" dir="ltr" inputmode="tel" placeholder="09XXXXXXXX"></label>' +
      '<button class="btn ghost" data-act="adddev">' + A('إرسال طلب الربط', 'Send the link request') + '</button><p class="mu" id="dvMsg" role="status"></p></details></section>';
    return h + '</div>';
  }
  function myName() { return get('rname', '') || (ME && ME.name) || get('sname', '') || ''; }
  function payPage() {
    var ED = PAY.edit && reqPending(), p = plan(PAY.plan), uid = DEV.slice(0, 10).toUpperCase();
    if (!ED) PAY.edit = false;
    if (reqPending() && !ED) { go('sub'); return ''; }
    pageHead(ED ? A('تعديل الطلب', 'Edit the request') : A('إكمال الاشتراك', 'Complete the subscription'), A(p.ar, p.en) + ' · ' + money(p.price));
    var h = '<div class="pg sub"><div class="plans">' + PLANS.map(function (q) {
      return '<button class="pln' + (PAY.plan === q.id ? ' on' : '') + '" data-act="plan2" data-p="' + q.id + '" aria-pressed="' + (PAY.plan === q.id) + '"><i></i><span>' + A(q.ar, q.en) + '</span><b dir="ltr">' + money(q.price) + '</b></button>'; }).join('') + '</div>';
    h += '<section class="sbx"><h3>' + ic('sync') + A('١. حوّل المبلغ عبر بنكك', '1. Transfer the amount with Bankak') + '</h3><div class="acc"><span>' + A('رقم الحساب', 'Account number') + '</span><b dir="ltr">' + BANK.acc + '</b><button class="btn ghost sm" data-act="copy" data-c="' + BANK.acc + '">' + ic('copy') + A('نسخ', 'Copy') + '</button></div>' +
      '<div class="acc"><span>' + A('اسم الحساب', 'Account name') + '</span><b>' + BANK.name + '</b></div><div class="acc"><span>' + A('المبلغ', 'Amount') + '</span><b dir="ltr">' + money(p.price) + '</b></div></section>';
    h += '<section class="sbx frm"><h3>' + ic('user') + A('٢. أرسل بياناتك', '2. Send your details') + '</h3>' +
      '<label class="upl" id="rcL">' + ic('up') + '<span id="rcT">' + (PAY.file ? '✓ ' + esc(PAY.file.name) : ED ? A('الإيصال المرسل محفوظ · اضغط لتغييره', 'The receipt you sent is kept · tap to change it') : A('صورة الإيصال (اختياري) · صورة أو PDF', 'Receipt (optional) · picture or PDF')) + '</span><input id="rcF" type="file" accept="image/*,application/pdf" hidden></label>' +
      '<label class="fld"><span>' + A('الاسم', 'Name') + '</span><input id="pyN" type="text" maxlength="60" value="' + esc(myName()) + '" dir="auto" autocomplete="name"></label>' +
      '<label class="fld"><span>' + A('رقم الهاتف', 'Phone number') + '</span><input id="pyP" type="tel" maxlength="20" value="' + esc(get('tel', '') || (ME && ME.phone) || '') + '" dir="ltr" inputmode="tel" placeholder="09XXXXXXXX" autocomplete="tel"></label>' +
      '<label class="fld"><span>' + A('رقم المستخدم', 'User number') + '</span><input type="text" value="' + uid + '" readonly dir="ltr"></label>' +
      '<label class="fld"><span>' + A('ملاحظة (اختياري)', 'Note (optional)') + '</span><textarea id="pyC" maxlength="500" rows="2" dir="auto"></textarea></label></section>' +
      '<button class="btn gold big wide" id="pyGo" data-act="send">' + ic('check') + (ED ? A('حفظ التعديل', 'Save the change') : A('إرسال طلب الاشتراك', 'Send the subscription request')) + '</button>' +
      '<p class="mu c" id="pyMsg" role="status">' + A('يُراجع طلبك في إدارة Master Review، ويُفتح البنك على هذا الجهاز تلقائيًا بعد الموافقة.', 'The Master Review team reviews your request; the bank opens on this device by itself once approved.') + '</p></div>';
    setTimeout(function () {
      var f = $('#rcF'); if (!f) return;
      f.onchange = function () {
        var fl = f.files[0], Tt = $('#rcT'); if (!fl) return; PAY.file = null;
        function done(mime, b64) { if (b64.length > 2000000) { Tt.textContent = A('الملف كبير جدًا. اختر صورة أصغر.', 'The file is too big. Choose a smaller picture.'); return; } PAY.file = { mime: mime, data: b64, name: fl.name }; Tt.textContent = '✓ ' + fl.name; }
        if (fl.type === 'application/pdf') { if (fl.size > 1400000) { Tt.textContent = A('ملف PDF كبير جدًا (الحد 1.4 ميغابايت). أرسل صورة بدلًا منه.', 'The PDF is too big (1.4 MB at most). Send a picture instead.'); return; } var fr = new FileReader(); fr.onload = function () { done('application/pdf', String(fr.result).split(',')[1] || ''); }; fr.readAsDataURL(fl); return; }
        var im = new Image(); im.onload = function () { var s = Math.min(1, 1500 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); done('image/jpeg', c.toDataURL('image/jpeg', 0.72).split(',')[1]); };
        im.onerror = function () { Tt.textContent = A('تعذّر قراءة الصورة. اختر صورة أخرى.', 'The picture could not be read. Choose another.'); }; im.src = URL.createObjectURL(fl);
      };
    }, 0);
    return h;
  }

  /* ---------- sheets, toast ---------- */
  function sheet(html) { var s = $('#sheet'); s.innerHTML = '<div class="sh-bg" data-act="shclose"></div><div class="sh-box" role="dialog"><i class="sh-grip"></i><button type="button" class="sh-x" data-act="shclose" aria-label="' + A('إغلاق', 'Close') + '">' + ic('x') + '</button>' + html + '</div>'; s.hidden = false; }
  function closeSheet() { $('#sheet').hidden = true; }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast._); toast._ = setTimeout(function () { t.hidden = true; }, Math.max(2000, String(m).length * 50)); }
  function settings() {
    var fs = D.dataset.fs, thm = get2('ish-theme', 'light');
    sheet('<h2 class="sh-t">' + ic('gear') + A('الإعدادات', 'Settings') + '</h2>' +
      '<p class="sh-l">' + A('المظهر', 'Look') + '</p><div class="seg">' + [['light', A('نهار', 'Day'), 'sun'], ['dark', A('ليل', 'Night'), 'moon'], ['eye', A('راحة العين', 'Eye comfort'), 'eye']].map(function (x) { return '<button class="' + (thm === x[0] ? 'on' : '') + '" data-thm="' + x[0] + '">' + ic(x[2]) + x[1] + '</button>'; }).join('') + '</div>' +
      '<p class="sh-l">' + A('حجم الخط', 'Text size') + '</p><div class="seg">' + [['s', A('صغير', 'Small')], ['n', A('عادي', 'Normal')], ['l', A('كبير', 'Large')]].map(function (x) { return '<button class="' + (fs === x[0] ? 'on' : '') + '" data-fs="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<p class="sh-l">' + A('اللغة', 'Language') + '</p><div class="seg">' + [['ar', 'العربية'], ['en', 'English']].map(function (x) { return '<button class="' + (D.lang === x[0] ? 'on' : '') + '" data-lang="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>');
  }

  /* ---------- profile, notifications (from the SMRA platform) ---------- */
  var ME = null, NOTES = null, PHOTO = '', SAVING = false;
  function avatar() {
    if (ME && ME.photo) return '<img src="' + esc(ME.photo) + '" alt="">';
    var n = ME && ME.name ? ME.name.trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase() : '';
    return n ? '<b>' + esc(n) + '</b>' : ic('user');
  }
  function seenAt() { return get2('ex-nseen', ''); }
  function unread() { var s = seenAt(); return (NOTES || []).filter(function (n) { return String(n.at) > s; }).length; }
  function soundOn() { return !get2('ex-snd-off', 0); }
  var AC = null;
  document.addEventListener('pointerdown', function () { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }, { passive: true });
  function chime() {
    if (!soundOn() || !AC) return;
    try { var t = AC.currentTime; [784, 1047, 1319].forEach(function (f, i) { var o = AC.createOscillator(), g = AC.createGain(), s = t + i * 0.14; o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.25, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4); o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + 0.45); });
      if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
  }
  function gotNotes(list) {
    var first = NOTES === null, known = {}; (NOTES || []).forEach(function (n) { known[n.id] = 1; });
    var fresh = first ? [] : list.filter(function (n) { return !known[n.id] && String(n.at) > seenAt(); });
    NOTES = list;
    if (fresh.length) { chime(); toast('🔔 ' + fresh[0].t + (fresh.length > 1 ? ' (+' + (fresh.length - 1) + ')' : '')); }
    var b = $('.bellb'); if (b) { var c = unread(), i = b.querySelector('.bdg'); if (c) { if (!i) { i = document.createElement('i'); i.className = 'bdg'; b.appendChild(i); } i.textContent = Math.min(c, 9); } else if (i) i.remove(); }
    if ($('#sheet:not([hidden]) .nlist')) notesSheet();
  }
  function notesSheet() {
    var s = seenAt(), list = NOTES || [];
    sheet('<div class="sh-h"><h2 class="sh-t">' + ic('bell') + A('الإشعارات', 'Notifications') + '</h2><button class="chip' + (soundOn() ? ' on' : '') + '" data-act="sndtog">' + A(soundOn() ? '🔔 الصوت مفعّل' : '🔕 الصوت متوقف', soundOn() ? '🔔 Sound on' : '🔕 Sound off') + '</button></div>' +
      (NOTES === null ? '<p class="nil">' + (inFrame() ? A('جارٍ التحميل…', 'Loading…') : A('تظهر الإشعارات عند فتح الامتحان من داخل منصة SMRA.', 'Notifications show when the exam is opened inside the SMRA platform.')) + '</p>' : list.length ? '<div class="nlist">' + list.map(function (n) {
        return '<button class="ni' + (String(n.at) > s ? ' new' : '') + '" data-act="nopen" data-l="' + esc(n.link) + '"><i class="ni-d"></i><span><b dir="auto">' + esc(n.t) + '</b>' + (n.b ? '<span dir="auto">' + esc(n.b) + '</span>' : '') + '<small>' + ago(n.at) + '</small></span></button>';
      }).join('') + '</div>' : '<p class="nil">' + A('لا توجد إشعارات بعد.', 'No notifications yet.') + '</p>'));
    if (list[0]) put2('ex-nseen', String(list[0].at));
    var b = $('.bellb .bdg'); if (b) b.remove();
  }
  function profileSheet() {
    var subTxt = !LOCKED ? (get('exp', null) ? A('مشترك حتى ' + fdate(get('exp', null)), 'Subscribed until ' + fdate(get('exp', null))) : A('مشترك', 'Subscribed')) : reqPending() ? A('طلبك قيد المراجعة', 'Request under review') : A('غير مشترك', 'Not subscribed');
    var rows = '<div class="pf-menu">' + [['gear', A('المظهر واللغة وحجم الخط', 'Look, language and text size'), 'settings'], ['bell', A('الإشعارات والصوت', 'Notifications and sound'), 'notes'], ['crown', A('الاشتراك', 'Subscription'), 'gosub'], ['chart', A('تقدّمي', 'My progress'), 'goprog']].map(function (r) {
      return '<button data-act="' + r[2] + '">' + ic(r[0]) + '<span>' + r[1] + '</span>' + ic('fwd', 'fl') + '</button>'; }).join('') + '</div>';
    if (!ME) {
      sheet('<div class="pf-top"><span class="av big">' + ic('user') + '</span><h2>' + (get('sname', '') ? esc(get('sname', '')) : A('مرحبًا دكتور', 'Welcome, Doctor')) + '</h2><span class="pf-sub' + (!LOCKED ? ' ok' : '') + '">' + ic(!LOCKED ? 'check' : 'crown') + subTxt + '</span>' +
        (inFrame() ? '<button class="btn ghost" data-act="signin">' + A('تسجيل الدخول في SMRA', 'Sign in to SMRA') + '</button>' : '') + '</div>' + rows);
      return;
    }
    sheet('<form class="pf" data-form="pf"><div class="pf-top"><label class="av big pf-av">' + avatar() + '<span class="pf-cam">' + ic('cam') + '</span><input type="file" accept="image/*" id="pfPhoto" hidden></label>' +
      '<h2 dir="auto">' + esc(ME.name || '') + '</h2><span class="pf-sub' + (!LOCKED ? ' ok' : '') + '">' + ic(!LOCKED ? 'check' : 'crown') + subTxt + '</span></div>' +
      '<label class="fld"><span>' + A('الاسم', 'Name') + '</span><input name="name" value="' + esc(ME.name || '') + '" maxlength="80" dir="auto" required></label>' +
      '<label class="fld"><span>' + A('رقم الهاتف', 'Phone number') + ' <em>' + ic('lock') + A('تراه الإدارة فقط', 'Seen only by the team') + '</em></span><input name="phone" value="' + esc(ME.phone || '') + '" inputmode="tel" dir="ltr" placeholder="09…"></label>' +
      '<button class="btn gold wide" type="submit">' + A('حفظ', 'Save') + '</button></form>' + rows);
    var fi = $('#pfPhoto');
    if (fi) fi.onchange = function () { var f = fi.files[0]; if (!f || !/^image\//.test(f.type)) return; var r = new FileReader(); r.onload = function () { PHOTO = r.result; var a = $('.pf-av'); if (a) a.innerHTML = '<img src="' + PHOTO + '" alt=""><span class="pf-cam">' + ic('cam') + '</span>'; }; r.readAsDataURL(f); };
  }
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.matches || !f.matches('form[data-form="pf"]')) return; e.preventDefault();
    var b = f.querySelector('button[type=submit]'); b.disabled = true; b.textContent = A('جارٍ الحفظ…', 'Saving…');
    SAVING = true; toParent({ exam: 'profile', name: f.elements.name.value, phone: f.elements.phone.value, photo: PHOTO });
    setTimeout(function () { if (SAVING) { SAVING = false; b.disabled = false; b.textContent = A('حفظ', 'Save'); toast(A('تعذّر الحفظ الآن. تأكد من الاتصال.', 'Could not save now. Check your connection.')); } }, 20000);
  });
  function inFrame() { return window.parent && window.parent !== window; }
  function toParent(m) { try { if (inFrame()) window.parent.postMessage(m, '*'); } catch (e) {} }

  /* ---------- actions ---------- */
  function bsave(kind, b) { put(kind === 'mock' ? 'bsetm' : 'bset', b); }
  var ACT = {
    settings: settings, shclose: closeSheet,
    back: function () { if (history.length > 1) history.back(); else go('home'); },
    prtab: function (el) { put('prtab', el.dataset.t); render(); },
    exgrp: function (el) { put('grp', el.dataset.g); render(); },
    profile: profileSheet, notes: function () { notesSheet(); toParent({ exam: 'notes' }); },
    sndtog: function () { put2('ex-snd-off', soundOn() ? 1 : 0); if (soundOn()) chime(); notesSheet(); },
    nopen: function (el) { closeSheet(); if (el.dataset.l) toParent({ exam: 'go', link: el.dataset.l }); },
    signin: function () { closeSheet(); toParent({ exam: 'login' }); }, goprog: function () { closeSheet(); go('progress'); }, gosub: function () { closeSheet(); go('sub'); },
    bopt: function (el) { var k = el.dataset.k, b = bset(k), o = el.dataset.o, v = el.dataset.v; b[o] = o === 'lv' ? +v : o === 'n' && v !== 'all' ? +v : v; bsave(k, b); var y = $('#main').scrollTop; render(); $('#main').scrollTop = y; },
    bstart: function (el) { var k = el.dataset.k, id = el.dataset.i || '', b = bset(k), list = pickList(k, id, b); if (!list.length) return; startTest(k, id, list, b.m !== 'timed'); },
    quit: function () {
      if (T && !T.review && Object.keys(T.answers).length && !confirm(A('إنهاء هذا الاختبار؟ تُحفظ الإجابات التي أكّدتها.', 'Quit this test? The answers you confirmed are kept.'))) return;
      if (T && T.timer) clearInterval(T.timer); var rv = T && T.review; T = null; if (rv) { var L = get('last', null); go(L && L.route ? L.route : 'home'); } else go('home');
    },
    prev: function () { if (T.i > 0) { T.i--; runner(); } },
    next: function () { if (T.i < T.list.length - 1) { T.i++; runner(); } },
    jump: function (el) { closeSheet(); T.i = +el.dataset.i; runner(); },
    qmap: function () { if (T) mapSheet(); },
    finish: function () { closeSheet(); if (!T) return; if (!T.review && T.timed) { var left = T.list.length - Object.keys(T.answers).length; if (left && !confirm(A('بقي ' + left + ' سؤال بلا إجابة. إنهاء الامتحان؟', left + ' questions are not answered. Finish the exam?'))) return; } finish(); },
    submit: submit,
    hlmode: function () { var on = !hlOn(); put('hlon', on); runner(); toast(on ? A('التظليل مفعّل: حدّد نصًا لتظليله، والمس التظليل لإزالته', 'Highlighter on: select text to highlight it; tap a highlight to remove it') : A('أُوقف التظليل', 'Highlighter off')); },
    mark: function (el) { var g = T.list[T.i]; toggleMark(g); var on = markOn(g); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); toast(on ? A('أُضيف إلى المفضلة', 'Added to favourites') : A('أُزيل من المفضلة', 'Removed from favourites')); },
    unmark: function (el) { var m = marks(); delete m[el.dataset.g]; put('mark', m); render(); },
    review: function (el) { var L = get('last', null); if (!L) return; var list = el.dataset.w ? L.list.filter(function (g) { var a = L.answers[g]; return a != null && Q[g] && a !== Q[g].a; }) : L.list.filter(function (g) { return Q[g]; }); if (!list.length) return;
      T = { kind: L.kind, id: L.id, list: list, i: 0, answers: L.answers, pick: {}, tutor: true, timed: false, review: true, started: Date.now() }; location.hash = 'q'; },
    plan: function (el) { PAY.plan = el.dataset.p; put('plan2', PAY.plan); render(); },
    plan2: function (el) { var n = $('#pyN'), p = $('#pyP'); if (n) put('rname', n.value.trim()); if (p) put('tel', p.value.trim()); PAY.plan = el.dataset.p; put('plan2', PAY.plan); render(); },
    copy: function (el) { try { navigator.clipboard.writeText(el.dataset.c); toast(A('نُسخ رقم الحساب', 'Account number copied')); } catch (e) {} },
    reqedit: function () { PAY.edit = true; PAY.file = null; if (REQ && REQ.plan && REQ.plan !== 'device') PAY.plan = REQ.plan; go('pay'); },
    repoll: function (el) { el.disabled = true; poll().then(function () { el.disabled = false; toast(A('تم التحديث', 'Updated')); }); },
    reqcancel: function (el) {
      var M = $('#rqMsg'); if (!el.dataset.sure) { el.dataset.sure = '1'; el.innerHTML = ic('trash') + A('تأكيد الإلغاء', 'Confirm cancelling'); M.textContent = A('سيُحذف الطلب والإيصال، ويمكنك إرسال طلب جديد في أي وقت.', 'The request and receipt are deleted; you can send a new request any time.'); return; }
      el.disabled = true; rpc('obs_request_cancel', { p_dev: DEV }).then(function (r) { if (r.error) { el.disabled = false; M.textContent = A('تعذّر الإلغاء. تأكد من الاتصال وحاول مرة أخرى.', 'Could not cancel. Check your connection and try again.'); return; } REQ = null; put('req', null); render(); poll(); },
        function () { el.disabled = false; M.textContent = A('تعذّر الإلغاء. تأكد من الاتصال وحاول مرة أخرى.', 'Could not cancel. Check your connection and try again.'); });
    },
    pairnew: function (el) {
      var B = $('#prBox'); if (!B) return; el.disabled = true; B.innerHTML = '<p class="mu">' + A('لحظة…', 'One moment…') + '</p>';
      rpc('obs_pair_new', { p_dev: DEV }).then(function (r) { el.disabled = false; var d = r.data; if (r.error || !d || !d.ok) { B.innerHTML = '<p class="mu">' + A('تعذّر إنشاء رقم الربط. تأكد من الاتصال وحاول مرة أخرى.', 'Could not make a link number. Check your connection and try again.') + '</p>'; return; }
        B.innerHTML = '<div class="pin" dir="ltr">' + d.pin.slice(0, 4) + ' ' + d.pin.slice(4) + '</div><p class="mu">' + A('رقم الربط صالح 10 دقائق لجهاز واحد. افتح الامتحان في الجهاز الآخر ← الاشتراك ← «مشترك على جهاز آخر؟» واكتب هذا الرقم.', 'The link number works for 10 minutes and one device. On the other device open the exam → Subscription → «Subscribed on another device?» and type it.') + '</p>'; },
        function () { el.disabled = false; B.innerHTML = '<p class="mu">' + A('تعذّر الاتصال.', 'No connection.') + '</p>'; });
    },
    pairuse: function (el) {
      var M = $('#pnMsg'), pin = digits($('#dvPin').value).replace(/[^0-9]/g, '');
      if (pin.length !== 8) { M.textContent = A('رقم الربط ثمانية أرقام.', 'The link number has eight digits.'); return; }
      el.disabled = true; M.textContent = A('جارٍ الربط…', 'Linking…');
      rpc('obs_pair_use', { p_dev: DEV, p_kind: kindOf(), p_label: labelOf(), p_pin: pin }).then(function (r) {
        var d = r.data; el.disabled = false;
        if (r.error || !d) { M.textContent = A('تعذّر الربط. تأكد من الاتصال وحاول مرة أخرى.', 'Could not link. Check your connection and try again.'); return; }
        if (d.ok) { M.textContent = A('تم الربط · جارٍ فتح البنك…', 'Linked · opening the bank…'); return rpc('obs_check', { p_dev: DEV }).then(function (q) { if (q.data && q.data.ok && q.data.key) return adopt(q.data); M.textContent = A('تم الربط. أعد فتح الامتحان.', 'Linked. Open the exam again.'); }); }
        if (d.reason === 'full') { REQ = { status: 'pending', plan: 'device', t: new Date().toISOString() }; put('req', REQ); render(); return; }
        M.textContent = d.reason === 'busy' ? A('المحاولات كثيرة الآن. حاول بعد دقيقة.', 'Too many tries now. Try again in a minute.') : A('رقم الربط غير صحيح أو انتهت مدته. اطلب رقمًا جديدًا من جهازك المشترك.', 'The link number is wrong or has expired. Ask your subscribed device for a new one.');
      }, function () { el.disabled = false; M.textContent = A('تعذّر الربط. تأكد من الاتصال وحاول مرة أخرى.', 'Could not link. Check your connection and try again.'); });
    },
    adddev: function (el) {
      var M = $('#dvMsg'), nm = $('#dvN').value.trim(), ph = digits($('#dvP').value).trim();
      if (PAY.busy) return; if (nm.length < 2) { M.textContent = A('اكتب اسمك.', 'Write your name.'); return; } if (!/^[0-9+ ]{7,20}$/.test(ph)) { M.textContent = A('اكتب رقم هاتف صحيحًا.', 'Write a valid phone number.'); return; }
      PAY.busy = true; el.disabled = true; M.textContent = A('جارٍ إرسال الطلب…', 'Sending…'); put('tel', ph);
      rpc('obs_request_submit', { p_dev: DEV, p_kind: kindOf(), p_label: labelOf(), p_name: nm, p_phone: ph, p_plan: 'device', p_comment: '', p_mime: null, p_data: null, p_book: BOOK }).then(function (r) {
        PAY.busy = false; el.disabled = false; var d = r.data;
        if (r.error || !d || (!d.ok && d.reason !== 'pending')) { M.textContent = d && d.reason === 'many' ? A('أرسلت عدة طلبات اليوم. انتظر المراجعة.', 'You sent several requests today. Please wait for the review.') : A('تعذّر الإرسال. تأكد من الاتصال وحاول مرة أخرى.', 'Could not send. Check your connection and try again.'); return; }
        REQ = { status: 'pending', plan: 'device', t: new Date().toISOString() }; put('req', REQ); render();
      }, function () { PAY.busy = false; el.disabled = false; M.textContent = A('تعذّر الإرسال. تأكد من الاتصال وحاول مرة أخرى.', 'Could not send. Check your connection and try again.'); });
    },
    send: function (el) {
      var M = $('#pyMsg'), nm = $('#pyN').value.trim(), ph = digits($('#pyP').value).trim(), ED = PAY.edit && reqPending();
      if (PAY.busy) return;
      if (nm.length < 2) { M.textContent = A('اكتب اسمك.', 'Write your name.'); return; }
      if (!/^[0-9+ ]{7,20}$/.test(ph)) { M.textContent = A('اكتب رقم هاتف صحيحًا.', 'Write a valid phone number.'); return; }
      if (navigator.onLine === false) { M.textContent = A('لا يوجد اتصال بالإنترنت. حاول مرة أخرى عند توفر الاتصال.', 'You are offline. Try again when you are connected.'); return; }
      PAY.busy = true; el.disabled = true; M.textContent = ED ? A('جارٍ حفظ التعديل…', 'Saving…') : A('جارٍ إرسال الطلب…', 'Sending…'); put('tel', ph); put('rname', nm);
      var args = { p_dev: DEV, p_name: nm, p_phone: ph, p_plan: PAY.plan, p_comment: $('#pyC').value, p_mime: PAY.file ? PAY.file.mime : null, p_data: PAY.file ? PAY.file.data : null };
      if (!ED) { args.p_kind = kindOf(); args.p_label = labelOf(); args.p_book = BOOK; }
      rpc(ED ? 'obs_request_update' : 'obs_request_submit', args).then(function (r) {
        PAY.busy = false; el.disabled = false; var d = r.data;
        if (r.error || !d) { M.textContent = A('تعذّر الإرسال. تأكد من الاتصال واضغط الزر مرة أخرى.', 'Could not send. Check your connection and press the button again.'); return; }
        if (!d.ok && d.reason === 'none' && ED) { PAY.edit = false; M.textContent = A('تمت مراجعة طلبك قبل التعديل.', 'Your request was reviewed before the change.'); poll(); return; }
        if (!d.ok && d.reason !== 'pending') { M.textContent = { wait: A('انتظر لحظات ثم اضغط مرة أخرى.', 'Wait a moment, then press again.'), many: A('أرسلت عدة طلبات اليوم. انتظر المراجعة.', 'You sent several requests today. Please wait for the review.'), busy: A('الطلبات كثيرة الآن. حاول بعد قليل.', 'Many requests now. Try again shortly.'), name: A('اكتب اسمك.', 'Write your name.'), phone: A('اكتب رقم هاتف صحيحًا.', 'Write a valid phone number.'), file: A('الإيصال غير مقبول. أرسل صورة أو PDF أصغر.', 'The receipt was not accepted. Send a smaller picture or PDF.') }[d.reason] || A('تعذّر الإرسال.', 'Could not send.'); return; }
        PAY.file = null; PAY.edit = false; REQ = { status: 'pending', plan: PAY.plan, t: ED && REQ ? REQ.t : new Date().toISOString() }; put('req', REQ);
        toast(ED ? A('حُفظ التعديل', 'Change saved') : A('أُرسل طلبك. يُفتح البنك تلقائيًا بعد الموافقة.', 'Request sent. The bank opens by itself once approved.')); go('sub');
      }, function () { PAY.busy = false; el.disabled = false; M.textContent = A('تعذّر الإرسال. تأكد من الاتصال واضغط الزر مرة أخرى.', 'Could not send. Check your connection and press the button again.'); });
    }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go],[data-act],[data-opt],[data-fs],[data-lang],[data-thm]');
    if (!el || el.disabled) return;
    if (el.dataset.go != null) { e.preventDefault(); closeSheet(); go(el.dataset.go); return; }
    if (el.dataset.opt != null) { choose(+el.dataset.opt); return; }
    if (el.dataset.thm) { put2('ish-theme', el.dataset.thm); D.dataset.theme = el.dataset.thm; settings(); return; }
    if (el.dataset.fs) { put2('ex-fs', el.dataset.fs); D.dataset.fs = el.dataset.fs; settings(); fit(); return; }
    if (el.dataset.lang) { put2('ish-lang', el.dataset.lang); D.lang = el.dataset.lang; D.dir = el.dataset.lang === 'ar' ? 'rtl' : 'ltr'; closeSheet(); render(); return; }
    if (el.dataset.act && ACT[el.dataset.act]) ACT[el.dataset.act](el);
  });
  document.addEventListener('keydown', function (e) {
    if (!T || route()[0] !== 'q' || /input|textarea/i.test((e.target || {}).tagName || '')) return;
    var k = e.key.toLowerCase(), q = Q[T.list[T.i]];
    if (/^[a-e]$/.test(k) && q && k.charCodeAt(0) - 97 < q.o.length) choose(k.charCodeAt(0) - 97);
    else if (k === 'enter') { var s = $('[data-act="submit"]:not([disabled])') || $('[data-act="next"]'); if (s) s.click(); }
    else if (k === 'arrowright') ACT[D.dir === 'rtl' ? 'prev' : 'next']();
    else if (k === 'arrowleft') ACT[D.dir === 'rtl' ? 'next' : 'prev']();
  });

  /* ---------- render ---------- */
  function render() {
    var r = route(), n = r[0] || 'home';
    D.dir = AR() ? 'rtl' : 'ltr';
    if (n === 'q') { if (T) { runner(); return; } go('home'); return; }
    if (T && !T.review) { if (T.timer) clearInterval(T.timer); }
    T = null;
    shell();
    var h;
    if (BOOTING) { pageHead('', '', false); h = '<div class="boot"><span class="spin"></span></div>'; }
    else if (!(E.questions || []).length) h = subPage();
    else if (n === 'exams') h = exams();
    else if (n === 'subjects') h = subjects();
    else if (n === 'progress') h = progress();
    else if (n === 'marked') h = favourites();
    else if (n === 'more') h = more();
    else if (n === 'sub') h = subPage();
    else if (n === 'pay') h = payPage();
    else if (n === 'build') h = builder(r[1] || 'all', r[2] || '');
    else if (n === 'result') h = result();
    else h = home();
    if (h == null || h === '') return;
    $('#v').innerHTML = h;
    document.body.dataset.page = n === '' ? 'home' : n;
    var m = $('#main'); if (m && n !== 'build') m.scrollTop = 0;
    fit();
  }
  /* Home on one screen (owner: «without scrolling»): the Home block takes the free height; its em-based sizes shrink (--hk) on a short
     screen before the page is allowed to scroll, and grow a little on a tall one */
  function fit() {
    var w = $('#v .hm'); D.style.removeProperty('--hk');
    if (!w) return;
    var m = $('#main'), avail = m.clientHeight - (parseFloat(getComputedStyle(m).paddingTop) || 0) - (parseFloat(getComputedStyle(m).paddingBottom) || 0);
    w.style.minHeight = '0px'; w.classList.add('measure');
    var k = 1, need = w.scrollHeight;
    if (need > avail) { for (var i = 0; i < 6 && need > avail && k > 0.75; i++) { k = Math.max(0.75, k * Math.max(0.9, avail / need)); D.style.setProperty('--hk', k.toFixed(3)); need = w.scrollHeight; } }
    else if (need < avail * 0.86) { k = Math.min(1.16, avail / need * 0.97); D.style.setProperty('--hk', k.toFixed(3)); need = w.scrollHeight; if (need > avail) { k = 1; D.style.removeProperty('--hk'); } }
    w.classList.remove('measure'); w.style.minHeight = avail + 'px';
  }
  var FT = 0; addEventListener('resize', function () { clearTimeout(FT); FT = setTimeout(fit, 120); });

  /* ---------- key from the SMRA platform (SMRA buyers), state, unlock ---------- */
  var RECHK = false;
  function applyState(s) {
    ME = s.me || null; SMRA_PENDING = !!s.pending;
    if (SAVING) { SAVING = false; PHOTO = ''; toast(s.saved ? A('حُفظ ملفك', 'Your profile was saved') : s.err === 'phone' ? A('رقم الهاتف غير صحيح', 'The phone number is not valid') : A('تعذّر الحفظ. حاول مرة أخرى.', 'Could not save. Try again.')); if (s.saved) closeSheet(); }
    RECHK = false;
    if (s.key) { PKEY = s.key; if (!OPEN_BY) { unlock(s.key, 'smra'); return; } }
    var b = $('#hb .av'); if (b) b.innerHTML = avatar();
    if (!BOOTING && /^(sub|home)$/.test(route()[0] || 'home') && !T) render();
  }
  var UNLOCKING = null;
  function unlock(keyB64, by) {
    if (UNLOCKING) return UNLOCKING;
    UNLOCKING = (async function () {
      try {
        var raw = Uint8Array.from(atob(keyB64), function (c) { return c.charCodeAt(0); });
        var ck = await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']);
        var res = await fetch('js/data.enc?v=' + DV); if (!res.ok) throw new Error('net');
        var buf = new Uint8Array(await res.arrayBuffer()), pt;
        try { pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, ck, buf.slice(12)); }
        catch (e) { if (by === 'obs') put('k', null); return false; }   /* a wrong key: forget it */
        setData(JSON.parse(new TextDecoder().decode(pt))); LOCKED = false; OPEN_BY = by; return true;
      } catch (e) {
        if (!get('netmsg', 0)) toast(A('تعذّر فتح البنك الآن. اتصل بالإنترنت مرة واحدة ليُحفظ على جهازك.', 'The bank could not open now. Connect to the internet once so it is saved on your device.'));
        return false;
      } finally { UNLOCKING = null; BOOTING = false; if (!T) render(); }
    })();
    return UNLOCKING;
  }
  window.addEventListener('message', function (ev) { var d = ev.data; if (!d) return; if (d.exam === 'state') applyState(d); if (d.exam === 'notes') gotNotes(d.list || []); });
  if (inFrame()) setTimeout(function () { toParent({ exam: 'notes' }); }, 1500);

  /* ---------- boot ---------- */
  var BOOTING = false;
  D.dir = AR() ? 'rtl' : 'ltr';
  if (window.EXAM && (window.EXAM.questions || []).length) { OPEN_BY = 'dev'; render(); }
  else {
    if (window.EXAM_SAMPLE) setData(window.EXAM_SAMPLE);
    LOCKED = true;
    var K0 = get('k', '');
    if (K0) { BOOTING = true; render(); unlock(K0, 'obs'); }
    else render();
    if (inFrame()) toParent({ exam: 'key' });
    setTimeout(poll, K0 ? 2500 : 900);
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
})();
