import { useCallback, useEffect, useRef, useState } from 'react';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import NoPhoto from './NoPhoto.jsx';
import { DetailSheet } from './FoodCafe.jsx';
import { IconMap, IconHeartPlus, IconCheck } from './Icons.jsx';
import { ALL, KIND, kindIcon, noOf } from '../data.js';
import { loadPhotoList, photoSrc, pickBy, PHOTOS_ON } from '../google.js';
import PaperName from './PaperName.jsx';
import { Distances } from './Spread.jsx';
import { useWalk } from '../walk.jsx';
import { flyToTray } from '../fly.js';
import { useNav } from '../nav.jsx';
import { useTrack, useArrowKeys, SlideControls, EASE, flash } from '../carousel.jsx';
import { scrollToEl } from '../scroll.js';
import { useLang } from '../lang.jsx';
const useTT = () => { const { lang } = useLang(); return [lang, (ja, ko) => (lang === 'ko' ? ko : ja)]; };

// 名所 5 か所を「散歩の写真帖」として、1 か所ずつ横にめくる
//  部산외대 → 남산로 → 요산김정한문학관 → 범어사 → 금정산（No. の順）
const LIST = ALL.filter(p => p.type === 'spot').sort((a, b) => noOf(a) - noOf(b));

// ---------- 写真 1 枚（フレームの大きさはどの場所でも同じ）----------
function SpotPhoto({ p, load, onSrc }) {
  const [ph, setPh] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (!load || !p.gpid || ph) return;
    let alive = true;
    loadPhotoList(p.gpid).then(list => {
      if (!alive) return;
      const main = pickBy(list, p.photoPick?.main);
      if (!main) { setErr(true); return; }
      setPh(main);
      if (main) onSrc(p.id, photoSrc(main, 1100));
    }).catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [load, p.gpid]);

  // 写真がまだない場所は、これまでと同じ代わりの表示（ストリートビュー／地図）を同じ大きさで
  const [, t] = useTT();
  if (!p.gpid) return <NoPhoto p={p} />;
  if (err) return <NoPhoto p={p} failed />;
  if (!PHOTOS_ON) return <PaperName p={p} />;
  return (
    <>
      {!ph && <span className="absolute inset-0 grid place-items-center text-[12px] text-muted text-center">{err ? <span>{t('写真を読み込めませんでした', '사진을 불러오지 못했어요')}</span> : load ? <span className="animate-pulse">{t('写真を読み込み中…', '사진을 불러오는 중…')}</span> : ''}</span>}
      {/* 写真の層：めくるときに、枠より少しだけ遅れて動く（風景が流れ込む感じ） */}
      {ph && <div className="yd-par absolute inset-y-0 -left-[8%] -right-[8%] will-change-transform">
        <img src={photoSrc(ph, 1600)} alt="" draggable="false" className="w-full h-full object-cover" />
      </div>}
      {ph && <span aria-hidden className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />}
      {/* 撮影者名は写真にくっつけて */}
      {ph && <div className="absolute inset-x-0 bottom-0 px-3 py-2"><Credit authors={ph.authors} dark /></div>}
    </>
  );
}

