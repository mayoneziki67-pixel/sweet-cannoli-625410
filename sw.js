self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let data = {};
    try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data ? event.data.text() : '' }; }
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Если приложение открыто и видно, внутри приложения уже есть всплывающий баннер
    if (wins.some((w) => w.visibilityState === 'visible')) return;
    await self.registration.showNotification(data.title || 'Майонез', {
      body: data.body || 'Новое сообщение',
      tag: data.tag || 'mayo',
      renotify: true,
      data: { room: data.room }
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const room = event.notification.data && event.notification.data.room;
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (wins.length) {
      const w = wins[0];
      await w.focus();
      w.postMessage({ type: 'open', room });
      return;
    }
    await self.clients.openWindow('./');
  })());
});
