/* SMRA QBank (owner, 11 Dec 2026: «USMLE QBank like Coursology and even better, SMRA vibe; start with Step 1»).
   One engine for every exam and part in js/intl-exams.js: /qbank/?x=<exam>&p=<part>. Questions come ONLY from the owner's resources
   (owner: «we are not inventing new questions»): the bank is empty until a question file is loaded.
   Bank sources, first found wins: ?demo=1 (neutral placeholders that test the screens, no medical content) · a file imported on this
   device (Settings → Import, IndexedDB `qb-bank`) · data/<exam>-<part>.json on the server (plain, developer copies only; the paid bank
   will be encrypted like the Permanent Exam before launch).
   Question: {id, stem, img?, ask?, ch:[...], a: index of the right choice (0 = A), exp, why?:[one line per choice], obj?, sys, disc, topic?, src?}
   Storage per exam and part: qb.<x>.<p>.{ans, seen, mark, notes, tests, cur, cards, set, total}. */
(function () {
  'use strict';
  var QS = new URLSearchParams(location.search), XID = QS.get('x') || 'usmle', PID = QS.get('p') || 'step1', DEMO = QS.get('demo') === '1';
  var I = window.INTL, E = I.exam(XID) || I.exams[0], P = I.part(E, PID) || E.parts[0], QB = P.qb || I.exam('usmle').parts[0].qb;
  var D = document.documentElement, LANG = D.lang === 'en' ? 'en' : 'ar';
  var A = function (ar, en) { return LANG === 'en' ? en : ar; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  (function () { var t = E.theme, s = D.style; s.setProperty('--p', t.p); s.setProperty('--p2', t.p2); s.setProperty('--acc', t.acc); s.setProperty('--tint', t.tint); s.setProperty('--soft', t.soft); })();
  $('meta[name=theme-color]').content = E.theme.p2;
  document.title = 'SMRA QBank · ' + E.name + ' ' + P.name;

  /* ---------- storage ---------- */
  var PFX = 'qb.' + XID + '.' + PID + '.' + (DEMO ? 'demo.' : '');
  function G(k, v) { try { var x = localStorage.getItem(PFX + k); return x == null ? v : JSON.parse(x); } catch (e) { return v; } }
  function S(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) { toast(A('مساحة الجهاز ممتلئة', 'Device storage is full')); } }
  var ANS = G('ans', {}), SEEN = G('seen', {}), MARK = G('mark', {}), NOTES = G('notes', {}), TESTS = G('tests', []), CARDS = G('cards', []);
  var SET = G('set', { timer: 1, confirm: 0, hlc: 1 });
  function sync() { S('ans', ANS); S('seen', SEEN); S('mark', MARK); S('notes', NOTES); S('tests', TESTS); S('cards', CARDS); S('set', SET); }

  /* ---------- the bank ---------- */
  var BANK = [], BY = {}, SRC = 'none';
  var SYS = {}, DISC = {}; QB.sys.forEach(function (s) { SYS[s[0]] = s[1]; }); QB.disc.forEach(function (s) { DISC[s[0]] = s[1]; });
  function idb() { return new Promise(function (ok, no) { var r = indexedDB.open('qb-bank', 1); r.onupgradeneeded = function () { r.result.createObjectStore('b'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function idbGet(k) { return idb().then(function (db) { return new Promise(function (ok) { var q = db.transaction('b').objectStore('b').get(k); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function idbPut(k, v) { return idb().then(function (db) { return new Promise(function (ok, no) { var t = db.transaction('b', 'readwrite'); t.objectStore('b').put(v, k); t.oncomplete = ok; t.onerror = function () { no(t.error); }; }); }); }
  function demoBank() {
    var out = [], sys = QB.sys.map(function (s) { return s[0]; }), disc = QB.disc.map(function (s) { return s[0]; });
    for (var i = 1; i <= 60; i++) out.push({
      id: 'demo-' + i, sys: sys[i % sys.length], disc: disc[(i * 7) % disc.length],
      stem: 'Demo item ' + i + '. This placeholder only shows how a question will look. The clinical vignette from the question bank will appear in this place, with the patient\'s history, examination and investigations.',
      ask: 'Placeholder: the question line appears here.',
      ch: ['Option A', 'Option B', 'Option C', 'Option D', 'Option E'], a: (i * 3) % 5,
      exp: 'Placeholder explanation. The explanation of the right answer and of each wrong choice will appear here.',
      obj: 'Placeholder: the educational objective of the question appears here.'
    });
    return out;
  }
  function norm(q, i) {
    if (!q || typeof q !== 'object') return null;
    var ch = q.ch || q.choices || q.options; if (!Array.isArray(ch) || ch.length < 2 || !q.stem) return null;
    var a = q.a != null ? q.a : q.answer; if (typeof a === 'string') a = /^[A-J]$/i.test(a) ? a.toUpperCase().charCodeAt(0) - 65 : ch.indexOf(a);
    a = +a; if (!(a >= 0 && a < ch.length)) return null;
    return { id: String(q.id || (XID + '-' + PID + '-' + (i + 1))), stem: String(q.stem), img: q.img || '', ask: q.ask || '', ch: ch.map(String), a: a,
      exp: q.exp || q.explanation || '', why: Array.isArray(q.why) ? q.why : null, obj: q.obj || q.objective || '',
      sys: SYS[q.sys] ? q.sys : 'gen', disc: DISC[q.disc] ? q.disc : (QB.disc[0] || [''])[0], topic: q.topic || '', src: q.src || '' };
  }
  function setBank(list, src) {
    var seen = {}; BANK = []; (list || []).forEach(function (q, i) { var n = norm(q, i); if (n && !seen[n.id]) { seen[n.id] = 1; BANK.push(n); } });
    BY = {}; BANK.forEach(function (q) { BY[q.id] = q; }); SRC = BANK.length ? src : 'none';
    if (!DEMO) try { localStorage.setItem('qb.' + XID + '.' + PID + '.total', String(BANK.length)); } catch (e) {}
  }
  function loadBank() {
    if (DEMO) { setBank(demoBank(), 'demo'); return Promise.resolve(); }
    return idbGet(XID + '.' + PID).then(function (v) {
      if (v && v.length) { setBank(v, 'device'); return; }
      return fetch('data/' + XID + '-' + PID + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j) setBank(Array.isArray(j) ? j : j.questions, 'server'); }).catch(function () {});
    });
  }

  /* ---------- icons ---------- */
  var IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4z"/></svg>',
    lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" stroke-linecap="round"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h6" stroke-linecap="round"/></svg>',
    hl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M14 4l6 6-8 8H6v-6z"/><path d="M4 21h16" stroke-linecap="round"/></svg>',
    strike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12h16M7 6h7a3 3 0 010 6M9 18h6a3 3 0 001-.2"/></svg>',
    font: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19l5-14 5 14M6 14h6M16 19l2.5-7 2.5 7M17 17h3"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="14" height="14" rx="3"/><path d="M7 3h11a3 3 0 013 3v11"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4" stroke-linecap="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4L5.3 5.3" stroke-linecap="round"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
  };

  /* ---------- helpers ---------- */
  function toast(t) { var e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { e.hidden = true; }, 2200); }
  function ring(pct, cls) { var r = 42, c = 2 * Math.PI * r, d = c * Math.max(0, Math.min(100, pct)) / 100; return '<svg class="ring ' + (cls || '') + '" viewBox="0 0 100 100"><circle class="rb" cx="50" cy="50" r="' + r + '"/><circle class="rf" cx="50" cy="50" r="' + r + '" stroke-dasharray="' + d.toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle">' + pct + '%</text></svg>'; }
  function fmt(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function day(t) { try { return new Date(t).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ar', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function L(i) { return String.fromCharCode(65 + i); }
  function stats() {
    var used = 0, ok = 0, no = 0, om = 0;
    BANK.forEach(function (q) { if (SEEN[q.id]) used++; var a = ANS[q.id]; if (a) { if (a.c == null) om++; else if (a.ok) ok++; else no++; } });
    var mk = BANK.filter(function (q) { return MARK[q.id]; }).length;
    return { tot: BANK.length, used: used, unused: BANK.length - used, ok: ok, no: no, om: om, mk: mk, pct: ok + no ? Math.round(ok * 100 / (ok + no)) : 0 };
  }
  function pool(q, p) {
    var a = ANS[q.id];
    return p === 'all' ? true : p === 'unused' ? !SEEN[q.id] : p === 'incorrect' ? a && a.c != null && !a.ok : p === 'correct' ? a && a.ok : p === 'marked' ? !!MARK[q.id] : p === 'omitted' ? a && a.c == null : false;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function goBack() { if (window.top !== window) window.parent.postMessage({ qb: 'back' }, '*'); else location.href = '/#intl/' + XID + '/' + PID; }

  /* ---------- frame: top bar and bottom bar ---------- */
  var ROUTE = 'home';
  function head() {
    $('#hb').innerHTML = '<button class="ib" data-a="exit" aria-label="' + esc(A('العودة إلى SMRA', 'Back to SMRA')) + '">' + IC.back + '</button>' +
      '<img class="lg" src="img/logo-smra.webp" alt="SMRA">' +
      '<div class="tt"><b>' + esc(E.name + ' ' + P.name) + '</b><small>QBank' + (SRC === 'device' ? ' · ' + esc(A('ملف على هذا الجهاز', 'file on this device')) : '') + '</small></div>' +
      '<span class="sp"></span>' + (DEMO ? '<span class="demo-b">DEMO</span>' : '') + I.flag(E.flag, 'flag');
    var NAV = [['home', IC.home, A('الرئيسية', 'Home')], ['create', IC.plus, A('اختبار جديد', 'New test')], ['tests', IC.list, A('اختباراتي', 'My tests')], ['perf', IC.chart, A('الأداء', 'Performance')], ['more', IC.more, A('المزيد', 'More')]];
    var top = ROUTE.split('/')[0], MOREOF = { notes: 1, cards: 1, search: 1, plan: 1, settings: 1, labs: 1 };
    $('#bn').innerHTML = NAV.map(function (n) { return '<a href="#' + n[0] + '" class="' + (top === n[0] || (n[0] === 'more' && MOREOF[top]) || (n[0] === 'tests' && top === 'res') ? 'on' : '') + '">' + n[1] + n[2] + '</a>'; }).join('');
  }
  function emptyBank() {
    return '<div class="card empty"><div class="ei">' + IC.bank + '</div><h2>' + esc(A('بنك الأسئلة قيد الإعداد', 'The question bank is being prepared')) + '</h2>' +
      '<p>' + esc(A('تُضاف أسئلة ' + E.name + ' ' + P.name + ' من مصادر المنصة المعتمدة. كل أدوات البنك جاهزة وتعمل حين تصل الأسئلة.', 'Questions for ' + E.name + ' ' + P.name + ' are being added from the platform\'s own sources. Every tool of the bank is ready and works as soon as they arrive.')) + '</p>' +
      '<a class="btn pri" href="?x=' + XID + '&p=' + PID + '&demo=1">' + IC.play + esc(A('جرّب الشاشات بأسئلة تجريبية فارغة', 'Try the screens with blank demo items')) + '</a></div>';
  }

  /* ---------- views ---------- */
  var V = {};
  V.home = function () {
    var s = stats(), cur = TESTS.filter(function (t) { return !t.done; })[0], last = TESTS.filter(function (t) { return t.done; }).slice(-1)[0];
    var h = '<section class="hero">' + ring(s.tot ? Math.round(s.used * 100 / s.tot) : 0) + '<div class="hx"><h1>' + esc(A('مرحبًا بك في بنك أسئلة ', 'Welcome to the ')) + esc(E.name + ' ' + P.name) + (LANG === 'en' ? ' QBank' : '') + '</h1>' +
      '<p>' + esc(s.tot ? A(s.used + ' من ' + s.tot + ' سؤال استُخدم · الدقة ' + s.pct + '%', s.used + ' of ' + s.tot + ' questions used · ' + s.pct + '% correct') : A('ابدأ حين تُضاف الأسئلة', 'Start when the questions are added')) + '</p>' +
      '<div class="hb2">' + (cur ? '<button class="btn wh" data-a="resume" data-i="' + cur.id + '">' + IC.play + esc(A('تابع الاختبار المعلّق', 'Resume suspended test')) + '</button>' : '') +
      (s.tot ? '<a class="btn ' + (cur ? 'gh' : 'wh') + '" href="#create">' + IC.plus + esc(A('اختبار جديد', 'Create a test')) + '</a>' : '') + '</div></div></section>';
    if (!s.tot) return h + '<div class="card" style="margin-top:14px">' + emptyBank() + '</div>' + outline();
    h += '<div class="card"><div class="ch"><h2>' + esc(A('بنك الأسئلة', 'Question bank')) + '</h2><a href="#perf">' + esc(A('الأداء بالتفصيل', 'Full performance')) + '</a></div>' +
      '<div class="st"><div><b>' + s.unused + '</b><span>' + esc(A('غير مستخدم', 'Unused')) + '</span></div><div><b>' + s.ok + '</b><span>' + esc(A('صحيح', 'Correct')) + '</span></div>' +
      '<div><b>' + s.no + '</b><span>' + esc(A('خطأ', 'Incorrect')) + '</span></div><div><b>' + s.mk + '</b><span>' + esc(A('معلَّم', 'Marked')) + '</span></div></div></div>';
    h += '<div class="grid g2">' +
      '<div class="card"><div class="ch"><h2>' + esc(A('آخر اختبار', 'Last test')) + '</h2><a href="#tests">' + esc(A('كل الاختبارات', 'All tests')) + '</a></div>' +
        (last ? '<div class="li"><div class="grow"><b>' + esc(modeName(last.mode)) + ' · ' + last.qs.length + ' ' + esc(A('سؤال', 'questions')) + '</b><small>' + day(last.ts) + '</small></div><span class="pill ' + (score(last) >= 60 ? 'ok' : 'bad') + '">' + score(last) + '%</span></div>' +
          '<div class="subm"><a class="btn" href="#res/' + last.id + '">' + esc(A('النتيجة', 'Results')) + '</a><a class="btn" href="#rev/' + last.id + '/0">' + esc(A('مراجعة', 'Review')) + '</a></div>'
          : '<p class="mute">' + esc(A('لم تُنهِ أي اختبار بعد.', 'No finished test yet.')) + '</p>') + '</div>' +
      '<div class="card"><div class="ch"><h2>' + esc(A('أدوات الدراسة', 'Study tools')) + '</h2></div><div class="grid g2" style="gap:8px">' +
        tool('#cards', IC.card, A('البطاقات', 'Flashcards'), dueCards().length + ' ' + A('للمراجعة', 'due')) +
        tool('#notes', IC.note, A('دفتر الملاحظات', 'Notebook'), Object.keys(NOTES).length + '') +
        tool('#plan', IC.cal, A('خطة المذاكرة', 'Study planner'), SET.exam ? daysLeft() + ' ' + A('يومًا', 'days') : A('حدّد موعد الامتحان', 'Set exam date')) +
        tool('#labs', IC.lab, A('القيم المرجعية', 'Lab values'), '') + '</div></div></div>';
    return h + outline();
  };
  function tool(href, ic, t, sub) { return '<a class="btn" style="justify-content:flex-start;padding:12px" href="' + href + '">' + ic + '<span style="display:flex;flex-direction:column;align-items:flex-start;line-height:1.2"><b>' + esc(t) + '</b>' + (sub ? '<small class="mute">' + esc(sub) + '</small>' : '') + '</span></a>'; }
  function outline() {
    if (XID !== 'usmle' || PID !== 'step1') return '';
    var W = [['Human development', '1–3'], ['Blood & lymphoreticular / immune systems', '9–13'], ['Behavioral health & nervous systems / special senses', '10–14'],
      ['Musculoskeletal, skin & subcutaneous tissue', '8–12'], ['Cardiovascular system', '7–11'], ['Respiratory & renal / urinary systems', '11–15'],
      ['Gastrointestinal system', '6–10'], ['Reproductive & endocrine systems', '12–16'], ['Multisystem processes & disorders', '8–12'],
      ['Biostatistics & epidemiology / population health', '4–6'], ['Social sciences: communication and ethics', '6–9']];
    return '<div class="card"><div class="ch"><h2>' + esc(A('عن امتحان Step 1', 'About the Step 1 exam')) + '</h2><a href="https://www.usmle.org/step-exams/step-1" target="_blank" rel="noopener">usmle.org</a></div>' +
      '<p class="mute sm" style="margin-top:0">' + esc(A('يوم واحد: أربع عشرة كتلة مدة كل منها 30 دقيقة، وفي كل كتلة حتى 20 سؤالًا، ولا يتجاوز المجموع 280 سؤالًا. النسب أدناه من المخطط الرسمي.', 'One day: fourteen 30-minute blocks of up to 20 questions each, no more than 280 questions in all. The weights below are from the official content outline.')) + '</p>' +
      W.map(function (s) { return '<div class="pr"><b>' + esc(s[0]) + '</b><div class="bar"><i style="width:' + (parseInt(s[1].split('–')[1], 10) * 6) + '%"></i></div><span>' + s[1] + '%</span></div>'; }).join('') + '</div>';
  }
  function modeName(m) { return m === 'timed' ? A('مؤقت', 'Timed') : A('تعليمي', 'Tutor'); }
  function score(t) { var n = 0, ok = 0; t.qs.forEach(function (id, i) { var a = t.ans[i]; n++; if (a && a.c != null && BY[id] && a.c === BY[id].a) ok++; }); return n ? Math.round(ok * 100 / n) : 0; }

  /* create a test */
  var CR = G('crset', { mode: 'tutor', pools: ['unused'], sys: [], disc: [], n: 20, timer: 1 });
  V.create = function () {
    if (!BANK.length) return emptyBank();
    var cnt = function (p) { return BANK.filter(function (q) { return pool(q, p); }).length; };
    var inPool = BANK.filter(function (q) { return CR.pools.some(function (p) { return pool(q, p); }); });
    var list = function (arr, key, sel) {
      return arr.map(function (s) { var n = inPool.filter(function (q) { return q[key] === s[0]; }).length;
        return '<label class="' + (n ? '' : 'dis') + '"><input type="checkbox" data-k="' + key + '" value="' + s[0] + '"' + (sel.indexOf(s[0]) >= 0 ? ' checked' : '') + (n ? '' : ' disabled') + '><span>' + esc(s[1]) + '</span><em>' + n + '</em></label>'; }).join('');
    };
    var avail = picked().length, max = Math.min(QB.maxQ, avail); if (CR.n > max) CR.n = max || 1;
    var P0 = [['unused', A('غير مستخدم', 'Unused')], ['incorrect', A('الخطأ', 'Incorrect')], ['marked', A('المعلَّم', 'Marked')], ['omitted', A('المتروك', 'Omitted')], ['correct', A('الصحيح', 'Correct')], ['all', A('الكل', 'All')]];
    return '<div class="card"><div class="step"><i>1</i>' + esc(A('طريقة الاختبار', 'Test mode')) + '</div><div class="seg">' +
      '<button data-a="mode" data-m="tutor" class="' + (CR.mode === 'tutor' ? 'on' : '') + '">' + esc(A('تعليمي', 'Tutor')) + '<small>' + esc(A('الإجابة والشرح بعد كل سؤال', 'Answer and explanation after each question')) + '</small></button>' +
      '<button data-a="mode" data-m="timed" class="' + (CR.mode === 'timed' ? 'on' : '') + '">' + esc(A('مؤقت', 'Timed')) + '<small>' + esc(A(QB.secPerQ + ' ثانية للسؤال، الإجابات في النهاية', QB.secPerQ + ' s a question, answers at the end')) + '</small></button></div>' +
      (CR.mode === 'tutor' ? '<label class="li" style="border:0;padding-bottom:0"><span class="grow">' + esc(A('عدّاد الوقت في الوضع التعليمي', 'Timer in tutor mode')) + '</span><span class="sw"><input type="checkbox" data-a="crtimer"' + (CR.timer ? ' checked' : '') + '><i></i></span></label>' : '') + '</div>' +
      '<div class="card"><div class="step"><i>2</i>' + esc(A('الأسئلة', 'Question pool')) + '</div><div class="pools">' +
      P0.map(function (p) { return '<button class="chip ' + (CR.pools.indexOf(p[0]) >= 0 ? 'on' : '') + '" data-a="pool" data-p="' + p[0] + '">' + esc(p[1]) + '<em>' + cnt(p[0]) + '</em></button>'; }).join('') + '</div></div>' +
      '<div class="card"><div class="step"><i>3</i>' + esc(A('الأجهزة والمواد', 'Systems and subjects')) + '</div>' +
      '<div class="tlh"><b>' + esc(A('الأجهزة', 'Systems')) + '</b><button class="lnk" data-a="all" data-k="sys">' + esc(A('اختر الكل / لا شيء', 'Select all / none')) + '</button></div><div class="tl">' + list(QB.sys, 'sys', CR.sys) + '</div>' +
      '<div class="tlh"><b>' + esc(A('المواد', 'Subjects')) + '</b><button class="lnk" data-a="all" data-k="disc">' + esc(A('اختر الكل / لا شيء', 'Select all / none')) + '</button></div><div class="tl">' + list(QB.disc, 'disc', CR.disc) + '</div>' +
      '<p class="mute sm">' + esc(A('بلا اختيار = كل الأجهزة أو كل المواد.', 'Nothing ticked = every system or every subject.')) + '</p></div>' +
      '<div class="card"><div class="step"><i>4</i>' + esc(A('عدد الأسئلة', 'Number of questions')) + '</div><div class="nq">' +
      '<input type="number" min="1" max="' + max + '" value="' + CR.n + '" data-a="n"><input type="range" min="1" max="' + Math.max(1, max) + '" value="' + CR.n + '" data-a="n">' +
      '<span class="mute sm">' + esc(A('حتى ' + QB.maxQ + ' سؤالًا؛ كتلة الامتحان الحقيقي ' + QB.block + ' سؤالًا في ' + QB.blockMin + ' دقيقة', 'Up to ' + QB.maxQ + '; a real exam block is ' + QB.block + ' questions in ' + QB.blockMin + ' minutes')) + '</span></div></div>' +
      '<div class="gobar"><span class="grow">' + esc(A('متاح', 'Available')) + ': <b>' + avail + '</b>' + (CR.mode === 'timed' ? ' · ' + esc(A('الوقت', 'Time')) + ': <b>' + fmt(CR.n * QB.secPerQ) + '</b>' : '') + '</span>' +
      '<button class="btn acc" data-a="start"' + (avail ? '' : ' disabled') + '>' + IC.play + esc(A('ابدأ الاختبار', 'Start the test')) + '</button></div>';
  };
  function picked() {
    return BANK.filter(function (q) { return CR.pools.some(function (p) { return pool(q, p); }) && (!CR.sys.length || CR.sys.indexOf(q.sys) >= 0) && (!CR.disc.length || CR.disc.indexOf(q.disc) >= 0); });
  }
  function newTest(ids, mode, extra) {
    var t = { id: 't' + Date.now().toString(36), ts: Date.now(), mode: mode, qs: ids, ans: {}, x: {}, hl: {}, mark: {}, cur: 0, el: 0, qt: {}, done: 0,
      lim: mode === 'timed' ? ids.length * QB.secPerQ : 0, timer: mode === 'timed' ? 1 : CR.timer ? 1 : 0, f: extra || {} };
    ids.forEach(function (id) { if (MARK[id]) t.mark[id] = 1; });
    TESTS.push(t); if (TESTS.length > 400) TESTS.shift(); sync(); return t;
  }

  /* previous tests */
  V.tests = function () {
    if (!TESTS.length) return '<div class="card empty"><div class="ei">' + IC.list + '</div><h2>' + esc(A('لا توجد اختبارات بعد', 'No tests yet')) + '</h2><p>' + esc(A('كل اختبار تنشئه يظهر هنا: تابعه أو راجعه أو أعد أسئلته الخاطئة.', 'Every test you create appears here: resume it, review it or retake its wrong questions.')) + '</p>' + (BANK.length ? '<a class="btn pri" href="#create">' + IC.plus + esc(A('اختبار جديد', 'Create a test')) + '</a>' : '') + '</div>';
    return '<div class="card"><div class="ch"><h2>' + esc(A('اختباراتي', 'My tests')) + '</h2><span class="mute sm">' + TESTS.length + '</span></div>' +
      TESTS.slice().reverse().map(function (t, k) {
        var n = TESTS.length - k, sc = score(t), wrong = t.done ? t.qs.filter(function (id, i) { var a = t.ans[i]; return !a || a.c == null || (BY[id] && a.c !== BY[id].a); }).length : 0;
        return '<div class="li"><div class="grow"><b>' + esc(A('اختبار ', 'Test ')) + n + ' · ' + esc(modeName(t.mode)) + ' · ' + t.qs.length + ' ' + esc(A('سؤال', 'Q')) + '</b><small>' + day(t.ts) + (t.el ? ' · ' + fmt(t.el) : '') + '</small></div>' +
          (t.done ? '<span class="pill ' + (sc >= 60 ? 'ok' : 'bad') + '">' + sc + '%</span>' : '<span class="pill w">' + esc(A('معلّق', 'Suspended')) + '</span>') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (t.done ? '<a class="btn" href="#res/' + t.id + '">' + esc(A('النتيجة', 'Results')) + '</a><a class="btn" href="#rev/' + t.id + '/0">' + esc(A('مراجعة', 'Review')) + '</a>' +
            (wrong ? '<button class="btn" data-a="retake" data-i="' + t.id + '">' + esc(A('أعد الخطأ', 'Retake wrong')) + ' (' + wrong + ')</button>' : '')
            : '<button class="btn pri" data-a="resume" data-i="' + t.id + '">' + esc(A('تابع', 'Resume')) + '</button><button class="btn bad" data-a="drop" data-i="' + t.id + '">' + IC.x + '</button>') + '</div></div>';
      }).join('') + '</div>';
  };

  /* results */
  V.res = function (id) {
    var t = TESTS.filter(function (x) { return x.id === id; })[0]; if (!t) return V.tests();
    var ok = 0, no = 0, om = 0, rows = '', bs = {}, bd = {};
    t.qs.forEach(function (qid, i) {
      var q = BY[qid], a = t.ans[i], st = !a || a.c == null ? 'om' : q && a.c === q.a ? 'ok' : 'no';
      if (st === 'ok') ok++; else if (st === 'no') no++; else om++;
      if (q) { [[bs, q.sys], [bd, q.disc]].forEach(function (p) { var o = p[0][p[1]] = p[0][p[1]] || [0, 0]; o[1]++; if (st === 'ok') o[0]++; }); }
      rows += '<a class="qrow" href="#rev/' + t.id + '/' + i + '" style="text-decoration:none"><span class="n">' + (i + 1) + '</span><span class="s ' + st + '">' + (st === 'ok' ? '✓' : st === 'no' ? '✕' : '–') + '</span>' +
        '<span class="t">' + esc(q ? SYS[q.sys] + ' · ' + DISC[q.disc] : qid) + '</span><span class="mute sm">' + (a && a.t ? fmt(a.t) : '') + (t.mark[qid] ? ' 🚩' : '') + '</span></a>';
    });
    var pct = t.qs.length ? Math.round(ok * 100 / t.qs.length) : 0;
    var br = function (o, names) { return Object.keys(o).map(function (k) { var v = o[k], p = Math.round(v[0] * 100 / v[1]); return '<div class="pr"><b>' + esc(names[k] || k) + '</b><div class="bar ok"><i style="width:' + p + '%"></i></div><span>' + v[0] + '/' + v[1] + '</span></div>'; }).join(''); };
    return '<div class="card"><div class="rs">' + ring(pct, 'd') + '<div><h2>' + esc(A('نتيجة الاختبار', 'Test results')) + '</h2><p class="mute" style="margin:4px 0 10px">' + esc(modeName(t.mode)) + ' · ' + day(t.ts) + ' · ' + fmt(t.el) + '</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><span class="pill ok">' + ok + ' ' + esc(A('صحيح', 'correct')) + '</span><span class="pill bad">' + no + ' ' + esc(A('خطأ', 'incorrect')) + '</span><span class="pill w">' + om + ' ' + esc(A('متروك', 'omitted')) + '</span></div>' +
      '<div class="subm"><a class="btn pri" href="#rev/' + t.id + '/0">' + esc(A('راجع الأسئلة', 'Review questions')) + '</a>' + (no + om ? '<button class="btn" data-a="retake" data-i="' + t.id + '">' + esc(A('أعد الخطأ', 'Retake wrong')) + '</button>' : '') + '</div></div></div></div>' +
      '<div class="grid g2"><div class="card"><div class="ch"><h2>' + esc(A('حسب الجهاز', 'By system')) + '</h2></div>' + br(bs, SYS) + '</div><div class="card"><div class="ch"><h2>' + esc(A('حسب المادة', 'By subject')) + '</h2></div>' + br(bd, DISC) + '</div></div>' +
      '<div class="card"><div class="ch"><h2>' + esc(A('الأسئلة', 'Questions')) + '</h2></div>' + rows + '</div>';
  };

  /* performance */
  V.perf = function () {
    var s = stats(); if (!s.tot) return emptyBank();
    var by = function (key, names) {
      var o = {}; BANK.forEach(function (q) { var a = ANS[q.id], v = o[q[key]] = o[q[key]] || [0, 0, 0]; v[2]++; if (a && a.c != null) { v[1]++; if (a.ok) v[0]++; } });
      return Object.keys(o).sort(function (a, b) { return o[b][1] - o[a][1]; }).map(function (k) { var v = o[k], p = v[1] ? Math.round(v[0] * 100 / v[1]) : 0;
        return '<div class="pr"><b>' + esc(names[k] || k) + ' <small class="mute">' + v[1] + '/' + v[2] + '</small></b><div class="bar ok"><i style="width:' + p + '%"></i></div><span>' + (v[1] ? p + '%' : '—') + '</span></div>'; }).join('');
    };
    return '<div class="card"><div class="rs">' + ring(s.pct, 'd') + '<div style="flex:1;min-width:240px"><h2>' + esc(A('الدقة الكلية', 'Overall accuracy')) + '</h2><p class="mute sm">' + esc(A('من الأسئلة المُجاب عنها (آخر إجابة لكل سؤال)', 'Of answered questions (last answer of each)')) + '</p>' +
      '<div class="st"><div><b>' + s.used + '</b><span>' + esc(A('مستخدم', 'Used')) + '</span></div><div><b>' + s.ok + '</b><span>' + esc(A('صحيح', 'Correct')) + '</span></div><div><b>' + s.no + '</b><span>' + esc(A('خطأ', 'Incorrect')) + '</span></div><div><b>' + s.om + '</b><span>' + esc(A('متروك', 'Omitted')) + '</span></div></div></div></div></div>' +
      '<div class="grid g2"><div class="card"><div class="ch"><h2>' + esc(A('حسب الجهاز', 'By system')) + '</h2></div>' + by('sys', SYS) + '</div><div class="card"><div class="ch"><h2>' + esc(A('حسب المادة', 'By subject')) + '</h2></div>' + by('disc', DISC) + '</div></div>';
  };

  /* more */
  V.more = function () {
    return '<div class="grid g2">' + tool('#cards', IC.card, A('البطاقات', 'Flashcards'), dueCards().length + ' ' + A('للمراجعة اليوم', 'due today')) +
      tool('#notes', IC.note, A('دفتر الملاحظات', 'Notebook'), Object.keys(NOTES).length + ' ' + A('ملاحظة', 'notes')) +
      tool('#search', IC.search, A('البحث في الأسئلة', 'Search questions'), A('في الأسئلة التي رأيتها', 'in questions you have seen')) +
      tool('#plan', IC.cal, A('خطة المذاكرة', 'Study planner'), '') + tool('#labs', IC.lab, A('القيم المرجعية', 'Lab values'), '') +
      tool('#settings', IC.gear, A('الإعدادات', 'Settings'), '') + '</div>';
  };

  /* notebook */
  V.notes = function () {
    var ks = Object.keys(NOTES).sort(function (a, b) { return (NOTES[b].ts || 0) - (NOTES[a].ts || 0); });
    if (!ks.length) return '<div class="card empty"><div class="ei">' + IC.note + '</div><h2>' + esc(A('دفتر الملاحظات فارغ', 'Your notebook is empty')) + '</h2><p>' + esc(A('اكتب ملاحظة على أي سؤال أثناء الاختبار أو المراجعة، وتُجمع هنا.', 'Write a note on any question during a test or review; it is collected here.')) + '</p></div>';
    return '<div class="card"><div class="ch"><h2>' + esc(A('دفتر الملاحظات', 'Notebook')) + '</h2><span class="mute sm">' + ks.length + '</span></div>' + ks.map(function (k) {
      var q = BY[k]; return '<div class="li"><div class="grow"><b>' + esc(q ? SYS[q.sys] + ' · ' + DISC[q.disc] : k) + '</b><small style="white-space:pre-wrap;display:block;color:var(--tx)">' + esc(NOTES[k].t) + '</small><small>' + day(NOTES[k].ts) + '</small></div>' +
        '<button class="btn" data-a="note" data-q="' + esc(k) + '">' + IC.note + '</button>' + (q ? '<button class="btn" data-a="peek" data-q="' + esc(k) + '">' + esc(A('السؤال', 'Question')) + '</button>' : '') + '</div>'; }).join('') + '</div>';
  };

  /* flashcards (simple spaced review: again 1 day... grows) */
  function dueCards() { var now = Date.now(); return CARDS.filter(function (c) { return (c.due || 0) <= now; }); }
  var FCI = 0, FCF = 0;
  V.cards = function () {
    var due = dueCards();
    var h = '<div class="card"><div class="ch"><h2>' + esc(A('البطاقات', 'Flashcards')) + '</h2><button class="btn pri" data-a="cardnew">' + IC.plus + esc(A('بطاقة جديدة', 'New card')) + '</button></div>' +
      '<div class="st"><div><b>' + CARDS.length + '</b><span>' + esc(A('الكل', 'All')) + '</span></div><div><b>' + due.length + '</b><span>' + esc(A('للمراجعة', 'Due')) + '</span></div>' +
      '<div><b>' + CARDS.filter(function (c) { return (c.iv || 0) >= 21; }).length + '</b><span>' + esc(A('محفوظة', 'Mature')) + '</span></div><div><b>' + CARDS.filter(function (c) { return !c.iv; }).length + '</b><span>' + esc(A('جديدة', 'New')) + '</span></div></div></div>';
    if (!CARDS.length) return h + '<div class="card empty"><div class="ei">' + IC.card + '</div><h2>' + esc(A('لا توجد بطاقات بعد', 'No cards yet')) + '</h2><p>' + esc(A('أضف بطاقة من شرح أي سؤال («أضف إلى البطاقات») أو اكتبها بنفسك.', 'Add a card from any explanation («Add to flashcards») or write your own.')) + '</p></div>';
    if (!due.length) return h + '<div class="card empty"><h2>' + esc(A('أنهيت مراجعة اليوم', 'All done for today')) + ' ✓</h2><p>' + esc(A('تعود البطاقات حين يحين موعدها.', 'Cards come back when they are due.')) + '</p></div>';
    var c = due[FCI % due.length];
    return h + '<div class="card"><div class="fc' + (FCF ? ' flip' : '') + '" data-a="flip"><div class="in"><div class="fa">' + esc(c.f) + '</div><div class="fb">' + esc(c.b) + '</div></div></div>' +
      (FCF ? '<div class="fcb"><button class="btn bad" data-a="grade" data-g="0" data-c="' + c.id + '">' + esc(A('مرة أخرى', 'Again')) + '</button><button class="btn" data-a="grade" data-g="1" data-c="' + c.id + '">' + esc(A('جيد', 'Good')) + '</button><button class="btn pri" data-a="grade" data-g="2" data-c="' + c.id + '">' + esc(A('سهل', 'Easy')) + '</button></div>'
        : '<div class="fcb" style="grid-template-columns:1fr"><button class="btn pri" data-a="flip">' + esc(A('اعرض الإجابة', 'Show answer')) + '</button></div>') +
      '<p class="mute sm" style="text-align:center">' + due.length + ' ' + esc(A('بطاقة متبقية', 'cards left')) + ' · <button class="lnk" data-a="carddel" data-c="' + c.id + '">' + esc(A('احذف البطاقة', 'Delete card')) + '</button></p></div>';
  };

  /* search (only questions already seen, so the bank is not spoiled) */
  var SQ = '';
  V.search = function () {
    var res = '';
    if (SQ.length > 1) {
      var w = SQ.toLowerCase().split(/\s+/).filter(Boolean), hit = BANK.filter(function (q) { if (!SEEN[q.id]) return false; var t = (q.stem + ' ' + q.ask + ' ' + q.ch.join(' ') + ' ' + q.exp + ' ' + q.obj + ' ' + q.topic).toLowerCase(); return w.every(function (x) { return t.indexOf(x) >= 0; }); });
      res = '<div class="card"><div class="ch"><h2>' + hit.length + ' ' + esc(A('نتيجة', 'results')) + '</h2></div>' + hit.slice(0, 80).map(function (q) {
        return '<div class="li"><div class="grow"><b>' + esc(SYS[q.sys] + ' · ' + DISC[q.disc]) + '</b><small>' + esc(q.stem.replace(/<[^>]+>/g, '').slice(0, 140)) + '…</small></div><button class="btn" data-a="peek" data-q="' + esc(q.id) + '">' + esc(A('افتح', 'Open')) + '</button></div>'; }).join('') + '</div>';
    }
    return '<div class="card"><div class="ch"><h2>' + esc(A('البحث في الأسئلة', 'Search questions')) + '</h2></div><input type="search" class="sel2" style="width:100%" data-a="sq" value="' + esc(SQ) + '" placeholder="' + esc(A('كلمة من السؤال أو الشرح…', 'A word from the question or explanation…')) + '">' +
      '<p class="mute sm">' + esc(A('يبحث فقط في الأسئلة التي ظهرت لك، حتى لا ترى أسئلة لم تحلها.', 'Searches only questions you have already seen, so unused ones are not spoiled.')) + '</p></div>' + res;
  };

  /* study planner */
  function daysLeft() { return Math.max(0, Math.ceil((new Date(SET.exam) - Date.now()) / 864e5)); }
  V.plan = function () {
    var s = stats(), dl = SET.exam ? daysLeft() : 0, per = dl && s.unused ? Math.ceil(s.unused / Math.max(1, dl - (SET.rev || 7))) : 0;
    var today = new Date().toDateString(), doneToday = 0; BANK.forEach(function (q) { var a = ANS[q.id]; if (a && a.ts && new Date(a.ts).toDateString() === today) doneToday++; });
    return '<div class="card"><div class="ch"><h2>' + esc(A('خطة المذاكرة', 'Study planner')) + '</h2></div>' +
      '<div class="fld"><label>' + esc(A('موعد امتحانك', 'Your exam date')) + '</label><input type="date" class="sel2" data-a="exam" value="' + esc(SET.exam || '') + '"></div>' +
      '<div class="fld"><label>' + esc(A('أيام المراجعة الأخيرة (بلا أسئلة جديدة)', 'Final review days (no new questions)')) + '</label><input type="number" class="sel2" min="0" max="60" data-a="rev" value="' + (SET.rev == null ? 7 : SET.rev) + '"></div></div>' +
      (SET.exam ? '<div class="card"><div class="st"><div><b>' + dl + '</b><span>' + esc(A('يومًا متبقية', 'days left')) + '</span></div><div><b>' + s.unused + '</b><span>' + esc(A('سؤال غير مستخدم', 'unused questions')) + '</span></div>' +
        '<div><b>' + per + '</b><span>' + esc(A('سؤال في اليوم', 'questions a day')) + '</span></div><div><b>' + doneToday + '</b><span>' + esc(A('حللتها اليوم', 'done today')) + '</span></div></div>' +
        (per ? '<div class="bar" style="margin-top:12px"><i style="width:' + Math.min(100, Math.round(doneToday * 100 / per)) + '%"></i></div><p class="mute sm">' + esc(A('هدف اليوم: ' + per + ' سؤال، أي نحو ' + Math.ceil(per / QB.block) + ' كتلة.', 'Today\'s goal: ' + per + ' questions, about ' + Math.ceil(per / QB.block) + ' blocks.')) + '</p>' : '') + '</div>' : '');
  };

  V.labs = function () {
    return '<div class="card lab"><div class="ch"><h2>' + esc(A('القيم المرجعية', 'Lab values')) + '</h2><a href="https://www.usmle.org/exam-resources/lab-values" target="_blank" rel="noopener">usmle.org</a></div>' + labsHTML() + '</div>';
  };
  function labsHTML(f) {
    f = (f || '').toLowerCase();
    return (window.QB_LABS || []).map(function (g) { var r = g[1].filter(function (x) { return !f || (x[0] + ' ' + g[0]).toLowerCase().indexOf(f) >= 0; }); return r.length ? '<h3>' + esc(g[0]) + '</h3><table>' + r.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>' : ''; }).join('') || '<p class="mute">—</p>';
  }

  V.settings = function () {
    var sw = function (k, t) { return '<label class="li"><span class="grow">' + esc(t) + '</span><span class="sw"><input type="checkbox" data-a="set" data-k="' + k + '"' + (SET[k] ? ' checked' : '') + '><i></i></span></label>'; };
    var fs = D.dataset.fs || 'n';
    return '<div class="card"><div class="ch"><h2>' + esc(A('الإعدادات', 'Settings')) + '</h2></div>' +
      '<div class="li"><span class="grow">' + esc(A('اللغة', 'Language')) + '</span><div class="seg" style="width:200px"><button data-a="lang" data-l="ar" class="' + (LANG === 'ar' ? 'on' : '') + '">العربية</button><button data-a="lang" data-l="en" class="' + (LANG === 'en' ? 'on' : '') + '">English</button></div></div>' +
      '<div class="li"><span class="grow">' + esc(A('المظهر', 'Appearance')) + '</span><div class="seg" style="width:200px"><button data-a="theme" data-t="light" class="' + (D.dataset.theme !== 'dark' ? 'on' : '') + '">' + esc(A('فاتح', 'Light')) + '</button><button data-a="theme" data-t="dark" class="' + (D.dataset.theme === 'dark' ? 'on' : '') + '">' + esc(A('داكن', 'Dark')) + '</button></div></div>' +
      '<div class="li"><span class="grow">' + esc(A('حجم نص السؤال', 'Question text size')) + '</span><div class="seg" style="width:240px">' + ['s', 'n', 'l', 'x'].map(function (k) { return '<button data-a="fs" data-f="' + k + '" class="' + (fs === k ? 'on' : '') + '">' + { s: 'A−', n: 'A', l: 'A+', x: 'A++' }[k] + '</button>'; }).join('') + '</div></div>' +
      sw('timer', A('إظهار عدّاد الوقت', 'Show the timer')) + sw('confirm', A('اطلب تأكيدًا قبل إنهاء الاختبار', 'Confirm before ending a test')) + '</div>' +
      '<div class="card"><div class="ch"><h2>' + esc(A('أسئلة البنك', 'Bank questions')) + '</h2></div><p class="mute sm" style="margin-top:0">' +
        esc(BANK.length ? A('في البنك الآن ' + BANK.length + ' سؤالًا.', BANK.length + ' questions in the bank now.') : A('البنك فارغ.', 'The bank is empty.')) + ' ' +
        esc(A('لمراجعة ملف أسئلة قبل نشره، حمّله هنا: يبقى على هذا الجهاز فقط.', 'To check a question file before it is published, load it here: it stays on this device only.')) + '</p>' +
        '<div class="subm"><label class="btn">' + IC.up + esc(A('حمّل ملف أسئلة (JSON)', 'Load a question file (JSON)')) + '<input type="file" accept=".json,application/json" data-a="import" hidden></label>' +
        (SRC === 'device' ? '<button class="btn bad" data-a="unimport">' + esc(A('احذف الملف من الجهاز', 'Remove the file from this device')) + '</button>' : '') + '</div></div>' +
      '<div class="card"><div class="ch"><h2>' + esc(A('التقدّم', 'Progress')) + '</h2></div><p class="mute sm" style="margin-top:0">' + esc(A('يمسح الإجابات والاختبارات والعلامات (تبقى الملاحظات والبطاقات).', 'Clears answers, tests and marks (notes and cards stay).')) + '</p><button class="btn bad" data-a="reset">' + esc(A('أعد ضبط التقدّم', 'Reset progress')) + '</button></div>';
  };

  /* ============ the test screen ============ */
  var T = null, TICK = null, TOOL = '', REV = false;
  function curQ() { return BY[T.qs[T.cur]]; }
  function answered(i) { var a = T.ans[i]; return a && a.c != null; }
  function locked(i) { return REV || T.done || (T.mode === 'tutor' && T.ans[i] && T.ans[i].sub); }
  function openTest(t, i, review) {
    T = t; REV = !!review; T.cur = i == null ? T.cur || 0 : i; TOOL = '';
    if (!REV) { T.qs.forEach(function (id) { SEEN[id] = 1; }); sync(); }
    D.classList.add('tr-on'); draw(); clearInterval(TICK);
    if (!REV) { var last = Date.now(); TICK = setInterval(function () { var n = Date.now(), d = (n - last) / 1000; last = n; if (document.hidden) return;
      T.el += d; var k = T.qs[T.cur]; T.qt[k] = (T.qt[k] || 0) + d; tick(); if (T.lim && T.el >= T.lim) { toast(A('انتهى الوقت', 'Time is up')); finish(); } }, 1000); }
  }
  function tick() { var e = $('.tm'); if (!e) return; if (T.lim) { var left = T.lim - T.el; e.textContent = fmt(left); e.classList.toggle('low', left < 300); } else e.textContent = fmt(T.el); }
  function closeTest() { clearInterval(TICK); if (T && !REV) save(); T = null; D.classList.remove('tr-on'); }
  function save() { var st = $('.stem'); if (st && T && !REV) T.hl[T.qs[T.cur]] = st.innerHTML; var j = TESTS.indexOf(T); if (j >= 0) TESTS[j] = T; sync(); }
  function draw() {
    var q = curQ(), i = T.cur, a = T.ans[i] || {}, show = REV || T.done || (T.mode === 'tutor' && a.sub), x = T.x[i] || [];
    if (!q) { $('#v').innerHTML = '<div class="q">' + esc(A('هذا السؤال لم يعد في البنك.', 'This question is no longer in the bank.')) + '</div>'; return; }
    var stem = (T.hl && T.hl[q.id]) || esc(q.stem).replace(/\n/g, '<br>');
    var ch = '<ul class="ch-l' + (locked(i) ? ' lock' : '') + '">' + q.ch.map(function (c, k) {
      var cls = x.indexOf(k) >= 0 ? 'x' : ''; if (show) { if (k === q.a) cls += ' ok'; else if (k === a.c) cls += ' no'; } else if (a.c === k) cls += ' sel';
      return '<li class="' + cls + '" data-a="pick" data-k="' + k + '"><span class="lt">' + L(k) + '</span><span class="tx">' + esc(c) + '</span></li>'; }).join('') + '</ul>';
    var xp = '';
    if (show) {
      var st = a.c == null ? 'om' : a.c === q.a ? 'ok' : 'no';
      xp = '<div class="xp"><div class="res ' + st + '">' + (st === 'ok' ? '✓ ' + esc(A('إجابة صحيحة', 'Correct')) : st === 'no' ? '✕ ' + esc(A('إجابة خاطئة', 'Incorrect')) : '– ' + esc(A('لم تُجب', 'Omitted'))) +
        '<small>' + esc(A('الإجابة الصحيحة', 'Correct answer')) + ': ' + L(q.a) + (a.t || T.qt[q.id] ? ' · ' + fmt(a.t || T.qt[q.id]) : '') + '</small></div>' +
        (q.exp ? '<h3>' + esc(A('الشرح', 'Explanation')) + '</h3><div>' + q.exp + '</div>' : '') +
        (q.why ? '<h3>' + esc(A('الخيارات الأخرى', 'Other choices')) + '</h3>' + q.why.map(function (w, k) { return w && k !== q.a ? '<p><b>(' + L(k) + ')</b> ' + w + '</p>' : ''; }).join('') : '') +
        (q.obj ? '<h3>' + esc(A('الهدف التعليمي', 'Educational objective')) + '</h3><div class="obj"><b>EDUCATIONAL OBJECTIVE</b>' + q.obj + '</div>' : '') +
        '<div class="tags"><span class="pill">' + esc(SYS[q.sys]) + '</span><span class="pill">' + esc(DISC[q.disc]) + '</span>' + (q.topic ? '<span class="pill">' + esc(q.topic) + '</span>' : '') + '</div>' +
        (q.src ? '<div class="src">' + esc(A('المصدر', 'Source')) + ': ' + esc(q.src) + '</div>' : '') +
        '<div class="acts"><button class="btn" data-a="cardfrom">' + IC.card + esc(A('أضف إلى البطاقات', 'Add to flashcards')) + '</button><button class="btn" data-a="note" data-q="' + esc(q.id) + '">' + IC.note + esc(NOTES[q.id] ? A('ملاحظتي', 'My note') : A('ملاحظة', 'Note')) + '</button></div></div>';
    }
    var mk = T.mark[q.id], n = T.qs.length;
    $('#v').innerHTML = '<div class="tr"><div class="trt"><button class="ib" data-a="tnav" aria-label="' + esc(A('قائمة الأسئلة', 'Question list')) + '">' + IC.grid + '</button>' +
      '<div class="itm">' + esc(A('السؤال', 'Item')) + ' ' + (i + 1) + ' / ' + n + '<small>' + (REV ? esc(A('مراجعة', 'Review')) : esc(modeName(T.mode))) + ' · ID ' + esc(q.id) + '</small></div>' +
      '<button class="ib' + (mk ? ' on' : '') + '" data-a="mark" aria-label="Mark">' + IC.flag + '</button><span class="sp"></span>' +
      (!REV && (T.lim || T.timer && SET.timer) ? '<span class="tm"></span>' : '') +
      '<button class="ib" data-a="tprev" aria-label="Previous"' + (i ? '' : ' disabled') + '>' + IC.back + '</button><button class="ib" data-a="tnext" aria-label="Next"' + (i < n - 1 ? '' : ' disabled') + '>' + IC.next + '</button></div>' +
      '<div class="trb"><button data-a="tool" data-t="hl" class="' + (TOOL === 'hl' ? 'on' : '') + '">' + IC.hl + esc(A('تظليل', 'Highlight')) + '</button>' +
      '<button data-a="tool" data-t="x" class="' + (TOOL === 'x' ? 'on' : '') + '">' + IC.strike + esc(A('شطب', 'Strike')) + '</button>' +
      '<button data-a="labs">' + IC.lab + esc(A('القيم', 'Lab values')) + '</button><button data-a="calc">' + IC.calc + esc(A('آلة حاسبة', 'Calculator')) + '</button>' +
      '<button data-a="note" data-q="' + esc(q.id) + '">' + IC.note + esc(A('ملاحظات', 'Notes')) + '</button><button data-a="tfont">' + IC.font + esc(A('حجم النص', 'Text size')) + '</button></div>' +
      '<div class="trw' + (show ? ' ex' : '') + '"><div class="q">' + (q.img ? '<img src="' + esc(q.img) + '" alt="">' : '') + '<div class="stem">' + stem + '</div>' + (q.ask ? '<div class="ask">' + esc(q.ask) + '</div>' : '') + ch +
      (!show && !REV && T.mode === 'tutor' ? '<div class="subm"><button class="btn pri" data-a="submit"' + (a.c == null ? ' disabled' : '') + '>' + esc(A('أرسل الإجابة', 'Submit')) + '</button></div>' : '') + '</div>' + xp + '</div>' +
      '<div class="trf">' + (REV ? '<button class="btn" data-a="tquit">' + IC.x + esc(A('إنهاء المراجعة', 'End review')) + '</button>'
        : '<button class="btn" data-a="suspend">' + IC.pause + esc(A('تعليق', 'Suspend')) + '</button><button class="btn acc" data-a="endblk">' + IC.stop + esc(A('إنهاء الكتلة', 'End block')) + '</button>') +
      '<span class="sp"></span><button class="btn" data-a="tprev"' + (i ? '' : ' disabled') + '>' + IC.back + '<span class="bl">' + esc(A('السابق', 'Previous')) + '</span></button><button class="btn" data-a="tnext"' + (i < n - 1 ? '' : ' disabled') + '><span class="bl">' + esc(A('التالي', 'Next')) + '</span>' + IC.next + '</button></div></div>';
    tick(); window.scrollTo(0, 0);
  }
  function pick(k) {
    var i = T.cur; if (locked(i)) return;
    if (TOOL === 'x') { var x = T.x[i] = T.x[i] || [], j = x.indexOf(k); if (j >= 0) x.splice(j, 1); else x.push(k); save(); draw(); return; }
    var a = T.ans[i] = T.ans[i] || {}; a.c = a.c === k && T.mode === 'timed' ? null : k; save(); draw();
  }
  function record(i) {
    var q = BY[T.qs[i]]; if (!q) return; var a = T.ans[i] || {};
    a.t = Math.round(T.qt[q.id] || 0); T.ans[i] = a;
    ANS[q.id] = { c: a.c == null ? null : a.c, ok: a.c === q.a, t: a.t, ts: Date.now(), test: T.id };
  }
  function submit() { var i = T.cur, a = T.ans[i]; if (!a || a.c == null) return; a.sub = 1; record(i); save(); draw(); }
  function finish() {
    clearInterval(TICK); save();
    T.qs.forEach(function (id, i) { if (T.mode === 'timed' || !(T.ans[i] && T.ans[i].sub)) record(i); });
    T.done = 1; T.fin = Date.now(); var id = T.id; save(); T = null; D.classList.remove('tr-on'); location.hash = '#res/' + id;
  }

  /* ---------- sheets ---------- */
  function sheet(title, body, wide) {
    var s = $('#sheet'); s.innerHTML = '<div class="sb"' + (wide ? ' style="max-width:820px"' : '') + '><div class="sh-h"><h2>' + esc(title) + '</h2><button class="x" data-a="shx" aria-label="Close">' + IC.x + '</button></div>' + body + '</div>';
    s.hidden = false;
  }
  function shx() { var s = $('#sheet'); s.hidden = true; s.innerHTML = ''; }
  var CALC = '0';
  function calcHTML() { var K = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '±', '+', 'C', '(', ')', '=']; return '<div class="calc"><div class="scr">' + esc(CALC) + '</div><div class="keys">' + K.map(function (k) { return '<button data-a="ck" data-k="' + k + '" class="' + ('÷×−+()'.indexOf(k) >= 0 ? 'o' : k === '=' ? 'e' : '') + '">' + k + '</button>'; }).join('') + '</div></div>'; }
  function calcKey(k) {
    if (k === 'C') CALC = '0';
    else if (k === '=') { try { var ex = CALC.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); if (!/^[\d+\-*/(). ]+$/.test(ex)) throw 0; var r = Function('"use strict";return (' + ex + ')')(); CALC = isFinite(r) ? String(+r.toFixed(10)) : 'Error'; } catch (e) { CALC = 'Error'; } }
    else if (k === '±') { CALC = CALC.charAt(0) === '-' ? CALC.slice(1) : '-' + CALC; }
    else CALC = (CALC === '0' || CALC === 'Error') && /[\d(]/.test(k) ? k : CALC + k;
    $('.calc .scr').textContent = CALC;
  }

  /* ---------- router ---------- */
  function render() {
    var h = location.hash.slice(1) || 'home', parts = h.split('/'); ROUTE = h;
    if (parts[0] === 'test') { if (T) return; var s0 = TESTS.filter(function (x) { return !x.done; }).slice(-1)[0]; if (s0) { head(); openTest(s0); return; } }
    if (parts[0] !== 'rev' && T) closeTest();
    head();
    if (parts[0] === 'rev') { var t = TESTS.filter(function (x) { return x.id === parts[1]; })[0]; if (t) { openTest(t, +parts[2] || 0, true); return; } }
    var f = V[parts[0]] || V.home; $('#v').innerHTML = f(parts[1]);
  }
  window.addEventListener('hashchange', render);

  /* ---------- actions ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el) { if (e.target.id === 'sheet') shx(); return; }
    var a = el.dataset.a, d = el.dataset;
    if (el.tagName === 'INPUT' && el.type !== 'checkbox') return;
    switch (a) {
      case 'exit': goBack(); break;
      case 'mode': CR.mode = d.m; S('crset', CR); render(); break;
      case 'crtimer': CR.timer = el.checked ? 1 : 0; S('crset', CR); break;
      case 'pool': var j = CR.pools.indexOf(d.p); if (d.p === 'all') CR.pools = ['all']; else { CR.pools = CR.pools.filter(function (x) { return x !== 'all'; }); if (j >= 0) CR.pools.splice(j, 1); else CR.pools.push(d.p); } if (!CR.pools.length) CR.pools = ['unused']; S('crset', CR); render(); break;
      case 'all': var key = d.k, arr = (key === 'sys' ? QB.sys : QB.disc).map(function (s) { return s[0]; }); CR[key] = CR[key].length ? [] : arr; S('crset', CR); render(); break;
      case 'sys': case 'disc': break;
      case 'start': var ids = shuffle(picked().map(function (q) { return q.id; })).slice(0, CR.n); if (!ids.length) return; var t = newTest(ids, CR.mode, { pools: CR.pools, sys: CR.sys, disc: CR.disc }); location.hash = '#test'; openTest(t, 0); break;
      case 'resume': var r = TESTS.filter(function (x) { return x.id === d.i; })[0]; if (r) { location.hash = '#test'; openTest(r); } break;
      case 'drop': if (confirm(A('حذف هذا الاختبار المعلّق؟', 'Delete this suspended test?'))) { TESTS = TESTS.filter(function (x) { return x.id !== d.i; }); sync(); render(); } break;
      case 'retake': var o = TESTS.filter(function (x) { return x.id === d.i; })[0]; if (!o) return;
        var w = o.qs.filter(function (id, i) { var aa = o.ans[i]; return BY[id] && (!aa || aa.c == null || aa.c !== BY[id].a); }); if (!w.length) return;
        var nt = newTest(shuffle(w.slice()), o.mode, { retake: o.id }); location.hash = '#test'; openTest(nt, 0); break;
      case 'pick': if (T) pick(+d.k); break;
      case 'submit': if (T) submit(); break;
      case 'tprev': if (T && T.cur > 0) { save(); T.cur--; draw(); if (REV) history.replaceState(null, '', '#rev/' + T.id + '/' + T.cur); } break;
      case 'tnext': if (T && T.cur < T.qs.length - 1) { save(); T.cur++; draw(); if (REV) history.replaceState(null, '', '#rev/' + T.id + '/' + T.cur); } break;
      case 'mark': if (!T) return; var qid = T.qs[T.cur]; if (T.mark[qid]) { delete T.mark[qid]; delete MARK[qid]; } else { T.mark[qid] = 1; MARK[qid] = 1; } save(); draw(); break;
      case 'tool': TOOL = TOOL === d.t ? '' : d.t; draw(); toast(TOOL === 'hl' ? A('ظلّل نصًا في السؤال؛ المس التظليل لإزالته', 'Select text in the question; tap a highlight to remove it') : TOOL === 'x' ? A('المس خيارًا لشطبه', 'Tap a choice to strike it out') : A('أُوقفت الأداة', 'Tool off')); break;
      case 'tnav': sheet(A('الأسئلة', 'Questions'), '<div class="nav">' + T.qs.map(function (id, i) { var cls = (i === T.cur ? 'cur ' : '') + (REV || T.done || (T.ans[i] && T.ans[i].sub) ? (answered(i) ? (T.ans[i].c === (BY[id] || {}).a ? 'ok' : 'no') : '') : answered(i) ? 'a' : '');
        return '<button class="' + cls + '" data-a="goq" data-i="' + i + '">' + (i + 1) + (T.mark[id] ? '<i></i>' : '') + '</button>'; }).join('') + '</div><p class="mute sm">' +
        esc(A('المُجاب: ' + T.qs.filter(function (x, i) { return answered(i); }).length + ' / ' + T.qs.length + ' · النقطة الحمراء = معلَّم', 'Answered: ' + T.qs.filter(function (x, i) { return answered(i); }).length + ' / ' + T.qs.length + ' · red dot = marked')) + '</p>'); break;
      case 'goq': shx(); save(); T.cur = +d.i; draw(); break;
      case 'labs': sheet(A('القيم المرجعية', 'Lab values'), '<input type="search" class="sel2" style="width:100%" data-a="labf" placeholder="' + esc(A('ابحث: sodium، TSH…', 'Search: sodium, TSH…')) + '"><div class="lab" id="labw">' + labsHTML() + '</div>', true); break;
      case 'calc': sheet(A('آلة حاسبة', 'Calculator'), calcHTML()); break;
      case 'ck': calcKey(d.k); break;
      case 'tfont': sheet(A('حجم النص', 'Text size'), '<div class="seg">' + ['s', 'n', 'l', 'x'].map(function (k) { return '<button data-a="fs" data-f="' + k + '" class="' + ((D.dataset.fs || 'n') === k ? 'on' : '') + '">' + { s: 'A−', n: 'A', l: 'A+', x: 'A++' }[k] + '</button>'; }).join('') + '</div>'); break;
      case 'fs': D.dataset.fs = d.f; try { localStorage.setItem('qb-fs', JSON.stringify(d.f)); } catch (x) {} $$('[data-a=fs]').forEach(function (b) { b.classList.toggle('on', b.dataset.f === d.f); }); break;
      case 'note': var nq = d.q, cur = NOTES[nq] ? NOTES[nq].t : '';
        sheet(A('ملاحظة على السؤال', 'Note on this question'), '<textarea id="ntx" placeholder="' + esc(A('اكتب ملاحظتك…', 'Write your note…')) + '">' + esc(cur) + '</textarea><div class="subm"><button class="btn pri" data-a="nsave" data-q="' + esc(nq) + '">' + esc(A('احفظ', 'Save')) + '</button>' + (cur ? '<button class="btn bad" data-a="ndel" data-q="' + esc(nq) + '">' + esc(A('احذف', 'Delete')) + '</button>' : '') + '</div>'); setTimeout(function () { var t2 = $('#ntx'); if (t2) t2.focus(); }, 50); break;
      case 'nsave': var v = ($('#ntx').value || '').trim(); if (v) NOTES[d.q] = { t: v, ts: Date.now() }; else delete NOTES[d.q]; sync(); shx(); toast(A('حُفظت الملاحظة', 'Note saved')); if (T) draw(); else render(); break;
      case 'ndel': delete NOTES[d.q]; sync(); shx(); if (T) draw(); else render(); break;
      case 'cardfrom': var cq = curQ(); sheet(A('بطاقة جديدة', 'New flashcard'), cardForm('', cq && cq.obj ? cq.obj.replace(/<[^>]+>/g, '') : '', cq ? cq.id : '')); break;
      case 'cardnew': sheet(A('بطاقة جديدة', 'New flashcard'), cardForm('', '', '')); break;
      case 'csave': var f1 = $('#cf').value.trim(), b1 = $('#cb').value.trim(); if (!f1 || !b1) { toast(A('اكتب الوجهين', 'Fill both sides')); return; }
        CARDS.push({ id: 'c' + Date.now().toString(36), f: f1, b: b1, q: d.q || '', due: 0, iv: 0, ts: Date.now() }); sync(); shx(); toast(A('أُضيفت البطاقة', 'Card added')); if (!T) render(); break;
      case 'flip': FCF = FCF ? 0 : 1; render(); break;
      case 'grade': var c = CARDS.filter(function (x) { return x.id === d.c; })[0]; if (c) { var g = +d.g; c.iv = g === 0 ? 0 : Math.max(1, Math.round((c.iv || 0.5) * (g === 2 ? 3 : 2))); c.due = Date.now() + (g === 0 ? 6e5 : c.iv * 864e5); sync(); } FCF = 0; FCI++; render(); break;
      case 'carddel': CARDS = CARDS.filter(function (x) { return x.id !== d.c; }); sync(); FCF = 0; render(); break;
      case 'peek': var pq = BY[d.q]; if (!pq) return; var pt = TESTS.filter(function (x) { return x.done && x.qs.indexOf(d.q) >= 0; }).slice(-1)[0];
        if (pt) location.hash = '#rev/' + pt.id + '/' + pt.qs.indexOf(d.q); else toast(A('لم يكتمل اختبار فيه هذا السؤال بعد', 'No finished test holds this question yet')); break;
      case 'suspend': save(); var sid = T.id; closeTest(); toast(A('عُلّق الاختبار؛ تابعه من «اختباراتي»', 'Test suspended; resume it from «My tests»')); location.hash = '#tests'; void sid; break;
      case 'endblk': var un = T.qs.filter(function (x, i) { return !answered(i); }).length;
        if (SET.confirm || un) { sheet(A('إنهاء الكتلة', 'End block'), '<p>' + esc(un ? A('لم تُجب عن ' + un + ' سؤالًا. ستُحسب متروكة.', un + ' questions are unanswered and will count as omitted.') : A('هل تريد إنهاء الاختبار ورؤية النتيجة؟', 'End the test and see the results?')) + '</p><div class="subm"><button class="btn acc" data-a="endok">' + esc(A('أنهِ الاختبار', 'End the test')) + '</button><button class="btn" data-a="shx">' + esc(A('تابع الحل', 'Keep going')) + '</button></div>'); }
        else finish(); break;
      case 'endok': shx(); finish(); break;
      case 'tquit': var qt = T.id; closeTest(); location.hash = '#res/' + qt; break;
      case 'shx': shx(); break;
      case 'set': SET[d.k] = el.checked ? 1 : 0; sync(); break;
      case 'lang': try { localStorage.setItem('ish-lang', JSON.stringify(d.l)); } catch (x) {} location.reload(); break;
      case 'theme': try { localStorage.setItem('ish-theme', JSON.stringify(d.t)); } catch (x) {} D.dataset.theme = d.t; render(); break;
      case 'unimport': idbPut(XID + '.' + PID, []).then(function () { location.reload(); }); break;
      case 'reset': if (confirm(A('مسح كل الإجابات والاختبارات والعلامات؟', 'Clear every answer, test and mark?'))) { ANS = {}; SEEN = {}; MARK = {}; TESTS = []; sync(); render(); } break;
    }
  });
  function cardForm(f, b, q) {
    return '<div class="fld"><label>' + esc(A('الوجه الأمامي (سؤال)', 'Front (question)')) + '</label><textarea id="cf" style="min-height:80px">' + esc(f) + '</textarea></div>' +
      '<div class="fld"><label>' + esc(A('الوجه الخلفي (إجابة)', 'Back (answer)')) + '</label><textarea id="cb" style="min-height:80px">' + esc(b) + '</textarea></div>' +
      '<div class="subm"><button class="btn pri" data-a="csave" data-q="' + esc(q) + '">' + esc(A('أضف البطاقة', 'Add card')) + '</button></div>';
  }
  document.addEventListener('input', function (e) {
    var el = e.target, a = el.dataset && el.dataset.a; if (!a) return;
    if (a === 'n') { var max = +el.max || 1; CR.n = Math.max(1, Math.min(max, +el.value || 1)); S('crset', CR); $$('[data-a=n]').forEach(function (x) { if (x !== el) x.value = CR.n; }); var g = $('.gobar .grow'); if (g && CR.mode === 'timed') render(); }
    if (a === 'labf') $('#labw').innerHTML = labsHTML(el.value);
    if (a === 'sq') { SQ = el.value; clearTimeout(V.st); V.st = setTimeout(function () { var p = el.selectionStart; render(); var s2 = $('[data-a=sq]'); if (s2) { s2.focus(); s2.setSelectionRange(p, p); } }, 300); }
    if (a === 'exam') { SET.exam = el.value; sync(); render(); }
    if (a === 'rev') { SET.rev = Math.max(0, +el.value || 0); sync(); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, k = el.dataset && el.dataset.k;
    if ((k === 'sys' || k === 'disc') && el.type === 'checkbox') { var arr = CR[k], j = arr.indexOf(el.value); if (el.checked && j < 0) arr.push(el.value); if (!el.checked && j >= 0) arr.splice(j, 1); S('crset', CR); render(); }
    if (el.dataset && el.dataset.a === 'import' && el.files && el.files[0]) {
      var fr = new FileReader(); fr.onload = function () {
        try { var j = JSON.parse(fr.result), list = Array.isArray(j) ? j : j.questions || [], ok = list.map(norm).filter(Boolean);
          if (!ok.length) throw new Error(A('لم يُعثر على أسئلة صالحة', 'No valid questions found'));
          idbPut(XID + '.' + PID, list).then(function () { alert(A('حُمّل ' + ok.length + ' سؤالًا' + (list.length - ok.length ? '، ورُفض ' + (list.length - ok.length) + ' لنقص فيه' : '') + '.', ok.length + ' questions loaded' + (list.length - ok.length ? ', ' + (list.length - ok.length) + ' rejected as incomplete' : '') + '.')); location.reload(); });
        } catch (x) { alert(A('تعذّر قراءة الملف: ', 'Could not read the file: ') + x.message); }
      }; fr.readAsText(el.files[0]);
    }
  });
  /* highlighting: select text in the stem while the tool is on; tap a highlight to remove it */
  function hlUp() {
    if (!T || TOOL !== 'hl') return; var s = window.getSelection(), st = $('.stem'); if (!s || s.isCollapsed || !st) return;
    var r = s.getRangeAt(0); if (!st.contains(r.commonAncestorContainer)) return;
    try { var m = document.createElement('mark'); m.appendChild(r.extractContents()); r.insertNode(m); s.removeAllRanges(); T.hl[T.qs[T.cur]] = st.innerHTML; save(); } catch (x) {}
  }
  document.addEventListener('mouseup', hlUp); document.addEventListener('touchend', function () { setTimeout(hlUp, 30); });
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('.stem mark'); if (!m || !T || TOOL !== 'hl') return;
    var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); T.hl[T.qs[T.cur]] = $('.stem').innerHTML; save();
  });
  /* right-click on a choice strikes it out (as on the real exam) */
  document.addEventListener('contextmenu', function (e) {
    var li = e.target.closest && e.target.closest('.ch-l li'); if (!li || !T || locked(T.cur)) return; e.preventDefault();
    var k = +li.dataset.k, x = T.x[T.cur] = T.x[T.cur] || [], j = x.indexOf(k); if (j >= 0) x.splice(j, 1); else x.push(k); save(); draw();
  });
  /* keyboard: ← → move, A–E choose, Enter submit, M mark */
  document.addEventListener('keydown', function (e) {
    if (!T || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || !$('#sheet').hidden) { if (e.key === 'Escape') shx(); return; }
    var k = e.key;
    if (k === 'ArrowRight') $('[data-a=tnext]').click(); else if (k === 'ArrowLeft') $('[data-a=tprev]').click();
    else if (/^[a-j]$/i.test(k) && curQ() && k.toUpperCase().charCodeAt(0) - 65 < curQ().ch.length) pick(k.toUpperCase().charCodeAt(0) - 65);
    else if (k === 'Enter' && T.mode === 'tutor') submit(); else if (k === 'm' || k === 'M') $('[data-a=mark]').click();
  });
  window.addEventListener('pagehide', function () { if (T && !REV) save(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && T && !REV) save(); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  loadBank().then(function () {
    if (location.hash === '#test') { var t = TESTS.filter(function (x) { return !x.done; }).slice(-1)[0]; if (t) { head(); openTest(t); return; } location.hash = ''; }
    render();
  });
})();
