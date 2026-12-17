// 동네마실 다국어 지원 (한국어 · English · 日本語 · 中文)
// 화면은 한국어로 그린 뒤, 이 모듈이 화면에 들어오는 글자를 지켜보다가 고른 언어로 바꿔 줍니다.
// - 사전(EX): 문장·단어 그대로 바꾸기
// - 패턴(PAT): 날짜·숫자가 섞인 문구 바꾸기
// - 문장(SENT): 긴 안내문 속 문장을 찾아 바꾸기
// - 낱말(TOK): ' · ' / ', ' 로 나눈 조각이 모두 아는 낱말일 때만 바꾸기 (시장 이름·주소 같은 자료는 그대로 둠)
// 장소 이름·주소·설명 같은 공공데이터 원문은 한국어 그대로 두고, 상세 화면에 번역기 링크를 달아 줍니다.

export const LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '中文']];
const IDX = { en: 0, ja: 1, zh: 2 };
const KEY = 'masil.lang';

let lang = (() => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (LANGS.some(([c]) => c === s)) return s; } catch (e) {}
  const n = (navigator.language || 'ko').toLowerCase();
  return n.startsWith('ko') ? 'ko' : n.startsWith('ja') ? 'ja' : n.startsWith('zh') ? 'zh' : 'en';
})();
export const getLang = () => lang;

