import { useCallback, useEffect, useRef } from 'react';
import { IconLeft, IconRight } from './components/Icons.jsx';
import { useLang } from './lang.jsx';

// =====================================================================
// 横にめくるもの（表紙の本・ごはんとカフェ・名所）で共通に使う道具
// =====================================================================

// ---------- キーボードの ← → は「いま操作しているもの」だけに効かせる ----------
//  1) 最後に触った（クリック・タップ・フォーカス）ものが、まだ画面に 3 割以上見えていればそれ
//  2) そうでなければ、画面にいちばん大きく（半分以上）見えているもの
const regs = new Set();
let active = null;
function onKey(e) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
  if (document.querySelector('[role=dialog]') || e.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
  let r = active && regs.has(active) && active.ratio > 0.3 ? active : null;
  if (!r) for (const x of regs) if (x.ratio > 0.5 && (!r || x.ratio > r.ratio)) r = x;
  if (!r) return;
  e.preventDefault();
  (e.key === 'ArrowRight' ? r.next : r.prev)();
}
if (typeof window !== 'undefined') window.addEventListener('keydown', onKey);

export function useArrowKeys(ref, prev, next) {
  const fns = useRef({ prev, next });
  fns.current = { prev, next };
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const reg = { ratio: 0, prev: () => fns.current.prev(), next: () => fns.current.next() };
    regs.add(reg);
    const io = new IntersectionObserver(([e]) => {
      // 画面より大きいものは「画面のどれだけを占めているか」で比べる
      const vis = e.intersectionRect.height;
      reg.ratio = Math.max(e.intersectionRatio, vis / window.innerHeight);
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    io.observe(el);
    const touch = () => { active = reg; };
    el.addEventListener('pointerdown', touch);
    el.addEventListener('focusin', touch);
    return () => { regs.delete(reg); if (active === reg) active = null; io.disconnect(); el.removeEventListener('pointerdown', touch); el.removeEventListener('focusin', touch); };
  }, []);
}

// ---------- 動きの曲線 ----------
export const EASE = {
  // 終わりでやわらかく止まる（お店のカード）
  outCubic: t => 1 - Math.pow(1 - t, 3),
  // 最初に大きく動き、最後はぴたりと止まる（名所の風景）
  outQuint: t => 1 - Math.pow(1 - t, 5),
  // ゆっくり動き出して、ゆっくり止まる（お店のカード）
  inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  // もう少しためて動く（名所の風景）
  inOutQuart: t => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2)
};

// ---------- 横並びのトラック（CSS スクロールスナップ）----------
//  - 指で動かすときはブラウザのスクロールそのまま（指先にすぐついてくる）
//  - ボタン・キーで動かすときだけ、決まった時間と曲線で動かす
//  - 「動作を減らす」設定のときは、すぐに切り替える
export function useTrack({ n, cur, setCur, reduce, ms = 320, ease = EASE.outCubic, onFrame }) {
  const track = useRef(null);
  const anim = useRef(null);      // { raf, to }
  const target = useRef(null);    // ボタンを続けて押したとき、行き先を積み上げる

  const cards = () => track.current?.querySelectorAll(':scope > [data-card]') || [];
  const leftOf = i => {
    const t = track.current, c = cards()[i];
    return c ? c.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft || 0) : 0;
  };
  const stop = () => {
    if (!anim.current) return;
    cancelAnimationFrame(anim.current.raf);
    anim.current = null; target.current = null;
    if (track.current) track.current.style.scrollSnapType = '';
  };

  // スクロールした位置から、いまのカードを決める（半分を越えたら次のカード）
  const pick = () => {
    const t = track.current; if (!t) return;
    const cs = cards(); if (!cs.length) return;
    const pad = parseFloat(getComputedStyle(t).paddingLeft || 0);
    let best = 0, bd = Infinity;
    cs.forEach((c, i) => { const d = Math.abs(c.offsetLeft - pad - t.scrollLeft); if (d < bd) { bd = d; best = i; } });
    if (best !== cur) setCur(best);
  };
  const raf = useRef(0);
  const onScroll = () => {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => { raf.current = 0; pick(); onFrame?.(track.current); });
  };

  const goTo = useCallback((i, { animate = true } = {}) => {
    const t = track.current; if (!t) return;
    const j = Math.max(0, Math.min(n - 1, i));
    const to = leftOf(j);
    stop();
    if (!animate || reduce || Math.abs(t.scrollLeft - to) < 1) { t.scrollLeft = to; setCur(j); onFrame?.(t); return; }
    const from = t.scrollLeft, start = performance.now();
    t.style.scrollSnapType = 'none';     // 動いている間だけ、スナップを止める
    target.current = j;
    const step = now => {
      const p = Math.min(1, (now - start) / ms);
      t.scrollLeft = from + (to - from) * ease(p);
      if (p < 1) anim.current.raf = requestAnimationFrame(step);
      else { anim.current = null; target.current = null; t.style.scrollSnapType = ''; t.scrollLeft = to; }
    };
    anim.current = { raf: requestAnimationFrame(step) };
  }, [n, reduce, ms, ease, cur]);

  const step = d => goTo((target.current ?? cur) + d);

  // 指・ホイールで触ったら、ボタンの動きはすぐやめて指に任せる
  useEffect(() => {
    const t = track.current; if (!t) return;
    const s = () => stop();
    t.addEventListener('pointerdown', s, { passive: true });
    t.addEventListener('touchstart', s, { passive: true });
    t.addEventListener('wheel', s, { passive: true });
    return () => { stop(); t.removeEventListener('pointerdown', s); t.removeEventListener('touchstart', s); t.removeEventListener('wheel', s); };
  }, []);

  // 画面の幅が変わったら、いまのカードの位置にそろえ直す
  useEffect(() => {
    const t = track.current; if (!t) return;
    let w = t.clientWidth;
    const ro = new ResizeObserver(() => { if (t.clientWidth !== w) { w = t.clientWidth; stop(); t.scrollLeft = leftOf(cur); } });
    ro.observe(t);
    return () => ro.disconnect();
  }, [cur]);

  return { track, goTo, step, onScroll, leftOf };
}

