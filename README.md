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

## 다국어 (한국어 · English · 日本語 · 中文)

- `lib/i18n.js` 가 화면 문구를 지켜보다가 고른 언어로 바꿉니다. 머리글의 언어 선택(KO/EN/JA/中文)이나 찜 → 설정 → 언어에서 바꿀 수 있고, 처음엔 브라우저 언어를 따릅니다.
- 화면 문구를 새로 넣으면 `lib/i18n.js` 의 `ROWS`(그대로 바꾸기), `PAT`(날짜·숫자 섞인 문구), `SENT_ROWS`(긴 안내문 속 문장)에 번역을 함께 추가해 주세요. 사전에 없는 문구는 한국어로 그대로 보입니다.
- 장소 이름·주소·설명 같은 공공데이터 원문은 한국어 그대로 두고, 상세 화면에 구글 번역 링크를 달아 줍니다.


## 저작권

© 2026 동네마실 운영자. All rights reserved.
이 저장소는 서비스 운영(GitHub Pages)을 위해 공개되어 있을 뿐 **오픈소스가 아닙니다.** 코드·디자인·그림·문구를 허락 없이 복제·배포·상업적으로 이용할 수 없습니다. 자세한 내용은 [LICENSE](LICENSE)를 보세요. 공공데이터는 각 제공 기관의 이용 조건(공공누리 등)을 따릅니다.
