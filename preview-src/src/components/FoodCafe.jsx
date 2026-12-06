import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { InfoCard } from './Spread.jsx';
import { IconLeft, IconRight, IconMap, IconHeartPlus, IconCheck, IconSign, IconX } from './Icons.jsx';
import { ALL, KIND, kindIcon, noOf } from '../data.js';
import { loadPhotoList, photoSrc, pickBy } from '../google.js';
import { useWalk } from '../walk.jsx';
import { flyToTray } from '../fly.js';
import { useNav } from '../nav.jsx';

// ごはん（식당）とカフェ（카페）を、ひとつのセクションで横にめくって見る
const TABS = [
  { k: 'food', ja: 'ごはん', ko: '식당' },
  { k: 'cafe', ja: 'カフェ', ko: '카페' }
];
const listOf = k => ALL.filter(p => p.type === k);

// ---------- 写真（いま見ているカードと、となりのカードだけ読み込む）----------
function CardPhoto({ p, load, reduce, onSrc }) {
  const [set, setSet] = useState(null);
  const [err, setErr] = useState(false);
  const [sign, setSign] = useState(false);
  const signRef = useRef(null);
  useEffect(() => {
    if (!load || !p.gpid || set) return;
    let alive = true;
    loadPhotoList(p.gpid).then(list => {
      if (!alive) return;
      const used = new Set();
      const main = pickBy(list, p.photoPick?.main, used);
      const s = p.photoPick?.sign ? pickBy(list, p.photoPick.sign, used) : null;
      setSet({ main, sign: s });
      if (main) onSrc?.(photoSrc(main, 1100));
    }).catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [load, p.gpid]);
  useLayoutEffect(() => {
    const el = signRef.current; if (!el) return;
    const to = sign ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)';
    if (reduce) gsap.set(el, { clipPath: to }); else gsap.to(el, { clipPath: to, duration: 0.6, ease: 'power3.inOut' });
  }, [sign]);
  const cur = sign && set?.sign ? set.sign : set?.main;

  if (!p.gpid) {
    return (
      <div className="relative w-full h-full grid place-items-center text-center px-6 bg-[repeating-linear-gradient(135deg,#ebe4d6_0_12px,#e5ddcd_12px_24px)]">
        <span className="text-[13px] font-bold text-muted leading-snug">写真は撮影予定<span lang="ko" className="ko block font-normal text-[12px]">사진 촬영 예정</span></span>
      </div>
    );
  }
  return (
    <div className="relative w-full h-full bg-paper2 overflow-hidden">
      {!set && <span className="absolute inset-0 grid place-items-center text-[12px] text-muted">{err ? '写真を読み込めませんでした' : load ? '写真を読み込み中…' : ''}</span>}
      {set?.main && <img src={photoSrc(set.main, 1100)} alt="" draggable="false" className="absolute inset-0 w-full h-full object-cover" />}
      {set?.sign && <div ref={signRef} className="absolute inset-0" style={{ clipPath: 'inset(0% 0% 0% 100%)' }}><img src={photoSrc(set.sign, 1100)} alt="" draggable="false" className="w-full h-full object-cover" /></div>}
      {cur && <span aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/50 to-transparent" />}
      {cur && <div className="absolute inset-x-0 bottom-0 px-3 py-2"><Credit authors={cur.authors} dark /></div>}
      {set?.sign && (
        <button type="button" onClick={() => setSign(!sign)} aria-pressed={sign}
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-paper/95 pl-2.5 pr-3.5 min-h-[44px] shadow-paper hover:bg-white">
          <IconSign className="w-4 h-4" />
          <Bi ja={sign ? '料理を見る' : '看板を見る'} ko={sign ? '음식 보기' : '간판 보기'} className="text-[12px] font-bold leading-tight text-left" subClass="text-[9.5px]" />
        </button>
      )}
    </div>
  );
}

// ---------- カード 1 枚 ----------
function Card({ p, i, n, load, reduce, onMap, onMore }) {
  const { has, add, remove, trayTarget, setPulse } = useWalk();
  const [src, setSrc] = useState(null);
  const inWalk = has(p.id);
  const btn = useRef(null);
  const toggle = () => {
    if (inWalk) return remove(p.id);
    add(p.id);
    requestAnimationFrame(() => flyToTray({ from: btn.current, img: src, target: trayTarget.current, reduce, onDone: () => setPulse(x => x + 1) }));
  };
  return (
    <article id={`place-${p.id}`} tabIndex={-1} data-card={i} aria-roledescription="スライド" aria-label={`${i + 1} / ${n} ${p.sign}`}
      className="yd-card snap-start shrink-0 w-[84%] md:w-full outline-none">
      <div className="md:grid md:grid-cols-12 md:gap-10 md:items-stretch bg-paper">
        {/* 写真 */}
        <div className="relative aspect-[16/10] md:aspect-auto md:col-span-7 md:h-[min(460px,52vh)] overflow-hidden">
          <CardPhoto p={p} load={load} reduce={reduce} onSrc={setSrc} />
          {p.pick === 'student' && <span className="absolute left-3 top-3 border-2 border-blue bg-paper text-blue text-[11px] font-bold px-2 py-0.5">留学生のおすすめ <span lang="ko" className="ko font-normal">유학생 추천</span></span>}
        </div>
        {/* 文：상호・한 줄 추천・버튼 */}
        <div className="md:col-span-5 flex flex-col pt-4 md:pt-2 md:pb-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
            <span className="w-4 h-4 rounded-full grid place-items-center" style={{ background: KIND[p.type].color }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 10) }} />
            No.{noOf(p)} · {KIND[p.type].ja}<span lang="ko" className="ko font-normal">{KIND[p.type].ko}</span>
            {p.pick !== 'student' && <span className="ml-auto border border-ink/30 px-1.5 py-px text-[10px]">制作者のおすすめ <span lang="ko" className="ko font-normal">제작자 추천</span></span>}
          </p>
          <p lang="ko" className={`ko font-extrabold leading-none mt-2 md:mt-4 ${p.sign.length > 6 ? 'text-[clamp(26px,3.2vw,44px)]' : 'text-[clamp(32px,4vw,56px)]'}`}>{p.sign}</p>
          <p className="text-[12px] md:text-[13px] font-bold text-muted mt-1.5">{p.reading}</p>
          <p className="font-mincho font-extrabold text-[18px] md:text-[clamp(20px,2vw,28px)] leading-snug mt-3 md:mt-5">{p.reason.ja}
            <span lang="ko" className="ko block font-sans font-medium text-muted text-[13px] md:text-[14px] mt-1">{p.reason.ko}</span></p>
          <div className="mt-4 md:mt-auto flex gap-2">
            <button ref={btn} type="button" onClick={toggle} aria-pressed={inWalk}
              className={`flex-[1.3] min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
              {inWalk ? <IconCheck className="w-5 h-5" /> : <IconHeartPlus className="w-5 h-5" />}
              <span className="flex flex-col text-left leading-tight"><span className="text-[14px] font-bold">{inWalk ? '入れました' : '行きたい'}</span><span lang="ko" className="ko text-[10px] opacity-80">{inWalk ? '담았어요' : '가고 싶어요'}</span></span>
            </button>
            <button type="button" onClick={() => onMap(p.id, `place-${p.id}`)} className="flex-1 min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/25 px-3 hover:border-ink">
              <IconMap className="w-5 h-5" /><Bi ja="地図" ko="지도" className="text-[14px] font-bold leading-tight text-left" subClass="text-[10px]" />
            </button>
            <button type="button" onClick={() => onMore(p)} className="flex-1 min-h-[52px] inline-flex items-center justify-center rounded-full border border-ink/25 px-3 hover:border-ink">
              <Bi ja="くわしく" ko="자세히" className="text-[14px] font-bold leading-tight" subClass="text-[10px]" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ---------- 「くわしく」：住所・距離・出典など（下から出るシート）----------
function DetailSheet({ p, onClose, onMap, reduce }) {
  const box = useRef(null);
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    box.current?.focus();
    if (!reduce) gsap.from(box.current, { y: 60, opacity: 0, duration: 0.35, ease: 'power2.out' });
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="fixed inset-0 z-50 bg-ink/50 flex items-end md:items-center justify-center md:p-6" onClick={onClose}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${p.sign} くわしく`} onClick={e => e.stopPropagation()}
        className="relative w-full md:max-w-[560px] max-h-[88vh] overflow-y-auto bg-paper rounded-t-2xl md:rounded-xl p-5 md:p-7 outline-none shadow-paper">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p lang="ko" className="ko font-extrabold text-[28px] leading-none">{p.sign}</p>
            <p className="text-[12px] font-bold text-muted mt-1">{p.reading}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="閉じる" className="w-12 h-12 shrink-0 grid place-items-center rounded-full bg-paper2 hover:bg-rule"><IconX className="w-5 h-5" /></button>
        </div>
        <InfoCard p={p} onMap={(id, r) => { onClose(); onMap(id, r); }} reduce={reduce} mainSrc={null} />
        <button type="button" onClick={onClose} className="mt-5 w-full min-h-[52px] rounded-full bg-ink text-paper">
          <Bi ja="カードに戻る" ko="카드로 돌아가기" className="text-[14px] font-bold leading-tight" subClass="text-[10px] text-paper/70" />
        </button>
      </div>
    </div>
  );
}

