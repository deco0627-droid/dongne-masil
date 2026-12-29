/**
 * 동네마실 후기·제보 서버 (Google Apps Script, 시트에 연결된 스크립트)
 *
 * 설치
 *  1. 새 구글 시트 → 확장 프로그램 → Apps Script → 이 코드 전체를 붙여넣고 저장
 *  2. 위쪽 함수 선택에서 setup 을 고르고 ▶ 실행 (권한 허용) → 시트 탭과 사진 폴더가 만들어짐
 *  3. 배포 → 새 배포 → 유형: 웹 앱 / 실행: 나 / 액세스: 모든 사용자 → 배포
 *  4. 나온 웹 앱 URL 을 동네마실 data/config.json 의 reviewApi 에 넣기
 *
 * 관리
 *  - 신고 2건 → 자동 숨김, 관리자 페이지 '신고함'에 올라감
 *  - 관리자가 '괜찮음' → 다시 공개. 이후 신고가 10건 이상이면 다시 숨기고 신고함으로
 *  - 두 번째 확인에서 '계속 공개' → 더는 자동으로 숨기지 않음 / '삭제' → 시트 행과 사진을 바로 지움
 *  - setup 실행 기록(로그)에 나오는 관리자 키를 관리자 페이지에 넣으면 신고함·비공개 후기를 볼 수 있습니다.
 *  - 시트에서 직접 hidden 칸을 TRUE 로 바꿔도 숨겨집니다.
 *  - 제보의 status 칸: 확인 대기 / 공공데이터 일치 / 주민 확인 / 확인됨 / 반려 (반려는 앱에서 숨김)
 *  - 제보는 올리는 즉시 앱 목록에 추가됨. 다른 기기 2곳이 '저도 확인했어요'를 누르면 확인 대기 → 주민 확인(앱에서 '확인됨').
 *    누른 기기는 confirmers 칸에 기기 번호를 바꾼 값(해시)으로만 남김. 올린 사람 본인 기기는 확인할 수 없음.
 *  - 닉네임: 후기·제보·토론·정보수정 모두 구글 로그인이 있어야 닉네임을 쓸 수 있음(로그인 안 하면 '로그인한 뒤에 글을 쓸 수 있어요' 응답).
 *    '닉네임' 탭이 주인 명부. owner 칸에 계정 u:… 와 그 기기 c:… 를 '|'로 이어 저장(모두 해시값). 처음 쓴 사람이 주인이고, 같은 계정이면
 *    다른 기기에서 로그인해도 계속 쓸 수 있음.
 *    다른 사람이 같은 닉네임(띄어쓰기·대소문자 무시)을 쓰면 막힘. 한 사람당 5개까지. 시트에서 행을 지우면 그 닉네임은 다시 비게 됨.
 *    '동네마실·운영자·관리자' 등 예약어는 관리자 키가 저장된 기기(관리자 페이지에 키를 넣은 브라우저)에서만 쓸 수 있음.
 *  - 제보 검증: 이름에 다른 종류 낱말(축제·시장·캠핑·맨발 등)이 있으면 종류를 다시 고르게 함(suggest). 장날은 끝자리 쌍(2·7), 축제는 날짜 순서·기간 확인.
 *  - 정보 수정 제보(사진으로 운영시간 등 알려 주기): '정보수정' 탭. 관리자 페이지에서 고친 내용을 적고 '반영'하면 앱에 바로 보입니다.
 *  - 코드를 바꾼 뒤에는 setup 을 한 번 더 실행하고, 배포 → 배포 관리 → 수정 → 새 버전 으로 올리세요(주소 그대로).
 *  - 금칙어: 기본 목록 + 관리자 페이지 '금칙어'에서 추가한 단어(스크립트 속성 BAD_EXTRA)
 *  - VPN 의심: 접속 나라(KR 등)와 기기 시간대·언어가 어긋나면 vpn=TRUE. 시간대(tz)만 저장.
 *  - 구글 로그인: 구글 계정 고유번호(sub)를 SALT 와 섞어 SHA-256 으로 바꾼 값(uid)만 '회원' 탭에 저장. 이메일·이름·사진은 저장하지 않음.
 *    구글 OAuth 클라이언트 ID 는 사이트 data/config.json 의 googleClientId 에서 읽음.
 *  - IP 주소는 받지도 저장하지도 않습니다. 나라 코드(KR 등)만 저장합니다.
 *  - 토론방: 장날·맨발길·축제 각 항목에 달리는 자유 글. '토론' 탭. 후기와 같은 신고·숨김 규칙을 그대로 씁니다. 글이 올라가면 notifySubs 가
 *    해당 항목을 구독한 기기에만 Firebase Cloud Messaging(FCM)으로 실제 브라우저 푸시를 보냅니다. 구독 정보는 '구독' 탭(항목별 FCM 토큰).
 *  - 토론방 글은 쓸 때 넣은 비밀번호(해시만 저장)로 나중에 본인이 수정·삭제할 수 있어요. 무차별 대입 방지로 기기·글당 10분에 8번까지만 시도 가능.
 *  - 푸시 발송용 비밀 값은 스크립트 속성에만 둡니다(절대 코드/시트에 적지 않기): FCM_PROJECT_ID, FCM_CLIENT_EMAIL, FCM_PRIVATE_KEY
 *    (Firebase 콘솔 → 프로젝트 설정 → 서비스 계정 → 새 비공개 키 생성 으로 받은 JSON의 project_id/client_email/private_key 값).
 *  - 푸시 알림이 안 갈 때: '로그' 탭(없으면 자동으로 생김)에 시간순으로 원인이 쌓입니다. 실행 기록을 뒤질 필요 없이 그 탭만 열어 보면 됩니다.
 *  - 아침 날씨 요약 알림: 앱 설정에서 켜면 target='digest:지역' 으로 '구독' 탭에 쌓입니다(새 시트 없음). 위쪽 함수 선택에서
 *    installDigestTrigger 를 딱 한 번 ▶ 실행하면 매일 아침 7시(한국 시간)에 sendMorningDigest 가 자동으로 돌며, 지역별 오늘
 *    날씨·미세먼지 수치를 모아 그 지역 구독자에게만 보냅니다. 날씨 자료는 사이트의 data/weather.json·data/air.json 을 그대로 읽어 씁니다.
 */

