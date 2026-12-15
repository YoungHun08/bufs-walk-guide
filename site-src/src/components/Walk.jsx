import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { IconLeft, IconRight, IconX, IconMap, IconExt, IconStamp } from './Icons.jsx';
import { byId, noOf, routeUrl, placeUrl, KIND, kindIcon, ROUTE_MAX } from '../data.js';
import PaperName from './PaperName.jsx';
import NoPhoto from './NoPhoto.jsx';
import JaName from './JaName.jsx';
import { loadPhotoList, photoSrc, pickBy, PHOTOS_ON } from '../google.js';
import { useWalk } from '../walk.jsx';
import { useLang } from '../lang.jsx';

gsap.registerPlugin(Flip);

const useTT = () => { const { lang } = useLang(); return [lang, (ja, ko) => (lang === 'ko' ? ko : ja)]; };
const nameOf = (p, lang) => (lang === 'ko' ? p.sign : p.reading.split('（')[0]);

// ================= 画面下のトレイ =================
export function WalkTray({ onOpen, hidden }) {
  const { walk, trayTarget, pulse } = useWalk();
  const [lang, t] = useTT();
  const box = useRef(null);
  const list = walk.map(byId).filter(Boolean);
  const show = list.length > 0 && !hidden;
  useEffect(() => {
    gsap.to(box.current, { y: show ? 0 : 140, duration: 0.45, ease: show ? 'back.out(1.4)' : 'power2.in' });
  }, [show]);
  useEffect(() => {
    if (pulse && trayTarget.current) gsap.fromTo(trayTarget.current, { scale: 1.35, rotate: -8 }, { scale: 1, rotate: 0, duration: 0.5, ease: 'elastic.out(1,0.5)' });
  }, [pulse]);
  return (
    <div ref={box} data-tray aria-hidden={!show} className="fixed z-40 inset-x-0 bottom-0 pointer-events-none" style={{ transform: 'translateY(140px)' }}>
      <div className="mx-auto max-w-[920px] px-3 pb-3">
        <div className="pointer-events-auto flex items-center gap-3 bg-ink text-paper rounded-2xl shadow-paper p-2.5 pl-3">
          <span ref={trayTarget} className="relative shrink-0 w-12 h-12 rounded-lg bg-paper text-ink grid place-items-center">
            <IconStamp className="w-6 h-6" />
            <b className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1 rounded-full bg-blue text-white text-[12px] grid place-items-center">{list.length}</b>
          </span>
          <button type="button" onClick={onOpen} className="flex-1 min-w-0 text-left min-h-[48px]">
            <span className="block text-[14px] font-bold leading-tight truncate">{t(`行きたい場所 ${list.length}件`, `가고 싶은 곳 ${list.length}곳`)}</span>
            <span className="block text-[11px] text-paper/70 truncate">{list.map(p => nameOf(p, lang)).join(' · ')}</span>
          </button>
          <button type="button" onClick={onOpen} className="shrink-0 inline-flex items-center gap-2 rounded-full bg-blue px-4 min-h-[48px] hover:bg-blue-dark">
            <Bi ja="開く" ko="열기" className="text-[13px] font-bold leading-tight" />
          </button>
        </div>
      </div>
    </div>
  );
}

// 切手に入れる写真（Google マップの写真。なければ店の外観や地図）
function useStampPhoto(p) {
  const [ph, setPh] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    setPh(null); setErr(false);
    if (!p.gpid) return;
    loadPhotoList(p.gpid).then(list => { const x = pickBy(list, p.photoPick?.main); x ? setPh(x) : setErr(true); }).catch(() => setErr(true));
  }, [p.id]);
  return [ph, err];
}

// 保存した場所に押す、青い「寄り道」のスタンプ。はじめて見たときだけ「ポン」と押す（同じページを見ているあいだ覚えておく）
const seenStamps = new Set();

