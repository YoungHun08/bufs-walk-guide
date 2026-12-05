import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Bi from './Bi.jsx';
import { IconExt } from './Icons.jsx';
import { ALL, SECTIONS, gmapSearch } from '../data.js';

// 地図はこの場所が近づいてから読み込む（最初の表示を軽くするため）
const MapView = lazy(() => import('./MapView.jsx'));

export default function MapSection() {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const groups = [{ id: 'student', ja: '留学生の行きつけ', ko: '유학생 단골집' }, ...SECTIONS];
  const listOf = g => g.id === 'student' ? ALL.filter(p => p.pick === 'student') : ALL.filter(p => p.pick !== 'student' && p.type === g.id);

  return (
    <section id="map" ref={ref} className="scroll-mt-28 mx-auto max-w-[1360px] px-4 md:px-8 pb-24">
      <header className="border-t-2 border-ink pt-5 mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-2">
        <h2 className="flex items-baseline gap-4">
          <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">05</span>
          <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">地図
            <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">지도</span></span>
        </h2>
        <p className="text-[12px] font-bold tracking-[.3em] text-muted">MAP</p>
      </header>

      <div className="grid md:grid-cols-12 gap-6 md:gap-10">
        <div className="md:col-span-7">
          <div className="relative aspect-[4/3] md:aspect-auto md:h-[560px] border border-rule bg-paper2">
            {near && (
              <Suspense fallback={<div className="absolute inset-0 grid place-items-center text-[13px] text-muted">地図を準備中… <span lang="ko" className="ko">지도 준비 중</span></div>}>
                <MapView places={ALL} />
              </Suspense>
            )}
          </div>
          <p className="mt-3 text-[12px] text-muted leading-relaxed">
            地図には、住所と地図検索の結果が一致した場所だけピンを立てます。いまは目印の南山駅だけです。
            <span lang="ko" className="ko block">주소와 지도 검색 결과가 일치한 곳만 핀을 꽂아요. 지금은 기준점인 남산역만 표시돼요.</span>
          </p>
        </div>
        <div className="md:col-span-5">
          {groups.map(g => (
            <div key={g.id} className="mb-6">
              <Bi ja={g.ja} ko={g.ko} row className="text-[14px] font-bold" subClass="text-[11px]" />
              <ul className="mt-2 border-t border-rule">
                {listOf(g).map(p => (
                  <li key={p.id} className="flex items-center justify-between gap-3 border-b border-rule py-2.5">
                    <a href={`#place-${p.id}`} className="min-w-0 hover:text-blue">
                      <span lang="ko" className="ko block font-extrabold text-[16px] truncate">{p.sign}</span>
                      <span className="block text-[11px] text-muted truncate"><span lang="ko" className="ko">{p.addr ? p.addr.ko : p.where.ko}</span></span>
                    </a>
                    <a href={gmapSearch(p)} target="_blank" rel="noopener" aria-label={`${p.sign}をGoogleマップで見る`}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-ink/25 px-3 min-h-[44px] hover:border-ink">
                      <Bi ja="地図で見る" ko="지도 보기" className="text-[12px] font-bold leading-tight" subClass="text-[10px]" />
                      <IconExt className="w-4 h-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