const SITE = 'https://deco0627-droid.github.io/dongne-masil/';
const REVIEW_COLS = ['id', 'ts', 'target', 'targetName', 'name', 'country', 'rating', 'cond', 'text', 'photos', 'public', 'reports', 'hidden', 'client', 'review', 'tz', 'vpn'];
const PLACE_COLS = ['id', 'ts', 'kind', 'n', 'a', 'detail', 'src', 'photos', 'name', 'country', 'status', 'reports', 'hidden', 'client', 'review', 'tz', 'vpn', 'confirms', 'confirmers'];
const FIX_COLS = ['id', 'ts', 'target', 'targetName', 'field', 'text', 'photos', 'name', 'country', 'status', 'answer', 'client', 'tz', 'vpn'];
const DISCUSS_COLS = ['id', 'ts', 'target', 'targetName', 'name', 'country', 'text', 'photos', 'reports', 'hidden', 'client', 'review', 'tz', 'vpn', 'pwh'];
const MEMBER_COLS = ['uid', 'ts', 'saved', 'sessions', 'last'];
const SUB_COLS = ['id', 'ts', 'target', 'token'];
const NICK_COLS = ['key', 'name', 'owner', 'ts'];
const VISIT_COLS = ['date', 'count'];
const RESERVED_IN = ['동네마실', '운영자', '관리자', '운영진'], RESERVED_EQ = ['admin', 'administrator', 'manager', '매니저', '운영팀'];
const SHEET = { review: '후기', place: '제보', fix: '정보수정', discuss: '토론' };
const BAD = ['시발', '씨발', '씨빨', '시빨', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '븅신', '개새', '새끼', '좆', '존나', '졸라', '지랄', 'ㅈㄹ', '염병', '엿먹', '꺼져', '닥쳐', '미친놈', '미친년', '또라이', '찐따', '애미', '느금', '니미', 'fuck', 'shit', 'bitch', 'asshole'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  [['후기', REVIEW_COLS], ['제보', PLACE_COLS], ['정보수정', FIX_COLS], ['토론', DISCUSS_COLS], ['회원', MEMBER_COLS], ['구독', SUB_COLS], ['닉네임', NICK_COLS], ['방문', VISIT_COLS]].forEach(([name, cols]) => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) { sh.appendRow(cols); sh.setFrozenRows(1); }
    else { const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]; cols.forEach(c => { if (!head.includes(c)) sh.getRange(1, sh.getLastColumn() + 1).setValue(c); }); }
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FOLDER')) props.setProperty('FOLDER', DriveApp.createFolder('동네마실 사진').getId());
  if (!props.getProperty('SALT')) props.setProperty('SALT', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('ADMIN_KEY')) props.setProperty('ADMIN_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  Logger.log('관리자 키: ' + props.getProperty('ADMIN_KEY'));
  return '준비 완료';
}

// 보이는지: 신고 2건 숨김 → 관리자 괜찮음 → 10건이면 다시 숨김 → 계속 공개면 고정
function state(r) {
  if (isTrue(r.hidden) || r.review === '삭제') return 'removed';
  const n = +r.reports || 0;
  if (r.review === '계속 공개') return 'shown';
  if (r.review === '괜찮음') return n >= 10 ? 'recheck' : 'shown';
  return n >= 2 ? 'reported' : 'shown';
}
const isAdmin = k => k && k === PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');

function doGet(e) {
  const action = (e && e.parameter.action) || 'list';
  if (action === 'admin') return adminList(e.parameter.key);
  if (action !== 'list') return json({ ok: false, msg: '알 수 없는 요청' });
  const cache = CacheService.getScriptCache(), hit = cache.get('list');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const reviews = rows('후기').filter(r => isTrue(r.public) && state(r) === 'shown').map(r => ({
    id: r.id, ts: r.ts, target: r.target, name: r.name, country: r.country, rating: +r.rating || 0, cond: r.cond, text: r.text, vpn: isTrue(r.vpn),
    photos: String(r.photos || '').split(' ').filter(Boolean) }));
  const places = rows('제보').filter(r => state(r) === 'shown' && r.status !== '반려').map(r => ({
    id: r.id, ts: r.ts, kind: r.kind, n: r.n, a: r.a, detail: safeJson(r.detail), src: r.src, name: r.name, country: r.country, status: r.status, vpn: isTrue(r.vpn), confirms: +r.confirms || 0,
    photos: String(r.photos || '').split(' ').filter(Boolean) }));
  const fixes = rows('정보수정').filter(r => r.status === '반영' && r.answer).map(r => ({ id: r.id, ts: r.ts, target: r.target, field: r.field, answer: r.answer, name: r.name }));
  const discussions = rows('토론').filter(r => state(r) === 'shown').map(r => ({
    id: r.id, ts: r.ts, target: r.target, name: r.name, country: r.country, text: r.text, vpn: isTrue(r.vpn),
    photos: String(r.photos || '').split(' ').filter(Boolean) }));
  const out = JSON.stringify({ ok: true, reviews, places, fixes, discussions });
  try { cache.put('list', out, 60); } catch (err) {}
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (err) { return json({ ok: false, msg: '잘못된 요청' }); }
  if (b.website) return json({ ok: true }); // 봇 함정 칸
  if (b.action === 'clientLog') { dbg('CLIENT: ' + clip(String(b.msg || ''), 300)); return json({ ok: true }); }
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (b.action === 'visit') return json(trackVisit());
    if (b.action === 'report') return report(b);
    if (b.action === 'confirm') return json(confirmPlace(b));
    if (b.action === 'nick') return json(claimNick(b, clip(b.name, 20)));
    if (b.action === 'moderate') return moderate(b);
    if (['login', 'me', 'saveFav', 'logout', 'leave'].includes(b.action)) return json(member(b));
    if (b.action === 'subscribe') return json(subscribe(b));
    if (b.action === 'unsubscribe') return json(unsubscribe(b));
    if (b.action === 'editDiscuss') return json(editDiscuss(b));
    if (b.action === 'deleteDiscuss') return json(deleteDiscuss(b));
    const client = clip(b.client, 40);
    const cache = CacheService.getScriptCache();
    if (client && cache.get('rate:' + client)) return json({ ok: false, msg: '잠시 후에 다시 올려 주세요.' });
    if (['review', 'place', 'fix', 'discuss'].includes(b.action)) { const nk = claimNick(b, clip(b.name, 20)); if (!nk.ok) return json(nk); }
    const res = b.action === 'review' ? addReview(b) : b.action === 'place' ? addPlace(b) : b.action === 'fix' ? addFix(b) : b.action === 'discuss' ? addDiscuss(b) : { ok: false, msg: '알 수 없는 요청' };
    if (res.ok) { if (client) cache.put('rate:' + client, '1', 30); cache.remove('list'); }
    return json(res);
  } finally { lock.releaseLock(); }
}

