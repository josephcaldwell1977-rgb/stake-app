// Service worker for the High Council home-screen app: shows alerts sent by the stake app.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  var shown = self.registration.showNotification(d.title || 'High Council', {
    body: d.body || 'Something new needs you in the High Council app.',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'hc-' + (d.tab || 'home'),
    renotify: true,
    data: { url: d.url || 'hc.html' }
  });
  var badge = (self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge().catch(function () {}) : Promise.resolve();
  e.waitUntil(Promise.all([shown, badge]));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || 'hc.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if ('focus' in list[i]) return list[i].focus();
    return self.clients.openWindow(url);
  }));
});
