import { useEffect, useState } from 'react';
import FoodCafe from './components/FoodCafe.jsx';
import { NavCtx } from './nav.jsx';
import Bi from './components/Bi.jsx';
import { IconMap, IconHeartPlus } from './components/Icons.jsx';
import { useLang, useT, pageUrl } from './lang.jsx';
import StampRally from './components/StampRally.jsx';
import Spots from './components/Spots.jsx';
import LangSwitch from './components/LangSwitch.jsx';
import MapSheet from './components/MapSheet.jsx';
import { WalkTray, Postcard } from './components/Walk.jsx';
import { WalkProvider, useWalk } from './walk.jsx';
import { useReducedMotion } from './hooks.js';
import { ALL } from './data.js';
import { scrollToEl, scrollToId } from './scroll.js';

// 言語の切り替え：両方の言語の名前を出し、選んでいるほうを黒く塗る
function Header({ onMapAll, onPostcard }) {
  const { walk } = useWalk();
  const t = useT();
  const go = id => scrollToId(id);
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-[1360px] h-[60px] md:h-[68px] px-3 sm:px-4 md:px-8 flex items-center justify-between gap-2 sm:gap-3">
        <a href="#top" onClick={e => { e.preventDefault(); go('top'); }} className="shrink-0 flex items-baseline gap-2 whitespace-nowrap">
          <span className="font-mincho font-extrabold text-[22px] sm:text-[24px] md:text-[28px] leading-none">寄り道</span>
        </a>
        <nav className="flex items-center gap-1 sm:gap-1.5 whitespace-nowrap">
          {/* インタビューは別のページ */}
          <a href={pageUrl('./interview.html')} className="hidden md:inline-flex items-center px-2.5 min-h-[44px] rounded-full hover:bg-paper2 text-[13px] font-bold">{t('インタビュー', '인터뷰')}</a>
          <button type="button" onClick={() => go('sec-foodcafe')} className="hidden md:block px-2.5 min-h-[44px] rounded-full hover:bg-paper2 text-[13px] font-bold">{t('街をのぞく', '동네 둘러보기')}</button>
          {/* 地図：スマホはアイコンだけ */}
          <button type="button" onClick={onMapAll} aria-label={t('地図', '지도')} className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 min-h-[44px] min-w-[44px] justify-center rounded-full hover:bg-paper2">
            <IconMap className="w-5 h-5 md:hidden" /><span className="hidden md:inline text-[13px] font-bold">{t('地図', '지도')}</span>
          </button>
          {/* 行きたい場所：スマホはアイコンと数だけ */}
          <button type="button" onClick={onPostcard} aria-label={t(`行きたい場所 ${walk.length}件`, `가고 싶은 곳 ${walk.length}곳`)} className="inline-flex items-center gap-1.5 pl-2 md:pl-3 pr-1.5 min-h-[44px] rounded-full border border-ink/20 hover:border-ink">
            <IconHeartPlus className="w-5 h-5 md:hidden" /><span className="hidden md:inline text-[13px] font-bold">{t('行きたい場所', '가고 싶은 곳')}</span>
            <span className={`min-w-[26px] h-[26px] rounded-full grid place-items-center text-[12px] font-bold ${walk.length ? 'bg-blue text-white' : 'bg-paper2 text-muted'}`}>{walk.length}</span>
          </button>
          <LangSwitch />
        </nav>
      </div>
    </header>
  );
}

