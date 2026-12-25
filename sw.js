const CACHE_NAME = 'calamity-builder-v5';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './data/gameData.js',
  './data/skillTree.js',
  './js/calculator.js',
  './js/storage.js',
  './js/app.js',
  './assets/icons/app-icon.svg',
  './assets/icons/fallback.svg',
  './assets/icons/weapon.svg',
  './assets/icons/cursed-tool.svg',
  './assets/icons/technique.svg',
  './assets/icons/clan.svg',
  './assets/icons/clan-gojo.svg',
  './assets/icons/clan-zenin.svg',
  './assets/icons/clan-kamo.svg',
  './assets/icons/clan-okkotsu.svg',
  './assets/icons/clan-itadori.svg',
  './assets/icons/tech-limitless.svg',
  './assets/icons/tech-shrine.svg',
  './assets/icons/tech-tenshadows.svg',
  './assets/icons/tech-blood.svg',
  './assets/icons/tech-flames.svg',
  './assets/icons/path.svg',
  './assets/icons/special.svg',
  './assets/icons/accessory.svg',
  './assets/icons/clothing.svg',
  './assets/icons/vow.svg',
  './assets/icons/perk.svg',
  './assets/icons/flaw.svg',
  './assets/icons/rika.svg',
  './assets/icons/skill-tree.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw new Error('Recurso no disponible sin conexión');
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const fresh = await fetch(request);
  if (fresh && fresh.ok) {
    cache.put(request, fresh.clone());
  }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-First para data/ (permite recibir parches de balance de CALAMITY al instante)
  if (url.pathname.includes('/data/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Cache-First para assets/ (iconos SVG y recursos estáticos)
  if (url.pathname.includes('/assets/')) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Resto de la app shell: Network-First con fallback a caché para actualizaciones limpias
  event.respondWith(networkFirst(request));
});
