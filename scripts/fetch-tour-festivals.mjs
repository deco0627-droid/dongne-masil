// 한국관광공사 TourAPI 행사정보(축제·공연·행사) → data/festivals-tour.json (하루 한 번)
// 필요: 환경변수 DATA_GO_KR_KEY. data.go.kr 에서 아래 서비스를 각각 활용신청해야 이 키로 호출됩니다.
//  - 한국관광공사_국문 관광정보 서비스_GW (KorService2)  ← 필수
//  - 한국관광공사_영문 관광정보서비스_GW (EngService2), 일문(JpnService2), 중문 간체(ChsService2) ← 선택: 축제 이름 번역
// 국문 서비스가 안 되면 실패로 끝나고 기존 파일을 그대로 둡니다. 외국어 서비스는 실패해도 건너뜁니다.
// 사진은 공공누리 제1유형(cpyrhtDivCd=Type1, 출처 표시 후 상업적 이용·변경 가능)인 것만 씁니다.
import fs from 'node:fs';
import { normName } from '../lib/core.js';

const KEY = process.env.DATA_GO_KR_KEY;
if (!KEY) { console.error('DATA_GO_KR_KEY 가 없습니다'); process.exit(1); }

const BASE = 'https://apis.data.go.kr/B551011/';
const OUT = new URL('../data/festivals-tour.json', import.meta.url);
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };
const prevById = new Map((prev.items || []).map(x => [x.cid, x]));

const pad = n => String(n).padStart(2, '0');
const ymd8 = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const dash = s => String(s || '').replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
const today = new Date(Date.now() + 9 * 3600e3); // 한국 시간
const todayStr = today.toISOString().slice(0, 10);
const from = new Date(today); from.setDate(from.getDate() - 150); // 오래전에 시작해 아직 하는 행사(겨울 빛축제 등)까지

const getText = async u => { for (let t = 1; ; t++) { try { const r = await fetch(u); return await r.text(); } catch (e) { if (t >= 4) throw e; await new Promise(z => setTimeout(z, 3000 * t)); } } };
async function call(svc, op, params) {
  const u = new URL(BASE + svc + '/' + op);
  u.search = new URLSearchParams({ serviceKey: KEY, MobileOS: 'ETC', MobileApp: 'DongneMasil', _type: 'json', ...params });
  const txt = await getText(u);
  let j; try { j = JSON.parse(txt); } catch { throw new Error(svc + ' ' + op + ' JSON 아님: ' + txt.slice(0, 200)); }
  const root = j.response || j, body = root.body;
  if (!body) throw new Error(svc + ' ' + op + ': ' + (root.header?.resultMsg || txt.slice(0, 200)));
  const raw = body.items?.item ?? body.items ?? [];
  return { items: Array.isArray(raw) ? raw : raw ? [raw] : [], total: +body.totalCount || 0 };
}
async function festivals(svc) {
  const all = [];
  for (let page = 1; page < 60; page++) {
    const { items, total } = await call(svc, 'searchFestival2', { numOfRows: 100, pageNo: page, arrange: 'A', eventStartDate: ymd8(from) });
    if (page === 1) console.log(svc, '필드:', Object.keys(items[0] || {}).join(','), '총', total);
    all.push(...items);
    if (!items.length || all.length >= total) break;
  }
  return all;
}
const v = (r, k) => String(r?.[k] ?? '').trim();
const strip = s => String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const firstUrl = s => (String(s || '').match(/https?:\/\/[^\s"'<>]+/) || [''])[0];
// 외국어판과 국문판을 같은 행사로 맞출 열쇠: 시작·종료일 + 좌표(소수 셋째 자리)
const matchKey = r => [v(r, 'eventstartdate'), v(r, 'eventenddate'), (+v(r, 'mapx')).toFixed(3), (+v(r, 'mapy')).toFixed(3)].join('|');

const ko = await festivals('KorService2');
if (!ko.length) throw new Error('받은 행사가 없습니다');

const names = {};
for (const [lang, svc] of [['en', 'EngService2'], ['ja', 'JpnService2'], ['zh', 'ChsService2']]) {
  try { const list = await festivals(svc); names[lang] = new Map(list.map(r => [matchKey(r), v(r, 'title')])); console.log(svc, list.length + '건'); }
  catch (e) { console.log(svc, '건너뜀:', e.message.slice(0, 120)); }
}

const items = [];
let detailCalls = 0;
for (const r of ko) {
  const start = dash(v(r, 'eventstartdate')), end = dash(v(r, 'eventenddate')) || start;
  if (!start || end < todayStr) continue; // 끝난 행사 빼기
  const cid = v(r, 'contentid'), n = v(r, 'title');
  if (!cid || !n) continue;
  const o = { cid, n, key: normName(n), start, end, a: [v(r, 'addr1'), v(r, 'addr2')].filter(Boolean).join(' ') };
  const lat = parseFloat(v(r, 'mapy')), lng = parseFloat(v(r, 'mapx'));
  if (lat && lng) { o.lat = +lat.toFixed(5); o.lng = +lng.toFixed(5); }
  if (v(r, 'tel')) o.tel = v(r, 'tel');
  const img = v(r, 'firstimage') || v(r, 'firstimage2');
  if (/^https?:\/\//.test(img) && v(r, 'cpyrhtDivCd') === 'Type1') o.photo = img.replace(/^http:/, 'https:');
  for (const L of ['en', 'ja', 'zh']) { const t = names[L]?.get(matchKey(r)); if (t) o['n_' + L] = t; }
  // 소개글·장소·시간: 전에 받아 둔 게 있으면 재사용, 새 행사만 상세 조회 (하루 호출 수 아끼기)
  const old = prevById.get(cid);
  if (old?.d) { for (const k of ['place', 'desc', 'url', 'tm', 'fee', 'org']) o[k] = old[k]; o.d = 1; }
  else if (detailCalls < 250) {
    try {
      detailCalls += 2;
      const c = (await call('KorService2', 'detailCommon2', { contentId: cid })).items[0] || {};
      const i = (await call('KorService2', 'detailIntro2', { contentId: cid, contentTypeId: v(r, 'contenttypeid') || '15' })).items[0] || {};
      o.desc = strip(v(c, 'overview')).slice(0, 400);
      o.url = firstUrl(v(c, 'homepage')) || firstUrl(v(i, 'eventhomepage'));
      o.place = strip(v(i, 'eventplace'));
      o.tm = strip(v(i, 'playtime')).slice(0, 80);
      o.fee = strip(v(i, 'usetimefestival')).slice(0, 80);
      o.org = strip(v(i, 'sponsor1'));
      o.d = 1;
    } catch (e) { console.log('상세 실패', cid, e.message.slice(0, 80)); }
  }
  for (const k of ['place', 'desc', 'url', 'tm', 'fee', 'org']) if (!o[k]) delete o[k];
  if (!o.place) o.place = o.a.split(' ').slice(0, 3).join(' ');
  items.push(o);
}
items.sort((a, b) => a.start.localeCompare(b.start));
fs.writeFileSync(OUT, JSON.stringify({ source: '한국관광공사 TourAPI 행사정보', updated: todayStr, items }));
console.log(`관광공사 행사 ${items.length}건 (상세 조회 ${detailCalls / 2}건), 외국어 이름: ${Object.keys(names).join(',') || '없음'}`);
