/* Install pop-up (owner, 3 Dec 2026: «these pop-up messages to download the app, I want them in my app: the main app, the Master Review
   books, the House Officer guide and the Permanent Exam app»). One file for every app of the site: the SMRA page (/), a book opened as its
   own app (/?app=<book>), the HO Guide (/ho/) and the Permanent Exam (/exam/) load it.
   - A card at the bottom: the app's icon, «تثبيت التطبيق», «ثبّت … على هاتفك للوصول السريع بملء الشاشة», «تثبيت الآن» and «لاحقًا».
     «تثبيت الآن» opens the browser's own install window (Android Chrome, Chrome/Edge on computers: beforeinstallprompt); on an iPhone it
     shows the Safari steps; inside an in-app browser on Android (WhatsApp, Facebook …) it opens the page in Chrome.
   - Shown only in a browser tab (never in the installed app, never inside a frame), after a few seconds and when nothing else covers the
     screen; «لاحقًا» or ✕ = not again for 3 days; installed = never again (localStorage is shared by the four apps: same address).
   - Inside SMRA, opening the HO Guide, the Permanent Exam or a book offers that one as its own app: «تثبيت الآن» opens its own address
     with ?install=1 in a new tab, where its own card appears at once.
   Keys: ipop-done-<id>, ipop-later-<id> (localStorage), ipop-seen-<id> (sessionStorage). */
