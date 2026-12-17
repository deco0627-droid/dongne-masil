// 전국주차장정보표준데이터(공공데이터포털, 무료) → data/parking.json
// 필요: 환경변수 DATA_GO_KR_KEY (기존 키 그대로 사용, 별도 비용 없음)
// 필드 이름이 공식 명세에 전체가 나와 있지 않아 여러 후보로 추정했습니다. 처음 실행한 로그의
// "필드:" 줄을 보고 실제 이름과 다르면 FIELDS/pick() 후보를 맞춰 고치세요.
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const pick = (it, names) => { for (const n of names) if (it[n] != null && String(it[n]).trim()) return String(it[n]).trim(); return ''; };
const num = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.-]/g, '')); return Number.isFinite(n) ? n : 0; };
const hash = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };

const getText = async u => { for (let t = 1; ; t++) { try { const r = await fetch(u); return await r.text(); } catch (e) { if (t >= 4) throw e; await new Promise(z => setTimeout(z, 3000 * t)); } } };

const all = [];
for (let page = 1; page < 500; page++) {
  const u = new URL('https://api.data.go.kr/openapi/tn_pubr_prkplce_info_api');
  u.search = new URLSearchParams({ serviceKey: KEY, type: 'json', pageNo: page, numOfRows: 1000 });
  const txt = await getText(u);
  let j; try { j = JSON.parse(txt); } catch { throw new Error('JSON 아님: ' + txt.slice(0, 200)); }
  const root = j.response || j, body = root.body;
  if (!body) throw new Error(root.header?.resultMsg || txt.slice(0, 200));
  const raw = body.items?.item ?? body.items ?? [];
  const items = Array.isArray(raw) ? raw : [raw];
  if (page === 1) { console.log('필드:', Object.keys(items[0] || {}).join(',')); console.log('샘플:', JSON.stringify(items.slice(0, 3))); }
  all.push(...items);
  if (!items.length || all.length >= +body.totalCount) break;
}
if (!all.length) throw new Error('받은 주차장이 없습니다');

const FEE_FREE = /무료/;
const rows = all.map(r => {
  const n = pick(r, ['prkplceNm', 'PKLT_NM', 'pklt_nm', 'parkingName']);
  const a = pick(r, ['rdnmadr', 'RDNMADR', 'lnmadr', 'LNMADR', 'addr']);
  const lat = num(pick(r, ['latitude', 'LAT', 'la', 'lat']));
  const lng = num(pick(r, ['longitude', 'LOT', 'lo', 'lng', 'lon']));
  const feeDiv = pick(r, ['chgInfo', 'prkCmprtFeeSe', 'parkingChargeInfo', 'feeInfo', 'payYn']);
  const free = FEE_FREE.test(feeDiv) || feeDiv === 'N';
  const baseTime = pick(r, ['prkCmprtBassTime', 'baseTime', 'bassTime']);
  const baseFee = pick(r, ['prkCmprtBassChrg', 'baseFee', 'bassChrg']);
  const addTime = pick(r, ['prkCmprtAddUnitTime', 'addUnitTime']);
  const addFee = pick(r, ['prkCmprtAddUnitChrg', 'addUnitChrg']);
  const dayFee = pick(r, ['prkCmprtDayChrg', 'oneDayChrg', 'dayMaxChrg']);
  const monthFee = pick(r, ['prkCmprtMtChrg', 'monthChrg']);
  const cap = num(pick(r, ['prkcmprtCo', 'prkCmprtCnt', 'prkcmprtcnt', 'capacity']));
  const tel = pick(r, ['phoneNumber', 'telNo', 'tel']);
  let fee = '';
  if (free) fee = '무료';
  else if (baseFee) fee = `${baseTime || '30'}분 ${baseFee}원${addFee ? ` (이후 ${addTime || '10'}분당 ${addFee}원)` : ''}`;
  else if (dayFee) fee = `1일 ${dayFee}원`;
  return { n, a, lat, lng, fee, free, dayFee: num(dayFee) || null, monthFee: monthFee || '', cap: cap || null, tel };
}).filter(p => p.n && p.a && p.lat && p.lng);

const out = {
  source: '공공데이터포털 전국주차장정보표준데이터',
  updated: new Date().toISOString(),
  parking: rows.map(p => ({
    id: 'pk' + hash(p.n + p.a), n: p.n, a: p.a, lat: p.lat, lng: p.lng,
    ...(p.fee ? { fee: p.fee } : {}), free: p.free,
    ...(p.monthFee ? { monthFee: p.monthFee } : {}),
    ...(p.cap ? { cap: p.cap } : {}),
    ...(p.tel ? { tel: p.tel } : {}),
  })),
};
console.log(`주차장 ${out.parking.length}곳`);
fs.writeFileSync(new URL('../data/parking.json', import.meta.url), JSON.stringify(out));
