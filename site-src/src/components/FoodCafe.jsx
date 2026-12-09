import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { InfoCard, Distances } from './Spread.jsx';
import NoPhoto from './NoPhoto.jsx';
import { IconRight, IconMap, IconHeartPlus, IconCheck, IconSign, IconX } from './Icons.jsx';
import { ALL, KIND, kindIcon, noOf, straight, fmt } from '../data.js';
import { loadPhotoList, photoSrc, pickBy } from '../google.js';
import { useWalk } from '../walk.jsx';
import { flyToTray } from '../fly.js';
import { useNav } from '../nav.jsx';
import { useTrack, useArrowKeys, SlideControls, EASE, flash } from '../carousel.jsx';
import { scrollToEl } from '../scroll.js';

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
      if (!main) { setErr(true); return; }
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

  // 写真がない・読み込めないときは、その場所の地図で
  if (!p.gpid || err) return <div className="relative w-full h-full"><NoPhoto p={p} failed={!!p.gpid} /></div>;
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

// ---------- カード 1 枚（全部の店で同じ形）----------
//  - 日本語の店名を大きな見出しに、そのすぐ下に韓国語の看板名
//  - 留学生の声がある店は、その声をカードの中心に
//  - 色は「行きたい」だけ。地図・くわしくは軽く（押せる広さはそのまま）

// 留学生の声（写真がまだない店は、写真の場所を声に使う）
function Voice({ p, big, short = false }) {
  return (
    <figure className={`relative m-0 ${big ? 'h-full flex flex-col justify-center px-4 md:px-10 pt-12 pb-5 md:py-12' : 'pt-4'}`}>
      <span aria-hidden className={`block font-mincho font-extrabold text-blue leading-none ${big ? 'text-[44px] md:text-[64px] -mb-2' : 'text-[32px] -mb-1'}`}>“</span>
      <blockquote className="m-0">
        {/* 「、」で区切ったまとまりごとに改行する（「おいしく／て」のような切れ方をしない） */}
        <p className={`font-mincho font-extrabold leading-[1.5] ${big ? 'text-[clamp(19px,5.4vw,24px)] md:text-[clamp(26px,2.6vw,38px)]' : 'text-[19px]'}`}>
          {p.quote.ja.split(/(?<=、)/).map((t, k) => <span key={k} className="inline-block">{t}</span>)}</p>
        <p lang="ko" className="ko text-[14px] md:text-[15px] text-ink/75 mt-2 leading-snug">“{p.quote.ko}”</p>
      </blockquote>
      <figcaption className="mt-3 text-[11px] md:text-[12px] text-muted leading-snug">{short ? <>— インタビューより<span lang="ko" className="ko"> · 인터뷰</span></> : <>— {p.who.ja}<span lang="ko" className="ko block">{p.who.ko}</span></>}</figcaption>
    </figure>
  );
}

// 写真の上に貼る「留学生の声」のメモ（雑誌の切り抜き風）
function VoiceNote({ p }) {
  return (
    <figure className="absolute z-[6] left-4 bottom-4 m-0 w-max max-w-[38%] pointer-events-none" style={{ transform: 'rotate(-1.2deg)' }}>
      {/* マスキングテープ */}
      <span aria-hidden className="absolute -top-2.5 left-6 w-16 h-5 bg-[#e9dcc0]/85 shadow-sm" style={{ transform: 'rotate(-4deg)' }} />
      <div className="bg-paper shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] px-4 pt-4 pb-3.5">
        <span aria-hidden className="block font-mincho font-extrabold text-blue text-[32px] leading-none -mb-2">“</span>
        <blockquote className="m-0">
          <p className="font-mincho font-extrabold leading-[1.5] text-[clamp(14px,1.2vw,18px)]">
            {p.quote.ja.split(/(?<=、)/).map((t, k) => <span key={k} className="inline-block">{t}</span>)}</p>
          <p lang="ko" className="ko text-[12px] text-ink/75 mt-1 leading-snug">“{p.quote.ko}”</p>
        </blockquote>
        <figcaption className="mt-2 text-[10px] text-muted leading-snug">— {p.who.ja}<span lang="ko" className="ko block">{p.who.ko}</span></figcaption>
      </div>
    </figure>
  );
}