function adminList(key) {
  if (!isAdmin(key)) return json({ ok: false, msg: '관리자 키가 맞지 않아요.' });
  const pick = (r, kind) => ({ kind, id: r.id, ts: r.ts, name: r.name, country: r.country, reports: +r.reports || 0, review: r.review || '', state: state(r),
    title: kind === 'place' ? r.n : (r.targetName || r.target), text: kind === 'place' ? (r.a + ' · ' + (safeJson(r.detail).info || '')) : r.text,
    photos: String(r.photos || '').split(' ').filter(Boolean), status: r.status || '', tz: r.tz || '', vpn: isTrue(r.vpn) });
  const rv = rows('후기'), pl = rows('제보'), fx = rows('정보수정'), ds = rows('토론');
  const today = new Date().toISOString().slice(0, 10), isToday = r => String(r.ts instanceof Date ? r.ts.toISOString() : r.ts).slice(0, 10) === today;
  const vs = rows('방문'), cutoff7 = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10), cutoff30 = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const sumSince = d => vs.filter(r => String(r.date) >= d).reduce((s, r) => s + (+r.count || 0), 0);
  return json({ ok: true,
    stats: { reviews: rv.filter(r => state(r) !== 'removed').length, places: pl.filter(r => state(r) !== 'removed').length, fixes: fx.filter(r => r.status === '반영').length,
      discussions: ds.filter(r => state(r) !== 'removed').length,
      today: [...rv, ...pl, ...fx, ...ds].filter(isToday).length, members: Math.max(0, rows('회원').length), removed: rv.filter(r => state(r) === 'removed').length,
      visitsToday: sumSince(today), visits7d: sumSince(cutoff7), visits30d: sumSince(cutoff30) },
    visits: vs.map(r => ({ date: r.date, count: +r.count || 0 })).sort((a, b) => a.date.localeCompare(b.date)).slice(-30),
    badBuiltIn: BAD.length, badExtra: extraWords(),
    reported: [...rv.map(r => pick(r, 'review')), ...pl.map(r => pick(r, 'place')), ...ds.map(r => pick(r, 'discuss'))].filter(x => x.state === 'reported' || x.state === 'recheck'),
    recent: [...rv.filter(r => isTrue(r.public) && state(r) === 'shown').map(r => pick(r, 'review')), ...ds.filter(r => state(r) === 'shown').map(r => pick(r, 'discuss'))]
      .sort((a, b) => String(a.ts).localeCompare(String(b.ts))).slice(-50).reverse(),
    privateReviews: rv.filter(r => !isTrue(r.public) && state(r) !== 'removed').map(r => pick(r, 'review')),
    pending: pl.filter(r => r.status === '확인 대기' && state(r) !== 'removed').map(r => pick(r, 'place')),
    fixes: fx.filter(r => r.status === '확인 대기').map(r => ({ kind: 'fix', id: r.id, ts: r.ts, name: r.name, country: r.country, reports: 0, title: (r.targetName || r.target) + ' · ' + r.field, field: r.field, text: r.text, tz: r.tz || '', vpn: isTrue(r.vpn),
      photos: String(r.photos || '').split(' ').filter(Boolean) })) });
}
function moderate(b) {
  if (!isAdmin(b.key)) return json({ ok: false, msg: '관리자 키가 맞지 않아요.' });
  if (b.decision === 'words') {
    const list = [...new Set(String(b.words || '').split(',').map(w => clip(w, 20)).filter(Boolean))].slice(0, 300);
    PropertiesService.getScriptProperties().setProperty('BAD_EXTRA', list.join(','));
    return json({ ok: true, words: list });
  }
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET[b.kind] || '후기');
  const data = sh.getDataRange().getValues(), head = data[0];
  for (let i = 1; i < data.length; i++) if (String(data[i][0]) === String(b.id)) {
    const set = (c, v) => sh.getRange(i + 1, head.indexOf(c) + 1).setValue(v);
    if (b.decision === 'ok') set('review', data[i][head.indexOf('review')] === '괜찮음' ? '계속 공개' : '괜찮음');
    else if (b.decision === 'delete') { // 처리방침: 삭제하면 바로 지운다 (행 + 사진)
      const pc = head.indexOf('photos');
      if (pc >= 0) String(data[i][pc] || '').split(' ').forEach(u => { const m = u.match(/id=([\w-]+)/); if (m) try { DriveApp.getFileById(m[1]).setTrashed(true); } catch (e) {} });
      sh.deleteRow(i + 1);
    }
    else if (b.decision === 'verify') set('status', '확인됨');
    else if (b.decision === 'reject') set('status', '반려');
    else if (b.decision === 'apply') { set('answer', clip(b.answer, 300)); set('status', '반영'); }
    else if (b.decision === 'dismiss') set('status', '반려');
    CacheService.getScriptCache().remove('list');
    return json({ ok: true });
  }
  return json({ ok: false, msg: '찾을 수 없어요.' });
}

function addReview(b) {
  const name = clip(b.name, 20), text = clip(b.text, 800), target = clip(b.target, 60);
  if (!name || !target) return { ok: false, msg: '닉네임을 적어 주세요.' };
  if (!text && !(b.photos || []).length) return { ok: false, msg: '내용이나 사진을 넣어 주세요.' };
  const bad = check(name + ' ' + text); if (bad) return { ok: false, msg: bad };
  if (/https?:\/\/|www\./i.test(text)) return { ok: false, msg: '후기에는 링크를 넣을 수 없어요.' };
  const photos = savePhotos(b.photos);
  const id = Utilities.getUuid().slice(0, 8);
  append('후기', REVIEW_COLS, { id, ts: new Date().toISOString(), target, targetName: clip(b.targetName, 80), name, country: clip(b.country, 2).toUpperCase(),
    rating: Math.max(0, Math.min(5, +b.rating || 0)), cond: clip(b.cond, 20), text, photos: photos.join(' '), public: b.public !== false, reports: 0, hidden: false, client: clip(b.client, 40), ...net(b) });
  return { ok: true, id, msg: b.public === false ? '관리자에게만 전달했어요.' : '후기를 올렸어요.' };
}

