// =====================================================================
// 寄り道 — 試作（表紙 → 구포촌국수・셀라스 → 散歩はがき → 地図）
//  - 位置（lat/lng）は Google マップで「店名＋住所」と「道路名住所」が同じ地点になることを確認したもの。
//    Google の規約に合わせて、地図は Google マップで表示する。
//  - 写真は Google マップの写真をその場で読み込み、撮影者名と Google のロゴを一緒に出す（保存はしない）。
//    photoPick: 使いたい写真（Google が返す番号と撮影者名）。見つからないときは先頭から順に使う。
//  - 価格・営業時間・所要時間は書かない。南山駅からの距離は「直線距離」と明記する。
// =====================================================================

export const STATION = { lat: 35.265384, lng: 129.092494, name: { ja: '南山駅（地下鉄1号線）', ko: '남산역 (지하철 1호선)' } };

// 距離の基準点：南山駅と、釜山外大（Google マップの「부산외국어대학교」の位置 = 금샘로485번길 65）
export const BUFS_POINT = { lat: 35.267387, lng: 129.078766 };

// 直線距離（m）を 50m 単位で丸める。from を省くと南山駅から
const R = 6371000, rad = d => d * Math.PI / 180;
export const straight = (p, from = STATION) => {
  const dLa = rad(p.lat - from.lat), dLo = rad(p.lng - from.lng);
  const a = Math.sin(dLa / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(p.lat)) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) / 50) * 50;
};
// 1km 以上は km で
export const fmt = m => (m >= 1000 ? `${(m / 1000).toFixed(1)}km` : `${m}m`);

