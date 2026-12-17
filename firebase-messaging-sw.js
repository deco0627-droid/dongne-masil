// 토론방 새 글 푸시 알림 (사이트/앱이 닫혀 있어도 받기 위한 서비스 워커)
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const cfgReady = fetch('./data/config.json').then(r => r.json()).catch(() => null);
const swLog = (cfg, m) => { if (cfg && cfg.reviewApi) return fetch(cfg.reviewApi, { method: 'POST', body: JSON.stringify({ action: 'clientLog', msg: m }) }).catch(() => {}); };

// 진단용: Firebase 처리와 별개로, 브라우저가 push 이벤트 자체를 전달하는지 확인
self.addEventListener('push', e => {
  e.waitUntil(cfgReady.then(cfg => swLog(cfg, 'SW push 이벤트 수신, hasData=' + !!e.data)));
});

cfgReady.then(cfg => {
  if (!cfg || !cfg.firebase) return;
  firebase.initializeApp(cfg.firebase);
  firebase.messaging().onBackgroundMessage(payload => {
    swLog(cfg, 'SW onBackgroundMessage 실행됨');
    const n = payload.notification || {};
    self.registration.showNotification(n.title || '동네마실', {
      body: n.body || '',
      icon: './assets/logo-512.png',
      data: { url: (payload.fcmOptions && payload.fcmOptions.link) || './' }
    });
  });
}).catch(() => {});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.openWindow(url));
});
