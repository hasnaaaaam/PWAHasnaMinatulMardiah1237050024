const CACHE_NAME = 'pwa-cache-v1';
const urlsToCache = [
    './',
    './index.html',
    './about.html',
    './offline.html',
    './style.css',
    './app.js',
    './manifest.json',
    './images/icons/icon-192x192.svg',
    './images/icons/icon-512x512.svg'
];

// ========== INSTALL EVENT ==========
self.addEventListener('install', event => {
    console.log('🔧 Service Worker: Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('📦 Cache opened, caching files...');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('✅ All files cached successfully');
                self.skipWaiting();
            })
            .catch(err => {
                console.error('❌ Cache error during install:', err);
            })
    );
});

// ========== ACTIVATE EVENT ==========
self.addEventListener('activate', event => {
    console.log('🚀 Service Worker: Activating...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log(`🗑️  Deleting old cache: ${cacheName}`);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('✅ Service Worker activated');
            return self.clients.claim();
        })
    );
});

// ========== FETCH EVENT - Cache First Strategy ==========
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(request)
            .then(response => {
                // Cache hit - return response
                if (response) {
                    console.log(`📦 From cache: ${url.pathname}`);
                    return response;
                }

                // Try network
                return fetch(request)
                    .then(response => {
                        // Clone response
                        const responseClone = response.clone();

                        // Cache successful responses
                        if (response.ok) {
                            caches.open(CACHE_NAME).then(cache => {
                                cache.put(request, responseClone);
                            });
                        }

                        return response;
                    })
                    .catch(err => {
                        console.error(`❌ Fetch failed: ${url.pathname}`, err);
                        // Return offline page for HTML requests
                        if (request.headers.get('accept')?.includes('text/html')) {
                            return caches.match('./offline.html');
                        }
                    });
            })
    );
});

// ========== MESSAGE EVENT - Handle notifications ==========
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
        self.registration.showNotification(event.data.title, event.data.options);
    }
});

// ========== NOTIFICATION CLICK ==========
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window' })
            .then(clientList => {
                // Jika ada window yang terbuka, focus ke window tersebut
                for (let client of clientList) {
                    if (client.url === './' && 'focus' in client) {
                        return client.focus();
                    }
                }
                // Jika tidak ada, buka window baru
                if (clients.openWindow) {
                    return clients.openWindow('./');
                }
            })
    );
});
