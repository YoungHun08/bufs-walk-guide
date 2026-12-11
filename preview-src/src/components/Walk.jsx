import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { IconLeft, IconRight, IconX, IconMap, IconExt, IconStamp } from './Icons.jsx';
import { ALL, byId, noOf, routeUrl, KIND, kindIcon } from '../data.js';
import NoPhoto from './NoPhoto.jsx';
import JaName from './JaName.jsx';
import { loadPhotoList, photoSrc, pickBy } from '../google.js';
import { useWalk } from '../walk.jsx';

gsap.registerPlugin(Flip);

const chain = (list, key) => list.map(p => p.postcard[key]).join(' → ');

// ================= 画面下のトレイ =================
export function WalkTray({ onOpen, hidden }) {
  const { walk, trayTarget, pulse } = useWalk();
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
            <span className="block text-[14px] font-bold leading-tight truncate">{list.length}か所 選びました</span>
            <span className="block text-[11px] text-paper/70 truncate"><span lang="ko" className="ko">{list.length}곳 골랐어요</span> · {chain(list, 'ja')}</span>
          </button>
          <button type="button" onClick={onOpen} className="shrink-0 inline-flex items-center gap-2 rounded-full bg-blue px-4 min-h-[48px] hover:bg-blue-dark">
            <Bi ja="行きたい場所" ko="가고 싶은 곳" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px] text-white/70" />
          </button>
        </div>
      </div>
    </div>
  );
}

// 切手に入れる写真（Google マップの写真。なければ撮影予定の枠）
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

function Stamp({ p, i, n, onMove, onRemove, onGoto }) {
  const [ph, phErr] = useStampPhoto(p);
  const one = n === 1;
  return (
    <li data-flip-id={p.id} className="yd-stamp-wrap list-none">
      <div className="yd-stamp relative">
        {i > 0 && <span aria-hidden className="yd-arrow absolute -left-[13px] top-[30%] z-10 w-6 h-6 rounded-full bg-blue text-white grid place-items-center text-[12px] font-bold">→</span>}
        <div className="yd-stamp-in">
        <div className="relative aspect-[4/5] overflow-hidden bg-paper2">
          {ph ? <img src={photoSrc(ph, 1100)} alt="" className="absolute inset-0 w-full h-full object-cover" />
            : (!p.gpid || phErr) ? <NoPhoto p={p} bare failed={!!p.gpid} kvView={typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? p.kv?.stampNarrow : p.kv?.stamp} /> : null}
          <span className="absolute z-10 left-1.5 top-1.5 w-7 h-7 rounded-full bg-blue text-white grid place-items-center text-[13px] font-bold shadow">{i + 1}</span>
          <span className="absolute z-10 right-1.5 top-1.5 w-6 h-6 rounded-full grid place-items-center" style={{ background: KIND[p.type].color }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 13) }} />
        </div>
        {ph && <Credit authors={ph.authors} className="mt-1" />}
        {/* 切手には「どこか」を：日本語の名前 → その下に現地で見比べる韓国語の看板名 */}
        <p className="mt-2"><JaName text={p.reading} className={`block font-mincho font-extrabold leading-[1.3] ${one ? 'text-[20px]' : 'text-[15px]'}`} /></p>
        <p lang="ko" className={`ko font-bold leading-tight mt-0.5 ${one ? 'text-[15px]' : 'text-[13px]'}`}>{p.sign}</p>
        {onGoto && <button type="button" onClick={() => onGoto(p.id)} className="mt-1.5 text-[11.5px] font-bold text-blue underline underline-offset-2 text-left leading-snug">この場所の紹介を見る<span lang="ko" className="ko block font-normal">이 장소 소개 보기</span></button>}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-center gap-1">
        {!one && <>
          <button type="button" onClick={() => onMove(p.id, -1)} disabled={i === 0} aria-label={`${p.sign}を前へ`} className="w-11 h-11 grid place-items-center rounded-full border border-ink/15 disabled:opacity-25 hover:border-ink"><IconLeft className="w-4 h-4" /></button>
          <button type="button" onClick={() => onMove(p.id, 1)} disabled={i === n - 1} aria-label={`${p.sign}を後ろへ`} className="w-11 h-11 grid place-items-center rounded-full border border-ink/15 disabled:opacity-25 hover:border-ink"><IconRight className="w-4 h-4" /></button>
        </>}
        <button type="button" onClick={() => onRemove(p.id)} aria-label={`${p.reading}を行きたい場所から外す`} className="w-11 h-11 grid place-items-center rounded-full border border-ink/15 hover:border-ink"><IconX className="w-4 h-4" /></button>
      </div>
    </li>
  );
}

