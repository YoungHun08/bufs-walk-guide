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
        <span className="font-bold"><span className="bg-ink text-paper px-1.5 py-px mr-1.5 tracking-[.15em]">特集</span>南山駅から歩く、{ALL.length}の寄り道</span>
        <span className="text-muted tracking-[.1em]">日本語 · <span lang="ko" className="ko">한국어</span></span>
      </div>

      <div className="relative flex-1 min-h-0 grid grid-cols-[auto_1fr] gap-[6%] mt-[6%]">
        {/* 縦書きのタイトル */}
        <h2 className="font-mincho font-extrabold leading-[.95] text-[clamp(58px,7.4vw,104px)] [writing-mode:vertical-rl] tracking-[.06em] select-none">寄り道</h2>
        {/* 活字の組み：大きな数字と、この号の題 */}
        <div className="flex flex-col min-h-0 pt-1">
          <p className="font-mincho font-extrabold leading-none flex items-end gap-1.5">
            <span className="text-[clamp(64px,7vw,104px)] tracking-tight">{ALL.length}</span>
            <span className="text-[clamp(16px,1.6vw,22px)] pb-1.5">の寄り道</span>
          </p>
          <span aria-hidden className="block h-px bg-ink/30 my-[6%]" />
          <p className="text-[11px] leading-[1.7]">釜山外大のまわりを歩く、日本人のための小さな旅行誌。写真で選び、韓国語の看板と地図をたよりに歩けます。
            <span lang="ko" className="ko block text-muted text-[10px] leading-snug mt-1">부산외대 주변을 걷는 일본인을 위한 작은 여행 잡지.</span></p>
          <p className="mt-auto font-mincho font-extrabold text-[clamp(15px,1.45vw,20px)] leading-snug">釜山外大から、<br />ちょっと寄り道。</p>
          <p lang="ko" className="ko text-muted text-[11px] mt-1">부산외대에서, 잠깐 동네 한 바퀴</p>
        </div>
      </div>

      {/* 下：この号の中身 */}
      <div className="mt-[6%] pt-[4%] border-t border-ink/20 flex items-end justify-between gap-3">
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] font-bold">
          {counts.map(([k, n]) => (
            <li key={k} className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ background: KIND[k].color }} />{KIND[k].ja} {n}<span lang="ko" className="ko font-normal text-muted">{KIND[k].ko}</span>
            </li>
          ))}
          <li className="basis-full flex items-start gap-1"><span className="w-2 h-2 mt-[5px] shrink-0 rounded-full bg-blue" /><span className="whitespace-nowrap">ごはんのうち 1 軒は留学生の行きつけ<span lang="ko" className="ko block font-normal text-muted">식당 중 1곳은 유학생 단골집</span></span></li>
        </ul>
        <span className="shrink-0 w-[60px] h-[60px] rounded-full bg-blue text-white grid place-items-center text-[11px] font-bold leading-tight text-center shadow-[0_6px_14px_-6px_rgba(0,0,0,.55)] rotate-[-10deg] transition-transform duration-300 group-hover:rotate-[4deg] group-hover:scale-110">めくる<br /><span lang="ko" className="ko font-normal text-[9.5px]">넘기기</span></span>
      </div>
    </div>
  );
}

