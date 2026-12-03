/* Facebook-style posts (owner, 3 Dec 2026: «I want also a feature in the app to be able to make a post like Facebook»).
   - «بماذا تفكر يا د. …؟» bar at the top of Home and Community (IS.fbBar): tap = the composer; 🖼️ = the composer with the picture picker;
     a second row «صورة · سؤال · المزيد».
   - Composer (#fbc, full screen on phones, a dialog on computers): the writer's picture and name, where it goes («🌐 Clinical»), a large
     text box (22 px while short, 16 px when long or with pictures, like Facebook), up to 10 pictures (each made ≤ 1600 px JPEG), a coloured
     background for a short text without pictures (8 colours, g1–g8), an optional YouTube / Google Drive link. «نشر» uploads the pictures
     one by one («جارٍ رفع الصور 2/4»), saves the post (post_kind 'post', images[], bg; preview_image = the first picture for older screens)
     and shows it in the feed. Closing with something written asks first.
   - Card (IS.fbCard, used by the feed for every plain post): picture · name · time · 🌐 section, the writer's / team's buttons, the text
     (big when short, «عرض المزيد» after 6 lines, links clickable) or the coloured box, the pictures in a Facebook grid (1 / 2 / 3 / 4 / 5+
     with «+N»), then the usual reactions · comments · share bar (no stars on a person's post).
   - Pictures open full screen (#fbv): swipe or arrows, «2 / 5», ✕, Esc.
   Database: 072_fb_posts.sql (posts.images text[], posts.bg). */
