// 전국문화축제표준데이터 API → data/festivals.json + data/festival-archive.json
// 필요: 환경변수 DATA_GO_KR_KEY. 활용신청: 전국문화축제표준데이터 (공공데이터포털 15013104)
// 지자체 229곳이 올린 자료를 포털이 모아 제공하며, archive 에는 해마다의 축제 기록이 쌓입니다.
import fs from 'node:fs';
import { fromApi, buildFestivals } from '../lib/core.js';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const getText = async u => { for (let t = 1; ; t++) { try { const r = await fetch(u); return await r.text(); } catch (e) { if (t >= 4) throw e; await new Promise(z => setTimeout(z, 3000 * t)); } } };
const all = [];
for (let page = 1; page < 100; page++) {
  const u = new URL('https://api.data.go.kr/openapi/tn_pubr_public_cltur_fstvl_api');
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

const dir = new URL('../data/', import.meta.url), ap = new URL('festival-archive.json', dir);
const archive = fs.existsSync(ap) ? JSON.parse(fs.readFileSync(ap, 'utf8')) : {};
const r = buildFestivals(fromApi(all), archive);
fs.writeFileSync(new URL('festivals.json', dir), JSON.stringify(r.data));
fs.writeFileSync(ap, JSON.stringify(r.archive));
console.log(`축제 ${r.kept}건, 연도별 기록 ${Object.keys(r.archive).length}개`);
