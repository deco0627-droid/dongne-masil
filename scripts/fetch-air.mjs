// 미세먼지 예보(에어코리아) + 자외선지수(기상청 생활기상지수) → data/air.json
// 활용신청: 한국환경공단_에어코리아_대기오염정보, 기상청_생활기상지수 조회서비스(3.0)
// 둘 중 하나만 되어도 되는 쪽은 저장합니다.
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const kst = new Date(Date.now() + 9 * 3600e3);
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);

async function getJSON(u) {
  for (let t = 1; ; t++) {
    try { const txt = await (await fetch(u)).text(); return JSON.parse(txt); }
    catch (e) { if (t >= 3) throw e; await new Promise(z => setTimeout(z, 2000 * t)); }
  }
}
const itemsOf = j => { const root = j.response || j, body = root.body; if (!body) throw new Error(root.header?.resultMsg || JSON.stringify(j).slice(0, 160)); const raw = body.items?.item ?? body.items ?? []; return Array.isArray(raw) ? raw : [raw]; };

const SIDO = ['서울', '인천', '경기', '강원', '충북', '충남', '대전', '세종', '전북', '전남·광주', '대구', '경북', '부산', '울산', '경남', '제주'];
const out = { source: '에어코리아 미세먼지 예보 · 기상청 자외선지수', updated: new Date().toISOString(), regions: Object.fromEntries(SIDO.map(s => [s, {}])) };
const put = (sido, day, k, v) => { (out.regions[sido][day] ??= {})[k] = v; };
let got = 0;

// 1) 미세먼지·초미세먼지 예보 등급 (오늘·내일·모레)
// informGrade 예: "서울 : 보통,제주 : 좋음,경기북부 : 나쁨,영서 : 보통,..."
const AREA = { 서울: '서울', 인천: '인천', 경기남부: '경기', 경기북부: '경기', 영서: '강원', 영동: '강원', 충북: '충북', 충남: '충남', 대전: '대전', 세종: '세종',
  전북: '전북', 전남: '전남·광주', 광주: '전남·광주', 대구: '대구', 경북: '경북', 부산: '부산', 울산: '울산', 경남: '경남', 제주: '제주' };
const RANK = { 좋음: 1, 보통: 2, 나쁨: 3, 매우나쁨: 4 };
try {
  for (const [code, k] of [['PM10', 'pm10'], ['PM25', 'pm25']]) {
    const u = new URL('https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getMinuDustFrcstDspth');
    u.search = new URLSearchParams({ serviceKey: KEY, returnType: 'json', numOfRows: 100, pageNo: 1, searchDate: isoDay(kst), InformCode: code });
    const items = itemsOf(await getJSON(u)).filter(it => it.informCode === code && it.informGrade);
    // 같은 날짜 예보가 여러 번 발표되면 가장 최근 것
    const latest = {};
    for (const it of items) if (!latest[it.informData] || it.dataTime > latest[it.informData].dataTime) latest[it.informData] = it;
    for (const [day, it] of Object.entries(latest)) {
      const worst = {};
      for (const part of String(it.informGrade).split(',')) {
        const [area, grade] = part.split(':').map(x => x.trim()); const sido = AREA[area];
        if (sido && RANK[grade] && (!worst[sido] || RANK[grade] > RANK[worst[sido]])) worst[sido] = grade;
      }
      for (const [sido, g] of Object.entries(worst)) put(sido, day, k, g);
    }
    console.log(code, Object.keys(latest).join(', '));
  }
  got++;
} catch (e) { console.error('미세먼지 실패:', e.message); }

// 2) 자외선지수 (오늘·내일·모레의 하루 최고값)
const AREA_NO = { 서울: '1100000000', 인천: '2800000000', 경기: '4100000000', 강원: '5100000000', 충북: '4300000000', 충남: '4400000000', 대전: '3000000000',
  세종: '3611000000', 전북: '5200000000', '전남·광주': '2900000000', 대구: '2700000000', 경북: '4700000000', 부산: '2600000000', 울산: '3100000000', 경남: '4800000000', 제주: '5000000000' };
try {
  // 발표: 06시, 18시
  const h = kst.getUTCHours(), base = h >= 18 ? `${isoDay(kst).replace(/-/g, '')}18` : h >= 6 ? `${isoDay(kst).replace(/-/g, '')}06` : `${isoDay(addDays(kst, -1)).replace(/-/g, '')}18`;
  const baseDate = new Date(Date.UTC(+base.slice(0, 4), +base.slice(4, 6) - 1, +base.slice(6, 8), +base.slice(8, 10)));
  let ok = 0;
  for (const [sido, areaNo] of Object.entries(AREA_NO)) {
    try {
      const u = new URL('https://apis.data.go.kr/1360000/LivingWthrIdxServiceV4/getUVIdxV4');
      u.search = new URLSearchParams({ serviceKey: KEY, dataType: 'JSON', numOfRows: 10, pageNo: 1, areaNo, time: base });
      const [it] = itemsOf(await getJSON(u));
      if (!it) continue;
      for (const [k, v] of Object.entries(it)) {
        const m = k.match(/^h(\d+)$/); if (!m || v === '' || v == null) continue;
        const t = new Date(baseDate.getTime() + +m[1] * 3600e3), day = isoDay(t);
        const cur = out.regions[sido][day]?.uv ?? -1;
        if (+v > cur) put(sido, day, 'uv', +v);
      }
      ok++;
    } catch (e) { console.warn(sido, '자외선 실패:', e.message); }
  }
  if (ok) { got++; console.log('자외선', ok + '개 시도'); }
} catch (e) { console.error('자외선 실패:', e.message); }

// 3) 시도별 실시간 평균 미세먼지 수치(㎍/㎥) — 오늘 기준. 1)과 같은 서비스(B552584)라 별도 활용신청 불필요
const RT_SIDO = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주', '세종'];
const avg = arr => { const n = arr.filter(Number.isFinite); return n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : null; };
try {
  const today = isoDay(kst);
  const bucket = {};
  for (const sido of RT_SIDO) bucket[(sido === '전남' || sido === '광주') ? '전남·광주' : sido] ??= { pm10: [], pm25: [] };
  await Promise.allSettled(RT_SIDO.map(async sido => {
    const appSido = (sido === '전남' || sido === '광주') ? '전남·광주' : sido;
    try {
      const u = new URL('https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty');
      u.search = new URLSearchParams({ serviceKey: KEY, returnType: 'json', numOfRows: 100, pageNo: 1, sidoName: sido, ver: '1.3' });
      const items = itemsOf(await getJSON(u));
      for (const it of items) {
        const v10 = parseFloat(it.pm10Value), v25 = parseFloat(it.pm25Value);
        if (Number.isFinite(v10)) bucket[appSido].pm10.push(v10);
        if (Number.isFinite(v25)) bucket[appSido].pm25.push(v25);
      }
    } catch (e) { console.warn(sido, '실시간 수치 실패:', e.message); }
  }));
  let okv = 0;
  for (const [appSido, b] of Object.entries(bucket)) {
    const p10 = avg(b.pm10), p25 = avg(b.pm25);
    if (p10 != null) { put(appSido, today, 'pm10v', p10); okv++; }
    if (p25 != null) put(appSido, today, 'pm25v', p25);
  }
  if (okv) { got++; console.log('실시간 수치', okv + '개 지역'); }
} catch (e) { console.error('실시간 수치 실패:', e.message); }

if (!got) process.exit(1);
fs.writeFileSync(new URL('../data/air.json', import.meta.url), JSON.stringify(out));
