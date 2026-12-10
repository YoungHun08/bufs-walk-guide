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

// ================= いちばん上：雑誌の表紙（左）＋ 今号の特集（右）、その下にスタンプラリー =================
// 表紙は写真を使わず、活字だけで組む（掲載してよいキャンパスの写真がないため）。
// 特集はハロー・サムギョプサル：店の外観（カカオマップのロードビュー）と、留学生の声（引用）をひとつ。
const short = p => (p.id === 'qingdao' ? 'チンタオ 中華料理店' : p.reading.split('（')[0]);

export default function StampRally({ reduce, onPostcard, onVisible }) {
  const { goPlace } = useNav();
  const goPlaces = () => scrollToId('sec-foodcafe');
  const counts = ['food', 'cafe', 'spot'].map(k => [k, ALL.filter(p => p.type === k).length]);
  // 表紙・特集・台紙のどこかが見えているあいだは、下の「行きたい場所」バーを隠す（ボタンと重ならないように）
  const sec = useRef(null);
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
          <p className="mt-2 text-[12px] font-bold leading-snug"><span className="inline-block">釜山外大のまわりを歩く、</span><span className="inline-block">日本人のための小さな旅行誌</span>
            <span lang="ko" className="ko block font-normal text-muted text-[11px]">부산외대 주변을 걷는 일본인을 위한 작은 여행 잡지</span></p>

          <div className="mt-5 md:mt-6 grid grid-cols-[auto_1fr] gap-6 md:gap-8 items-start">
            <h1 className="font-mincho font-extrabold leading-[.95] text-[clamp(72px,8vw,120px)] [writing-mode:vertical-rl] tracking-[.06em] select-none">寄り道</h1>
            <div className="flex flex-col pt-1">
              <span className="text-[11px] font-bold"><span className="bg-ink text-paper px-1.5 py-px mr-1.5 tracking-[.15em]">特集</span>南山駅から歩く</span>
              <p className="font-mincho font-extrabold leading-none mt-3 flex items-end gap-2">
                <span className="text-[clamp(72px,7.6vw,112px)] tracking-tight">{ALL.length}</span>
                <span className="text-[clamp(20px,2vw,28px)] pb-2">の寄り道</span>
              </p>
              <span lang="ko" className="ko text-[12px] text-muted mt-1">남산역에서 걸어서, {ALL.length}곳</span>
              <ul className="mt-4 pt-3 border-t border-ink/20 flex flex-col gap-1.5 text-[13px] font-bold">
                {counts.map(([k, n]) => (
                  <li key={k} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: KIND[k].color }} />{KIND[k].ja}<span className="tabular-nums">{n}</span>
                    <span lang="ko" className="ko font-normal text-muted text-[11.5px]">{KIND[k].ko}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 md:mt-auto md:pt-6 font-mincho font-extrabold text-[clamp(22px,2vw,30px)] leading-snug"><span className="inline-block">釜山外大から、</span><span className="inline-block">ちょっと寄り道。</span></p>
          <p lang="ko" className="ko text-muted text-[13px] mt-1">부산외대에서, 잠깐 동네 한 바퀴</p>
          {/* いちばん大事な操作：タイトルのすぐ下 */}
          <button type="button" onClick={goPlaces} className="mt-4 self-start inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
            <Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
            <IconArrow className="w-5 h-5" />
          </button>
        </div>

        <div aria-hidden className="hidden md:block border-l border-dashed border-ink/25" />

        {/* ---- 右：今号の特集 ---- */}
        <article className="relative p-6 md:p-9 flex flex-col border-t md:border-t-0 border-dashed border-ink/25" aria-labelledby="feature-title">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[13px] font-bold">今号の特集<span lang="ko" className="ko ml-2 font-normal text-muted text-[11px]">이번 호 특집</span></p>
            <span className="text-[10px] font-bold tracking-[.28em] text-muted">FEATURE</span>
          </div>
          <span aria-hidden className="block h-px bg-ink mt-2" />
          {/* 店の外観：看板と入口の上には何も重ねない（ロードビューの表示は右上の空のほう） */}
          <div className="relative mt-4 w-full aspect-[4/3] md:aspect-[16/9] overflow-hidden bg-paper2">
            <NoPhoto p={HELLO} chipTop="always" kvView={typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? HELLO.kv.featureNarrow : HELLO.kv.feature} />
          </div>
          <h2 id="feature-title" className="m-0 mt-4">
            <span className="block text-[11px] font-bold text-blue">No.{noOf(HELLO)} · 留学生の行きつけ<span lang="ko" className="ko font-normal ml-1">유학생 단골집</span></span>
            <span className="block font-mincho font-extrabold text-[clamp(24px,2.3vw,32px)] leading-tight mt-0.5">{HELLO.reading}</span>
            <span lang="ko" className="ko block text-[14px] font-bold mt-0.5">{HELLO.sign}</span>
          </h2>
          {/* 学生の声（引用）は表紙だけに載せる */}
          <blockquote className="m-0 mt-3 pl-3 border-l-2 border-blue">
            <p className="font-mincho font-extrabold text-[clamp(16px,1.5vw,20px)] leading-[1.5]">“{HELLO.quote.ja}”</p>
            <p lang="ko" className="ko text-[12.5px] text-ink/70 mt-0.5">“{HELLO.quote.ko}”</p>
            <footer className="text-[11px] text-muted mt-1">— {HELLO.who.ja}<span lang="ko" className="ko"> · {HELLO.who.ko}</span></footer>
          </blockquote>
          <button type="button" onClick={() => goPlace(HELLO.id)} className="mt-4 md:mt-auto self-start inline-flex items-center gap-3 rounded-full border-2 border-ink pl-5 pr-4 min-h-[52px] hover:bg-ink hover:text-paper transition-colors">
            <Bi ja="この店を見る" ko="이 가게 보기" className="text-[15px] font-bold leading-tight text-left" subClass="text-[10.5px]" />
            <IconArrow className="w-5 h-5" />
          </button>
        </article>
      </div>

      <StampBoard reduce={reduce} onPostcard={onPostcard} />
    </section>
  );
}

