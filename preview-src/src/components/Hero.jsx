import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import NoPhoto from './NoPhoto.jsx';
import { useArrowKeys } from '../carousel.jsx';
import { busy } from '../busy.js';
import CurlBook from './CurlBook.jsx';
import JaName from './JaName.jsx';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { IconArrow, IconMap, IconHeartPlus, IconCheck, IconLeft, IconRight } from './Icons.jsx';
import { ALL, HELLO, COVER_PHOTO, KIND, kindIcon, noOf } from '../data.js';
import { Distances } from './Spread.jsx';
import { loadPhotoList, peekPhotoList, peekPhotoUrl, resolvePhotoUrl, photoSrc, pickBy } from '../google.js';
import { useWalk } from '../walk.jsx';
import { flyToTray } from '../fly.js';
import { useMedia } from '../hooks.js';
import { useNav } from '../nav.jsx';

const SPREAD_PAGES = new Proxy({}, { get: () => true }); // すべての場所に下の誌面がある

// ================= 写真 =================
// 本のページは、めくるたびに入れ物が変わって作り直される。
// 新しい <img> を置くと一瞬空になるので、読み込み済みの <img> 自体を取っておいて付け替える。
const imgPool = new Map();   // src → { el, busy }
export function PooledImg({ src, alt = '', className }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    let e = imgPool.get(src);
    if (!e || e.busy) {
      const el = new Image(); el.decoding = 'sync'; el.draggable = false; el.src = src;
      e = { el, busy: false };
      if (!imgPool.has(src)) imgPool.set(src, e);
    }
    e.busy = true;
    e.el.alt = alt; e.el.className = className;
    box.current.appendChild(e.el);
    return () => { e.busy = false; e.el.remove(); };
  }, [src]);
  return <span ref={box} className="contents" />;
}

// 写真の行き先 URL（一度わかれば次からは最初の描画ですぐ出る）
export function usePhotoUrl(ph, w = 1000) {
  const [u, setU] = useState(() => (ph ? peekPhotoUrl(ph, w) : null));
  useEffect(() => {
    if (!ph) { setU(null); return; }
    const now = peekPhotoUrl(ph, w);
    if (now) { setU(now); return; }
    setU(null);
    let alive = true;
    resolvePhotoUrl(ph, w).then(x => alive && setU(x));
    return () => { alive = false; };
  }, [ph?.name, w]);
  return u;
}

