import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { IconArrow, IconMap, IconHeartPlus, IconCheck } from './Icons.jsx';
import { HELLO, COVER_PHOTO, noOf, straight } from '../data.js';
import { loadPhotoList, photoSrc, pickBy } from '../google.js';
import { useWalk } from '../walk.jsx';
import { flyToTray } from '../fly.js';
import { useIsMobile } from '../hooks.js';

function useCoverPhoto() {
  const [ph, setPh] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    loadPhotoList(COVER_PHOTO.gpid).then(list => setPh(pickBy(list, COVER_PHOTO.want))).catch(() => setErr(true));
  }, []);
  return [ph, err];
}

// ---- 表紙（表）：黒地に大きな「寄り道」、中央に実際の看板の写真 ----
function CoverFront({ ph, err }) {
  return (
    <div className="absolute inset-0 bg-ink text-paper flex flex-col p-[6%] overflow-hidden">
      <div className="flex items-start justify-between text-[11px] font-bold">
        <span>釜山外大から、ちょっと寄り道。<span lang="ko" className="ko block font-normal text-paper/60 text-[10px]">부산외대에서, 잠깐 동네 한 바퀴</span></span>
        <span className="tracking-[.25em] text-paper/60">VOL.01</span>
      </div>
      <p className="font-mincho font-extrabold leading-[.9] text-[clamp(64px,8.4vw,116px)] mt-[3%] relative z-10">寄り道</p>
      {/* 中央の写真 */}
      <figure className="relative -mx-[6%] mt-[-4%] flex-1 min-h-0 overflow-hidden">
        {ph ? <img src={photoSrc(ph, 1000)} alt="구포촌국수の看板" className="absolute inset-0 w-full h-full object-cover" draggable="false" />
          : <span className="absolute inset-0 grid place-items-center text-paper/50 text-[12px]">{err ? '写真を読み込めませんでした' : '写真を読み込み中…'}</span>}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink via-transparent via-30% to-ink/70" />
        {ph && <figcaption className="absolute left-[6%] right-[6%] bottom-2"><Credit authors={ph.authors} dark /></figcaption>}
      </figure>
      <div className="pt-[4%] pr-[17%] border-t border-paper/25 flex items-end justify-between gap-3">
        <span className="font-mincho font-extrabold text-[clamp(15px,1.5vw,20px)] leading-snug">看板をたよりに歩く
          <span lang="ko" className="ko block font-sans font-normal text-paper/60 text-[11px]">간판을 따라 걷기</span></span>
        <span className="text-[10px] text-paper/60 text-right leading-snug">表紙：구포촌국수 の看板<br /><span lang="ko" className="ko">표지: 구포촌국수 간판</span></span>
      </div>
      <span aria-hidden className="yd-corner absolute right-0 bottom-0 w-[16%] aspect-square bg-blue" />
      <span aria-hidden className="absolute right-[2.5%] bottom-[2%] text-white text-[10px] font-bold leading-tight text-right">めくる<span lang="ko" className="ko block font-normal">넘기기</span></span>
    </div>
  );
}

// ---- 表紙の裏（開いた左ページ）：インタビューのひとこと ----
function InsideQuote() {
  return (
    <div className="absolute inset-0 bg-paper2 flex flex-col p-[8%]">
      <p className="text-[12px] font-bold text-blue tracking-[.15em]">01 · 留学生の行きつけ<span lang="ko" className="ko block tracking-normal font-normal text-muted text-[11px]">유학생 단골집</span></p>
      <blockquote className="mt-auto">
        <span aria-hidden className="block font-mincho text-[80px] leading-[.6] text-blue">“</span>
        <p className="font-mincho font-extrabold text-[clamp(22px,2.3vw,32px)] leading-[1.5]">{HELLO.quote.ja}</p>
        <p lang="ko" className="ko text-muted text-[14px] mt-2">“{HELLO.quote.ko}”</p>
        <footer className="mt-5 text-[12px] text-muted">— {HELLO.who.ja}<span lang="ko" className="ko block">{HELLO.who.ko}</span></footer>
      </blockquote>
    </div>
  );
}

