/* Yalla LMS service worker: shows browser push notifications and opens their page
 * on click. Served from the site root (/?yalla-sw=1); it never caches pages. */
'use strict';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: e.data ? e.data.text() : '' }; }
  var opts = { body: String(d.body || ''), data: { url: String(d.url || '/') }, tag: d.tag ? String(d.tag) : undefined, dir: d.dir === 'rtl' ? 'rtl' : 'auto' };
  if (d.icon) opts.icon = String(d.icon);
  e.waitUntil(self.registration.showNotification(String(d.title || ''), opts));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = '/';
  try {
    var u = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin);
    if (u.origin === self.location.origin) url = u.href; // Same site only.
  } catch (x) {}
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url === url && 'focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
