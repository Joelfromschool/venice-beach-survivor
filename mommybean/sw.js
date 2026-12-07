/* Mommy Bean service worker: offline cache + notification clicks */
var CACHE='mb-v1.4.0';
var ASSETS=["./", "index.html", "app.css?v=v1.4.0", "js/mom.js?v=v1.4.0", "js/ex1.js?v=v1.4.0", "js/ex2.js?v=v1.4.0", "js/ex3.js?v=v1.4.0", "js/data.js?v=v1.4.0", "js/i18n.js?v=v1.4.0", "js/i18n2.js?v=v1.4.0", "js/audio.js?v=v1.4.0", "js/bath.js?v=v1.4.0", "js/app.js?v=v1.4.0", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "art/bb_arm.webp?v=v1.4.0", "art/bb_bare.webp?v=v1.4.0", "art/bb_bottle.webp?v=v1.4.0", "art/bb_diaper.webp?v=v1.4.0", "art/bb_dressed.webp?v=v1.4.0", "art/bb_open.webp?v=v1.4.0", "art/bb_towel.webp?v=v1.4.0", "art/bb_wrap.webp?v=v1.4.0", "art/bb_wrapz.webp?v=v1.4.0", "art/bean_cheer.webp?v=v1.4.0", "art/bean_idle.webp?v=v1.4.0", "art/bean_lean.webp?v=v1.4.0", "art/bean_wink.webp?v=v1.4.0", "art/bean_wow.webp?v=v1.4.0", "art/mom_post.webp?v=v1.4.0", "art/mom_preg.webp?v=v1.4.0", "art/mom_ttc.webp?v=v1.4.0"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(ASSETS.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('mb-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
 var net=r.mode==='navigate'||/version\.json|\.html$|\/$/.test(u.pathname);
 if(net){e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));return}
 e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}return res})}));
});
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus()}return self.clients.openWindow('./')}))});
