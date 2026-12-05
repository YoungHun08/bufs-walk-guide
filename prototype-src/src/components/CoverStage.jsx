import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { hasWebGL } from '../hooks.js';
import { loadImage, fontsReady, drawCover, drawInner, drawHelloPage } from './textures.js';

// 3D 表紙はあとから読み込む（タイトルと表紙の絵を先に見せるため）
const Cover3D = lazy(() => import('./Cover3D.jsx'));

// ---- 2D の表紙：最初に表示し、3D が使えない・動きを減らす設定のときはこのまま使う ----
function CoverFlat({ turned, setTurned, reduce, faded }) {
  const sw = useRef(null);
  const onDown = e => { sw.current = { x: e.clientX }; };
  const onUp = e => {
    if (!sw.current) return;
    const dx = sw.current.x - e.clientX; sw.current = null;
    if (Math.abs(dx) < 8) setTurned(!turned);
    else if (dx > 40) setTurned(true);
    else if (dx < -40) setTurned(false);
  };
  return (
    <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${faded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      style={{ perspective: '1600px' }}>
      <div className="relative h-[88%] aspect-[5/7] max-w-[86%]" onPointerDown={onDown} onPointerUp={onUp} style={{ touchAction: 'pan-y' }}>
        {/* 1ページ目 */}
        <div className="absolute inset-0 bg-paper shadow-paper overflow-hidden flex flex-col">
          <img src="./illust/samgyeopsal.svg" alt="" className="placeholder-img h-1/2 w-full object-cover" />
          <div className="p-[6%] flex flex-col gap-1">
            <span className="self-start border-2 border-blue text-blue text-[11px] font-bold px-2 py-0.5">留学生のおすすめ <span className="ko font-normal">유학생 추천</span></span>
            <span lang="ko" className="ko font-extrabold text-[clamp(22px,3vw,34px)] leading-tight mt-1">헬로우 삼겹살</span>
            <span className="text-muted text-xs font-bold">ハロー サムギョプサル</span>
            <span className="font-mincho font-extrabold text-[clamp(15px,1.6vw,20px)] mt-2">通うほど、常連になれる店。</span>
          </div>
        </div>
        {/* 表紙 */}
        <button type="button" aria-label={turned ? '表紙を閉じる' : '表紙をめくる'}
          className="absolute inset-0 origin-left shadow-paper text-left cursor-pointer"
          style={{ transform: `rotateY(${turned ? -168 : 0}deg)`, transformStyle: 'preserve-3d', transition: reduce ? 'none' : 'transform 1s cubic-bezier(.65,0,.35,1)' }}>
          <span className="absolute inset-0 bg-paper overflow-hidden flex flex-col" style={{ backfaceVisibility: 'hidden' }}>
            <span className="relative block h-[74%]">
              <img src="./illust/street.svg" alt="" className="placeholder-img w-full h-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-b from-ink/55 via-transparent to-ink/20" />
              <span className="absolute left-[6%] top-[5%] text-white">
                <span className="block text-[clamp(10px,1.1vw,14px)] font-bold">釜山外大から、ちょっと寄り道。</span>
                <span lang="ko" className="ko block text-[clamp(9px,.9vw,11px)] opacity-90">부산외대에서, 잠깐 동네 한 바퀴</span>
                <span className="block font-mincho font-extrabold leading-none text-[clamp(56px,7vw,104px)] mt-1">寄り道</span>
              </span>
              <span className="absolute right-2 bottom-2 bg-paper/90 text-[10px] px-2 py-0.5 text-ink">表紙の写真は差し替え用</span>
            </span>
            <span className="flex-1 flex flex-col justify-center pl-[9%] border-l-4 border-ink ml-[6%] my-[5%]">
              <span className="font-mincho font-extrabold text-[clamp(14px,1.6vw,20px)]">看板をたよりに歩く</span>
              <span className="text-muted text-[clamp(10px,1vw,12px)] font-bold">食堂・カフェ・名所 9か所 + 留学生の行きつけ</span>
            </span>
            <span className="absolute right-0 bottom-0 w-[17%] aspect-square bg-blue text-white flex items-end justify-end p-1.5 text-[10px] font-bold leading-tight text-right" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}>めくる</span>
          </span>
          <span className="absolute inset-0 bg-paper2" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }} />
        </button>
      </div>
    </div>
  );
}

export default function CoverStage({ turned, setTurned, reduce }) {
  const [canvases, setCanvases] = useState(null);
  const [ready3d, setReady3d] = useState(false);

  useEffect(() => {
    if (reduce || !hasWebGL()) return;
    let alive = true;
    const build = async () => {
      await fontsReady();
      const [street, hello] = await Promise.all([loadImage('./illust/street.svg'), loadImage('./illust/samgyeopsal.svg')]);
      const mk = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1434; return c; };
      const cover = mk(), inner = mk(), page = mk();
      drawCover(cover, street); drawInner(inner); drawHelloPage(page, hello);
      if (alive) setCanvases({ cover, inner, page });
    };
    const start = () => build().catch(() => {});
    const id = 'requestIdleCallback' in window ? window.requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 400);
    return () => { alive = false; if ('cancelIdleCallback' in window) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, [reduce]);

  return (
    <div className="relative w-full h-full select-none">
      <CoverFlat turned={turned} setTurned={setTurned} reduce={reduce} faded={ready3d} />
      {canvases && (
        <Suspense fallback={null}>
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready3d ? 'opacity-100' : 'opacity-0'}`}>
            <Cover3D canvases={canvases} turned={turned} onTurned={setTurned} reduce={reduce} onReady={() => setTimeout(() => setReady3d(true), 150)} />
          </div>
        </Suspense>
      )}
    </div>
  );
}
