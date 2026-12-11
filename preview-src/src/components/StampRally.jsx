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
import { useLang } from '../lang.jsx';

// ================= いちばん上：雑誌の表紙（左）＋ 今号の特集（右） =================
// スタンプは「行きたい場所」の中に移した（Walk.jsx）
// 表紙は写真を使わず、活字だけで組む（掲載してよいキャンパスの写真がないため）。
// 特集はハロー・サムギョプサル：店の外観（カカオマップのロードビュー）と、留学生の声（引用）をひとつ。
const short = p => (p.id === 'qingdao' ? 'チンタオ 中華料理店' : p.reading.split('（')[0]);

export default function StampRally({ reduce, onPostcard, onVisible }) {
  const { goPlace } = useNav();
  const { lang } = useLang();
  const t = (ja, ko) => (lang === 'ko' ? ko : ja);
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
          {/* 看板の文字：外の写真を読み込まなくても、いつも同じ形で見える（実際の看板の文字を活字で写したもの） */}
          <figure className="m-0 mt-4">
            <div aria-label={t('ハロー・サムギョプサルの看板の文字', '헬로우 삼겹살 간판 글자')} role="img"
              className="relative grid place-items-center bg-[#3a3d42] border-[6px] border-[#ece9e2] outline outline-1 outline-ink/20 shadow-[0_14px_30px_-14px_rgba(0,0,0,.55)] px-4 py-[clamp(18px,2.6vw,34px)] md:py-[clamp(36px,5vw,72px)]">
              <span lang="ko" className="ko font-extrabold text-white tracking-[.14em] leading-none text-[clamp(30px,4.6vw,64px)] whitespace-nowrap">{HELLO.sign.replace(' ', '')}</span>
            </div>
            <figcaption className="mt-1.5 text-[11px] text-muted">{t('店の看板の文字（現地ではこの文字を探してください）', '가게 간판 글자')}</figcaption>
          </figure>
          <h2 id="feature-title" className="m-0 mt-5">
            <span className="block text-[11px] font-bold text-blue">No.{noOf(HELLO)} · {t('留学生の行きつけ', '유학생 단골집')}</span>
            <span className="block font-mincho font-extrabold text-[clamp(26px,2.6vw,36px)] leading-tight mt-0.5">{lang === 'ko' ? HELLO.sign : HELLO.reading}</span>
            {lang === 'ja' && <span className="block text-[13px] font-bold mt-0.5"><span className="text-muted font-normal text-[12px] mr-1">看板</span><span lang="ko" className="ko">{HELLO.sign}</span></span>}
          </h2>
          {/* インタビューの要約（引用ではないので「」は付けない） */}
          <div className="mt-4 pl-3 border-l-2 border-blue">
            <p className="font-mincho font-extrabold text-[clamp(17px,1.6vw,22px)] leading-[1.6]">{t('サムギョプサルがおいしくて、留学生が何度も通ったお店。', '삼겹살이 맛있어서 유학생이 여러 번 찾은 곳.')}</p>
            <p className="text-[11px] text-muted mt-1">{t('釜山外大の日本人留学生へのインタビューより（要約）', '부산외대 일본인 유학생 인터뷰에서 (요약)')}</p>
          </div>
          <button type="button" onClick={() => goPlace(HELLO.id)} className="mt-5 md:mt-auto self-start inline-flex items-center gap-3 rounded-full border-2 border-ink pl-5 pr-4 min-h-[52px] hover:bg-ink hover:text-paper transition-colors">
            <Bi ja="この店を見る" ko="이 가게 보기" className="text-[15px] font-bold leading-tight text-left" />
            <IconArrow className="w-5 h-5" />
          </button>
        </article>
      </div>

    </section>
  );
}
