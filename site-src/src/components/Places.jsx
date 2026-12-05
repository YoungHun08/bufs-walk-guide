import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Photo from './Photo.jsx';
import { IconSign, IconExt } from './Icons.jsx';
import { PLACES, SECTIONS, STUDENT_PICK, gmapSearch } from '../data.js';

// スクロールで見えたら、ふわっと出す（動きを減らす設定ではそのまま表示）
function Reveal({ children, reduce }) {
  const ref = useRef(null);
  const [on, setOn] = useState(reduce);
  useEffect(() => {
    if (reduce) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [reduce]);
  return <div ref={ref} className={`transition-all duration-700 ease-out ${on ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>{children}</div>;
}

const Pick = ({ student }) => student
  ? <span className="inline-block border-2 border-blue text-blue text-[11px] font-bold px-2 py-0.5">留学生のおすすめ <span lang="ko" className="ko font-normal">유학생 추천</span></span>
  : <span className="inline-block border border-ink/40 text-[11px] font-bold px-2 py-0.5">制作者のおすすめ <span lang="ko" className="ko font-normal text-muted">제작자 추천</span></span>;

function MapLink({ p }) {
  return (
    <a href={gmapSearch(p)} target="_blank" rel="noopener"
      className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 bg-paper px-5 min-h-[52px] hover:border-ink w-full sm:w-auto">
      <Bi ja="Googleマップで見る" ko="구글 지도에서 보기" className="text-[14px] font-bold leading-tight text-left" subClass="text-[10px]" />
      <IconExt className="w-4 h-4" />
    </a>
  );
}

// 구포촌국수：料理の写真 ⇄ 看板の写真（同じ枠の中で切り替え）
function SignToggleMedia({ p, reduce }) {
  const [sign, setSign] = useState(false);
  const signRef = useRef(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = signRef.current; if (!el) return;
    const to = sign ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)';
    if (first.current || reduce) { gsap.set(el, { clipPath: to }); first.current = false; return; }
    gsap.to(el, { clipPath: to, duration: .75, ease: 'power3.inOut' });
  }, [sign, reduce]);
  return (
    <div className="relative aspect-[4/5] md:aspect-[4/3]">
      <Photo src={p.photos.main} shot={p.shots.main} className="absolute inset-0" />
      <div ref={signRef} className="absolute inset-0" style={{ clipPath: 'inset(0% 0% 0% 100%)' }} aria-hidden={!sign}>
        <Photo src={p.photos.sign} shot={p.shots.sign} className="absolute inset-0" />
      </div>
      <button type="button" onClick={() => setSign(!sign)} aria-pressed={sign}
        className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-paper/95 backdrop-blur pl-3 pr-4 min-h-[48px] shadow-paper hover:bg-white">
        <IconSign className="w-5 h-5" />
        <Bi ja={sign ? '料理を見る' : '看板を見る'} ko={sign ? '음식 보기' : '간판 보기'} className="text-[14px] font-bold leading-tight text-left" />
      </button>
    </div>
  );
}

// 셀라스：見開き（左＝パン / 右＝空間）
function TwoPageMedia({ p }) {
  return (
    <div className="relative grid grid-cols-2 bg-paper2 shadow-paper aspect-[4/3]">
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 z-10 bg-gradient-to-r from-transparent via-ink/15 to-transparent" />
      <div className="relative border-r border-rule">
        <Photo src={p.photos.sub} shot={p.shots.sub} className="absolute inset-0" />
        <span className="absolute left-3 top-3 text-[11px] font-bold bg-paper/90 px-2 py-0.5">パン <span lang="ko" className="ko font-normal text-muted">빵</span></span>
      </div>
      <div className="relative">
        <Photo src={p.photos.main} shot={p.shots.main} className="absolute inset-0" />
        <span className="absolute left-3 top-3 text-[11px] font-bold bg-paper/90 px-2 py-0.5">空間 <span lang="ko" className="ko font-normal text-muted">공간</span></span>
      </div>
    </div>
  );
}

// 1か所 = 雑誌の1見開き。写真の左右を交互にする
function Spread({ p, no, label, flip, reduce }) {
  const media = p.id === 'gupochon' ? <SignToggleMedia p={p} reduce={reduce} />
    : p.id === 'sellas' ? <TwoPageMedia p={p} />
    : <div className="relative aspect-[4/3]"><Photo src={p.photos.main} shot={p.shots.main} className="absolute inset-0" /></div>;
  return (
    <Reveal reduce={reduce}>
      <article id={`place-${p.id}`} className="grid md:grid-cols-12 gap-6 md:gap-10 scroll-mt-28">
        <div className={`md:col-span-7 ${flip ? 'md:order-2' : ''}`}>{media}</div>
        <div className="md:col-span-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <Pick student={p.pick === 'student'} />
            <span className="text-[12px] text-muted font-bold">No.{String(no).padStart(2, '0')} · {label.ja} <span lang="ko" className="ko font-normal">{label.ko}</span></span>
          </div>
          <div>
            <p lang="ko" className="ko font-extrabold leading-none text-[clamp(32px,4vw,56px)] tracking-tight">{p.sign}</p>
            <p className="mt-2 text-[14px] font-bold text-muted">{p.reading}</p>
          </div>
          <h3 className="font-mincho font-extrabold text-[clamp(20px,2vw,28px)] leading-snug">{p.title.ja}
            <span lang="ko" className="ko block font-sans font-normal text-muted text-[14px] mt-1">{p.title.ko}</span></h3>
          <p className="text-[15px] leading-[1.9]">{p.body.ja}<span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">{p.body.ko}</span></p>
          <dl className="text-[13px] leading-relaxed grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-rule pt-4">
            <dt className="font-bold">住所<span lang="ko" className="ko block text-[10px] text-muted font-normal">주소</span></dt>
            <dd>{p.addr
              ? <><span lang="ko" className="ko">{p.addr.ko}</span><span className="block text-muted text-[12px]">{p.addr.ja}</span></>
              : <>{p.where.ja}<span lang="ko" className="ko block text-muted text-[12px]">{p.where.ko}</span></>}</dd>
            <dt className="font-bold">出典<span lang="ko" className="ko block text-[10px] text-muted font-normal">출처</span></dt>
            <dd>{p.src.ja}<span lang="ko" className="ko block text-muted text-[12px]">{p.src.ko}</span></dd>
          </dl>
          <div className="mt-auto"><MapLink p={p} /></div>
        </div>
      </article>
    </Reveal>
  );
}

function SectionHead({ n, ja, ko, en }) {
  return (
    <header className="border-t-2 border-ink pt-5 mb-10 md:mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-2">
      <h2 className="flex items-baseline gap-4">
        <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">{n}</span>
        <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">{ja}
          <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">{ko}</span></span>
      </h2>
      <p className="text-[12px] font-bold tracking-[.3em] text-muted">{en}</p>
    </header>
  );
}

export default function Places({ reduce }) {
  let no = 0;
  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-8">
      <section id="student" className="scroll-mt-28 pb-24 md:pb-32">
        <SectionHead n="01" ja="留学生の行きつけ" ko="유학생 단골집" en="STUDENT PICK" />
        <Spread p={STUDENT_PICK} no={++no} label={{ ja: '食べる', ko: '맛집' }} reduce={reduce} />
      </section>
      {SECTIONS.map((s, si) => (
        <section key={s.id} id={s.id} className="scroll-mt-28 pb-24 md:pb-32">
          <SectionHead n={String(si + 2).padStart(2, '0')} ja={s.ja} ko={s.ko} en={s.en} />
          <div className="flex flex-col gap-20 md:gap-28">
            {PLACES.filter(p => p.type === s.id).map((p, i) => (
              <Spread key={p.id} p={p} no={++no} label={s} flip={i % 2 === 1} reduce={reduce} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
