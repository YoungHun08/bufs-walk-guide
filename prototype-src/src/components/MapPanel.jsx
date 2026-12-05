import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import { IconX, IconExt } from './Icons.jsx';
import { byId, gmapSearch } from '../data.js';

// 地図はあとから読み込む（最初の表示を軽くするため）
const MapView = lazy(() => import('./MapView.jsx'));

// デスクトップ＝右のドロワー / スマホ＝下からのシート
export default function MapPanel({ walk, focusId, onClose, mobile, reduce }) {
  const panel = useRef(null);
  const ids = focusId && !walk.includes(focusId) ? [focusId, ...walk] : walk;
  const list = ids.map(byId);
  const unverified = list.filter(p => p.lat == null);

  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    panel.current?.focus();
    if (!reduce) gsap.from(panel.current, mobile ? { yPercent: 100, duration: .45, ease: 'power3.out' } : { xPercent: 100, duration: .45, ease: 'power3.out' });
    return () => window.removeEventListener('keydown', k);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-ink/40" onClick={onClose}>
      <aside ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="私の散歩地図" onClick={e => e.stopPropagation()}
        className={`absolute bg-paper outline-none flex flex-col shadow-paper ${mobile ? 'inset-x-0 bottom-0 h-[86vh] rounded-t-2xl' : 'right-0 inset-y-0 w-[min(560px,92vw)]'}`}>
        {mobile && <span aria-hidden className="mx-auto mt-2 w-12 h-1.5 rounded-full bg-rule" />}
        <div className="flex items-start justify-between px-5 pt-4 pb-3">
          <Bi ja="私の散歩地図" ko="내 산책 지도" className="font-mincho font-extrabold text-[22px] leading-tight" subClass="font-sans text-[12px]" />
          <button type="button" onClick={onClose} aria-label="閉じる" className="w-11 h-11 grid place-items-center rounded-full hover:bg-paper2"><IconX className="w-5 h-5" /></button>
        </div>
        <div className="relative mx-5 h-[42%] min-h-[220px] border border-rule bg-paper2">
          <Suspense fallback={<div className="absolute inset-0 grid place-items-center text-[13px] text-muted">地図を準備中… <span lang="ko" className="ko">지도 준비 중</span></div>}>
            <MapView places={list} />
          </Suspense>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-[12px] text-muted leading-relaxed">
            地図には、住所と地図検索の結果が一致した場所だけピンを立てます。いまは南山駅だけです。
            <span lang="ko" className="ko block">주소와 지도 검색 결과가 일치한 곳만 핀을 꽂아요. 지금은 남산역만 표시돼요.</span>
          </p>
          {list.length === 0 && <p className="mt-4 text-[13px]">まだ場所が選ばれていません。<span lang="ko" className="ko block text-muted text-[12px]">아직 고른 장소가 없어요.</span></p>}
          {unverified.length > 0 && (
            <ul className="mt-4 divide-y divide-rule border-y border-rule">
              {unverified.map(p => (
                <li key={p.id} className={`flex items-center justify-between gap-3 py-3 ${p.id === focusId ? 'bg-blue-soft -mx-2 px-2' : ''}`}>
                  <span className="min-w-0">
                    <span lang="ko" className="ko block font-extrabold text-[17px]">{p.sign}</span>
                    <span className="block text-[12px] text-muted truncate">{p.addr ? p.addr.ko : '住所確認中 · 주소 확인 중'}</span>
                  </span>
                  <a href={gmapSearch(p)} target="_blank" rel="noopener" className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-ink/25 px-3 min-h-[44px] hover:border-ink">
                    <Bi ja="住所で検索" ko="주소로 검색" className="text-[12px] font-bold leading-tight" subClass="text-[10px]" />
                    <IconExt className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
