// 동네마실 공용 데이터 모듈: 브라우저(admin.html)와 Node(tools, scripts)에서 함께 씁니다.

export function decode(buf) {
  let t = new TextDecoder('utf-8').decode(buf);
  if (t.includes('�')) t = new TextDecoder('euc-kr').decode(buf);
  return t.replace(/^﻿/, '');
}

export function parseCSV(s) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

// CSV 행 → {열이름: 값} 객체 목록
export function toRecords(text) {
  const [head, ...rows] = parseCSV(text);
  const h = head.map(x => x.trim().replace(/\s/g, ''));
  return rows.map(r => Object.fromEntries(h.map((k, i) => [k, (r[i] || '').trim()])));
}

const REGION = { 서울: '수도권', 경기: '수도권', 인천: '수도권', 강원: '강원', 충북: '충청', 충청북: '충청', 충남: '충청', 충청남: '충청', 대전: '충청', 세종: '충청',
  전북: '전라', 전라북: '전라', 전남: '전라', 전라남: '전라', 광주: '전라', 경북: '경상', 경상북: '경상', 경남: '경상', 경상남: '경상', 대구: '경상', 부산: '경상', 울산: '경상', 제주: '제주' };
export const regionOf = a => { for (const [k, v] of Object.entries(REGION)) if (String(a).startsWith(k)) return v; return '기타'; };

const yes = v => /^y|있|보유/i.test(v || '');
const coords = (o, lat, lng) => { lat = parseFloat(lat); lng = parseFloat(lng); if (lat && lng) { o.lat = +lat.toFixed(5); o.lng = +lng.toFixed(5); } };

// "5일장(1,6일)", "4일+9일", "매월 끝자리 3·8일" → [3,8]; 장날이 아니면 null
export function parseDays(s) {
  const t = String(s).replace(/5\s*일\s*장|오일장|5일마다/g, ' ');
  const nums = (t.match(/\d+/g) || []).map(Number).filter(n => n >= 1 && n <= 31).map(n => n % 10 === 0 ? 10 : n % 10);
  const set = [...new Set(nums)].sort((a, b) => a - b), d = [];
  for (const a of set) if (a <= 5 && set.includes(a + 5)) d.push(a, a + 5);
  return d.length ? d.sort((a, b) => a - b) : null;
}

// 전국전통시장표준데이터 → markets.json
export function buildMarkets(recs) {
  const seen = new Set(), markets = []; let skipped = 0;
  for (const r of recs) {
    const d = parseDays(r['시장개설주기']);
    if (!d || !r['시장명']) { skipped++; continue; }
    const a = r['소재지도로명주소'] || r['소재지지번주소'] || '';
    const key = r['시장명'] + '|' + a; if (seen.has(key)) continue; seen.add(key);
    const o = { n: r['시장명'], r: regionOf(a), d, a: a.split(' ').slice(0, 3).join(' '),
      t: (r['취급품목'] || '').split(/[,·/、+]+/).map(x => x.trim()).filter(Boolean).slice(0, 3) };
    coords(o, r['위도'], r['경도']);
    if (r['주차장보유여부']) o.park = yes(r['주차장보유여부']);
    if (r['공중화장실보유여부']) o.wc = yes(r['공중화장실보유여부']);
    if (parseInt(r['점포수'])) o.shops = parseInt(r['점포수']);
    if (r['전화번호']) o.tel = r['전화번호'];
    markets.push(o);
  }
  markets.sort((x, y) => x.r.localeCompare(y.r) || x.n.localeCompare(y.n));
  const updated = recs.map(r => r['데이터기준일자']).filter(Boolean).sort().at(-1) || '';
  return { data: { source: '공공데이터포털 전국전통시장표준데이터', updated, markets }, kept: markets.length, skipped, total: recs.length };
}

