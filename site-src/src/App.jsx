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
            <p>写真はすべて試作用のイラストです。実際の店の写真ではありません。撮影した写真に差し替え、撮影者と掲載許可をここに記載します。</p>
            <p lang="ko" className="ko">사진은 모두 시험용 일러스트이며 실제 가게 사진이 아닙니다. 직접 찍은 사진으로 바꾸고 촬영자·게재 허락을 여기에 적습니다.</p>
            <p className="mt-2">価格・営業時間・移動時間は、確認できていないため載せていません。</p>
            <p lang="ko" className="ko">가격·영업시간·이동 시간은 확인되지 않아 싣지 않았습니다.</p>
            <p className="mt-2">地図 © OpenStreetMap contributors · Leaflet</p>
          </div>
        </div>
      </footer>
    </>
  );
}
