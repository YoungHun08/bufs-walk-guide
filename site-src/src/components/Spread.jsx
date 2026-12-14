import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import { IconSign, IconMap, IconHeartPlus, IconCheck, IconExt } from './Icons.jsx';
import { KIND, kindIcon, noOf, straight, fmt, BUFS_POINT, naverUrl } from '../data.js';
import { loadPhotoList, photoSrc, pickBy } from '../google.js';
import { useWalk } from '../walk.jsx';
import { flyToTray } from '../fly.js';
import NoPhoto from './NoPhoto.jsx';
import { useLang } from '../lang.jsx';
const useTT = () => { const { lang } = useLang(); return [lang, (ja, ko) => (lang === 'ko' ? ko : ja)]; };

// 写真を読み込んで、この場所の「場面」に必要な写真を選ぶ
function usePlacePhotos(p) {
  const [state, setState] = useState({ status: 'loading', set: null });
  const ref = useRef(null);
  useEffect(() => {
    let alive = true;
    // 画面に近づいてから読み込む（API の使用量を節約）
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      loadPhotoList(p.gpid).then(list => {
        if (!alive) return;
        const used = new Set();
        const main = pickBy(list, p.photoPick?.main, used);
        const sign = p.photoPick?.sign ? pickBy(list, p.photoPick.sign, used) : null;
        const extra = [pickBy(list, p.photoPick?.extra?.[0], used), pickBy(list, p.photoPick?.extra?.[1], used)].filter(Boolean);
        setState({ status: main ? 'ok' : 'none', set: { main, sign, extra } });
      }).catch(() => alive && setState({ status: 'error', set: null }));
    }, { rootMargin: '400px 0px' });
    io.observe(ref.current);
    return () => { alive = false; io.disconnect(); };
  }, [p.gpid]);
  return [ref, state];
}

const Img = ({ ph, className = '', w = 1100, eager }) => (
  <img src={photoSrc(ph, w)} alt="" loading={eager ? 'eager' : 'lazy'} draggable="false" className={`w-full h-full object-cover ${className}`} />
);

// 写真の上に固定で出す店名（写真を切り替えても同じ場所に残る）
const NamePlate = ({ p, dark }) => { const [lang] = useTT(); return (
  <div className="absolute left-0 top-0 z-20 p-4 md:p-6 pr-16 pointer-events-none">
    <p lang="ko" className={`ko font-extrabold leading-none tracking-tight ${p.sign.length > 6 ? 'text-[clamp(28px,3.6vw,48px)]' : 'text-[clamp(34px,4.6vw,60px)]'} ${dark ? 'text-ink' : 'text-white [text-shadow:0_2px_14px_rgba(0,0,0,.45)]'}`}>{p.sign}</p>
    {lang === 'ja' && <p className="mt-2 inline-block bg-paper text-ink text-[13px] font-bold px-2 py-0.5">{p.reading}</p>}
  </div>
); };

const Shade = () => <span aria-hidden className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-b from-black/55 via-black/0 via-40% to-black/45" />;

function Loading({ status }) {
  const [, t] = useTT();
  return (
    <div className="absolute inset-0 grid place-items-center bg-paper2 text-[13px] text-muted text-center p-6">
      {status === 'error'
        ? <span>{t('写真を読み込めませんでした', '사진을 불러오지 못했어요')}</span>
        : <span className="animate-pulse">{t('写真を読み込み中…', '사진을 불러오는 중…')}</span>}
    </div>
  );
}

