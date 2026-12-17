// 고캠핑(GoCamping) API(한국관광공사) → data/camps.json (하루 한 번)
// 필요: 환경변수 DATA_GO_KR_KEY. data.go.kr 에서 "한국관광공사_고캠핑 정보 조회서비스_GW"(15101933)를
// 별도로 활용신청해야 이 키로 호출이 됩니다. 활용신청 전까지는 실패하는 게 정상이며, 기존 파일을 그대로 둡니다.
// 필드 이름은 공식 명세에 전체가 나와 있지 않아 여러 후보로 추정했습니다. 처음 실행한 로그의
// "필드:" 줄을 보고 실제 이름과 다르면 FIELDS/v() 후보를 맞춰 고치세요. 이용요금 필드는 공개 명세에서
// 확인되지 않아 매핑하지 않았습니다 (존재가 확인되면 추가).
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const v = (r, ...ks) => { for (const k of ks) if (r[k] != null && String(r[k]).trim()) return String(r[k]).trim(); return ''; };
const coord = (o, lat, lng) => { lat = parseFloat(lat); lng = parseFloat(lng); if (lat && lng) { o.lat = +lat.toFixed(5); o.lng = +lng.toFixed(5); } return o; };
const hash = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };

const getText = async u => { for (let t = 1; ; t++) { try { const r = await fetch(u); return await r.text(); } catch (e) { if (t >= 4) throw e; await new Promise(z => setTimeout(z, 3000 * t)); } } };
const all = [];
for (let page = 1; page < 200; page++) {
  const u = new URL('https://apis.data.go.kr/B551011/GoCamping/basedList');
  u.search = new URLSearchParams({ serviceKey: KEY, MobileOS: 'ETC', MobileApp: '동네마실', _type: 'json', type: 'json', numOfRows: 100, pageNo: page });
  const txt = await getText(u);
  let j; try { j = JSON.parse(txt); } catch { throw new Error('JSON 아님: ' + txt.slice(0, 200)); }
  const root = j.response || j, body = root.body;
  if (!body) throw new Error(root.header?.resultMsg || txt.slice(0, 200));
  const raw = body.items?.item ?? body.items ?? [];
  const items = Array.isArray(raw) ? raw : [raw];
  if (page === 1) console.log('필드:', Object.keys(items[0] || {}).join(','));
  all.push(...items);
  if (!items.length || all.length >= +body.totalCount) break;
}
if (!all.length) throw new Error('받은 캠핑장이 없습니다');

const rows = all.map(r => coord({
  n: v(r, 'facltNm', 'facltnm', 'name'),
  a: [v(r, 'addr1', 'addr'), v(r, 'addr2')].filter(Boolean).join(' '),
  type: v(r, 'induty', 'lctCl'),
  info: v(r, 'lineIntro', 'intro'),
  tel: v(r, 'tel'),
  homepage: /^https?:\/\//.test(v(r, 'homepage')) ? v(r, 'homepage') : '',
  resveUrl: /^https?:\/\//.test(v(r, 'resveUrl')) ? v(r, 'resveUrl') : '',
  photo: /^https?:\/\//.test(v(r, 'firstImageUrl', 'firstImageUrl2')) ? v(r, 'firstImageUrl', 'firstImageUrl2') : '',
  animal: v(r, 'animalCmgCl'),
}, v(r, 'mapY'), v(r, 'mapX'))) // GoCamping: mapX=경도, mapY=위도
  .filter(c => c.n && c.a);

const out = {
  source: '한국관광공사 고캠핑',
  updated: new Date().toISOString(),
  camps: rows.map(c => ({
    id: 'cp' + hash(c.n + c.a),
    n: c.n, a: c.a,
    ...(c.type ? { type: c.type } : {}),
    ...(c.info ? { info: c.info } : {}),
    ...(c.tel ? { tel: c.tel } : {}),
    ...(c.homepage || c.resveUrl ? { homepage: c.resveUrl || c.homepage } : {}),
    ...(c.photo ? { photo: c.photo } : {}),
    ...(c.animal ? { animal: c.animal } : {}),
    ...(c.lat ? { lat: c.lat, lng: c.lng } : {}),
    gov: true,
    src: [{ t: '한국관광공사 고캠핑', u: 'https://www.gocamping.or.kr/' }],
  })),
};
console.log(`캠핑장 ${out.camps.length}곳`);
fs.writeFileSync(new URL('../data/camps.json', import.meta.url), JSON.stringify(out));
