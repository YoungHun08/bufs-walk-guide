import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Credit from './Credit.jsx';
import JaName from './JaName.jsx';
import { IconArrow } from './Icons.jsx';
import { PooledImg, usePhoto, usePhotoUrl } from './Hero.jsx';
import { ALL, COVER_PHOTO, KIND, noOf } from '../data.js';
import { useWalk } from '../walk.jsx';
import { useNav } from '../nav.jsx';

// ================= いちばん上：スタンプラリーの台紙 =================
// 17 か所ぶんの空の丸。カードで「行きたい」を押すと、その丸に青いスタンプが押される。
// スタンプは、台紙が画面に見えたときに 1 つずつ「ポン」と押す（下で押して戻ってきたときにも動きが見える）。
const short = p => (p.id === 'qingdao' ? 'チンタオ 中華料理店' : p.reading.split('（')[0]);

export default function StampRally({ reduce, onPostcard, onVisible }) {
  const { walk } = useWalk();
  const { goPlace } = useNav();
  const [ph, err] = usePhoto({ gpid: COVER_PHOTO.gpid }, COVER_PHOTO.want);
  const src = usePhotoUrl(ph, 1000);
  const card = useRef(null);
  const seen = useRef(new Set());       // もう押し終わったスタンプ
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = card.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVis(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] });
    io.observe(el); return () => io.disconnect();
  }, []);
  // 台紙が見えているあいだは、下の「私の散歩」バーを隠す（台紙のボタンと重ならないように。はがきは台紙から開ける）
  useEffect(() => { onVisible?.(vis); }, [vis]);

  useEffect(() => {
    // 外したスタンプは、また押せるように忘れる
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

  const groups = ['food', 'cafe', 'spot'].map(k => [k, ALL.filter(p => p.type === k)]);
  const n = walk.filter(id => ALL.some(p => p.id === id)).length;
  const goPlaces = () => document.getElementById('sec-foodcafe')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const goBook = () => document.getElementById('sec-book')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  return (
    <section id="top" className="mx-auto max-w-[1360px] px-4 md:px-8 pt-6 md:pt-8 pb-16 md:pb-24">
      <div ref={card} className="relative bg-[#f8f4ec] border border-ink/10 shadow-paper grid md:grid-cols-[minmax(0,5fr)_1px_minmax(0,7fr)]">
        {/* 左：表紙のような面（縦書きの「寄り道」とアーチの写真） */}
        <div className="relative p-6 md:p-9 flex flex-col">
          <div className="flex items-baseline justify-between text-[10px] tracking-[.28em] font-bold">
            <span>STAMP RALLY</span>
            <span className="text-muted">2026 WINTER</span>
          </div>
          <span aria-hidden className="block h-px bg-ink mt-2" />
          <div className="mt-5 grid grid-cols-[auto_1fr] gap-6 md:gap-8 flex-1 min-h-0">
            <h1 className="font-mincho font-extrabold leading-[.95] text-[clamp(64px,7vw,104px)] [writing-mode:vertical-rl] tracking-[.06em] select-none">寄り道</h1>
            <div className="flex flex-col min-h-0">
              <figure className="relative w-full flex-1 min-h-[280px] overflow-hidden rounded-t-full bg-paper2">
                {ph && src ? <PooledImg src={src} alt="釜山外大の芝生広場" className="absolute inset-0 w-full h-full object-cover" />
                  : <span className="absolute inset-0 grid place-items-center text-muted text-[11px]">{err ? '写真を読み込めませんでした' : '写真を読み込み中…'}</span>}
              </figure>
              {ph && <p className="mt-1.5 text-[10.5px] leading-snug"><span className="font-bold">昼の芝生広場。向こうに山の稜線が続く。</span><span lang="ko" className="ko block text-muted text-[10px]">낮의 잔디광장, 그 너머로 산 능선이 이어져요.</span></p>}
              {ph && <Credit authors={ph.authors} className="mt-0.5" />}
            </div>
          </div>
          <p className="mt-5 font-mincho font-extrabold text-[clamp(20px,1.9vw,28px)] leading-snug">釜山外大から、ちょっと寄り道。</p>
          <p lang="ko" className="ko text-muted text-[13px] mt-1">부산외대에서, 잠깐 동네 한 바퀴</p>
          {/* いちばん大事な操作：タイトルのすぐ下（スマホでは 17 個のスタンプより先に見える） */}
          <button type="button" onClick={goPlaces} className="mt-4 self-start inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
            <Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
            <IconArrow className="w-5 h-5" />
          </button>
        </div>

        <div aria-hidden className="hidden md:block border-l border-dashed border-ink/25" />

        {/* 右：スタンプの台紙 */}
        <div className="relative p-6 md:p-9 flex flex-col border-t md:border-t-0 border-dashed border-ink/25">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-mincho font-extrabold text-[clamp(24px,2.3vw,32px)] leading-tight">スタンプラリー<span lang="ko" className="ko block font-sans font-bold text-muted text-[13px] mt-0.5">스탬프 랠리</span></h2>
              <p className="mt-3 text-[14px] leading-relaxed max-w-[460px]">気になる場所で「行きたい」を押すと、この台紙にスタンプが押されます。丸を押すと、その場所の紹介へ。
                <span lang="ko" className="ko block text-muted text-[12px] mt-0.5">마음에 드는 곳에서 ‘가고 싶어요’를 누르면 이 종이에 도장이 찍혀요. 동그라미를 누르면 그곳 소개로 가요.</span></p>
            </div>
            <p className="shrink-0 text-right" aria-live="polite">
              <span className="font-mincho font-extrabold text-[44px] leading-none"><span className={n ? 'text-blue' : ''}>{n}</span><span className="text-muted text-[24px]"> / {ALL.length}</span></span>
              <span className="block text-[11px] font-bold mt-1">{n === ALL.length ? '全部そろいました' : 'スタンプ'}<span lang="ko" className="ko block font-normal text-muted text-[10px]">{n === ALL.length ? '모두 모았어요' : '도장'}</span></span>
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-4">
            {groups.map(([k, list]) => (
              <div key={k}>
                <p className="flex items-center gap-1.5 text-[12px] font-bold">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: KIND[k].color }} />{KIND[k].ja} {list.length}
                  <span lang="ko" className="ko font-normal text-muted text-[11px]">{KIND[k].ko}</span>
                </p>
                <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-x-1.5 gap-y-3">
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

          <div className="mt-auto pt-6 flex flex-wrap items-center gap-x-5 gap-y-2 empty:hidden">
            {n > 0 && (
              <button type="button" onClick={onPostcard} className="inline-flex items-center gap-2 rounded-full border border-ink/25 hover:border-ink px-5 min-h-[56px]">
                <Bi ja="行きたい場所" ko="가고 싶은 곳" className="text-[14px] font-bold leading-tight text-left" subClass="text-[10.5px]" />
              </button>
            )}
            <button type="button" onClick={goBook} className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-[14px] font-bold underline underline-offset-4 decoration-ink/30 hover:decoration-ink">
              誌面で読む<span lang="ko" className="ko font-normal text-[12px] text-muted no-underline">책자로 보기</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
