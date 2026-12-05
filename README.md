# 寄り道 — 釜山外大から、ちょっと寄り道。
부산외대 IT프로젝트 과제 웹사이트 · 부산외대 주변 맛집·카페·명소 소개 (일본어 + 한국어)

사이트: https://younghun08.github.io/bufs-walk-guide/
예전 버전: https://younghun08.github.io/bufs-walk-guide/old/

## 폴더 구성
```
bufs-walk-guide/
├─ index.html, assets/, illust/   ← 빌드된 사이트 (GitHub Pages가 이걸 보여 줌, 직접 고치지 않기)
├─ site-src/                       ← 사이트 원본 (React + Vite)
│   ├─ src/data.js                 ← 장소 10곳 데이터 (글, 주소, 출처, 사진, 지도 좌표)
│   ├─ src/components/             ← 화면 구성 요소
│   └─ public/illust/              ← 교체용 일러스트 (실제 사진으로 바꿀 자리)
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

## 사진 바꾸는 법
1. 찍은 사진을 `site-src/public/photos/` 에 넣기 (예: `gupochon-food.jpg`)
2. `src/data.js` 에서 그 장소의 `photos` 경로를 `./photos/gupochon-food.jpg` 로 바꾸기
3. 실제 사진이 되면 `src/components/Photo.jsx` 의 '差し替え用イラスト' 표시를 빼고, 아래쪽 크레딧에 촬영자·게재 허락을 적기

## 지도에 핀 넣는 법
지금은 10곳 모두 좌표를 확인하지 못해서 남산역만 표시돼요 (`lat: null, lng: null`).
1. Google 지도에서 가게를 찾고, **도로명주소가 사이트의 주소와 같은지** 확인
2. 가게 위치를 마우스 오른쪽 클릭 → 맨 위 숫자(예: `35.2661, 129.0901`)를 눌러 복사
3. `src/data.js` 에서 그 장소의 `lat:` 에 앞 숫자, `lng:` 에 뒤 숫자를 넣기

## 원칙
- 일본어를 크게, 한국어를 바로 아래 작게
- 가격·영업시간·이동 시간은 확인되지 않아 싣지 않음
- 헬로우 삼겹살 = 留学生のおすすめ(유학생 추천), 나머지 9곳 = 制作者のおすすめ(제작자 추천)
