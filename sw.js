/* TapTell Service Worker
   Zeigt Push-Mitteilungen zu neuen Eingängen und öffnet beim Tippen den Eingang im Dashboard
   bzw. das Angebot in TapTell Leads (/leads).
   Bewusst ohne Offline-Cache: Das Dashboard soll immer frisch vom Server kommen. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {title:'TapTell', body:e.data ? e.data.text() : ''}; }
  e.waitUntil(self.registration.showNotification(d.title || 'Neuer Eingang', {
    body: d.body || '',
    icon: '/assets/app/icon-192.png?v=2',
    tag: d.tag || undefined,
    timestamp: d.ts || Date.now(),
    data: {url: d.url || '/app#home', lead: d.lead || null, offer: d.offer || null, ticket: d.ticket || null, watch: d.watch || null}
  }));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var data = e.notification.data || {}, url = new URL(data.url || '/app#home', self.location.origin);
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(list){
    /* Dashboard schon offen: dorthin wechseln und den Eingang öffnen, statt ein zweites Fenster aufzumachen */
    var open = list.filter(function(c){ return new URL(c.url).pathname.replace(/\.html$/, '') === url.pathname; })[0];
    if(open){ open.postMessage({type:'tt-open-lead', lead:data.lead, offer:data.offer, ticket:data.ticket, watch:data.watch}); return open.focus(); }
    return self.clients.openWindow(url.href);
  }));
});
