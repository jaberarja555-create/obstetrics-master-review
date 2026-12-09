/* Offline copy, fast opening and quick updates (owner, 12 Nov 2026; the same file in the three books).
   - First opening: the book's page and its small files are saved at once; the pictures are saved in the background (and whenever shown).
   - Every later opening: the saved page opens AT ONCE from the device, with no waiting for the internet (owner, 12 Nov 2026: "the app is
     very slow, especially opening each book"). Pictures and fonts always come from the device.
   - A new version = a new copy of this file (new cache name): the browser finds it in the background at each opening (the page also asks,
     see shell.html), it copies the pictures already saved from the older copy (no download again) and saves only the new page. A book that is not on
     the screen then reloads itself (shell.html); a book the student is looking at shows the new version at its next opening. */
var C='mrr-92dcd98a70',ASSETS=["./", "index.html", "manifest.json", "img/ab_authors.jpg", "img/ab_authors_en.jpg", "img/ab_edition.jpg", "img/ab_edition_en.jpg", "img/ab_howto.jpg", "img/ab_howto_en.jpg", "img/ab_refs.jpg", "img/ab_refs2.jpg", "img/ab_refs2_en.jpg", "img/ab_refs_en.jpg", "img/ab_rights.jpg", "img/ab_rights_en.jpg", "img/ab_tools.jpg", "img/ab_tools_en.jpg", "img/abt_authors.jpg", "img/abt_authors_en.jpg", "img/abt_edition.jpg", "img/abt_edition_en.jpg", "img/abt_howto.jpg", "img/abt_howto_en.jpg", "img/abt_refs.jpg", "img/abt_refs2.jpg", "img/abt_refs2_en.jpg", "img/abt_refs_en.jpg", "img/abt_tools.jpg", "img/abt_tools_en.jpg", "img/apple-touch-icon.png", "img/authors.webp", "img/brand-apple-touch.png", "img/brand-icon-192.png", "img/brand-icon-512.png", "img/brand-icon.svg", "img/brand-mark.svg", "img/cover2.webp", "img/cover4.jpg", "img/cover_med.jpg", "img/fonts/cairo-arabic-400-normal.woff2", "img/fonts/cairo-arabic-600-normal.woff2", "img/fonts/cairo-arabic-700-normal.woff2", "img/fonts/inter-400.woff", "img/fonts/inter-400i.woff", "img/fonts/inter-500.woff", "img/fonts/inter-600.woff", "img/fonts/inter-600i.woff", "img/fonts/inter-700.woff", "img/fonts/inter-700i.woff", "img/fonts/inter-800.woff", "img/fonts/inter-900.woff", "img/fonts/sourceserif4-latin.woff2", "img/help_chapters.jpg", "img/help_home.jpg", "img/help_practice.jpg", "img/help_reader.jpg", "img/help_resources.jpg", "img/help_settings.jpg", "img/help_sub.jpg", "img/icon-192.png", "img/icon.png", "img/install-android.png", "img/install-desktop.png", "img/install-ios.png", "img/logo2.webp", "img/logo3.webp", "img/tour_0.webp", "img/tour_1.webp", "img/tour_2.webp", "img/tour_3.webp", "img/tour_4.webp", "img/tour_5.webp", "img/tour_6.webp", "img/v2-apple-touch.png", "img/v2-icon-192.png", "img/v2-icon-512.png", "img/v2_logo.webp", "img/v2_logo_full.webp"];
var SKIP=/^\/(check|activate|sync|release|trial|api\/|admin|audio\/|video\/)|^\/img$/;   // server calls and media, never saved
function fill(c,list){var n=0;function more(){var part=list.splice(0,6);if(!part.length)return Promise.resolve();
  return Promise.all(part.map(function(u){return c.match(u).then(function(m){if(m)return;return fetch(u,{cache:'no-cache'}).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})})})).then(more)}return more()}
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){
  var small=ASSETS.filter(function(u){return !/^img\//.test(u)});   // the page, scripts, fonts: needed to open; pictures come after
  return caches.keys().then(function(ks){var old=ks.filter(function(k){return k!==C&&/^(orr|prr|mrr)-/.test(k)&&!/-audio$/.test(k)});
    /* pictures already on the device from an older copy are copied, not downloaded again */
    return Promise.all(old.map(function(k){return caches.open(k).then(function(o){return o.keys().then(function(rs){return Promise.all(rs.map(function(r){
      if(!/\/img\//.test(r.url))return;return o.match(r).then(function(m){if(m)return c.put(r,m)})}))})})}))}).then(function(){
    return Promise.all(small.map(function(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}))})}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){var old=ks.filter(function(k){return k!==C&&/^(orr|prr|mrr)-/.test(k)&&!/-audio$/.test(k)});
  return Promise.all(old.map(function(k){return caches.delete(k)})).then(function(){return self.clients.claim()}).then(function(){
    caches.open(C).then(function(c){fill(c,ASSETS.filter(function(u){return /^img\//.test(u)}))});   // the remaining pictures, in the background
    /* the open pages are NOT reloaded from here any more (13 Nov 2026: a book on the screen restarted and showed its greeting again);
       each page reloads itself when the student cannot see it (shell.html), otherwise the new version shows at the next opening */
    })}))});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('range')||r.destination==='video'||r.destination==='audio')return;
  if(u.origin!==location.origin||SKIP.test(u.pathname))return;
  if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){   // the book itself: the saved copy at once; the internet only when nothing is saved yet
    e.respondWith(caches.open(C).then(function(c){return c.match('./').then(function(m){if(m)return m;
      return fetch(r,{cache:'no-cache'}).then(function(res){if(res&&res.ok)c.put('./',res.clone());return res})})}).catch(function(){return fetch(r)}));return}
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res})}))});
