import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import JaName from './JaName.jsx';
import NoPhoto from './NoPhoto.jsx';
import { IconArrow } from './Icons.jsx';
import { ALL, HELLO, KIND, noOf } from '../data.js';
import { useWalk } from '../walk.jsx';
import { useNav } from '../nav.jsx';
import { scrollToId } from '../scroll.js';
import { useLang, pageUrl } from '../lang.jsx';

// ================= いちばん上：雑誌の表紙（左）＋ 今号の特集（右） =================
// スタンプは「行きたい場所」の中に移した（Walk.jsx）
// 表紙は写真を使わず、活字だけで組む（掲載してよいキャンパスの写真がないため）。
// 特集はハロー・サムギョプサル：店の外観（カカオマップのロードビュー）と、留学生の声（引用）をひとつ。
const short = p => (p.id === 'qingdao' ? 'チンタオ 中華料理店' : p.reading.split('（')[0]);

// ロードビューが出るまでの紙：店の看板名と、青い「寄り道」の消印（灰色の四角を見せない）
function CoverPaper() {
  return (
    <div className="absolute inset-0 bg-[#fbf8f1] grid place-items-center overflow-hidden">
      <span aria-hidden className="absolute inset-3 border border-ink/15" />
      <p lang="ko" className="ko relative font-extrabold text-ink tracking-tight leading-none text-[clamp(34px,4.4vw,64px)]">{HELLO.sign.replace(' ', '')}</p>
      <span aria-hidden className="absolute right-[7%] bottom-[10%] w-[74px] h-[74px] rounded-full border-[2.5px] border-blue text-blue bg-white/70 grid place-content-center text-center outline outline-[1.5px] outline-blue -outline-offset-[8px]" style={{ transform: 'rotate(-12deg)' }}>
        <span className="font-mincho font-extrabold text-[14px] leading-none">寄り道</span>
        <span className="text-[10px] font-bold leading-tight mt-1">No.01</span>
      </span>
    </div>
  );
}