function Stamp({ p, i, n, onMove, onRemove, onGoto }) {
  const [ph, phErr] = useStampPhoto(p);
  const [lang, t] = useTT();
  const one = n === 1;
  return (
    <li data-flip-id={p.id} className="yd-stamp-wrap list-none flex flex-col">
      <div className="yd-stamp relative flex-1 flex flex-col">
        <div className="yd-stamp-in flex-1">
        <div className="relative aspect-[4/5] overflow-hidden bg-paper2">
          {/* ふだん（写真を読み込まない表示）は、カードと同じ看板の名前の紙 */}
          {p.gpid && !PHOTOS_ON ? <PaperName p={p} stamp frame={false} />
            : ph ? <img src={photoSrc(ph, 1100)} alt="" className="absolute inset-0 w-full h-full object-cover" />
            : (!p.gpid || phErr) ? <NoPhoto p={p} bare failed={!!p.gpid} kvView={typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? p.kv?.stampNarrow : p.kv?.stamp} /> : null}
          <span className="absolute z-10 left-1.5 top-1.5 w-6 h-6 rounded-full grid place-items-center" style={{ background: KIND[p.type].color }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 13) }} />
          {/* 青いスタンプ（保存したしるし） */}
          <span data-stamp={p.id} aria-hidden className="absolute z-10 right-1.5 bottom-1.5 w-[58px] h-[58px] rounded-full border-[2.5px] border-blue text-blue bg-white/80 grid place-content-center text-center outline outline-[1.5px] outline-blue -outline-offset-[7px]" style={{ transform: 'rotate(-12deg)' }}>
            <span className="font-mincho font-extrabold text-[12px] leading-none">寄り道</span>
            <span className="text-[8.5px] font-bold leading-tight mt-0.5">No.{noOf(p)}</span>
          </span>
        </div>
        {ph && <Credit authors={ph.authors} className="mt-1" />}
        {/* 名前：日本語ではカタカナの名前と、現地で見比べる看板の名前。한국어では看板の名前だけ */}
        {lang === 'ko'
          ? <p className={`mt-2 font-mincho font-extrabold leading-[1.3] ${one ? 'text-[20px]' : 'text-[16px]'}`}>{p.sign}</p>
          : <>
            <p className="mt-2"><JaName text={p.reading} className={`block font-mincho font-extrabold leading-[1.3] ${one ? 'text-[20px]' : 'text-[15px]'}`} /></p>
            <p className={`font-bold leading-tight mt-0.5 ${one ? 'text-[14px]' : 'text-[12px]'}`}><span className="text-muted font-normal text-[11px] mr-1">看板</span><span lang="ko" className="ko">{p.sign}</span></p>
          </>}
        {onGoto && <button type="button" onClick={() => onGoto(p.id)} className="mt-1.5 text-[12px] font-bold text-blue underline underline-offset-2 text-left leading-snug">{t('この場所のカードを見る', '이 장소 카드 보기')}</button>}
        </div>
      </div>
      {/* 並べ替え（左）と、リストから外す（右）を分けて置く */}
      <div className={`mt-2 flex items-center gap-1 ${one ? 'justify-center' : 'justify-between'}`}>
        {!one && <span className="inline-flex items-center gap-1">
          <button type="button" onClick={() => onMove(p.id, -1)} disabled={i === 0} aria-label={t(`${p.reading}を前へ`, `${p.sign} 앞으로`)} className="w-10 h-10 grid place-items-center rounded-full border border-ink/15 disabled:opacity-25 hover:border-ink"><IconLeft className="w-4 h-4" /></button>
          <button type="button" onClick={() => onMove(p.id, 1)} disabled={i === n - 1} aria-label={t(`${p.reading}を後ろへ`, `${p.sign} 뒤로`)} className="w-10 h-10 grid place-items-center rounded-full border border-ink/15 disabled:opacity-25 hover:border-ink"><IconRight className="w-4 h-4" /></button>
        </span>}
        <button type="button" onClick={() => onRemove(p.id)} aria-label={t(`${p.reading}を行きたい場所から外す`, `${p.sign} 가고 싶은 곳에서 빼기`)} className="inline-flex items-center gap-1 h-10 px-2.5 rounded-full text-[12px] font-bold text-muted hover:text-ink hover:bg-ink/5"><IconX className="w-3.5 h-3.5" />{t('外す', '빼기')}</button>
      </div>
    </li>
  );
}