const FIELDS = ['운영시간', '휴무일', '장날', '주차', '세족장', '위치', '기간', '기타'];
function addFix(b) {
  const name = clip(b.name, 20), target = clip(b.target, 60), text = clip(b.text, 400);
  const field = FIELDS.includes(b.field) ? b.field : '기타';
  if (!name || !target) return { ok: false, msg: '닉네임을 적어 주세요.' };
  if (!text && !(b.photos || []).length) return { ok: false, msg: '내용이나 사진을 넣어 주세요.' };
  const bad = check(name + ' ' + text); if (bad) return { ok: false, msg: bad };
  const photos = savePhotos(b.photos);
  const id = Utilities.getUuid().slice(0, 8);
  append('정보수정', FIX_COLS, { id, ts: new Date().toISOString(), target, targetName: clip(b.targetName, 80), field, text, photos: photos.join(' '),
    name, country: clip(b.country, 2).toUpperCase(), status: '확인 대기', answer: '', client: clip(b.client, 40), ...net(b) });
  return { ok: true, id, msg: '고마워요! 관리자가 확인한 뒤 반영할게요.' };
}

function addDiscuss(b) {
  const name = clip(b.name, 20), text = clip(b.text, 800), target = clip(b.target, 60), pw = clip(b.pw, 20);
  if (!name || !target) return { ok: false, msg: '닉네임을 적어 주세요.' };
  if (pw.length < 4) return { ok: false, msg: '비밀번호는 4자리 이상으로 적어 주세요.' };
  if (!text && !(b.photos || []).length) return { ok: false, msg: '내용이나 사진을 넣어 주세요.' };
  const bad = check(name + ' ' + text); if (bad) return { ok: false, msg: bad };
  if (/https?:\/\/|www\./i.test(text)) return { ok: false, msg: '글에는 링크를 넣을 수 없어요.' };
  const photos = savePhotos(b.photos);
  const id = Utilities.getUuid().slice(0, 8);
  append('토론', DISCUSS_COLS, { id, ts: new Date().toISOString(), target, targetName: clip(b.targetName, 80), name, country: clip(b.country, 2).toUpperCase(),
    text, photos: photos.join(' '), reports: 0, hidden: false, client: clip(b.client, 40), pwh: sha(pw), ...net(b) });
  notifySubs(target, clip(b.targetName, 80));
  return { ok: true, id, msg: '올렸어요.' };
}
// 비밀번호 무차별 대입 방지: 같은 기기·글에 10분에 8번 넘게 시도하면 잠깐 막음
function pwBlocked(client, id) {
  const cache = CacheService.getScriptCache(), key = 'pwtry:' + clip(client, 40) + ':' + clip(id, 20);
  const n = +cache.get(key) || 0;
  if (n >= 8) return true;
  cache.put(key, String(n + 1), 600);
  return false;
}
function editDiscuss(b) {
  if (pwBlocked(b.client, b.id)) return { ok: false, msg: '잠시 후 다시 시도해 주세요.' };
  const text = clip(b.text, 800);
  if (!text) return { ok: false, msg: '내용을 적어 주세요.' };
  const bad = check(text); if (bad) return { ok: false, msg: bad };
  if (/https?:\/\/|www\./i.test(text)) return { ok: false, msg: '글에는 링크를 넣을 수 없어요.' };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('토론'); if (!sh) return { ok: false, msg: '찾을 수 없어요.' };
  const data = sh.getDataRange().getValues(), head = data[0], idc = head.indexOf('id'), pwc = head.indexOf('pwh'), tc = head.indexOf('text');
  for (let i = 1; i < data.length; i++) if (String(data[i][idc]) === String(b.id)) {
    if (!b.pw || sha(String(b.pw)) !== data[i][pwc]) return { ok: false, msg: '비밀번호가 맞지 않아요.' };
    sh.getRange(i + 1, tc + 1).setValue(text);
    CacheService.getScriptCache().remove('list');
    return { ok: true };
  }
  return { ok: false, msg: '찾을 수 없어요.' };
}
function deleteDiscuss(b) {
  if (pwBlocked(b.client, b.id)) return { ok: false, msg: '잠시 후 다시 시도해 주세요.' };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('토론'); if (!sh) return { ok: false, msg: '찾을 수 없어요.' };
  const data = sh.getDataRange().getValues(), head = data[0], idc = head.indexOf('id'), pwc = head.indexOf('pwh'), pc = head.indexOf('photos');
  for (let i = 1; i < data.length; i++) if (String(data[i][idc]) === String(b.id)) {
    if (!b.pw || sha(String(b.pw)) !== data[i][pwc]) return { ok: false, msg: '비밀번호가 맞지 않아요.' };
    if (pc >= 0) String(data[i][pc] || '').split(' ').forEach(u => { const m = u.match(/id=([\w-]+)/); if (m) try { DriveApp.getFileById(m[1]).setTrashed(true); } catch (e) {} });
    sh.deleteRow(i + 1);
    CacheService.getScriptCache().remove('list');
    return { ok: true };
  }
  return { ok: false, msg: '찾을 수 없어요.' };
}

