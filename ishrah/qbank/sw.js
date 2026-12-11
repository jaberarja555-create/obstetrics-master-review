/* SMRA QBank — offline shell. Bump C when files change. Question files (data/) are never cached here. */
var C='qb-v1';
var FILES=['./','index.html','../js/intl-exams.js','css/qbank.css','js/labs.js','js/app.js','fonts/poppins-latin-600-normal.woff2','fonts/poppins-latin-700-normal.woff2','fonts/inter-latin-400.woff2','fonts/inter-latin-500.woff2','fonts/inter-latin-600.woff2','img/logo-smra.webp','manifest.webmanifest','img/qb-192.png','img/qb-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(FILES).catch(function(){});}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return /^qb-v/.test(x)&&x!==C;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;var u=new URL(e.request.url);if(u.origin!==location.origin||u.pathname.indexOf('/qbank/data/')>=0||(u.pathname.indexOf('/qbank/')<0&&u.pathname!=='/js/intl-exams.js'))return;
 e.respondWith(caches.open(C).then(function(c){var net=fetch(e.request).then(function(r){if(r.ok)c.put(e.request,r.clone());return r;});
 var late=new Promise(function(res){setTimeout(function(){c.match(e.request,{ignoreSearch:true}).then(function(h){if(h)res(h);});},3000);});
 return Promise.race([net,late]).catch(function(){return c.match(e.request,{ignoreSearch:true}).then(function(h){return h||Response.error();});});}));});
