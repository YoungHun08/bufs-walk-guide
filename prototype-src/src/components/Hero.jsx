import CoverStage from './CoverStage.jsx';
import Bi from './Bi.jsx';
import ActionBar from './ActionBar.jsx';
import { IconArrow } from './Icons.jsx';
import { STUDENT_PICK as H } from '../data.js';

export default function Hero({ turned, setTurned, reduce, walk, onToggle, onMap }) {
  const go = () => document.getElementById('places')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  return (
    <section id="top" className="mx-auto max-w-[1360px] px-4 md:px-8 pt-6 md:pt-10 pb-12 md:pb-20 grid md:grid-cols-12 gap-6 md:gap-10 items-center">
      {/* 左：タイトル */}
      <div className="md:col-span-5 order-2 md:order-1">
        <p className="text-[12px] font-bold tracking-[.2em] text-blue">デジタル旅行誌 · 試作号
          <span lang="ko" className="ko block tracking-normal font-normal text-muted text-[11px]">디지털 여행 잡지 · 시험판</span>
        </p>
        <h1 className="font-mincho font-extrabold leading-[1.15] text-[clamp(34px,4.6vw,64px)] mt-3">
          釜山外大から、<br />ちょっと寄り道。
        </h1>
        <p lang="ko" className="ko text-muted text-[clamp(15px,1.4vw,19px)] mt-2">부산외대에서, 잠깐 동네 한 바퀴</p>
        <p className="mt-5 text-[15px] leading-[1.9] max-w-[30em]">
          気になるページを「散歩に追加」して、自分だけの半日散歩を編集する旅行誌です。
          <span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">마음에 드는 페이지를 ‘산책에 담기’로 모아, 나만의 반나절 산책을 편집하는 여행 잡지예요.</span>
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={go} className="inline-flex items-center gap-3 rounded-full bg-ink text-paper pl-6 pr-5 min-h-[56px] hover:bg-blue transition-colors">
            <Bi ja="街をのぞく" ko="동네 둘러보기" className="text-[16px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
            <IconArrow className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => setTurned(!turned)} className="inline-flex items-center rounded-full border border-ink/25 px-5 min-h-[56px] hover:border-ink">
            <Bi ja={turned ? '表紙を閉じる' : 'ページをめくる'} ko={turned ? '표지 닫기' : '표지 넘기기'} className="text-[15px] font-bold leading-tight text-left" />
          </button>
        </div>
        <p className="mt-3 text-[12px] text-muted">
          {reduce ? '表紙をタップするとページが開きます' : '表紙はドラッグ・スワイプでもめくれます'}
          <span lang="ko" className="ko block text-[11px]">{reduce ? '표지를 누르면 페이지가 열려요' : '표지를 끌거나 밀어서 넘길 수도 있어요'}</span>
        </p>
      </div>

      {/* 右：表紙 */}
      <div className="md:col-span-7 order-1 md:order-2">
        <div className="relative h-[min(62vh,520px)] md:h-[min(78vh,720px)]">
          <CoverStage turned={turned} setTurned={setTurned} reduce={reduce} />
        </div>
        {/* めくったあとの最初のページ：操作できる情報 */}
        <div aria-live="polite" className={`grid transition-all duration-500 ${turned ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden">
            <div className="bg-paper border border-rule p-4 md:p-5 flex flex-col md:flex-row md:items-end gap-4">
              <div className="flex-1">
                <span className="inline-block border-2 border-blue text-blue text-[11px] font-bold px-2 py-0.5">留学生のおすすめ <span lang="ko" className="ko font-normal">유학생 추천</span></span>
                <p className="mt-2 flex items-baseline gap-3 flex-wrap">
                  <span lang="ko" className="ko font-extrabold text-[26px] leading-none">{H.sign}</span>
                  <span className="text-[13px] text-muted font-bold">{H.reading}</span>
                </p>
                <p className="text-[13.5px] mt-2 leading-relaxed">{H.body.ja}
                  <span lang="ko" className="ko block text-muted text-[12px]">{H.body.ko}</span></p>
                <p className="text-[12px] text-muted mt-1">{H.where.ja} <span lang="ko" className="ko">· {H.where.ko}</span></p>
              </div>
              <div className="md:w-[340px]"><ActionBar place={H} inWalk={walk.includes(H.id)} onToggle={onToggle} onMap={onMap} compact /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
