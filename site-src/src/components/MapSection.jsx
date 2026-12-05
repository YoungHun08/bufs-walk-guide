import Bi from './Bi.jsx';
import LazyMap from './LazyMap.jsx';
import { IconExt } from './Icons.jsx';
import { ALL, SECTIONS, KIND, kindIcon, gmapSearch } from '../data.js';

// 全体の地図：10か所のピン。ピンを押すと説明が出る
export default function MapSection() {
  const groups = [{ id: 'student', ja: '留学生の行きつけ', ko: '유학생 단골집' }, ...SECTIONS];
  const listOf = g => g.id === 'student' ? ALL.filter(p => p.pick === 'student') : ALL.filter(p => p.pick !== 'student' && p.type === g.id);

  return (
    <section id="map" className="scroll-mt-28 mx-auto max-w-[1360px] px-4 md:px-8 pb-24">
      <header className="border-t-2 border-ink pt-5 mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-2">
        <h2 className="flex items-baseline gap-4">
          <span className="font-mincho font-extrabold text-blue text-[clamp(28px,3vw,40px)] leading-none">05</span>
          <span className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">全体の地図
            <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">전체 지도</span></span>
        </h2>
        <p className="text-[12px] font-bold tracking-[.3em] text-muted">MAP</p>
      </header>

      <div className="grid md:grid-cols-12 gap-6 md:gap-10">
        <div className="md:col-span-8">
          <LazyMap className="aspect-[4/5] sm:aspect-[4/3] md:aspect-auto md:h-[640px]" places={ALL} full />
          <p className="mt-3 text-[12px] text-muted leading-relaxed">
            ピンを押すと説明が出ます。番号は各ページの No. と同じです。「駅」は地下鉄1号線の南山駅です。
            <span lang="ko" className="ko block">핀을 누르면 설명이 나와요. 번호는 각 페이지의 No.와 같아요. ‘駅’은 지하철 1호선 남산역이에요.</span>
          </p>
        </div>
        <div className="md:col-span-4">
          {groups.map(g => (
            <div key={g.id} className="mb-6">
              <Bi ja={g.ja} ko={g.ko} row className="text-[14px] font-bold" subClass="text-[11px]" />
              <ul className="mt-2 border-t border-rule">
                {listOf(g).map(p => (
                  <li key={p.id} className="flex items-center justify-between gap-3 border-b border-rule py-2.5">
                    <a href={`#place-${p.id}`} className="min-w-0 flex items-center gap-3 hover:text-blue">
                      <span className="relative shrink-0 w-8 h-8 rounded-full grid place-items-center" style={p.lat != null ? { background: KIND[p.type].color } : { background: KIND[p.type].color, opacity: .45 }}
                        dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 16) + `<b class="yd-badge">${String(ALL.indexOf(p) + 1).padStart(2, '0')}</b>` }} />
                      <span className="min-w-0">
                        <span lang="ko" className="ko block font-extrabold text-[16px] truncate">{p.sign}</span>
                        <span className="block text-[11px] text-muted truncate">{p.lat != null ? p.title.ja : '位置は確認中 · 위치 확인 중'}</span>
                      </span>
                    </a>
                    <a href={gmapSearch(p)} target="_blank" rel="noopener" aria-label={`${p.sign}を${p.mapLink ? 'カカオマップ' : 'Googleマップ'}で見る`}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-ink/25 px-3 min-h-[44px] hover:border-ink">
                      <Bi ja={p.mapLink ? 'カカオマップ' : 'Googleマップ'} ko={p.mapLink ? '카카오맵' : '구글 지도'} className="text-[11px] font-bold leading-tight" subClass="text-[9px]" />
                      <IconExt className="w-3.5 h-3.5" />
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
