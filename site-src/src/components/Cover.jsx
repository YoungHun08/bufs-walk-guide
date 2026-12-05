import { ALL } from '../data.js';

// 表紙（写真なし）：この号に出てくる看板の名前を並べた文字だけの表紙
export default function Cover() {
  return (
    <div className="relative mx-auto h-full aspect-[5/7] max-w-full">
      <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 bg-paper2 shadow-paper" />
      <span aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-[#efe9dd] shadow-paper" />
      <div className="absolute inset-0 bg-ink text-paper shadow-paper overflow-hidden flex flex-col p-[7%]">
        <div className="flex items-start justify-between">
          <span className="text-[clamp(10px,1vw,13px)] font-bold leading-snug">釜山外大から、ちょっと寄り道。
            <span lang="ko" className="ko block font-normal text-paper/60 text-[clamp(9px,.85vw,11px)]">부산외대에서, 잠깐 동네 한 바퀴</span></span>
          <span className="text-[clamp(9px,.85vw,11px)] font-bold tracking-[.2em] text-paper/60">VOL.01</span>
        </div>
        <p className="font-mincho font-extrabold leading-none text-[clamp(64px,8vw,120px)] mt-[6%]">寄り道</p>
        {/* 看板の名前 */}
        <ul aria-label="この号に出てくる場所" className="mt-auto flex flex-wrap gap-x-[4%] gap-y-[2%] content-end">
          {ALL.map((p, i) => (
            <li key={p.id} lang="ko" className={`ko font-extrabold leading-tight ${i === 0 ? 'text-blue-soft' : ''} ${p.sign.length > 6 ? 'text-[clamp(13px,1.35vw,19px)]' : 'text-[clamp(17px,1.9vw,27px)]'}`}>
              <span className="font-sans text-[.5em] font-bold text-paper/50 mr-1 align-top">{String(i + 1).padStart(2, '0')}</span>{p.sign}
            </li>
          ))}
        </ul>
        <div className="mt-[6%] pt-[4%] border-t border-paper/25 flex items-end justify-between gap-3">
          <span className="font-mincho font-extrabold text-[clamp(13px,1.4vw,18px)]">看板をたよりに歩く
            <span lang="ko" className="ko block font-sans font-normal text-paper/60 text-[clamp(9px,.85vw,11px)]">간판을 따라 걷기</span></span>
          <span className="text-[clamp(9px,.85vw,11px)] text-paper/60 text-right">食堂・カフェ・名所 9か所<br />+ 留学生の行きつけ</span>
        </div>
      </div>
    </div>
  );
}