// ---------- 「01 / 05」と、前・次のボタン（ごはんとカフェ・名所で共通）----------
const pad = x => String(x).padStart(2, '0');
// next：次の場所の名前 { ja, ko }（最後の 1 枚では null → 名前を出さない）
// next：次の場所の名前（選んでいる言語の 1 つだけ）。最後の 1 枚では null
export function SlideControls({ cur, n, onPrev, onNext, onDot, prevLabel = '前へ', nextLabel = '次へ', hint = true, next = null }) {
  const { lang } = useLang();
  const touch = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  return (
    <div className="mt-4 flex items-center gap-3">
      <div className="flex items-center gap-1">
        <button type="button" onClick={onPrev} disabled={cur === 0} aria-label={prevLabel}
          className="w-11 h-11 grid place-items-center rounded-full border border-ink/20 bg-paper hover:border-ink disabled:opacity-30 disabled:hover:border-ink/20 transition-opacity"><IconLeft className="w-5 h-5" /></button>
        <span className="min-w-[72px] text-center text-[15px] font-bold tabular-nums tracking-wide" aria-live="polite" aria-atomic="true">
          {pad(cur + 1)} <span className="text-muted font-normal">/</span> {pad(n)}
        </span>
        <button type="button" onClick={onNext} disabled={cur === n - 1} aria-label={nextLabel}
          className={`${next ? 'max-md:hidden' : ''} w-11 h-11 grid place-items-center rounded-full border border-ink/20 bg-paper hover:border-ink disabled:opacity-30 disabled:hover:border-ink/20 transition-opacity`}><IconRight className="w-5 h-5" /></button>
      </div>
      {/* 次の場所の名前。スマホでは右の矢印とひとつにまとめた「次へ」ボタン（枠つき）、PC では矢印のとなりの文字 */}
      {next && (
        <button type="button" onClick={onNext} aria-label={lang === 'ko' ? `다음은 ${next.ko}` : `次は${next.ja}`}
          className="group min-w-0 max-md:flex-1 max-md:flex max-md:items-center max-md:justify-between max-md:gap-2 max-md:rounded-full max-md:border max-md:border-ink/25 max-md:bg-paper max-md:pl-4 max-md:pr-3 max-md:py-1.5 text-left leading-tight min-h-[44px] md:pr-1">
          <span className="min-w-0 block text-[13px] md:text-[14px] font-bold [word-break:keep-all] [overflow-wrap:anywhere]">{lang === 'ko' ? '다음은 ' : '次は'}<span className="font-mincho font-extrabold mx-0.5">{lang === 'ko' ? next.ko : next.ja}</span><span className="hidden md:inline-block transition-transform group-hover:translate-x-0.5">→</span></span>
          <IconRight className="md:hidden shrink-0 w-5 h-5" />
        </button>
      )}
      <span className="hidden lg:flex gap-1.5" aria-hidden>
        {Array.from({ length: n }, (_, i) => <button key={i} type="button" tabIndex={-1} onClick={() => onDot(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === cur ? 'w-6 bg-ink' : 'w-1.5 bg-ink/25'}`} />)}
      </span>
      {hint && <span className={`ml-auto shrink-0 text-[11px] text-muted text-right leading-tight ${next ? 'max-md:hidden' : ''}`}>{lang === 'ko' ? (touch ? '옆으로 밀어서 넘기기' : '← → 키로도 이동') : (touch ? '横にスワイプ' : '← → キーでも移動')}</span>}
    </div>
  );
}

// 光らせて「ここです」と知らせる
export function flash(el) {
  if (!el) return;
  el.classList.remove('yd-flash'); void el.offsetWidth; el.classList.add('yd-flash');
}
