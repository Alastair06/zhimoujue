// 《三国英雄传》100% 离线 PWA 缓存引擎 (Service Worker)
const CACHE_NAME = 'sanguo-yingxiongzhuan-v3.2.2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/main.js',
  './js/sgs-generals-data.js',
  './js/sgs-sync.js',
  './js/sgs-cards.js',
  './js/sgs-skills.js',
  './js/sgs-card-ui.js',
  './js/boss-raid-data.js',
  './js/endless-relics.js',
  './js/tavern-data.js',
  './js/tavern-engine.js',
  './js/tavern-3d-models.js',
  './js/tavern-3d-stage.js',
  './js/vendor/three.module.min.js',
  './js/vendor/GLTFLoader.js',
  './js/vendor/BufferGeometryUtils.js',
  './js/vendor/SkeletonUtils.js',
  './assets/models/kaykit/Knight.glb',
  './assets/models/kaykit/Barbarian.glb',
  './assets/models/kaykit/Mage.glb',
  './assets/models/kaykit/Rogue.glb',
  './assets/models/kaykit/Rogue_Hooded.glb',
  './js/ui-meta.js',
  './js/save-manager.js',
  './js/game-engine.js',
  './js/battle-backdrop.js',
  './js/story.js',
  './js/story-english-data.js',
  './js/campaigns-data.js',
  './js/synergy.js',
  './js/hero-ultimates.js',
  './js/hero-progression.js',
  './js/combat-effects.js',
  './js/equipment.js',
  './js/audio.js',
  './js/character-renderer.js',
  './assets/ui/pwa-icon-192.png',
  './assets/ui/pwa-icon-512.png',
  './assets/ui/title_bg_sgs.webp',
  './assets/ui/title_hero_sgs.webp',
  './assets/ui/tavern_arena_sgs.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] 预缓存核心演义战阵资源...');
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            console.log('[ServiceWorker] 清理陈旧战报缓存:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // 只拦截同源 GET 请求
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) {
    return;
  }

  // 关键修复：HTML / JS / CSS / JSON 全部采用 Network-First，彻底杜绝旧版 JS 配新版 HTML 导致新功能点击无反应
  const urlPath = new URL(req.url).pathname.toLowerCase();
  const isCodeOrDoc =
    req.mode === 'navigate' ||
    urlPath.endsWith('/') ||
    urlPath.endsWith('.html') ||
    urlPath.endsWith('.js') ||
    urlPath.endsWith('.css') ||
    urlPath.endsWith('.json');

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkResponse;
      }).catch(() => {
        return caches.match(req, { ignoreSearch: true }).then(res => res || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
      })
    );
    return;
  }

  // 二进制图片与音频资源：Cache-First + ignoreSearch 匹配 + 后台静默刷新
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(req).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            caches.open(CACHE_NAME).then((cache) => cache.put(req, networkResponse));
          }
        }).catch(() => {
          // 离线无网时静默忽略
        });
        return cachedResponse;
      }

      return fetch(req).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(req, responseToCache);
        });
        return networkResponse;
      });
    })
  );
});
