self.addEventListener('push', (e) => e.waitUntil(self.registration.showNotification('Gullak365', { body: e.data?.json().body, icon: '/icon-192.png', tag: 'gullak-reminder' })));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.openWindow('/')); });
