// Сповіщення дашборда: показує отримане повідомлення й відкриває дашборд після натискання.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || '12 лінія: дашборд', { body: d.body || '', icon: 'icons/icon-192.png', lang: 'uk', tag: 'dash' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./')));
});
