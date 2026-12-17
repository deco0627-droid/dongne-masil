// 새로 생긴 맨발길·장터·축제 소식 후보 모으기 → data/news-candidates.json (하루 한 번)
// 구글 뉴스 RSS 검색(키 필요 없음)으로 최근 기사 제목·링크만 모읍니다. 기사 본문·사진은 가져오지 않아요.
// 앱에 바로 올리지 않고, 관리자 페이지 '새 소식 후보'에서 사람이 기사를 확인한 뒤 직접 추가합니다.
import fs from 'node:fs';

const QUERIES = [
  ['walk', '황톳길 개장'], ['walk', '황톳길 조성'], ['walk', '맨발길 개장'], ['walk', '맨발걷기길 조성'], ['walk', '맨발 산책로 개장'],
  ['market', '오일장 개장'], ['market', '5일장 장날 변경'], ['market', '전통시장 장날 변경'],
  ['festival', '축제 개최 일정 발표'],
];
// 제목에 이 낱말이 있어야 후보로 둠 (구글 검색이 느슨하게 맞추는 기사 거르기)
const MUST = { walk: /황톳|황토|맨발/, market: /장날|오일장|5일장|장터/, festival: /축제/ };
const OUT = new URL('../data/news-candidates.json', import.meta.url);
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };

const known = new Set();
try { for (const w of JSON.parse(fs.readFileSync(new URL('../data/walks-public.json', import.meta.url), 'utf8')).walks || []) known.add(w.n.replace(/\s/g, '')); } catch {}
try { for (const w of JSON.parse(fs.readFileSync(new URL('../data/walks-manual.json', import.meta.url), 'utf8')).walks || []) known.add(w.n.replace(/\s/g, '')); } catch {}

const un = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (x, t) => un((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]);
const hash = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };

const byId = new Map((prev.items || []).map(x => [x.id, x]));
let fresh = 0;
for (const [kind, q] of QUERIES) {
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
      byId.set(id, { id, kind, q, title, source, link, date: date.toISOString().slice(0, 10), known: [...known].some(k => k.length >= 4 && t.includes(k)) });
      fresh++;
    }
  } catch (e) { console.log(q, '실패:', e.message); }
}
const cut = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
const items = [...byId.values()].filter(x => x.date >= cut).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 300);
fs.writeFileSync(OUT, JSON.stringify({ source: '구글 뉴스 검색', updated: new Date().toISOString().slice(0, 10), items }));
console.log(`새 소식 후보 ${items.length}건 (새로 ${fresh}건)`);
