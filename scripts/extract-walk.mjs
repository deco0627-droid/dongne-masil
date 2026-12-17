// 기사에서 맨발길 사실(이름·주소·길이·세족장·바닥)만 뽑기. 기사 문장은 저장하지 않고,
// 설명(info)은 뽑은 사실로 새로 만든 짧은 문장만 씁니다(저작권).
import { decode } from '../lib/core.js';

const SIDO_LONG = [
  [/^서울(특별시|시)?$/, '서울'], [/^부산(광역시|시)?$/, '부산'], [/^대구(광역시|시)?$/, '대구'], [/^인천(광역시|시)?$/, '인천'],
  [/^광주(광역시)?$/, '광주'], [/^대전(광역시|시)?$/, '대전'], [/^울산(광역시|시)?$/, '울산'], [/^세종(특별자치시|시)?$/, '세종'],
  [/^경기(도)?$/, '경기'], [/^강원(특별자치도|도)?$/, '강원'], [/^(충북|충청북도)$/, '충북'], [/^(충남|충청남도)$/, '충남'],
  [/^(전북|전라북도|전북특별자치도)$/, '전북'], [/^(전남|전라남도)$/, '전남'], [/^(경북|경상북도)$/, '경북'], [/^(경남|경상남도)$/, '경남'],
  [/^제주(특별자치도|도)?$/, '제주'],
];
const shortSido = w => { for (const [re, s] of SIDO_LONG) if (re.test(w)) return s; return ''; };
const SIDO_WORD = /(서울특별시|서울시|부산광역시|대구광역시|인천광역시|광주광역시|대전광역시|울산광역시|세종특별자치시|경기도|강원특별자치도|강원도|충청북도|충청남도|전북특별자치도|전라북도|전라남도|경상북도|경상남도|제주특별자치도|서울|부산|대구|인천|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)/g;

const STOP = new Set(['걷기', '순환형', '습식', '건식', '실내', '야외', '겨울철', '사계절', '산책', '힐링', '건강', '공간', '이번', '새로', '새로운', '조성한', '조성된', '조성', '개장한', '개장', '올해', '지난', '해당', '기존', '신규', '전국', '국내', '최장', '최대', '이', '이곳', '그', '첫', '우리', '인기', '명품', '맨발', '황토', '친환경', '도심', '도심속', '도심 속', '무료', '시민', '주민', '대표', '총', '약', '및', '등', '또', '특히']);
const NAME_RE = /([가-힣A-Za-z0-9]{1,12}(?:\s?(?:근린공원|체육공원|생태공원|수변공원|어린이공원|공원|산림욕장|휴양림|수목원|숲|산|천|강변|호수|저수지|유원지|마을|광장|둘레길))?\s?(?:맨발\s?)?(?:황톳길|황토길|황토\s?맨발길|맨발\s?걷기\s?길|맨발길|맨발\s?산책로|흙길))/g;
const wcore = n => { let s = String(n || '').replace(/\(.*?\)|[\s·.,]/g, ''); for (let i = 0; i < 3; i++) s = s.replace(/(맨발걷기길|맨발걷기|황토맨발길|맨발흙길|맨발길|황톳길|황토길|흙길|산책로|숲길|둘레길|공원|맨발)$/, ''); return s; };