// ── 사전: [한국어, English, 日本語, 中文] ──
const ROWS = [
  // 머리·탭
  ['동네마실', 'Dongne Masil', 'トンネマシル', '东内漫步'],
  ['지역 선택', 'Choose region', '地域を選ぶ', '选择地区'],
  ['언어 선택', 'Language', '言語', '语言'],
  ['전국', 'All Korea', '全国', '全国'],
  ['전체', 'All', 'すべて', '全部'],
  ['시·군·구', 'City / County', '市・郡・区', '市·郡·区'],
  ['축제 정보를 불러오고 있어요', 'Loading festivals…', 'お祭り情報を読み込み中…', '正在加载节庆信息…'],
  ['맨발길 정보를 불러오고 있어요', 'Loading barefoot trails…', '裸足の道を読み込み中…', '正在加载赤脚步道…'],
  ['장날 정보를 불러오고 있어요', 'Loading market days…', '市の日を読み込み中…', '正在加载集市日…'],
  ['홈', 'Home', 'ホーム', '首页'],
  ['맨발길', 'Barefoot trails', '裸足の道', '赤脚步道'],
  ['장날', 'Markets', '五日市', '五日集'],
  ['캠핑장', 'Campsites', 'キャンプ場', '露营地'],
  ['축제', 'Festivals', 'お祭り', '节庆'],
  ['찜', 'Saved', 'お気に入り', '收藏'],
  ['닫기', 'Close', '閉じる', '关闭'],
  ['후기 모아보기', 'All reviews', 'レビュー一覧', '全部评价'],
  // 홈
  ['오늘은 어디로 마실 갈까요?', 'Where shall we go today?', '今日はどこへお出かけ？', '今天去哪儿逛逛？'],
  ['장 보고, 맨발로 걷고, 축제 즐기고', 'Shop the market, walk barefoot, enjoy festivals', '市場で買い物、裸足で散歩、お祭りを楽しむ', '逛集市、赤脚走、看节庆'],
  ['발길 닿는 곳마다 행복한 하루', 'A happy day wherever you go', '足の向くまま、幸せな一日', '走到哪里都是快乐的一天'],
  ['가까운 곳에 소소한 즐거움이 있어요', 'Small joys are close by', '身近に小さな楽しみがあります', '小确幸就在身边'],
  ['오늘도 가볍게 동네 한 바퀴', 'A light stroll around the neighborhood', '今日も気軽に近所をひとまわり', '今天也轻松绕社区一圈'],
  ['흙 밟고 바람 쐬러 나가 볼까요?', 'Shall we go out and feel the earth?', '土を踏んで風に当たりに行きませんか？', '出去踩踩泥土、吹吹风吧？'],
  ['우리 동네 이야기가 열리는 날', 'A day for local stories', 'まちの物語がひらく日', '社区故事开启的一天'],
  ['장 서는 곳', 'Markets open', '市が立つ所', '开市'],
  ['축제·공연', 'Festivals & shows', 'お祭り・公演', '节庆·演出'],
  ['날씨는 예시예요. 공공데이터 인증키를 연결하면 기상청 예보로 바뀌어요.', 'Sample weather. Connect a public data key to see KMA forecasts.', '天気はサンプルです。公共データの認証キーをつなぐと気象庁の予報になります。', '天气为示例。连接公共数据密钥后将显示气象厅预报。'],
  ['이 날은 장이 서지 않아요. 다른 날짜를 골라 보세요.', 'No markets on this day. Try another date.', 'この日は市が立ちません。別の日を選んでください。', '这天没有集市，请选择其他日期。'],
  ['걸어볼 만한 맨발길', 'Barefoot trails to try', '歩いてみたい裸足の道', '值得一走的赤脚步道'],
  ['전체보기', 'See all', 'すべて見る', '查看全部'],
  ['이 지역 맨발길을 모으는 중이에요.', 'We are still collecting trails here.', 'この地域の裸足の道を集めています。', '正在收集该地区的赤脚步道。'],
  ['다가오는 축제·공연', 'Upcoming festivals & shows', 'これからのお祭り・公演', '即将举行的节庆·演出'],
  ['이 지역 행사를 모으는 중이에요.', 'We are still collecting events here.', 'この地域のイベントを集めています。', '正在收集该地区的活动。'],
  // 날씨
  ['나들이', 'Outing', 'お出かけ', '出游'],
  ['맨발걷기', 'Barefoot walk', '裸足ウォーク', '赤脚走'],
  ['맨발', 'Barefoot', '裸足', '赤脚'],
  ['야외 축제', 'Outdoor festival', '野外祭り', '户外节庆'],
  ['장 구경', 'Market visit', '市場見物', '逛集市'],
  ['좋음', 'Good', '良い', '好'],
  ['보통', 'Fair', '普通', '一般'],
  ['비추천', 'Not ideal', 'おすすめしない', '不推荐'],
  ['나쁨', 'Bad', '悪い', '差'],
  ['매우나쁨', 'Very bad', 'とても悪い', '很差'],
  ['다니기 좋아요', 'Nice for going out', 'お出かけ日和', '适合出行'],
  ['추워요', 'Cold', '寒い', '冷'],
  ['쌀쌀해요', 'Chilly', '肌寒い', '凉'],
  ['더워요', 'Hot', '暑い', '热'],
  ['선선해요', 'Cool', '涼しい', '凉爽'],
  ['걷기 좋은 기온', 'Great for walking', '歩きやすい気温', '适合散步的气温'],
  ['날씨', 'Weather', '天気', '天气'],
  ['비 소식', 'Rain expected', '雨の予報', '有雨'],
  ['눈 소식', 'Snow expected', '雪の予報', '有雪'],
  ['매우 추움', 'Very cold', 'とても寒い', '很冷'],
  ['쌀쌀함', 'Chilly', '肌寒い', '凉'],
  ['폭염', 'Heat wave', '猛暑', '酷热'],
  ['더움', 'Hot', '暑い', '热'],
  ['강풍', 'Strong wind', '強風', '大风'],
  ['바람 셈', 'Windy', '風が強い', '风大'],
  ['땅이 차가움', 'Cold ground', '地面が冷たい', '地面冰冷'],
  ['흙길 질척', 'Muddy path', '土道がぬかるむ', '泥路湿滑'],
  ['흙이 뜨거움', 'Hot ground', '土が熱い', '地面发烫'],
  ['약함', 'light', '弱い', '弱'],
  ['약간 강함', 'moderate', 'やや強い', '较强'],
  ['강함', 'strong', '強い', '强'],
  ['매우 강함', 'very strong', 'とても強い', '很强'],
  ['낮음', 'Low', '低い', '低'],
  ['높음', 'High', '高い', '高'],
  ['매우 높음', 'Very high', 'とても高い', '很高'],
  ['위험', 'Extreme', '危険', '危险'],
  ['맑음', 'Clear', '晴れ', '晴'],
  ['구름많음', 'Mostly cloudy', '曇りがち', '多云'],
  ['흐림', 'Overcast', '曇り', '阴'],
  ['비', 'Rain', '雨', '雨'],
  ['눈', 'Snow', '雪', '雪'],
  ['비/눈', 'Rain/Snow', '雨/雪', '雨夹雪'],
  ['소나기', 'Showers', 'にわか雨', '阵雨'],
  ['미세먼지', 'PM10', 'PM10', 'PM10'],
  ['초미세먼지', 'PM2.5', 'PM2.5', 'PM2.5'],
  ['시간대별 기온·강수·바람 보기', 'Hourly temperature, rain & wind', '時間別の気温・降水・風', '逐时气温·降水·风'],
  ['지금', 'Now', '今', '现在'],
  ['오늘', 'Today', '今日', '今天'],
  ['내일', 'Tomorrow', '明日', '明天'],
  ['날짜 선택', 'Choose date', '日付を選ぶ', '选择日期'],
  // 지역
  ['서울', 'Seoul', 'ソウル', '首尔'], ['인천', 'Incheon', '仁川', '仁川'], ['경기', 'Gyeonggi', '京畿', '京畿'], ['강원', 'Gangwon', '江原', '江原'],
  ['충북', 'Chungbuk', '忠北', '忠北'], ['충남', 'Chungnam', '忠南', '忠南'], ['대전', 'Daejeon', '大田', '大田'], ['세종', 'Sejong', '世宗', '世宗'],
  ['전북', 'Jeonbuk', '全北', '全北'], ['전남·광주', 'Jeonnam·Gwangju', '全南・光州', '全南·光州'], ['대구', 'Daegu', '大邱', '大邱'], ['경북', 'Gyeongbuk', '慶北', '庆北'],
  ['부산', 'Busan', '釜山', '釜山'], ['울산', 'Ulsan', '蔚山', '蔚山'], ['경남', 'Gyeongnam', '慶南', '庆南'], ['제주', 'Jeju', '済州', '济州'],
  ['수원', 'Suwon', '水原', '水原'], ['춘천', 'Chuncheon', '春川', '春川'], ['청주', 'Cheongju', '清州', '清州'], ['홍성', 'Hongseong', '洪城', '洪城'],
  ['전주', 'Jeonju', '全州', '全州'], ['광주', 'Gwangju', '光州', '光州'], ['안동', 'Andong', '安東', '安东'], ['창원', 'Changwon', '昌原', '昌原'],
  ['수도권', 'Capital area', '首都圏', '首都圈'], ['충청', 'Chungcheong', '忠清', '忠清'], ['전라', 'Jeolla', '全羅', '全罗'], ['경상', 'Gyeongsang', '慶尚', '庆尚'],
  // 주차·길찾기
  ['근처 주차장 베스트 3', 'Top 3 nearby parking', '近くの駐車場ベスト3', '附近停车场TOP3'],
  ['· 가깝고 저렴한 곳 위주, 참고만 해 주세요', '· closest and cheapest first, for reference only', '· 近くて安い所を優先、参考程度に', '· 优先近且便宜，仅供参考'],
  ['무료', 'Free', '無料', '免费'],
  ['요금 정보 없음', 'No fee info', '料金情報なし', '无收费信息'],
  ['길찾기', 'Directions', '道案内', '导航'],
  ['카카오맵', 'Kakao Map', 'カカオマップ', 'Kakao地图'],
  ['네이버지도', 'Naver Map', 'NAVER地図', 'Naver地图'],
  ['구글지도', 'Google Maps', 'Googleマップ', '谷歌地图'],
  ['찜하기', 'Save', 'お気に入り', '收藏'],
  ['찜 해제', 'Unsave', 'お気に入り解除', '取消收藏'],
  ['정보 복사', 'Copy info', '情報をコピー', '复制信息'],
  // 맨발길
  ['세족장', 'Foot wash', '足洗い場', '洗脚处'],
  ['지자체 공식', 'Official (local gov.)', '自治体公式', '地方政府官方'],
  ['황토', 'Red clay', '黄土', '黄土'],
  ['흙길', 'Dirt path', '土の道', '土路'],
  ['숲길', 'Forest path', '森の道', '林间路'],
  ['모래', 'Sand', '砂', '沙'],
  ['갯벌', 'Mudflat', '干潟', '滩涂'],
  ['실내', 'Indoor', '屋内', '室内'],
  ['마사토', 'Granite soil', 'まさ土', '风化花岗土'],
  ['바다·갯벌', 'Sea & mudflat', '海・干潟', '海边·滩涂'],
  ['세족장 있음', 'Has foot wash', '足洗い場あり', '有洗脚处'],
  ['오늘 걷기 좋은 곳', 'Good for walking today', '今日歩きやすい所', '今天适合走的地方'],
  ['맨발걷기 길', 'Barefoot walking trails', '裸足ウォークの道', '赤脚步道'],
  ['바다 선택', 'Choose sea', '海を選ぶ', '选择海域'],
  ['조건에 맞는 길이 없어요.', 'No trails match.', '条件に合う道がありません。', '没有符合条件的步道。'],
  ['서해', 'West Sea', '西海', '西海'], ['남해', 'South Sea', '南海', '南海'], ['동해', 'East Sea', '東海', '东海'],
  ['서해 (7물때식)', 'West Sea (7-day tide count)', '西海(7潮式)', '西海(7潮制)'],
  ['남해 (8물때식)', 'South Sea (8-day tide count)', '南海(8潮式)', '南海(8潮制)'],
  ['동해 (8물때식)', 'East Sea (8-day tide count)', '東海(8潮式)', '东海(8潮制)'],
  ['물때', 'Tides', '潮汐', '潮汐'],
  ['이달의 물때', 'Tides this month', '今月の潮汐', '本月潮汐'],
  ['조금', 'Neap tide', '小潮', '小潮'],
  ['무시', 'Musi (slack)', '若潮', '平潮'],
  ['한조금', 'Day after neap', '長潮', '小潮次日'],
  ['만조', 'High', '満潮', '满潮'],
  ['간조', 'Low', '干潮', '干潮'],
  // 장날·캠핑·축제 목록
  ['장날 달력', 'Market calendar', '市の日カレンダー', '集市日历'],
  ['시장 이름, 지역, 품목 검색 (예: 정선, 순대)', 'Search market, area, goods', '市場名・地域・品目で検索', '搜索集市名、地区、商品'],
  ['장 검색', 'Search markets', '市場を検索', '搜索集市'],
  ['이 날은 열리는 장이 없어요.', 'No markets open this day.', 'この日に開く市はありません。', '这天没有开市的集市。'],
  ['다른 날 열리는 장', 'Markets on other days', 'ほかの日に開く市', '其他日子开市的集市'],
  ['찾는 장이 없어요.', 'No markets found.', '見つかりません。', '没有找到集市。'],
  ['캠핑장 이름, 지역 검색 (예: 글램핑, 춘천)', 'Search campsite or area', 'キャンプ場名・地域で検索', '搜索露营地或地区'],
  ['캠핑장 검색', 'Search campsites', 'キャンプ場を検索', '搜索露营地'],
  ['이 지역 캠핑장을 모으는 중이에요.', 'We are still collecting campsites here.', 'この地域のキャンプ場を集めています。', '正在收集该地区的露营地。'],
  ['30일 안', 'Next 30 days', '30日以内', '30天内'],
  ['이번 주말', 'This weekend', '今週末', '本周末'],
  ['작년 기록 있음', 'Has last year’s record', '昨年の記録あり', '有去年记录'],
  ['아이와 함께', 'Kid-friendly', '子ども連れOK', '适合亲子'],
  ['조건에 맞는 행사가 없어요.', 'No events match.', '条件に合うイベントがありません。', '没有符合条件的活动。'],
  // 캠핑장 종류·시설
  ['일반야영장', 'Campground', '一般キャンプ場', '普通露营地'], ['자동차야영장', 'Auto camping', 'オートキャンプ場', '汽车露营地'],
  ['카라반', 'Caravan', 'キャラバン', '房车'], ['글램핑', 'Glamping', 'グランピング', '豪华露营'], ['캠프닉', 'Day camping', 'デイキャンプ', '日间露营'],
  ['오토캠핑장', 'Auto camping', 'オートキャンプ場', '汽车露营地'],
  ['침대', 'Bed', 'ベッド', '床'], ['에어컨', 'A/C', 'エアコン', '空调'], ['냉장고', 'Fridge', '冷蔵庫', '冰箱'], ['유무선인터넷', 'Internet', 'インターネット', '网络'],
  ['난방기구', 'Heater', '暖房', '暖气'], ['취사도구', 'Cookware', '調理器具', '炊具'], ['내부화장실', 'Private toilet', '室内トイレ', '室内卫生间'], ['내부샤워실', 'Private shower', '室内シャワー', '室内淋浴'],
  ['해변', 'Beach', '海辺', '海滩'], ['산', 'Mountain', '山', '山'], ['숲', 'Forest', '森', '森林'], ['도심', 'City', '都心', '城市'], ['섬', 'Island', '島', '岛'], ['강', 'River', '川', '江'], ['계곡', 'Valley', '渓谷', '溪谷'],
  ['불가능', 'Not allowed', '不可', '不可'], ['가능', 'Allowed', '可', '可以'], ['가능(소형견)', 'Small dogs OK', '小型犬可', '可带小型犬'],
  // 설정·찜
  ['⚙ 설정', '⚙ Settings', '⚙ 設定', '⚙ 设置'],
  ['화면 테마', 'Theme', '画面テーマ', '主题'],
  ['자동', 'Auto', '自動', '自动'], ['밝게', 'Light', 'ライト', '浅色'], ['어둡게', 'Dark', 'ダーク', '深色'],
  ['언어', 'Language', '言語', '语言'],
  ['닉네임', 'Nickname', 'ニックネーム', '昵称'],
  ['설정 안 함', 'Not set', '未設定', '未设置'],
  ['변경', 'Change', '変更', '修改'],
  ['아침 날씨 요약 알림', 'Morning weather alert', '朝の天気まとめ通知', '早间天气提醒'],
  ['끄기', 'Turn off', 'オフ', '关闭'],
  ['매일 아침 받기', 'Get it every morning', '毎朝受け取る', '每天早上接收'],
  ['앱으로 설치', 'Install as app', 'アプリとしてインストール', '安装为应用'],
  ['설치 방법 보기', 'How to install', 'インストール方法', '安装方法'],
  ['홈 화면에 추가', 'Add to home screen', 'ホーム画面に追加', '添加到主屏幕'],
  ['개인정보 처리방침', 'Privacy policy', 'プライバシーポリシー', '隐私政策'],
  ['보기', 'View', '見る', '查看'],
  ['장소의 토론방에서 "새 글 알림 받기"를 누르면 여기 체크리스트에 모여요.', 'Tap "Get new post alerts" in a place’s board and it will appear here.', '各場所の掲示板で「新着通知を受け取る」を押すと、ここに集まります。', '在地点讨论区点击“接收新帖提醒”，就会汇集到这里。'],
  ['찜한 마실', 'Saved places', 'お気に入り', '我的收藏'],
  ['마음에 드는 장, 길, 축제에 하트를 눌러 두면 여기에 모여요.', 'Tap the heart on markets, trails and festivals to collect them here.', '気になる市・道・お祭りのハートを押すと、ここに集まります。', '给喜欢的集市、步道、节庆点爱心，就会汇集到这里。'],
  ['로그인하면 무엇이 저장되나요?', 'What is stored when I log in?', 'ログインすると何が保存されますか？', '登录后会保存什么？'],
  ['구글 계정 고유번호를 알아볼 수 없게 바꾼 값과 찜 목록만 저장해요.', 'Only an unreadable hash of your Google account ID and your saved list are stored.', 'Googleアカウント固有番号を識別できない形に変えた値とお気に入りだけを保存します。', '仅保存经不可识别处理的谷歌账号编号和收藏列表。'],
  ['이메일·이름·사진·IP 주소는 저장하지 않아요.', 'Email, name, photo and IP address are not stored.', 'メール・名前・写真・IPアドレスは保存しません。', '不保存邮箱、姓名、照片和IP地址。'],
  ['회원 탈퇴를 누르면 서버에 있는 정보가 바로 지워져요.', 'Deleting your account erases server data immediately.', '退会すると、サーバーの情報はすぐに消えます。', '注销后，服务器上的信息会立即删除。'],
  ['개인정보 처리방침 전체 보기', 'Read the full privacy policy', 'プライバシーポリシー全文', '查看完整隐私政策'],
  ['찜은 이 기기에 저장돼요', 'Saved items stay on this device', 'お気に入りはこの端末に保存されます', '收藏保存在本设备上'],
  ['브라우저 기록(사이트 데이터)을 지우거나 기기를 바꾸면 찜이 사라질 수 있어요.', 'Clearing site data or changing devices may remove them.', 'サイトデータを消したり端末を変えると消えることがあります。', '清除网站数据或更换设备后可能会丢失。'],
  ['구글 계정으로 로그인했어요', 'Logged in with Google', 'Googleでログイン中', '已用谷歌账号登录'],
  ['로그아웃', 'Log out', 'ログアウト', '退出登录'],
  ['회원 탈퇴', 'Delete account', '退会', '注销账号'],
  ['찜이 사라지지 않게 하려면 로그인하세요', 'Log in to keep your saved places', 'お気に入りを残すにはログイン', '登录以保留收藏'],
  ['위 내용과', 'I agree to the above and the', '上記の内容と', '我同意上述内容和'],
  ['에 동의해요', '', 'に同意します', ''],
  ['구글 로그인을 불러오지 못했어요.', 'Could not load Google login.', 'Googleログインを読み込めませんでした。', '无法加载谷歌登录。'],
  // 토스트·안내
  ['설치했어요', 'Installed', 'インストールしました', '已安装'],
  ['공유 버튼(⬆) → "홈 화면에 추가"를 눌러 주세요', 'Tap Share (⬆) → "Add to Home Screen"', '共有ボタン(⬆) →「ホーム画面に追加」を押してください', '点击分享(⬆) →“添加到主屏幕”'],
  ['이 브라우저 메뉴에서 "홈 화면에 추가"를 찾아 주세요', 'Find "Add to Home screen" in your browser menu', 'ブラウザのメニューで「ホーム画面に追加」を探してください', '请在浏览器菜单中找到“添加到主屏幕”'],
  ['글 쓸 때 쓸 닉네임을 입력해 주세요', 'Enter a nickname for your posts', '投稿に使うニックネームを入力してください', '请输入发帖用的昵称'],
  ['닉네임을 저장했어요', 'Nickname saved', 'ニックネームを保存しました', '昵称已保存'],
  ['알림 기능을 준비 중이에요', 'Alerts are not ready yet', '通知機能を準備中です', '提醒功能准备中'],
  ['아침 요약 알림을 껐어요', 'Morning alert turned off', '朝の通知をオフにしました', '已关闭早间提醒'],
  ['상단에서 지역을 먼저 골라 주세요', 'Choose a region at the top first', '上で地域を先に選んでください', '请先在顶部选择地区'],
  ['알림 권한을 허용해야 받을 수 있어요', 'Allow notifications to receive alerts', '通知を許可すると受け取れます', '需允许通知权限才能接收'],
  ['알림을 설정하지 못했어요', 'Could not set up alerts', '通知を設定できませんでした', '无法设置提醒'],
  ['전국은 지역 요약이 없어 알림을 껐어요', 'No summary for All Korea, so the alert was turned off', '全国には地域まとめがないため通知をオフにしました', '全国没有地区摘要，已关闭提醒'],
  ['로그인하는 중…', 'Logging in…', 'ログイン中…', '正在登录…'],
  ['로그인하지 못했어요', 'Could not log in', 'ログインできませんでした', '登录失败'],
  ['가입했어요. 이제 어느 기기에서든 내 찜이 보여요', 'Signed up. Your saved places now follow you on any device', '登録しました。どの端末でもお気に入りが見られます', '注册成功，任何设备都能看到收藏'],
  ['로그인했어요', 'Logged in', 'ログインしました', '已登录'],
  ['이 브라우저는 알림을 지원하지 않아요', 'This browser does not support notifications', 'このブラウザは通知に対応していません', '此浏览器不支持通知'],
  ['이 글 알림을 껐어요', 'Alerts turned off for this place', 'この場所の通知をオフにしました', '已关闭此处的提醒'],
  ['이 글에 새 글이 올라오면 알려드릴게요', 'We will notify you about new posts here', '新しい投稿があればお知らせします', '有新帖时会通知你'],
  ['로그아웃했어요. 이 기기의 찜은 그대로 남아요', 'Logged out. Saved items on this device remain', 'ログアウトしました。この端末のお気に入りは残ります', '已退出，本设备的收藏仍保留'],
  ['탈퇴하면 서버에 저장된 내 찜과 로그인 정보가 바로 지워져요. 이 기기의 찜은 남아요. 탈퇴할까요?', 'Your saved list and login data on the server will be deleted immediately. Items on this device remain. Delete account?', '退会するとサーバーのお気に入りとログイン情報がすぐ消えます。この端末のお気に入りは残ります。退会しますか？', '注销后服务器上的收藏和登录信息会立即删除，本设备的收藏保留。确定注销吗？'],
  ['탈퇴했어요', 'Account deleted', '退会しました', '已注销'],
  ['탈퇴하지 못했어요. 잠시 후 다시 해 주세요', 'Could not delete. Please try again later', '退会できませんでした。しばらくしてからお試しください', '注销失败，请稍后再试'],
  ['신고했어요', 'Reported', '通報しました', '已举报'],
  ['신고하지 못했어요', 'Could not report', '通報できませんでした', '举报失败'],
  ['찜했어요', 'Saved', 'お気に入りに追加しました', '已收藏'],
  ['기록을 지우면 사라질 수 있어요. 찜 탭에서 로그인하면 보관돼요', 'Clearing data may remove it. Log in on the Saved tab to keep it', 'データを消すと消えることがあります。お気に入りタブでログインすると保存されます', '清除数据可能会丢失，在收藏页登录即可保留'],
  ['찜을 해제했어요', 'Removed from saved', 'お気に入りを解除しました', '已取消收藏'],
  ['복사했어요', 'Copied', 'コピーしました', '已复制'],
  ['복사할 수 없어요', 'Cannot copy', 'コピーできません', '无法复制'],
  // 서버 응답
  ['이미 신고했어요.', 'Already reported.', 'すでに通報しました。', '已经举报过了。'],
  ['신고했어요. 관리자가 확인할게요.', 'Reported. An admin will review it.', '通報しました。管理者が確認します。', '已举报，管理员会处理。'],
  ['찾을 수 없어요.', 'Not found.', '見つかりません。', '找不到。'],
  ['잠시 후에 다시 올려 주세요.', 'Please wait a moment before posting again.', 'しばらくしてから投稿してください。', '请稍后再发布。'],
  ['관리자에게만 전달했어요.', 'Sent to the admin only.', '管理者だけに送りました。', '已仅发送给管理员。'],
  ['후기를 올렸어요.', 'Review posted.', 'レビューを投稿しました。', '评价已发布。'],
  ['고마워요! 관리자가 확인한 뒤 반영할게요.', 'Thank you! It will be applied after admin review.', 'ありがとう！管理者が確認して反映します。', '谢谢！管理员确认后会更新。'],
  ['올렸어요.', 'Posted.', '投稿しました。', '已发布。'],
  ['올렸어요', 'Posted', '投稿しました', '已发布'],
  ['공공데이터와 일치해서 바로 올렸어요.', 'Matches public data, so it was posted right away.', '公共データと一致したのですぐ掲載しました。', '与公共数据一致，已直接发布。'],
  ['올렸어요. 확인 전까지 주민 제보로 표시돼요.', 'Posted. It shows as a resident tip until verified.', '投稿しました。確認まで住民情報として表示されます。', '已发布，确认前显示为居民报料。'],
  ['닉네임을 적어 주세요.', 'Please enter a nickname.', 'ニックネームを入力してください。', '请输入昵称。'],
  ['내용이나 사진을 넣어 주세요.', 'Please add text or a photo.', '内容か写真を入れてください。', '请填写内容或添加照片。'],
  ['욕설이나 비방 표현은 올릴 수 없어요.', 'Profanity or abuse cannot be posted.', '悪口や誹謗は投稿できません。', '不能发布脏话或诽谤内容。'],
  ['후기에는 링크를 넣을 수 없어요.', 'Links are not allowed in reviews.', 'レビューにリンクは入れられません。', '评价中不能包含链接。'],
  ['글에는 링크를 넣을 수 없어요.', 'Links are not allowed in posts.', '投稿にリンクは入れられません。', '帖子中不能包含链接。'],
  ['비밀번호는 4자리 이상으로 적어 주세요.', 'Password must be at least 4 characters.', 'パスワードは4桁以上にしてください。', '密码至少4位。'],
  ['비밀번호가 맞지 않아요.', 'Wrong password.', 'パスワードが違います。', '密码不正确。'],
  ['잠시 후 다시 시도해 주세요.', 'Please try again later.', 'しばらくしてから再度お試しください。', '请稍后再试。'],
  ['내용을 적어 주세요.', 'Please enter some text.', '内容を入力してください。', '请填写内容。'],
  ['종류, 이름, 위치, 닉네임을 모두 적어 주세요.', 'Please fill in type, name, location and nickname.', '種類・名前・場所・ニックネームをすべて入力してください。', '请填写类型、名称、位置和昵称。'],
  ['다시 로그인해 주세요.', 'Please log in again.', 'もう一度ログインしてください。', '请重新登录。'],
  ['구글 로그인을 확인하지 못했어요.', 'Could not verify Google login.', 'Googleログインを確認できませんでした。', '无法验证谷歌登录。'],
  ['탈퇴했어요. 저장된 정보를 모두 지웠어요.', 'Account deleted. All stored data was erased.', '退会しました。保存された情報をすべて消しました。', '已注销，所有保存的信息已删除。'],
  ['알 수 없는 요청', 'Unknown request', '不明なリクエスト', '未知请求'],
  ['잘못된 요청', 'Bad request', '不正なリクエスト', '错误请求'],
  // 후기·토론
  ['VPN 의심', 'Possible VPN', 'VPNの疑い', '疑似VPN'],
  ['접속한 나라와 기기 설정(시간대·언어)이 서로 달라요. VPN이나 해외 우회 접속일 수 있어요.', 'The access country and device settings (time zone/language) differ. This may be a VPN.', '接続国と端末設定(タイムゾーン・言語)が異なります。VPNの可能性があります。', '访问国家与设备设置(时区·语言)不一致，可能使用了VPN。'],
  ['신고', 'Report', '通報', '举报'],
  ['후기 기능을 준비하고 있어요.', 'Reviews are coming soon.', 'レビュー機能を準備中です。', '评价功能准备中。'],
  ['아직 후기가 없어요. 첫 후기를 남겨 주세요.', 'No reviews yet. Be the first!', 'まだレビューがありません。最初のレビューをどうぞ。', '还没有评价，来写第一条吧。'],
  ['방문 후기', 'Visitor reviews', '訪問レビュー', '游客评价'],
  ['후기 쓰기 (사진 가능)', 'Write a review (photos OK)', 'レビューを書く(写真可)', '写评价(可附照片)'],
  ['후기 쓰기', 'Write a review', 'レビューを書く', '写评价'],
  ['수정', 'Edit', '編集', '编辑'],
  ['삭제', 'Delete', '削除', '删除'],
  ['토론방 기능을 준비하고 있어요.', 'The board is coming soon.', '掲示板を準備中です。', '讨论区准备中。'],
  ['아직 글이 없어요. 다녀온 분들과 이야기를 나눠 보세요.', 'No posts yet. Start a conversation with other visitors.', 'まだ投稿がありません。訪れた人と話してみましょう。', '还没有帖子，和去过的人聊聊吧。'],
  ['알림 끄기', 'Turn off alerts', '通知をオフ', '关闭提醒'],
  ['새 글 알림 받기', 'Get new post alerts', '新着通知を受け取る', '接收新帖提醒'],
  ['토론방', 'Discussion board', '掲示板', '讨论区'],
  ['글쓰기', 'Write a post', '投稿する', '发帖'],
  ['토론방 글쓰기', 'New post', '掲示板に投稿', '发表帖子'],
  ['비밀번호 (나중에 수정·삭제할 때 필요해요)', 'Password (needed to edit or delete later)', 'パスワード(後で編集・削除するときに必要)', '密码(以后编辑·删除时需要)'],
  ['숫자 4자리 이상', '4+ digits', '4桁以上の数字', '4位以上数字'],
  ['내용', 'Content', '内容', '内容'],
  ['같이 다녀올 사람 구하기, 오늘 분위기, 팁 공유 등', 'Find company, today’s vibe, tips…', '同行者募集、今日の様子、ヒントなど', '找同伴、今日氛围、分享小贴士等'],
  ['글을 올릴 때 넣은 비밀번호를 입력해 주세요.', 'Enter the password you used when posting.', '投稿時のパスワードを入力してください。', '请输入发帖时设置的密码。'],
  ['내용을 고쳐 주세요.', 'Edit your post.', '内容を修正してください。', '请修改内容。'],
  ['수정하지 못했어요.', 'Could not edit.', '編集できませんでした。', '编辑失败。'],
  ['수정했어요', 'Edited', '編集しました', '已编辑'],
  ['이 글을 삭제할까요?', 'Delete this post?', 'この投稿を削除しますか？', '删除这条帖子吗？'],
  ['삭제하지 못했어요.', 'Could not delete.', '削除できませんでした。', '删除失败。'],
  ['삭제했어요', 'Deleted', '削除しました', '已删除'],
  ['정렬', 'Sort', '並び替え', '排序'],
  ['최신순', 'Newest', '新しい順', '最新'],
  ['별점 높은순', 'Highest rated', '評価の高い順', '评分从高到低'],
  ['별점 낮은순', 'Lowest rated', '評価の低い順', '评分从低到高'],
  ['사진 있는 후기', 'With photos', '写真付き', '有照片'],
  ['한 쪽에', 'Per page', '1ページに', '每页'],
  ['개', '', '件', '条'],
  ['한 쪽에 보일 후기 수', 'Reviews per page', '1ページの件数', '每页评价数'],
  ['보여 줄 후기가 없어요.', 'No reviews to show.', '表示するレビューがありません。', '没有可显示的评价。'],
  ['후기 쪽 넘기기', 'Review pages', 'レビューのページ', '评价翻页'],
  ['이전 쪽', 'Previous page', '前のページ', '上一页'],
  ['다음 쪽', 'Next page', '次のページ', '下一页'],
  ['옆으로 밀어서 넘길 수 있어요', 'Swipe to turn pages', '横にスワイプでめくれます', '左右滑动可翻页'],
  ['기사', 'News', '記事', '新闻'],
  ['공식·구청/동사무소', 'Official / district office', '公式・区役所', '官方·区政府'],
  ['블로그 후기', 'Blog review', 'ブログ', '博客'],
  ['행사 업체', 'Event company', 'イベント会社', '活动公司'],
  ['유튜버 영상', 'YouTube video', 'YouTube動画', 'YouTube视频'],
  ['더 알아보기', 'Learn more', 'もっと知る', '了解更多'],
  ['확인됨', 'Verified', '確認済み', '已确认'],
  ['확인 전', 'Unverified', '未確認', '未确认'],
  ['확인 대기', 'Pending review', '確認待ち', '待确认'],
  ['공공데이터 일치', 'Matches public data', '公共データと一致', '与公共数据一致'],
  ['반려', 'Rejected', '却下', '已驳回'],
  ['주민 제보', 'Resident tip', '住民情報', '居民报料'],
  ['제보자가 단 출처', 'Source given by the reporter', '投稿者が付けた出典', '报料人提供的出处'],
  ["실제로 가 보셨나요? 다른 주민 2명이 확인하면 '확인됨'으로 바뀌어요.", "Been there? It becomes Verified once 2 other locals confirm it.", "実際に行きましたか？他の住民2人が確認すると「確認済み」になります。", "去过吗？另外2位居民确认后会变为“已确认”。"],
  ["👍 저도 확인했어요", "👍 I can confirm", "👍 私も確認しました", "👍 我也确认过"],
  ["📍 지금 있는 곳 좌표 넣기", "📍 Use my current location", "📍 現在地の座標を入れる", "📍 使用当前位置"],
  ["위치 찾는 중…", "Finding your location…", "位置を取得中…", "正在获取位置…"],
  ["위치를 가져오지 못했어요.", "Couldn't get your location.", "位置を取得できませんでした。", "无法获取位置。"],
  ["위치를 넣었어요. 지도와 주변 주차장 안내에 쓰여요.", "Location added. Used for maps and nearby parking.", "位置を入れました。地図と周辺駐車場の案内に使われます。", "已添加位置，将用于地图和附近停车场信息。"],
  ["올리면 바로 목록에 추가돼요. 공공데이터와 이름이 맞거나 다른 주민 2명이 확인하면 '확인됨', 그 전에는 '확인 전'으로 다른 색으로 표시돼요. 잘못된 제보는 신고 2건이면 숨겨져요.", "It's added to the list right away. It shows as Verified if the name matches public data or 2 other locals confirm it; until then it shows as Unverified in a different color. Wrong posts are hidden after 2 reports.", "投稿するとすぐ一覧に追加されます。公共データと名前が一致するか、他の住民2人が確認すると「確認済み」、それまでは「未確認」として別の色で表示されます。誤った投稿は通報2件で非表示になります。", "提交后会立即加入列表。名称与公共数据一致或另有2位居民确认后显示“已确认”，此前以不同颜色显示“未确认”。错误信息被举报2次后会隐藏。"],
  ["우리 동네에 숨은 장터·맨발길·축제가 있나요?", "Know a hidden market, barefoot trail or festival nearby?", "近所に隠れた市場・裸足の道・お祭りはありますか？", "身边有不为人知的集市、赤脚步道或节庆吗？"],
  ["알려 주시면 바로 목록에 올라가요.", "Tell us and it'll be added to the list right away.", "教えていただくとすぐ一覧に載ります。", "告诉我们，就会立即加入列表。"],
  ["확인했어요. 고마워요!", "Confirmed. Thank you!", "確認しました。ありがとうございます！", "已确认，谢谢！"],
  ["이미 확인했어요.", "You already confirmed this.", "すでに確認済みです。", "您已经确认过了。"],
  ["직접 올린 제보는 확인할 수 없어요.", "You can't confirm your own post.", "自分の投稿は確認できません。", "不能确认自己提交的信息。"],
  ["확인하지 못했어요", "Couldn't confirm", "確認できませんでした", "未能确认"],
  ["주민 확인", "Confirmed by locals", "住民が確認", "居民已确认"],
  ["최신 자료를 불러오는 중이에요…", "Loading the latest data…", "最新データを読み込み中です…", "正在加载最新数据…"],
  ["이미 다른 분이 쓰는 닉네임이에요. 다른 이름을 골라 주세요.", "That nickname is already taken. Please choose another.", "このニックネームは既に使われています。別の名前を選んでください。", "该昵称已被使用，请换一个。"],
  ["운영자용이라 쓸 수 없는 닉네임이에요. 다른 이름을 골라 주세요.", "That nickname is reserved for the operator. Please choose another.", "運営者用のため使えないニックネームです。別の名前を選んでください。", "该昵称为运营者保留，请换一个。"],
  ["닉네임은 한 사람당 5개까지 쓸 수 있어요. 쓰던 닉네임을 써 주세요.", "You can use up to 5 nicknames. Please use one you already have.", "ニックネームは1人5つまでです。使っていたものをお使いください。", "每人最多可用5个昵称，请使用已有的昵称。"],
  ["쓸 수 없는 닉네임이에요.", "That nickname can't be used.", "使えないニックネームです。", "该昵称不可用。"],
  ["© 2026 동네마실 · 만든 사람: 동네마실 운영자", "© 2026 Dongne Masil · Made by the Dongne Masil team", "© 2026 トンネマシル · 制作：トンネマシル運営者", "© 2026 东内漫步 · 制作：东内漫步运营者"],
  ["서비스 화면·그림·문구의 무단 복제와 배포를 금지해요. 공공데이터는 각 기관의 이용 조건을 따라요.", "Copying or redistributing the app’s screens, illustrations or text is not allowed. Public data follows each provider’s terms.", "画面・イラスト・文章の無断複製・配布を禁じます。公共データは各機関の利用条件に従います。", "禁止擅自复制或传播本服务的界面、插图和文字。公共数据遵循各提供机构的使用条件。"],
  ["장날 끝자리를 적어 주세요 (예: 2·7)", "Enter the market days (e.g. 2·7)", "市の日の下一桁を入れてください（例：2·7）", "请输入集市日的尾数（例：2·7）"],
  ["종료일이 시작일보다 빨라요.", "The end date is before the start date.", "終了日が開始日より前です。", "结束日期早于开始日期。"],
  ["날짜를 다시 확인해 주세요.", "Please check the dates again.", "日付をもう一度確認してください。", "请再次确认日期。"],
  ["공연", "Performances", "公演", "演出"],
  ["공연 정보", "Performance info", "公演情報", "演出信息"],
  ["공연 정보·예매 안내 (KOPIS)", "Performance info & tickets (KOPIS)", "公演情報・チケット案内（KOPIS）", "演出信息与购票（KOPIS）"],
  ["자세한 내용은 아래 공연 정보에서 확인하세요.", "See the performance info below for details.", "詳しくは下の公演情報をご覧ください。", "详情请查看下方演出信息。"],
  ["연극", "Theater", "演劇", "话剧"],
  ["뮤지컬", "Musical", "ミュージカル", "音乐剧"],
  ["대중음악", "Pop music", "ポップス", "流行音乐"],
  ["서양음악(클래식)", "Classical music", "クラシック", "古典音乐"],
  ["한국음악(국악)", "Korean traditional music", "韓国伝統音楽", "韩国传统音乐"],
  ["무용(서양/한국무용)", "Dance", "舞踊", "舞蹈"],
  ["대중무용", "Popular dance", "ダンス", "流行舞蹈"],
  ["서커스/마술", "Circus & magic", "サーカス・マジック", "马戏与魔术"],
  ["복합", "Mixed genre", "複合", "综合"],
  ['잘못된 정보 신고', 'Report wrong info', '誤った情報を通報', '举报错误信息'],
  ['주차', 'Parking', '駐車', '停车'],
  ['먹거리', 'Food', '食べ物', '美食'],
  ['부드러움', 'Soft', '柔らかい', '柔软'], ['촉촉함', 'Moist', 'しっとり', '湿润'], ['질척함', 'Muddy', 'ぬかるみ', '泥泞'], ['딱딱함', 'Hard', '硬い', '坚硬'],
  ['반질반질 미끄러움', 'Slippery', 'つるつる滑る', '光滑易滑'], ['돌·모래 섞임', 'Stones & sand', '石・砂まじり', '夹杂石子沙子'], ['낙엽 많음', 'Many leaves', '落ち葉が多い', '落叶多'],
  ['얼었음', 'Frozen', '凍っている', '结冰'], ['공사 중', 'Under construction', '工事中', '施工中'],
  ['편함', 'Easy', '便利', '方便'], ['불편', 'Hard', '不便', '不方便'], ['맛있음', 'Tasty', 'おいしい', '好吃'], ['아쉬움', 'So-so', 'いまいち', '一般般'],
  ['사진 (최대 3장)', 'Photos (up to 3)', '写真(最大3枚)', '照片(最多3张)'],
  ['취소', 'Cancel', 'キャンセル', '取消'],
  ['올리기', 'Post', '投稿', '发布'],
  ['별점', 'Rating', '評価', '评分'],
  ['만족도 (별점)', 'Satisfaction (stars)', '満足度(星)', '满意度(星级)'],
  ['오늘 길 상태', 'Trail condition today', '今日の道の状態', '今日路况'],
  ['길 상태, 세족장, 주차, 사람 많은 시간 등', 'Trail condition, foot wash, parking, busy hours…', '道の状態、足洗い場、駐車、混む時間など', '路况、洗脚处、停车、人多时段等'],
  ['분위기, 먹거리, 주차, 가격 등', 'Atmosphere, food, parking, prices…', '雰囲気、食べ物、駐車、価格など', '氛围、美食、停车、价格等'],
  ['공개 여부', 'Visibility', '公開設定', '公开设置'],
  ['공개 후기', 'Public review', '公開レビュー', '公开评价'],
  ['비공개 (관리자에게만)', 'Private (admin only)', '非公開(管理者のみ)', '不公开(仅管理员)'],
  ['주민이 알려 준 최신 정보', 'Latest info from residents', '住民が教えてくれた最新情報', '居民提供的最新信息'],
  ['시간·정보가 달라요? 사진 찍어 알려 주기', 'Info out of date? Send us a photo', '時間・情報が違う？写真で知らせる', '信息有误？拍照告诉我们'],
  ['운영시간', 'Hours', '営業時間', '营业时间'], ['휴무일', 'Closed days', '定休日', '休息日'], ['위치', 'Location', '場所', '位置'], ['기타', 'Other', 'その他', '其他'],
  ['이용요금', 'Fees', '利用料金', '费用'], ['운영기간', 'Season', '営業期間', '营业期间'], ['시설', 'Facilities', '施設', '设施'], ['예약방법', 'Booking', '予約方法', '预订方式'], ['기간', 'Dates', '期間', '期间'],
  ['정보 고쳐 주기', 'Correct info', '情報を直す', '更正信息'],
  ['안내판·현수막·공지문을 사진으로 찍어 올려 주세요. 관리자가 확인한 뒤 이 곳 정보에 반영해요.', 'Upload a photo of a sign, banner or notice. An admin will check and update this place.', '案内板・横断幕・掲示を写真で送ってください。管理者が確認して反映します。', '请上传指示牌、横幅或公告的照片，管理员确认后会更新。'],
  ['무엇이 다른가요?', 'What is different?', '何が違いますか？', '哪里不一样？'],
  ['바른 내용', 'Correct info', '正しい内容', '正确内容'],
  ['예: 운영시간 오전 6시~오후 10시, 세족장은 11월~3월 운영 안 함', 'e.g. Open 6am–10pm, foot wash closed Nov–Mar', '例: 営業 6時〜22時、足洗い場は11〜3月休止', '例：营业 6点~22点，洗脚处11~3月停用'],
  ['장날 (끝자리)', 'Market days (last digit)', '市の日(末尾の数字)', '集市日(尾数)'],
  ['예: 2·7', 'e.g. 2·7', '例: 2・7', '例：2·7'],
  ['시작일', 'Start date', '開始日', '开始日期'], ['종료일', 'End date', '終了日', '结束日期'],
  ['구분 (예: 글램핑, 카라반, 일반야영장)', 'Type (e.g. glamping, caravan, campground)', '種類(例: グランピング、キャラバン)', '类型(例：豪华露营、房车)'],
  ['예: 글램핑', 'e.g. Glamping', '例: グランピング', '例：豪华露营'],
  ['이용요금 (선택)', 'Fee (optional)', '料金(任意)', '费用(选填)'],
  ['예: 1박 5만원~', 'e.g. from ₩50,000/night', '例: 1泊5万ウォン〜', '例：每晚5万韩元起'],
  ['바닥', 'Surface', '路面', '路面'],
  ['세족장이 있어요', 'Has a foot wash', '足洗い場があります', '有洗脚处'],
  ['이름', 'Name', '名前', '名称'],
  ['예: OO5일장', 'e.g. OO Market', '例: OO五日市', '例：OO五日集'], ['예: OO공원 황톳길', 'e.g. OO Park clay trail', '例: OO公園 黄土の道', '例：OO公园黄土路'],
  ['예: OO오토캠핑장', 'e.g. OO Auto Camp', '例: OOオートキャンプ場', '例：OO汽车露营地'], ['예: OO벚꽃축제', 'e.g. OO Cherry Blossom Festival', '例: OO桜まつり', '例：OO樱花节'],
  ['위치 (주소)', 'Location (address)', '場所(住所)', '位置(地址)'],
  ['예: 경기 양평군 양평읍 ...', 'e.g. Yangpyeong-eup, Yangpyeong-gun, Gyeonggi …', '例: 京畿道 楊平郡 …', '例：京畿道杨平郡…'],
  ['설명', 'Description', '説明', '说明'],
  ['출처 링크 (구청 공지, 기사 등 · 선택)', 'Source link (notice, article · optional)', '出典リンク(区の告知・記事など・任意)', '出处链接(公告、新闻等·选填)'],
  ['닉네임 (올린 사람으로 표시)', 'Nickname (shown as poster)', 'ニックネーム(投稿者として表示)', '昵称(显示为发布者)'],
  ["공공데이터와 이름이 맞으면 바로 '확인됨'으로, 아니면 '확인 전'으로 다른 색으로 표시돼요.", 'If the name matches public data it shows as Verified; otherwise as Unverified in a different color.', '公共データと名前が一致すれば「確認済み」、違えば「未確認」として別の色で表示されます。', '名称与公共数据一致则显示“已确认”，否则以不同颜色显示“未确认”。'],
  ['사진 줄이는 중…', 'Resizing photos…', '写真を縮小中…', '正在压缩照片…'],
  ['올리는 중…', 'Posting…', '投稿中…', '正在发布…'],
  ['사진이나 바른 내용을 넣어 주세요.', 'Please add a photo or the correct info.', '写真か正しい内容を入れてください。', '请添加照片或正确内容。'],
  ['이름과 위치를 적어 주세요.', 'Please enter name and location.', '名前と場所を入力してください。', '请填写名称和位置。'],
  ['시작일을 골라 주세요.', 'Please choose a start date.', '開始日を選んでください。', '请选择开始日期。'],
  ['올리지 못했어요.', 'Could not post.', '投稿できませんでした。', '发布失败。'],
  ['올리지 못했어요. 잠시 후 다시 해 주세요.', 'Could not post. Please try again later.', '投稿できませんでした。しばらくしてからお試しください。', '发布失败，请稍后再试。'],
  // 상세 시트
  ['5일장', 'Five-day market', '五日市', '五日集'],
  ['다음 장', 'Next market', '次の市', '下次开市'],
  ['있음', 'Yes', 'あり', '有'], ['없음', 'No', 'なし', '无'],
  ['주차장', 'Parking lot', '駐車場', '停车场'],
  ['점포', 'Shops', '店舗', '店铺'],
  ['다가오는 장날', 'Upcoming market days', 'これからの市の日', '即将到来的集市日'],
  ['주요 품목', 'Main goods', '主な品目', '主要商品'],
  ['이 장의 명물', 'Local specialties', 'この市の名物', '本集特产'],
  ['정보 없음', 'No info', '情報なし', '暂无信息'],
  ['화장실', 'Toilet', 'トイレ', '卫生间'],
  ['농산물', 'Produce', '農産物', '农产品'], ['수산물', 'Seafood', '水産物', '水产品'], ['축산물', 'Meat', '畜産物', '肉类'], ['가공식품', 'Processed food', '加工食品', '加工食品'],
  ['의류', 'Clothing', '衣類', '服装'], ['가정용품', 'Household goods', '日用品', '家居用品'], ['신발', 'Shoes', '靴', '鞋'], ['음식점업', 'Restaurants', '飲食店', '餐饮'],
  ['방문 평가', 'Visitor ratings', '訪問評価', '游客评分'],
  ['길이', 'Length', '長さ', '长度'],
  ['확인 필요', 'Unconfirmed', '要確認', '待确认'],
  ['출처', 'Source', '出典', '出处'],
  ['출처 · 사진 보기', 'Source · photos', '出典・写真', '出处·照片'],
  ['공공데이터', 'public data', '公共データ', '公共数据'],
  ['공공데이터포털에서 원본 자료를 볼 수 있어요', 'See the original on the Public Data Portal', '公共データポータルで原本を見られます', '可在公共数据门户查看原始资料'],
  ['원문 기사에서 사진과 자세한 내용을 볼 수 있어요', 'See photos and details in the original article', '元記事で写真と詳細を見られます', '可在原文中查看照片和详情'],
  ['제보 필요', 'Tips welcome', '情報募集', '欢迎报料'],
  ['문의', 'Ask', '問い合わせ', '咨询'],
  ['반려동물', 'Pets', 'ペット', '宠物'],
  ['전화', 'Phone', '電話', '电话'],
  ['가격 정보가 없어요. 아시면 아래 제보로 알려 주세요.', 'No price info. If you know, please tell us below.', '価格情報がありません。ご存じなら下から教えてください。', '暂无价格信息，如果知道请在下方告诉我们。'],
  ['예약·홈페이지', 'Booking / website', '予約・ホームページ', '预订·官网'],
  ['공공데이터에서 원본 자료를 볼 수 있어요', 'See the original public data', '公共データで原本を見られます', '可查看原始公共数据'],
  ['시간', 'Time', '時間', '时间'],
  ['지역', 'Region', '地域', '地区'],
  ['어떤 축제인가요', 'About this festival', 'どんなお祭り？', '节庆介绍'],
  ['작년엔 이랬어요', 'Last time', '昨年はこうでした', '往年回顾'],
  ['공식 홈페이지', 'Official website', '公式サイト', '官方网站'],
  ['사진: 한국관광공사 (공공누리 제1유형)', 'Photo: Korea Tourism Organization (KOGL Type 1)', '写真: 韓国観光公社(公共ヌリ第1類型)', '照片：韩国观光公社(公共Nuri第1类)'],
  ['한국관광공사 TourAPI 행사정보', 'Korea Tourism Organization events', '韓国観光公社 イベント情報', '韩国观光公社 活动信息'],
  ['번역기로 보기', 'Translate with Google', 'Google翻訳で見る', '用谷歌翻译查看'],
  ['장소 이름·설명은 공공데이터 원문(한국어)이에요.', 'Place names and descriptions are original public data (Korean).', '場所名・説明は公共データの原文(韓国語)です。', '地点名称和说明为公共数据原文(韩语)。'],
  // 출처 이름
  ['공공데이터포털 전국전통시장표준데이터', 'Public Data Portal: national traditional markets', '公共データポータル 全国伝統市場データ', '公共数据门户 全国传统市场数据'],
  ['공공데이터포털 전국문화축제표준데이터', 'Public Data Portal: national cultural festivals', '公共データポータル 全国文化祭データ', '公共数据门户 全国文化节庆数据'],
  ['한국관광공사 고캠핑', 'Korea Tourism Organization GoCamping', '韓国観光公社 GoCamping', '韩国观光公社 GoCamping'],
];

