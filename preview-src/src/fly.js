import gsap from 'gsap';

// 「行きたい」を押したとき、写真の小さなカードがボタンから「私の散歩」のはがきへ飛んでいく
export function flyToTray({ from, img, target, reduce, onDone }) {
  if (reduce || !from || !target) { onDone?.(); return; }
  const a = from.getBoundingClientRect();
  const card = document.createElement('div');
  card.className = 'yd-fly';
  card.style.cssText = `left:${a.left + a.width / 2 - 34}px;top:${a.top + a.height / 2 - 42}px`;
  card.innerHTML = img ? `<img src="${img}" alt="">` : '<span></span>';
  document.body.appendChild(card);
  // トレイが下から出てくる途中でも、着地点を最後に計算し直す
  const end = () => {
    const b = target.getBoundingClientRect();
    return { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2) + gsap.getProperty(target.closest('[data-tray]') || target, 'y') * -1 };
  };
  const t = { p: 0 };
  const start = { x: 0, y: 0 };
  gsap.to(t, {
    p: 1, duration: 0.8, ease: 'power2.inOut',
    onUpdate: () => {
      const e = end(), p = t.p;
      const x = start.x + (e.x - start.x) * p;
      const y = start.y + (e.y - start.y) * p - Math.sin(p * Math.PI) * 140; // 弧を描く
      gsap.set(card, { x, y, rotate: -12 + 24 * p, scale: 1 - 0.55 * p });
    },
    onComplete: () => {
      gsap.to(card, { opacity: 0, scale: 0.2, duration: 0.18, onComplete: () => card.remove() });
      onDone?.();
    }
  });
}
