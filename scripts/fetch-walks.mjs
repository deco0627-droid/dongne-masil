// 지자체 맨발길 공공데이터(오픈API) → data/walks-public.json
// 데이터마다 최신 버전 주소를 명세(swagger)에서 찾아 가져옵니다.
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const num = v => parseFloat(String(v ?? '').replace(/[^0-9.]/g, '')) || 0;
const toKm = (v, unit = '') => { const n = num(v); if (!n) return 0; return /km|킬로/i.test(unit + v) ? n : n > 30 ? +(n / 1000).toFixed(2) : n; };
const coord = (o, lat, lng) => { lat = parseFloat(lat); lng = parseFloat(lng); if (lat && lng) { o.lat = +lat.toFixed(5); o.lng = +lng.toFixed(5); } return o; };
const soil = t => /황토/.test(t) ? '황토' : /마사/.test(t) ? '마사토' : /숲|산/.test(t) ? '숲길' : '흙길';
const v = (r, ...ks) => { for (const k of ks) if (r[k] != null && String(r[k]).trim()) return String(r[k]).trim(); return ''; };

const SOURCES = [
  { id: '15159180', name: '서울특별시 서초구_맨발길 현황', map: r => coord({
      n: v(r, '맨발길 명'), a: v(r, '도로명 주소', '지번주소') || '서울 서초구 ' + v(r, '상세주소'), km: toKm(v(r, '길이')),
      info: [v(r, '상세주소'), '서초구가 관리하는 맨발길'].filter(Boolean).join(' · ') }, v(r, '위도'), v(r, '경도')) },
  { id: '15156170', name: '경기도 양평군_맨발걷기 길 현황', map: r => ({
      n: v(r, '길명칭'), a: (/^경기/.test(v(r, '주소')) ? '' : '경기 양평군 ') + v(r, '주소'), km: toKm(v(r, '거리(미터)', '길이')),
      s: soil(v(r, '유형')), info: [v(r, '유형'), v(r, '개통년월') && v(r, '개통년월') + ' 개통'].filter(Boolean).join(' · ') }) },
  { id: '15157528', name: '경기도 파주시_맨발산책로현황', map: r => coord({
      n: v(r, '산책로명'), a: v(r, '소재지도로명주소', '소재지지번주소') || '경기 파주시 ' + v(r, '읍면동명'), km: toKm(v(r, '길이')),
      wash: /세족|세척|발씻/.test(v(r, '편의시설종류')), tel: v(r, '관리부서전화번호'),
      info: [v(r, '편의시설종류') && '편의시설: ' + v(r, '편의시설종류'), v(r, '관리기관명')].filter(Boolean).join(' · ') }, v(r, '위도'), v(r, '경도')) },
  { id: '15113174', name: '대전광역시 서구_황톳길 조성현황', map: r => ({
      n: v(r, '위치') + ' 황톳길', a: '대전 서구 ' + v(r, '위치'), km: toKm(v(r, '황톳길길이'), v(r, '황톳길길이단위')), s: '황토',
      info: [v(r, '조성시기') && v(r, '조성시기') + ' 조성', v(r, '비고')].filter(Boolean).join(' · ') }) }
];

async function latestPath(id) {
  const j = await (await fetch(`https://infuser.odcloud.kr/oas/docs?namespace=${id}/v1`)).json();
  const paths = Object.entries(j.paths || {}).map(([p, o]) => ({ p, date: (o.get?.summary || '').match(/(\d{8})\s*$/)?.[1] || '' }));
  paths.sort((a, b) => b.date.localeCompare(a.date));
  if (!paths.length) throw new Error('API 명세에 경로가 없습니다');
  return paths[0];
}

const hash = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
const out = { source: '공공데이터포털 지자체 맨발길 데이터', updated: new Date().toISOString(), walks: [] };
let ok = 0;
for (const S of SOURCES) {
  try {
    const { p, date } = await latestPath(S.id);
    const u = new URL('https://api.odcloud.kr/api' + p);
    u.search = new URLSearchParams({ page: 1, perPage: 1000, serviceKey: KEY });
    const res = await fetch(u), txt = await res.text();
    let j; try { j = JSON.parse(txt); } catch { throw new Error(`${res.status} ${txt.slice(0, 160)}`); }
    if (!Array.isArray(j.data)) throw new Error(JSON.stringify(j).slice(0, 160));
    const url = `https://www.data.go.kr/data/${S.id}/fileData.do`;
    const rows = j.data.map(S.map).filter(w => w.n && w.n.trim() !== '황톳길');
    for (const w of rows) out.walks.push({ id: 'wp' + hash(w.n + w.a), s: '흙길', wash: false, ...w,
      info: w.info || '', src: [{ t: S.name.split('_')[0].replace(/특별시|광역시|도 /g, m => m === '도 ' ? ' ' : ''), u: url }], gov: true });
    console.log(`${S.name}: ${rows.length}곳 (기준 ${date || '-'})`);
    ok++;
  } catch (e) { console.error(`${S.name} 실패:`, e.message); }
}
// 관광공사 관광지 중 맨발·황톳길 (국문 관광정보 서비스 KorService2 활용신청 필요, 실패하면 건너뜀)
try {
  const seen = new Set(out.walks.map(w => w.n.replace(/\s/g, '')));
  let added = 0;
  for (const keyword of ['맨발', '황톳길', '황토길', '맨발길']) {
    const u = new URL('https://apis.data.go.kr/B551011/KorService2/searchKeyword2');
    u.search = new URLSearchParams({ serviceKey: KEY, MobileOS: 'ETC', MobileApp: 'DongneMasil', _type: 'json', numOfRows: 100, pageNo: 1, arrange: 'A', keyword });
    const txt = await (await fetch(u)).text();
    let j; try { j = JSON.parse(txt); } catch { throw new Error('JSON 아님: ' + txt.slice(0, 160)); }
    const body = (j.response || j).body; if (!body) throw new Error((j.response || j).header?.resultMsg || txt.slice(0, 160));
    const raw = body.items?.item ?? body.items ?? []; const items = Array.isArray(raw) ? raw : raw ? [raw] : [];
    for (const it of items) {
      const n = String(it.title || '').trim(), a = [it.addr1, it.addr2].filter(Boolean).join(' ').trim();
      if (!n || !a || !/맨발|황톳|황토/.test(n) || !['12', '28'].includes(String(it.contenttypeid))) continue;
      const k = n.replace(/\s/g, ''); if (seen.has(k)) continue; seen.add(k);
      const w = coord({ id: 'wt' + hash(n + a), n, a, km: 0, s: soil(n), wash: false, info: '한국관광공사 관광정보에 등록된 맨발 명소예요.',
        src: [{ t: '한국관광공사', u: 'https://korean.visitkorea.or.kr/search/search_list.do?keyword=' + encodeURIComponent(n) }] }, it.mapy, it.mapx);
      const img = String(it.firstimage || '');
      if (/^https?:\/\//.test(img) && it.cpyrhtDivCd === 'Type1') w.photo = img.replace(/^http:/, 'https:');
      out.walks.push(w); added++;
    }
  }
  console.log('한국관광공사 맨발 명소: ' + added + '곳');
  if (added) ok++;
} catch (e) { console.error('한국관광공사 검색 건너뜀:', e.message.slice(0, 160)); }
if (!ok) process.exit(1);
fs.writeFileSync(new URL('../data/walks-public.json', import.meta.url), JSON.stringify(out));
