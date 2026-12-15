// 국립해양조사원 조석예보(고, 저조) → data/tides.json (오늘부터 35일)
// 맨발길 바닷가 근처 관측소만 받습니다. 관측소 이름은 응답의 obsvtrNm 으로 확인합니다.
import fs from 'node:fs';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const STATIONS = ['DT_0001', 'DT_0025', 'DT_0018', 'DT_0005', 'DT_0012', 'DT_0091'];
const DAYS = 35;
const kst = new Date(Date.now() + 9 * 3600e3);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;

async function get(obsCode, reqDate) {
  const u = new URL('https://apis.data.go.kr/1192136/tideFcstHghLw/GetTideFcstHghLwApiService');
  u.search = new URLSearchParams({ serviceKey: KEY, type: 'json', pageNo: 1, numOfRows: 20, obsCode, reqDate });
  for (let t = 1; ; t++) {
    try {
      const txt = await (await fetch(u)).text();
      const j = JSON.parse(txt), root = j.response || j, body = root.body;
      if (!body) throw new Error(root.header?.resultMsg || txt.slice(0, 160));
      const raw = body.items?.item ?? body.items ?? [];
      return Array.isArray(raw) ? raw : [raw];
    } catch (e) { if (t >= 3) throw e; await new Promise(z => setTimeout(z, 2000 * t)); }
  }
}

const out = { source: '국립해양조사원 조석예보(고, 저조)', updated: new Date().toISOString(), stations: {} };
for (const code of STATIONS) {
  try {
    const st = { name: '', lat: 0, lng: 0, days: {} };
    for (let i = 0; i < DAYS; i++) {
      const d = new Date(kst.getTime() + i * 864e5), key = ymd(d);
      const items = await get(code, key);
      for (const it of items) {
        st.name ||= it.obsvtrNm || ''; st.lat ||= +it.lat || 0; st.lng ||= +it.lot || 0;
        const dt = String(it.predcDt || ''), date = dt.slice(0, 10), time = dt.slice(11, 16);
        if (!date || !time) continue;
        (st.days[date] ??= []).push({ t: time, h: Math.round(+it.predcTdlvVl), hi: [1, 3].includes(+it.extrSe) });
      }
    }
    for (const d of Object.values(st.days)) d.sort((a, b) => a.t.localeCompare(b.t));
    if (!Object.keys(st.days).length) throw new Error('예보가 비어 있음');
    out.stations[code] = st;
    console.log(code, st.name, Object.keys(st.days).length + '일');
  } catch (e) { console.error(code, '실패:', e.message); }
}
if (!Object.keys(out.stations).length) process.exit(1);
fs.writeFileSync(new URL('../data/tides.json', import.meta.url), JSON.stringify(out));