// ================= 表紙の裏：この号の目次＋インタビューのひとこと =================
function InsideQuote({ compact = false }) {
  const { goPlace } = useNav();
  return (
    <div className={`absolute inset-0 bg-paper2 flex flex-col ${compact ? 'px-[6%] pt-[6%] pb-[5%]' : 'p-[7%]'}`}>
      <p className="text-[12px] font-bold text-blue tracking-[.15em]">この号の目次<span lang="ko" className="ko tracking-normal font-normal text-muted text-[11px] ml-2">이번 호 차례 · 누르면 그 장소로</span></p>
      {/* 「동네 둘러보기」のカードと同じ順番：日本語の名前（明朝・太字）→ その下に韓国語の看板名 */}
      <ol className={`grid grid-cols-2 gap-x-3 ${compact ? 'mt-2 gap-y-1' : 'mt-4 gap-y-3'}`}>
        {ALL.map(p => (
          <li key={p.id} className="min-w-0">
            <button type="button" onClick={e => { e.stopPropagation(); goPlace(p.id); }} className="group w-full text-left flex items-start gap-1.5 py-0.5">
              {/* 番号は種類の色の丸の中に（名前の幅を広く使うため） */}
              <span className="mt-[1px] w-[18px] h-[18px] rounded-full grid place-items-center shrink-0 text-white text-[9.5px] font-bold tabular-nums" style={{ background: KIND[p.type].color }}>{noOf(p)}</span>
              <span className="min-w-0">
                {/* 区切り（・ や（）のところで自然に改行する */}
                <JaName text={p.reading} className={`block font-mincho font-extrabold leading-[1.28] group-hover:text-blue ${compact ? 'text-[12px]' : 'text-[14px]'}`} />
                <span lang="ko" className={`ko block font-bold text-ink/70 leading-tight ${compact ? 'text-[10.5px]' : 'text-[11.5px]'}`}>{p.sign}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {/* 留学生の声は、となりの「헬로우 삼겹살」のページに載せる（目次は目次だけ） */}
    </div>
  );
}

// ================= 場所の 1 ページ（どの場所も同じ形）=================
function PlacePage({ p, showQuote, onMap, reduce, pc = false }) {
  const { has, add, remove, trayTarget, setPulse } = useWalk();
  const [ph, phErr] = usePhoto(p, p.photoPick?.main);
  const src = usePhotoUrl(ph, 1000);
  const inWalk = has(p.id);
  const btn = useRef(null);
  const toggle = e => {
    e.stopPropagation();
    if (inWalk) return remove(p.id);
    add(p.id);
    requestAnimationFrame(() => flyToTray({ from: btn.current, img: src || null, target: trayTarget.current, reduce, onDone: () => setPulse(x => x + 1) }));
  };
  const { goPlace } = useNav();
  const toSpread = e => { e.stopPropagation(); goPlace(p.id); };
  return (
    <div id={`book-${p.id}`} tabIndex={-1} className="yd-card absolute inset-0 bg-paper flex flex-col outline-none">
      {/* 写真 */}
      <div className="relative h-[28%] md:h-[40%] shrink-0 overflow-hidden bg-paper2">
        {ph && src ? <PooledImg src={src} className="absolute inset-0 w-full h-full object-cover" />
          : p.gpid && !phErr ? <span className="absolute inset-0 grid place-items-center text-[11px] text-muted animate-pulse">写真を読み込み中…</span>
            : <NoPhoto p={p} small failed={!!p.gpid} />}
        {ph && <span aria-hidden className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/45 to-transparent" />}
        {ph && <div className="absolute inset-x-0 bottom-0 px-3 py-1.5"><Credit authors={ph.authors} dark /></div>}
        <span className={`absolute z-10 left-3 top-3 text-[11px] font-bold px-2 py-0.5 ${p.pick === 'student' ? 'border-2 border-blue bg-paper text-blue' : 'bg-paper/95 text-ink border border-ink/30'}`}>
          {p.pick === 'student' ? '留学生のおすすめ' : '制作者のおすすめ'} <span lang="ko" className="ko font-normal">{p.pick === 'student' ? '유학생 추천' : '제작자 추천'}</span>
        </span>
      </div>
      {/* 文 */}
      <div className="flex-1 min-h-0 flex flex-col px-[6%] pt-[4%] pb-[5%] gap-1.5 overflow-hidden">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
          <span className="w-4 h-4 rounded-full grid place-items-center" style={{ background: KIND[p.type].color }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 10) }} />
          No.{noOf(p)} · {KIND[p.type].ja}<span lang="ko" className="ko font-normal">{KIND[p.type].ko}</span>
        </p>
        {/* PC もスマホも同じ順番：日本語の名前を大きく、その下に韓国語の看板名 */}
        <h4 className="m-0"><JaName text={p.reading} className="block font-mincho font-extrabold leading-[1.25] text-[clamp(20px,2vw,28px)]" /></h4>
        <p lang="ko" className="ko text-[14px] font-bold tracking-wide">{p.sign}</p>
        <p className="font-mincho font-extrabold text-[15px] leading-snug mt-1">{p.reason.ja}<span lang="ko" className="ko block font-sans font-normal text-muted text-[11px]">{p.reason.ko}</span></p>
        {/* 留学生の話（誌面だけに載せる）：日本語も韓国語も、最後まで読めるように切らない */}
        {p.visit
          ? <p className="text-[13px] leading-[1.6] text-ink/85 border-l-2 border-blue pl-2.5">{p.visit.ja}<span lang="ko" className="ko block text-[11.5px] text-muted leading-snug mt-0.5">{p.visit.ko}</span></p>
          : p.lead && <p className="hidden md:block text-[11.5px] leading-snug text-ink/80 line-clamp-2">{p.lead.ja}</p>}
        <div className="mt-auto"><Distances p={p} compact short={!pc} /></div>
        <div className="flex gap-1.5 mt-1">
          <button ref={btn} type="button" onClick={toggle} aria-pressed={inWalk}
            className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-1 rounded-full px-2 ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
            {inWalk ? <IconCheck className="w-4 h-4" /> : <IconHeartPlus className="w-4 h-4" />}
            <span className="flex flex-col text-left leading-tight"><span className="text-[12px] font-bold">{inWalk ? '入れました' : '行きたい'}</span><span lang="ko" className="ko text-[9.5px] opacity-80">{inWalk ? '담았어요' : '가고 싶어요'}</span></span>
          </button>
          <button type="button" onClick={e => { e.stopPropagation(); onMap(p.id, `book-${p.id}`); }} className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1 rounded-full border border-ink/25 px-2 hover:border-ink">
            <IconMap className="w-4 h-4" /><Bi ja="地図" ko="지도" className="text-[12px] font-bold leading-tight text-left" subClass="text-[9.5px]" />
          </button>
          {SPREAD_PAGES[p.id] && (
            <button type="button" onClick={toSpread} className="shrink-0 min-h-[44px] inline-flex items-center justify-center rounded-full border border-ink/25 px-2.5 hover:border-ink">
              <Bi ja="くわしく" ko="자세히" className="text-[12px] font-bold leading-tight" subClass="text-[9.5px]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// 最後のページ：全部を地図で
function EndPage({ onMap }) {
  return (
    <div className="absolute inset-0 bg-ink text-paper flex flex-col justify-between p-[8%]">
      <p className="text-[12px] font-bold tracking-[.2em] text-paper/60">VOL.01 · END</p>
      <div>
        <p className="font-mincho font-extrabold text-[clamp(24px,2.4vw,34px)] leading-snug">気になる場所は、<br />見つかりましたか。</p>
        <p lang="ko" className="ko text-paper/60 text-[13px] mt-2">마음에 드는 곳을 찾았나요?</p>
        {/* 留学生インタビューの答え（要約） */}
        <figure className="mt-[8%] m-0 border-l-2 border-blue pl-4">
          <blockquote className="m-0">
            <p className="font-mincho font-bold text-[clamp(14px,1.35vw,17px)] leading-[1.7]">韓国語を学びはじめたころは、まわりの人たちが助けてくれました。おかげで友だちもたくさんできました。</p>
            <p lang="ko" className="ko text-paper/70 text-[12px] leading-snug mt-1.5">한국어를 처음 배울 때 주변 사람들이 도와줬어요. 덕분에 친구도 많이 사귀었어요.</p>
          </blockquote>
          <figcaption className="mt-2 text-[10.5px] text-paper/50 leading-snug">— 釜山外大の日本人留学生（インタビューの答えを要約）<span lang="ko" className="ko block">부산외대 일본인 유학생 인터뷰 답변 요약</span></figcaption>
        </figure>
      </div>
      <button type="button" onClick={e => { e.stopPropagation(); onMap(null, null); }} className="inline-flex items-center justify-center gap-2 rounded-full bg-paper text-ink min-h-[52px] px-5">
        <IconMap className="w-5 h-5" /><Bi ja={`${ALL.length}か所を地図で見る`} ko={`${ALL.length}곳 지도에서 보기`} className="text-[14px] font-bold leading-tight text-left" subClass="text-[10px]" />
      </button>
    </div>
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
const PAGES = ['inside', ...ALL.map(p => p.id), 'end'];
// ページの呼び名（右の「いま読んでいるページ」「次のページ」に使う）
const pageLabel = id => {
  const p = ALL.find(x => x.id === id);
  if (p) return { no: noOf(p), ja: p.reading, ko: p.sign };
  return { inside: { ja: '目次', ko: '목차' }, end: { ja: 'おわりに', ko: '마무리' }, back: { ja: '裏表紙', ko: '뒤표지' } }[id] || { ja: '', ko: '' };
};
if (PAGES.length % 2) PAGES.push('back'); // 見開きの数をそろえる（最後は裏表紙）

export default function Hero({ onMap, reduce }) {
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
  const first = mobile ? 1 : 0;
  const last = mobile ? PAGES.indexOf('end') : PAGES.length - 2; // スマホは「おわり」まで、デスクトップは最後の見開き
  const step = mobile ? 1 : 2;
  useEffect(() => { setPage(p => (mobile ? Math.max(1, p) : p - (p % 2))); }, [mobile]);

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
    if (id === 'inside') return <InsideQuote compact={mobile} />;
    if (id === 'end') return <EndPage onMap={onMap} />;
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
  const total = mobile ? PAGES.indexOf('end') : PAGES.length / 2;
  const idx = mobile ? page : page / 2 + 1;
  const closeBook = () => {
    // めくれる本から、表紙の裏が見えている見開きにいったん戻してから、表紙を閉じる（閉じる動きを見せるため）
    if (curl) { setCurl(false); setPage(first); requestAnimationFrame(() => requestAnimationFrame(() => setOpen(false))); return; }
    setPage(first); setOpen(false);
  };

  return (
    <section id="sec-book" className="scroll-mt-20 mx-auto max-w-[1360px] px-4 md:px-8 pb-20 md:pb-28">
      <header className="border-t-2 border-ink pt-5 mb-6 md:mb-8 flex items-end justify-between gap-2">
        <h2 className="flex items-baseline gap-4">
          <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">03</span>
          <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">誌面
            <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">책자</span></span>
        </h2>
        <p className="text-[12px] font-bold tracking-[.3em] text-muted">MAGAZINE</p>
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
                  <span className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}><InsideQuote compact={mobile} /></span>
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
                      {l.no && <span className="block text-[11px] font-bold text-muted">No.{l.no}</span>}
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
            <p className="text-[15px] leading-[1.9]">同じ{ALL.length}か所を、小さな旅行誌のページで。表紙をめくると、写真と韓国語の看板を 1 ページずつ読めます。
              <span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">같은 {ALL.length}곳을 작은 여행 잡지 페이지로. 표지를 넘기면 사진과 한글 간판을 한 쪽씩 볼 수 있어요.</span></p>
            <div className="mt-5 md:mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-5">
              <button type="button" onClick={() => setOpen(true)} className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
                <Bi ja="表紙をめくる" ko="표지 넘기기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
                <IconArrow className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 sm:mt-4 text-[12px] text-muted">最初のページは留学生の行きつけです。<span lang="ko" className="ko block text-[11px]">첫 쪽은 유학생 단골집이에요.</span></p>
          </>}
        </div>
      </div>
    </section>
  );
}
