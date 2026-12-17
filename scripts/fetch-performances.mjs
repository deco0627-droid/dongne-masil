// 공연예술통합전산망(KOPIS) 공연 목록 → data/performances.json
// - 키: GitHub Secrets 의 KOPIS_KEY (https://www.kopis.or.kr 오픈API 에서 무료 발급). 없으면 건너뜀.
// - 오늘부터 45일 안에 하는 공연. 90일 넘게 계속하는 장기 공연(오픈런)은 뺌.
// - 포스터 이미지는 저작권이 제작사에 있어 받지 않음. 글자 정보 + KOPIS 원문 링크만.
// - 상세(가격·시간·공연장 주소)는 새 공연만 하루 최대 MAX_DETAIL 건 조회하고, 전에 받은 건 다시 씀.
import fs from 'node:fs';

const KEY = process.env.KOPIS_KEY;
if (!KEY) { console.log('KOPIS_KEY 가 없어 공연 수집을 건너뜀'); process.exit(0); }
const BASE = process.env.KOPIS_BASE || 'https://www.kopis.or.kr/openApi/restful';
const OUT = new URL('../data/performances.json', import.meta.url);
const DAYS = 45, LONG_RUN = 90, MAX_DETAIL = 400, MAX_KEEP = 3000;

const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [], venues: {} };
const old = new Map((prev.items || []).map(x => [x.cid, x]));
const venues = prev.venues || {};

const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
const dash = s => String(s || '').trim().replace(/\./g, '-');
const today = new Date(Date.now() + 9 * 3600e3); // 한국 시간
const end = new Date(today.getTime() + DAYS * 864e5);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const unxml = s => String(s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (xml, t) => { const m = xml.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)); return m ? unxml(m[1]) : ''; };
const blocks = (xml, t) => [...xml.matchAll(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`, 'g'))].map(m => m[1]);

async function get(path, params) {
  const q = new URLSearchParams({ service: KEY, ...params });
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`${BASE}/${path}?${q}`);
      const t = await r.text();
      if (r.ok && t.includes('<dbs')) return t;
      if (/<returncode>|SERVICE KEY|인증/i.test(t)) throw new Error('KOPIS 키 확인 필요: ' + t.slice(0, 200));
    } catch (e) { if (String(e.message).startsWith('KOPIS 키')) throw e; }
    await sleep(800 * (i + 1));
  }
  return '';
}

// 1) 목록
const list = [];
for (let page = 1; page <= 60; page++) {
  const xml = await get('pblprfr', { stdate: ymd(today), eddate: ymd(end), cpage: page, rows: 100 });
  const rows = blocks(xml, 'db');
  if (!rows.length) break;
  for (const b of rows) list.push({
    cid: tag(b, 'mt20id'), n: tag(b, 'prfnm'), start: dash(tag(b, 'prfpdfrom')), end: dash(tag(b, 'prfpdto')),
    place: tag(b, 'fcltynm'), area: tag(b, 'area'), k: tag(b, 'genrenm'), openrun: tag(b, 'openrun') === 'Y' });
  await sleep(150);
}
if (!list.length) { console.log('공연 목록을 받지 못함, 기존 데이터 유지'); process.exit(0); }

const days = (a, b) => (new Date(b) - new Date(a)) / 864e5;
const kept = list.filter(x => x.cid && x.n && /^\d{4}-\d{2}-\d{2}$/.test(x.start) && !(x.openrun && days(x.start, x.end) > LONG_RUN) && days(x.start, x.end) <= LONG_RUN)
  .slice(0, MAX_KEEP);

// 2) 상세 + 공연장 주소 (새 공연만, 하루 한도)
let calls = 0;
const items = [];
for (const x of kept) {
  const o = old.get(x.cid);
  const it = { cid: x.cid, n: x.n, start: x.start, end: x.end || x.start, place: x.place, a: x.area, k: x.k, show: true };
  if (o?.d) { for (const k of ['a', 'lat', 'lng', 'fee', 'tm', 'age', 'run', 'cast']) if (o[k] != null) it[k] = o[k]; it.d = 1; }
  else if (calls < MAX_DETAIL) {
    calls++;
    const dx = await get(`pblprfr/${x.cid}`, {});
    const d = blocks(dx, 'db')[0] || '';
    if (d) {
      it.fee = tag(d, 'pcseguidance').slice(0, 120); it.tm = tag(d, 'dtguidance').slice(0, 120);
      it.age = tag(d, 'prfage'); it.run = tag(d, 'prfruntime'); it.cast = tag(d, 'prfcast').slice(0, 80);
      const vid = tag(d, 'mt10id');
      if (vid && !venues[vid] && calls < MAX_DETAIL) {
        calls++;
        const vx = blocks(await get(`prfplc/${vid}`, {}), 'db')[0] || '';
        if (vx) venues[vid] = { a: tag(vx, 'adres'), lat: +tag(vx, 'la') || null, lng: +tag(vx, 'lo') || null };
      }
      const v = venues[vid];
      if (v?.a) { it.a = v.a; if (v.lat && v.lng) { it.lat = v.lat; it.lng = v.lng; } }
      it.d = 1;
    }
    await sleep(120);
  }
  for (const k of Object.keys(it)) if (it[k] === '' || it[k] == null) delete it[k];
  it.url = `https://www.kopis.or.kr/por/db/pblprfr/pblprfrView.do?menuId=MNU_00020&mt20Id=${x.cid}`;
  items.push(it);
}

fs.writeFileSync(OUT, JSON.stringify({ source: '공연예술통합전산망(KOPIS)', updated: today.toISOString().slice(0, 10), items, venues }));
console.log(`공연 ${items.length}건 (목록 ${list.length}, 상세 조회 ${calls}회, 공연장 ${Object.keys(venues).length}곳)`);
