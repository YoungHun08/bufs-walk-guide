import { useState } from 'react';
import Bi from './components/Bi.jsx';
import Hero from './components/Hero.jsx';
import Spread from './components/Spread.jsx';
import MapSheet from './components/MapSheet.jsx';
import { WalkTray, Postcard } from './components/Walk.jsx';
import { WalkProvider, useWalk } from './walk.jsx';
import { useReducedMotion } from './hooks.js';
import { ALL, KIND, kindIcon } from './data.js';

function Header({ onMapAll, onPostcard }) {
  const { walk } = useWalk();
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-[1360px] h-[60px] md:h-[68px] px-4 md:px-8 flex items-center justify-between gap-3">
        <a href="#top" onClick={e => { e.preventDefault(); go('top'); }} className="flex items-baseline gap-2">
          <span className="font-mincho font-extrabold text-[24px] md:text-[28px] leading-none">寄り道</span>
          <span lang="ko" className="ko text-[11px] text-muted hidden sm:inline">잠깐 동네 한 바퀴</span>
        </a>
        <nav className="flex items-center gap-1">
          <button type="button" onClick={() => go('places')} className="px-2.5 min-h-[44px] rounded-full hover:bg-paper2"><Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /></button>
          <button type="button" onClick={onMapAll} className="px-2.5 min-h-[44px] rounded-full hover:bg-paper2"><Bi ja="地図" ko="지도" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /></button>
          <button type="button" onClick={onPostcard} disabled={!walk.length} className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 min-h-[44px] rounded-full border border-ink/20 disabled:opacity-40">
            <Bi ja="私の散歩" ko="내 산책" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" />
            <span className={`min-w-[26px] h-[26px] rounded-full grid place-items-center text-[12px] font-bold ${walk.length ? 'bg-blue text-white' : 'bg-paper2 text-muted'}`}>{walk.length}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

function Inner() {
  const reduce = useReducedMotion();
  const [map, setMap] = useState(null);       // { focusId, returnTo, walk }
  const [card, setCard] = useState(false);
  const { walk } = useWalk();

  const openMap = (focusId, returnTo) => setMap({ focusId, returnTo });
  // 地図を閉じたら、見ていたカードにそのまま戻る（スクロール位置は変えず、カードを光らせて知らせる）
  const closeMap = () => {
    const m = map; setMap(null);
    if (m?.walk) { setCard(true); return; }
    const el = m?.returnTo && document.getElementById(m.returnTo);
    if (el) {
      el.focus({ preventScroll: true });
      const r = el.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 80) el.scrollIntoView({ block: 'center' });
      el.classList.remove('yd-flash'); void el.offsetWidth; el.classList.add('yd-flash');
    }
  };
  const gotoPlace = id => {
    setMap(null);
    const el = document.getElementById(`place-${id}`);
    if (!el) return;
    el.scrollIntoView({ block: 'start' });
    el.focus({ preventScroll: true }); el.classList.remove('yd-flash'); void el.offsetWidth; el.classList.add('yd-flash');
  };

  return (
    <>
      <Header onMapAll={() => openMap(null, null)} onPostcard={() => setCard(true)} />
      <main className={walk.length ? 'pb-28' : ''}>
        <Hero onMap={openMap} reduce={reduce} />
        <section id="places" className="scroll-mt-20 mx-auto max-w-[1360px] px-4 md:px-8 pb-20">
          <header className="border-t-2 border-ink pt-5 mb-10 md:mb-14 flex items-end justify-between gap-2">
            <h2 className="flex items-baseline gap-4">
              <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">02</span>
              <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">街をのぞく
                <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">동네 둘러보기</span></span>
            </h2>
            <p className="text-[12px] font-bold tracking-[.3em] text-muted">TOWN</p>
          </header>
          {/* 種類へのジャンプ */}
          <nav aria-label="種類" className="-mt-4 mb-14 flex flex-wrap gap-2">
            {['food', 'cafe', 'spot'].map(k => (
              <a key={k} href={`#sec-${k}`} onClick={e => { e.preventDefault(); document.getElementById(`sec-${k}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }}
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-paper px-4 min-h-[44px] hover:border-ink">
                <span className="w-5 h-5 rounded-full grid place-items-center" style={{ background: KIND[k].color }} dangerouslySetInnerHTML={{ __html: kindIcon(k, 12) }} />
                <Bi ja={`${KIND[k].ja} ${ALL.filter(p => p.type === k).length}`} ko={KIND[k].ko} className="text-[14px] font-bold leading-tight" subClass="text-[10px]" />
              </a>
            ))}
          </nav>
          {/* 種類ごとに、すべての場所を誌面で（写真の左右を交互に） */}
          {['food', 'cafe', 'spot'].map((k, si) => {
            const list = ALL.filter(p => p.type === k);
            return (
              <div key={k} id={`sec-${k}`} className="scroll-mt-24 mb-24 md:mb-32">
                <div className="flex items-center gap-3 mb-10 md:mb-14">
                  <span className="w-9 h-9 rounded-full grid place-items-center" style={{ background: KIND[k].color }} dangerouslySetInnerHTML={{ __html: kindIcon(k, 18) }} />
                  <p className="font-mincho font-extrabold text-[clamp(22px,2.4vw,32px)] leading-none">{KIND[k].ja}
                    <span lang="ko" className="ko font-sans font-bold text-muted text-[13px] ml-2">{KIND[k].ko} · {list.length}곳</span></p>
                  <span aria-hidden className="flex-1 h-px bg-rule" />
                  <span className="text-[11px] font-bold tracking-[.25em] text-muted">{['EAT', 'CAFE', 'SEE'][si]}</span>
                </div>
                <div className="flex flex-col gap-20 md:gap-28">
                  {list.map((p, i) => <Spread key={p.id} p={p} flip={i % 2 === 1} onMap={openMap} reduce={reduce} />)}
                </div>
              </div>
            );
          })}
        </section>
      </main>
      <footer className="border-t border-rule">
        <div className="mx-auto max-w-[1360px] px-4 md:px-8 py-10 pb-32 text-[12px] text-muted leading-relaxed grid md:grid-cols-2 gap-6">
          <div>
            <p className="font-mincho font-extrabold text-ink text-[20px]">寄り道 <span className="font-sans text-[12px] text-muted">試作</span></p>
            <p className="mt-2">釜山外国語大学 IT プロジェクト（2026）<span lang="ko" className="ko block">부산외국어대학교 IT 프로젝트 (2026)</span></p>
          </div>
          <div>
            <p>写真は Google マップに投稿された写真を、その場で読み込んで表示しています（保存していません）。撮影者名は各写真に記載しています。<span lang="ko" className="ko block">사진은 구글 지도에 올라온 사진을 그때그때 불러와 보여 줘요 (저장하지 않아요). 촬영자 이름은 각 사진에 적었어요.</span></p>
            <p className="mt-2">このサイトは Google マップ（Google Maps Platform）を使っています。<a className="underline" href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener">Google マップ利用規約</a> · <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google プライバシーポリシー</a></p>
            <p className="mt-2">価格・営業時間・所要時間は、確認できていないため載せていません。距離は南山駅・釜山外大からの直線距離です。<span lang="ko" className="ko block">가격·영업시간·걸리는 시간은 싣지 않았어요. 거리는 남산역·부산외대에서의 직선거리예요.</span></p>
          </div>
        </div>
      </footer>
      <WalkTray onOpen={() => setCard(true)} hidden={!!map || card} />
      {card && <Postcard onClose={() => setCard(false)} onMapWalk={() => { setCard(false); setMap({ walk: true }); }} reduce={reduce} />}
      {map && <MapSheet mode={map} onClose={closeMap} onGoto={gotoPlace} reduce={reduce} />}
    </>
  );
}

export default function App() {
  return <WalkProvider><Inner /></WalkProvider>;
}
