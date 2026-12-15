// 전국전통시장표준데이터 API → data/markets.json (매달)
// 필요: 환경변수 DATA_GO_KR_KEY. 실패하거나 결과가 너무 적으면 기존 파일을 그대로 둡니다.
import fs from 'node:fs';
import { buildMarkets } from '../lib/core.js';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

// API 영문 필드 후보 → 표준데이터 열이름
const FIELDS = {
  '시장명': ['mrktNm', 'marketNm'], '소재지도로명주소': ['rdnmadr'], '소재지지번주소': ['lnmadr'],
  '시장개설주기': ['mrktEstblCycle', 'mrktOpenCycle', 'estblCycle'], '위도': ['latitude'], '경도': ['longitude'],
  '점포수': ['storNumber', 'storeNumber', 'strNumber'], '취급품목': ['trtmntPrdlst', 'trtmntGoods'],
  '공중화장실보유여부': ['pblcToiletYn', 'toiletYn'], '주차장보유여부': ['prkplceYn', 'parkingYn'],
  '전화번호': ['phoneNumber'], '데이터기준일자': ['referenceDate']
};
const pick = (it, names) => { for (const n of names) if (it[n] != null) return String(it[n]).trim(); return ''; };

const getText = async u => { for (let t = 1; ; t++) { try { const r = await fetch(u); return await r.text(); } catch (e) { if (t >= 4) throw e; await new Promise(z => setTimeout(z, 3000 * t)); } } };
const all = [];
for (let page = 1; page < 100; page++) {
  const u = new URL('https://api.data.go.kr/openapi/tn_pubr_public_trdit_mrkt_api');
  u.search = new URLSearchParams({ serviceKey: KEY, type: 'json', pageNo: page, numOfRows: 100 });
  const txt = await getText(u);
  let j; try { j = JSON.parse(txt); } catch { throw new Error('JSON 아님: ' + txt.slice(0, 200)); }
  const root = j.response || j, body = root.body;
  if (!body) throw new Error(root.header?.resultMsg || txt.slice(0, 200));
  const raw = body.items?.item ?? body.items ?? [];
  const items = Array.isArray(raw) ? raw : [raw];
  if (page === 1) console.log('필드:', Object.keys(items[0] || {}).join(','));
  all.push(...items);
  if (all.length >= +body.totalCount || !items.length) break;
}

const recs = all.map(it => Object.fromEntries(Object.entries(FIELDS).map(([k, v]) => [k, pick(it, v)])));
const r = buildMarkets(recs);
const path = new URL('../data/markets.json', import.meta.url);
const prev = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, 'utf8')).markets.length : 0;
if (r.kept < Math.max(100, prev * 0.7)) {
  console.error(`5일장이 ${r.kept}곳뿐이라 기존 데이터(${prev}곳)를 유지합니다. 필드 이름을 확인하세요.`);
  process.exit(0);
}
fs.writeFileSync(path, JSON.stringify(r.data));
console.log(`5일장 ${r.kept}곳 (전체 ${r.total}건)`);
