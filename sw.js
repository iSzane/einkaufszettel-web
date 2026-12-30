// Offline-Speicher der Web-App. FILES (Pfad -> SHA-256) füllt
// tool/finish_web_build.dart. Eine neue Version lädt im Hintergrund, prüft jede
// Datei und gilt erst beim nächsten Start, damit nie alte und neue Dateien
// gemischt laufen.
'use strict';
const FILES = {"assets/AssetManifest.bin":"0c4be01021bc1fe413aa72968a398d402bc77294b9fbc58b57cb53bd5e2dfd6f","assets/AssetManifest.bin.json":"ee93f0b1f8a2a626084776ca87bb2de6f5be3cebcdfdfdaf28bf60315b80df6b","assets/FontManifest.json":"823b874af1fca317675f84d0fef37a5269edc3a28f8dd103e009615fa6d06198","assets/NOTICES":"e7567a7f651d72c03f560b42746a4f3665b425deda4bf7130802a4b95c357a80","assets/assets/fonts/AppIcons.ttf":"136e91df7cfbe164852f776e5321b7124cd807821d2e07b3b3bae57b54230ee1","assets/assets/fonts/Caprasimo-Regular.ttf":"786ab84ee787d40df55be78cb4361e485a1c6687195cbcccf3538cb5e46ced90","assets/assets/fonts/Figtree-Variable.ttf":"26ad3db9b31ff7dde67a91ff515d022d2f495cd506590699cf264f0bfe6fb714","assets/assets/fonts/Inter-Variable.ttf":"cd37c6ad767f6a6a05a9831dcb413e4729b73aac15bcd81b329c23a74ba35869","assets/assets/sfx/timer.wav":"2ad75751a4d13b9153b93bfae6d38f9fbc0ef6449e42e2dbe202850952c826ab","assets/fonts/MaterialIcons-Regular.otf":"d9bad7f2677571a9c5586bb96a9fd3769a1c7742771f0165f3f9d088df89c1e1","assets/fonts/fallback/Roboto-Regular.ttf":"79e851404657dac2106b3d22ad256d47824a9a5765458edb72c9102a45816d95","assets/packages/cupertino_icons/assets/CupertinoIcons.ttf":"3d90c370aa4cf00dc57ee2b902f6652147c0f81e03e483df584a9c08b1687c9d","assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js":"566f47dccc0f417f0164a3d0852334c340d0941472af43fc65ee50a314555058","assets/packages/material_ui/shaders/ink_sparkle.frag":"2dca5ab93d4ec29e963f996f3916320ba60825e9537dfb149a68008c7a16b026","assets/packages/wakelock_plus/assets/no_sleep.js":"726c644cda17bf271d996fb629806a59409607e9b00e0dfbf75adfd3986bbb7e","assets/shaders/ink_sparkle.frag":"2dca5ab93d4ec29e963f996f3916320ba60825e9537dfb149a68008c7a16b026","assets/shaders/stretch_effect.frag":"ab412f07a5b9b50b67a885b24dbe16929738ae28630407d6490c924caf0a3220","canvaskit/canvaskit.js":"bb559f6080c7d312ac2a912b4abec9f68ff3d3022d4a603c7796b9b31460642b","canvaskit/canvaskit.wasm":"fbed517a43e82452404446683f00f2e876d835aed84410695759e67b6bb01cd3","canvaskit/chromium/canvaskit.js":"6018b12bd8ed37e6952eee72d59c1cf7ad707ccdb74a0a45190010f77edd9068","canvaskit/chromium/canvaskit.wasm":"ae8ff1d858140f7b1300ced3fa89fb8c9dce0a400a0f4f1e11f6dcfb3315fdcf","drift_worker.js":"104bc207d4a3a0b70fc249fcd91d72b558cf7a8677fe49b41cafffe22a5144f4","favicon.png":"0ba702300c726ac3915540851066b60721b1386b47b705f538e8e28553cca798","flutter.js":"2beb1ce6b159c71540aa66030af1d7964b6a92377cc78473745e02f97b74effe","flutter_bootstrap.js":"779ace71b496f3bc999c502ad1cd7baeee2baadd74ed78dd5c3ca0f90aeb48f2","icons/Icon-192.png":"550105514611172dd7040948d8387ca21508ffe2c6e14002645fad659840bcf6","icons/Icon-512.png":"457a412a0ad0d5e663e78783b21d95c94b001eb11ed02e4c9a899adfac5225fa","icons/Icon-maskable-192.png":"550105514611172dd7040948d8387ca21508ffe2c6e14002645fad659840bcf6","icons/Icon-maskable-512.png":"457a412a0ad0d5e663e78783b21d95c94b001eb11ed02e4c9a899adfac5225fa","index.html":"6502e21a116c470d50944b4c54fb60df2b1d0492db28bfa450244c99900ca87a","main.dart.js":"582d4b0884ae8d19ba04167eeeaf2e8cadb97a321968219932f7fed0c8bf24a2","manifest.json":"2eed7c650f01330399fab3a0805d608599c0416b8d34157fa8b4cee42e94d931","sqlite3.wasm":"13d3f11d05b39ba0618a7115fb41640a5d48b6300f5d3f325f554b42bd6688a4","version.json":"682b7ed31846aed868a6b7117482da6d550162988e2e44c5e148b43a4307226d"};
const CACHE = 'einkaufszettel';
const base = self.registration.scope;
const key = (path) => `${base}${path}?sha=${FILES[path]}`;

async function load(cache, path) {
  if (await cache.match(key(path))) return;
  const res = await fetch(base + path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  const body = await res.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', body);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (hex !== FILES[path]) throw new Error(`${path}: Stand passt nicht`);
  await cache.put(key(path), new Response(body, {
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream' },
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of Object.keys(FILES)) await load(cache, path);
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const keep = new Set(Object.keys(FILES).map(key));
    for (const req of await cache.keys()) if (!keep.has(req.url)) await cache.delete(req);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const path = request.mode === 'navigate'
    ? 'index.html'
    : decodeURI(new URL(request.url).pathname.slice(new URL(base).pathname.length)) || 'index.html';
  if (!(path in FILES)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(key(path))) || fetch(request);
  })());
});