// 긴 안내문 속 문장 (부분 바꾸기). 정규식이면 캡처를 $1 처럼 씀
const SENT_ROWS = [
  ['31일에는 대부분 장이 서지 않아요.', 'Most markets do not open on the 31st.', '31日はほとんどの市が立ちません。', '31日大部分集市不开。'],
  ['명절에는 장날이 바뀔 수 있으니 방문 전 확인하세요.', 'Days may change around holidays, so check before you go.', '祝日は市の日が変わることがあるので事前に確認してください。', '节日期间集市日可能变动，请提前确认。'],
  ['갯벌은 밀물이 빠르니 물때를 꼭 확인하세요.', 'Tides rise fast on mudflats, so always check the tide.', '干潟は満ち潮が速いので必ず潮汐を確認してください。', '滩涂涨潮很快，请务必确认潮汐。'],
  ['길마다 출처를 달았고, 사진은 출처 원문에서 볼 수 있어요.', 'Each trail has a source; photos are in the original.', '道ごとに出典があり、写真は原文で見られます。', '每条步道都附有出处，照片可在原文查看。'],
  ['기사 시점 이후 바뀌었을 수 있어요.', 'Things may have changed since the article.', '記事の時点から変わっている可能性があります。', '可能与报道时有所变化。'],
  ['이용요금과 상세 시설은 캠핑장마다 다르니 예약 전에 꼭 확인하세요.', 'Fees and facilities vary, so check before booking.', '料金と設備はキャンプ場ごとに違うので予約前に確認してください。', '费用和设施各不相同，请预订前确认。'],
  ['같은 축제의 지난 기록을 해마다 모아 보여 줘요.', 'Past records of the same festival are collected each year.', '同じお祭りの過去の記録を毎年まとめて表示します。', '每年汇总同一节庆的往年记录。'],
  ['아직 예시 행사예요. 공공데이터를 연결하면 전국 지자체 축제로 바뀌어요.', 'Sample events. Connect public data to see real festivals.', 'まだサンプルです。公共データをつなぐと全国のお祭りになります。', '目前为示例活动，连接公共数据后显示全国节庆。'],
  ['축제·공연은 예시예요. ', 'Festivals are samples. ', 'お祭りはサンプルです。', '节庆为示例。'],
  ['방문 전 시장·기관에 꼭 확인하세요.', 'Please confirm with the market or organizer before visiting.', '訪問前に市場・機関に必ず確認してください。', '出行前请向集市或主办方确认。'],
  ['요금: ', 'Fee: ', '料金: ', '费用: '],
  [' 한국관광공사 행사정보도 함께 보여 줘요.', ' Korea Tourism Organization events are included too.', ' 韓国観光公社のイベント情報も表示します。', ' 同时显示韩国观光公社活动信息。'],
  [" 공연: 공연예술통합전산망(KOPIS).", " Performances: KOPIS (Korea Performing Arts Box Office Information System).", " 公演：公演芸術統合電算網（KOPIS）。", " 演出：公演艺术综合信息网（KOPIS）。"],
  ['한국관광공사 TourAPI 행사정보', 'Korea Tourism Organization events', '韓国観光公社 イベント情報', '韩国观光公社 活动信息'],
  ['장날: ', 'Markets: ', '市の日: ', '集市: '],
  ['축제: ', 'Festivals: ', 'お祭り: ', '节庆: '],
  ['공공데이터포털 전국전통시장표준데이터', 'Public Data Portal: national traditional markets', '公共データポータル 全国伝統市場データ', '公共数据门户 全国传统市场数据'],
  ['공공데이터포털 전국문화축제표준데이터', 'Public Data Portal: national cultural festivals', '公共データポータル 全国文化祭データ', '公共数据门户 全国文化节庆数据'],
  ['한국관광공사 고캠핑', 'Korea Tourism Organization GoCamping', '韓国観光公社 GoCamping', '韩国观光公社 GoCamping'],
  ['사리 무렵이라 물이 많이 빠지고 많이 들어와요. 갯벌이 넓게 드러나지만 물이 빨리 차니 시간을 꼭 확인하세요.', 'Spring tide: water goes far out and comes back fast. Wide mudflats, but check the time.', '大潮のころで潮の干満が大きいです。干潟が広く出ますが、潮が早く満ちるので時間を確認してください。', '大潮期间潮差大，滩涂露出广但涨潮快，请确认时间。'],
  ['조금 무렵이라 물 높이 차이가 작아요. 갯벌이 조금만 드러나요.', 'Neap tide: small tidal range, little mudflat exposed.', '小潮のころで干満差が小さく、干潟は少ししか出ません。', '小潮期间潮差小，滩涂露出少。'],
  ['물 높이 차이가 중간 정도예요.', 'Medium tidal range.', '干満差は中くらいです。', '潮差中等。'],
  [' 동해는 원래 조수 차가 작아 물때 영향이 적어요.', ' The East Sea has a small tidal range anyway.', ' 東海はもともと干満差が小さいです。', ' 东海本身潮差较小。'],
  ['날짜를 누르면 그날 간조·만조 시각이 나와요.', 'Tap a date for low/high tide times.', '日付を押すとその日の干潮・満潮時刻が出ます。', '点击日期查看当天干潮·满潮时间。'],
  ['진할수록 사리(물 차이 큼).', 'Darker = spring tide (bigger range).', '濃いほど大潮(干満差大)。', '颜色越深潮差越大(大潮)。'],
  ['시각은 국립해양조사원 조석예보(35일치).', 'Times from KHOA tide forecasts (35 days).', '時刻は国立海洋調査院の潮汐予報(35日分)。', '时间来自国立海洋调查院潮汐预报(35天)。'],
  ['갯벌은 간조 전후 1~2시간에 걷고, 만조 2시간 전에는 나오세요.', 'Walk mudflats 1–2 h around low tide and leave 2 h before high tide.', '干潟は干潮の前後1〜2時間に歩き、満潮の2時間前には出てください。', '在干潮前后1~2小时走滩涂，满潮前2小时离开。'],
  ['다녀온 분들이 후기에 남긴 만족도·주차·먹거리 평가가 여기 모여요. (후기 기능 준비 중)', 'Visitor ratings for satisfaction, parking and food will appear here. (Reviews coming soon)', '訪れた人の満足度・駐車・食べ物の評価がここに集まります。(準備中)', '游客对满意度、停车、美食的评价将汇集于此。(准备中)'],
  ['아직 평가가 없어요. 아래 후기 쓰기에서 만족도(별점)·주차·먹거리를 골라 주시면 여기 모여요.', 'No ratings yet. Choose satisfaction, parking and food in "Write a review" below.', 'まだ評価がありません。下の「レビューを書く」で満足度・駐車・食べ物を選ぶとここに集まります。', '还没有评分。在下方“写评价”中选择满意度、停车、美食即可汇集于此。'],
  ['욕설·비방·광고는 올라가지 않아요.', 'Profanity, abuse and ads are blocked.', '悪口・誹謗・広告は投稿できません。', '脏话、诽谤和广告无法发布。'],
  ['신고가 쌓이면 숨겨져요.', 'Posts with many reports are hidden.', '通報が重なると非表示になります。', '被多次举报会被隐藏。'],
  ['글쓴이가 접속한 나라(국기)가 함께 보여요.', 'The poster’s country (flag) is shown.', '投稿者の接続国(国旗)が表示されます。', '会显示发帖人的访问国家(国旗)。'],
  ['VPN 등 우회 접속이 의심되면 표시돼요.', 'Possible VPN use is marked.', 'VPNなどの疑いがあると表示されます。', '疑似VPN访问会被标注。'],
  ['IP 주소는 저장하지 않아요.', 'IP addresses are not stored.', 'IPアドレスは保存しません。', '不保存IP地址。'],
  ['지금 찜은 이 기기 브라우저에만 저장돼요.', 'Right now your saved places live only in this browser.', '今のお気に入りはこの端末のブラウザだけに保存されています。', '目前收藏只保存在本设备的浏览器中。'],
  ['브라우저 기록을 지우거나 휴대폰을 바꾸면 사라져요.', 'Clearing browser data or changing phones will remove them.', 'ブラウザ履歴を消したりスマホを変えると消えます。', '清除浏览器数据或换手机后会丢失。'],
  ['구글로 로그인하면 찜이 보관되어 휴대폰·PC 어디서든 똑같이 보여요.', 'Log in with Google to keep them on any phone or PC.', 'Googleでログインするとスマホ・PCどこでも同じように見られます。', '用谷歌登录后，手机和电脑都能看到收藏。'],
  ['기록을 지우거나 휴대폰을 바꿔도 다시 로그인하면 그대로 보여요.', 'Even after clearing data or changing phones, log in again to see them.', '履歴を消したりスマホを変えても、再ログインすればそのまま見られます。', '即使清除数据或换手机，重新登录即可看到。'],
  [/님 사진 제보, 관리자 확인/, ' · photo tip, verified by admin', ' さんの写真情報・管理者確認済み', ' 的照片报料·管理员已确认'],
  [/(\d{4})-(\d\d)-(\d\d) 기준\. ?/, 'As of $1-$2-$3. ', '$1-$2-$3 時点。', '截至$1-$2-$3。'],
  [/\(([\d.-]+) 기준\)/, '(as of $1)', '($1時点)', '(截至$1)'],
  [/지자체 공공데이터와 구청·시청 발표, 지역 언론 기사로 확인한 (\d+)곳이에요\./, '$1 trails verified from local government data, official announcements and local news.', '自治体の公共データ・区や市の発表・地元報道で確認した$1か所です。', '根据地方政府公共数据、官方公告和地方新闻确认的$1处。'],
  [/(\d+)곳이 더 있어요\. 시장 이름이나 지역으로 검색해 보세요\./, '$1 more. Search by market name or area.', 'ほかに$1か所あります。市場名や地域で検索してください。', '还有$1处，请按集市名或地区搜索。'],
  [/ ?주차는 주최 측\(([^)]+)\)에 문의하세요\./, ' For parking, ask the organizer ($1).', ' 駐車は主催者($1)にお問い合わせください。', ' 停车请咨询主办方($1)。'],
  [/(\d{4})년 (\d+)월 물때표/, 'Tide table $1-$2', '$1年$2月の潮汐表', '$1年$2月潮汐表'],
];