// 축제 이름을 해마다 같은 이름으로 맞춘다: "제12회 OO축제 2026" → "OO축제"
export const normName = n => String(n).replace(/\(.*?\)|\[.*?\]/g, '').replace(/제?\s*\d+\s*회|20\d\d년?|\s/g, '');
const ymd = s => { const m = String(s).match(/(20\d\d)[-./]?(\d{1,2})[-./]?(\d{1,2})/); return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : ''; };

// API(JSON) 필드명 → 표준데이터 CSV 열이름
export const FESTIVAL_API_FIELDS = { fstvlNm: '축제명', opar: '개최장소', fstvlStartDate: '축제시작일자', fstvlEndDate: '축제종료일자', fstvlCo: '축제내용',
  mnnstNm: '주관기관명', auspcInsttNm: '주최기관명', phoneNumber: '전화번호', homepageUrl: '홈페이지주소', rdnmadr: '소재지도로명주소', lnmadr: '소재지지번주소',
  latitude: '위도', longitude: '경도', referenceDate: '데이터기준일자' };
export const fromApi = items => items.map(it => Object.fromEntries(Object.entries(FESTIVAL_API_FIELDS).map(([k, v]) => [v, String(it[k] ?? '').trim()])));

// 전국문화축제표준데이터 → festivals.json, 그리고 해마다 쌓이는 archive
export function buildFestivals(recs, archive = {}) {
  const seen = new Set(), items = [];
  for (const r of recs) {
    const n = r['축제명'], start = ymd(r['축제시작일자']), end = ymd(r['축제종료일자']) || start;
    if (!n || !start) continue;
    const key = n + start; if (seen.has(key)) continue; seen.add(key);
    const a = r['소재지도로명주소'] || r['소재지지번주소'] || '';
    const o = { n, key: normName(n), start, end, place: r['개최장소'] || '', r: regionOf(a), a: a.split(' ').slice(0, 3).join(' '),
      desc: (r['축제내용'] || '').slice(0, 300), org: r['주관기관명'] || r['주최기관명'] || '' };
    if (r['전화번호']) o.tel = r['전화번호'];
    if (/^https?:\/\//.test(r['홈페이지주소'] || '')) o.url = r['홈페이지주소'];
    coords(o, r['위도'], r['경도']);
    items.push(o);
    const y = start.slice(0, 4);
    archive[o.key] ??= {};
    archive[o.key][y] = { n, start, end, place: o.place, desc: o.desc.slice(0, 160) };
  }
  items.sort((x, y) => x.start.localeCompare(y.start));
  const updated = recs.map(r => r['데이터기준일자']).filter(Boolean).sort().at(-1) || '';
  return { data: { source: '공공데이터포털 전국문화축제표준데이터', updated, items }, archive, kept: items.length, total: recs.length };
}

// 나들이·맨발·야외공연 날씨 점수 (0~100)와 이유
export function weatherScore(w, kind = 'out') {
  if (!w) return null;
  let s = 100; const why = [];
  const wet = /비|눈|소나기/.test(w.sky || '');
  if (kind === 'walk') {
    // 맨발걷기: 좋다/나쁘다 판단 없이 기온 느낌과 강수확률만
    const lo = w.tmin, hi = w.tmax;
    const feel = hi == null ? '' : hi < 3 ? '추워요' : (hi < 9 || (lo != null && lo < 0)) ? '쌀쌀해요' : hi >= 31 ? '더워요' : hi < 15 ? '선선해요' : '걷기 좋은 기온';
    const why = [wet && w.pop < 60 ? (w.sky.includes('눈') ? '눈 소식' : '비 소식') : `강수 ${w.pop ?? 0}%`];
    const s0 = (w.pop >= 60 || wet) ? 30 : /추워요|쌀쌀해요|더워요/.test(feel) ? 60 : 90;
    return { s: s0, label: feel || '날씨', why, walk: true };
  }
  if (w.pop >= 60 || wet) { s -= 55; why.push(w.sky?.includes('눈') ? '눈 소식' : '비 소식'); }
  else if (w.pop >= 30) { s -= 20; why.push(`강수확률 ${w.pop}%`); }
  if (w.tmax != null) {
    if (w.tmax < 3) { s -= 30; why.push('매우 추움'); } else if (w.tmax < 9) { s -= 15; why.push('쌀쌀함'); }
    if (w.tmax >= 33) { s -= 30; why.push('폭염'); } else if (w.tmax >= 30) { s -= 15; why.push('더움'); }
  }
  if (w.wind >= 9) { s -= 20; why.push('강풍'); } else if (w.wind >= 6) { s -= 8; why.push('바람 셈'); }
  if (kind === 'walk') {
    if (w.tmin != null && w.tmin < 3) { s -= 25; why.push('땅이 차가움'); }
    if (wet || w.pop >= 60) { s -= 10; why.push('흙길 질척'); }
    if (w.tmax >= 31) { s -= 10; why.push('흙이 뜨거움'); }
  }
  s = Math.max(0, Math.min(100, s));
  return { s, label: s >= 75 ? '좋음' : s >= 50 ? '보통' : '비추천', why: why.length ? why : ['다니기 좋아요'] };
}

// 시도(16) · 시군구: 주소 표기가 제각각이어도 같은 이름으로 맞춘다
export const SIDO = ['서울', '인천', '경기', '강원', '충북', '충남', '대전', '세종', '전북', '전남·광주', '대구', '경북', '부산', '울산', '경남', '제주'];
const SIDO_RULES = [[/^서울/, '서울'], [/^인천/, '인천'], [/^경기/, '경기'], [/^강원/, '강원'], [/^(충청북|충북)/, '충북'], [/^(충청남|충남)/, '충남'],
  [/^대전/, '대전'], [/^세종/, '세종'], [/^(전라북|전북)/, '전북'], [/^(전남|전라남|광주)/, '전남·광주'], [/^대구/, '대구'], [/^(경상북|경북|울릉)/, '경북'],
  [/^부산/, '부산'], [/^울산/, '울산'], [/^(경상남|경남)/, '경남'], [/^제주/, '제주']];
export const sidoOf = a => { const s = String(a || '').trim(); for (const [re, n] of SIDO_RULES) if (re.test(s)) return n; return ''; };
export const sggOf = a => { const t = String(a || '').trim().split(/\s+/); return /^울릉/.test(t[0]) ? t[0] : (t[1] || ''); };

// 물때: 음력 날짜로 계산. 서해 7물때식, 남해·동해 8물때식 (조금 = 음력 8일, 23일)
export function lunarDay(d) {
  for (const ca of ['dangi', 'chinese']) {
    try {
      const p = new Intl.DateTimeFormat('ko-KR-u-ca-' + ca, { day: 'numeric', month: 'numeric' }).formatToParts(d);
      const day = parseInt(p.find(x => x.type === 'day')?.value), mon = p.find(x => x.type === 'month')?.value;
      if (day) return { day, month: mon };
    } catch {}
  }
  return null;
}
export function mulddae(d, coast = 'W') {
  const L = lunarDay(d); if (!L) return null;
  const ld = L.day, k = ((ld - 9) % 15 + 15) % 15;
  let name;
  if (ld === 8 || ld === 23) name = '조금';
  else if (coast === 'W') name = k === 0 ? '무시' : k + '물';
  else name = k + 1 === 14 ? '한조금' : (k + 1) + '물';
  // 물 높이 차이(사리일수록 큼), 음력 1·16일 무렵 최대, 8·23일 무렵 최소
  const ph = (((ld - 2) % 14.765) + 14.765) % 14.765, amp = Math.abs(Math.cos(Math.PI * ph / 14.765));
  return { name, lunar: L, amp, sari: amp > 0.8, jogeum: amp < 0.3 };
}