(function () {
  var A = IS.A, esc = IS.esc, ic = IS.ic;
  var MAXPIC = 10, BGMAX = 160, BGS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];
  function me() { return IS.ME; }
  function first(name) { return IS.greetingName ? IS.greetingName(name || '', true) : esc(String(name || '').split(/\s+/)[0]); }
  function sectionName(room) { var c = IS.cat && IS.cat(room); return c ? (c.en || A(c.ar, c.en)) : ''; }
  function pics(row) {
    var list = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
    if (!list.length && row.preview_image && row.post_kind === 'post') list = [row.preview_image];
    return list;
  }
  IS.fbPics = pics;
  function linkify(text) {
    return esc(text).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]»"'])/g, function (u) { return '<a class="fbl" href="' + u + '" target="_blank" rel="noopener nofollow">' + u + '</a>'; });
  }

  /* ---------- the post's text, background and pictures ---------- */
  IS.fbBody = function (row, full) {
    var text = String(row.body || ''), list = pics(row), h = '';
    if (row.title) h += '<div class="fbt"><h3 dir="auto">' + esc(row.title) + '</h3></div>';
    if (row.bg && BGS.indexOf(row.bg) >= 0 && !list.length && text && text.length <= BGMAX + 40) return h + '<div class="fbbg ' + row.bg + '" dir="auto">' + esc(text) + '</div>';
    if (text) {
      var big = !list.length && !row.preview_video && text.length <= 85 && text.split('\n').length <= 3;
      var long = !full && (text.length > 420 || text.split('\n').length > 7);
      h += '<p class="fbt' + (big ? ' big' : '') + (long ? ' clip' : '') + '" dir="auto">' + linkify(text) + '</p>' +
        (long ? '<button type="button" class="fbmore2" data-act="fbmore">' + esc(A('عرض المزيد', 'See more')) + '</button>' : '');
    }
    return h + IS.fbGrid(row);
  };
  IS.fbGrid = function (row) {
    var list = pics(row); if (!list.length) return '';
    var n = list.length, shown = list.slice(0, 5), cls = n >= 5 ? 'n5' : 'n' + n;
    return '<div class="fbgrid ' + cls + '">' + shown.map(function (u, i) {
      return '<button type="button" data-act="fbview" data-id="' + esc(row.id) + '" data-i="' + i + '" aria-label="' + esc(A('افتح الصورة ', 'Open picture ') + (i + 1)) + '">' +
        '<img src="' + IS.U(u) + '" alt="" loading="lazy">' + (i === 4 && n > 5 ? '<span class="fbplus">+' + (n - 5) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  };
  IS.ACT.fbmore = function (b) { var p = b.previousElementSibling; if (p) p.classList.remove('clip'); b.remove(); };

  /* ---------- the card in the feed ---------- */
  IS.fbCard = function (row, feedback, shareRoute) {
    var when = row.published_at || row.created_at, sec = sectionName(row.room);
    var person = row.user_id ? '#person/' + esc(row.user_id) : '';
    return '<article class="box feed-card feed-post feed-post-fb fb2" data-kind="post" data-go="#post/' + esc(row.id) + '">' +
      '<header class="fbh">' + (person ? '<a class="fbav" href="' + person + '" aria-label="' + esc(row.name || '') + '">' + IS.av({ name: row.name, photo: row.photo }, 'md', row.user_id) + '</a>' : IS.av({ name: row.name, photo: row.photo }, 'md')) +
        '<div class="fbhn">' + (person ? '<a class="pname" href="' + person + '" dir="auto">' + esc(row.name || '') + '</a>' : '<b class="pname" dir="auto">' + esc(row.name || '') + '</b>') +
        '<small>' + (when ? '<a href="#post/' + esc(row.id) + '"><time datetime="' + esc(when) + '">' + esc(IS.ago(when)) + '</time></a>' : '') +
        (sec ? '<span aria-hidden="true">·</span><span class="fbg">🌐</span><bdi lang="en">' + esc(sec) + '</bdi>' : '') + (row.pinned ? '<span aria-hidden="true">·</span>📌' : '') + '</small></div>' +
        '<span class="fbht">' + (IS.ownBtns ? IS.ownBtns('post', row) : '') + (IS.manageBtn ? IS.manageBtn('post', row.id) : '') + '</span></header>' +
      IS.fbBody(row, false) +
      (row.preview_video && IS.postPreview ? IS.postPreview(row, true) : '') +
      IS.feedVoteBar(feedback || 'post', row, true, shareRoute || 'post/' + row.id) + '</article>';
  };

  /* ---------- «بماذا تفكر؟» ---------- */
  IS.fbBar = function (more) {
    var m = me();
    var ph = m ? A('بماذا تفكر يا ', "What's on your mind, ") + first(m.name) + A('؟', '?') : esc(A('سجّل الدخول لتكتب منشورًا', 'Sign in to write a post'));
    var act = m ? 'fb-new' : 'login';
    return '<section class="box fbbar"><div class="fbbar-r">' + (m ? '<a href="#person/' + esc(m.id) + '" aria-label="' + esc(A('ملفي', 'My profile')) + '">' + IS.av(m, 'md') + '</a>' : '<span>' + IS.av({ name: '?' }, 'md') + '</span>') +
      '<button type="button" class="fbbar-in" data-act="' + act + '" dir="auto">' + ph + '</button>' +
      '<button type="button" class="fbbar-ph" data-act="' + act + '" data-pic="1" aria-label="' + esc(A('أضف صورًا', 'Add pictures')) + '" title="' + esc(A('صورة', 'Picture')) + '">🖼️</button></div>' +
      (more === false ? '' : '<div class="fbbar-q"><button type="button" data-act="' + act + '" data-pic="1"><i>🖼️</i>' + esc(A('صورة', 'Picture')) + '</button>' +
        '<a href="#community/new/question"><i>❓</i>' + esc(A('سؤال', 'Question')) + '</a>' +
        '<a href="#community/new"><i>➕</i>' + esc(A('المزيد', 'More')) + '</a></div>') + '</section>';
  };
  IS.ACT['fb-new'] = function (b) { IS.fbCompose({ pick: b && b.dataset && b.dataset.pic === '1' }); };

  /* ---------- the composer ---------- */
  var S = null;   /* { files: [{f, url}], bg, el } */
  IS.fbCompose = function (opt) {
    opt = opt || {};
    var m = me(); if (!m) { if (IS.ACT.login) IS.ACT.login(); return; }
    var section = IS.mySection && IS.mySection();
    if (!section) { IS.toast(A('اختر قسمك أولًا.', 'Choose your section first.'), true); IS.go('pick-section'); return; }
    close(true);
    S = { files: [], bg: '' };
    var el = document.createElement('div'); el.id = 'fbc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', A('إنشاء منشور', 'Create a post'));
    el.dir = document.documentElement.dir || 'rtl';
    el.innerHTML = '<div class="fbc-in">' +
      '<header class="fbc-h"><button type="button" class="fbc-x" data-fb="x" aria-label="' + esc(A('إغلاق', 'Close')) + '">✕</button><h2>' + esc(A('إنشاء منشور', 'Create a post')) + '</h2>' +
        '<button type="button" class="fbc-go" data-fb="go" disabled>' + esc(A('نشر', 'Post')) + '</button></header>' +
      '<div class="fbc-sc"><div class="fbc-who">' + IS.av(m, 'md') + '<div><b dir="auto">' + esc(m.name || '') + '</b><span class="fbc-aud">🌐 <bdi lang="en">' + esc(section.en || '') + '</bdi></span></div></div>' +
        '<div class="fbc-tx"><textarea maxlength="5000" dir="auto" placeholder="' + esc(A('بماذا تفكر يا ', "What's on your mind, ")) + '"></textarea></div>' +
        '<div class="fbc-bgs" hidden></div>' +
        '<div class="fbc-pics"></div>' +
        '<div class="fbc-vid" hidden><input type="url" dir="ltr" inputmode="url" placeholder="' + esc(A('رابط فيديو يوتيوب أو Google Drive', 'YouTube or Google Drive video link')) + '"></div></div>' +
      '<p class="fbc-msg" role="alert"></p>' +
      '<footer class="fbc-add"><span>' + esc(A('أضف إلى منشورك', 'Add to your post')) + '</span>' +
        '<label title="' + esc(A('صور', 'Pictures')) + '"><i>🖼️</i>' + esc(A('صور', 'Pictures')) + '<input type="file" accept="image/*" multiple hidden></label>' +
        '<button type="button" data-fb="vid"><i>🎬</i>' + esc(A('فيديو', 'Video')) + '</button>' +
        '<button type="button" data-fb="bg"><i>🎨</i>' + esc(A('خلفية', 'Background')) + '</button></footer></div>';
    document.body.appendChild(el); document.body.classList.add('noscroll');
    S.el = el;
    var ta = el.querySelector('textarea');
    /* the placeholder carries the person's first name (plain text, no markup) */
    var tmp = document.createElement('div'); tmp.innerHTML = first(m.name); ta.placeholder += tmp.textContent.trim() + A('؟', '?');
    el.querySelector('.fbc-bgs').innerHTML = '<button type="button" class="g0 on" data-bg="" aria-label="' + esc(A('بدون خلفية', 'No background')) + '"></button>' +
      BGS.map(function (g) { return '<button type="button" class="fbbg ' + g + '" data-bg="' + g + '" aria-label="' + esc(A('خلفية ', 'Background ') + g.slice(1)) + '"></button>'; }).join('');
    el.addEventListener('click', onClick);
    ta.addEventListener('input', paint);
    el.querySelector('input[type=file]').addEventListener('change', function (e) { addFiles(e.target.files); e.target.value = ''; });
    el.querySelector('.fbc-vid input').addEventListener('input', paint);
    document.addEventListener('keydown', onKey);
    paint();
    setTimeout(function () { try { ta.focus(); } catch (e) {} }, 60);
    if (opt.pick) setTimeout(function () { el.querySelector('input[type=file]').click(); }, 80);
  };
  function onKey(e) { if (e.key === 'Escape' && S && !document.getElementById('fbv')) ask(); }
  function dirty() { if (!S) return false; var t = S.el.querySelector('textarea').value.trim(); return !!(t || S.files.length || S.el.querySelector('.fbc-vid input').value.trim()); }
  function ask() { if (!dirty() || confirm(A('تجاهل هذا المنشور؟ لن يُحفظ ما كتبته.', 'Discard this post? What you wrote will not be kept.'))) close(); }
  function close(quiet) {
    if (!S) return; var s = S; S = null;
    document.removeEventListener('keydown', onKey);
    s.files.forEach(function (x) { try { URL.revokeObjectURL(x.url); } catch (e) {} });
    if (s.el && s.el.parentNode) s.el.parentNode.removeChild(s.el);
    if (!document.getElementById('sheet') || document.getElementById('sheet').hidden) document.body.classList.remove('noscroll');
  }
  function msg(t) { if (S) S.el.querySelector('.fbc-msg').textContent = t || ''; }
  function addFiles(list) {
    var room = MAXPIC - S.files.length, bad = 0, added = 0;
    Array.prototype.slice.call(list || []).forEach(function (f) {
      if (!/^image\//.test(f.type) || f.size > 15 * 1024 * 1024) { bad++; return; }
      if (added >= room) return;
      S.files.push({ f: f, url: URL.createObjectURL(f) }); added++;
    });
    msg(bad ? A('بعض الملفات ليست صورًا أو أكبر من 15 ميغابايت.', 'Some files are not pictures or are over 15 MB.') :
      list && list.length > room ? A('الحد الأقصى ' + MAXPIC + ' صور في المنشور.', 'Up to ' + MAXPIC + ' pictures in a post.') : '');
    if (S.files.length) S.bg = '';
    paint();
  }
  function paint() {
    if (!S) return; var el = S.el, ta = el.querySelector('textarea'), t = ta.value, box = el.querySelector('.fbc-tx');
    var canBg = !S.files.length && t.length <= BGMAX && t.split('\n').length <= 5;
    if (!canBg) S.bg = '';
    var bgs = el.querySelector('.fbc-bgs'), bgBtn = el.querySelector('[data-fb=bg]');
    bgBtn.hidden = !canBg; if (!canBg) bgs.hidden = true;
    bgBtn.classList.toggle('on', !bgs.hidden);
    bgs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.bg === S.bg); });
    box.className = 'fbc-tx' + (S.bg ? ' bg fbbg ' + S.bg : '');
    ta.classList.toggle('small', !S.bg && (S.files.length > 0 || t.length > 85 || t.split('\n').length > 3));
    ta.style.height = 'auto'; ta.style.height = Math.max(S.bg ? 60 : 90, ta.scrollHeight) + 'px';
    el.querySelector('.fbc-pics').innerHTML = S.files.length ? S.files.map(function (x, i) {
      return '<div class="fbc-p"><img src="' + x.url + '" alt=""><button type="button" data-fb="rm" data-i="' + i + '" aria-label="' + esc(A('أزل الصورة', 'Remove the picture')) + '">✕</button></div>';
    }).join('') + (S.files.length < MAXPIC ? '<label class="fbc-more"><i>➕</i>' + esc(A('أضف صورًا', 'Add pictures')) + '<input type="file" accept="image/*" multiple hidden></label>' : '') : '';
    var more = el.querySelector('.fbc-more input'); if (more) more.onchange = function (e) { addFiles(e.target.files); e.target.value = ''; };
    el.querySelector('[data-fb=vid]').classList.toggle('on', !el.querySelector('.fbc-vid').hidden);
    el.querySelector('[data-fb=go]').disabled = !(t.trim() || S.files.length);
  }
  function onClick(e) {
    if (!S) return; var b = e.target.closest('[data-fb],[data-bg]'); if (!b) return;
    var el = S.el, k = b.dataset.fb;
    if (b.hasAttribute('data-bg')) { S.bg = b.dataset.bg; paint(); el.querySelector('textarea').focus(); return; }
    if (k === 'x') ask();
    else if (k === 'rm') { var x = S.files.splice(+b.dataset.i, 1)[0]; if (x) try { URL.revokeObjectURL(x.url); } catch (err) {} paint(); }
    else if (k === 'vid') { var v = el.querySelector('.fbc-vid'); v.hidden = !v.hidden; paint(); if (!v.hidden) v.querySelector('input').focus(); }
    else if (k === 'bg') { var g = el.querySelector('.fbc-bgs'); g.hidden = !g.hidden; paint(); }
    else if (k === 'go') publish(b);
  }
  async function publish(btn) {
    var el = S.el, s = S, m = me(), section = IS.mySection && IS.mySection();
    var body = el.querySelector('textarea').value.trim(), link = el.querySelector('.fbc-vid input').value.trim();
    if (!m || !section) return;
    if (!body && !s.files.length) return;
    var vid = link ? IS.extVideo(link) : null;
    if (link && !vid) { msg(A('استخدم رابط يوتيوب أو Google Drive صالحًا.', 'Use a valid YouTube or Google Drive link.')); return; }
    msg(''); btn.disabled = true; el.classList.add('busy');
    var label = btn.textContent;
    try {
      var urls = [];
      for (var i = 0; i < s.files.length; i++) {
        btn.textContent = s.files.length > 1 ? A('الصور ' + (i + 1) + '/' + s.files.length, 'Pictures ' + (i + 1) + '/' + s.files.length) : A('جارٍ الرفع…', 'Uploading…');
        urls.push(await DB.upload('media', await IS.shrink(s.files[i].f, 1600, 0.84)));
      }
      btn.textContent = A('جارٍ النشر…', 'Posting…');
      var row = { room: section.id, post_kind: 'post', spec: IS.SPEC, user_id: m.id, name: m.name, photo: m.photo || '', title: null, body: body, status: 'open',
        n_replies: 0, pinned: false, images: urls, preview_image: urls[0] || null, preview_video: vid || null, bg: !urls.length && s.bg ? s.bg : null };
      var post = await DB.ins('posts', row);
      close();
      IS.toast(A('نُشر منشورك', 'Your post is published'));
      var page = document.body.getAttribute('data-page');
      if (page === 'home' || page === 'community') IS.refresh(); else IS.go('post/' + post.id);
    } catch (err) {
      if (S === s) { btn.disabled = false; btn.textContent = label; el.classList.remove('busy'); msg(A('تعذّر النشر. تحقق من الاتصال وحاول مرة أخرى.', 'Could not post. Check the connection and try again.')); }
    }
  }

  /* ---------- the picture viewer ---------- */
  var V = null;
  IS.ACT.fbview = async function (b) {
    var id = b.dataset.id, i = +b.dataset.i || 0;
    var row = (IS.seedRow && IS.seedRow('posts', id)) || await DB.one('posts', id).catch(function () { return null; });
    var list = row ? pics(row) : [];
    if (!list.length) { var g = b.closest('.fbgrid'); list = g ? Array.prototype.map.call(g.querySelectorAll('img'), function (x) { return x.getAttribute('src'); }) : []; if (!list.length) return; view(list, i, true); return; }
    view(list, i);
  };
  function view(list, i, raw) {
    shut();
    var el = document.createElement('div'); el.id = 'fbv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', A('الصور', 'Pictures'));
    el.innerHTML = '<img alt=""><span class="fbv-c"></span><button type="button" class="fbv-x" aria-label="' + esc(A('إغلاق', 'Close')) + '">✕</button>' +
      (list.length > 1 ? '<button type="button" class="fbv-p" aria-label="' + esc(A('السابقة', 'Previous')) + '">‹</button><button type="button" class="fbv-n" aria-label="' + esc(A('التالية', 'Next')) + '">›</button>' : '');
    document.body.appendChild(el);
    V = { el: el, list: list, i: i, raw: raw };
    function show() { el.querySelector('img').src = V.raw ? V.list[V.i] : IS.U(V.list[V.i]); el.querySelector('.fbv-c').textContent = V.list.length > 1 ? (V.i + 1) + ' / ' + V.list.length : ''; el.querySelector('.fbv-c').hidden = V.list.length < 2; }
    V.go = function (d) { if (V.list.length < 2) return; V.i = (V.i + d + V.list.length) % V.list.length; show(); };
    show();
    el.addEventListener('click', function (e) {
      if (e.target.closest('.fbv-x') || e.target === el) shut();
      else if (e.target.closest('.fbv-p')) V.go(-1);
      else if (e.target.closest('.fbv-n')) V.go(1);
    });
    var x0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    el.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) V.go((dx < 0) === (document.documentElement.dir !== 'rtl') ? 1 : -1); }, { passive: true });
    document.addEventListener('keydown', vKey);
  }
  function vKey(e) { if (!V) return; if (e.key === 'Escape') shut(); else if (e.key === 'ArrowRight') V.go(1); else if (e.key === 'ArrowLeft') V.go(-1); }
  function shut() { if (!V) return; document.removeEventListener('keydown', vKey); if (V.el.parentNode) V.el.parentNode.removeChild(V.el); V = null; }
  /* the device Back button closes the viewer and the composer first */
  window.addEventListener('hashchange', function () { shut(); if (S && !dirty()) close(); });
})();
