# 寄り道 — 釜山外大から、ちょっと寄り道。
부산외대 IT프로젝트 과제 웹사이트 · 부산외대 주변 식당 7곳·카페 5곳·명소 5곳 소개 (일본어 + 한국어)

사이트: https://younghun08.github.io/bufs-walk-guide/
- `/preview/` 는 지금 사이트와 같은 내용이에요(시안을 먼저 올려 보는 자리).
- `/old/` 는 처음 만든 예전 사이트예요.

## 폴더 구성
```
bufs-walk-guide/
├─ index.html, assets/   ← 빌드된 사이트 (GitHub Pages가 이걸 보여 줌, 직접 고치지 않기)
├─ preview/              ← 시안 확인용 빌드 (지금은 루트와 같음)
├─ site-src/             ← 사이트 원본 (React + Vite + Tailwind + GSAP)
│   ├─ src/data.js           ← 장소 17곳 데이터 (글, 주소, 출처, 좌표, 사진 고르기)
│   ├─ src/config.js         ← Google·카카오 API 키 (사이트 주소에서만 동작하도록 제한됨)
│   └─ src/components/       ← 화면 구성 요소
│        ├─ Hero.jsx         ← 표지와 책 (PC는 CurlBook.jsx로 종이가 휘어지며 넘어감)
│        ├─ FoodCafe.jsx     ← 식당·카페 (탭 + 가로 슬라이드)
│        ├─ Spots.jsx        ← 명소 '산책 사진첩'
│        ├─ MapSheet.jsx     ← 사이트 안 구글 지도
│        └─ Walk.jsx         ← 내 산책 (엽서)
├─ v1-src/               ← 바로 전 버전(지도 중심 사이트)의 원본 — 보관용, 공개하지 않음
└─ old/                  ← 처음 만든 예전 사이트
```

## 고치고 다시 올리는 법
```
cd site-src
npm install          # 처음 한 번
npm run dev          # 내 컴퓨터에서 미리 보기
npm run build        # dist/ 폴더 생성
```
그다음 `site-src/dist/` 안의 파일을 저장소 맨 위(루트)에 덮어쓰고 커밋하면 사이트에 반영돼요.

## 사진·지도·출처
- 장소 사진: Google Places API (New)의 사용자 사진. 사진마다 촬영자 이름과 Google 표시를 붙여요. 사진 파일은 저장하지 않고 그때그때 불러와요.
- 지도: Google Maps JavaScript API. 구글 장소 정보(사진)는 구글 지도와 함께만 써요.
- 사진이 없는 곳: 헬로우 삼겹살·남산로는 카카오맵 로드뷰(2025년 11월 촬영), 카파도키아는 위치 지도로 보여 줘요.
- 거리는 모두 남산역·부산외대 기준 **직선거리**예요(실제로 걷는 길은 더 길어요).
- 확인한 사실만 써요. 가격·영업시간·도보 시간은 넣지 않았어요.
- 책장 넘김: [page-flip](https://github.com/Nodlik/StPageFlip) (MIT 라이선스)

## API 키
- Google 키: `younghun08.github.io`에서만 동작. 하루 사용 한도를 넉넉히(약 300) 올려 두는 걸 권장해요.
- 카카오 키: 카카오 디벨로퍼스의 JavaScript SDK 도메인에 `https://younghun08.github.io` 등록.
- 발표가 끝나면 Google Cloud 콘솔에서 키 삭제·결제 해지, 카카오 앱의 도메인 정리를 권장해요.

## 원칙
- 일본어를 크게, 한국어를 바로 아래 작게
- 헬로우 삼겹살은 '유학생 추천', 나머지는 '제작자 추천'