// 表紙の「めくる」と同じ青い丸シール
function StudentSticker() {
  return (
    <span className="absolute z-[6] left-5 top-5 w-[92px] h-[92px] rounded-full bg-blue text-white grid place-items-center text-center shadow-[0_6px_16px_-6px_rgba(0,0,0,.5)] pointer-events-none" style={{ transform: 'rotate(-8deg)' }}>
      <span className="text-[13px] font-bold leading-tight">留学生の<br />行きつけ<span lang="ko" className="ko block font-normal text-[10px] mt-0.5 opacity-90">유학생 단골</span></span>
    </span>
  );
}

// 小さな位置の案内（写真がない店）：小さな地図 ＋ 南山駅からの直線距離
function MiniPlace({ p }) {
  return (
    <div className="flex flex-col gap-2">
      {/* 地図の下の Google 表記がつぶれない大きさに（スマホも PC も、横いっぱい） */}
      <div className="relative w-full h-[112px] md:h-[108px] shrink-0 overflow-hidden rounded-md border border-ink/10"><NoPhoto p={p} bare mapOnly /></div>
      <p className="text-[12px] leading-snug text-ink/80">
        <b className="font-bold">南山駅から約{fmt(straight(p))}</b><span className="text-muted">（直線）</span>
        <span lang="ko" className="ko block text-muted text-[11px] mt-0.5">남산역에서 약 {fmt(straight(p))} (직선거리)</span>
      </p>
    </div>
  );
}

