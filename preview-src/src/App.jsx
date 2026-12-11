import { useState } from 'react';
import FoodCafe from './components/FoodCafe.jsx';
import { NavCtx } from './nav.jsx';
import Bi from './components/Bi.jsx';
import Hero from './components/Hero.jsx';
import StampRally from './components/StampRally.jsx';
import Spots from './components/Spots.jsx';
import MapSheet from './components/MapSheet.jsx';
import { WalkTray, Postcard } from './components/Walk.jsx';
import { WalkProvider, useWalk } from './walk.jsx';
import { useReducedMotion } from './hooks.js';
import { ALL } from './data.js';
import { scrollToEl, scrollToId } from './scroll.js';

function Header({ onMapAll, onPostcard }) {
  const { walk } = useWalk();
  const go = id => scrollToId(id);
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-[1360px] h-[60px] md:h-[68px] px-4 md:px-8 flex items-center justify-between gap-3">
        <a href="#top" onClick={e => { e.preventDefault(); go('top'); }} className="shrink-0 flex items-baseline gap-2 whitespace-nowrap">
          <span className="font-mincho font-extrabold text-[24px] md:text-[28px] leading-none">寄り道</span>
          <span lang="ko" className="ko text-[11px] text-muted hidden sm:inline">잠깐 동네 한 바퀴</span>
        </a>
        <nav className="flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
          <button type="button" onClick={() => go('sec-foodcafe')} className="hidden sm:block px-2.5 min-h-[44px] rounded-full hover:bg-paper2"><Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /></button>
          <button type="button" onClick={() => go('sec-book')} className="hidden sm:block px-2.5 min-h-[44px] rounded-full hover:bg-paper2"><Bi ja="読みもの" ko="읽을거리" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /></button>
          <button type="button" onClick={onMapAll} className="px-2.5 min-h-[44px] rounded-full hover:bg-paper2"><Bi ja="地図" ko="지도" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /></button>
          <button type="button" onClick={onPostcard} className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 min-h-[44px] rounded-full border border-ink/20 disabled:opacity-40">
            <Bi ja="行きたい場所" ko="가고 싶은 곳" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" />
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
  const [topVis, setTopVis] = useState(false);
  const [bookVis, setBookVis] = useState(false);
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
      if (r.bottom < 80 || r.top > window.innerHeight - 80) scrollToEl(el, { block: 'center' });
      el.classList.remove('yd-flash'); void el.offsetWidth; el.classList.add('yd-flash');
    }
  };
  const [focus, setFocus] = useState(null);
  // 地図・はがき・目次から、その場所のカードを直接開く（各セクションが focus を見て開く）
  const gotoPlace = id => {
    setMap(null); setCard(false);
    if (ALL.some(x => x.id === id)) setFocus({ id, n: Date.now() });
  };

  return (
    <NavCtx.Provider value={{ goPlace: gotoPlace, focus }}>
      <Header onMapAll={() => openMap(null, null)} onPostcard={() => setCard(true)} />
      <main className={walk.length ? 'pb-28' : ''}>
        <StampRally reduce={reduce} onPostcard={() => setCard(true)} onVisible={setTopVis} />
        <section id="places" className="scroll-mt-20 mx-auto max-w-[1360px] px-4 md:px-8 pb-20">
          <header className="border-t-2 border-ink pt-5 mb-10 md:mb-14 flex items-end justify-between gap-2">
            <h2 className="flex items-baseline gap-4">
              <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">02</span>
              <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">街をのぞく
                <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">동네 둘러보기</span></span>
            </h2>
            <p className="text-[12px] font-bold tracking-[.3em] text-muted">TOWN</p>
          </header>
          {/* ごはんとカフェ：ひとつのセクションで横にめくる */}
          <FoodCafe onMap={openMap} reduce={reduce} />
          {/* 名所：散歩の写真帖（1 か所ずつ横にめくる） */}
          <Spots onMap={openMap} reduce={reduce} />
        </section>
        {/* 読みもの：人と看板の話（めくれる本） */}
        <Hero onMap={openMap} reduce={reduce} onVisible={setBookVis} />
      </main>
      <footer className="border-t border-rule">
        <div className="mx-auto max-w-[1360px] px-4 md:px-8 py-10 pb-32 text-[12px] text-muted leading-relaxed grid md:grid-cols-12 gap-6 md:gap-10">
          <div className="md:col-span-4">
            <p className="font-mincho font-extrabold text-ink text-[20px]">寄り道</p>
            <p className="mt-2">釜山外国語大学 IT プロジェクト（2026）<span lang="ko" className="ko block">부산외국어대학교 IT 프로젝트 (2026)</span></p>
            <p className="mt-3">留学生の言葉は、釜山外大の日本人留学生 1 名へのインタビューによるものです。表紙の「」内は本人の言葉そのまま、読みものの文章は要約です。このサイトへの掲載について、本人の同意を得ています。<span lang="ko" className="ko block">유학생의 말은 부산외대 일본인 유학생 1명과의 인터뷰에서 가져왔어요. 표지의 따옴표 안은 본인이 한 말 그대로, 읽을거리의 글은 요약이에요. 이 사이트에 싣는 것은 본인 동의를 받았어요.</span></p>
          </div>
          {/* 出典：どこから来た写真・地図かを分けて書く */}
          <dl className="md:col-span-8 grid sm:grid-cols-2 gap-x-8 gap-y-4">
            <div>
              <dt className="font-bold text-ink">写真 — Google マップ<span lang="ko" className="ko font-normal text-muted"> · 사진 — 구글 지도</span></dt>
              <dd className="m-0 mt-1">「街をのぞく」のカードの写真は、Google マップに投稿された写真を Google Maps Platform（Places API）で、発表のときだけその場で読み込んで表示しています（保存していません）。Google の規約に沿って、撮影者名と Google の表示を各写真に付けています。表紙には写真を使っていません。<span lang="ko" className="ko block">‘동네 둘러보기’ 카드 사진은 구글 지도에 올라온 사진을 Google Maps Platform(Places API)으로 발표 때만 그 자리에서 불러와 보여 줘요(저장하지 않아요). 구글 약관에 따라 촬영자 이름과 구글 표시를 각 사진에 붙였어요. 표지에는 사진을 쓰지 않았어요.</span></dd>
            </div>
            <div>
              <dt className="font-bold text-ink">店の外観・通り — カカオマップ ロードビュー<span lang="ko" className="ko font-normal text-muted"> · 가게 외관·거리 — 카카오맵 로드뷰</span></dt>
              <dd className="m-0 mt-1">ハロー・サムギョプサル（表紙の特集・カード・読みものの看板）と南山路は、カカオマップ API で表示しているロードビュー（2025年11月撮影）です。著作権表示（kakao, KnWorks）は画面の中に出しています。<span lang="ko" className="ko block">헬로우 삼겹살(표지 특집·카드·읽을거리 간판)과 남산로는 카카오맵 API로 보여 주는 로드뷰(2025년 11월 촬영)예요. 저작권 표시(kakao, KnWorks)는 화면 안에 나와요.</span></dd>
            </div>
            <div>
              <dt className="font-bold text-ink">地図 — Google マップ<span lang="ko" className="ko font-normal text-muted"> · 지도 — 구글 지도</span></dt>
              <dd className="m-0 mt-1">Google Maps Platform を使っています。<a className="underline" href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener">Google マップ利用規約</a> · <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google プライバシーポリシー</a></dd>
            </div>
            <div>
              <dt className="font-bold text-ink">載せていないもの・距離<span lang="ko" className="ko font-normal text-muted"> · 싣지 않은 것·거리</span></dt>
              <dd className="m-0 mt-1">価格・営業時間・所要時間は、確認できていないため載せていません。距離は南山駅・釜山外大からの直線距離です。<span lang="ko" className="ko block">가격·영업시간·걸리는 시간은 싣지 않았어요. 거리는 남산역·부산외대에서의 직선거리예요.</span></dd>
            </div>
            <div className="sm:col-span-2 text-[11px]">ページめくり：<a className="underline" href="https://github.com/Nodlik/StPageFlip" target="_blank" rel="noopener">page-flip</a>（MIT ライセンス）</div>
          </dl>
        </div>
      </footer>
      <WalkTray onOpen={() => setCard(true)} hidden={!!map || card || topVis || bookVis} />
      {card && <Postcard onClose={() => setCard(false)} onGoto={gotoPlace} onMapWalk={() => { setCard(false); setMap({ walk: true }); }} reduce={reduce} />}
      {map && <MapSheet mode={map} onClose={closeMap} onGoto={gotoPlace} reduce={reduce} />}
    </NavCtx.Provider>
  );
}

export default function App() {
  return <WalkProvider><Inner /></WalkProvider>;
}
