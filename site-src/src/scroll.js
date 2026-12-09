// ページの縦スクロールを、ゆっくり始まってゆっくり止まる動きで目的の場所まで運ぶ。
// （ブラウザの smooth は速さを変えられず、遠いと一瞬で飛んだように見えるため、自分で動かす）
// 途中でホイールやタッチがあれば、その人の操作を優先して止める。
let running = null;

const inOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function scrollToEl(el, { offset, onDone, block = 'start' } = {}) {
  if (!el) return;
  const margin = offset ?? (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  // 動いている途中で写真が読み込まれて位置がずれても、毎回測り直して正しい所で止まる
  const getY = () => {
    const r = el.getBoundingClientRect();
    return block === 'center' ? window.scrollY + r.top - (window.innerHeight - r.height) / 2 : window.scrollY + r.top - margin;
  };
  scrollToY(getY, onDone);
}

export function scrollToY(y, onDone) {
  if (running) running.stop();
  const target = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(max, Math.round(typeof y === 'function' ? y() : y)));
  };
  const to = target();
  const from = window.scrollY;
  const dist = Math.abs(to - from);
  if (dist < 2 || reduced()) { window.scrollTo(0, to); onDone?.(); return; }
  // 距離に合わせて長さを変える：近ければ 0.55 秒、遠くても 1.2 秒まで
  const ms = Math.min(1200, 550 + dist * 0.22);
  const t0 = performance.now();
  let raf = 0;
  const stop = () => { cancelAnimationFrame(raf); off(); running = null; };
  const cancel = () => stop();
  const off = () => { window.removeEventListener('wheel', cancel); window.removeEventListener('touchstart', cancel); window.removeEventListener('keydown', cancel); };
  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('keydown', cancel);
  const tick = now => {
    const t = Math.min(1, (now - t0) / ms);
    const now2 = target();
    window.scrollTo(0, from + (now2 - from) * inOutCubic(t));
    if (t < 1) raf = requestAnimationFrame(tick);
    else { stop(); onDone?.(); }
  };
  raf = requestAnimationFrame(tick);
  running = { stop };
}

// その id の場所へ
export const scrollToId = (id, opts) => scrollToEl(document.getElementById(id), opts);
