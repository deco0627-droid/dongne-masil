// 토론방 새 글 푸시 알림 (사이트/앱이 닫혀 있어도 받기 위한 서비스 워커)
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const cfgReady = fetch('./data/config.json').then(r => r.json()).catch(() => null);
const swLog = (cfg, m) => { if (cfg && cfg.reviewApi) return fetch(cfg.reviewApi, { method: 'POST', body: JSON.stringify({ action: 'clientLog', msg: m }) }).catch(() => {}); };

// Firebase의 "탭이 열려있나" 판단(foreground면 onMessage로, background면 onBackgroundMessage로)이
// 가끔 둘 다 호출 안 하고 조용히 메시지를 놓치는 경우가 있어서, 그 판단에 기대지 않고
// push 이벤트에서 직접 알림을 띄운다. 탭이 열려 있어도 항상 뜬다.
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    const cfg = await cfgReady;
    await swLog(cfg, 'SW push 이벤트 수신, hasData=' + !!e.data);
    if (!e.data) return;
    let payload; try { payload = e.data.json(); } catch (err) { return; }
    const n = payload.notification || {};
    const link = (payload.fcm_options && payload.fcm_options.link) || (payload.fcmOptions && payload.fcmOptions.link) || (payload.data && payload.data.link) || './';
    try {
      await self.registration.showNotification(n.title || '동네마실', { body: n.body || '', icon: './assets/logo-512.png', data: { url: link } });
      await swLog(cfg, 'SW showNotification 호출 완료');
    } catch (err) { await swLog(cfg, 'SW showNotification 실패 - ' + err); }
  })());
});

cfgReady.then(cfg => {
  if (!cfg || !cfg.firebase) return;
  firebase.initializeApp(cfg.firebase);
  // 알림 표시는 위 push 리스너가 전담한다(중복 방지). 여기선 진단 로그만 남긴다.
  firebase.messaging().onBackgroundMessage(() => swLog(cfg, 'SW onBackgroundMessage 실행됨'));
}).catch(() => {});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.openWindow(url));
});
