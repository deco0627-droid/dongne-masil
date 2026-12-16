// 기상청 단기예보(0~3일) + 중기예보(4~10일) → data/weather.json
// 필요: 환경변수 DATA_GO_KR_KEY (공공데이터포털 일반 인증키, Decoding)
// 활용신청: 기상청_단기예보 조회서비스, 기상청_중기예보 조회서비스
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

// 지역 대표 지점: 단기예보 격자(nx,ny), 중기 육상예보 구역, 중기 기온 지점
const REGIONS = {
  서울: { city: '서울', nx: 60, ny: 127, land: '11B00000', ta: '11B10101' },
  인천: { city: '인천', nx: 55, ny: 124, land: '11B00000', ta: '11B20201' },
  경기: { city: '수원', nx: 60, ny: 121, land: '11B00000', ta: '11B20601' },
  강원: { city: '춘천', nx: 73, ny: 134, land: '11D10000', ta: '11D10301' },
  충북: { city: '청주', nx: 69, ny: 106, land: '11C10000', ta: '11C10301' },
  충남: { city: '홍성', nx: 55, ny: 106, land: '11C20000', ta: '11C20104' },
  대전: { city: '대전', nx: 67, ny: 100, land: '11C20000', ta: '11C20401' },
  세종: { city: '세종', nx: 66, ny: 103, land: '11C20000', ta: '11C20404' },
  전북: { city: '전주', nx: 63, ny: 89, land: '11F10000', ta: '11F10201' },
  '전남·광주': { city: '광주', nx: 58, ny: 74, land: '11F20000', ta: '11F20501' },
  대구: { city: '대구', nx: 89, ny: 90, land: '11H10000', ta: '11H10701' },
  경북: { city: '안동', nx: 91, ny: 106, land: '11H10000', ta: '11H10501' },
  부산: { city: '부산', nx: 98, ny: 76, land: '11H20000', ta: '11H20201' },
  울산: { city: '울산', nx: 102, ny: 84, land: '11H20000', ta: '11H20101' },
  경남: { city: '창원', nx: 90, ny: 77, land: '11H20000', ta: '11H20301' },
  제주: { city: '제주', nx: 52, ny: 38, land: '11G00000', ta: '11G00201' }
};

const kst = new Date(Date.now() + 9 * 3600e3);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
const iso = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);

// 단기예보: 오늘 하루 전체가 담긴 02시 발표 (02:15 이전엔 전날 23시)
function vilageBase() {
  const cur = kst.getUTCHours() * 60 + kst.getUTCMinutes();
  if (cur >= 2 * 60 + 15) return { date: ymd(kst), time: '0200' };
  return { date: ymd(addDays(kst, -1)), time: '2300' };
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
    const d = (days[iso(it.fcstDate)] ??= { pops: [], skys: [], ptys: [], winds: [], byTime: {} }), v = it.fcstValue;
    const day = it.fcstTime >= '0900' && it.fcstTime <= '1800';
    if (it.category === 'TMN') d.tmin = +v;
    if (it.category === 'TMX') d.tmax = +v;
    if (it.category === 'TMP') { d.tmps ??= []; d.tmps.push(+v); }
    if (day && it.category === 'POP') d.pops.push(+v);
    if (day && it.category === 'SKY') d.skys.push(+v);
    if (day && it.category === 'PTY') d.ptys.push(+v);
    if (day && it.category === 'WSD') d.winds.push(+v);
    // 시간대별 상세(강수확률·바람세기)용: 하루 전체 시간대를 따로 모아 둠
    if (['TMP', 'POP', 'SKY', 'PTY', 'WSD'].includes(it.category)) {
      const h = (d.byTime[it.fcstTime] ??= {});
      if (it.category === 'TMP') h.tmp = +v;
      if (it.category === 'POP') h.pop = +v;
      if (it.category === 'SKY') h.sky = +v;
      if (it.category === 'PTY') h.pty = +v;
      if (it.category === 'WSD') h.wind = +v;
    }
  }
  const out = Object.entries(days).map(([date, d]) => {
    const pty = d.ptys.find(x => x > 0) || 0, sky = Math.max(...d.skys, 1);
    const hourly = Object.entries(d.byTime).filter(([, h]) => h.tmp != null || h.pop != null).sort(([a], [b]) => a.localeCompare(b))
      .map(([t, h]) => ({ t, tmp: h.tmp ?? null, pop: h.pop ?? 0, wind: h.wind != null ? +h.wind.toFixed(1) : null, sky: skyText(h.sky || 1, h.pty || 0) }));
    return { date, tmin: d.tmin ?? Math.min(...(d.tmps || [NaN])), tmax: d.tmax ?? Math.max(...(d.tmps || [NaN])),
      pop: Math.max(0, ...d.pops), sky: skyText(sky, pty), wind: +Math.max(0, ...d.winds).toFixed(1), ...(hourly.length ? { hourly } : {}) };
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