// ---------- 写真の下：日本語の名前と一言を大きく、韓国語はその下に小さく ----------
function Caption({ p, on, reduce, onMap, onMore, src }) {
  const { has, add, remove, trayTarget, setPulse } = useWalk();
  const inWalk = has(p.id);
  const [lang, t] = useTT();
  const btn = useRef(null);
  const toggle = () => {
    if (inWalk) return remove(p.id);
    add(p.id);
    requestAnimationFrame(() => flyToTray({ from: btn.current, img: src, target: trayTarget.current, reduce, onDone: () => setPulse(x => x + 1) }));
  };
  return (
    // 5 か所ぶんを同じ場所に重ねておく → いちばん長い名前に高さがそろい、めくっても下が動かない
    <div {...(on ? {} : { inert: '' })} aria-hidden={!on}
      className={`[grid-area:1/1] md:grid md:grid-cols-12 md:gap-10 md:items-end ${reduce ? '' : 'transition-[opacity,visibility] duration-300 ease-out'} ${on ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
      <div className="md:col-span-8">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
          <span className="w-4 h-4 rounded-full grid place-items-center" style={{ background: KIND.spot.color }} dangerouslySetInnerHTML={{ __html: kindIcon('spot', 10) }} />
          No.{noOf(p)} · {t(KIND.spot.ja, KIND.spot.ko)}
          <span className="ml-2 border border-ink/30 px-1.5 py-px text-[10px]">{t('制作者のおすすめ', '제작자 추천')}</span>
        </p>
        <h4 className="font-mincho font-extrabold text-[clamp(22px,2.6vw,36px)] leading-[1.25] mt-2">{lang === 'ko' ? p.sign : p.reading}</h4>
        {lang === 'ja' && <p className="text-[13px] font-bold mt-1"><span className="text-muted font-normal text-[12px] mr-1">看板</span><span lang="ko" className="ko">{p.sign}</span></p>}
        <p className="font-mincho font-bold text-[17px] md:text-[clamp(18px,1.6vw,22px)] leading-snug mt-1.5">{t(p.reason.ja, p.reason.ko)}</p>
        <div className="mt-3 max-w-[420px]"><Distances p={p} compact short /></div>
      </div>
      <div className="md:col-span-4 mt-4 md:mt-0 flex gap-2">
        <button ref={btn} type="button" onClick={toggle} aria-pressed={inWalk}
          className={`flex-[1.2] min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
          {inWalk ? <IconCheck className="w-5 h-5" /> : <IconHeartPlus className="w-5 h-5" />}
          <span className="text-[14px] font-bold leading-tight">{inWalk ? t('保存済み', '담았어요') : t('行きたい', '가고 싶어요')}</span>
        </button>
        <button type="button" onClick={() => onMap(p.id, `place-${p.id}`)} className="flex-1 min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/25 px-3 hover:border-ink">
          <IconMap className="w-5 h-5" /><Bi ja="地図" ko="지도" className="text-[14px] font-bold leading-tight text-left" />
        </button>
        <button type="button" onClick={() => onMore(p)} className="flex-1 min-h-[52px] inline-flex items-center justify-center rounded-full border border-ink/25 px-3 hover:border-ink">
          <Bi ja="くわしく" ko="자세히" className="text-[14px] font-bold leading-tight" />
        </button>
      </div>
    </div>
  );
}

export default function Spots({ onMap, reduce }) {
  const { focus } = useNav();
  const [cur, setCur] = useState(0);
  const [more, setMore] = useState(null);
  const [srcs, setSrcs] = useState({});
  const onSrc = useCallback((id, s) => setSrcs(o => ({ ...o, [id]: s })), []);
  const section = useRef(null);

  // めくっている途中、写真の層を枠より少し遅らせて動かす（止まると枠にぴたりと合う）
  const onFrame = t => {
    if (reduce || !t) return;
    const pad = parseFloat(getComputedStyle(t).paddingLeft || 0);
    t.querySelectorAll(':scope > [data-card]').forEach(c => {
      const par = c.querySelector('.yd-par'); if (!par) return;
      const w = c.offsetWidth || 1;
      const off = Math.max(-1, Math.min(1, (c.offsetLeft - pad - t.scrollLeft) / w));
      par.style.transform = `translate3d(${(-off * w * 0.07).toFixed(1)}px,0,0)`;
    });
  };
  // 風景が横から入ってきて、枠にぴたりと止まる：ボタン・キーは約 0.8 秒、ゆっくり入ってきて静かに止まる
  const { track, goTo, step, onScroll, leftOf } = useTrack({ n: LIST.length, cur, setCur, reduce, ms: 780, ease: EASE.inOutQuart, onFrame });

  // 地図・はがき・目次から「この場所」を開く（1 枚目を通らず、その写真を直接）
  useEffect(() => {
    if (!focus) return;
    const j = LIST.findIndex(x => x.id === focus.id);
    if (j < 0) return;
    setCur(j);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const t = track.current; const c = t?.querySelectorAll(':scope > [data-card]')[j];
      if (!c) return;
      t.scrollLeft = leftOf(j); onFrame(t);
      scrollToEl(section.current, { onDone: () => { c.focus({ preventScroll: true }); flash(c); } });
    }));
  }, [focus]);

  // 写真が読み込まれたら、となりの写真の層も最初から正しい位置に
  useEffect(() => { const t = track.current; if (!t) return; if (reduce) t.querySelectorAll('.yd-par').forEach(x => { x.style.transform = ''; }); else onFrame(t); }, [srcs, reduce]);

  useArrowKeys(section, () => step(-1), () => step(1));

  const [, tt] = useTT();
  return (
    <section ref={section} id="sec-spot" className="scroll-mt-[72px] md:scroll-mt-24 mb-8 md:mb-10" aria-roledescription={tt('カルーセル', '캐러셀')} aria-label={tt('散歩の写真帖（名所）', '산책 사진첩 (명소)')}>
      <div className="flex items-end justify-between gap-3 mb-5">
        <h3 className="font-mincho font-extrabold text-[clamp(24px,2.6vw,34px)] leading-none">{tt('散歩の写真帖', '산책 사진첩')}</h3>
        <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[.25em] text-muted">
          <span className="w-6 h-6 rounded-full grid place-items-center" style={{ background: KIND.spot.color }} dangerouslySetInnerHTML={{ __html: kindIcon('spot', 13) }} /><span className="tracking-normal text-[13px] text-ink">{tt(KIND.spot.ja, KIND.spot.ko)} {LIST.length}</span></span>
      </div>
      {/* 写真（スマホは次の写真の端が少し見える） */}
      <div ref={track} onScroll={onScroll} tabIndex={0} aria-label={`${tt('名所', '명소')} ${cur + 1} / ${LIST.length}`}
        className="yd-track relative flex gap-3 md:gap-6 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 scroll-px-4 md:scroll-px-0 outline-none">
        {LIST.map((p, i) => (
          <figure key={p.id} id={`place-${p.id}`} data-card={i} tabIndex={-1} aria-roledescription={tt('スライド', '슬라이드')} aria-label={`${i + 1} / ${LIST.length} ${tt(p.reading, p.sign)}`}
            className={`yd-card relative snap-start shrink-0 w-[86%] md:w-full aspect-[4/3] md:aspect-auto ${PHOTOS_ON ? 'md:h-[min(500px,54vh)]' : 'md:h-[min(300px,34vh)]'} overflow-hidden bg-paper2 outline-none m-0`}>
            <SpotPhoto p={p} load={Math.abs(i - cur) <= 1} onSrc={onSrc} />
          </figure>
        ))}
        <span aria-hidden className="shrink-0 w-px md:hidden" />
      </div>
      {/* 名前と一言（写真と同じタイミングで切り替わる） */}
      <div className="grid mt-4 md:mt-6">
        {LIST.map((p, i) => <Caption key={p.id} p={p} on={i === cur} reduce={reduce} onMap={onMap} onMore={setMore} src={srcs[p.id]} />)}
      </div>
      <SlideControls cur={cur} n={LIST.length} onPrev={() => step(-1)} onNext={() => step(1)} onDot={i => goTo(i)} prevLabel={tt('前の名所', '이전 명소')} nextLabel={tt('次の名所', '다음 명소')}
        next={LIST[cur + 1] ? { ja: LIST[cur + 1].reading, ko: LIST[cur + 1].sign } : null} />
      {more && <DetailSheet p={more} onClose={() => setMore(null)} onMap={onMap} reduce={reduce} back={{ ja: '写真に戻る', ko: '사진으로 돌아가기' }} />}
    </section>
  );
}