// ---- 開いた右ページ：헬로우 삼겹살 ----
function HelloPage({ showQuote, onMap, reduce }) {
  const { has, add, remove, trayTarget, setPulse } = useWalk();
  const inWalk = has(HELLO.id);
  const btn = useRef(null);
  const toggle = () => {
    if (inWalk) return remove(HELLO.id);
    add(HELLO.id);
    requestAnimationFrame(() => flyToTray({ from: btn.current, img: null, target: trayTarget.current, reduce, onDone: () => setPulse(x => x + 1) }));
  };
  return (
    <div id="place-hello" tabIndex={-1} className="yd-card absolute inset-0 bg-paper flex flex-col outline-none">
      {/* 写真はまだないので、撮影予定の枠をはっきり示す */}
      <div className="relative h-[38%] shrink-0 bg-[repeating-linear-gradient(135deg,#ebe4d6_0_10px,#e5ddcd_10px_20px)] grid place-items-center text-center px-4">
        <span className="text-[12px] font-bold text-muted leading-snug">写真は撮影予定<span lang="ko" className="ko block font-normal text-[11px]">사진 촬영 예정</span>
          <span className="block font-normal text-[10px] mt-1">{HELLO.shot.ja}</span></span>
        <span className="absolute left-3 top-3 border-2 border-blue bg-paper text-blue text-[11px] font-bold px-2 py-0.5">留学生のおすすめ <span lang="ko" className="ko font-normal">유학생 추천</span></span>
      </div>
      <div className="flex-1 min-h-0 flex flex-col p-[6%] gap-2 overflow-hidden">
        {showQuote && (
          <p className="font-mincho font-extrabold text-[17px] leading-snug">“{HELLO.quote.ja}”<span lang="ko" className="ko block font-sans font-normal text-muted text-[12px]">“{HELLO.quote.ko}” — 유학생 인터뷰</span></p>
        )}
        <p lang="ko" className="ko font-extrabold text-[clamp(28px,2.6vw,38px)] leading-none mt-1">{HELLO.sign}</p>
        <p className="text-[12px] font-bold text-muted">{HELLO.reading} · No.{noOf(HELLO)}</p>
        <p className="text-[12px] leading-snug"><span lang="ko" className="ko font-bold text-[14px]">{HELLO.addr.ko}</span><span className="block text-muted text-[11px]">南山駅から直線で約{straight(HELLO)}m · 남산역에서 직선 약 {straight(HELLO)}m</span></p>
        <div className="mt-auto flex gap-2">
          <button ref={btn} type="button" onClick={toggle} aria-pressed={inWalk}
            className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
            {inWalk ? <IconCheck className="w-4 h-4" /> : <IconHeartPlus className="w-4 h-4" />}
            <span className="flex flex-col text-left leading-tight"><span className="text-[13px] font-bold">{inWalk ? '入れました' : '行きたい'}</span><span lang="ko" className="ko text-[10px] opacity-80">{inWalk ? '담았어요' : '가고 싶어요'}</span></span>
          </button>
          <button type="button" onClick={() => onMap(HELLO.id, 'place-hello')} className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/25 px-3 hover:border-ink">
            <IconMap className="w-4 h-4" /><Bi ja="地図で見る" ko="지도에서 보기" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Hero({ onMap, reduce }) {
  const [ph, err] = useCoverPhoto();
  const [open, setOpen] = useState(false);
  const mobile = useIsMobile();
  const go = () => document.getElementById('places')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  // 表紙を開くと、本の位置を中央へ（デスクトップは見開き、スマホは 1 ページ）
  const book = useRef(null);
  useEffect(() => {
    if (!book.current || mobile) return;
    gsap.to(book.current, { x: open ? 0 : '-25%', duration: reduce ? 0 : 0.9, ease: 'power3.inOut' });
  }, [open, mobile, reduce]);

  return (
    <section id="top" className="mx-auto max-w-[1360px] px-4 md:px-8 pt-6 md:pt-10 pb-16 md:pb-24">
      <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-center">
        {/* 本 */}
        <div className="md:col-span-8 order-1">
          <div className="relative mx-auto w-full md:w-[min(100%,880px)]" style={{ perspective: '2200px' }}>
            <div ref={book} className={`relative ${mobile ? 'w-[min(100%,380px)] mx-auto aspect-[5/7]' : 'w-full aspect-[10/7]'}`} style={{ transform: mobile ? undefined : 'translateX(-25%)' }}>
              {/* 右ページ（開くと見える） */}
              <div className={`absolute top-0 bottom-0 right-0 shadow-paper ${mobile ? 'left-0' : 'left-1/2'}`}>
                <HelloPage showQuote={mobile} onMap={onMap} reduce={reduce} />
              </div>
              {/* 表紙（左端を軸にめくる。裏はインタビューのページ） */}
              <div role="button" tabIndex={0} onClick={e => { if (!e.target.closest('a')) setOpen(!open); }}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open); } }}
                aria-expanded={open} aria-label={open ? '表紙を閉じる' : '表紙をめくる'}
                className={`yd-cover absolute top-0 bottom-0 right-0 text-left cursor-pointer ${mobile ? 'left-0' : 'left-1/2'} ${open && mobile ? 'pointer-events-none' : ''}`}
                style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', transform: `rotateY(${open ? -180 : 0}deg)`, transition: reduce ? 'none' : 'transform 1s cubic-bezier(.65,0,.35,1), opacity .4s .6s', opacity: open && mobile ? 0 : 1 }}>
                <span className="absolute inset-0 shadow-paper" style={{ backfaceVisibility: 'hidden' }}><CoverFront ph={ph} err={err} /></span>
                <span className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}><InsideQuote /></span>
              </div>
            </div>
          </div>
        </div>
        {/* 右：短い案内と操作だけ（表紙の文言はくり返さない） */}
        <div className="md:col-span-4 order-2">
          <p className="text-[15px] leading-[1.9]">釜山外大のまわりを歩く日本人のための、小さな旅行誌。写真で行き先を選び、韓国語の看板と地図をたよりに歩けます。
            <span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">부산외대 주변을 걷는 일본인을 위한 작은 여행 잡지. 사진으로 고르고, 한글 간판과 지도를 따라 걸어요.</span></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={go} className="inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
              <Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
              <IconArrow className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => setOpen(!open)} className="inline-flex items-center rounded-full border border-ink/25 px-5 min-h-[56px] hover:border-ink">
              <Bi ja={open ? '表紙を閉じる' : '表紙をめくる'} ko={open ? '표지 닫기' : '표지 넘기기'} className="text-[15px] font-bold leading-tight text-left" subClass="text-[11px]" />
            </button>
          </div>
          <p className="mt-4 text-[12px] text-muted">表紙をめくると、最初のページは留学生の行きつけです。<span lang="ko" className="ko block text-[11px]">표지를 넘기면 첫 페이지는 유학생 단골집이에요.</span></p>
        </div>
      </div>
    </section>
  );
}