// 이름으로 종류 판별 (앱 index.html 의 KIND_RE 와 같은 규칙)
const KIND_RE = {market:/시장|장터|오일장|[0-9]\s*일장|장날|직거래|난장|도깨비장/i,walk:/맨발|황토|황톳|흙길|마사토|산책로|둘레길|숲길|걷기|갯벌|트레킹|길$/i,festival:/축제|페스티벌|festival|공연|문화제|박람회|콘서트|음악회|불꽃|한마당|잔치|축전|전시회|행사/i,camp:/캠핑|캠프|야영|글램핑|카라반|오토캠|차박|camp/i};
const KIND_NAME = { market: '장날', walk: '맨발길', festival: '축제', camp: '캠핑장' };
function kindGuess(kind, n) { n = String(n || ''); if (KIND_RE[kind].test(n)) return ''; return Object.keys(KIND_RE).find(k => k !== kind && KIND_RE[k].test(n)) || ''; }
function placeCheck(kind, n, d) {
  const sug = kindGuess(kind, n);
  if (sug) return { ok: false, suggest: sug, msg: "이름을 보니 '" + KIND_NAME[sug] + "' 제보 같아요. 종류를 다시 골라 주세요." };
  if (kind === 'market') { const ds = (String(d.days || '').match(/\d+/g) || []).map(x => +x % 10 || 10); if (!ds.some(a => a <= 5 && ds.includes(a + 5))) return { ok: false, msg: '장날 끝자리를 적어 주세요 (예: 2·7)' }; }
  if (kind === 'festival') {
    const re = /^\d{4}-\d{2}-\d{2}$/, st = String(d.start || ''), en = String(d.end || st);
    if (!re.test(st) || !re.test(en)) return { ok: false, msg: '시작일을 골라 주세요.' };
    if (en < st) return { ok: false, msg: '종료일이 시작일보다 빨라요.' };
    const day = 864e5, s0 = new Date(st).getTime(), now = Date.now();
    if (s0 < now - 60 * day || s0 > now + 400 * day || new Date(en).getTime() - s0 > 180 * day) return { ok: false, msg: '날짜를 다시 확인해 주세요.' };
  }
  return { ok: true };
}
function addPlace(b) {
  const kind = ['market', 'walk', 'festival', 'camp'].includes(b.kind) ? b.kind : '';
  const n = clip(b.n, 60), a = clip(b.a, 100), name = clip(b.name, 20);
  if (!kind || !n || !a || !name) return { ok: false, msg: '종류, 이름, 위치, 닉네임을 모두 적어 주세요.' };
  const detail = b.detail || {};
  const pc = placeCheck(kind, n, detail); if (!pc.ok) return pc;
  const bad = check([n, a, name, detail.info || ''].join(' ')); if (bad) return { ok: false, msg: bad };
  const src = /^https?:\/\//.test(b.src || '') ? clip(b.src, 300) : '';
  const photos = savePhotos(b.photos);
  const id = Utilities.getUuid().slice(0, 8);
  const status = matchesPublic(kind, n) ? '공공데이터 일치' : '확인 대기';
  append('제보', PLACE_COLS, { id, ts: new Date().toISOString(), kind, n, a, detail: JSON.stringify(cleanDetail(detail)), src, photos: photos.join(' '),
    name, country: clip(b.country, 2).toUpperCase(), status, reports: 0, hidden: false, client: clip(b.client, 40), ...net(b) });
  return { ok: true, id, status, msg: status === '공공데이터 일치' ? '공공데이터와 일치해서 바로 올렸어요.' : '올렸어요. 확인 전까지 주민 제보로 표시돼요.' };
}

// 다른 주민 확인: 기기당 한 번, 본인 제보 제외, 2명이면 '주민 확인'
function confirmPlace(b) {
  const client = clip(b.client, 40);
  if (!client) return { ok: false, msg: '잠시 후 다시 해 주세요.' };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('제보'); if (!sh) return { ok: false, msg: '찾을 수 없어요.' };
  const data = sh.getDataRange().getValues(), head = data[0], c = k => head.indexOf(k);
  if (c('confirms') < 0) return { ok: false, msg: '서버 준비가 필요해요 (setup 실행).' };
  const me = sha(client).slice(0, 12);
  for (let i = 1; i < data.length; i++) if (String(data[i][c('id')]) === String(b.id)) {
    if (String(data[i][c('client')]) === client) return { ok: false, msg: '직접 올린 제보는 확인할 수 없어요.' };
    const who = String(data[i][c('confirmers')] || '').split(',').filter(Boolean);
    if (who.includes(me)) return { ok: true, msg: '이미 확인했어요.', confirms: who.length };
    who.push(me);
    sh.getRange(i + 1, c('confirmers') + 1).setValue(who.join(','));
    sh.getRange(i + 1, c('confirms') + 1).setValue(who.length);
    if (who.length >= 2 && data[i][c('status')] === '확인 대기') sh.getRange(i + 1, c('status') + 1).setValue('주민 확인');
    CacheService.getScriptCache().remove('list');
    return { ok: true, msg: '확인했어요. 고마워요!', confirms: who.length };
  }
  return { ok: false, msg: '찾을 수 없어요.' };
}