// 낱말로만 쓰는 것 (요일 한 글자 등 문맥이 좁은 것은 EX 에만 둠)
const WD_KO = '일월화수목금토';
const WD = [['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ['日', '月', '火', '水', '木', '金', '土'], ['周日', '周一', '周二', '周三', '周四', '周五', '周六']];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const EX = [new Map(), new Map(), new Map()];
for (const [k, ...v] of ROWS) v.forEach((t, i) => EX[i].set(k, t));
[...WD_KO].forEach((c, j) => WD.forEach((arr, i) => EX[i].set(c, arr[j])));

const pick = (L, en, ja, zh) => [en, ja, zh][L];
const wdOf = (L, c) => WD[L][WD_KO.indexOf(c)] || c;
const md = (L, m, d) => pick(L, `${MON[m - 1]} ${d}`, `${m}月${d}日`, `${m}月${d}日`);
const hour = (L, ap, h, mm) => {
  let H = +h % 12; if (ap === '오후') H += 12;
  const m = mm ? String(mm).padStart(2, '0') : '';
  return L === 0 ? `${+h}${m ? ':' + m : ''} ${ap === '오전' ? 'am' : 'pm'}` : `${H}:${m || '00'}`;
};
const won = n => '₩' + Number(n).toLocaleString('en-US');
const sum = t => String(t).split('+').reduce((a, b) => a + (+b || 0), 0);

const KIND1 = { 장날: ['market', '五日市', '集市'], 맨발길: ['barefoot trail', '裸足の道', '赤脚步道'], 축제: ['festival', 'お祭り', '节庆'], 캠핑장: ['campsite', 'キャンプ場', '露营地'] };
const kind1 = (L, k, T) => KIND1[k]?.[L] ?? T(k);
// 날짜·숫자가 섞인 문구. 함수는 (m, L, T) 를 받음
const PAT = [
  [/^이름을 보니 '(.+)' 제보 같아요\. 종류를 다시 골라 주세요\.$/, (m, L, T) => pick(L, `The name looks like a ${kind1(L, m[1], T)} tip. Please pick the category again.`, `名前から見て「${T(m[1])}」の投稿のようです。種類を選び直してください。`, `从名称看像是“${T(m[1])}”信息，请重新选择类别。`)],
  [/^(장날|맨발길|축제|캠핑장) 제보로 바꾸기$/, (m, L, T) => pick(L, `Switch to ${kind1(L, m[1], T)}`, `${T(m[1])}の投稿に変える`, `改为${T(m[1])}`)],
  [/^🙋 (.+)님 제보 · (.+)$/, (m, L, T) => pick(L, `🙋 Tip by ${m[1]} · ${T(m[2])}`, `🙋 ${m[1]}さんの投稿 · ${T(m[2])}`, `🙋 ${m[1]} 的报料 · ${T(m[2])}`)],
  [/^🙋 (.+)님이 알려 준 곳$/, (m, L) => pick(L, `🙋 Shared by ${m[1]}`, `🙋 ${m[1]}さんが教えてくれた場所`, `🙋 ${m[1]} 推荐的地方`)],
  [/^\+ (장날|맨발길|축제|캠핑장)$/, (m, L, T) => '+ ' + T(m[1])],
  [/^(\d+)월 (\d+)일$/, (m, L) => md(L, m[1], m[2])],
  [/^(\d+)월 (\d+)일 (.)요일$/, (m, L) => md(L, m[1], m[2]) + ' ' + pick(L, wdOf(L, m[3]), `(${wdOf(L, m[3])})`, wdOf(L, m[3]))],
  [/^(\d{4})년 (\d+)월 (\d+)일 (.)요일$/, (m, L) => pick(L, `${wdOf(L, m[4])}, ${MON[m[2] - 1]} ${m[3]}, ${m[1]}`, `${m[1]}年${m[2]}月${m[3]}日(${wdOf(L, m[4])})`, `${m[1]}年${m[2]}月${m[3]}日 ${wdOf(L, m[4])}`)],
  [/^(.)요일$/, (m, L) => pick(L, wdOf(L, m[1]), wdOf(L, m[1]) + '曜日', wdOf(L, m[1]))],
  [/^(\d{4}\.)?(\d+)월$/, (m, L) => pick(L, (m[1] ? m[1].slice(0, 4) + ' ' : '') + MON[m[2] - 1], (m[1] ? m[1].slice(0, 4) + '年' : '') + m[2] + '月', (m[1] ? m[1].slice(0, 4) + '年' : '') + m[2] + '月')],
  [/^(\d{4})년$/, (m, L) => pick(L, m[1], m[1] + '年', m[1] + '年')],
  [/^(\d+)월 (\d+)일 날씨$/, (m, L) => pick(L, `Weather on ${md(L, m[1], m[2])}`, `${md(L, m[1], m[2])}の天気`, `${md(L, m[1], m[2])}天气`)],
  [/^(\d+)월 (\d+)일 날씨 (.+)$/, (m, L, T) => pick(L, `${md(L, m[1], m[2])} weather ${T(m[3])}`, `${md(L, m[1], m[2])} 天気 ${T(m[3])}`, `${md(L, m[1], m[2])} 天气 ${T(m[3])}`)],
  [/^(\d+)월 (\d+)일엔 어디로 마실 갈까요\?$/, (m, L) => pick(L, `Where to on ${md(L, m[1], m[2])}?`, `${md(L, m[1], m[2])}はどこへ？`, `${md(L, m[1], m[2])}去哪儿逛？`)],
  [/^(\d+)월 (\d+)일 (.+) 기준$/, (m, L, T) => pick(L, `${md(L, m[1], m[2])} · ${T(m[3])} station`, `${md(L, m[1], m[2])} ${T(m[3])}基準`, `${md(L, m[1], m[2])} ${T(m[3])}站`)],
  [/^(\d+)\/(\d+) (.)$/, (m, L) => `${m[1]}/${m[2]} ${wdOf(L, m[3])}`],
  [/^음력 (\S+)월 (\d+)일$/, (m, L) => pick(L, `Lunar ${m[1]}/${m[2]}`, `旧暦${m[1]}月${m[2]}日`, `农历${m[1]}月${m[2]}日`)],
  [/^(오전|오후) (\d+)시$/, (m, L) => hour(L, m[1], m[2])],
  [/^(오전|오후) (\d+)시 (\d+)분$/, (m, L) => hour(L, m[1], m[2], m[3])],
  [/^(만조|간조) (.+)$/, (m, L, T) => T(m[1]) + ' ' + T(m[2])],
  [/^(\d+)물$/, (m, L) => pick(L, `Tide day ${m[1]}`, `${m[1]}番潮`, `第${m[1]}潮`)],
  [/^강수 (\d+)%$/, (m, L) => pick(L, `Rain ${m[1]}%`, `降水 ${m[1]}%`, `降水 ${m[1]}%`)],
  [/^강수확률 (\d+)%$/, (m, L) => pick(L, `Rain chance ${m[1]}%`, `降水確率 ${m[1]}%`, `降水概率 ${m[1]}%`)],
  [/^바람 ([\d.]+)m\/s$/, (m, L) => pick(L, `Wind ${m[1]}m/s`, `風 ${m[1]}m/s`, `风 ${m[1]}m/s`)],
  [/^바람 ([\d.]+)m\/s \((.+)\)$/, (m, L, T) => pick(L, `Wind ${m[1]}m/s (${T(m[2])})`, `風 ${m[1]}m/s(${T(m[2])})`, `风 ${m[1]}m/s(${T(m[2])})`)],
  [/^(초미세먼지|미세먼지)(?: (\S+))?(?: \(([\d.]+)㎍\/㎥\))?$/, (m, L, T) => T(m[1]) + (m[2] ? ' ' + T(m[2]) : '') + (m[3] ? ` (${m[3]}㎍/㎥)` : '')],
  [/^자외선 ([\d.]+) (.+)$/, (m, L, T) => pick(L, 'UV', '紫外線', '紫外线') + ` ${m[1]} ${T(m[2])}`],
  [/^([\d·]+)일장$/, (m, L) => pick(L, `Days ending ${m[1]}`, `${m[1]}の日の市`, `逢${m[1]}开市`)],
  [/^(\d+)곳 더 보기$/, (m, L) => pick(L, `See ${m[1]} more`, `あと${m[1]}か所を見る`, `再看${m[1]}处`)],
  [/^(\d+)곳 개장$/, (m, L) => pick(L, `${m[1]} open`, `${m[1]}か所が開催`, `${m[1]}处开市`)],
  [/^'(.+)' 검색$/, (m, L) => pick(L, `search "${m[1]}"`, `「${m[1]}」で検索`, `搜索“${m[1]}”`)],
  [/^(\d+)곳$/, (m, L) => pick(L, m[1], `${m[1]}か所`, `${m[1]}家`)],
  [/^(\d+)일 뒤$/, (m, L) => pick(L, `In ${m[1]} days`, `${m[1]}日後`, `${m[1]}天后`)],
  [/^(\d+)면$/, (m, L) => pick(L, `${m[1]} spaces`, `${m[1]}台`, `${m[1]}个车位`)],
  [/^([\d.]+)분 (\d+)원(?: \(이후 ([\d.]+)분당 ([\d+]+)원\))?$/, (m, L) => {
    const tail = m[3] ? pick(L, `, then ${won(sum(m[4]))}/${m[3]} min`, `、以降${m[3]}分ごとに${won(sum(m[4]))}`, `，之后每${m[3]}分钟${won(sum(m[4]))}`) : '';
    return pick(L, `${won(m[2])} / ${m[1]} min`, `${m[1]}分 ${won(m[2])}`, `${m[1]}分钟 ${won(m[2])}`) + tail;
  }],
  [/^(\d+)일 (\d+)원$/, (m, L) => pick(L, `${won(m[2])} / ${m[1]} day`, `${m[1]}日 ${won(m[2])}`, `${m[1]}天 ${won(m[2])}`)],
  [/^출처 (.+)$/, (m, L, T) => pick(L, 'Source: ', '出典: ', '出处: ') + T(m[1])],
  [/^문의 (.+)$/, (m, L) => pick(L, 'Contact ', '問い合わせ ', '咨询 ') + m[1]],
  [/^(.+) 알림 끄기$/, (m, L) => pick(L, `Turn off alerts for ${m[1]}`, `${m[1]}の通知をオフ`, `关闭${m[1]}的提醒`)],
  [/^🔔 알림 받는 글 \((\d+)개\)$/, (m, L) => pick(L, `🔔 Alert list (${m[1]})`, `🔔 通知リスト(${m[1]}件)`, `🔔 提醒列表(${m[1]}个)`)],
  [/^찜 (\d+)개가 서버에 보관돼요\. (.+)$/, (m, L, T) => pick(L, `${m[1]} saved places are kept on the server. `, `お気に入り${m[1]}件がサーバーに保存されています。`, `${m[1]}个收藏已保存在服务器。`) + T(m[2])],
  [/^(.+) 아침 날씨 요약을 보내드릴게요$/, (m, L, T) => pick(L, `We will send ${T(m[1])} morning weather`, `${T(m[1])}の朝の天気をお送りします`, `将发送${T(m[1])}的早间天气`)],
  [/^(.+) 아침 요약으로 바꿨어요$/, (m, L, T) => pick(L, `Switched to ${T(m[1])} morning summary`, `${T(m[1])}の朝のまとめに変更しました`, `已切换为${T(m[1])}早间摘要`)],
  [/^(.+)에서 접속해 쓴 글$/, (m, L) => pick(L, `Posted from ${m[1]}`, `${m[1]}から投稿`, `来自${m[1]}的帖子`)],
  [/^별점 (\d)점$/, (m, L) => pick(L, `${m[1]} stars`, `星${m[1]}つ`, `${m[1]}星`)],
  [/^(\d)점$/, (m, L) => pick(L, `${m[1]} stars`, `星${m[1]}`, `${m[1]}星`)],
  [/^([\d.]+)점$/, (m, L) => pick(L, `${m[1]}`, `${m[1]}点`, `${m[1]}分`)],
  [/^(\d+)개$/, (m, L) => pick(L, `${m[1]}`, `${m[1]}件`, `${m[1]}条`)],
  [/^(.+)님이 올린 사진$/, (m, L) => pick(L, `Photo by ${m[1]}`, `${m[1]}さんの写真`, `${m[1]}上传的照片`)],
  [/^후기 (\d+)개 모아보기$/, (m, L) => pick(L, `See all ${m[1]} reviews`, `レビュー${m[1]}件をすべて見る`, `查看全部${m[1]}条评价`)],
  [/^후기 (\d+)개$/, (m, L) => pick(L, `${m[1]} reviews`, `レビュー${m[1]}件`, `${m[1]}条评价`)],
  [/^(\d+) \/ (\d+)쪽$/, (m, L) => pick(L, `Page ${m[1]} / ${m[2]}`, `${m[1]} / ${m[2]}ページ`, `第${m[1]} / ${m[2]}页`)],
  [/^만족도 \((\d+)명\)$/, (m, L) => pick(L, `Satisfaction (${m[1]})`, `満足度(${m[1]}人)`, `满意度(${m[1]}人)`)],
  [/^새 (.+) 제보$/, (m, L, T) => pick(L, `New ${kind1(L, m[1], T)} tip`, `新しい${kind1(L, m[1], T)}の情報`, `新${kind1(L, m[1], T)}报料`)],
  [/^우리 동네 (.+) 알려 주기$/, (m, L, T) => pick(L, `Tell us about a ${kind1(L, m[1], T)} near you`, `近所の${kind1(L, m[1], T)}を教える`, `告诉我们身边的${kind1(L, m[1], T)}`)],
  [/^우리 동네 (.+) 제보하기$/, (m, L, T) => pick(L, `Suggest a ${kind1(L, m[1], T)} near you`, `近所の${kind1(L, m[1], T)}を投稿`, `推荐身边的${kind1(L, m[1], T)}`)],
  [/^주차 (\S+)·먹거리 (\S+)$/, (m, L, T) => `${T('주차')} ${T(m[1])} · ${T('먹거리')} ${T(m[2])}`],
  [/^(.+) \(([^()]+) 기준\)$/, (m, L, T) => T(m[1]) + pick(L, ` (${T(m[2])})`, `(${T(m[2])}基準)`, `(${T(m[2])})`)],
  [/^(\d+)일 (.+)$/, (m, L, T) => pick(L, `${m[1]}: ${T(m[2])}`, `${m[1]}日 ${T(m[2])}`, `${m[1]}日 ${T(m[2])}`)],
  [/^(.+) 기준$/, (m, L, T) => pick(L, `${T(m[1])} station`, `${T(m[1])}基準`, `${T(m[1])}站`)],
];

const SENT = SENT_ROWS.map(([k, ...v]) => [k instanceof RegExp ? new RegExp(k.source, 'g') : k, v]);
const HANGUL = /[가-힣]/;

function exact(s, L) { return EX[L].has(s) ? EX[L].get(s) : null; }
function pattern(s, L) {
  for (const [re, fn] of PAT) { const m = s.match(re); if (m) { const r = fn(m, L, x => trCore(x, L)); if (r != null) return r; } }
  return null;
}
// 낱말 조합: 띄어쓰기로 나눈 조각을 앞에서부터 가장 긴 아는 말로 바꿈. 모르는 조각이 하나라도 있으면 포기
function tokens(s, L) {
  const w = s.split(' '); const out = [];
  for (let i = 0; i < w.length;) {
    let hit = null, j;
    for (j = w.length; j > i; j--) { const p = w.slice(i, j).join(' '); if (!HANGUL.test(p)) { hit = p; break; } const e = exact(p, L); if (e != null) { hit = e; break; } }
    if (hit == null) return null;
    out.push(hit); i = j;
  }
  return out.join(' ');
}
function piece(s, L) {
  if (!HANGUL.test(s)) return s;
  return exact(s, L) ?? pattern(s, L) ?? tokens(s, L) ?? s;
}
function trCore(s, L) {
  if (!HANGUL.test(s)) return s;
  let r = exact(s, L) ?? pattern(s, L);
  if (r != null) return r;
  r = s;
  for (const [k, v] of SENT) r = typeof k === 'string' ? r.split(k).join(v[L]) : r.replace(k, v[L]);
  if (!HANGUL.test(r)) return r;
  // ' · ' / ', ' / ',' 로 나눈 조각마다 바꾸기 (구분자는 그대로)
  return r.split(/( · |, |,)/).map((p, i) => i % 2 ? p : piece(p, L)).join('');
}

const cache = new Map();
export function tr(s, L = lang) {
  if (L === 'ko' || s == null) return s;
  s = String(s); if (!HANGUL.test(s)) return s;
  const i = IDX[L], ck = L + '\u0000' + s;
  if (cache.has(ck)) return cache.get(ck);
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const out = m[1] + trCore(m[2], i) + m[3];
  if (cache.size > 20000) cache.clear();
  cache.set(ck, out);
  return out;
}

// ── 화면 지켜보며 바꾸기 ──
const ORIG = new WeakMap();   // 글자 노드 → {src, out}
const AORIG = new WeakMap();  // 요소 → {속성: {src, out}}
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT']);

function doText(n) {
  const p = n.parentNode; if (!p || SKIP.has(p.nodeName) || p.closest?.('[data-noi18n]')) return;
  const cur = n.nodeValue, o = ORIG.get(n);
  const src = o && cur === o.out ? o.src : cur;
  if (!HANGUL.test(src) && !o) return;
  const out = tr(src);
  ORIG.set(n, { src, out });
  if (out !== cur) n.nodeValue = out;
}
function doAttrs(el) {
  if (el.closest?.('[data-noi18n]')) return;
  let rec = AORIG.get(el);
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const cur = el.getAttribute(a), o = rec?.[a];
    const src = o && cur === o.out ? o.src : cur;
    if (!HANGUL.test(src) && !o) continue;
    const out = tr(src);
    if (!rec) { rec = {}; AORIG.set(el, rec); }
    rec[a] = { src, out };
    if (out !== cur) el.setAttribute(a, out);
  }
}
function walk(root) {
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
  doAttrs(root);
  root.querySelectorAll('*').forEach(doAttrs);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) doText(n);
}

let obs = null;
function observe() {
  if (obs) return;
  obs = new MutationObserver(list => {
    if (lang === 'ko') return; // 한국어는 원문 그대로라 할 일 없음
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

// prompt·confirm 안내문도 바꿈
const _prompt = window.prompt.bind(window), _confirm = window.confirm.bind(window), _alert = window.alert.bind(window);
window.prompt = (m, d) => _prompt(tr(m), d);
window.confirm = m => _confirm(tr(m));
window.alert = m => _alert(tr(m));

function applyDoc() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  document.title = lang === 'ko' ? '동네마실' : tr('동네마실');
}

export function initI18n() {
  applyDoc();
  if (lang !== 'ko') walk(document.body);
  observe();
}
export function setLang(l) {
  if (!LANGS.some(([c]) => c === l)) return;
  lang = l;
  try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {}
  applyDoc();
  walk(document.body);   // 이미 바꾼 글자는 원문으로 되돌린 뒤 새 언어로
}
// 번역기 링크 (장소 설명 등 원문 한국어 자료용)
export function translateUrl(text) {
  const tl = lang === 'zh' ? 'zh-CN' : lang;
  return `https://translate.google.com/?sl=ko&tl=${tl}&text=${encodeURIComponent(text)}&op=translate`;
}