// ---- 구포촌국수：料理 ⇄ 看板（同じ枠の中で、看板が横からめくれるように入れ替わる）----
function FoodSignStage({ p, reduce, onMainSrc }) {
  const [ref, { status, set }] = usePlacePhotos(p);
  const [sign, setSign] = useState(false);
  const signRef = useRef(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = signRef.current; if (!el) return;
    const to = sign ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)';
    if (first.current || reduce) { gsap.set(el, { clipPath: to }); first.current = false; return; }
    gsap.to(el, { clipPath: to, duration: 0.7, ease: 'power3.inOut' });
  }, [sign, reduce, set]);
  useEffect(() => { if (set?.main) onMainSrc(photoSrc(set.main, 300)); }, [set]);
  // 看板の写真は、料理の写真と別の本物の写真があるときだけ（仮の白い写真のときは切り替えを出さない）
  const hasSign = !!(set?.sign && !set.sign.blank && set.sign.name !== set.main?.name);
  const cur = sign && hasSign ? set.sign : set?.main;
  return (
    <div ref={ref} className="relative overflow-hidden bg-ink aspect-[4/5] md:aspect-[5/4]">
      {status !== 'ok' && <Loading status={status} />}
      {set?.main && <div className="absolute inset-0"><Img ph={set.main} /></div>}
      {hasSign && <div ref={signRef} className="absolute inset-0" style={{ clipPath: 'inset(0% 0% 0% 100%)' }} aria-hidden={!sign}><Img ph={set.sign} /></div>}
      <Shade />
      <NamePlate p={p} />
      {hasSign && (
        <button type="button" onClick={() => setSign(!sign)} aria-pressed={sign}
          className="absolute right-3 top-3 z-30 inline-flex items-center gap-2 rounded-full bg-paper/95 pl-3 pr-4 min-h-[48px] shadow-paper hover:bg-white">
          <IconSign className="w-5 h-5" />
          <Bi ja={sign ? '料理を見る' : '看板を見る'} ko={sign ? '음식 보기' : '간판 보기'} className="text-[14px] font-bold leading-tight text-left" />
        </button>
      )}
      {cur && <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-2.5"><Credit authors={cur.authors} dark /></div>}
    </div>
  );
}

