// Elysium Coffee and Space — Service Worker (Web Push Reminder Shift)
// Sengaja tidak meng-cache agresif HTML/config agar update Vercel selalu langsung terlihat.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'Pengingat Shift — Elysium',
    body: 'Cek jadwal shift kamu & jangan lupa absen tepat waktu ya!',
    url: '/?tab=absensi'
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    }
  } catch {
    if (event.data) payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      tag: payload.tag || 'elysium-shift-reminder',
      renotify: true,
      requireInteraction: false,
      data: { url: payload.url || '/?tab=absensi' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/?tab=absensi';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          if ('navigate' in client) client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
