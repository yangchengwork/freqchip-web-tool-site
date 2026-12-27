// 站点根路径以前是 FreqChip Web Tool 的家，老访客浏览器里残留着作用域为 / 的旧版 Service Worker：
// 它会把所有导航都劫持到缓存的旧应用外壳上，挡住门户和 tools/ 下的兄弟应用。
// 这段 Service Worker 只做一件事：顶掉旧版，按精确的缓存名清掉它留下的缓存，然后注销自己。
// 门户本身不用 Service Worker，注销之后这里就是空的。
//
// 只按"根作用域的全名"清缓存：tools/ 下各应用自己的缓存（名字以各自的子路径结尾）不归这里管。
// 应用存在 IndexedDB 里的数据不动。
const OLD_ROOT_CACHES = [
  // Workbox 预缓存默认按注册 scope 命名，旧应用的 SW 作用域是根路径
  'workbox-precache-v2-https://tools.gumpyang.com.cn/',
  // 旧版 SW 带的 Google Fonts 运行时缓存规则（实际未用到，有则顺手清）
  'google-fonts-cache',
];

// 兜底：Workbox 各版本对预缓存的命名偶有差异，但根作用域的缓存名一律以
// "https://tools.gumpyang.com.cn/"（带斜杠）结尾——tools/ 下应用的缓存名结尾是
// "/tools/<名>/"，不会被这里匹配到。
const OLD_ROOT_CACHE_PATTERN = /^workbox-precache.*https:\/\/tools\.gumpyang\.com\.cn\/$/;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (OLD_ROOT_CACHES.includes(key) || OLD_ROOT_CACHE_PATTERN.test(key)) {
          await caches.delete(key);
        }
      }

      // 接管还开着的旧页面，让它们重新加载到门户。
      // 只发起，不等结果——这个 Promise 可能永远不回来（实测会把页面卡死在加载中），注销自己不能被它拖住
      try {
        await self.clients.claim();
        for (const client of await self.clients.matchAll({ type: 'window' })) {
          client.navigate(client.url).catch(() => {});
        }
      } catch {
        // 接管不了也没关系：这些页面下次打开时已经没有 Service Worker 了
      }

      // 给刚发起的重新加载一点起步时间，然后无论如何都注销自己
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await self.registration.unregister();
    })()
  );
});