// ---- 셀라스：大きな 1 枚＋小さな 2 枚（押すと大きい写真と入れ替わる）----
function CafeCollageStage({ p, reduce, onMainSrc }) {
  const [ref, { status, set }] = usePlacePhotos(p);
  const [order, setOrder] = useState([0, 1, 2]);
  const big = useRef(null);
  const photos = set ? [set.main, ...set.extra].filter(Boolean) : [];
  useEffect(() => { if (set?.main) onMainSrc(photoSrc(set.main, 300)); }, [set]);
  const swap = k => {
    const n = order.slice(); [n[0], n[k]] = [n[k], n[0]];
    if (!reduce && big.current) gsap.fromTo(big.current, { opacity: 0.2, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' });
    setOrder(n);
  };
  const cur = photos[order[0]];
  return (
    <div ref={ref} className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_28%] gap-2">
      <div className="relative overflow-hidden bg-ink aspect-[4/5] md:aspect-auto md:min-h-[560px] col-span-2 md:col-span-1">
        {status !== 'ok' && <Loading status={status} />}
        {cur && <div ref={big} className="absolute inset-0"><Img ph={cur} /></div>}
        <Shade />
        <NamePlate p={p} />
        {cur && <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-2.5"><Credit authors={cur.authors} dark /></div>}
      </div>
      {/* 小さい写真（押すと大きい写真と入れ替え） */}
      <div className="col-span-2 md:col-span-1 grid grid-cols-2 md:grid-cols-1 md:grid-rows-2 gap-2">
        {[1, 2].map(k => photos[order[k]] && (
          <button key={k} type="button" onClick={() => swap(k)} className="group relative overflow-hidden aspect-[4/3] md:aspect-auto md:h-full bg-paper2 text-left">
            <div className="absolute inset-0"><Img ph={photos[order[k]]} w={1100} className="transition-transform duration-500 group-hover:scale-105" /></div>
            <span className="absolute left-2 bottom-2 bg-paper/95 text-ink text-[11px] font-bold px-2 py-1 leading-tight"><Bi ja="大きく見る" ko="크게 보기" /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

// 南山駅と釜山外大からの直線距離（実際に歩く道はこれより長い）
export function Distances({ p, compact = false, short = false }) {
  const [, t] = useTT();
  const rows = [
    { ja: '南山駅から', ko: '남산역에서', m: straight(p) },
    { ja: '釜山外大から', ko: '부산외대에서', m: straight(p, BUFS_POINT), base: p.id === 'bufs' }
  ];
  return (
    <div className={compact ? 'text-[11px]' : ''}>
      <ul className={`grid grid-cols-2 gap-2 ${compact ? '' : 'text-[14px]'}`}>
        {rows.map(r => (
          <li key={r.ja} className="leading-tight">
            <span className="block text-[11px] text-muted font-bold">{t(r.ja, r.ko)}</span>
            <span className={`font-bold ${compact ? 'text-[13px]' : 'text-[17px]'}`}>{r.base ? t('ここが基準', '기준점') : t(`約${fmt(r.m)}`, `약 ${fmt(r.m)}`)}</span>
          </li>
        ))}
      </ul>
      {short
        ? <p className="mt-0.5 text-[10px] text-muted leading-snug">{t('どちらも直線距離', '모두 직선거리')}</p>
        : <p className="mt-1 text-[10.5px] text-muted leading-snug">{t('どちらも直線距離。実際に歩く道はもっと長くなります。', '모두 직선거리예요. 실제로 걷는 길은 더 길어요.')}</p>}
    </div>
  );
}

// ---- そのほかの場所：大きな写真 1 枚。「ほかの写真」を押すと次の写真に替わる（押したときだけ読み込む）----
function SingleStage({ p, reduce, onMainSrc }) {
  const [ref, { status, set }] = usePlacePhotos(p);
  const [list, setList] = useState(null);
  const [i, setI] = useState(0);
  const box = useRef(null);
  useEffect(() => { if (set?.main) onMainSrc(photoSrc(set.main, 1100)); }, [set]);
  const next = async () => {
    const all = list || (await loadPhotoList(p.gpid)).filter(ph => ph.name !== set.main.name).slice(0, 4);
    if (!list) setList(all);
    if (!reduce && box.current) gsap.fromTo(box.current, { opacity: 0.25 }, { opacity: 1, duration: 0.45 });
    setI(x => (x + 1) % (all.length + 1));
  };
  const cur = i === 0 ? set?.main : list?.[i - 1];
  if (!p.gpid) {
    return (
      <div ref={ref} className="relative overflow-hidden aspect-[4/3]">
        <NoPhoto p={p} />
        {p.sv && <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 z-10 pointer-events-none bg-gradient-to-b from-black/55 to-transparent" />}
        <NamePlate p={p} dark={!p.sv} />
      </div>
    );
  }
  return (
    <div ref={ref} className="relative overflow-hidden bg-ink aspect-[4/3]">
      {status !== 'ok' && <Loading status={status} />}
      {cur && <div ref={box} className="absolute inset-0 yd-kenburns"><Img ph={cur} /></div>}
      <Shade />
      <NamePlate p={p} />
      {set?.main && (
        <button type="button" onClick={next} className="absolute right-3 top-3 z-30 inline-flex items-center gap-2 rounded-full bg-paper/95 px-4 min-h-[44px] shadow-paper hover:bg-white">
          <Bi ja="ほかの写真" ko="다른 사진" className="text-[13px] font-bold leading-tight text-left" />
          {list && <span className="text-[11px] text-muted">{i + 1}/{list.length + 1}</span>}
        </button>
      )}
      {cur && <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-2.5"><Credit authors={cur.authors} dark /></div>}
    </div>
  );
}

// ---- 右側：行くかどうかを決めるための情報 ----
// NAVER マップで営業時間・メニューを見る（外のページ）
export function NaverLink({ p, className = '' }) {
  const [, t] = useTT();
  const url = naverUrl(p);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener" className={`group inline-flex items-center gap-1.5 text-[13px] font-bold underline underline-offset-4 decoration-ink/25 hover:decoration-ink ${className}`}>
      <span aria-hidden className="w-[18px] h-[18px] rounded-[4px] bg-[#03c75a] text-white text-[11px] font-extrabold grid place-items-center leading-none no-underline">N</span>
      {t('NAVER マップで営業時間・メニューを見る', '네이버 지도에서 영업시간·메뉴 보기')}
      <span aria-hidden className="text-muted">↗</span>
    </a>
  );
}

export function InfoCard({ p, onMap, reduce, mainSrc }) {
  const { has, add, remove, trayTarget, setPulse } = useWalk();
  const [lang, t] = useTT();
  const inWalk = has(p.id);
  const btn = useRef(null);
  const toggle = () => {
    if (inWalk) { remove(p.id); return; }
    add(p.id);
    // トレイが出てくるのを待ってから飛ばす
    requestAnimationFrame(() => flyToTray({ from: btn.current, img: mainSrc, target: trayTarget.current, reduce, onDone: () => setPulse(x => x + 1) }));
  };
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        {p.pick === 'student'
          ? <span className="inline-block border-2 border-blue text-blue text-[11px] font-bold px-2 py-0.5">{t('留学生のおすすめ', '유학생 추천')}</span>
          : <span className="inline-block border border-ink/40 text-[11px] font-bold px-2 py-0.5">{p.interview ? t('インタビューに登場', '인터뷰에 나온 곳') : t('制作者のおすすめ', '제작자 추천')}</span>}
        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted font-bold">
          <span className="w-5 h-5 rounded-full grid place-items-center" style={{ background: KIND[p.type].color }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 12) }} />
          No.{noOf(p)} · {t(KIND[p.type].ja, KIND[p.type].ko)}
        </span>
      </div>
      <h3 className="font-mincho font-extrabold text-[clamp(26px,2.8vw,40px)] leading-[1.3]">{t(p.reason.ja, p.reason.ko)}</h3>
      {p.lead && <p className="text-[15px] leading-[1.85]">{t(p.lead.ja, p.lead.ko)}</p>}
      <dl className="grid grid-cols-[5.5em_1fr] gap-x-4 border-t border-rule">
        {(p.facts || []).map(f => (
          <div key={f.ja} className="contents">
            <dt className="py-2.5 border-b border-rule text-[13px] font-bold">{t(f.ja, f.ko)}</dt>
            <dd className="py-2.5 border-b border-rule text-[14px]">{t(f.v.ja, f.v.ko)}</dd>
          </div>
        ))}
        <dt className="py-2.5 border-b border-rule text-[13px] font-bold">{t('距離', '거리')}</dt>
        <dd className="py-2.5 border-b border-rule"><Distances p={p} /></dd>
        <dt className="py-2.5 text-[13px] font-bold">{t('住所', '주소')}</dt>
        {/* 住所は現地の表記（韓国語）がそのまま使える。日本語のときは読み方を下に */}
        <dd className="py-2.5 text-[14px]"><span lang="ko" className="ko text-[16px] font-bold">{p.addr.ko}</span>{lang === 'ja' && <span className="block text-[11px] text-muted">{p.addr.ja}</span>}</dd>
      </dl>
      <NaverLink p={p} />
      {/* 操作：どの誌面でも同じ並び */}
      <div className="flex gap-2">
        <button ref={btn} type="button" onClick={toggle} aria-pressed={inWalk}
          className={`flex-1 min-h-[56px] inline-flex items-center justify-center gap-2 rounded-full px-4 transition-colors ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
          {inWalk ? <IconCheck className="w-5 h-5" /> : <IconHeartPlus className="w-5 h-5" />}
          <span className="text-[15px] font-bold leading-tight">{inWalk ? t('保存済み', '담았어요') : t('行きたい', '가고 싶어요')}</span>
        </button>
        <button type="button" onClick={() => onMap(p.id, `place-${p.id}`)}
          className="flex-1 min-h-[56px] inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 bg-paper px-4 hover:border-ink">
          <IconMap className="w-5 h-5" />
          <Bi ja="地図で見る" ko="지도에서 보기" className="text-[15px] font-bold leading-tight text-left" />
        </button>
      </div>
      <p className="text-[11px] text-muted leading-relaxed">{t(`出典：${p.src.ja}`, `출처: ${p.src.ko}`)}</p>
    </div>
  );
}

// スクロールして画面に入ったら、写真と文章が少しずつ現れる
function useReveal(reduce) {
  const ref = useRef(null);
  const [on, setOn] = useState(reduce);
  useEffect(() => {
    if (reduce) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [reduce]);
  return [ref, on];
}

export default function Spread({ p, flip = false, onMap, reduce }) {
  const [mainSrc, setMainSrc] = useState(null);
  const [ref, on] = useReveal(reduce);
  const Stage = p.scene === 'foodSign' ? FoodSignStage : p.scene === 'cafe' ? CafeCollageStage : SingleStage;
  return (
    <article ref={ref} id={`place-${p.id}`} tabIndex={-1} className={`yd-card yd-reveal ${on ? 'is-on' : ''} ${flip ? 'is-flip' : ''} grid md:grid-cols-12 gap-6 md:gap-12 scroll-mt-28 outline-none`}>
      <div className={`yd-reveal-media md:col-span-7 ${flip ? 'md:order-2' : ''}`}><Stage p={p} reduce={reduce} onMainSrc={setMainSrc} /></div>
      <div className="yd-reveal-text md:col-span-5 md:self-center"><InfoCard p={p} onMap={onMap} reduce={reduce} mainSrc={mainSrc} /></div>
    </article>
  );
}