export function usePhoto(p, want) {
  // もう読み込んである写真は、最初の描画からすぐ出す（めくるたびに一瞬消えて「チカッ」としないように）
  const cached = () => { const l = p?.gpid && peekPhotoList(p.gpid); return l ? pickBy(l, want) : null; };
  const [ph, setPh] = useState(cached);
  const [err, setErr] = useState(false);
  useEffect(() => {
    // 場所が変わったら、前の場所の写真を残さない（写真のない場所に別の店の写真が出ないように）
    const now = cached();
    setPh(now); setErr(false);
    if (!p?.gpid || now) return;
    let alive = true;
    loadPhotoList(p.gpid).then(list => { if (!alive) return; const x = pickBy(list, want); x ? setPh(x) : setErr(true); }).catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [p?.gpid]);
  return [ph, err];
}

// ================= 表紙（表）：紙の地に縦書きの「寄り道」、アーチ形の窓に大学の風景 =================
// 表紙は写真を使わず、活字だけで組む（掲載してよいキャンパスの写真がないため）
function CoverFront() {
  const counts = ['food', 'cafe', 'spot'].map(k => [k, ALL.filter(p => p.type === k).length]);
  return (
    <div className="absolute inset-0 bg-[#f8f4ec] text-ink overflow-hidden flex flex-col px-[7%] pt-[6%] pb-[5%] border border-ink/10">
      {/* 背（とじ側）の折り目と影 */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-[14px] bg-gradient-to-r from-black/[.14] via-black/[.04] to-transparent pointer-events-none" />
      <span aria-hidden className="absolute inset-y-0 left-[14px] w-px bg-black/[.08] pointer-events-none" />
      {/* 上：号数 */}
      <div className="flex items-baseline justify-between text-[10px] tracking-[.28em] font-bold">
        <span>VOL.01</span>
        <span className="text-muted">2026 WINTER</span>
      </div>
      <span aria-hidden className="block h-px bg-ink mt-2" />
      {/* 特集の見出し（雑誌の表紙の「コピー」） */}
      <div className="mt-1.5 flex items-baseline justify-between gap-2 text-[10.5px]">
        <span className="font-bold"><span className="bg-ink text-paper px-1.5 py-px mr-1.5 tracking-[.15em]">読みもの</span>人と看板の話</span>
        <span className="text-muted tracking-[.1em]">日本語 · <span lang="ko" className="ko">한국어</span></span>
      </div>

      <div className="relative flex-1 min-h-0 grid grid-cols-[auto_1fr] gap-[6%] mt-[6%]">
        {/* 縦書きのタイトル */}
        <h2 className="font-mincho font-extrabold leading-[.95] text-[clamp(58px,7.4vw,104px)] [writing-mode:vertical-rl] tracking-[.06em] select-none">寄り道</h2>
        {/* 活字の組み：この本に入っている 2 つの読みもの */}
        <div className="flex flex-col min-h-0 pt-1">
          <p className="font-mincho font-extrabold leading-none text-[clamp(34px,3.6vw,52px)]">読みもの</p>
          <p lang="ko" className="ko text-[11px] text-muted mt-1">읽을거리</p>
          <span aria-hidden className="block h-px bg-ink/30 my-[6%]" />
          <ol className="flex flex-col gap-[6%] text-[12px] leading-snug">
            {ARTICLES.map((a, i) => (
              <li key={a.id} className="grid grid-cols-[auto_1fr] gap-2">
                <span className="font-mincho font-extrabold text-blue text-[18px] leading-none">{String(i + 1).padStart(2, '0')}</span>
                <span><span className="font-mincho font-extrabold text-[clamp(13px,1.25vw,17px)]">{a.ja}</span><span lang="ko" className="ko block text-muted text-[10.5px] mt-0.5">{a.ko}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-auto font-mincho font-extrabold text-[clamp(15px,1.45vw,20px)] leading-snug">釜山外大から、<br />ちょっと寄り道。</p>
          <p lang="ko" className="ko text-muted text-[11px] mt-1">부산외대에서, 잠깐 동네 한 바퀴</p>
        </div>
      </div>

      {/* 下：この号の中身 */}
      <div className="mt-[6%] pt-[4%] border-t border-ink/20 flex items-end justify-between gap-3">
        <p className="text-[10.5px] font-bold leading-snug">留学生に聞いた話と、看板の読み方。<span lang="ko" className="ko block font-normal text-muted">유학생에게 들은 이야기와 간판 읽는 법.</span></p>
        <span className="shrink-0 w-[60px] h-[60px] rounded-full bg-blue text-white grid place-items-center text-[11px] font-bold leading-tight text-center shadow-[0_6px_14px_-6px_rgba(0,0,0,.55)] rotate-[-10deg] transition-transform duration-300 group-hover:rotate-[4deg] group-hover:scale-110">めくる<br /><span lang="ko" className="ko font-normal text-[9.5px]">넘기기</span></span>
      </div>
    </div>
  );
}

// ================= 読みもの：2 つの見開き =================
// 場所の情報（地図・距離・おすすめの理由）は「街をのぞく」のカードだけに載せる。ここでは人と看板の話だけ。
export const ARTICLES = [
  { id: 'a1', ja: '留学生の行きつけ', ko: '유학생의 단골집' },
  { id: 'a2', ja: '看板の『삼겹살』を探してみよう', ko: '간판에서 ‘삼겹살’ 찾기' },
];

function Page({ no, cont, children }) {
  return (
    <div className="absolute inset-0 bg-paper text-ink flex flex-col px-[7%] pt-[6%] pb-[6%] overflow-hidden">
      <p className="text-[10px] font-bold tracking-[.22em] text-muted">読みもの {no}{cont && <span className="tracking-normal"> · つづき</span>}<span lang="ko" className="ko ml-1.5 tracking-normal font-normal">읽을거리 {no}</span></p>
      <span aria-hidden className="block h-px bg-ink/80 mt-1.5 mb-[5%]" />
      {children}
    </div>
  );
}

// この店のカードへ（場所の話が出たときは、リンクひとつだけ）
function ToCard({ id, className = '' }) {
  const { goPlace } = useNav();
  return (
    <button type="button" onClick={e => { e.stopPropagation(); goPlace(id); }}
      className={`self-start inline-flex items-center gap-2 rounded-full border-2 border-ink pl-4 pr-3 min-h-[44px] hover:bg-ink hover:text-paper transition-colors ${className}`}>
      <Bi ja="この店のカードを見る" ko="이 가게 카드 보기" className="text-[12.5px] font-bold leading-tight text-left" subClass="text-[9.5px]" />
      <IconArrow className="w-4 h-4" />
    </button>
  );
}

// 1-左：留学生の行きつけ
function A1Left() {
  return (
    <Page no="01">
      <h3 className="m-0 font-mincho font-extrabold text-[clamp(22px,2.3vw,32px)] leading-tight">留学生の行きつけ</h3>
      <p lang="ko" className="ko text-[12px] font-bold text-muted mt-0.5">유학생의 단골집</p>
      <p className="mt-[5%] text-[13px] leading-[1.75]">釜山外大で学ぶ日本人留学生に、よく行くお店を聞きました。
        <span lang="ko" className="ko block text-[11.5px] text-muted leading-snug mt-0.5">부산외대에서 공부하는 일본인 유학생에게 자주 가는 가게를 물었어요.</span></p>
      <div className="mt-[6%] border-y border-ink/15 py-[4%]">
        <p className="font-mincho font-extrabold text-[clamp(18px,1.8vw,24px)] leading-tight">{HELLO.reading}</p>
        <p lang="ko" className="ko text-[13px] font-bold mt-0.5">{HELLO.sign}</p>
      </div>
      <p className="mt-[5%] font-mincho font-bold text-[clamp(14px,1.35vw,17px)] leading-[1.75]">{HELLO.visit.ja}
        <span lang="ko" className="ko block font-sans font-normal text-[11.5px] text-muted leading-snug mt-1">{HELLO.visit.ko}</span></p>
      <ToCard id={HELLO.id} className="mt-auto" />
    </Page>
  );
}

// 1-右：韓国語をはじめたころ（お店の話とは別の段落）
function A1Right() {
  return (
    <Page no="01" cont>
      <h3 className="m-0 font-mincho font-extrabold text-[clamp(18px,1.8vw,24px)] leading-tight">韓国語をはじめたころ</h3>
      <p lang="ko" className="ko text-[12px] font-bold text-muted mt-0.5">한국어를 시작했을 무렵</p>
      <p className="mt-[6%] font-mincho font-bold text-[clamp(14px,1.35vw,17px)] leading-[1.85]">韓国語を学びはじめたころは、まわりの人たちが助けてくれたそうです。そのおかげで、友だちもたくさんできたといいます。
        <span lang="ko" className="ko block font-sans font-normal text-[11.5px] text-muted leading-snug mt-1.5">한국어를 배우기 시작했을 무렵에는 주변 사람들이 도와줬대요. 덕분에 친구도 많이 생겼다고 해요.</span></p>
      <p className="mt-auto pt-[5%] border-t border-ink/15 text-[10.5px] text-muted leading-snug">釜山外大の日本人留学生 1 名へのインタビューより（要約）。掲載について本人の同意を得ています。
        <span lang="ko" className="ko block">부산외대 일본인 유학생 1명 인터뷰에서 (요약). 게재는 본인 동의를 받았어요.</span></p>
    </Page>
  );
}

// 2-左：実際の看板（カカオマップのロードビューを看板に寄せて見せる。写真の API は使わない）
function A2Left() {
  return (
    <Page no="02">
      <h3 className="m-0 font-mincho font-extrabold text-[clamp(18px,1.9vw,26px)] leading-tight"><span className="inline-block">看板の『<span lang="ko" className="ko">삼겹살</span>』を</span><span className="inline-block">探してみよう</span></h3>
      <p lang="ko" className="ko text-[12px] font-bold text-muted mt-0.5">간판에서 ‘삼겹살’ 찾기</p>
      <div className="relative mt-[5%] w-full flex-1 min-h-[90px] max-h-[48%] overflow-hidden bg-paper2">
        <NoPhoto p={HELLO} bare kvView={HELLO.kv.sign} />
      </div>
      <p className="mt-1 text-[10px] text-muted leading-snug">{HELLO.sign}の看板 · カカオマップ ロードビュー（2025年11月）<span lang="ko" className="ko"> · 카카오맵 로드뷰</span></p>
      <p className="mt-[5%] text-[13px] leading-[1.75]">ハングルが読めなくても大丈夫。文字の形を覚えれば、看板から見つけられます。
        <span lang="ko" className="ko block text-[11.5px] text-muted leading-snug mt-0.5">한글을 못 읽어도 괜찮아요. 글자 모양을 기억하면 간판에서 찾을 수 있어요.</span></p>
    </Page>
  );
}

// 2-右：3 文字を見くらべる ＋ メニューを指さして、ひとこと
const SYL = [
  { k: '삼', ja: 'サム', m: '3' },
  { k: '겹', ja: 'ギョプ', m: '重なり' },
  { k: '살', ja: 'サル', m: '肉' },
];
function A2Right() {
  return (
    <Page no="02" cont>
      {/* 看板の文字を、そのまま大きく並べる（헬로우 ＋ 삼・겹・살） */}
      <div className="grid grid-cols-[auto_1px_repeat(3,minmax(0,1fr))] items-end gap-x-[3%]">
        <div className="text-center">
          <p lang="ko" className="ko font-bold text-[clamp(16px,1.6vw,22px)] text-ink/45 leading-none">헬로우</p>
          <p className="text-[10px] text-muted mt-1">ハロー</p>
        </div>
        <span aria-hidden className="self-stretch bg-ink/20" />
        {SYL.map(x => (
          <div key={x.k} className="text-center">
            <p lang="ko" className="ko font-extrabold text-[clamp(34px,3.6vw,52px)] leading-none text-blue">{x.k}</p>
            <p className="text-[12px] font-bold mt-1">{x.ja}</p>
            <p className="text-[10.5px] text-muted">{x.m}</p>
          </div>
        ))}
      </div>
      <p className="mt-[6%] text-[13px] leading-[1.75]">「3枚に重なった肉」で、豚バラ肉のこと。看板にこの3文字があれば、サムギョプサルの店です。
        <span lang="ko" className="ko block text-[11.5px] text-muted leading-snug mt-0.5">‘세 겹으로 된 고기’, 돼지 뱃살이에요. 간판에 이 세 글자가 있으면 삼겹살집이에요.</span></p>
      <div className="mt-[6%] bg-[#f8f4ec] border border-ink/15 px-[5%] py-[4%]">
        <p className="text-[11.5px] font-bold">メニューを指さして、ひとこと。<span lang="ko" className="ko font-normal text-muted ml-1.5">메뉴판을 가리키며 한마디</span></p>
        <p lang="ko" className="ko font-extrabold text-[clamp(22px,2.2vw,30px)] leading-tight mt-1.5">이걸로 주세요.</p>
        <p className="text-[12.5px] mt-0.5">これをお願いします。</p>
      </div>
      <ToCard id={HELLO.id} className="mt-auto" />
    </Page>
  );
}

// 裏表紙
function BackCover() {
  return (
    <div className="absolute inset-0 bg-[#f8f4ec] border border-ink/10 flex flex-col items-center justify-center gap-2 text-center p-[8%]">
      <span className="font-mincho font-extrabold text-[40px] leading-none">寄り道</span>
      <span className="text-[10px] tracking-[.28em] font-bold text-muted">VOL.01 · 2026 WINTER</span>
      <span lang="ko" className="ko text-[11px] text-muted mt-2">부산외국어대학교 IT 프로젝트</span>
    </div>
  );
}

// ================= 本 =================
// ページの並び：0 表紙の裏（目次・ひとこと）, 1〜10 場所（No.01〜10）, 11 おわり
// ページの並び：読みもの 01（左・右）、読みもの 02（左・右）。PC は 2 つの見開き、スマホは 4 ページ
const PAGES = ['a1l', 'a1r', 'a2l', 'a2r'];
// ページの呼び名（右の「いま読んでいるページ」「次のページ」に使う）
const pageLabel = id => ({
  a1l: { no: '01', ja: '留学生の行きつけ', ko: '유학생의 단골집' },
  a1r: { no: '01', ja: '韓国語をはじめたころ', ko: '한국어를 시작했을 무렵' },
  a2l: { no: '02', ja: '看板の『삼겹살』を探してみよう', ko: '간판에서 ‘삼겹살’ 찾기' },
  a2r: { no: '02', ja: 'メニューを指さして、ひとこと', ko: '메뉴판을 가리키며 한마디' },
}[id] || { ja: '', ko: '' });

export default function Hero({ onMap, reduce, onVisible }) {
  // 読みものが見えているあいだは、下の「行きたい場所」バーを隠す（本のボタンと重ならないように）
  const secRef = useRef(null);
  useEffect(() => {
    const el = secRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => onVisible?.(e.intersectionRatio > 0.35), { threshold: [0, 0.2, 0.35, 0.5, 0.75] });
    io.observe(el); return () => io.disconnect();
  }, []);
  // 画面の幅が 1100px より狭いときは、見開きではなく 1 ページずつ
  const mobile = useMedia('(max-width: 1099px)');
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(false);     // 閉じた表紙にマウスを乗せると、少しだけめくれる
  const shUnder = useRef(null), shLand = useRef(null);   // めくるときにページに落ちる影
  const [page, setPage] = useState(0);        // デスクトップ：見開きの左ページ（偶数）／スマホ：表示中のページ
  const [turn, setTurn] = useState(null);     // めくっている最中 { d: 1|-1, to }
  const leaf = useRef(null), book = useRef(null);
  // PC：表紙が開ききったら、本物の紙のようにめくれる本（CurlBook）に切り替える
  const [curl, setCurl] = useState(false);
  const pf = useRef(null);
  // 画面の幅が変わったら、めくれる本を作り直す（ライブラリはページの大きさを固定で持つため）
  const [bw, setBw] = useState(0);
  useEffect(() => {
    const el = book.current; if (!el) return;
    const ro = new ResizeObserver(() => setBw(Math.round(el.clientWidth / 8) * 8));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (mobile || !open) { setCurl(false); return; }
    const t = setTimeout(() => setCurl(true), reduce ? 0 : 1050);   // 表紙のめくれ（1 秒）が終わってから
    return () => clearTimeout(t);
  }, [open, mobile, reduce]);

  // スマホは 1 ページずつ。表紙の裏（目次）は使わず、最初は 헬로우 삼겹살
  const first = 0;
  const last = mobile ? PAGES.length - 1 : PAGES.length - 2; // スマホは最後のページ、デスクトップは最後の見開き
  const step = mobile ? 1 : 2;
  useEffect(() => { setPage(p => (mobile ? p : p - (p % 2))); }, [mobile]);

  // 表紙を開くと本を中央へ（デスクトップは見開き）
  useEffect(() => {
    if (!book.current || mobile) return;
    gsap.to(book.current, { x: open ? 0 : '-25%', duration: reduce ? 0 : 0.9, ease: 'power3.inOut' });
  }, [open, mobile, reduce]);

  // 次・前の見開きの写真を先に用意しておく（めくった瞬間に写真がそろっているように）
  useEffect(() => {
    if (!open) return;
    const ids = PAGES.slice(Math.max(0, page - 2), page + 4);
    ids.map(id => ALL.find(x => x.id === id)).filter(x => x?.gpid).forEach(x =>
      loadPhotoList(x.gpid).then(list => { const ph = pickBy(list, x.photoPick?.main); if (ph) resolvePhotoUrl(ph, 1000); }).catch(() => {}));
  }, [open, page]);

  const flip = (d, target) => {
    if (curl && pf.current) {
      if (d < 0 && page <= first) return closeBook();
      try { if (target != null) pf.current.flip(target); else if (d > 0) pf.current.flipNext(); else pf.current.flipPrev(); } catch {}
      return;
    }
    if (turn) return;
    const to = target ?? page + d * step;
    if (to < first || to > last || to === page) return;
    if (reduce) { setPage(to); return; }
    setTurn({ d, to });
  };
  const jump = i => { if (!open) setOpen(true); const to = mobile ? i : i - (i % 2); flip(to > page ? 1 : -1, to); };

  // 紙がめくれる動き：約 1.1 秒。途中で急に速くならない、やわらかい曲線（sine）で、ふわっと持ち上がってそっと着地する。
  // 角度に合わせて、紙の表と裏の陰・下のページに落ちる影・紙の浮き上がりを少しずつ変える。
  useLayoutEffect(() => {
    if (!turn || !leaf.current) return;
    const el = leaf.current;
    const from = turn.d > 0 ? 0 : (mobile ? -180 : 0);
    const to = turn.d > 0 ? -180 : (mobile ? 0 : 180);
    const front = el.querySelector('[data-shade=front]'), back = el.querySelector('[data-shade=back]');
    const under = shUnder.current, land = shLand.current;
    const st = { a: from };
    const draw = () => {
      const t = Math.abs(st.a - from) / 180;                 // 0 → 1
      const lift = Math.sin(t * Math.PI);                    // 真ん中でいちばん浮く（影の濃さに使う）
      // 背（とじ目）から離れないよう、回すだけ（前に浮かせると、遠近で紙が大きくずれて見える）
      el.style.transform = `rotateY(${st.a}deg)`;
      if (front) front.style.opacity = Math.min(1, t * 2).toFixed(3);
      if (back) back.style.opacity = (t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) * 2)).toFixed(3);
      if (under) under.style.opacity = ((1 - t) * lift * 1.6).toFixed(3);          // めくれた紙の下にできる影
      if (land) land.style.opacity = (t < 0.5 ? t * 2 * 0.8 : 0).toFixed(3);      // 着地する側に近づく影
    };
    draw();
    busy.turning = true;
    const tw = gsap.to(st, {
      a: to, duration: 1.1, ease: 'sine.inOut', onUpdate: draw,
      onComplete: () => { busy.turning = false; if (under) under.style.opacity = 0; if (land) land.style.opacity = 0; setPage(turn.to); setTurn(null); }
    });
    return () => { tw.kill(); busy.turning = false; };
  }, [turn]);

  // キーボード（← →）：本を操作しているときだけ（ほかの横めくりと共通の仕組み）
  useArrowKeys(book, () => { if (open) flip(-1); }, () => { if (open) flip(1); else setOpen(true); });

  // スワイプ
  const sw = useRef(null);
  const onDown = e => { sw.current = { x: e.clientX, y: e.clientY }; };
  const onUp = e => {
    if (!sw.current || !open || curl) return;
    const dx = e.clientX - sw.current.x, dy = e.clientY - sw.current.y; sw.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) flip(dx < 0 ? 1 : -1);
  };

  const render = id => {
    if (!id) return null;
    if (id === 'a1l') return <A1Left />;
    if (id === 'a1r') return <A1Right />;
    if (id === 'a2l') return <A2Left />;
    if (id === 'a2r') return <A2Right />;
    if (id === 'back') return <BackCover />;
    const p = ALL.find(x => x.id === id);
    return <PlacePage key={p.id} p={p} onMap={onMap} reduce={reduce} pc={!mobile} />;
  };

  // いま見えるページと、めくれている紙の表・裏
  let leftId = null, rightId, leafFront = null, leafBack = null;
  if (mobile) {
    rightId = turn ? (turn.d > 0 ? PAGES[turn.to] : PAGES[page]) : PAGES[page];
    leafFront = turn ? (turn.d > 0 ? PAGES[page] : PAGES[turn.to]) : null;
  } else if (turn && turn.d > 0) {   // 次へ：右ページが左へめくれる
    leftId = PAGES[page]; rightId = PAGES[turn.to + 1]; leafFront = PAGES[page + 1]; leafBack = PAGES[turn.to];
  } else if (turn && turn.d < 0) {   // 前へ：左ページが右へめくれる
    leftId = PAGES[turn.to]; rightId = PAGES[page + 1]; leafFront = PAGES[page]; leafBack = PAGES[turn.to + 1];
  } else { leftId = PAGES[page]; rightId = PAGES[page + 1]; }

  const atCover = page === first && !turn;
  const total = mobile ? PAGES.length : PAGES.length / 2;
  const idx = mobile ? page + 1 : page / 2 + 1;
  const closeBook = () => {
    // めくれる本から、表紙の裏が見えている見開きにいったん戻してから、表紙を閉じる（閉じる動きを見せるため）
    if (curl) { setCurl(false); setPage(first); requestAnimationFrame(() => requestAnimationFrame(() => setOpen(false))); return; }
    setPage(first); setOpen(false);
  };

  return (
    <section ref={secRef} id="sec-book" className="scroll-mt-20 mx-auto max-w-[1360px] px-4 md:px-8 pb-20 md:pb-28">
      <header className="border-t-2 border-ink pt-5 mb-6 md:mb-8 flex items-end justify-between gap-2">
        <h2 className="flex items-baseline gap-4">
          <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">03</span>
          <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">読みもの
            <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">읽을거리</span></span>
        </h2>
        <p className="text-[12px] font-bold tracking-[.3em] text-muted">READING</p>
      </header>
      <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-center">
        <div className="md:col-span-8">
          <div className="relative mx-auto w-full md:w-[min(100%,880px,calc((100vh-215px)*10/7))] touch-pan-y" style={{ perspective: '3200px' }} onPointerDown={onDown} onPointerUp={onUp}>
            <div ref={book} className={`relative ${mobile ? 'w-[min(100%,380px)] mx-auto aspect-[5/7.4]' : 'w-full aspect-[10/7]'}`}
              style={{ transform: mobile ? undefined : 'translateX(-25%)', transformStyle: 'preserve-3d' }}>
              {/* 閉じた本：机に置いた影と、紙の厚み（小口） */}
              {!mobile && !open && <>
                <span aria-hidden className="absolute left-[53%] right-[1%] -bottom-7 h-12 rounded-[50%] bg-black/25 blur-2xl pointer-events-none" />
                <span aria-hidden className="absolute top-[6px] bottom-[-6px] left-1/2 right-[-6px] bg-[#ece4d4] border border-ink/10 pointer-events-none" />
                <span aria-hidden className="absolute top-[3px] bottom-[-3px] left-1/2 right-[-3px] bg-[#f3ecdf] border border-ink/10 pointer-events-none" />
              </>}
              {/* PC：開いたあとは、紙が曲がってめくれる本 */}
              {curl && <>
                <span aria-hidden className="absolute inset-0 shadow-paper pointer-events-none" />
                <CurlBook key={bw} pages={PAGES} startPage={page} renderPage={id => render(id)} reduce={reduce}
                  onReady={x => { pf.current = x; }} onFlip={i => setPage(i - (i % 2))} />
              </>}
              {!curl && <>
              {/* 左ページ（デスクトップ。最初の見開きでは表紙の裏が左ページになる） */}
              {!mobile && open && !atCover && <div className="absolute top-0 bottom-0 left-0 w-1/2 shadow-paper">{render(leftId)}<span aria-hidden className="yd-gutter-l" />
                {turn && <span ref={turn.d > 0 ? shLand : shUnder} aria-hidden className="absolute inset-0 z-10 pointer-events-none opacity-0" style={{ background: 'linear-gradient(to left, rgba(0,0,0,.30), rgba(0,0,0,.08) 55%, transparent)' }} />}</div>}
              {/* 右ページ（スマホは 1 ページ） */}
              <div className={`absolute top-0 bottom-0 right-0 shadow-paper ${mobile ? 'left-0' : 'left-1/2'}`}>{render(rightId)}{!mobile && open && <span aria-hidden className="yd-gutter-r" />}
                {turn && <span ref={mobile || turn.d > 0 ? shUnder : shLand} aria-hidden className="absolute inset-0 z-10 pointer-events-none opacity-0" style={{ background: 'linear-gradient(to right, rgba(0,0,0,.30), rgba(0,0,0,.08) 55%, transparent)' }} />}</div>
              {/* めくれている紙 */}
              {turn && (
                <div ref={leaf} className={`absolute top-0 bottom-0 z-20 ${mobile ? 'inset-x-0' : turn.d > 0 ? 'left-1/2 right-0' : 'left-0 right-1/2'}`}
                  style={{ transformOrigin: mobile || turn.d > 0 ? 'left center' : 'right center', transformStyle: 'preserve-3d' }}>
                  <div className="absolute inset-0 shadow-paper" style={{ backfaceVisibility: 'hidden' }}>{render(leafFront)}
                    {!mobile && <span aria-hidden className={turn.d > 0 ? 'yd-gutter-r' : 'yd-gutter-l'} />}
                    <span data-shade="front" aria-hidden className="absolute inset-0 z-10 pointer-events-none opacity-0"
                      style={{ background: `linear-gradient(${mobile || turn.d > 0 ? 'to right' : 'to left'}, rgba(0,0,0,.28), rgba(0,0,0,.10) 40%, rgba(255,255,255,.06))` }} /></div>
                  <div className="absolute inset-0 shadow-paper bg-paper" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>{mobile ? null : render(leafBack)}
                    {!mobile && <span aria-hidden className={turn.d > 0 ? 'yd-gutter-l' : 'yd-gutter-r'} />}
                    <span data-shade="back" aria-hidden className="absolute inset-0 z-10 pointer-events-none"
                      style={{ background: `linear-gradient(${turn.d > 0 ? 'to left' : 'to right'}, rgba(0,0,0,.26), rgba(0,0,0,.08) 45%, transparent)` }} /></div>
                </div>
              )}
              </>}
              {/* 表紙（左端を軸にめくる。裏は目次とひとこと）*/}
              {!curl && (atCover || !open) && (
                <div role="button" tabIndex={0} onClick={e => { if (!e.target.closest('a,button')) open ? closeBook() : setOpen(true); }}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open ? closeBook() : setOpen(true); } }}
                  aria-expanded={open} aria-label={open ? '表紙を閉じる' : '表紙をめくる'}
                  onMouseEnter={() => !mobile && setPeek(true)} onMouseLeave={() => setPeek(false)}
                  className={`group absolute top-0 bottom-0 right-0 z-30 text-left cursor-pointer ${mobile ? 'left-0' : 'left-1/2'} ${open && mobile ? 'pointer-events-none' : ''}`}
                  style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', transform: `rotateY(${open ? -180 : peek && !reduce ? -16 : 0}deg)`, transition: reduce ? 'none' : `transform ${open ? '1s cubic-bezier(.65,0,.35,1)' : '.6s cubic-bezier(.3,.7,.2,1)'}, opacity .4s .6s`, opacity: open && mobile ? 0 : 1 }}>
                  <span className="absolute inset-0 shadow-paper" style={{ backfaceVisibility: 'hidden' }}><CoverFront /></span>
                  <span className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>{mobile ? null : render(PAGES[0])}</span>
                </div>
              )}
            </div>
          </div>
          {/* ページ送り：本を開いているときだけ置く（閉じているときは場所も取らず、Tab でも止まらない） */}
          {open && (
            <div className={`mt-4 flex items-center justify-center gap-3 ${reduce ? '' : 'yd-fadein'}`}>
              <button type="button" onClick={() => (page === first ? closeBook() : flip(-1))} className="w-12 h-12 grid place-items-center rounded-full border border-ink/25 hover:border-ink" aria-label={page === first ? '表紙を閉じる' : '前のページ'}><IconLeft className="w-5 h-5" /></button>
              <span className="min-w-[96px] text-center text-[13px] font-bold">{idx} / {total}<span className="block font-normal text-[10.5px]">{mobile ? '左右にスワイプ' : '← → キーでめくる'}</span><span lang="ko" className="ko block font-normal text-[10px] text-muted">{mobile ? '쪽 · 밀어서 넘기기' : '펼침면 · ← → 키로 넘기기'}</span></span>
              <button type="button" onClick={() => flip(1)} disabled={page >= last} className="w-12 h-12 grid place-items-center rounded-full bg-ink text-paper disabled:opacity-30" aria-label="次のページ"><IconRight className="w-5 h-5" /></button>
            </div>
          )}
        </div>
        {/* 右：開く前は短い案内と「表紙をめくる」。開いたあとは、いま読んでいるページと「次のページ」が主役（閉じるは小さく） */}
        <div className="md:col-span-4">
          {open ? (() => {
            const cur = (mobile ? [PAGES[page]] : [PAGES[page], PAGES[page + 1]]).filter(Boolean);
            const nextIds = mobile ? [PAGES[page + 1]] : [PAGES[page + 2], PAGES[page + 3]];
            const nextId = page < last ? nextIds.find(Boolean) : null;
            return (
              <div className={reduce ? '' : 'yd-fadein'}>
                <p className="text-[11px] font-bold tracking-[.2em] text-muted">いま読んでいるページ<span lang="ko" className="ko ml-2 tracking-normal font-normal">지금 읽는 쪽</span></p>
                <ul className="mt-2 flex flex-col gap-2 border-t border-ink/20 pt-3">
                  {cur.map(id => { const l = pageLabel(id); return (
                    <li key={id} className="leading-tight">
                      {l.no && <span className="block text-[11px] font-bold text-muted">読みもの {l.no}</span>}
                      <span className="block font-mincho font-extrabold text-[clamp(18px,1.6vw,22px)]">{l.ja}</span>
                      <span lang="ko" className="ko block text-[12px] text-muted">{l.ko}</span>
                    </li>
                  ); })}
                </ul>
                {nextId ? (
                  <button type="button" onClick={() => flip(1)} className="mt-5 w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors text-left">
                    <span className="leading-tight"><span className="block text-[15px] font-bold">次のページ：{pageLabel(nextId).ja}</span><span lang="ko" className="ko block text-[11px] text-paper/70">다음 쪽: {pageLabel(nextId).ko}</span></span>
                    <IconArrow className="w-5 h-5 shrink-0" />
                  </button>
                ) : (
                  <p className="mt-5 text-[13px] font-bold">最後のページです<span lang="ko" className="ko block font-normal text-muted text-[11px]">마지막 쪽이에요</span></p>
                )}
                <button type="button" onClick={closeBook} className="mt-3 block min-h-[44px] px-1 text-[13px] text-muted underline underline-offset-4 decoration-ink/20 hover:text-ink hover:decoration-ink">
                  表紙を閉じる<span lang="ko" className="ko ml-1.5 text-[11px] no-underline">표지 닫기</span>
                </button>
              </div>
            );
          })() : <>
            <p className="text-[15px] leading-[1.9]">留学生に聞いた話と、看板の読み方。ページをめくって読む、2 つの読みものです。
              <span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">유학생에게 들은 이야기와 간판 읽는 법. 페이지를 넘기며 읽는 읽을거리 두 편이에요.</span></p>
            <ol className="mt-4 flex flex-col gap-1.5 text-[13px]">
              {ARTICLES.map((a, i) => <li key={a.id} className="flex gap-2"><span className="font-mincho font-extrabold text-blue">{String(i + 1).padStart(2, '0')}</span><span><span className="font-bold">{a.ja}</span><span lang="ko" className="ko block text-[11px] text-muted">{a.ko}</span></span></li>)}
            </ol>
            <div className="mt-5 md:mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-5">
              <button type="button" onClick={() => setOpen(true)} className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
                <Bi ja="表紙をめくる" ko="표지 넘기기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
                <IconArrow className="w-5 h-5" />
              </button>
            </div>
          </>}
        </div>
      </div>
    </section>
  );
}
