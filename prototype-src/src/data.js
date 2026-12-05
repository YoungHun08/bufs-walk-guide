// =====================================================================
// 場所データ
//  - pick: 'student' = 留学生のおすすめ / 'editor' = 制作者のおすすめ（公式情報で確認）
//  - photos: 試作用のイラスト（すべて差し替え対象）。本番は実際に撮った写真に置き換える。
//  - lat / lng: 道路名住所と地図検索の結果が一致したときだけ入れる。null のあいだは地図にピンを立てない。
//  - 移動時間・価格・営業時間は書かない（確認できた情報だけ）。
// =====================================================================
const ill = name => `./illust/${name}.svg`;

export const STUDENT_PICK = {
  id: 'hello', type: 'food', pick: 'student',
  sign: '헬로우 삼겹살', reading: 'ハロー サムギョプサル',
  title: { ja: '通うほど、常連になれる店。', ko: '다닐수록 단골이 되는 가게.' },
  body: {
    ja: 'インタビューした日本人留学生が、大学の近くでいちばん好きだと話してくれたお店。何度も通ううちに、サービスもたくさんしてもらったそうです。',
    ko: '인터뷰한 일본인 유학생이 학교 근처에서 가장 좋아한다고 말해 준 가게. 여러 번 가다 보니 서비스도 많이 받았다고 해요.'
  },
  where: { ja: '南山駅のあたり（住所は確認中）', ko: '남산역 주변 (주소 확인 중)' },
  postcard: { ja: 'サムギョプサルを焼く', ko: '삼겹살 굽기' },
  photos: { main: ill('samgyeopsal') },
  addr: null, lat: null, lng: null
};