// ================= スタンプラリーの台紙（特集のすぐ下）=================
function StampBoard({ reduce, onPostcard }) {
  const { walk } = useWalk();
  const { goPlace } = useNav();
  const card = useRef(null);
  const seen = useRef(new Set());       // もう押し終わったスタンプ
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = card.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVis(e.intersectionRatio > 0.3), { threshold: [0, 0.3, 0.6] });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    [...seen.current].forEach(id => { if (!walk.includes(id)) seen.current.delete(id); });
    if (reduce) { walk.forEach(id => seen.current.add(id)); return; }
    if (!vis) return;
    const fresh = ALL.filter(p => walk.includes(p.id) && !seen.current.has(p.id)).map(p => p.id);
    if (!fresh.length) return;
    const els = fresh.map(id => card.current.querySelector(`[data-stamp="${id}"]`)).filter(Boolean);
    fresh.forEach(id => seen.current.add(id));
    const tl = gsap.timeline({ delay: 0.25 });
    els.forEach((el, i) => {
      tl.fromTo(el, { scale: 2.4, opacity: 0, rotate: -40 }, { scale: 1, opacity: 0.92, rotate: -12, duration: 0.32, ease: 'power4.in' }, i * 0.22)
        .fromTo(el.parentElement, { y: 0 }, { y: 2, duration: 0.05, yoyo: true, repeat: 1 }, '>');
    });
    return () => tl.progress(1).kill();
  }, [vis, walk, reduce]);

  const groups = [['food', 4], ['cafe', 3], ['spot', 3]].map(([k, cols]) => [k, cols, ALL.filter(p => p.type === k)]);
  const n = walk.filter(id => ALL.some(p => p.id === id)).length;

  return (
    <div ref={card} id="stamps" className="mt-5 md:mt-6 bg-[#f8f4ec] border border-ink/10 shadow-paper p-6 md:p-9">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-mincho font-extrabold text-[clamp(22px,2.1vw,30px)] leading-tight">スタンプラリー<span lang="ko" className="ko block font-sans font-bold text-muted text-[13px] mt-0.5">스탬프 랠리</span></h2>
          <p className="mt-2 text-[14px] leading-relaxed max-w-[620px]">気になる場所で「行きたい」を押すと、ここにスタンプが押されます。丸を押すと、その場所の紹介へ。
            <span lang="ko" className="ko block text-muted text-[12px] mt-0.5">마음에 드는 곳에서 ‘가고 싶어요’를 누르면 여기에 도장이 찍혀요. 동그라미를 누르면 그곳 소개로 가요.</span></p>
        </div>
        <p className="shrink-0 text-right" aria-live="polite">
          <span className="font-mincho font-extrabold text-[40px] leading-none"><span className={n ? 'text-blue' : ''}>{n}</span><span className="text-muted text-[22px]"> / {ALL.length}</span></span>
          <span className="block text-[11px] font-bold mt-1">{n === ALL.length ? '全部そろいました' : 'スタンプ'}<span lang="ko" className="ko block font-normal text-muted text-[10px]">{n === ALL.length ? '모두 모았어요' : '도장'}</span></span>
        </p>
      </div>

      {/* PC（1024px〜）は 3 つの種類を横に並べる。それより狭いときは上から順に */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[4fr_3fr_3fr] lg:gap-0 lg:divide-x lg:divide-dashed lg:divide-ink/20">
        {groups.map(([k, cols, list]) => (
          <div key={k} className="lg:px-4 lg:first:pl-0 lg:last:pr-0">
            <p className="flex items-center gap-1.5 text-[12px] font-bold">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: KIND[k].color }} />{KIND[k].ja} {list.length}
              <span lang="ko" className="ko font-normal text-muted text-[11px]">{KIND[k].ko}</span>
            </p>
            <ul className={`mt-2 grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] ${cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-x-1.5 gap-y-3`}>
              {list.map(p => {
                const on = walk.includes(p.id);
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => goPlace(p.id)} aria-label={`No.${noOf(p)} ${p.reading}（${p.sign}）${on ? '・スタンプ済み' : ''}`}
                      className="group w-full flex flex-col items-center text-center rounded-lg pt-1 pb-1.5 hover:bg-paper2/70 focus-visible:bg-paper2/70 transition-colors">
                      <span className="relative w-[58px] h-[58px] grid place-items-center">
                        <span className="absolute inset-0 rounded-full border-2 border-dashed transition-transform duration-300 group-hover:scale-105" style={{ borderColor: KIND[k].color + (on ? '55' : 'aa') }} />
                        <span className="font-mincho font-extrabold text-[17px]" style={{ color: KIND[k].color, opacity: on ? 0.35 : 1 }}>{noOf(p)}</span>
                        {on && (
                          <span data-stamp={p.id} aria-hidden style={{ opacity: seen.current.has(p.id) ? 0.92 : 0, transform: 'rotate(-12deg)' }}
                            className="absolute -inset-1 rounded-full border-[2.5px] border-blue text-blue grid place-content-center text-center bg-[#f8f4ec]/40 outline outline-[1.5px] outline-blue -outline-offset-[7px]">
                            <span className="font-mincho font-extrabold text-[12px] leading-none">寄り道</span>
                            <span className="text-[8.5px] font-bold leading-tight mt-0.5">No.{noOf(p)}</span>
                          </span>
                        )}
                      </span>
                      <JaName text={short(p)} className="mt-1.5 text-[11px] font-bold leading-snug" />
                      <span lang="ko" className="ko text-[10px] text-muted leading-tight">{p.sign}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
        {n > 0 && (
          <button type="button" onClick={onPostcard} className="inline-flex items-center gap-2 rounded-full border border-ink/25 hover:border-ink px-5 min-h-[52px]">
            <Bi ja="行きたい場所" ko="가고 싶은 곳" className="text-[14px] font-bold leading-tight text-left" subClass="text-[10.5px]" />
          </button>
        )}
        <button type="button" onClick={() => scrollToId('sec-book')} className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-[14px] font-bold underline underline-offset-4 decoration-ink/30 hover:decoration-ink">
          誌面で読む<span lang="ko" className="ko font-normal text-[12px] text-muted no-underline">책자로 보기</span>
        </button>
      </div>
    </div>
  );
}