// ── 닉네임 주인 명부 ──
function nickKey(n) { return String(n || '').toLowerCase().replace(/[\s._\-·•ㆍ~!?]/g, ''); }
// 글쓴이: 구글 로그인 중이면 계정(u:), 아니면 기기(c:). 둘 다 해시만.
function ownerOf(b) {
  let u = '';
  if (b.session) {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('회원');
    if (sh) { const th = sha(String(b.session)), data = sh.getDataRange().getValues(), head = data[0], uc = head.indexOf('uid'), sc = head.indexOf('sessions');
      for (let i = 1; i < data.length; i++) if (String(data[i][sc]).split(',').includes(th)) { u = 'u:' + String(data[i][uc]).slice(0, 24); break; } }
  }
  const client = clip(b.client, 40);
  return { u, c: client ? 'c:' + sha(client).slice(0, 16) : '' };
}
const ownTokens = v => String(v || '').split('|').filter(Boolean);
// 로그인할 때: 이 기기(c:)가 주인인 닉네임에 계정(u:)을 덧붙임. 계정이 가진 닉네임 이름들을 돌려줌.
function linkNicks(uidTok, client) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('닉네임'); if (!sh || !uidTok) return [];
  const c = client ? 'c:' + sha(clip(client, 40)).slice(0, 16) : '';
  const data = sh.getDataRange().getValues(), head = data[0], oc = head.indexOf('owner'), nc = head.indexOf('name'), out = [];
  for (let i = 1; i < data.length; i++) {
    const t = ownTokens(data[i][oc]);
    if (c && t.includes(c) && !t.includes(uidTok)) { t.push(uidTok); sh.getRange(i + 1, oc + 1).setValue(t.slice(-10).join('|')); }
    if (t.includes(uidTok)) out.push(String(data[i][nc]));
  }
  return out;
}
// 누가 왔는지는 저장하지 않고, 날짜별 방문 합계만 1씩 늘림
function trackVisit() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('방문');
  if (!sh) return { ok: true }; // setup 전에는 막지 않음
  const date = new Date().toISOString().slice(0, 10);
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) if (String(data[i][0]) === date) { sh.getRange(i + 1, 2).setValue((+data[i][1] || 0) + 1); return { ok: true }; }
  sh.appendRow([date, 1]);
  return { ok: true };
}
function claimNick(b, name) {
  const key = nickKey(name);
  if (!key) return { ok: false, msg: '닉네임을 적어 주세요.' };
  const reserved = RESERVED_IN.some(w => key.includes(nickKey(w))) || RESERVED_EQ.includes(key);
  if (reserved) return isAdmin(b.akey) ? { ok: true } : { ok: false, msg: '운영자용이라 쓸 수 없는 닉네임이에요. 다른 이름을 골라 주세요.' };
  const o = ownerOf(b), mine = v => ownTokens(v).some(t => t === o.u || t === o.c);
  if (!o.u) return googleClientId() ? { ok: false, msg: '로그인한 뒤에 글을 쓸 수 있어요. 찜 탭에서 구글 로그인을 해 주세요.', needLogin: true } : { ok: false, msg: '잠시 후 다시 해 주세요.' };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('닉네임');
  if (!sh) return { ok: true }; // setup 전에는 막지 않음
  const data = sh.getDataRange().getValues(), head = data[0], kc = head.indexOf('key'), oc = head.indexOf('owner');
  let count = 0;
  for (let i = 1; i < data.length; i++) {
    const owner = String(data[i][oc]);
    if (String(data[i][kc]) === key) {
      if (!mine(owner)) return { ok: false, msg: '이미 다른 분이 쓰는 닉네임이에요. 다른 이름을 골라 주세요.' };
      const t = ownTokens(owner), add = [o.u, o.c].filter(x => x && !t.includes(x)); // 계정·기기 표시를 덧붙여 어디서든 내 닉네임
      if (add.length) sh.getRange(i + 1, oc + 1).setValue([...t, ...add].slice(-10).join('|'));
      return { ok: true };
    }
    if (mine(owner)) count++;
  }
  if (count >= 5) return { ok: false, msg: '닉네임은 한 사람당 5개까지 쓸 수 있어요. 쓰던 닉네임을 써 주세요.' };
  append('닉네임', NICK_COLS, { key, name, owner: [o.u, o.c].filter(Boolean).join('|'), ts: new Date().toISOString() });
  return { ok: true };
}