function Card(props) {
  const { p, i, n, load, reduce, onMap, onMore } = props;
  const { has, add, remove, trayTarget, setPulse } = useWalk();
  const [src, setSrc] = useState(null);
  const inWalk = has(p.id);
  const btn = useRef(null);
  const toggle = () => {
    if (inWalk) return remove(p.id);
    add(p.id);
    requestAnimationFrame(() => flyToTray({ from: btn.current, img: src, target: trayTarget.current, reduce, onDone: () => setPulse(x => x + 1) }));
  };
  const view = !p.gpid && p.kv;               // 写真の代わりにロードビュー（店の外観）がある
  const voiceInPhoto = p.quote && !p.gpid && !view;   // 写真もロードビューもない → 写真の場所いっぱいに声を
  const light = 'flex-1 min-w-0 min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-full px-2 whitespace-nowrap text-ink/80 hover:bg-paper2 hover:text-ink';
  return (
    <article id={`place-${p.id}`} tabIndex={-1} data-card={i} aria-roledescription="スライド" aria-label={`${i + 1} / ${n} ${p.reading}`}
      className="yd-card snap-start shrink-0 w-[calc(100%-18px)] md:w-full outline-none">
      <div className="md:grid md:grid-cols-12 md:gap-10 md:items-stretch md:bg-paper">
        {/* 写真（または留学生の声） */}
        <div className={`relative md:col-span-7 md:h-[min(460px,52vh)] ${voiceInPhoto ? 'bg-paper2 min-h-[200px]' : 'aspect-[16/10] md:aspect-auto overflow-hidden'}`}>
          {voiceInPhoto ? <Voice p={p} big /> : view ? <NoPhoto p={p} chipTop={!!p.quote} kvView={typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? p.kv?.cardNarrow : null} /> : <CardPhoto p={p} load={load} reduce={reduce} onSrc={setSrc} />}
          {/* ロードビューの上に、留学生の声のメモと青いシール（PC） */}
          {view && p.quote && <div className="hidden md:block"><VoiceNote p={p} /></div>}
          {view && p.pick === 'student' && <div className="hidden md:block"><StudentSticker /></div>}
          {p.pick === 'student' && <span className={`absolute z-10 left-3 top-3 border-2 border-blue bg-paper text-blue text-[11px] font-bold px-2 py-0.5 ${view ? 'md:hidden' : ''}`}>留学生のおすすめ <span lang="ko" className="ko font-normal">유학생 추천</span></span>}
        </div>
        {/* 文（スマホでは、いま見ているカードの文だけを見せる） */}
        <div className={`md:col-span-5 flex flex-col pt-4 md:pt-2 md:pb-2 transition-opacity duration-200 ${props.active ? '' : 'max-md:opacity-0'}`}>
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
            <span className="w-4 h-4 rounded-full grid place-items-center" style={{ background: KIND[p.type].color }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 10) }} />
            No.{noOf(p)} · {KIND[p.type].ja}<span lang="ko" className="ko font-normal">{KIND[p.type].ko}</span>
            {p.pick !== 'student' && <span className="ml-auto border border-ink/30 px-1.5 py-px text-[10px]">制作者のおすすめ <span lang="ko" className="ko font-normal">제작자 추천</span></span>}
          </p>
          {/* 日本語の店名を大きく、その下に韓国語の看板名 */}
          <h4 className="font-mincho font-extrabold text-[28px] md:text-[clamp(30px,2.8vw,42px)] leading-[1.25] mt-2 md:mt-4 [text-wrap:balance]">{p.reading}</h4>
          <p lang="ko" className="ko text-[15px] md:text-[17px] font-bold mt-1 tracking-wide">{p.sign}</p>
          {/* 順番はどの店も同じ：大きな日本語の店名 → 韓国語の看板名 → 一言 */}
          <p className="font-mincho font-bold text-[17px] md:text-[clamp(18px,1.8vw,24px)] leading-snug mt-3 md:mt-5">{p.reason.ja}
            <span lang="ko" className="ko block font-sans font-medium text-muted text-[13px] md:text-[14px] mt-1">{p.reason.ko}</span></p>
          {/* 留学生の声は、インタビューした店だけ（スマホは文の中、PC は写真の上のメモ） */}
          {p.quote && (view ? <div className="md:hidden"><Voice p={p} /></div> : !voiceInPhoto && <Voice p={p} />)}
          {/* インタビューの要約（ハロー・サムギョプサル） */}
          {p.visit && <p className="text-[14px] md:text-[15px] leading-[1.75] mt-3 md:mt-4">{p.visit.ja}<span lang="ko" className="ko block text-[12px] md:text-[12.5px] text-muted mt-0.5 leading-snug">{p.visit.ko}</span></p>}
          {(voiceInPhoto || view) && <div className="mt-3 md:mt-4"><MiniPlace p={p} /></div>}
          {/* PC は場所が広いので、店の説明（出典のある文）を 3 行まで */}
          {!voiceInPhoto && !view && p.lead && (
            <p className="hidden md:block text-[13.5px] leading-[1.7] text-ink/80 mt-3">
              <span className="line-clamp-3">{p.lead.ja}</span>
              <span lang="ko" className="ko block text-[12px] text-muted mt-1 line-clamp-2">{p.lead.ko}</span></p>
          )}
          <div className="md:mt-auto md:pt-5">
            {/* PC：南山駅・釜山外大からの直線距離 */}
            {!voiceInPhoto && !view && <div className="hidden md:block mb-3 pt-3 border-t border-ink/10"><Distances p={p} compact /></div>}
          <div className="mt-4 md:mt-0 flex gap-1.5">
            <button ref={btn} type="button" onClick={toggle} aria-pressed={inWalk}
              className={`flex-[1.4] min-w-0 min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 whitespace-nowrap ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
              {inWalk ? <IconCheck className="w-5 h-5" /> : <IconHeartPlus className="w-5 h-5" />}
              <span className="flex flex-col text-left leading-tight"><span className="text-[14px] font-bold">{inWalk ? '入れました' : '行きたい'}</span><span lang="ko" className="ko text-[10px] opacity-80">{inWalk ? '담았어요' : '가고 싶어요'}</span></span>
            </button>
            <button type="button" onClick={() => onMap(p.id, `place-${p.id}`)} className={light}>
              <IconMap className="w-[18px] h-[18px]" /><Bi ja="地図" ko="지도" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px]" />
            </button>
            <button type="button" onClick={() => onMore(p)} className={light}>
              <Bi ja="くわしく" ko="자세히" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /><IconRight className="w-4 h-4 hidden sm:block" />
            </button>
          </div>
          </div>
        </div>
      </div>
    </article>
  );
}

// ---------- カード 1 枚 ----------
// ---------- 「くわしく」：住所・距離・出典など（下から出るシート）----------
export function DetailSheet({ p, onClose, onMap, reduce, back = { ja: 'カードに戻る', ko: '카드로 돌아가기' } }) {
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
          <Bi ja={back.ja} ko={back.ko} className="text-[14px] font-bold leading-tight" subClass="text-[10px] text-paper/70" />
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
  const section = useRef(null);
  const list = listOf(tab);
  const cur = idx[tab];
  const setCur = useCallback(j => setIdx(o => (o[tab] === j ? o : { ...o, [tab]: j })), [tab]);

  // お店を 1 軒めくる：写真と文が 1 枚のカードとして横へ。ボタン・キーは約 0.6 秒、ゆっくり動き出してゆっくり止まる
  const { track, goTo, step, onScroll, leftOf } = useTrack({ n: list.length, cur, setCur, reduce, ms: 600, ease: EASE.inOutCubic });

  // タブ（ごはん ↔ カフェ）を切り替える：同じ場所で、約 150ms の軽いフェード（めくる動きとは別もの）
  const firstTab = useRef(true);
  useLayoutEffect(() => {
    const t = track.current; if (!t) return;
    t.scrollLeft = leftOf(idx[tab]);
    if (firstTab.current) { firstTab.current = false; return; }
    if (reduce) return;
    gsap.fromTo(t, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none', clearProps: 'opacity' });
  }, [tab]);

  // 地図・目次・はがきから「この場所」を開く（最初のカードを通らず、そのカードを直接）
  useEffect(() => {
    if (!focus) return;
    const p = ALL.find(x => x.id === focus.id);
    if (!p || (p.type !== 'food' && p.type !== 'cafe')) return;
    const j = listOf(p.type).findIndex(x => x.id === p.id);
    setIdx(o => ({ ...o, [p.type]: j }));
    setTab(p.type);
    // カードを先に合わせてから、ページをなめらかにそこまで運び、着いたらカードを光らせる
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const t = track.current; const c = t?.querySelectorAll(':scope > [data-card]')[j];
      if (!c) return;
      t.scrollLeft = leftOf(j);
      scrollToEl(section.current, { onDone: () => { c.focus({ preventScroll: true }); flash(c); } });
    }));
  }, [focus]);

  // キーボード（← →）：このセクションを操作しているときだけ
  useArrowKeys(section, () => step(-1), () => step(1));

  // 並びの高さは「いま選んでいるカード」に合わせる（短いカードの下に大きな空きを作らない）
  //  → 前・次の矢印は、いつもボタンのすぐ下（約 20px）に来る
  const [trackH, setTrackH] = useState(null);
  useLayoutEffect(() => {
    const t = track.current; const c = t?.querySelectorAll(':scope > [data-card]')[cur];
    if (!c) return;
    const set = () => setTrackH(c.offsetHeight + 4);
    set();
    const ro = new ResizeObserver(set); ro.observe(c);
    return () => ro.disconnect();
  }, [cur, tab]);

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
            className={`inline-flex items-center gap-2 rounded-full pl-2 pr-4 min-h-[48px] border transition-colors duration-150 ${tab === t.k ? 'bg-ink text-paper border-ink' : 'bg-paper border-ink/20 hover:border-ink'}`}>
            <span className="w-7 h-7 rounded-full grid place-items-center" style={{ background: KIND[t.k].color }} dangerouslySetInnerHTML={{ __html: kindIcon(t.k, 15) }} />
            <span className="text-[15px] font-bold leading-tight text-left">{t.ja} <span className="tabular-nums">{listOf(t.k).length}</span>
              <span lang="ko" className={`ko block font-normal text-[10px] ${tab === t.k ? 'text-paper/70' : 'text-muted'}`}>{t.ko} {listOf(t.k).length}</span></span>
          </button>
        ))}
      </div>
      {/* 横に並ぶカード（スマホは次のカードの端が少し見える） */}
      <div ref={track} onScroll={onScroll} role="tabpanel" tabIndex={0} aria-label={`${tab === 'food' ? 'ごはん' : 'カフェ'} ${cur + 1} / ${list.length}`}
        style={{ height: trackH ?? undefined, transition: reduce ? 'none' : 'height .25s ease' }}
        className="yd-track relative flex items-start gap-3 md:gap-8 overflow-x-auto overflow-y-hidden snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 scroll-px-4 md:scroll-px-0 pb-1 outline-none">
        {list.map((p, i) => (
          <Card key={`${tab}-${p.id}`} p={p} i={i} n={list.length} active={i === cur} load={Math.abs(i - cur) <= 1} reduce={reduce} onMap={onMap} onMore={setMore} />
        ))}
        <span aria-hidden className="shrink-0 w-[18px] md:hidden" />
      </div>
      {/* いまの位置と、前・次（名所と共通） */}
      <SlideControls cur={cur} n={list.length} onPrev={() => step(-1)} onNext={() => step(1)} onDot={i => goTo(i)} prevLabel="前の店" nextLabel="次の店" />
      {more && <DetailSheet p={more} onClose={() => setMore(null)} onMap={onMap} reduce={reduce} />}
    </section>
  );
}