const PLACE = /([가-힣0-9]{2,12}(?:\s?(?:근린공원|체육공원|생태공원|수변공원|어린이공원|공원|산림욕장|휴양림|수목원|숲|산|저수지|호수|유원지|광장)))(?=에|의|내|안|에서|\s|'|’|"|,)/;
const PLACE_IN = /(근린공원|체육공원|생태공원|수변공원|공원|산림욕장|휴양림|수목원|숲|산|천|강변|호수|저수지|유원지|마을|광장|둘레길)/;
const NOT_PLACE = /^(부동산|광산|화산|공산|도심|도시|부산|울산|이산|태산|등산|생산|자산|예산|재산|확산|출산|청산|자연|국내|전국)$/;
// 뉴스 사이트 맨 아래 신문사 정보 줄(주소·전화·등록번호)은 빼고 읽음
const FOOTER = /주소|사업자|등록번호|발행인|편집인|청소년보호|대표전화|TEL|Tel|전화|팩스|FAX|Copyright|ⓒ|©|무단 ?전재|제보/;
function cleanName(raw) {
  let w = raw.replace(/\s+/g, ' ').trim().split(' ');
  while (w.length > 1 && (STOP.has(w[0]) || /^[\d.,]+(m|km|㎞|미터)?$/.test(w[0]) || /^(시는|군은|구는|시가|군이|구가|에서|으로|에는|에도)$/.test(w[0]) || /(은|는|이|가|을|를|의|에|와|과|도)$/.test(w[0]) && w[0].length <= 3)) w.shift();
  const n = w.join(' ').replace(/^(조성된|새로운|이번)\s?/, '');
  return wcore(n).length >= 2 ? n : '';
}

export function htmlToText(html, withScope = false) {
  const pick = [/<div[^>]+id="article-view-content-div"[^>]*>([\s\S]*?)<\/div>\s*(?:<div[^>]+class="[^"]*(?:article-copy|view-copyright|tag-group)|<\/article>)/i,
    /itemprop="articleBody"[^>]*>([\s\S]*?)<\/(?:div|article|section)>/i, /<article[^>]*>([\s\S]*?)<\/article>/i];
  let part = '';
  for (const re of pick) { const m = html.match(re); if (m && m[1].replace(/<[^>]+>/g, '').trim().length > 200) { part = m[1]; break; } }
  const src = part || html;
  const text = src.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ' ').replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim().split('\n').filter(l => !FOOTER.test(l)).join('\n');
  return withScope ? { text, scoped: !!part } : text;
}

