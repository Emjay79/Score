const CACHE_NAME = 'segnapunti-arco-v2';
const PDF_LIBRARY = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js';
const APP_SHELL = [
    './',
    './index.html',
    './style.css',
    './main.js',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './icon.svg',
    './privacy.html',
    './style-privacy.css',
    './main-privacy.js'
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(APP_SHELL);
        await cache.add(PDF_LIBRARY);
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names.filter(name => name != CACHE_NAME).map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    if (event.request.method != 'GET') return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(event.request, { ignoreSearch: event.request.mode == 'navigate' });
        const sameOrigin = new URL(event.request.url).origin == self.location.origin;
        if (!sameOrigin && cached) return cached;

        try {
            const response = await fetch(event.request);
            if (response.ok || response.type == 'opaque') await cache.put(event.request, response.clone());
            return response;
        } catch (error) {
            if (cached) return cached;
            if (event.request.mode == 'navigate') {
                return await cache.match('./index.html') || Response.error();
            }
            throw error;
        }
    })());
});
