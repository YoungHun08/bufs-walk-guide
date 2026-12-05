import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Places from './components/Places.jsx';
import MapSection from './components/MapSection.jsx';
import { useReducedMotion } from './hooks.js';

// 紹介だけのサイト：表紙 → 留学生の行きつけ → 食べる → カフェ → 名所 → 地図
export default function App() {
  const reduce = useReducedMotion();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Places reduce={reduce} />
        <MapSection />
      </main>
      <footer className="border-t border-rule">
        <div className="mx-auto max-w-[1360px] px-4 md:px-8 py-10 text-[12px] text-muted leading-relaxed grid md:grid-cols-2 gap-6">
          <div>
            <p className="font-mincho font-extrabold text-ink text-[20px]">寄り道 <span lang="ko" className="ko font-sans text-[12px] text-muted">잠깐 동네 한 바퀴</span></p>
            <p className="mt-2">釜山外国語大学 IT プロジェクト（2026）</p>
            <p lang="ko" className="ko">부산외국어대학교 IT 프로젝트 (2026)</p>
          </div>
          <div>
            <p>地図の位置は、Googleマップで「店名＋住所」と「道路名住所」をそれぞれ検索し、2つが一致した場所だけ載せています（2026年12月確認）。헬로우 삼겹살はカカオマップの住所、金井山は国立公園の代表地点です。</p>
            <p lang="ko" className="ko">지도 위치는 구글 지도에서 ‘가게 이름+주소’와 ‘도로명주소’를 각각 검색해 두 위치가 일치한 곳만 실었습니다 (2026년 12월 확인). 헬로우 삼겹살은 카카오맵의 주소, 금정산은 국립공원의 대표 지점입니다.</p>
            <p className="mt-2">価格・営業時間・移動時間は、確認できていないため載せていません。</p>
            <p lang="ko" className="ko">가격·영업시간·이동 시간은 확인되지 않아 싣지 않았습니다.</p>
            <p className="mt-2">地図 © OpenStreetMap contributors · Leaflet</p>
          </div>
        </div>
      </footer>
    </>
  );
}