export default function StampRally({ reduce, onPostcard, onVisible }) {
  const { goPlace } = useNav();
  const { lang } = useLang();
  const t = (ja, ko) => (lang === 'ko' ? ko : ja);
  const goPlaces = () => scrollToId('sec-foodcafe');
  const counts = ['food', 'cafe', 'spot'].map(k => [k, ALL.filter(p => p.type === k).length]);
  // 表紙・特集・台紙のどこかが見えているあいだは、下の「行きたい場所」バーを隠す（ボタンと重ならないように）
  const sec = useRef(null);
  // ロードビューが本当に見えてから、出典と撮影時期を出す（見えるまでは店の名前の紙）
  const [kvOn, setKvOn] = useState(false);
  useEffect(() => {
    const el = sec.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => onVisible?.(e.isIntersecting && e.boundingClientRect.bottom > window.innerHeight * 0.35), { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    io.observe(el); return () => io.disconnect();
  }, []);

  return (
    <section ref={sec} id="top" className="mx-auto max-w-[1360px] px-4 md:px-8 pt-5 md:pt-7 pb-14 md:pb-20">
      <div className="relative bg-[#f8f4ec] border border-ink/10 shadow-paper grid md:grid-cols-[minmax(0,11fr)_1px_minmax(0,13fr)]">
        {/* ---- 左：表紙（活字だけ） ---- */}
        <div className="relative p-6 md:p-9 flex flex-col">
          <div className="flex items-baseline justify-between text-[10px] tracking-[.28em] font-bold">
            <span>VOL.01</span>
            <span className="text-muted">2026 WINTER</span>
          </div>
          <span aria-hidden className="block h-px bg-ink mt-2" />
          <p className="mt-2 text-[12px] font-bold leading-snug">{lang === 'ko'
            ? <><span className="inline-block">부산외대 주변을 걷는&nbsp;</span><span className="inline-block">일본인을 위한 작은 여행 잡지</span></>
            : <><span className="inline-block">釜山外大のまわりを歩く、</span><span className="inline-block">日本人のための小さな旅行誌</span></>}</p>

          <div className="mt-5 md:mt-6 grid grid-cols-[auto_1fr] gap-6 md:gap-8 items-start">
            <h1 className="font-mincho font-extrabold leading-[.95] text-[clamp(72px,8vw,120px)] [writing-mode:vertical-rl] tracking-[.06em] select-none">寄り道</h1>
            <div className="flex flex-col pt-1">
              <span className="text-[11px] font-bold"><span className="bg-ink text-paper px-1.5 py-px mr-1.5 tracking-[.15em]">{t('特集', '특집')}</span>{t('南山駅から歩く', '남산역에서 걸어서')}</span>
              <p className="font-mincho font-extrabold leading-none mt-3 flex items-end gap-2">
                <span className="text-[clamp(72px,7.6vw,112px)] tracking-tight">{ALL.length}</span>
                <span className="text-[clamp(20px,2vw,28px)] pb-2">{t('の寄り道', '곳 한 바퀴')}</span>
              </p>
              <ul className="mt-4 pt-3 border-t border-ink/20 flex flex-col gap-1.5 text-[13px] font-bold">
                {counts.map(([k, n]) => (
                  <li key={k} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: KIND[k].color }} />{t(KIND[k].ja, KIND[k].ko)}<span className="tabular-nums">{n}</span>
                  </li>
                ))}
              </ul>
              {/* 取材のページへ：このサイトの出発点になったインタビュー */}
              <a href={pageUrl('./interview.html')} className="group mt-5 pt-3 border-t border-ink/20 block">
                <span className="block text-[10px] font-bold tracking-[.28em] text-muted">INTERVIEW</span>
                <span className="mt-1 inline-flex items-baseline gap-1.5 font-mincho font-extrabold text-[15px] md:text-[17px] leading-snug group-hover:text-blue transition-colors">
                  {t('留学生に聞いた、5つの質問', '유학생에게 물은 다섯 가지')}<span aria-hidden className="text-blue transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </a>
            </div>
          </div>

          <p className="mt-6 md:mt-auto md:pt-6 font-mincho font-extrabold text-[clamp(22px,2vw,30px)] leading-snug">{lang === 'ko'
            ? <><span className="inline-block">부산외대에서,&nbsp;</span><span className="inline-block">잠깐 동네 한 바퀴</span></>
            : <><span className="inline-block">釜山外大から、</span><span className="inline-block">ちょっと寄り道。</span></>}</p>
          {/* いちばん大事な操作：タイトルのすぐ下 */}
          <button type="button" onClick={goPlaces} className="mt-4 self-start inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
            <Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[16px] font-bold leading-tight text-left" />
            <IconArrow className="w-5 h-5" />
          </button>
        </div>

        <div aria-hidden className="hidden md:block border-l border-dashed border-ink/25" />

        {/* ---- 右：今号の特集 ---- */}
        <article className="relative p-6 md:p-9 flex flex-col border-t md:border-t-0 border-dashed border-ink/25" aria-labelledby="feature-title">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[13px] font-bold">{t('今号の特集', '이번 호 특집')}</p>
            <span className="text-[10px] font-bold tracking-[.28em] text-muted">FEATURE</span>
          </div>
          <span aria-hidden className="block h-px bg-ink mt-2" />
          {/* 店の外観：プリントした写真のように白い縁とテープ。看板と入口の上には何も重ねない（シールは左上の角だけ） */}
          <figure className="relative m-0 mt-5 md:mt-6 mx-1">
            <div className="relative bg-white p-2 md:p-2.5 pb-2 shadow-[0_18px_36px_-18px_rgba(0,0,0,.55)]" style={{ transform: 'rotate(-1.2deg)' }}>
              <span aria-hidden className="absolute -top-3 left-[18%] w-20 h-6 bg-[#e9dcc0]/85 shadow-sm z-10" style={{ transform: 'rotate(-5deg)' }} />
              <span aria-hidden className="absolute -top-3 right-[14%] w-16 h-6 bg-[#e9dcc0]/85 shadow-sm z-10" style={{ transform: 'rotate(4deg)' }} />
              <div className="relative w-full aspect-[4/3] md:aspect-[9/4] overflow-hidden bg-paper2">
                <NoPhoto p={HELLO} noChip onReady={k => setKvOn(k === 'kv')} placeholder={<CoverPaper />} kvView={typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? HELLO.kv.featureNarrow : HELLO.kv.feature} />
              </div>
              {/* 写真では上の階の黄色い看板が先に目に入るので、探すのは 1 階の看板だと添える。出典と撮影時期はそのまま読めるように */}
              <figcaption className="pt-2 px-0.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <span className="font-mincho font-extrabold text-ink text-[13px] md:text-[14px] leading-snug">
                  {lang === 'ko'
                    ? <>1층의 ‘<span className="text-blue">헬로우삼겹살</span>’ 간판을 찾으세요.</>
                    : <>目印は、1階の『<span lang="ko" className="ko text-blue">헬로우삼겹살</span>』の看板です。</>}
                </span>
                <span className={`text-[11px] text-muted whitespace-nowrap transition-opacity duration-500 ${kvOn ? '' : 'opacity-0'}`} aria-hidden={!kvOn}>{t(`カカオマップ ロードビュー（${HELLO.kv.date}）`, `카카오맵 로드뷰 (${HELLO.kv.dateKo})`)}</span>
              </figcaption>
            </div>
            {/* 青い丸シール（写真の左上の角にかける） */}
            <span aria-hidden className="absolute -left-3 -top-4 md:-left-5 md:-top-5 z-20 w-[78px] h-[78px] md:w-[96px] md:h-[96px] rounded-full bg-blue text-white grid place-items-center text-center shadow-[0_8px_18px_-8px_rgba(0,0,0,.6)]" style={{ transform: 'rotate(-10deg)' }}>
              <span className="text-[12px] md:text-[14px] font-bold leading-tight">{lang === 'ko' ? <>유학생<br />단골집</> : <>留学生の<br />行きつけ</>}</span>
            </span>
          </figure>
          {/* 名前と、学生の声 */}
          <div className="mt-5 md:mt-6 grid md:grid-cols-[auto_1fr] gap-x-5 items-start">
            <span aria-hidden className="hidden md:block font-mincho font-extrabold leading-[.8] text-[clamp(52px,5.4vw,78px)] text-transparent [-webkit-text-stroke:1.5px_#1f4fd6]">01</span>
            <div className="min-w-0">
              <h2 id="feature-title" className="m-0">
                {lang === 'ko' ? <span className="block font-mincho font-extrabold text-[clamp(22px,2.3vw,32px)] leading-tight">{HELLO.sign}</span> : <JaName text={HELLO.reading} className="block font-mincho font-extrabold text-[clamp(22px,2.3vw,32px)] leading-tight" />}
                {lang === 'ja' && <span className="block text-[13px] font-bold mt-0.5"><span className="text-muted font-normal text-[12px] mr-1">看板</span><span lang="ko" className="ko">{HELLO.sign}</span></span>}
              </h2>
              {/* 学生の声（本人の言葉そのまま） */}
              <blockquote className="relative m-0 mt-3">
                                <p className="relative font-mincho font-extrabold text-[16px] md:text-[clamp(17px,1.6vw,22px)] leading-[1.55]">{(() => {
                  // 「、」のまとまりごとに改行。引用符は最初と最後のまとまりにくっつける（引用符だけが 1 行に残らないように）
                  const parts = lang === 'ko' ? [HELLO.quote.ko] : HELLO.quote.ja.split(/(?<=、)/);
                  return parts.map((x, k) => <span key={k} className="inline-block">{k === 0 && <span className="text-blue">“</span>}{x}{k === parts.length - 1 && <span className="text-blue">”</span>}</span>);
                })()}</p>
                <footer className="text-[11px] text-muted mt-1">— {t(HELLO.who.ja, HELLO.who.ko)}</footer>
              </blockquote>
            </div>
          </div>
          <button type="button" onClick={() => goPlace(HELLO.id)} className="mt-5 md:mt-auto self-start inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-5 pr-4 min-h-[52px] hover:bg-blue transition-colors">
            <Bi ja="この店を見る" ko="이 가게 보기" className="text-[15px] font-bold leading-tight text-left" />
            <IconArrow className="w-5 h-5" />
          </button>
        </article>
      </div>

    </section>
  );
}
