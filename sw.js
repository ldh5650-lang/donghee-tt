/* 동희탁구레슨 서비스워커
 * - 앱 화면 파일은 "인터넷 우선 + 항상 최신 확인": 새 버전을 올리면 다음 실행 때 바로 반영
 * - 인터넷이 끊겼을 때만 저장해 둔 화면을 보여줌
 * - 회원·일정 데이터(Apps Script 서버)는 저장하지 않음
 */
const CACHE = 'donghee-tt-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-v2-192.png', './icon-v2-512.png', './icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // 서버 요청은 그대로
  e.respondWith(
    fetch(req, { cache: 'no-cache' })   // 휴대폰 임시저장 무시하고 항상 최신 파일 확인
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
