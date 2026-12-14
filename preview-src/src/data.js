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
  food: { color: '#ea580c', ja: 'ごはん', ko: '식당', icon: '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M13 3l-2 7M18 4l-4 6"/>' },
  cafe: { color: '#4a2c12', ja: 'カフェ', ko: '카페', icon: '<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M9 3.5v2.5M12 3.5v2.5"/>' },
  spot: { color: '#15803d', ja: '名所', ko: '명소', icon: '<path d="M3 19l6-10 4 6 2.5-3.5L21 19z"/>' }
};
export const kindIcon = (type, size = 18, stroke = '#fff') =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${KIND[type].icon}</svg>`;

// ---- 留学生の行きつけ（表紙を開いた最初のページ）----
export const HELLO = {
  id: 'hello', no: 1, naver: '1370800023', type: 'food', pick: 'student',
  sign: '헬로우 삼겹살', reading: 'ハロー・サムギョプサル',
  // 写真の代わり：カカオマップのロードビュー（2025年11月9日撮影、店の正面）
  kv: { pano: 1202533631, lat: 35.266897, lng: 129.090355, pan: 165, tilt: 0, zoom: -2, stamp: { pan: 186, zoom: -1 }, stampNarrow: { pan: 200, zoom: -2 }, cardNarrow: { pan: 177 }, feature: { pan: 180, zoom: -3 }, featureNarrow: { pan: 188, tilt: -4, zoom: -3 }, sign: { pan: 188, tilt: 2, zoom: 0 }, date: '2025年11月', dateKo: '2025년 11월' },
  quote: { ja: 'サムギョプサルがおいしくて、何度も通いました。', ko: '삼겹살이 맛있어서 여러 번 찾았어요.' },
  who: { ja: '釜山外大の日本人留学生（インタビューより）', ko: '부산외대 일본인 유학생 (인터뷰에서)' },
  reason: { ja: '釜山外大の留学生が何度も足を運んだお店。', ko: '부산외대 유학생이 여러 번 찾은 삼겹살집.' },
  lead: { ja: 'インタビューした日本人留学生が、サムギョプサルがおいしくて何度も通ったという店。通ううちに、お店からサービスをしてもらうこともあったそうです。南山駅のすぐ近くです。', ko: '인터뷰한 일본인 유학생이 삼겹살이 맛있어서 여러 번 찾았다는 가게. 다니는 동안 가게에서 서비스를 받기도 했대요. 남산역 바로 근처예요.' },
  // 本（誌面）のページに載せる、インタビューの要約（引用ではないので「」は付けない）
  // 表紙＝学生の声（引用）、カード＝外観と一言、誌面＝この話、と分けて同じ文を繰り返さない
  visit: { ja: '留学生は何度も通ううちに、お店からサービスをしてもらったこともあるそうです。', ko: '유학생은 여러 번 다니면서 가게에서 서비스를 받은 적도 있대요.' },
  postcard: { ja: 'サムギョプサルを焼く', ko: '삼겹살 굽기' },
  addr: { ko: '부산 금정구 남산로 17 1층', ja: '釜山市金井区 ナムサン路17 1階' },
  src: { ja: '日本人留学生へのインタビュー／住所：カカオマップ「헬로우삼겹살 남산점」', ko: '일본인 유학생 인터뷰 / 주소: 카카오맵 「헬로우삼겹살 남산점」' },
  mapLink: { url: 'https://place.map.kakao.com/1762054216', ja: 'カカオマップで見る', ko: '카카오맵에서 보기' },
  lat: 35.266804, lng: 129.090354
};

// ---- この試作で誌面をつくる 2 か所 ----
export const GUPOCHON = {
  id: 'gupochon', no: 3, naver: '11571808', type: 'food', pick: 'editor', scene: 'foodSign',
  sign: '구포촌국수', reading: 'クポチョン・ククス',
  reason: { ja: '煮干しだしの一杯で、ほっとする。', ko: '멸치 육수 한 그릇으로 한숨 돌리기.' },
  lead: { ja: 'ミョルチククス（煮干しだしの麺）の専門店。看板の「국수」は麺のことです。', ko: '멸치 육수로 끓인 국수 전문점이에요.' },
  facts: [
    { ja: 'メニュー', ko: '메뉴', v: { ja: 'ミョルチククス（煮干しだしの麺）', ko: '멸치국수 전문' } },
    { ja: '種類', ko: '종류', v: { ja: '麺の店', ko: '국숫집' } }
  ],
  postcard: { ja: '煮干しククスを一杯', ko: '멸치국수 한 그릇' },
  addr: { ko: '부산 금정구 금샘로 490', ja: '釜山市金井区 クムセム路490（南山洞）' },
  src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
  // 確認ずみの言葉の説明（lead の 2 文目と同じ内容）。写真の代わりの紙に小さく出し、そのときは lead から外して二度言わない
  gloss: { ja: '국수＝麺', from: '看板の「국수」は麺のことです。' },
  gpid: 'ChIJ1VOwED-RaDURokmNRS_YTic',
  photoPick: { main: [{ i: 1, a: '류서목 (Always Smile)' }], sign: [{ i: 0, a: '김현국' }] },
  lat: 35.266587, lng: 129.084734
};

export const SELLAS = {
  id: 'sellas', no: 9, naver: '1853991691', type: 'cafe', pick: 'editor', scene: 'cafe',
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
  mini({ id: 'hwangga', no: 4, naver: '1387878213', type: 'food', sign: '황가추어탕', reading: 'ファンガ・チュオタン',
    reason: { ja: '体があたたまるスープ。', ko: '몸이 따뜻해지는 추어탕.' },
    lead: { ja: 'チュオタン（ドジョウのスープ）の店。辛口の「オルクン チュオタン」もあります。', ko: '추어탕집. 얼큰추어탕도 있어요.' },
    postcard: { ja: 'チュオタンで温まる', ko: '추어탕으로 몸 녹이기' },
    addr: { ko: '부산 금정구 금샘로 560', ja: '釜山市金井区 クムセム路560（南山洞）' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    photoPick: { main: [{ i: 1, a: 'Marsopla Kim' }] }, gpid: 'ChIJ-wmJKgCRaDURf7vz-S0Em8g', lat: 35.272288, lng: 129.085297 }),
  mini({ id: 'neuru', no: 5, type: 'food', sign: '느루한정식', reading: 'ヌル・ハンジョンシク',
    reason: { ja: '韓定食をひと膳。', ko: '한정식 한 상.' },
    lead: { ja: 'セットメニュー中心の韓定食。化学調味料を使わない店として紹介されています。', ko: '세트 메뉴 중심의 한정식. 화학조미료를 쓰지 않는 곳으로 소개돼 있어요.' },
    postcard: { ja: '韓定食をひと膳', ko: '한정식 한 상' },
    addr: { ko: '부산 금정구 금샘로 478', ja: '釜山市金井区 クムセム路478' },
    src: { ja: '韓国観光公社「대한민국 구석구석」', ko: '한국관광공사 「대한민국 구석구석」' },
    gpid: 'ChIJg1juKT-RaDURZsIsqdjqKmk', lat: 35.265663, lng: 129.085641 }),
  mini({ id: 'coffeemoms', no: 10, naver: '1726970709', type: 'cafe', sign: '커피맘스', reading: 'コーヒーマムス',
    reason: { ja: 'ロースタリーのコーヒー。', ko: '로스터리 카페의 커피.' },
    lead: { ja: 'エスプレッソとアメリカーノが主なメニューのロースタリーカフェ。', ko: '에스프레소·아메리카노가 주요 메뉴인 로스터리 카페.' },
    postcard: { ja: 'ロースタリーの一杯', ko: '로스터리 커피 한 잔' },
    addr: { ko: '부산 금정구 금샘로 403', ja: '釜山市金井区 クムセム路403（久瑞洞）' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    photoPick: { main: [{ i: 1, a: 'shin-young kang' }] }, gpid: 'ChIJzf4jfzqRaDURbbPha-xAClg', lat: 35.259038, lng: 129.083891 }),
  mini({ id: 'sagye', no: 11, type: 'cafe', sign: '금정사계', reading: 'クムジョンサゲ',
    reason: { ja: '塩パンと「石まんじゅう」。', ko: '소금빵과 금정돌만쥬.' },
    lead: { ja: '製菓名匠のベーカリーカフェ。塩パンと「金井トルマンジュ」が主なメニュー。', ko: '제과명장의 베이커리 카페. 소금빵과 금정돌만쥬가 주요 메뉴.' },
    postcard: { ja: '塩パンを買う', ko: '소금빵 사기' },
    addr: { ko: '부산 금정구 금샘로 379', ja: '釜山市金井区 クムセム路379（久瑞洞）' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    photoPick: { main: [{ i: 4, a: '금정사계(GEUMJEONGSAGYE)' }] }, gpid: 'ChIJ4SoAj-eRaDURI0tQg6S1Mas', lat: 35.257037, lng: 129.084328 }),
  mini({ id: 'bufs', no: 14, type: 'spot', sign: '부산외국어대학교', signBreak: ['부산외국어', '대학교'], reading: 'プサン外国語大学',
    reason: { ja: '芝生広場の向こうに、山の稜線。', ko: '잔디광장 너머로 이어지는 산 능선.' },
    lead: { ja: '大学によると、芝生広場からは会東水源地の方向に昇る朝日が見られます。', ko: '대학에 따르면 잔디광장에서 회동수원지 사이로 떠오르는 일출을 볼 수 있어요.' },
    postcard: { ja: '芝生広場で朝日', ko: '잔디광장 일출' },
    addr: { ko: '부산 금정구 금샘로485번길 65', ja: '釜山市金井区 クムセム路485番ギル65（南山洞）' },
    src: { ja: '釜山外国語大学（メトロ新聞 2023年12月）', ko: '부산외국어대학교 (메트로신문 2023년 12월)' },
    gpid: 'ChIJ9SDOYEr5IBURJUMErOuy4-s', photoPick: { main: [{ i: 6, a: 'Seung won Jeong (Alexandroseikof)' }, { i: 4 }] },
    lat: 35.267387, lng: 129.078766 }),
  mini({ id: 'yosan', no: 16, type: 'spot', sign: '요산김정한문학관', signBreak: ['요산', '김정한문학관'], reading: 'ヨサン キム・ジョンハン文学館',
    reason: { ja: '作家の家と、壁画の道。', ko: '작가의 생가와 벽화 골목.' },
    lead: { ja: '小説家・金廷漢の文学館と生家。近くの約664mは壁画が並ぶ「ヨサン文学路」。', ko: '소설가 김정한의 문학관과 생가. 근처 약 664m는 벽화가 있는 요산문학로.' },
    postcard: { ja: '壁画の道を歩く', ko: '벽화길 걷기' },
    addr: { ko: '부산 금정구 팔송로 60-6', ja: '釜山市金井区 パルソン路60-6（南山洞）' },
    src: { ja: '金井区文化観光', ko: '금정구 문화관광' },
    gpid: 'ChIJmZS4kzuRaDURDdLdhbMl2Dg', lat: 35.272413, lng: 129.085859 }),
  mini({ id: 'geumjeongsan', no: 18, type: 'spot', sign: '금정산', reading: 'クムジョンサン（金井山）',
    reason: { ja: '大学の裏山は、国立公園。', ko: '학교 뒷산은 국립공원.' },
    lead: { ja: '2025年に韓国24番目の国立公園になりました。釜山外大のキャンパスはその斜面にあります。', ko: '2025년 한국의 24번째 국립공원이 됐어요. 부산외대 캠퍼스가 그 비탈에 있어요.' },
    postcard: { ja: '金井山を見上げる', ko: '금정산 올려다보기' },
    addr: { ko: '부산 금정구 일대 (금정산국립공원)', ja: '釜山市金井区一帯（金井山国立公園）' },
    src: { ja: '釜山広域市（2025年11月）', ko: '부산광역시 (2025년 11월)' },
    photoPick: { main: [{ i: 3, a: 'HD Kim' }] }, gpid: 'ChIJWyOTUgCXaDURIVSd8zW81uk', approx: true, lat: 35.278087, lng: 129.054047 }),
  // ---- 2026-12 追加（出典：金井区「한눈에 보는 금정맛집」、韓国観光公社、釜山広域市）----
  mini({ id: 'iraira', no: 6, naver: '13036248', type: 'food', sign: '이랴이랴', reading: 'イリャイリャ（南山店）',
    reason: { ja: '牛カルビを、塩か味付けで焼く。', ko: '소갈빗살을 소금·양념으로 굽는 집.' },
    lead: { ja: '牛カルビ（갈빗살）の塩焼き・味付け焼きと、牛バラ入りスンドゥブ鍋が主なメニュー。', ko: '소갈빗살 소금·양념구이와 우삼겹순두부전골이 주요 메뉴.' },
    postcard: { ja: '牛カルビを焼く', ko: '소갈빗살 굽기' },
    addr: { ko: '부산 금정구 중앙대로 1975', ja: '釜山市金井区 中央大路1975（南山洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
    photoPick: { main: [{ i: 2, a: 'K M' }] }, gpid: 'ChIJQwBQwkGRaDURh-9VbgCL6CU', lat: 35.260711, lng: 129.091106 }),
  mini({ id: 'qingdao', no: 7, naver: '1207533514', type: 'food', sign: '칭따오중식요리집', reading: 'チンタオ中華料理店',
    reason: { ja: '韓国式の中華で、チャジャン麺。', ko: '한국식 중식, 짜장면 한 그릇.' },
    lead: { ja: '海鮮の大皿チャジャン麺（해물쟁반짜장）と、牛肉入りチャンポン（차돌짬뽕）が主なメニュー。', ko: '해물쟁반짜장과 차돌짬뽕이 주요 메뉴인 중식당.' },
    postcard: { ja: 'チャジャン麺を食べる', ko: '짜장면 먹기' },
    addr: { ko: '부산 금정구 범어천로31번길 42', ja: '釜山市金井区 汎魚川路31番ギル42（南山洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
    photoPick: { main: [{ i: 3, a: '이용우' }] }, gpid: 'ChIJQWKMUj6RaDUR-Uw7x6pY6R0', lat: 35.267017, lng: 129.089885 }),
  mini({ id: 'cappadocia', no: 8, type: 'food', sign: '카파도키아', reading: 'カッパドキア',
    reason: { ja: '外大の町で、トルコ料理。', ko: '외대 동네에서 튀르키예 음식.' },
    lead: { ja: 'ケバブとピザが主なメニューのトルコ料理店。', ko: '케밥과 피자가 주요 메뉴인 튀르키예 음식점.' },
    postcard: { ja: 'ケバブを食べる', ko: '케밥 먹기' },
    addr: { ko: '부산 금정구 금단로 123-9', ja: '釜山市金井区 クムダン路123-9（南山洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」（ブルーリボン）', ko: '금정구 문화관광 「한눈에 보는 금정맛집」 (블루리본)' },
    lat: 35.259848, lng: 129.092213 }), // Google マップに店がないので、住所の位置
  // インタビューに出てきた店（留学生が韓国に来て最初に行った店）。おすすめではないので「インタビューに登場」と表示
  mini({ id: 'hoho', no: 2, naver: '1087783622', type: 'food', interview: true, sign: '호호감자탕', reading: 'ホホ・カムジャタン',
    reason: { ja: '留学生が、韓国で最初に入ったお店。', ko: '유학생이 한국에 와서 처음 가 본 가게.' },
    lead: { ja: 'カムジャタン（豚の背骨とじゃがいもの鍋）の店。インタビューした留学生が、韓国に来て最初に行ったお店です。ここで青唐辛子をかじってみたら辛すぎて、もう二度と食べないと決めたそうです。', ko: '감자탕집. 인터뷰한 유학생이 한국에 와서 처음 가 본 가게예요. 여기서 풋고추를 먹어 봤는데 너무 매워서, 다시는 안 먹기로 했대요.' },
    postcard: { ja: 'カムジャタンを食べる', ko: '감자탕 먹기' },
    addr: { ko: '부산 금정구 남산로 27 1층', ja: '釜山市金井区 ナムサン路27 1階' },
    src: { ja: '日本人留学生へのインタビュー／住所：カカオマップ「호호감자탕 남산점」', ko: '일본인 유학생 인터뷰 / 주소: 카카오맵 「호호감자탕 남산점」' },
    mapLink: { url: 'https://place.map.kakao.com/217374823', ja: 'カカオマップで見る', ko: '카카오맵에서 보기' },
    gpid: 'ChIJmXcXqj-RaDURhkQwr-aEioA', lat: 35.2668353, lng: 129.0893756 }),
  mini({ id: 'farm471', no: 12, naver: 'search:더팜471', type: 'cafe', sign: '더팜471', reading: 'ザ・ファーム471',
    reason: { ja: '梵魚寺の森を眺めるカフェ。', ko: '범어사 숲이 보이는 카페.' },
    lead: { ja: '手作りバニラビーンズラテと塩パンが主なメニュー。梵魚寺の森の眺めが特徴として紹介されています。', ko: '수제 바닐라빈 라떼와 소금빵이 주요 메뉴. 범어사 숲 뷰로 소개돼 있어요.' },
    postcard: { ja: '森を見ながらラテ', ko: '숲 보며 라떼' },
    addr: { ko: '부산 금정구 하마2길 28-17', ja: '釜山市金井区 ハマ2ギル28-17（青龍洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
    photoPick: { main: [{ i: 5, a: 'Park H. Y ULB' }] }, gpid: 'ChIJm1BP7zGRaDURDi8MVKaRc1o', lat: 35.277681, lng: 129.076951 }),
  mini({ id: 'ops', no: 13, naver: '16609198', type: 'cafe', sign: '옵스', reading: 'オプス',
    reason: { ja: '釜山を代表するパン屋。', ko: '부산을 대표하는 빵집.' },
    lead: { ja: 'オレンジソボロパンとプルーンデニッシュが主なメニュー。「釜山代表の製菓店」として紹介されています。', ko: '오렌지소보로빵과 푸룬데니쉬가 주요 메뉴. 부산 대표 제과점으로 소개돼 있어요.' },
    postcard: { ja: 'パンを買う', ko: '빵 사기' },
    addr: { ko: '부산 금정구 금강로 477', ja: '釜山市金井区 金剛路477（久瑞洞）' },
    src: { ja: '金井区文化観光「한눈에 보는 금정맛집」', ko: '금정구 문화관광 「한눈에 보는 금정맛집」' },
    photoPick: { main: [{ i: 3, a: 'YS KIM' }] }, gpid: 'ChIJcTvjw16RaDURSLz0dZummJw', lat: 35.249935, lng: 129.087722 }),
  mini({ id: 'namsanro', no: 15, type: 'spot', sign: '남산로', reading: 'ナムサン路（南山路）',
    reason: { ja: '留学生と町が出会う通り。', ko: '유학생과 동네가 만나는 거리.' },
    lead: { ja: '南山駅の近くの通り。金井区と釜山外大、商店会が「グローカル文化 in 南山フェスティバル」を開いています。', ko: '남산역 근처 거리. 금정구·부산외대·남산로 상인회가 ‘글로컬 문화 in 남산 페스티벌’을 열어요.' },
    postcard: { ja: '南山路をぶらぶら', ko: '남산로 걷기' },
    addr: { ko: '부산 금정구 남산로 13~27 일원', ja: '釜山市金井区 ナムサン路13〜27一帯' },
    src: { ja: '釜山広域市（2026年9月のフェスティバル案内）、韓国観光公社', ko: '부산광역시 (2026년 9월 축제 안내), 한국관광공사' },
    gq: '부산 금정구 남산로 27', lat: 35.266763, lng: 129.089372,
    // 写真の代わり：Google ストリートビュー（2017年12月撮影、南山路27付近から通りを見る）
    // 写真の代わり：カカオマップのロードビュー（2025年11月9日撮影、南山路を東向きに）。読み込めないときは Google ストリートビュー（2017年12月）
    kv: { pano: 1202533613, lat: 35.266939, lng: 129.089367, pan: 92, tilt: 0, date: '2025年11月', dateKo: '2025년 11월' },
    sv: { pano: 'KoWknaHWV5LZ5fxi8_x9Kg', heading: 95, pitch: 2, date: '2017年12月', dateKo: '2017년 12월' } }),
  mini({ id: 'beomeosa', no: 17, type: 'spot', sign: '범어사', reading: 'ポモサ（梵魚寺）',
    reason: { ja: '1300年の歴史がある山寺。', ko: '1300년 역사의 산사.' },
    lead: { ja: '678年に義湘大師が建てたと伝わる寺。海印寺・通度寺とともに嶺南の三大寺院に数えられます。入場は無料。', ko: '678년 의상대사가 세웠다고 전해지는 절. 해인사·통도사와 함께 영남 3대 사찰. 입장 무료.' },
    postcard: { ja: '梵魚寺をお参り', ko: '범어사 둘러보기' },
    addr: { ko: '부산 금정구 범어사로 250', ja: '釜山市金井区 梵魚寺路250（青龍洞）' },
    src: { ja: '韓国観光公社「대한민국 구석구석」', ko: '한국관광공사 「대한민국 구석구석」' },
    photoPick: { main: [{ i: 1, a: '慧慧' }] }, gpid: 'ChIJsQ63-9KWaDURQmHr0J6VF_4', lat: 35.28399, lng: 129.068764 })
];

export const ALL = [HELLO, GUPOCHON, SELLAS, ...OTHERS].sort((a, b) => a.no - b.no);
export const byId = id => ALL.find(p => p.id === id);
export const noOf = p => String(p.no).padStart(2, '0');

// 実際の道は Google マップで（このサイトでは所要時間を出さない）
// Google マップ：その場所の「お店のページ」を開く（座標ではなく Google の場所 ID で。名前・住所・写真がそろって出る）
// Google マップに載っていない店（ハロー・サムギョプサルは南山洞の店が Google マップになく、名前で探すと別の支店が出る）は、
// 名前では探さず、その場所の座標にピンを立てる。
export const placeUrl = p => {
  const enc = encodeURIComponent;
  if (p.gpid) return `https://www.google.com/maps/search/?api=1&query=${enc(p.sign)}&query_place_id=${p.gpid}`;
  return `https://www.google.com/maps/search/?api=1&query=${enc(`${p.lat},${p.lng}`)}`;
};
// 歩く道順：Google マップは韓国では徒歩の道案内ができない（2026年12月に確認）ので、カカオマップの徒歩ルートで開く。
// 選んだ順に、出発 → 経由 → 到着。このサイトでは 6 か所まで渡す（動くのを確かめた数。7 か所目からは画面で知らせる）。
export const ROUTE_MAX = 6;
export const routeUrl = list => {
  const pt = p => `${encodeURIComponent(p.sign)},${p.lat},${p.lng}`;
  const l = list.slice(0, ROUTE_MAX);
  if (l.length === 1) return `https://map.kakao.com/link/to/${pt(l[0])}`;
  return `https://map.kakao.com/link/by/walk/${l.map(pt).join('/')}`;
};

// 営業時間・メニュー・値段は、このサイトには書かない（変わる情報なので）。NAVER マップのお店のページで見てもらう。
// naver：お店のページの番号（영훈さんが NAVER マップで住所を確かめて選んだもの）。'search:名前' はページが一つに決まらなかった店（検索結果を開く）
export const naverUrl = p => {
  if (!p.naver) return null;
  if (p.naver.startsWith('search:')) return `https://map.naver.com/p/search/${encodeURIComponent(p.naver.slice(7))}`;
  return `https://map.naver.com/p/entry/place/${p.naver}`;
};
