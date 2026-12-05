# 寄り道 — React 試作 / 리액트 시안

「釜山外大から、ちょっと寄り道。」のクリックできる試作です。
範囲: 表紙をめくる → 구포촌국수・셀라스 → 散歩に追加 → 散歩カード

- 公開版: `../prototype/` (GitHub Pages: /bufs-walk-guide/prototype/)
- 写真はすべて差し替え用イラスト(실제 가게 사진 아님)

## 실행 방법
```
cd prototype-src
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 생성 → ../prototype/ 에 복사
```
스택: React 18 + Vite 5, Tailwind 3, GSAP 3 (Flip), @react-three/fiber (표지 3D, 지연 로딩), React Leaflet + OSM (지도, 지연 로딩)
