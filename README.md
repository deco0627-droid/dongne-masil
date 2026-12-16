# 동네마실

전국 5일장 장날, 맨발걷기 황톳길, 지역 축제를 날씨와 함께 보여 주는 모바일 웹앱입니다.

- 앱: `index.html`
- 관리자: `admin.html` (공공데이터 CSV 업로드 → 변환 → 저장소 반영)

## 데이터

| 파일 | 출처 | 갱신 |
| --- | --- | --- |
| `data/markets.json` | 공공데이터포털 전국전통시장표준데이터 | GitHub Actions, 매달 (관리자 페이지 CSV 업로드는 비상용) |
| `data/weather.json` | 기상청 단기·중기예보 | GitHub Actions, 3시간마다 |
| `data/festivals.json`, `data/festival-archive.json` | 전국문화축제표준데이터 | GitHub Actions, 매일 |
| `data/festival-links.json` | 기사·구청/동사무소 공지·블로그·행사 업체·유튜버 영상 수작업 조사 | 자동 갱신 없음, 필요할 때 수작업으로 갱신 |

## 자동 업데이트 켜기

1. 공공데이터포털에서 활용신청: 기상청_단기예보 조회서비스, 기상청_중기예보 조회서비스, 전국문화축제표준데이터, 전국전통시장표준데이터
2. 저장소 Settings → Secrets and variables → Actions → `DATA_GO_KR_KEY` 에 일반 인증키(Decoding) 저장
3. Actions → "공공데이터 자동 업데이트" → Run workflow 로 바로 한 번 실행

## 명령줄 변환

```
node tools/convert.mjs markets  전국전통시장표준데이터.csv
node tools/convert.mjs festivals 전국문화축제표준데이터.csv
```
