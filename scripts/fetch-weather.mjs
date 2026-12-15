// 기상청 단기예보(0~3일) + 중기예보(4~10일) → data/weather.json
// 필요: 환경변수 DATA_GO_KR_KEY (공공데이터포털 일반 인증키, Decoding)
// 활용신청: 기상청_단기예보 조회서비스, 기상청_중기예보 조회서비스
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

// 지역 대표 지점: 단기예보 격자(nx,ny), 중기 육상예보 구역, 중기 기온 지점
const REGIONS = {
  수도권: { city: '서울', nx: 60, ny: 127, land: '11B00000', ta: '11B10101' },
  강원: { city: '춘천', nx: 73, ny: 134, land: '11D10000', ta: '11D10301' },
  충청: { city: '대전', nx: 67, ny: 100, land: '11C20000', ta: '11C20401' },
  전라: { city: '광주', nx: 58, ny: 74, land: '11F20000', ta: '11F20501' },
  경상: { city: '대구', nx: 89, ny: 90, land: '11H10000', ta: '11H10701' },
  제주: { city: '제주', nx: 52, ny: 38, land: '11G00000', ta: '11G00201' }
};

const kst = new Date(Date.now() + 9 * 3600e3);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
const iso = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);

// 단기예보 발표: 02,05,08,11,14,17,20,23시 (+10분 뒤 제공)
function vilageBase() {
  const h = kst.getUTCHours(), m = kst.getUTCMinutes(), cur = h * 60 + m - 15;
  const hs = [2, 5, 8, 11, 14, 17, 20, 23].filter(x => x * 60 <= cur);
  if (!hs.length) return { date: ymd(addDays(kst, -1)), time: '2300' };
  return { date: ymd(kst), time: pad(hs.at(-1)) + '00' };
}
// 중기예보 발표: 06시, 18시
function midBase() {
  const h = kst.getUTCHours();
  if (h >= 18) return ymd(kst) + '1800';
  if (h >= 6) return ymd(kst) + '0600';
  return ymd(addDays(kst, -1)) + '1800';
}

async function api(path, params) {
  const u = new URL('https://apis.data.go.kr/1360000/' + path);
  u.search = new URLSearchParams({ serviceKey: KEY, dataType: 'JSON', pageNo: 1, numOfRows: 1000, ...params });
  const r = await fetch(u);
  const j = await r.json().catch(() => null);
  const code = j?.response?.header?.resultCode;
  if (code !== '00') throw new Error(`${path}: ${j?.response?.header?.resultMsg || r.status}`);
  return j.response.body.items.item;
}

const skyText = (sky, pty) => ({ 1: '비', 2: '비/눈', 3: '눈', 4: '소나기' }[pty] || { 1: '맑음', 3: '구름많음', 4: '흐림' }[sky] || '맑음');

async function region(R) {
  const days = {};
  const b = vilageBase();
  const items = await api('VilageFcstInfoService_2.0/getVilageFcst', { base_date: b.date, base_time: b.time, nx: R.nx, ny: R.ny });
  for (const it of items) {
    const d = (days[iso(it.fcstDate)] ??= { pops: [], skys: [], ptys: [], winds: [] }), v = it.fcstValue;
    const day = it.fcstTime >= '0900' && it.fcstTime <= '1800';
    if (it.category === 'TMN') d.tmin = +v;
    if (it.category === 'TMX') d.tmax = +v;
    if (it.category === 'TMP') { d.tmps ??= []; d.tmps.push(+v); }
    if (day && it.category === 'POP') d.pops.push(+v);
    if (day && it.category === 'SKY') d.skys.push(+v);
    if (day && it.category === 'PTY') d.ptys.push(+v);
    if (day && it.category === 'WSD') d.winds.push(+v);
  }
  const out = Object.entries(days).map(([date, d]) => {
    const pty = d.ptys.find(x => x > 0) || 0, sky = Math.max(...d.skys, 1);
    return { date, tmin: d.tmin ?? Math.min(...(d.tmps || [NaN])), tmax: d.tmax ?? Math.max(...(d.tmps || [NaN])),
      pop: Math.max(0, ...d.pops), sky: skyText(sky, pty), wind: +Math.max(0, ...d.winds).toFixed(1) };
  }).filter(x => Number.isFinite(x.tmin) && Number.isFinite(x.tmax));

  // 중기예보 4~10일
  try {
    const tmFc = midBase();
    const [land] = await api('MidFcstInfoService/getMidLandFcst', { regId: R.land, tmFc });
    const [ta] = await api('MidFcstInfoService/getMidTa', { regId: R.ta, tmFc });
    const base = new Date(Date.UTC(+tmFc.slice(0, 4), +tmFc.slice(4, 6) - 1, +tmFc.slice(6, 8)));
    for (let n = 4; n <= 10; n++) {
      const date = addDays(base, n).toISOString().slice(0, 10);
      if (out.some(x => x.date === date)) continue;
      const pop = Math.max(land[`rnSt${n}Pm`] ?? land[`rnSt${n}`] ?? 0, land[`rnSt${n}Am`] ?? 0);
      const wf = land[`wf${n}Pm`] ?? land[`wf${n}`] ?? '';
      if (ta[`taMin${n}`] == null) continue;
      out.push({ date, tmin: ta[`taMin${n}`], tmax: ta[`taMax${n}`], pop, sky: /비|눈|소나기/.test(wf) ? (wf.includes('눈') ? '눈' : '비') : wf.includes('흐') ? '흐림' : wf.includes('구름') ? '구름많음' : '맑음', wind: null });
    }
  } catch (e) { console.warn(R.city, '중기예보 실패:', e.message); }
  return { city: R.city, days: out.sort((a, b) => a.date.localeCompare(b.date)) };
}

const result = { source: '기상청 단기·중기예보 (공공데이터포털)', updated: new Date().toISOString(), regions: {} };
for (const [name, R] of Object.entries(REGIONS)) {
  try { result.regions[name] = await region(R); console.log(name, result.regions[name].days.length + '일'); }
  catch (e) { console.error(name, '실패:', e.message); }
}
if (!Object.keys(result.regions).length) process.exit(1);
fs.writeFileSync(new URL('../data/weather.json', import.meta.url), JSON.stringify(result));