// ── 푸시 알림 (Firebase Cloud Messaging) ──
function subscribe(b) {
  const target = clip(b.target, 60), token = clip(b.token, 400);
  if (!target || !token) return { ok: false, msg: '잘못된 요청' };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('구독'); if (!sh) return { ok: false, msg: '서버 준비가 필요해요 (setup 실행).' };
  const data = sh.getDataRange().getValues(), head = data[0], tc = head.indexOf('target'), kc = head.indexOf('token');
  for (let i = 1; i < data.length; i++) if (data[i][tc] === target && data[i][kc] === token) return { ok: true };
  append('구독', SUB_COLS, { id: Utilities.getUuid().slice(0, 8), ts: new Date().toISOString(), target, token });
  return { ok: true };
}
function unsubscribe(b) {
  const target = clip(b.target, 60), token = clip(b.token, 400);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('구독'); if (!sh) return { ok: true };
  const data = sh.getDataRange().getValues(), head = data[0], tc = head.indexOf('target'), kc = head.indexOf('token');
  for (let i = data.length - 1; i >= 1; i--) if (data[i][kc] === token && (!target || data[i][tc] === target)) sh.deleteRow(i + 1);
  return { ok: true };
}
function removeTokens(tokens) {
  if (!tokens.length) return;
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('구독'); if (!sh) return;
  const data = sh.getDataRange().getValues(), head = data[0], kc = head.indexOf('token');
  for (let i = data.length - 1; i >= 1; i--) if (tokens.includes(data[i][kc])) sh.deleteRow(i + 1);
}
// 진단 로그: 실행 기록을 뒤지는 대신 '로그' 시트에 바로 쌓는다 (최근 300줄만 유지).
function dbg(msg) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName('로그') || ss.insertSheet('로그');
    if (sh.getLastRow() === 0) sh.appendRow(['시간', '내용']);
    sh.appendRow([new Date().toISOString(), String(msg)]);
    if (sh.getLastRow() > 300) sh.deleteRows(2, sh.getLastRow() - 300);
  } catch (err) {}
}
// 서비스 계정 JWT(RS256)로 OAuth 액세스 토큰을 얻음. 속성 세 개가 없으면 조용히 포기(글쓰기는 막지 않음).
function fcmAccessToken() {
  const cache = CacheService.getScriptCache(), hit = cache.get('fcm_at'); if (hit) return hit;
  const props = PropertiesService.getScriptProperties();
  const email = props.getProperty('FCM_CLIENT_EMAIL'), rawKey = props.getProperty('FCM_PRIVATE_KEY');
  if (!email || !rawKey) { dbg('FCM: FCM_CLIENT_EMAIL 또는 FCM_PRIVATE_KEY 속성이 없음'); return ''; }
  const key = rawKey.replace(/\\n/g, '\n');
  const now = Math.floor(Date.now() / 1000);
  const b64 = o => Utilities.base64EncodeWebSafe(JSON.stringify(o)).replace(/=+$/, '');
  const signInput = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
    iss: email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  let sig;
  try { sig = Utilities.computeRsaSha256Signature(signInput, key); }
  catch (err) { dbg('FCM: 개인 키 서명 실패 - ' + err); return ''; }
  const jwt = signInput + '.' + Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', contentType: 'application/x-www-form-urlencoded',
    payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }, muteHttpExceptions: true });
  const j = safeJson(res.getContentText());
  if (!j.access_token) { dbg('FCM: 액세스 토큰 발급 실패 (' + res.getResponseCode() + ') ' + res.getContentText()); return ''; }
  cache.put('fcm_at', j.access_token, 3300);
  return j.access_token;
}
// 토큰 목록에 실제로 FCM 발송. 실패해도 글쓰기 자체는 성공으로 둔다.
function fcmSend(tokens, title, body) {
  try {
    const props = PropertiesService.getScriptProperties(), projectId = props.getProperty('FCM_PROJECT_ID');
    if (!projectId) { dbg('FCM: FCM_PROJECT_ID 속성이 없음'); return; }
    if (!tokens.length) return;
    const access = fcmAccessToken(); if (!access) return;
    const bad = [];
    tokens.forEach(token => {
      const res = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + projectId + '/messages:send', {
        method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + access }, muteHttpExceptions: true,
        payload: JSON.stringify({ message: { token, notification: { title, body }, webpush: { fcm_options: { link: SITE } } } }) });
      dbg('FCM: 전송 결과 ' + res.getResponseCode() + ' ' + res.getContentText());
      if (res.getResponseCode() >= 400 && /UNREGISTERED|NOT_FOUND|INVALID_ARGUMENT/.test(res.getContentText())) bad.push(token);
    });
    if (bad.length) removeTokens(bad);
  } catch (err) { dbg('FCM: fcmSend 예외 - ' + err); }
}
// 해당 항목(target)을 구독한 토큰에만 보낸다.
function notifySubs(target, targetName) {
  const tokens = rows('구독').filter(r => r.target === target).map(r => r.token).filter(Boolean);
  dbg('FCM: target=' + target + ' 구독 토큰 ' + tokens.length + '개');
  fcmSend(tokens, targetName || '동네마실', '토론방에 새 글이 올라왔어요');
}
// 아침 날씨 요약 푸시: '구독' 탭의 target 이 'digest:지역' 인 토큰들에게, 지역별 오늘 날씨·미세먼지를 모아 하루 한 번 보낸다.
// target 을 'digest:지역' 형태로 '구독' 탭에 그대로 쌓기만 하므로 별도 시트 없이 subscribe/unsubscribe 를 그대로 재사용한다.
function sendMorningDigest() {
  const subs = rows('구독').filter(r => String(r.target || '').indexOf('digest:') === 0);
  if (!subs.length) { dbg('아침요약: 구독자 없음'); return; }
  let wx = {}, aq = {};
  try { wx = JSON.parse(UrlFetchApp.fetch(SITE + 'data/weather.json', { muteHttpExceptions: true }).getContentText()); } catch (err) { dbg('아침요약: 날씨 불러오기 실패 - ' + err); }
  try { aq = JSON.parse(UrlFetchApp.fetch(SITE + 'data/air.json', { muteHttpExceptions: true }).getContentText()); } catch (err) { dbg('아침요약: 미세먼지 불러오기 실패 - ' + err); }
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const byRegion = {};
  subs.forEach(r => { const region = String(r.target).slice('digest:'.length), token = r.token; if (region && token) (byRegion[region] = byRegion[region] || []).push(token); });
  let regions = 0, sent = 0;
  Object.keys(byRegion).forEach(region => {
    const tokens = byRegion[region];
    const day = wx.regions && wx.regions[region] && wx.regions[region].days && wx.regions[region].days[0];
    if (!day) { dbg('아침요약: ' + region + ' 날씨 없음'); return; }
    const air = aq.regions && aq.regions[region] && aq.regions[region][today];
    const parts = [day.sky + ' ' + day.tmin + '~' + day.tmax + '℃'];
    if (day.pop) parts.push('강수확률 ' + day.pop + '%');
    if (air && air.pm10v != null) parts.push('미세먼지 ' + air.pm10v + '㎍/㎥' + (air.pm10 ? '(' + air.pm10 + ')' : ''));
    if (air && air.pm25v != null) parts.push('초미세먼지 ' + air.pm25v + '㎍/㎥' + (air.pm25 ? '(' + air.pm25 + ')' : ''));
    fcmSend(tokens, '오늘 ' + region + ' 날씨', parts.join(' · '));
    regions++; sent += tokens.length;
  });
  dbg('아침요약: ' + regions + '개 지역, ' + sent + '건 발송');
}
// sendMorningDigest 를 매일 아침 7시(한국 시간)에 자동 실행하도록 심는다. 함수 선택에서 이것만 한 번 실행하면 됨
// (다시 실행해도 이전 트리거를 지우고 새로 심어서 중복 생기지 않음).
function installDigestTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'sendMorningDigest') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sendMorningDigest').timeBased().atHour(7).everyDays(1).inTimezone('Asia/Seoul').create();
  return '아침 7시 트리거 설치 완료';
}

function report(b) {
  const cache = CacheService.getScriptCache(), rk = 'rep:' + clip(b.client, 40) + ':' + b.id;
  if (b.client && cache.get(rk)) return json({ ok: true, msg: '이미 신고했어요.' });
  if (b.client) cache.put(rk, '1', 21600);
  const sheetName = SHEET[b.kind] || '후기', sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const data = sh.getDataRange().getValues(), head = data[0], ci = head.indexOf('reports');
  for (let i = 1; i < data.length; i++) if (String(data[i][0]) === String(b.id)) {
    sh.getRange(i + 1, ci + 1).setValue((+data[i][ci] || 0) + 1);
    CacheService.getScriptCache().remove('list');
    return json({ ok: true, msg: '신고했어요. 관리자가 확인할게요.' });
  }
  return json({ ok: false, msg: '찾을 수 없어요.' });
}

// 공공데이터 이름과 맞는지 (공백·괄호 무시)
function matchesPublic(kind, n) {
  const file = { market: 'markets.json', festival: 'festivals.json', walk: 'walks-public.json', camp: 'camps.json' }[kind];
  try {
    const j = JSON.parse(UrlFetchApp.fetch(SITE + 'data/' + file, { muteHttpExceptions: true }).getContentText());
    const list = j.markets || j.items || j.walks || j.camps || [];
    const norm = s => String(s).replace(/\(.*?\)|제?\s*\d+\s*회|20\d\d년?|\s/g, '');
    const key = norm(n);
    return list.some(x => { const k = norm(x.n); return k && (k === key || (key.length >= 3 && (k.includes(key) || key.includes(k)))); });
  } catch (err) { return false; }
}

