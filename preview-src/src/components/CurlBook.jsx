import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';

// =====================================================================
// 本物の紙のようにめくれる見開き（PC）
//  - ライブラリ「page-flip」（MIT）が、紙の曲がり・裏の陰・下に落ちる影を描く
//  - ページの中身は React で描き、ライブラリには「入れ物」だけを渡す（createPortal）
//    → 中のボタン・写真・地図は、これまでと同じ部品のまま
//  - 角をつまんで引っぱってもめくれる。ボタン・キー・クリックでもめくれる
// =====================================================================
export default function CurlBook({ pages, renderPage, startPage, onFlip, onReady, reduce }) {
  const box = useRef(null);
  const flipRef = useRef(onFlip);
  flipRef.current = onFlip;

  // ページごとの入れ物（ライブラリが位置・形を動かす）
  const nodes = useMemo(() => pages.map((id, i) => {
    const d = document.createElement('div');
    d.className = `yd-pf-page ${i % 2 ? 'is-right' : 'is-left'}`;
    return d;
  }), [pages.join('|')]);

  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const w = Math.floor(el.clientWidth / 2), h = Math.floor(el.clientHeight);
    const inner = document.createElement('div');
    el.appendChild(inner);
    const pf = new PageFlip(inner, {
      width: w, height: h, size: 'fixed', autoSize: false,
      startPage, showCover: false, usePortrait: false,
      flippingTime: reduce ? 1 : 1000,            // 表紙と同じくらいの 1 秒
      drawShadow: !reduce, maxShadowOpacity: 0.45,
      showPageCorners: !reduce,                    // 角にマウスを乗せると、ページの角が少しめくれる
      mobileScrollSupport: false,
      useMouseEvents: true, clickEventForward: true, disableFlipByClick: false
    });
    pf.loadFromHTML(nodes);
    pf.on('flip', e => flipRef.current?.(e.data));
    onReady?.(pf);
    return () => { onReady?.(null); try { pf.destroy(); } catch { inner.remove(); } };
  }, [nodes]);

  return (
    <div ref={box} className="yd-curlbook absolute inset-0">
      {nodes.map((n, i) => createPortal(
        <>
          {renderPage(pages[i], i)}
          {/* 見開きの真ん中（のど）の影 */}
          <span aria-hidden className={i % 2 ? 'yd-gutter-r' : 'yd-gutter-l'} />
        </>, n, pages[i]))}
    </div>
  );
}
