// NextClassmate – Admin-Board: nur für Push-Nachrichten. Speichert nichts, die Seite kommt immer frisch aus dem Netz.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* ohne lesbaren Inhalt kommt der Standardtext */ }
  e.waitUntil(self.registration.showNotification(d.titel || 'NC Admin', { body: d.text || 'Es gibt etwas Neues im Board.', icon: '../icons/blau-192.png', badge: '../icons/nc-badge-96.png', data: d.ziel || '' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const ziel = new URL(`./#${e.notification.data}`, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (l) => {
    if (!l.length) return self.clients.openWindow(ziel);
    await l[0].navigate(ziel).catch(() => {});
    return l[0].focus();
  }));
});
