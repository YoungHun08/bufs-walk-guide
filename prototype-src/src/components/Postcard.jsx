import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import { IconX, IconExt, IconArrow } from './Icons.jsx';
import { byId, gmapRoute } from '../data.js';

export default function Postcard({ walk, onClose, reduce }) {
  const card = useRef(null);
  const list = walk.map(byId);
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    card.current?.focus();
    if (!reduce) gsap.from(card.current, { y: 40, rotate: -2, opacity: 0, duration: .55, ease: 'power3.out' });
    return () => window.removeEventListener('keydown', k);
  }, []);

  // 項目の途中で改行しないよう、ひとつずつ inline-block にする
  const chain = (key, cls = '') => list.map((p, i) => (
    <span key={p.id} className={`inline-block ${cls}`}>{p.postcard[key]}{i < list.length - 1 && <span className="mx-2 text-muted">→</span>}</span>
  ));

  return (
    <div className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-sm flex items-end md:items-center justify-center p-3 md:p-8" onClick={onClose}>
      <div ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-label="私の散歩カード"
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-[980px] max-h-[92vh] overflow-y-auto bg-paper shadow-paper outline-none">
        <button type="button" onClick={onClose} aria-label="閉じる" className="absolute right-3 top-3 z-10 w-11 h-11 grid place-items-center rounded-full bg-paper/90 hover:bg-paper2"><IconX className="w-5 h-5" /></button>
        <div className="grid md:grid-cols-[1fr_1px_320px]">
          {/* 左：写真と順番 */}
          <div className="p-5 md:p-8">
            <p className="text-[12px] font-bold tracking-[.2em] text-blue">POSTCARD · 寄り道
              <span lang="ko" className="ko block tracking-normal font-normal text-muted text-[11px]">나의 산책 엽서</span></p>
            <p className="font-mincho font-extrabold text-[clamp(20px,2.6vw,32px)] leading-snug mt-3 pr-10">{chain('ja')}</p>
            <p lang="ko" className="ko text-muted text-[14px] mt-1">{chain('ko')}</p>
            <ol className="mt-6 grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(list.length, 3)}, minmax(0,1fr))` }}>
              {list.map((p, i) => (
                <li key={p.id} className="relative">
                  <div className="relative aspect-[4/5] bg-paper2 overflow-hidden">
                    <img src={p.photos?.main || './illust/street.svg'} alt="" className="placeholder-img w-full h-full object-cover" />
                    <span className="absolute left-2 top-2 w-8 h-8 rounded-full bg-blue text-white grid place-items-center font-bold text-[14px]">{i + 1}</span>
                    <span className="absolute right-1.5 bottom-1.5 bg-paper/90 text-[9px] px-1.5 py-0.5">差し替え用 · 교체용</span>
                  </div>
                  <p className="mt-2 text-[13px] font-bold leading-snug">{p.postcard.ja}</p>
                  <p lang="ko" className="ko font-extrabold text-[17px] leading-tight">{p.sign}</p>
                  <p className="text-[11px] text-muted">{p.reading}</p>
                  {i < list.length - 1 && <IconArrow className="hidden md:block absolute -right-[11px] top-[38%] w-4 h-4 text-muted" />}
                </li>
              ))}
            </ol>
          </div>
          <div className="hidden md:block bg-rule" />
          {/* 右：はがきの宛名面 */}
          <div className="p-5 md:p-8 border-t md:border-t-0 border-rule flex flex-col gap-4">
            <div className="self-end w-[70px] h-[84px] border-2 border-dashed border-blue/60 grid place-items-center text-blue text-center leading-tight">
              <span className="font-mincho font-extrabold text-[20px]">寄<span className="block text-[9px] font-sans font-bold">BUFS</span></span>
            </div>
            <div className="text-[13px] leading-relaxed">
              <p className="font-bold">番号は「選んだ順」です</p>
              <p className="text-muted">実際に歩く道順や近さとは関係ありません。所要時間はこのサイトでは出していません。</p>
              <p lang="ko" className="ko text-muted text-[12px] mt-1">번호는 ‘고른 순서’예요. 실제로 걷는 길 순서나 거리와는 관계없고, 걸리는 시간은 이 사이트에서 표시하지 않아요.</p>
            </div>
            <div className="border-t border-rule pt-4 text-[12px] text-muted space-y-2">
              {list.map((p, i) => (
                <p key={p.id}><span className="font-bold text-ink">{i + 1}. </span><span lang="ko" className="ko">{p.addr ? p.addr.ko : '주소 확인 중'}</span></p>
              ))}
            </div>
            <a href={gmapRoute(list)} target="_blank" rel="noopener"
              className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper min-h-[52px] px-5 hover:bg-blue">
              <Bi ja="Googleマップで道順を見る" ko="구글 지도에서 길 보기" className="text-[13px] font-bold whitespace-nowrap leading-tight text-left" subClass="text-[10px] text-paper/70" />
              <IconExt className="w-4 h-4" />
            </a>
            <p className="text-[11px] text-muted -mt-2">住所で検索した道順です。順番は自由に変えて試してください。<span lang="ko" className="ko block">주소로 검색한 길 안내예요.</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