(function () {
  if (window.InstPop) return;
  var LATER = 3 * 864e5, DELAY = 5000, SUBDELAY = 6000;
  var APPS = {
    smra: { ar: 'تطبيق SMRA', en: 'the SMRA app', icon: '/icon-192.png', color: '#086981', url: '/' },
    surgery: { ar: 'كتاب Surgery Master Review', en: 'Surgery Master Review', icon: '/img/apps/surgery-192.png', color: '#1f4e8c', url: '/?app=surgery&install=1#book/surgery' },
    pediatrics: { ar: 'كتاب Pediatrics Master Review', en: 'Pediatrics Master Review', icon: '/img/apps/pediatrics-192.png', color: '#1e6b45', url: '/?app=pediatrics&install=1#book/pediatrics' },
    obstetrics: { ar: 'كتاب Obstetrics Master Review', en: 'Obstetrics Master Review', icon: '/img/apps/obstetrics-192.png', color: '#5b3d8f', url: '/?app=obstetrics&install=1#book/obstetrics' },
    medicine: { ar: 'كتاب Medicine Master Review', en: 'Medicine Master Review', icon: '/img/apps/medicine-192.png', color: '#8e1b3a', url: '/?app=medicine&install=1#book/medicine' },
    ho: { ar: 'دليل HO Guide', en: 'HO Guide', icon: '/ho/img/ho-192.png', color: '#0a5562', url: '/ho/?install=1' },
    exam: { ar: 'تطبيق Permanent Exam', en: 'the Permanent Exam app', icon: '/exam/img/ex-192.png', color: '#0e3b72', url: '/exam/?install=1' }
  };
  var path = location.pathname, ME = /^\/ho\//.test(path) ? 'ho' : /^\/exam\//.test(path) ? 'exam' : (window.ISH_APP && APPS[window.ISH_APP] ? window.ISH_APP : 'smra');
  var ua = navigator.userAgent || '';
  var IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document), ANDROID = /Android/.test(ua);
  var SAFARI = IOS && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\/|Snapchat|GSA\//.test(ua);
  var WEBVIEW = ANDROID && (/; wv\)/.test(ua) || /FBAN|FBAV|Instagram|Line\/|Snapchat|Telegram/.test(ua));
  var PHONE = IOS || ANDROID || matchMedia('(pointer: coarse)').matches;
  var WANT = /[?&]install=1(&|$)/.test(location.search);
  var INFRAME = false; try { INFRAME = window.top !== window; } catch (e) { INFRAME = true; }
  function standalone() { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function AR() { var l = 'ar'; try { l = JSON.parse(lg('ish-lang') || '"ar"'); } catch (e) {} return l !== 'en'; }
  function A(a, e) { return AR() ? a : e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* the browser's install window, kept for «تثبيت الآن» (the app's own install buttons keep their own copy of the same event) */
  var BIP = null, bipWait = [];
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); BIP = e; bipWait.splice(0).forEach(function (f) { f(); }); });
  window.addEventListener('appinstalled', function () { ls('ipop-done-' + ME, '1'); hide(); });
  if (standalone() && !INFRAME) ls('ipop-done-' + ME, '1');

  function allowed(id) {
    if (lg('ipop-done-' + id)) return false;
    var t = +lg('ipop-later-' + id) || 0; if (Date.now() - t < LATER) return false;
    return !ss('ipop-seen-' + id);
  }
  /* something else on the screen (the welcome, a sheet, a dialog): wait */
  function busy() {
    if (document.getElementById('smwel')) return true;
    var d = document.querySelectorAll('[aria-modal="true"],[role="dialog"],#sheet:not([hidden]),.sh:not([hidden])');
    for (var i = 0; i < d.length; i++) if (d[i].id !== 'ipop' && d[i].getClientRects().length && getComputedStyle(d[i]).visibility !== 'hidden') return true;
    return false;
  }
  /* above a bottom bar that is on the screen */
  function bottom() {
    var b = 0, els = document.querySelectorAll('#tabs, #bn, nav.bn');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect(), cs = getComputedStyle(els[i]);
      if (r.height && cs.display !== 'none' && cs.visibility !== 'hidden' && (cs.position === 'fixed' || cs.position === 'sticky') && r.bottom >= innerHeight - 2) b = Math.max(b, innerHeight - r.top);
    }
    return b;
  }

  var CSS = '#ipop{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;max-width:440px;margin:0 auto;' +
    'background:#fff;color:#14202b;border:1px solid #dfe7ee;border-radius:22px;box-shadow:0 18px 50px rgba(10,30,45,.22),0 2px 8px rgba(10,30,45,.08);' +
    'padding:16px 16px 14px;font-family:Cairo,Pop,Inter,system-ui,sans-serif;transform:translateY(140%);opacity:0;transition:transform .45s cubic-bezier(.2,.9,.25,1.1),opacity .3s}' +
    '#ipop.on{transform:none;opacity:1}#ipop *{box-sizing:border-box}' +
    '#ipop .ip-r{display:flex;align-items:flex-start;gap:12px}' +
    '#ipop .ip-i{flex:none;width:54px;height:54px;border-radius:16px;background:color-mix(in srgb,var(--ipc) 10%,#fff);border:1px solid color-mix(in srgb,var(--ipc) 22%,#fff);display:grid;place-items:center;overflow:hidden}' +
    '#ipop .ip-i img{width:44px;height:44px;border-radius:11px;object-fit:cover;display:block}' +
    '#ipop .ip-t{flex:1;min-width:0}#ipop h3{margin:2px 0 3px;font-size:17px;font-weight:800;line-height:1.35;color:#14202b}' +
    '#ipop p{margin:0;font-size:14px;line-height:1.6;color:#55636f}#ipop bdi{font-weight:700;color:#24323e}' +
    '#ipop .ip-x{flex:none;width:34px;height:34px;margin:-4px;border:0;background:none;border-radius:50%;color:#5b6772;font-size:22px;line-height:1;cursor:pointer;display:grid;place-items:center}' +
    '#ipop .ip-x:hover{background:#f0f3f6}' +
    '#ipop .ip-b{display:flex;align-items:center;gap:14px;margin-top:14px;padding-inline-start:66px}' +
    '#ipop .ip-go{display:inline-flex;align-items:center;gap:9px;border:0;border-radius:14px;padding:11px 20px;background:var(--ipc);color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 6px 16px color-mix(in srgb,var(--ipc) 35%,transparent)}' +
    '#ipop .ip-go svg{width:19px;height:19px;flex:none}#ipop .ip-go:active{transform:scale(.97)}' +
    '#ipop .ip-l{border:0;background:none;font:inherit;font-size:15px;font-weight:700;color:#5b6772;padding:10px 6px;cursor:pointer}' +
    '#ipop ol{margin:12px 0 0;padding:0;list-style:none;counter-reset:s}#ipop ol li{counter-increment:s;display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.55;color:#24323e;padding:5px 0}' +
    '#ipop ol li::before{content:counter(s);flex:none;width:22px;height:22px;border-radius:50%;background:var(--ipc);color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center;margin-top:1px}' +
    '#ipop .ip-ok{color:#0f7a4f;font-weight:700}' +
    'html[data-theme="dark"] #ipop{background:#17232e;color:#eef3f7;border-color:#2b3a47}html[data-theme="dark"] #ipop h3,html[data-theme="dark"] #ipop bdi,html[data-theme="dark"] #ipop ol li{color:#eef3f7}' +
    'html[data-theme="dark"] #ipop p,html[data-theme="dark"] #ipop .ip-l,html[data-theme="dark"] #ipop .ip-x{color:#a9b6c2}html[data-theme="dark"] #ipop .ip-i{background:#22313d;border-color:#33444f}html[data-theme="dark"] #ipop .ip-x:hover{background:#22313d}' +
    '@media (max-width:360px){#ipop .ip-b{padding-inline-start:0}}' +
    '@media (min-width:760px){#ipop{left:auto;right:auto;inset-inline-start:22px;margin:0;width:400px}}' +
    '@media (prefers-reduced-motion:reduce){#ipop{transition:none}}';
  var DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>';

  var el = null, CUR = '';
  function hide(later) {
    if (later && CUR) ls('ipop-later-' + CUR, String(Date.now()));
    if (!el) return; var e = el; el = null; CUR = ''; e.classList.remove('on'); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 450);
  }
  function steps() {
    if (IOS) return (SAFARI ? [] : [A('افتح هذه الصفحة في متصفح Safari.', 'Open this page in Safari.')]).concat([
      A('اضغط زر المشاركة ⬆️ في شريط Safari.', 'Tap the Share button ⬆️ in the Safari bar.'),
      A('اختر «إضافة إلى الشاشة الرئيسية».', 'Choose «Add to Home Screen».'),
      A('اضغط «إضافة»، فيظهر التطبيق على شاشتك.', 'Tap «Add»: the app appears on your home screen.')]);
    if (ANDROID) return [A('افتح هذه الصفحة في Chrome.', 'Open this page in Chrome.'), A('اضغط ⋮ أعلى الشاشة.', 'Tap ⋮ at the top of the screen.'),
      A('اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'Choose «Install app» or «Add to Home screen».')];
    return [A('في Chrome أو Edge اضغط زر التثبيت في شريط العنوان، أو القائمة ⋮ ← «تثبيت».', 'In Chrome or Edge press the install button in the address bar, or the ⋮ menu → «Install».')];
  }
  /* kind: 'own' = this page's own app; 'sub' = another app opened inside SMRA */
  function show(id, kind) {
    if (el) return; var a = APPS[id]; if (!a) return;
    CUR = id; ss('ipop-seen-' + id, '1');
    if (!document.getElementById('ipop-css')) { var st = document.createElement('style'); st.id = 'ipop-css'; st.textContent = CSS; document.head.appendChild(st); }
    var ar = AR(), name = ar ? a.ar : a.en;
    el = document.createElement('div'); el.id = 'ipop'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', A('تثبيت التطبيق', 'Install the app'));
    el.dir = ar ? 'rtl' : 'ltr'; el.lang = ar ? 'ar' : 'en'; el.style.setProperty('--ipc', a.color);
    var where = PHONE ? A('على هاتفك', 'on your phone') : A('على جهازك', 'on your device');
    var txt = kind === 'sub' ? A('ثبّت ', 'Install ') + '<bdi>' + esc(name) + '</bdi>' + A(' ' + where + ' كتطبيق مستقل يفتح مباشرة بملء الشاشة.', ' ' + where + ' as its own app that opens straight away, full screen.')
      : A('ثبّت ', 'Install ') + '<bdi>' + esc(name) + '</bdi>' + A(' ' + where + ' للوصول السريع بملء الشاشة.', ' ' + where + ' for quick, full-screen access.');
    var go = WEBVIEW && kind === 'own' ? A('افتح في Chrome', 'Open in Chrome') : A('تثبيت الآن', 'Install now');
    el.innerHTML = '<div class="ip-r"><span class="ip-i"><img src="' + esc(a.icon) + '" alt=""></span><div class="ip-t"><h3>' + esc(A('تثبيت التطبيق', 'Install the app')) + '</h3><p>' + txt + '</p></div>' +
      '<button type="button" class="ip-x" aria-label="' + esc(A('إغلاق', 'Close')) + '">×</button></div>' +
      '<div class="ip-s"></div><div class="ip-b"><button type="button" class="ip-go">' + DL + '<span>' + esc(go) + '</span></button><button type="button" class="ip-l">' + esc(A('لاحقًا', 'Later')) + '</button></div>';
    document.body.appendChild(el);
    var b = bottom(); if (b) el.style.bottom = 'calc(' + (b + 10) + 'px + 0px)';
    el.querySelector('.ip-x').onclick = function () { hide(true); };
    el.querySelector('.ip-l').onclick = function () { hide(true); };
    el.querySelector('.ip-go').onclick = function () { install(id, kind); };
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (el) el.classList.add('on'); }); });
  }
  function install(id, kind) {
    var a = APPS[id];
    if (kind === 'sub') { hide(true); window.open(a.url, '_blank', 'noopener'); return; }
    if (BIP) {
      var e = BIP; BIP = null;
      try {
        e.prompt();
        (e.userChoice || Promise.resolve({})).then(function (c) {
          if (c && c.outcome === 'accepted') { ls('ipop-done-' + id, '1'); done(); } else hide(true);
        }).catch(function () { hide(true); });
      } catch (x) { stepsIn(); }
      return;
    }
    if (WEBVIEW) { location.href = 'intent://' + location.host + location.pathname + location.search + location.hash + '#Intent;scheme=https;package=com.android.chrome;end'; return; }
    stepsIn();
  }
  function done() {
    if (!el) return; el.querySelector('.ip-s').innerHTML = '';
    el.querySelector('.ip-t p').innerHTML = '<span class="ip-ok">✓ ' + esc(A('ثُبّت التطبيق. تجده على شاشة هاتفك.', 'Installed. You will find it on your home screen.')) + '</span>';
    el.querySelector('.ip-b').style.display = 'none'; setTimeout(function () { hide(); }, 3500);
  }
  function stepsIn() {
    if (!el) return;
    el.querySelector('.ip-s').innerHTML = '<ol>' + steps().map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
    var g = el.querySelector('.ip-go'); g.innerHTML = '<span>' + esc(A('فهمت', 'Got it')) + '</span>'; g.onclick = function () { hide(true); };
    el.querySelector('.ip-l').style.display = 'none';
  }
  /* wait until the screen is free, then show (gives up after a minute) */
  function when(id, kind, delay, still) {
    var t0 = Date.now();
    setTimeout(function tick() {
      if (el || !allowed(id) || (still && !still())) return;
      if (busy()) { if (Date.now() - t0 < 60000) setTimeout(tick, 1500); return; }
      show(id, kind);
    }, delay);
  }

  /* this page's own app */
  function own() {
    if (INFRAME || standalone() || !allowed(ME) && !WANT) return;
    if (WANT) { ls('ipop-later-' + ME, null); try { sessionStorage.removeItem('ipop-seen-' + ME); } catch (e) {} }
    var delay = WANT ? 900 : DELAY;
    if (BIP || IOS || WEBVIEW) { when(ME, 'own', delay); return; }
    /* Android / computer: the browser says when the app can be installed; no word in a few seconds = already installed or not possible */
    bipWait.push(function () { when(ME, 'own', WANT ? 300 : delay); });
    if (WANT) setTimeout(function () { if (!BIP && !el) when(ME, 'own', 0); }, 6000);
  }
  /* inside SMRA (in a browser or the installed SMRA): the HO Guide, the Permanent Exam and the books as their own apps */
  function routeOf(h) { var m = h.match(/^#(ho|exam)(?:$|[\/?])/) || h.match(/^#book\/(surgery|pediatrics|obstetrics|medicine)(?:$|[\/?])/); return m ? m[1] : ''; }
  function subs() {
    if (ME !== 'smra' || INFRAME) return;
    function check() {
      var h = location.hash, id = routeOf(h);
      if (!id || !allowed(id)) return;
      if (el && CUR !== id) return;
      when(id, 'sub', SUBDELAY, function () { return location.hash === h; });
    }
    window.addEventListener('hashchange', check); check();
  }
  /* leaving the page of an app hides its offer */
  window.addEventListener('hashchange', function () { if (el && CUR && CUR !== ME && routeOf(location.hash) !== CUR) hide(); });
  /* a sheet or dialog opened over the page: the card steps aside until it closes */
  setInterval(function () { if (el) el.style.visibility = busy() ? 'hidden' : ''; }, 800);

  window.InstPop = { show: show, hide: hide, apps: APPS, me: ME };
  function start() { own(); subs(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
