// アプリ本体（画面のプログラムとアイコン）だけを端末に保存し、オフラインで起動できるようにする。
// 名前と写真はここでは扱わない。index.html を直したら VERSION の数字を増やす。
const VERSION = 'stopwatch3-v10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('stopwatch3-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 紹介ページ（about/）と使い方マニュアル（manual/）はアプリとは別のページなので、ここでは扱わずにそのまま開く。
  if (/\/(about|manual)\//.test(new URL(e.request.url).pathname)) return;
  const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(VERSION)
    .then(c => c.match(key, {ignoreSearch: true}))
    .then(r => r || fetch(e.request)));
});