// ================= はがき（ここが発表で見せる場面）=================
// ---- スタンプの列：17 か所ぶんの小さな丸。「行きたい」を押した場所に青い道ができる ----
// 名前はここには書かない（場所へ移るのは、下の名前つきの切手から）。
// 新しく押されたスタンプは、このあと開いたときに「ポン」と押される（同じページを見ているあいだ覚えておく）
const seenStamps = new Set();
function StampRow({ walk, reduce }) {
  const row = useRef(null);
  useLayoutEffect(() => {
    [...seenStamps].forEach(id => { if (!walk.includes(id)) seenStamps.delete(id); });
    const fresh = walk.filter(id => !seenStamps.has(id));
    fresh.forEach(id => seenStamps.add(id));
    if (reduce || !fresh.length || !row.current) return;
    const els = fresh.map(id => row.current.querySelector(`[data-stamp="${id}"]`)).filter(Boolean);
    const tl = gsap.timeline({ delay: 0.45 });
    els.forEach((el, i) => tl.fromTo(el, { scale: 2.6, opacity: 0, rotate: -40 }, { scale: 1, opacity: 1, rotate: -12, duration: 0.3, ease: 'power4.in' }, i * 0.18));
    return () => tl.progress(1).kill();
  }, [walk]);
  return (
    <ol ref={row} aria-hidden className="grid grid-cols-9 md:flex gap-1.5 md:gap-1 w-max">
      {ALL.map(p => {
        const on = walk.includes(p.id);
        return (
          <li key={p.id} className="relative w-[24px] h-[24px] grid place-items-center">
            <span className="absolute inset-0 rounded-full border-[1.5px] border-dashed" style={{ borderColor: KIND[p.type].color + '99' }} />
            {on && <span data-stamp={p.id} className="absolute -inset-0.5 rounded-full border-2 border-blue bg-[#fbf8f1] grid place-items-center text-blue font-mincho font-extrabold text-[10px] leading-none" style={{ transform: 'rotate(-12deg)' }}>寄</span>}
          </li>
        );
      })}
    </ol>
  );
}