export const PLACES = [
  {
    id: 'gupochon', type: 'food', pick: 'editor',
    sign: '구포촌국수', reading: 'クポチョン・ククス',
    title: { ja: '煮干しだしのククスを一杯。', ko: '멸치 육수 국수 한 그릇.' },
    body: {
      ja: '金井区の観光サイトで「煮干しだし麺（ミョルチククス）の専門店」として紹介されているお店です。',
      ko: "금정구 문화관광 누리집에 '멸치국수 전문'으로 소개된 가게예요."
    },
    postcard: { ja: '煮干しだしのククスを一杯', ko: '멸치국수 한 그릇' },
    addr: { ko: '부산 금정구 금샘로 490 (남산동)', ja: '釜山市金井区 クムセム路490（南山洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
    photos: { main: ill('food-gupochon'), sign: ill('sign-gupochon') },
    shots: { main: '写真：ククスの器を斜め上から', sign: '写真：お店の看板を正面から' },
    lat: null, lng: null
  },
  {
    id: 'sellas', type: 'cafe', pick: 'editor',
    sign: '셀라스', reading: 'セラス',
    title: { ja: 'パンと、ひと息つける空間。', ko: '빵과, 한숨 돌리는 공간.' },
    body: {
      ja: '金井区の観光サイトで、クロワッサンとパスタが主なメニューの「複合文化空間・ベーカリーカフェ」として紹介されています。',
      ko: "금정구 문화관광 누리집에 크루아상·파스타가 주요 메뉴인 '복합문화공간·베이커리 카페'로 소개돼 있어요."
    },
    postcard: { ja: 'パンとコーヒー', ko: '빵과 커피' },
    addr: { ko: '부산 금정구 금샘로 538 (남산동)', ja: '釜山市金井区 クムセム路538（南山洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
    photos: { main: ill('sellas-space'), sub: ill('food-sellas') },
    shots: { main: '写真：店内の空間を広く（縦長）', sub: '写真：クロワッサン' },
    lat: null, lng: null
  },
  // ---- 次の段階で、上の2か所と同じように誌面をつくる ----
  { id: 'hwangga', type: 'food', pick: 'editor', sign: '황가추어탕', reading: 'ファンガ チュオタン', title: { ja: '体があたたまるスープ', ko: '몸이 따뜻해지는 추어탕' }, postcard: { ja: 'あたたかいチュオタン', ko: '추어탕' }, addr: { ko: '부산 금정구 금샘로 560 (남산동)', ja: 'クムセム路560' }, lat: null, lng: null },
  { id: 'neuru', type: 'food', pick: 'editor', sign: '느루한정식', reading: 'ヌル ハンジョンシク', title: { ja: '韓定食をひと膳', ko: '한국식 한 상' }, postcard: { ja: '韓定食をひと膳', ko: '한정식 한 상' }, addr: { ko: '부산 금정구 금샘로 478', ja: 'クムセム路478' }, lat: null, lng: null },
  { id: 'coffeemoms', type: 'cafe', pick: 'editor', sign: '커피맘스', reading: 'コーヒーマムス', title: { ja: 'ロースタリーのコーヒー', ko: '로스터리 카페의 커피' }, postcard: { ja: 'ロースタリーのコーヒー', ko: '로스터리 커피' }, addr: { ko: '부산 금정구 금샘로 403 (구서동)', ja: 'クムセム路403' }, lat: null, lng: null },
  { id: 'sagye', type: 'cafe', pick: 'editor', sign: '금정사계', reading: 'クムジョンサゲ', title: { ja: '塩パンと「石まんじゅう」', ko: '소금빵과 금정돌만쥬' }, postcard: { ja: '塩パンと石まんじゅう', ko: '소금빵과 돌만쥬' }, addr: { ko: '부산 금정구 금샘로 379 (구서동)', ja: 'クムセム路379' }, lat: null, lng: null },
  { id: 'bufs', type: 'spot', pick: 'editor', sign: '부산외국어대학교', reading: 'プサン外国語大学', title: { ja: '芝生広場から朝日を', ko: '잔디광장에서 보는 일출' }, postcard: { ja: '芝生広場の朝日', ko: '잔디광장 일출' }, addr: { ko: '부산 금정구 금샘로485번길 65 (남산동)', ja: 'クムセム路485番ギル65' }, lat: null, lng: null },
  { id: 'yosan', type: 'spot', pick: 'editor', sign: '요산김정한문학관', reading: 'ヨサン キム・ジョンハン文学館', title: { ja: '作家の家と壁画の道', ko: '작가의 생가와 벽화 골목' }, postcard: { ja: '作家の家と壁画', ko: '생가와 벽화' }, addr: { ko: '부산 금정구 팔송로 60-6 (남산동)', ja: 'パルソン路60-6' }, lat: null, lng: null },
  { id: 'geumjeongsan', type: 'spot', pick: 'editor', sign: '금정산', reading: 'クムジョンサン', title: { ja: '大学の裏山は国立公園', ko: '학교 뒷산은 국립공원' }, postcard: { ja: '金井山を見上げる', ko: '금정산' }, addr: { ko: '부산 금정구 일대', ja: '金井区一帯' }, gq: '금정산국립공원', lat: null, lng: null }
];

export const ALL = [STUDENT_PICK, ...PLACES];
export const byId = id => ALL.find(p => p.id === id);

export const TYPES = {
  all: { ja: 'すべて', ko: '전체' },
  food: { ja: '食べる', ko: '맛집' },
  cafe: { ja: 'カフェ', ko: '카페' },
  spot: { ja: '名所', ko: '명소' }
};

// 南山駅（Wikipedia の座標）。お店ではない目印として地図に出す。
export const STATION = { lat: 35.265384, lng: 129.092494, name: { ja: '南山駅（地下鉄1号線）', ko: '남산역 (지하철 1호선)' } };

export const gmapSearch = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.gq || (p.addr ? `${p.sign} ${p.addr.ko}` : `${p.sign} 남산역`));

// 選んだ順の道順を Google マップで開く（移動時間はこのサイトでは出さない）
export const gmapRoute = list => {
  const q = p => encodeURIComponent(p.gq || (p.addr ? p.addr.ko : `${p.sign} 남산역`));
  if (list.length < 2) return list[0] ? gmapSearch(list[0]) : '#';
  const origin = q(list[0]), dest = q(list[list.length - 1]);
  const mids = list.slice(1, -1).map(q).join('%7C');
  return `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${origin}&destination=${dest}${mids ? `&waypoints=${mids}` : ''}`;
};