// sggMap: '춘천시'·'춘천' → '강원' (캠핑장·시장 주소로 만든 표, 겹치면 null)
export function buildSggMap(addrs) {
  const m = new Map(), put = (k, v) => { if (!k || k.length < 2) return; if (m.has(k) && m.get(k) !== v) m.set(k, null); else if (!m.has(k)) m.set(k, v); };
  for (const a of addrs) { const t = String(a || '').trim().split(/\s+/); const sd = shortSido(t[0]); const g = t[1]; if (!sd || !g || !/(시|군|구)$/.test(g)) continue; put(g, sd + '|' + g); put(g.replace(/(시|군|구)$/, ''), sd + '|' + g); }
  return m;
}
export function extractWalk(text, title = '', date = '', { sggMap = null, scoped = true } = {}) {
  // 이름 고르는 순서: ① 제목 속 이름(따옴표 안 등) → ② 제목의 장소(○○공원)+길 종류 → ③ 본문에서 가장 많이 나온 이름
  const T = String(title).replace(/&quot;|&#39;/g, "'");
  const SUF = /(황토\s?맨발걷기길|맨발\s?걷기\s?길|맨발걷기길|맨발길|황톳길|황토길|흙길|맨발\s?산책로)/;
  const titleNames = [...T.matchAll(NAME_RE)].map(m => cleanName(m[1])).filter(Boolean).sort((a, b) => b.length - a.length);
  const count = new Map();
  for (const m of String(text).matchAll(NAME_RE)) { const c = cleanName(m[1]); if (c) count.set(c, (count.get(c) || 0) + 1); }
  const byCore = new Map();
  for (const [nm, c] of count) { const k = wcore(nm); const o = byCore.get(k); if (!o) byCore.set(k, { n: nm, c }); else { o.c += c; if (nm.length > o.n.length) o.n = nm; } }
  const best = [...byCore.values()].sort((a, b) => b.c - a.c || b.n.length - a.n.length)[0];
  const pm = T.replace(/['’"“”]/g, ' ').match(PLACE);
  const tPlace = pm && !NOT_PLACE.test(pm[1].trim()) && !/^\d/.test(pm[1]) ? pm[1].trim() : '';
  const suf = ((T.match(SUF) || String(text).match(SUF) || [, '맨발길'])[1]).replace(/\s/g, '');
  let n = titleNames[0] || (tPlace ? tPlace + ' ' + suf : '') || best?.n || '';

  // 주소: (시도) 시군구 읍면동
  const all = String(title) + '\n' + String(text);
  const body = scoped ? all : String(title) + '\n' + String(text).slice(0, 2500);
  const addrCount = new Map();
  for (const m of body.matchAll(/(?:(\S{2,8})\s)?([가-힣]{1,5}(?:시|군|구))\s([가-힣0-9]{1,6}(?:동|읍|면|리|가))(?=[\s,.)]|$)/g)) {
    const sd = shortSido(m[1] || ''); if (/^(연구|지구|요구|추구|탐구|도구|입구|출구|가구|친구|기구)$/.test(m[2])) continue;
    const k = (sd ? sd + ' ' : '') + m[2] + ' ' + m[3]; addrCount.set(k, (addrCount.get(k) || 0) + 1);
  }
  // 제목의 시군구(예: '춘천시,' '광진구') — 가장 믿을 만함
  let tsg = null;
  if (sggMap) for (const w of String(title).replace(/[^가-힣\s]/g, ' ').split(/\s+/)) { const k = w.replace(/(에서|에|의|는|은|가|이|청)$/, ''); const v = sggMap.get(k) || sggMap.get(w); if (v) { tsg = v.split('|'); break; } }
  let a = [...addrCount.entries()].sort((x, y) => (y[0].split(' ').length - x[0].split(' ').length) || y[1] - x[1])[0]?.[0] || '';
  if (tsg) { const same = [...addrCount.keys()].find(k => k.split(' ').includes(tsg[1])); a = same ? tsg[0] + ' ' + same.split(' ').filter(x => !shortSido(x)).join(' ') : tsg[0] + ' ' + tsg[1]; }
  else if (a && sggMap && !shortSido(a.split(' ')[0])) { const v = sggMap.get(a.split(' ')[0]); if (v) a = v.split('|')[0] + ' ' + a; }
  if (a && !shortSido(a.split(' ')[0])) { // 시도가 없으면 본문에서 가장 많이 나온 시도를 붙임
    const sc = new Map(); for (const m of all.matchAll(SIDO_WORD)) { const s = shortSido(m[1]); if (s) sc.set(s, (sc.get(s) || 0) + 1); }
    const s = [...sc.entries()].sort((x, y) => y[1] - x[1])[0]?.[0]; if (s) a = s + ' ' + a;
  }

  // 길이: 맨발·황토가 나오는 문장에서
  let km = 0;
  for (const s of all.split(/[.\n]/)) {
    if (!/황톳|황토|맨발|흙길/.test(s)) continue;
    const m = s.match(/(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s?(km|㎞|킬로미터|m|미터)(?![a-z²])/i); if (!m) continue;
    const v = parseFloat(m[1].replace(/,/g, '')); const k = /km|㎞|킬로/i.test(m[2]) ? v : v / 1000;
    if (k >= 0.02 && k <= 30) { km = Math.round(k * 1000) / 1000; break; }
  }
  const wash = /세족장|세족 ?시설|세족대|발 ?씻는|발을 ?씻/.test(all);
  const s = /마사토/.test(all) ? '마사토' : /갯벌/.test(all) ? '갯벌' : /황토|황톳/.test(all) ? '황토' : /모래/.test(all) ? '모래' : '흙길';
  const ym = /^\d{4}-\d{2}/.test(date) ? `${date.slice(0, 4)}년 ${+date.slice(5, 7)}월` : '';
  const kmTxt = km ? (km < 1 ? Math.round(km * 1000) + 'm' : km + 'km') : '';
  const info = n ? `${a ? a.split(' ').slice(0, 2).join(' ') + '의 ' : ''}${s === '흙길' ? '흙' : s} 맨발길${kmTxt ? ', 길이 약 ' + kmTxt : ''}${wash ? ', 세족장 있음' : ''}.${ym ? ' ' + ym + ' 기사 기준.' : ''}` : '';
  return { n, a, km, wash, s, info };
}

// 기사 주소에서 본문을 받아 뽑기 (실패하면 null)
export async function extractFromUrl(url, title, date, opts = {}) {
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    const r = await fetch(url, { signal: ctl.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; dongne-masil-bot)' } });
    clearTimeout(t);
    if (!r.ok) return null;
    const html = decode(new Uint8Array(await r.arrayBuffer()));
    const { text, scoped } = htmlToText(html, true);
    if (text.length < 100) return null;
    return extractWalk(text, title, date, { sggMap: opts.sggMap, scoped });
  } catch { return null; }
}