export function Postcard({ onClose, onMapWalk, onGoto, reduce }) {
  const { walk, move, remove } = useWalk();
  const list = walk.map(byId).filter(Boolean);
  const root = useRef(null), card = useRef(null), grid = useRef(null), mark = useRef(null);
  const flip = useRef(null);
  const today = new Date();
  const date = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

  // 開いた瞬間：はがきが出て → 選んだ場所が下から 1 枚ずつ切手として貼られ → 消印が押される
  useLayoutEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    card.current?.focus();
    if (!reduce) {
      const stamps = grid.current ? grid.current.querySelectorAll('.yd-stamp') : [];
      const arrows = grid.current ? grid.current.querySelectorAll('.yd-arrow') : [];
      const tl = gsap.timeline();
      tl.from(root.current, { opacity: 0, duration: 0.25 })
        .from(card.current, { y: 80, rotate: -4, opacity: 0, duration: 0.55, ease: 'power3.out' }, 0)
        .from(stamps, { y: 320, scale: 0.35, rotate: i => (i % 2 ? 18 : -18), opacity: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.28 }, 0.35)
        .from(arrows, { scaleX: 0, transformOrigin: 'left center', duration: 0.3, stagger: 0.28 }, 0.75)
      if (mark.current) tl.fromTo(mark.current, { scale: 2.6, opacity: 0, rotate: -40 }, { scale: 1, opacity: 0.9, rotate: -14, duration: 0.35, ease: 'power4.in' }, '>-0.05')
        .to(card.current, { x: 3, duration: 0.05, yoyo: true, repeat: 3 }, '>');
    }
    return () => window.removeEventListener('keydown', k);
  }, []);

  // 並べ替え・削除はなめらかに
  const capture = () => { if (!reduce && grid.current) flip.current = Flip.getState(grid.current.querySelectorAll('.yd-stamp-wrap')); };
  useLayoutEffect(() => {
    if (flip.current) { Flip.from(flip.current, { duration: 0.45, ease: 'power2.inOut', absolute: true, onLeave: els => gsap.to(els, { opacity: 0, scale: 0.6, duration: 0.3 }) }); flip.current = null; }
  }, [walk]);

  return (
    <div ref={root} className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end md:items-center justify-center md:p-6" onClick={onClose}>
      <div ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-label="行きたい場所" onClick={e => e.stopPropagation()}
        className="yd-postcard relative w-full md:max-w-[1000px] max-h-[94vh] overflow-y-auto bg-[#fbf8f1] outline-none rounded-t-2xl md:rounded-none">
        {/* 消印：スマホでも見えるよう、切手の右上にかかる位置に押す */}
        {list.length > 0 && (
          <div ref={mark} className="yd-postmark absolute z-10 right-[64px] top-0 md:right-[96px] md:top-8 pointer-events-none" aria-hidden>
            <span>寄り道</span><b>{date}</b><span>BUFS · 南山洞</span>
          </div>
        )}
        <button type="button" onClick={onClose} aria-label="閉じる" className="absolute right-3 top-3 z-20 w-12 h-12 grid place-items-center rounded-full bg-paper hover:bg-paper2"><IconX className="w-5 h-5" /></button>
        <div className="grid md:grid-cols-[1fr_1px_300px]">
          {/* 写真の面 */}
          <div className="p-5 md:p-8">
            {/* 見出し：いま何か所選んでいるか ＋ 17 か所ぶんのスタンプ */}
            <h2 className="m-0 font-mincho font-extrabold text-[clamp(22px,2.4vw,30px)] leading-tight pr-12">行きたい場所 <span className="text-blue">{list.length}</span>件
              <span lang="ko" className="ko block font-sans font-bold text-muted text-[13px] mt-0.5">가고 싶은 곳 {list.length}곳</span></h2>
            <div className="mt-5 md:mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <StampRow walk={walk} reduce={reduce} />
              <span className="text-[11px] font-bold text-muted">スタンプ {list.length} / {ALL.length}<span lang="ko" className="ko font-normal"> · 도장</span></span>
            </div>
            {list.length ? <>
              <p className="font-mincho font-extrabold text-[clamp(17px,2vw,24px)] leading-snug mt-6">
                {list.map((p, i) => <span key={p.id} className="inline-block">{p.postcard.ja}{i < list.length - 1 && <span className="mx-2 text-blue">→</span>}</span>)}
              </p>
              <p lang="ko" className="ko text-muted text-[13px] mt-1">{chain(list, 'ko')}</p>
            </> : (
              <p className="mt-6 text-[15px] leading-relaxed">気になる場所で「行きたい」を押すと、ここに集まります。
                <span lang="ko" className="ko block text-muted text-[12.5px] mt-0.5">마음에 드는 곳에서 ‘가고 싶어요’를 누르면 여기에 모여요.</span></p>
            )}
            <ol ref={grid} className={`mt-6 grid gap-x-4 gap-y-4 ${list.length === 1 ? 'grid-cols-1 w-[66%] max-w-[270px] md:w-[340px] md:max-w-none md:mx-auto' : `grid-cols-2 ${list.length > 2 ? 'sm:grid-cols-3' : 'sm:max-w-[520px]'}`}`}>
              {list.map((p, i) => (
                <Stamp key={p.id} p={p} i={i} n={list.length} onGoto={onGoto} onMove={(id, d) => { capture(); move(id, d); }} onRemove={id => { capture(); remove(id); }} />
              ))}
            </ol>
          </div>
          <div className="hidden md:block bg-rule" />
          {/* 宛名の面 */}
          <div className="relative p-5 md:p-8 md:pt-44 border-t md:border-t-0 border-rule flex flex-col gap-4">
            {list.length > 1 && (
              <p className="text-[13px] leading-relaxed">番号は選んだ順で、歩く道順ではありません。<span lang="ko" className="ko block text-muted text-[12px] mt-0.5">번호는 고른 순서이고, 걷는 길 순서는 아니에요.</span></p>
            )}
            <div className="mt-auto flex flex-col gap-2">
              <button type="button" onClick={onMapWalk} disabled={!list.length} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper min-h-[52px] px-5 hover:bg-blue disabled:opacity-40">
                <IconMap className="w-5 h-5" /><Bi ja="選んだ場所を地図で見る" ko="고른 곳 지도에서 보기" className="text-[14px] font-bold leading-tight text-left" subClass="text-[10px] text-paper/70" />
              </button>
              {list.length > 0 && (
                <a href={routeUrl(list)} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 min-h-[52px] px-5 hover:border-ink">
                  {/* 1 か所だけ：Google マップでその場所を開く ／ 2 か所以上：選んだ順の道案内を開く */}
                  {list.length === 1
                    ? <Bi ja="Google マップで場所を見る" ko="구글 지도에서 위치 보기" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px]" />
                    : <Bi ja="実際の道順は Google マップで" ko="실제 길 안내는 구글 지도에서" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px]" />}
                  <IconExt className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