function Inner() {
  const reduce = useReducedMotion();
  const t = useT();
  const [map, setMap] = useState(null);       // { focusId, returnTo, walk }
  const [card, setCard] = useState(false);
  const [topVis, setTopVis] = useState(false);
  const { walk } = useWalk();

  const openMap = (focusId, returnTo) => setMap({ focusId, returnTo });
  // 地図を閉じたら、見ていたカードにそのまま戻る（スクロール位置は変えず、カードを光らせて知らせる）
  const closeMap = () => {
    const m = map; setMap(null);
    if (m?.walk) { setCard(true); return; }
    // カードから開いた地図：地図の中で何を選んでも、最初に地図を開いたカードへ戻る（タブ・スライドも合わせる）
    if (m?.focusId && ALL.some(x => x.id === m.focusId)) {
      const el = document.getElementById(`place-${m.focusId}`);
      const r = el?.getBoundingClientRect();
      if (r && r.width && r.left >= -4 && r.right <= window.innerWidth + 4 && r.top > 40 && r.top < window.innerHeight - 80) {
        el.focus({ preventScroll: true }); el.classList.remove('yd-flash'); void el.offsetWidth; el.classList.add('yd-flash');
      } else setFocus({ id: m.focusId, n: Date.now() });
      return;
    }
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
  // インタビューのページから「この店のカードを見る」で来たとき（?place=hello）：そのカードを開く
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = q.get('place');
    if (!id) return;
    q.delete('place');
    history.replaceState(null, '', location.pathname + (q.toString() ? `?${q}` : '') + location.hash);
    const tm = setTimeout(() => gotoPlace(id), 500);
    return () => clearTimeout(tm);
  }, []);

  return (
    <NavCtx.Provider value={{ goPlace: gotoPlace, focus }}>
      <Header onMapAll={() => openMap(null, null)} onPostcard={() => setCard(true)} />
      <main className={walk.length ? 'pb-28' : ''}>
        <StampRally reduce={reduce} onPostcard={() => setCard(true)} onVisible={setTopVis} />
        <section id="places" className="scroll-mt-20 mx-auto max-w-[1360px] px-4 md:px-8 pb-10">
          <header className="border-t-2 border-ink pt-5 mb-10 md:mb-14 flex items-end justify-between gap-2">
            <h2 className="flex items-baseline gap-4">
              <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">02</span>
              <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">{t('街をのぞく', '동네 둘러보기')}</span>
            </h2>
            <p className="text-[12px] font-bold tracking-[.3em] text-muted">TOWN</p>
          </header>
          {/* ごはんとカフェ：ひとつのセクションで横にめくる */}
          <FoodCafe onMap={openMap} reduce={reduce} />
          {/* 名所：散歩の写真帖（1 か所ずつ横にめくる） */}
          <Spots onMap={openMap} reduce={reduce} />
        </section>
      </main>
      <footer className="border-t border-rule">
        {/* 取材後記：サイトの最後の読みもの。出典とは分けて、雑誌の最終ページのように */}
        <section className="mx-auto max-w-[1360px] px-4 md:px-8 pt-14 md:pt-20 pb-12 md:pb-16" aria-labelledby="afterword">
          <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-start">
            <div className="md:col-span-4">
              <p className="text-[10px] font-bold tracking-[.28em] text-muted">AFTERWORD</p>
              <h2 id="afterword" className="mt-2 font-mincho font-extrabold text-[clamp(26px,2.6vw,36px)] leading-tight">{t('取材後記', '취재 후기')}</h2>
              <span aria-hidden className="block w-10 h-[3px] bg-blue mt-4" />
            </div>
            <div className="md:col-span-8 md:border-l md:border-ink/15 md:pl-10">
              <p className="font-mincho font-bold text-[17px] md:text-[clamp(18px,1.6vw,21px)] leading-[1.9] text-ink [text-wrap:pretty]">{t(
                'お話を聞いたのは、釜山外大で学ぶ日本人留学生ひとりです。インタビューの内容は、別のページにまとめました。',
                '이야기를 들려준 사람은 부산외대에서 공부하는 일본인 유학생 한 명이에요. 인터뷰 내용은 별도 페이지에 정리했어요.')}</p>
              <a href={pageUrl('./interview.html')} className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink/25 min-h-[48px] px-5 text-[14px] font-bold hover:border-ink">
                {t('インタビューを読む', '인터뷰 읽기')}<span aria-hidden>→</span>
              </a>
              <p className="mt-5 text-[12.5px] text-muted leading-relaxed">{t(
                '留学生の言葉は、この留学生 1 名へのインタビューによるものです。表紙のインタビューは、ご本人の言葉をそのまま掲載しています。その他のインタビュー内容は、要約して紹介しています。このサイトへの掲載について、ご本人の同意を得ています。',
                '유학생의 말은 이 유학생 1명과의 인터뷰에서 가져왔어요. 표지의 인터뷰는 본인이 한 말을 그대로 실었고, 그 밖의 인터뷰 내용은 요약해서 소개했어요. 이 사이트에 싣는 것은 본인 동의를 받았어요.')}</p>
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-[1360px] px-4 md:px-8"><span aria-hidden className="block border-t border-dashed border-ink/25" /></div>
        <div className="mx-auto max-w-[1360px] px-4 md:px-8 py-10 pb-32 text-[12.5px] text-muted leading-relaxed grid md:grid-cols-12 gap-6 md:gap-10">
          <div className="md:col-span-3">
            <p className="font-mincho font-extrabold text-ink text-[20px]">寄り道</p>
            <p className="mt-2">{t('釜山外国語大学 IT プロジェクト（2026）', '부산외국어대학교 IT 프로젝트 (2026)')}</p>
          </div>
          {/* 出典：どこから来た写真・地図かを分けて書く */}
          <dl className="md:col-span-9 grid sm:grid-cols-2 gap-x-10 gap-y-5">
            <div>
              <dt className="font-bold text-ink">{t('写真 — Google マップ', '사진 — 구글 지도')}</dt>
              <dd className="m-0 mt-1">{t(
                '「街をのぞく」のカードの写真は、Google マップに投稿された写真を Google Maps Platform（Places API）で、発表のときだけその場で読み込んで表示しています（保存していません）。Google の規約に沿って、撮影者名と Google の表示を各写真に付けています。ふだんは写真の代わりに看板の名前を表示しています。',
                '‘동네 둘러보기’ 카드 사진은 구글 지도에 올라온 사진을 Google Maps Platform(Places API)으로 발표 때만 그 자리에서 불러와 보여 줘요(저장하지 않아요). 구글 약관에 따라 촬영자 이름과 구글 표시를 각 사진에 붙였어요. 평소에는 사진 대신 간판 이름을 보여 줘요.')}</dd>
            </div>
            <div>
              <dt className="font-bold text-ink">{t('店の外観・通り — カカオマップ ロードビュー', '가게 외관·거리 — 카카오맵 로드뷰')}</dt>
              <dd className="m-0 mt-1">{t(
                'ハロー・サムギョプサル（表紙の特集・カード）と南山路は、カカオマップ API で表示しているロードビュー（2025年11月撮影）です。著作権表示（kakao, KnWorks）は画面の中に出しています。',
                '헬로우 삼겹살(표지 특집·카드)과 남산로는 카카오맵 API로 보여 주는 로드뷰(2025년 11월 촬영)예요. 저작권 표시(kakao, KnWorks)는 화면 안에 나와요.')}</dd>
            </div>
            <div>
              <dt className="font-bold text-ink">{t('地図 — Google マップ', '지도 — 구글 지도')}</dt>
              <dd className="m-0 mt-1">{t('Google Maps Platform を使っています。歩く道順は、韓国の徒歩ルートに対応しているカカオマップで開きます（Google マップは韓国では徒歩の道案内ができないため）。', 'Google Maps Platform을 사용해요. 걷는 길 안내는 한국 도보 경로를 지원하는 카카오맵으로 열어요 (구글 지도는 한국에서 도보 길 안내가 되지 않아서).')} <a className="underline" href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener">{t('Google マップ利用規約', '구글 지도 이용약관')}</a> · <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener">{t('Google プライバシーポリシー', '구글 개인정보처리방침')}</a></dd>
            </div>
            <div>
              <dt className="font-bold text-ink">{t('載せていないもの・距離', '싣지 않은 것·거리')}</dt>
              <dd className="m-0 mt-1">{t('価格・営業時間・所要時間は、確認できていないため載せていません。距離は南山駅・釜山外大からの直線距離です。', '가격·영업시간·걸리는 시간은 확인하지 못해서 싣지 않았어요. 거리는 남산역·부산외대에서의 직선거리예요.')}</dd>
            </div>
          </dl>
        </div>
      </footer>
      <WalkTray onOpen={() => setCard(true)} hidden={!!map || card || topVis} />
      {card && <Postcard onClose={() => setCard(false)} onGoto={gotoPlace} onMapWalk={() => { setCard(false); setMap({ walk: true }); }} reduce={reduce} />}
      {map && <MapSheet mode={map} onClose={closeMap} onGoto={gotoPlace} reduce={reduce} />}
    </NavCtx.Provider>
  );
}

export default function App() {
  return <WalkProvider><Inner /></WalkProvider>;
}