// ---------- セクション ----------
export default function FoodCafe({ onMap, reduce }) {
  const { focus } = useNav();
  const [tab, setTab] = useState('food');
  const [idx, setIdx] = useState({ food: 0, cafe: 0 });   // タブごとに、見ていたカードを覚えておく
  const [more, setMore] = useState(null);
  const track = useRef(null), section = useRef(null);
  const list = listOf(tab);
  const cur = idx[tab];

  // スクロール（スワイプ）した位置から、いまのカードを決める
  const onScroll = () => {
    const t = track.current; if (!t) return;
    const cards = t.querySelectorAll('[data-card]');
    let best = 0, bd = Infinity;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - t.scrollLeft - (t.firstElementChild ? parseFloat(getComputedStyle(t).paddingLeft) : 0)); if (d < bd) { bd = d; best = i; } });
    setIdx(o => (o[tab] === best ? o : { ...o, [tab]: best }));
  };
  const goTo = useCallback((i, smooth = true) => {
    const t = track.current; if (!t) return;
    const n = listOf(tab).length;
    const j = Math.max(0, Math.min(n - 1, i));
    const c = t.querySelectorAll('[data-card]')[j]; if (!c) return;
    t.scrollTo({ left: c.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    setIdx(o => ({ ...o, [tab]: j }));
  }, [tab, reduce]);

  // タブを切り替えたら、そのタブで見ていたカードの位置へ（ページはスクロールしない）
  useLayoutEffect(() => { goTo(idx[tab], false); }, [tab]);

  // 地図・目次から「この場所」を開く
  useEffect(() => {
    if (!focus) return;
    const p = ALL.find(x => x.id === focus.id);
    if (!p || (p.type !== 'food' && p.type !== 'cafe')) return;
    const j = listOf(p.type).findIndex(x => x.id === p.id);
    setIdx(o => ({ ...o, [p.type]: j }));
    setTab(p.type);
    section.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const t = track.current; const c = t?.querySelectorAll('[data-card]')[j];
      if (c) { t.scrollTo({ left: c.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft), behavior: 'auto' }); c.focus({ preventScroll: true }); c.classList.remove('yd-flash'); void c.offsetWidth; c.classList.add('yd-flash'); }
    }));
  }, [focus]);

  // キーボード（← →）：このセクションが画面に大きく見えているとき
  const inView = useRef(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { inView.current = e.intersectionRatio > 0.5; }, { threshold: [0, 0.5, 1] });
    io.observe(track.current);
    const k = e => {
      if (!inView.current || document.querySelector('[role=dialog]') || e.target.closest?.('input,textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(idx[tab] + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(idx[tab] - 1); }
    };
    window.addEventListener('keydown', k);
    return () => { io.disconnect(); window.removeEventListener('keydown', k); };
  }, [goTo, idx, tab]);

  return (
    <section ref={section} id="sec-foodcafe" className="scroll-mt-[72px] md:scroll-mt-24 mb-24 md:mb-32" aria-roledescription="カルーセル" aria-label="ごはんとカフェ">
      <div className="flex items-end justify-between gap-3 mb-5">
        <h3 className="font-mincho font-extrabold text-[clamp(24px,2.6vw,34px)] leading-none">ごはんとカフェ
          <span lang="ko" className="ko block font-sans font-bold text-muted text-[13px] mt-1.5">식당·카페</span></h3>
        <span className="text-[11px] font-bold tracking-[.25em] text-muted">EAT & CAFE</span>
      </div>
      {/* タブ */}
      <div role="tablist" aria-label="種類" className="flex gap-2 mb-5">
        {TABS.map(t => (
          <button key={t.k} role="tab" type="button" aria-selected={tab === t.k} onClick={() => setTab(t.k)}
            className={`inline-flex items-center gap-2 rounded-full pl-2 pr-4 min-h-[48px] border transition-colors ${tab === t.k ? 'bg-ink text-paper border-ink' : 'bg-paper border-ink/20 hover:border-ink'}`}>
            <span className="w-7 h-7 rounded-full grid place-items-center" style={{ background: KIND[t.k].color }} dangerouslySetInnerHTML={{ __html: kindIcon(t.k, 15) }} />
            <span className="text-[15px] font-bold leading-tight text-left">{t.ja} <span className="tabular-nums">{listOf(t.k).length}</span>
              <span lang="ko" className={`ko block font-normal text-[10px] ${tab === t.k ? 'text-paper/70' : 'text-muted'}`}>{t.ko} {listOf(t.k).length}</span></span>
          </button>
        ))}
      </div>
      {/* 横に並ぶカード（スマホは次のカードの端が少し見える） */}
      <div className="relative">
        <div ref={track} onScroll={onScroll} role="tabpanel" tabIndex={0} aria-label={`${tab === 'food' ? 'ごはん' : 'カフェ'} ${cur + 1} / ${list.length}`}
          className="yd-track relative flex gap-3 md:gap-8 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 scroll-px-4 md:scroll-px-0 pb-1 outline-none">
          {list.map((p, i) => (
            <Card key={`${tab}-${p.id}`} p={p} i={i} n={list.length} load={Math.abs(i - cur) <= 1} reduce={reduce} onMap={onMap} onMore={setMore} />
          ))}
          <span aria-hidden className="shrink-0 w-px md:hidden" />
        </div>
        {/* PC：左右の矢印（写真の上） */}
        <button type="button" onClick={() => goTo(cur - 1)} disabled={cur === 0} aria-label="前の店"
          className="hidden md:grid absolute left-3 top-[min(230px,26vh)] -translate-y-1/2 w-12 h-12 place-items-center rounded-full bg-paper/95 shadow-paper disabled:opacity-0 transition-opacity"><IconLeft className="w-5 h-5" /></button>
        <button type="button" onClick={() => goTo(cur + 1)} disabled={cur === list.length - 1} aria-label="次の店"
          className="hidden md:grid absolute left-[calc(58.33%-4.25rem)] top-[min(230px,26vh)] -translate-y-1/2 w-12 h-12 place-items-center rounded-full bg-paper/95 shadow-paper disabled:opacity-0 transition-opacity"><IconRight className="w-5 h-5" /></button>
      </div>
      {/* いまの位置 */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-[14px] font-bold tabular-nums" aria-live="polite">{cur + 1} / {list.length}</span>
        <span className="flex gap-1.5" aria-hidden>
          {list.map((p, i) => <button key={p.id} type="button" tabIndex={-1} onClick={() => goTo(i)} className={`h-1.5 rounded-full transition-all ${i === cur ? 'w-6 bg-ink' : 'w-1.5 bg-ink/25'}`} />)}
        </span>
        <span className="ml-auto text-[11px] text-muted text-right leading-tight">{'ontouchstart' in window ? '横にスワイプ' : '← → キーでも移動'}<span lang="ko" className="ko block">{'ontouchstart' in window ? '옆으로 밀어서 넘기기' : '← → 키로도 이동'}</span></span>
      </div>
      {more && <DetailSheet p={more} onClose={() => setMore(null)} onMap={onMap} reduce={reduce} />}
    </section>
  );
}
