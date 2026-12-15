// 공공데이터 CSV → 앱 데이터 변환기 (관리자 페이지와 같은 로직)
// 사용법: node tools/convert.mjs markets  <전국전통시장표준데이터.csv>
//        node tools/convert.mjs festivals <전국문화축제표준데이터.csv>
import fs from 'node:fs';
import { decode, toRecords, buildMarkets, buildFestivals } from '../lib/core.js';

const [, , kind, src] = process.argv;
if (!['markets', 'festivals'].includes(kind) || !src) { console.error('사용법: node tools/convert.mjs <markets|festivals> <csv파일>'); process.exit(1); }
const dir = new URL('../data/', import.meta.url);
const recs = toRecords(decode(fs.readFileSync(src)));
if (kind === 'markets') {
  const r = buildMarkets(recs);
  fs.writeFileSync(new URL('markets.json', dir), JSON.stringify(r.data));
  console.log(`5일장 ${r.kept}곳 저장 (전체 ${r.total}행, 상설장 등 ${r.skipped}행 제외)`);
} else {
  const ap = new URL('festival-archive.json', dir);
  const archive = fs.existsSync(ap) ? JSON.parse(fs.readFileSync(ap, 'utf8')) : {};
  const r = buildFestivals(recs, archive);
  fs.writeFileSync(new URL('festivals.json', dir), JSON.stringify(r.data));
  fs.writeFileSync(ap, JSON.stringify(r.archive));
  console.log(`축제 ${r.kept}건 저장 (전체 ${r.total}행), 연도별 기록 ${Object.keys(r.archive).length}개 축제`);
}
