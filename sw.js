const CACHE = 'dayizhong-wall-v104';
const SHELL = [
  './',
  './index.html',
  './app.html',
  './account.html',
  './publish.html',
  './title.html',
  './christmas-event.html',
  './spring-festival.html',
  './site-font.css?v=1',
  './assets/fonts/ShareTechMono.ttf',
  './festival-themes.css',
  './festival-themes.css?v=2',
  './festival-themes.css?v=3',
  './festival-themes.css?v=4',
  './festival-themes.css?v=5',
  './glass/glass.css?v=3.0.1', './glass/core.js?v=3.0.1', './glass/optics.js?v=3.0.1', './glass/surface.js?v=3.0.1', './glass/button.js?v=3.0.1', './liquid-glass.js?v=3', './festival-fx.js?v=1', './festival-icons.js?v=1',
  './festival-scenes.svg',
  './images/icon-192.png',
  './images/icon-512.png',
  './images/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 音视频（含 Range 分段）不拦，直接走网络：经 SW 缓存的声音会出现放不出来、拖不动、循环卡住
  if (req.headers.has('range') || req.destination === 'audio' || req.destination === 'video') return;

  // 接口一律走网络，永不缓存
  if (url.hostname.indexOf('tcloudbase') !== -1) return;
  if (url.pathname.indexOf('/functions/v1/') !== -1) return;
  if (url.pathname.indexOf('/rest/v1/') !== -1) return;

  // 媒体文件（背景视频/音乐/图片）：缓存优先，只下一次
  if (url.pathname.indexOf('/storage/v1/object/public/') !== -1) {
    e.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // 页面：网络优先，且强制跳过浏览器 HTTP 缓存（GitHub Pages 有 10 分钟缓存，曾导致修好的页面迟迟不生效）
  if (req.mode === 'navigate' || req.destination === 'document') {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./app.html')))
    );
    return;
  }

  // 脚本 / 样式 / 字体：网络优先（跳过 HTTP 缓存），断网再用缓存
  if (req.destination === 'script' || req.destination === 'style' || req.destination === 'font') {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // 图片等静态资源：缓存优先
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.status === 200 && req.destination === 'image') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => hit))
  );
});