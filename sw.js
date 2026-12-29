const CACHE_NAME = 'maquis-caisse-v10';

const CORE_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

const PRODUCT_IMAGES = [
  './img/boissons/bock100.webp',
  './img/boissons/bock65.webp',
  './img/boissons/beaufort50.webp',
  './img/boissons/chill50.webp',
  './img/boissons/castel50.webp',
  './img/boissons/racine50.webp',
  './img/boissons/racine_forte.webp',
  './img/boissons/doppel50.webp',
  './img/boissons/tequila50.webp',
  './img/boissons/bock33.webp',
  './img/boissons/beaufort33.webp',
  './img/boissons/racine33.webp',
  './img/boissons/doppel33.webp',
  './img/boissons/doppel_energie.webp',
  './img/boissons/guinness33.webp',
  './img/boissons/ivoire_bleu60.webp',
  './img/boissons/ivoire_black60.webp',
  './img/boissons/desperado33.webp',
  './img/boissons/rihno33.webp',
  './img/boissons/heineken33.webp',
  './img/boissons/codys_biere.webp',
  './img/boissons/codys_bleu.webp',
  './img/boissons/codys_energie.webp',
  './img/boissons/world_cola.webp',
  './img/boissons/coco_cola.webp',
  './img/boissons/fanta.webp',
  './img/boissons/fanta_coktail.webp',
  './img/boissons/youki_orange.webp',
  './img/boissons/youki_tonic.webp',
  './img/boissons/youki_moka.webp',
  './img/boissons/youki_coktail.webp',
  './img/boissons/youzou.webp',
  './img/boissons/malta_guinness33.webp',
  './img/boissons/vody.webp',
  './img/boissons/vin_valpiere100.webp',
  './img/boissons/vin_valpiere50.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cache individuel : un fichier manquant n'empêche pas l'installation du SW
      const allFiles = [...CORE_FILES, ...PRODUCT_IMAGES];
      await Promise.allSettled(
        allFiles.map((url) =>
          cache.add(url).catch(() => {
            console.warn('Ressource non mise en cache :', url);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('', { status: 404, statusText: 'Offline' });
        });
    })
  );
});