// ================= 行きたい場所（はがき）=================
// 見出し（選んだ数）→ 地図で見るボタン → 選んだ場所（青いスタンプ付き）
export function Postcard({ onClose, onMapWalk, onGoto, reduce }) {
  const { walk, move, remove } = useWalk();
  const [, t] = useTT();
  const list = walk.map(byId).filter(Boolean);
  const root = useRef(null), card = useRef(null), grid = useRef(null), mark = useRef(null);
  const flip = useRef(null);
  const today = new Date();
  const date = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

  // 開いた瞬間：はがきが出て → 選んだ場所が 1 枚ずつ貼られ → まだ押していないスタンプを「ポン」と押す
  useLayoutEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    card.current?.focus();
    [...seenStamps].forEach(id => { if (!walk.includes(id)) seenStamps.delete(id); });
    const fresh = walk.filter(id => !seenStamps.has(id));
    fresh.forEach(id => seenStamps.add(id));
    if (!reduce) {
      const stamps = grid.current ? grid.current.querySelectorAll('.yd-stamp') : [];
      const marks = fresh.map(id => grid.current?.querySelector(`[data-stamp="${id}"]`)).filter(Boolean);
      const tl = gsap.timeline();
      tl.from(root.current, { opacity: 0, duration: 0.25 })
        .from(card.current, { y: 80, rotate: -4, opacity: 0, duration: 0.55, ease: 'power3.out' }, 0)
        .from(stamps, { y: 240, scale: 0.4, rotate: i => (i % 2 ? 14 : -14), opacity: 0, duration: 0.6, ease: 'back.out(1.5)', stagger: 0.18 }, 0.3);
      if (marks.length) tl.fromTo(marks, { scale: 2.6, opacity: 0, rotate: -40 }, { scale: 1, opacity: 1, rotate: -12, duration: 0.3, ease: 'power4.in', stagger: 0.2 }, '>-0.1');
      if (mark.current) tl.fromTo(mark.current, { scale: 2.6, opacity: 0, rotate: -40 }, { scale: 1, opacity: 0.9, rotate: -14, duration: 0.35, ease: 'power4.in' }, '>-0.05')
        .to(card.current, { x: 3, duration: 0.05, yoyo: true, repeat: 3 }, '>');
    }
    return () => window.removeEventListener('keydown', k);
  }, []);

  // 並べ替え・削除はなめらかに。
  // 削除は「消える → 残りが詰まる → はがきの高さがゆっくり変わる」の順。新しく出てくるボタンや文はふわっと出す
  const busy = useRef(false);
  const head = useRef(null);
  // absolute は使わない：true だと動いている間、切手が枠から外れて、はがきの高さが一瞬つぶれる（画面が跳ねる）
  const capture = (absolute = false) => {
    if (reduce || !grid.current || !card.current) return;
    flip.current = {
      state: Flip.getState(grid.current.querySelectorAll('.yd-stamp-wrap')),
      h: card.current.offsetHeight,
      absolute,
      seen: new Set(card.current.querySelectorAll('[data-appear]')),
    };
  };
  const doRemove = id => {
    if (busy.current) return;
    const el = grid.current?.querySelector(`[data-flip-id="${id}"]`);
    if (reduce || !el) return remove(id);
    busy.current = true;
    el.style.pointerEvents = 'none';
    const last = list.length === 1;
    const tl = gsap.timeline({ onComplete: () => { capture(false); remove(id); busy.current = false; } });
    tl.to(el, { opacity: 0, scale: 0.88, y: 18, rotate: -3, duration: 0.3, ease: 'power2.in' });
    if (last) tl.to([mark.current, head.current].filter(Boolean), { opacity: 0, duration: 0.25 }, 0);
  };
  useLayoutEffect(() => {
    const f = flip.current;
    if (!f || !card.current) return;
    flip.current = null;
    const h = card.current.offsetHeight; // 新しい並びでの高さ（Flip が動かしはじめる前に測る）
    Flip.from(f.state, { duration: 0.45, ease: 'power2.inOut', absolute: f.absolute, zIndex: 5, scale: false, simple: true });
    if (Math.abs(h - f.h) > 1) gsap.fromTo(card.current, { height: f.h, overflow: 'hidden' }, { height: h, duration: 0.45, ease: 'power2.inOut', clearProps: 'height,overflow' });
    const fresh = [...card.current.querySelectorAll('[data-appear]')].filter(e => !f.seen.has(e));
    if (fresh.length) gsap.from(fresh, { opacity: 0, y: 8, duration: 0.35, delay: 0.2, ease: 'power2.out', clearProps: 'opacity,transform' });
  }, [walk]);

  return (
    <div ref={root} className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end md:items-center justify-center md:p-6" onClick={onClose}>
      <div ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t('行きたい場所', '가고 싶은 곳')} onClick={e => e.stopPropagation()}
        className="yd-postcard relative w-full md:max-w-[960px] max-h-[94vh] overflow-y-auto bg-[#fbf8f1] outline-none rounded-t-2xl md:rounded-none">
        {/* 消印 */}
        {list.length > 0 && (
          <div ref={mark} className="yd-postmark max-md:hidden absolute z-10 right-[84px] top-5 pointer-events-none" aria-hidden>
            <span>寄り道</span><b>{date}</b><span>BUFS · 南山洞</span>
          </div>
        )}
        <button type="button" onClick={onClose} aria-label={t('閉じる', '닫기')} className="absolute right-3 top-3 z-20 w-12 h-12 grid place-items-center rounded-full bg-paper hover:bg-paper2"><IconX className="w-5 h-5" /></button>
        <div className="p-5 md:p-8">
          {/* 見出し：選んだ数を、選んでいる言語で 1 回だけ */}
          <h2 className="m-0 font-mincho font-extrabold text-[clamp(22px,2.4vw,30px)] leading-tight pr-14 md:pr-48">{t(<>行きたい場所 <span className="text-blue">{list.length}</span>件</>, <>가고 싶은 곳 <span className="text-blue">{list.length}</span>곳</>)}</h2>
          {list.length ? (
            <div ref={head} className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-2">
              <button type="button" onClick={onMapWalk} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper min-h-[52px] px-5 hover:bg-blue">
                <IconMap className="w-5 h-5" /><Bi ja="選んだ場所を地図で見る" ko="고른 곳 지도에서 보기" className="text-[14px] font-bold leading-tight text-left" />
              </button>
              {/* 歩く道順はカカオマップ（Google マップは韓国では徒歩の道案内に対応していない）。1 か所だけなら Google マップのお店のページも */}
              <a href={routeUrl(list)} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 min-h-[52px] px-5 hover:border-ink">
                <Bi ja={list.length === 1 ? 'カカオマップで道順を見る' : '歩く道順をカカオマップで見る'} ko={list.length === 1 ? '카카오맵에서 길 찾기' : '걷는 길 안내는 카카오맵에서'} className="text-[13px] font-bold leading-tight text-left" />
                <IconExt className="w-4 h-4" />
              </a>
              {list.length === 1 && (
                <a data-appear href={placeUrl(list[0])} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 min-h-[52px] px-5 hover:border-ink">
                  <Bi ja="Google マップで場所を見る" ko="구글 지도에서 위치 보기" className="text-[13px] font-bold leading-tight text-left" />
                  <IconExt className="w-4 h-4" />
                </a>
              )}
              {/* カカオマップに渡すのは上から ROUTE_MAX か所まで（このサイトでの決まり） */}
              {list.length > ROUTE_MAX && <p data-appear className="basis-full text-[12px] text-muted leading-snug">{t(`カカオマップには、リストの上から${ROUTE_MAX}か所まで表示されます。`, `카카오맵에는 목록 위에서부터 최대 ${ROUTE_MAX}곳까지 표시돼요.`)}</p>}
            </div>
          ) : (
            <p data-appear className="mt-5 text-[15px] leading-relaxed">{t('気になる場所で「行きたい」を押すと、ここに集まります。', '마음에 드는 곳에서 ‘가고 싶어요’를 누르면 여기에 모여요.')}</p>
          )}
          <ol ref={grid} className={`mt-6 grid gap-x-4 gap-y-4 ${list.length === 1 ? 'grid-cols-1 w-[66%] max-w-[270px] md:w-[300px] md:max-w-none' : list.length === 2 ? 'grid-cols-2 md:grid-cols-[repeat(2,260px)]' : list.length === 3 ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-[repeat(3,240px)]' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'}`}>
            {list.map((p, i) => (
              <Stamp key={p.id} p={p} i={i} n={list.length} onGoto={onGoto} onMove={(id, d) => { capture(false); move(id, d); }} onRemove={doRemove} />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