function savePhotos(list) {
  const out = [];
  (list || []).slice(0, 3).forEach((d, i) => {
    const m = String(d).match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
    if (!m || m[2].length > 2.5e6) return;
    const folder = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER'));
    const f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], Date.now() + '-' + i + '.' + m[1]));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    out.push('https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w1200');
  });
  return out;
}

function cleanDetail(d) {
  const o = {};
  ['days', 'start', 'end', 'soil', 'info', 'tel', 'type', 'fee'].forEach(k => { if (d[k] != null) o[k] = clip(String(d[k]), k === 'info' ? 400 : 40); });
  if (d.wash != null) o.wash = !!d.wash;
  const lat = +d.lat, lng = +d.lng; // 대한민국 범위 안의 좌표만
  if (lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132) { o.lat = Math.round(lat * 1e5) / 1e5; o.lng = Math.round(lng * 1e5) / 1e5; }
  return o;
}
// ── 구글 로그인 (고유번호를 바꾼 값만 저장) ──
function sha(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join(''); }
function googleClientId() {
  const c = CacheService.getScriptCache(), hit = c.get('gcid'); if (hit) return hit;
  try { const id = JSON.parse(UrlFetchApp.fetch(SITE + 'data/config.json', { muteHttpExceptions: true }).getContentText()).googleClientId || ''; if (id) c.put('gcid', id, 21600); return id; } catch (e) { return ''; }
}
function verifyGoogle(idToken) {
  const cid = googleClientId(); if (!cid || !idToken) return null;
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  const t = JSON.parse(r.getContentText());
  if (t.aud !== cid || !/^(https:\/\/)?accounts\.google\.com$/.test(t.iss) || +t.exp * 1000 < Date.now() || !t.sub) return null;
  return t.sub; // 이메일·이름·사진은 여기서 버린다
}
function member(b) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('회원'); if (!sh) return { ok: false, msg: '서버 준비가 필요해요 (setup 실행).' };
  const data = sh.getDataRange().getValues(), head = data[0], col = c => head.indexOf(c);
  const salt = PropertiesService.getScriptProperties().getProperty('SALT') || '';
  const findBy = (c, test) => { for (let i = 1; i < data.length; i++) if (test(String(data[i][col(c)]))) return i; return -1; };
  const cleanSaved = list => [...new Set((Array.isArray(list) ? list : []).map(x => clip(x, 40)).filter(Boolean))].slice(0, 500);
  const now = new Date().toISOString();
  if (b.action === 'login') {
    const sub = verifyGoogle(b.idToken); if (!sub) return { ok: false, msg: '구글 로그인을 확인하지 못했어요.' };
    const uid = sha(salt + ':' + sub), token = Utilities.getUuid() + Utilities.getUuid(), th = sha(token);
    let i = findBy('uid', v => v === uid);
    const nicks = linkNicks('u:' + uid.slice(0, 24), b.client);
    if (i < 0) { sh.appendRow(MEMBER_COLS.map(c => ({ uid, ts: now, saved: '[]', sessions: th, last: now })[c])); return { ok: true, session: token, saved: [], isNew: true, nicks }; }
    const sess = [th, ...String(data[i][col('sessions')] || '').split(',').filter(Boolean)].slice(0, 5);
    sh.getRange(i + 1, col('sessions') + 1).setValue(sess.join(','));
    sh.getRange(i + 1, col('last') + 1).setValue(now);
    return { ok: true, session: token, saved: cleanSaved(safeJson(data[i][col('saved')])), nicks };
  }
  const th = b.session ? sha(String(b.session)) : '';
  const i = th ? findBy('sessions', v => v.split(',').includes(th)) : -1;
  if (i < 0) return { ok: false, msg: '다시 로그인해 주세요.', relogin: true };
  if (b.action === 'me') return { ok: true, saved: cleanSaved(safeJson(data[i][col('saved')])), nicks: linkNicks('u:' + String(data[i][col('uid')]).slice(0, 24), b.client) };
  if (b.action === 'saveFav') { const s = cleanSaved(b.saved); sh.getRange(i + 1, col('saved') + 1).setValue(JSON.stringify(s)); sh.getRange(i + 1, col('last') + 1).setValue(now); return { ok: true, saved: s }; }
  if (b.action === 'logout') { sh.getRange(i + 1, col('sessions') + 1).setValue(String(data[i][col('sessions')]).split(',').filter(v => v && v !== th).join(',')); return { ok: true }; }
  if (b.action === 'leave') { sh.deleteRow(i + 1); return { ok: true, msg: '탈퇴했어요. 저장된 정보를 모두 지웠어요.' }; }
  return { ok: false, msg: '알 수 없는 요청' };
}

// VPN·우회 접속 의심: 접속 나라와 기기 설정(시간대·언어)이 어긋나면 표시. IP 는 받지 않는다.
function net(b) {
  const c = clip(b.country, 2).toUpperCase(), tz = clip(b.tz, 40);
  // 한국 접속인데 기기 시간대가 외국 → 외국 기기가 한국 우회 / 외국 접속인데 기기 시간대가 서울 → 한국 기기가 해외 우회
  const vpn = !!c && !!tz && (c === 'KR' ? tz !== 'Asia/Seoul' : tz === 'Asia/Seoul');
  return { tz, vpn };
}
function extraWords() { return String(PropertiesService.getScriptProperties().getProperty('BAD_EXTRA') || '').split(',').map(w => w.trim()).filter(Boolean); }
function check(t) {
  const s = String(t).toLowerCase().replace(/[\s.\-_*~!@#$%^&()0-9]/g, '');
  return [...BAD, ...extraWords().map(w => w.toLowerCase().replace(/\s/g, ''))].some(w => w && s.includes(w)) ? '욕설이나 비방 표현은 올릴 수 없어요.' : '';
}
function rows(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name); if (!sh) return [];
  const [head, ...data] = sh.getDataRange().getValues();
  return data.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
function append(name, cols, o) { SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name).appendRow(cols.map(c => o[c] ?? '')); }
function clip(s, n) { return String(s || '').trim().slice(0, n); }
function isTrue(v) { return v === true || String(v).toUpperCase() === 'TRUE'; }
function safeJson(s) { try { return JSON.parse(s); } catch (e) { return {}; } }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
