// 새로 생긴 맨발길·장터·축제 소식 후보 모으기 → data/news-candidates.json (하루 한 번)
// 구글 뉴스 RSS 검색(키 필요 없음)으로 최근 기사 제목·링크만 모읍니다. 기사 본문·사진은 가져오지 않아요.
// 앱에 바로 올리지 않고, 관리자 페이지 '새 소식 후보'에서 사람이 기사를 확인한 뒤 직접 추가합니다.
import fs from 'node:fs';

const SIDO = ["서울","부산","대구","인천","광주","대전","울산","세종","경기","강원","충북","충남","전북","전남","경북","경남","제주"];
const QUERIES = [
  ['walk', '황톳길 개장'], ['walk', '황톳길 조성'], ['walk', '맨발길 개장'], ['walk', '맨발걷기길 조성'], ['walk', '맨발 산책로 개장'],
  ['walk', '세족장 설치 맨발'], ['walk', '맨발걷기 명소'],
  ...SIDO.map(s => ['walk', s + ' 황톳길']),
  ['market', '오일장 개장'], ['market', '5일장 장날 변경'], ['market', '전통시장 장날 변경'], ['market', '오일장 장날'], ['market', '장터 개장 장날'], ['market', '새벽시장 개장'],
  ...SIDO.map(s => ['market', s + ' 오일장']),
  ['festival', '축제 개최 일정 발표'], ['festival', '축제 개막'], ['festival', '지역축제 일정'], ['festival', '마을축제 개최'], ['festival', '야간 축제 개최'],
  ...SIDO.map(s => ['festival', s + ' 축제 개최']),
];
// 제목에 이 낱말이 있어야 후보로 둠 (구글 검색이 느슨하게 맞추는 기사 거르기)
const MUST = { walk: /황톳|황토|맨발/, market: /장날|오일장|5일장|장터|새벽시장/, festival: /축제|페스티벌/ };
const OUT = new URL('../data/news-candidates.json', import.meta.url);
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };

const wcore = n => { let s = String(n || '').replace(/\(.*?\)|[\s·.,]/g, ''); for (let i = 0; i < 3; i++) s = s.replace(/(맨발걷기길|맨발걷기|황토맨발길|맨발흙길|맨발길|황톳길|황토길|흙길|산책로|숲길|둘레길|공원|맨발)$/, ''); return s; };
const known = new Set();
try { for (const m of fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/\{id:'w\d+',n:'([^']+)'/g)) known.add(wcore(m[1])); } catch {}
try { for (const w of JSON.parse(fs.readFileSync(new URL('../data/walks-public.json', import.meta.url), 'utf8')).walks || []) known.add(wcore(w.n)); } catch {}
try { for (const w of JSON.parse(fs.readFileSync(new URL('../data/walks-manual.json', import.meta.url), 'utf8')).walks || []) known.add(wcore(w.n)); } catch {}

const un = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (x, t) => un((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]);
const hash = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };

const byId = new Map((prev.items || []).map(x => [x.id, x]));
let fresh = 0;
for (const [kind, q] of QUERIES) {
  await new Promise(r => setTimeout(r, 400)); // 검색 사이 잠깐 쉼
  try {
    const u = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:30d')}&hl=ko&gl=KR&ceid=KR:ko`;
    const xml = await (await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; data-bot)' } })).text();
    const items = xml.split('<item>').slice(1);
    for (const it of items.slice(0, 40)) {
      let title = tag(it, 'title'); const source = tag(it, 'source'), link = tag(it, 'link'), date = new Date(tag(it, 'pubDate'));
      if (!title || !link || isNaN(date)) continue;
      if (source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
      if (!MUST[kind].test(title)) continue;
      const id = hash(title);
      if (byId.has(id)) continue;
      const t = title.replace(/\s/g, '');
      byId.set(id, { id, kind, q, title, source, link, date: date.toISOString().slice(0, 10), known: [...known].some(k => k.length >= 3 && t.replace(/\s/g, '').includes(k)) });
      fresh++;
    }
  } catch (e) { console.log(q, '실패:', e.message); }
}
const cut = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
const CAP = { walk: 200, market: 150, festival: 300 }; // 종류마다 한도 (축제 기사가 너무 많아 다른 종류를 밀어내지 않게)
const sorted = [...byId.values()].filter(x => x.date >= cut).sort((a, b) => b.date.localeCompare(a.date));
const items = Object.keys(CAP).flatMap(k => sorted.filter(x => x.kind === k).slice(0, CAP[k]));
fs.writeFileSync(OUT, JSON.stringify({ source: '구글 뉴스 검색', updated: new Date().toISOString().slice(0, 10), items }));
console.log(`새 소식 후보 ${items.length}건 (새로 ${fresh}건)`);