export const KIND = {
  food: { color: '#ea580c', ja: '食べる', ko: '맛집', icon: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M13 3l-2 7M18 4l-4 6"/>' },
  cafe: { color: '#4a2c12', ja: 'カフェ', ko: '카페', icon: '<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M9 3.5v2.5M12 3.5v2.5"/>' },
  spot: { color: '#15803d', ja: '名所', ko: '명소', icon: '<path d="M3 19l6-10 4 6 2.5-3.5L21 19z"/>' }
};
export const kindIcon = (type, size = 18, stroke = '#fff') =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${KIND[type].icon}</svg>`;

// ---- 留学生の行きつけ（表紙を開いた最初のページ）----
export const HELLO = {
  id: 'hello', no: 1, type: 'food', pick: 'student',
  sign: '헬로우 삼겹살', reading: 'ハロー・サムギョプサル',
  quote: { ja: 'サムギョプサルがおいしくて、何度も通いました。', ko: '삼겹살이 맛있어서 여러 번 찾았어요.' },
  who: { ja: '釜山外大の日本人留学生（インタビューより）', ko: '부산외대 일본인 유학생 인터뷰' },
  reason: { ja: '留学生が通いつめた、サムギョプサルの店。', ko: '유학생이 몇 번이고 찾은 삼겹살집.' },
  postcard: { ja: 'サムギョプサルを焼く', ko: '삼겹살 굽기' },
  addr: { ko: '부산 금정구 남산로 17 1층', ja: '釜山市金井区 ナムサン路17 1階' },
  src: { ja: '日本人留学生へのインタビュー／住所：カカオマップ「헬로우삼겹살 남산점」', ko: '일본인 유학생 인터뷰 / 주소: 카카오맵 「헬로우삼겹살 남산점」' },
  mapLink: { url: 'https://place.map.kakao.com/1762054216', ja: 'カカオマップで見る', ko: '카카오맵에서 보기' },
  shot: { ja: '撮影予定：焼き台のサムギョプサル（人が写らないように）', ko: '촬영 예정: 불판 위 삼겹살' },
  lat: 35.266804, lng: 129.090354
};

// ---- この試作で誌面をつくる 2 か所 ----
export const GUPOCHON = {
  id: 'gupochon', no: 2, type: 'food', pick: 'editor', scene: 'foodSign',
  sign: '구포촌국수', reading: 'クポチョン・ククス',
  reason: { ja: '煮干しだしの一杯で、ほっとする。', ko: '멸치 육수 한 그릇으로 한숨 돌리기.' },
  lead: { ja: 'ミョルチククス（煮干しだしの麺）の専門店。看板の「국수」は麺のことです。', ko: '멸치국수 전문점. 간판의 ‘국수’가 면이라는 뜻이에요.' },
  facts: [
    { ja: 'メニュー', ko: '메뉴', v: { ja: 'ミョルチククス（煮干しだしの麺）', ko: '멸치국수 전문' } },
    { ja: '種類', ko: '종류', v: { ja: '麺の店', ko: '국숫집' } }
  ],
  postcard: { ja: '煮干しククスを一杯', ko: '멸치국수 한 그릇' },
  addr: { ko: '부산 금정구 금샘로 490', ja: '釜山市金井区 クムセム路490（南山洞）' },
  src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
  gpid: 'ChIJ1VOwED-RaDURokmNRS_YTic',
  photoPick: { main: [{ i: 1, a: '류서목 (Always Smile)' }], sign: [{ i: 0, a: '김현국' }] },
  lat: 35.266587, lng: 129.084734
};

export const SELLAS = {
  id: 'sellas', no: 5, type: 'cafe', pick: 'editor', scene: 'cafe',
  sign: '셀라스', reading: 'セラス',
  reason: { ja: 'クロワッサンで、ひと休み。', ko: '크루아상과 함께 잠깐 쉬어가기.' },
  lead: { ja: 'パンがずらりと並ぶベーカリーカフェ。店内のほかにテラス席もあります。', ko: '빵이 가득 진열된 베이커리 카페. 실내 말고 테라스 자리도 있어요.' },
  facts: [
    { ja: 'メニュー', ko: '메뉴', v: { ja: 'クロワッサン・パスタ', ko: '크루아상·파스타' } },
    { ja: '種類', ko: '종류', v: { ja: 'ベーカリーカフェ・複合文化空間', ko: '베이커리 카페·복합문화공간' } }
  ],
  postcard: { ja: 'カフェでひと休み', ko: '카페에서 쉬기' },
  addr: { ko: '부산 금정구 금샘로 538', ja: '釜山市金井区 クムセム路538（南山洞）' },
  src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
  gpid: 'ChIJ8yYOAlKRaDURu1nHICrVUP4',
  photoPick: { main: [{ i: 7, a: 'Alisa Kek' }], extra: [{ i: 3, a: 'LIMA LIMA' }, { i: 0, a: 'KI LEE' }] },
  lat: 35.270337, lng: 129.085359
};

// 表紙の写真（釜山外大の芝生広場と空。Google マップの写真）
export const COVER_PHOTO = { gpid: 'ChIJ9SDOYEr5IBURJUMErOuy4-s', want: [{ i: 6, a: 'Seung won Jeong (Alexandroseikof)' }, { i: 4 }], place: '부산외국어대학교' };

// ---- ほかの場所（本のページと地図に出す。誌面の見開きは OK のあとでつくる）----
// lead：公式情報で確認できた内容だけ。photoPick がないときは Google マップの 1 枚目の写真を使う。
const mini = o => ({ pick: 'editor', later: true, ...o });
export const OTHERS = [
  mini({ id: 'hwangga', no: 3, type: 'food', sign: '황가추어탕', reading: 'ファンガ・チュオタン',
    reason: { ja: '体があたたまるスープ。', ko: '몸이 따뜻해지는 추어탕.' },
    lead: { ja: 'チュオタン（ドジョウのスープ）の店。辛口の「オルクン チュオタン」もあります。', ko: '추어탕집. 얼큰추어탕도 있어요.' },
    postcard: { ja: 'チュオタンで温まる', ko: '추어탕으로 몸 녹이기' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    gpid: 'ChIJ-wmJKgCRaDURf7vz-S0Em8g', lat: 35.272288, lng: 129.085297 }),
  mini({ id: 'neuru', no: 4, type: 'food', sign: '느루한정식', reading: 'ヌル・ハンジョンシク',
    reason: { ja: '韓定食をひと膳。', ko: '한정식 한 상.' },
    lead: { ja: 'セットメニュー中心の韓定食。化学調味料を使わない店として紹介されています。', ko: '세트 메뉴 중심의 한정식. 화학조미료를 쓰지 않는 곳으로 소개돼 있어요.' },
    postcard: { ja: '韓定食をひと膳', ko: '한정식 한 상' },
    src: { ja: '韓国観光公社「대한민국 구석구석」', ko: '한국관광공사 「대한민국 구석구석」' },
    gpid: 'ChIJg1juKT-RaDURZsIsqdjqKmk', lat: 35.265663, lng: 129.085641 }),
  mini({ id: 'coffeemoms', no: 6, type: 'cafe', sign: '커피맘스', reading: 'コーヒーマムス',
    reason: { ja: 'ロースタリーのコーヒー。', ko: '로스터리 카페의 커피.' },
    lead: { ja: 'エスプレッソとアメリカーノが主なメニューのロースタリーカフェ。', ko: '에스프레소·아메리카노가 주요 메뉴인 로스터리 카페.' },
    postcard: { ja: 'ロースタリーの一杯', ko: '로스터리 커피 한 잔' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    gpid: 'ChIJzf4jfzqRaDURbbPha-xAClg', lat: 35.259038, lng: 129.083891 }),
  mini({ id: 'sagye', no: 7, type: 'cafe', sign: '금정사계', reading: 'クムジョンサゲ',
    reason: { ja: '塩パンと「石まんじゅう」。', ko: '소금빵과 금정돌만쥬.' },
    lead: { ja: '製菓名匠のベーカリーカフェ。塩パンと「金井トルマンジュ」が主なメニュー。', ko: '제과명장의 베이커리 카페. 소금빵과 금정돌만쥬가 주요 메뉴.' },
    postcard: { ja: '塩パンを買う', ko: '소금빵 사기' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    gpid: 'ChIJ4SoAj-eRaDURI0tQg6S1Mas', lat: 35.257037, lng: 129.084328 }),
  mini({ id: 'bufs', no: 8, type: 'spot', sign: '부산외국어대학교', reading: 'プサン外国語大学',
    reason: { ja: '芝生広場から朝日を。', ko: '잔디광장에서 보는 일출.' },
    lead: { ja: '芝生広場から、会東水源地のあいだに昇る朝日が見られると大学が紹介しています。', ko: '잔디광장에서 회동수원지 사이로 떠오르는 일출을 볼 수 있다고 대학이 소개했어요.' },
    postcard: { ja: '芝生広場で朝日', ko: '잔디광장 일출' },
    src: { ja: '釜山外国語大学（メトロ新聞 2023年12月）', ko: '부산외국어대학교 (메트로신문 2023년 12월)' },
    gpid: 'ChIJ9SDOYEr5IBURJUMErOuy4-s', photoPick: { main: [{ i: 6, a: 'Seung won Jeong (Alexandroseikof)' }, { i: 4 }] },
    lat: 35.267387, lng: 129.078766 }),
  mini({ id: 'yosan', no: 9, type: 'spot', sign: '요산김정한문학관', reading: 'ヨサン キム・ジョンハン文学館',
    reason: { ja: '作家の家と、壁画の道。', ko: '작가의 생가와 벽화 골목.' },
    lead: { ja: '小説家・金廷漢の文学館と生家。近くの約664mは壁画が並ぶ「ヨサン文学路」。', ko: '소설가 김정한의 문학관과 생가. 근처 약 664m는 벽화가 있는 요산문학로.' },
    postcard: { ja: '壁画の道を歩く', ko: '벽화길 걷기' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    gpid: 'ChIJmZS4kzuRaDURDdLdhbMl2Dg', lat: 35.272413, lng: 129.085859 }),
  mini({ id: 'geumjeongsan', no: 10, type: 'spot', sign: '금정산', reading: 'クムジョンサン（金井山）',
    reason: { ja: '大学の裏山は、国立公園。', ko: '학교 뒷산은 국립공원.' },
    lead: { ja: '2025年に韓国24番目の国立公園になりました。釜山外大のキャンパスはその斜面にあります。', ko: '2025년 한국의 24번째 국립공원이 됐어요. 부산외대 캠퍼스가 그 비탈에 있어요.' },
    postcard: { ja: '金井山を見上げる', ko: '금정산 올려다보기' },
    src: { ja: '釜山広域市（2025年11月）', ko: '부산광역시 (2025년 11월)' },
    gpid: 'ChIJWyOTUgCXaDURIVSd8zW81uk', approx: true, lat: 35.278087, lng: 129.054047 })
];

export const ALL = [HELLO, GUPOCHON, OTHERS[0], OTHERS[1], SELLAS, ...OTHERS.slice(2)];
export const byId = id => ALL.find(p => p.id === id);
export const noOf = p => String(p.no).padStart(2, '0');

// 実際の道は Google マップで（このサイトでは所要時間を出さない）
export const routeUrl = list => {
  const q = p => encodeURIComponent(`${p.lat},${p.lng}`);
  if (list.length === 1) return `https://www.google.com/maps/search/?api=1&query=${q(list[0])}`;
  const mids = list.slice(1, -1).map(q).join('%7C');
  return `https://www.google.com/maps/dir/?api=1&origin=${q(list[0])}&destination=${q(list[list.length - 1])}${mids ? `&waypoints=${mids}` : ''}`;
};
