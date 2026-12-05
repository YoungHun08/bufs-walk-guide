# 寄り道 — 釜山外大から、ちょっと寄り道。
부산외대 IT프로젝트 과제 웹사이트 · 부산외대 주변 맛집·카페·명소 소개 (일본어 + 한국어)

사이트: https://younghun08.github.io/bufs-walk-guide/
예전 버전: https://younghun08.github.io/bufs-walk-guide/old/

## 폴더 구성
```
bufs-walk-guide/
├─ index.html, assets/           ← 빌드된 사이트 (GitHub Pages가 이걸 보여 줌, 직접 고치지 않기)
├─ site-src/                       ← 사이트 원본 (React + Vite)
│   ├─ src/data.js                 ← 장소 10곳 데이터 (글, 주소, 출처, 지도 좌표)
│   └─ src/components/             ← 화면 구성 요소 (MapView.jsx = 지도, 핀, 설명 말풍선)
└─ old/                            ← 예전 사이트 (간판 한글 중심 디자인)
```

## 고치고 다시 올리는 법
```
cd site-src
npm install          # 처음 한 번
npm run dev          # 내 컴퓨터에서 미리 보기
npm run build        # dist/ 폴더 생성
```
그다음 `site-src/dist/` 안의 파일을 저장소 맨 위(루트)에 덮어쓰고 커밋하면 사이트에 반영돼요.

## 지도와 핀
- 사진 대신 장소마다 지도가 나오고, 그 장소의 핀(파란색)과 설명 말풍선이 처음부터 열려 있어요.
- 맨 아래 '전체 지도'에서는 10곳 핀을 모두 보고, 핀을 누르면 설명이 나와요.
- 좌표는 Google 지도에서 '가게 이름+주소'와 '도로명주소'를 각각 검색해 두 위치가 40m 안으로 일치한 곳만 넣었어요 (2026-12-05 확인).
- 헬로우 삼겹살은 남산역 근처에서 찾지 못해 핀이 없어요. 주소를 알게 되면 `src/data.js`의 `STUDENT_PICK`에 `addr`, `lat`, `lng`를 넣으면 돼요.
- 좌표 얻는 법: Google 지도에서 가게 위치를 마우스 오른쪽 클릭 → 맨 위 숫자(예: `35.2661, 129.0901`)를 눌러 복사 → 앞 숫자는 `lat`, 뒤 숫자는 `lng`

## 핀을 누르면 나오는 구글 지도 사진
- Google Places API (New)로 가게 사진 3장과 촬영자 이름을 불러와요 (`site-src/src/googlePhotos.js`).
- API 키는 `site-src/src/config.js`에 있어요. `younghun08.github.io`에서만, Places API (New)만 쓸 수 있게 제한돼 있어요.
- 다른 주소(내 컴퓨터의 `npm run dev` 등)에서는 키 제한 때문에 사진이 안 떠요. 테스트하려면 Google Cloud 콘솔에서 키의 웹사이트 제한에 `http://localhost:5173/*`를 잠깐 추가하세요.
- 발표가 끝나면 Google Cloud 콘솔에서 키를 삭제하거나 결제 계정을 해지하는 걸 권장해요.

## 원칙
- 일본어를 크게, 한국어를 바로 아래 작게
- 가격·영업시간·이동 시간은 확인되지 않아 싣지 않음
- 헬로우 삼겹살 = 留学生のおすすめ(유학생 추천), 나머지 9곳 = 制作者のおすすめ(제작자 추천)
