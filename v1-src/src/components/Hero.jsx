import Cover from './Cover.jsx';
import Bi from './Bi.jsx';
import { IconArrow } from './Icons.jsx';
import { SECTIONS } from '../data.js';

export default function Hero() {
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <section id="top" className="mx-auto max-w-[1360px] px-4 md:px-8 pt-8 md:pt-12 pb-16 md:pb-24 grid md:grid-cols-12 gap-8 md:gap-10 items-center">
      <div className="md:col-span-6">
        <p className="text-[12px] font-bold tracking-[.2em] text-blue">デジタル旅行誌 · 創刊号
          <span lang="ko" className="ko block tracking-normal font-normal text-muted text-[11px]">디지털 여행 잡지 · 창간호</span>
        </p>
        <h1 className="font-mincho font-extrabold leading-[1.15] text-[clamp(34px,4.6vw,64px)] mt-3">
          釜山外大から、<br />ちょっと寄り道。
        </h1>
        <p lang="ko" className="ko text-muted text-[clamp(15px,1.4vw,19px)] mt-2">부산외대에서, 잠깐 동네 한 바퀴</p>
        <p className="mt-5 text-[15px] leading-[1.9] max-w-[30em]">
          釜山外国語大学のまわりにある食堂・カフェ・名所を、地図と韓国語の看板といっしょに紹介します。
          <span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">부산외국어대학교 주변의 식당·카페·명소를 지도, 한글 간판과 함께 소개해요.</span>
        </p>
        <div className="mt-7">
          <button type="button" onClick={() => go('student')} className="inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
            <Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
            <IconArrow className="w-5 h-5" />
          </button>
        </div>
        {/* 目次 */}
        <ol className="mt-10 border-t-2 border-ink max-w-[30em]">
          {[{ id: 'student', ja: '留学生の行きつけ', ko: '유학생 단골집', n: '1か所 · 1곳' }, ...SECTIONS.map(s => ({ ...s, n: '3か所 · 3곳' })), { id: 'map', ja: '全体の地図', ko: '전체 지도', n: '' }].map((s, i) => (
            <li key={s.id} className="border-b border-rule">
              <a href={`#${s.id}`} onClick={e => { e.preventDefault(); go(s.id); }} className="flex items-baseline gap-4 py-3 hover:text-blue">
                <span className="font-mincho font-extrabold text-[15px] w-6">{String(i + 1).padStart(2, '0')}</span>
                <Bi ja={s.ja} ko={s.ko} row className="text-[15px] font-bold flex-1" subClass="text-[12px]" />
                <span className="text-[12px] text-muted">{s.n}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <div className="md:col-span-6 h-[min(64vh,480px)] md:h-[min(80vh,700px)] -order-1 md:order-none">
        <Cover />
      </div>
    </section>
  );
}
