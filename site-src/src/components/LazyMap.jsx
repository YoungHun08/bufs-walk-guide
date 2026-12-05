import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// 地図はその場所が画面に近づいてから読み込む（最初の表示を軽くするため）
const MapView = lazy(() => import('./MapView.jsx'));

export default function LazyMap({ className = '', note, ...props }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '500px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`relative overflow-hidden bg-paper2 border border-rule ${className}`}>
      {near
        ? <Suspense fallback={<Loading />}><MapView {...props} /></Suspense>
        : <Loading />}
      {note && <div className="absolute left-3 top-3 z-[500] max-w-[80%] bg-paper/95 shadow-paper px-3 py-2 text-[12px] leading-snug">{note}</div>}
    </div>
  );
}

const Loading = () => (
  <div className="absolute inset-0 grid place-items-center text-[13px] text-muted">地図を準備中… <span lang="ko" className="ko">지도 준비 중</span></div>
);
