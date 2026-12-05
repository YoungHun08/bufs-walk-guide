import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import Photo from './Photo.jsx';
import ActionBar from './ActionBar.jsx';
import { IconSign } from './Icons.jsx';
import { PLACES, TYPES, byId, gmapSearch } from '../data.js';

const Pick = () => (
  <span className="inline-block border border-ink/40 text-[11px] font-bold px-2 py-0.5">制作者のおすすめ <span lang="ko" className="ko font-normal text-muted">제작자 추천</span></span>
);

function Name({ p }) {
  return (
    <div>
      <p lang="ko" className="ko font-extrabold leading-none text-[clamp(34px,4.2vw,58px)] tracking-tight">{p.sign}</p>
      <p className="mt-2 text-[14px] font-bold text-muted">{p.reading}</p>
    </div>
  );
}

function Facts({ p }) {
  return (
    <dl className="text-[13px] leading-relaxed grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
      <dt className="font-bold">住所<span lang="ko" className="ko block text-[10px] text-muted font-normal">주소</span></dt>
      <dd><span lang="ko" className="ko">{p.addr.ko}</span><span className="block text-muted text-[12px]">{p.addr.ja}</span></dd>
      <dt className="font-bold">出典<span lang="ko" className="ko block text-[10px] text-muted font-normal">출처</span></dt>
      <dd>{p.src.ja}<span lang="ko" className="ko block text-muted text-[12px]">{p.src.ko}</span></dd>
    </dl>
  );
}

// ---- 구포촌국수：料理の写真 ⇄ 看板の写真（同じ枠の中で切り替え） ----
function GupochonSpread({ p, walk, onToggle, onMap, reduce }) {
  const [sign, setSign] = useState(false);
  const signRef = useRef(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = signRef.current; if (!el) return;
    const to = sign ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)';
    if (first.current || reduce) { gsap.set(el, { clipPath: to }); first.current = false; return; }
    gsap.to(el, { clipPath: to, duration: .75, ease: 'power3.inOut' });
  }, [sign, reduce]);

  return (
    <article id="spread-gupochon" className="grid md:grid-cols-12 gap-6 md:gap-10 border-t-2 border-ink pt-6 md:pt-8 scroll-mt-24">
      <div className="md:col-span-7">
        <div className="relative aspect-[4/5] md:aspect-[4/3]">
          <Photo src={p.photos.main} shot={p.shots.main} className="absolute inset-0" />
          <div ref={signRef} className="absolute inset-0" style={{ clipPath: 'inset(0% 0% 0% 100%)' }} aria-hidden={!sign}>
            <Photo src={p.photos.sign} shot={p.shots.sign} className="absolute inset-0" />
          </div>
          <button type="button" onClick={() => setSign(!sign)} aria-pressed={sign}
            className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-paper/95 backdrop-blur pl-3 pr-4 min-h-[48px] shadow-paper hover:bg-white">
            <IconSign className="w-5 h-5" />
            <Bi ja={sign ? '料理を見る' : '看板を見る'} ko={sign ? '음식 보기' : '간판 보기'} className="text-[14px] font-bold leading-tight text-left" />
          </button>
        </div>
      </div>
      <div className="md:col-span-5 flex flex-col gap-5">
        <div className="flex items-center justify-between"><Pick /><span className="text-[12px] text-muted font-bold">No.01 · 食べる <span lang="ko" className="ko font-normal">맛집</span></span></div>
        <Name p={p} />
        <h3 className="font-mincho font-extrabold text-[clamp(20px,2vw,28px)] leading-snug">{p.title.ja}
          <span lang="ko" className="ko block font-sans font-normal text-muted text-[14px] mt-1">{p.title.ko}</span></h3>
        <p className="text-[15px] leading-[1.9]">{p.body.ja}<span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">{p.body.ko}</span></p>
        <Facts p={p} />
        <div className="mt-auto"><ActionBar place={p} inWalk={walk.includes(p.id)} onToggle={onToggle} onMap={onMap} /></div>
      </div>
    </article>
  );
}

// ---- 셀라스：見開き（左＝パン / 右＝空間） ----
function SellasSpread({ p, walk, onToggle, onMap }) {
  return (
    <article id="spread-sellas" className="grid md:grid-cols-12 gap-6 md:gap-10 border-t-2 border-ink pt-6 md:pt-8 scroll-mt-24">
      <div className="md:col-span-7">
        <div className="relative grid grid-cols-2 bg-paper2 shadow-paper aspect-[4/3]">
          {/* のど（中央の折り目） */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 z-10 bg-gradient-to-r from-transparent via-ink/15 to-transparent" />
          <div className="relative border-r border-rule">
            <Photo src={p.photos.sub} shot={p.shots.sub} className="absolute inset-0" />
            <span className="absolute left-3 top-3 text-[11px] font-bold bg-paper/90 px-2 py-0.5">パン <span lang="ko" className="ko font-normal text-muted">빵</span></span>
          </div>
          <div className="relative">
            <Photo src={p.photos.main} shot={p.shots.main} className="absolute inset-0" />
            <span className="absolute left-3 top-3 text-[11px] font-bold bg-paper/90 px-2 py-0.5">空間 <span lang="ko" className="ko font-normal text-muted">공간</span></span>
          </div>
        </div>
      </div>
      <div className="md:col-span-5 flex flex-col gap-5">
        <div className="flex items-center justify-between"><Pick /><span className="text-[12px] text-muted font-bold">No.02 · カフェ <span lang="ko" className="ko font-normal">카페</span></span></div>
        <Name p={p} />
        <h3 className="font-mincho font-extrabold text-[clamp(20px,2vw,28px)] leading-snug">{p.title.ja}
          <span lang="ko" className="ko block font-sans font-normal text-muted text-[14px] mt-1">{p.title.ko}</span></h3>
        <p className="text-[15px] leading-[1.9]">{p.body.ja}<span lang="ko" className="ko block text-muted text-[12.5px] leading-[1.7] mt-1">{p.body.ko}</span></p>
        <Facts p={p} />
        <div className="mt-auto"><ActionBar place={p} inWalk={walk.includes(p.id)} onToggle={onToggle} onMap={onMap} /></div>
      </div>
    </article>
  );
}

export default function Places({ walk, onToggle, onMap, reduce }) {
  const [filter, setFilter] = useState('all');
  const show = t => filter === 'all' || filter === t;
  const rest = PLACES.slice(2).filter(p => show(p.type));
  return (
    <section id="places" className="scroll-mt-16 mx-auto max-w-[1360px] px-4 md:px-8 pb-40">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <h2 className="font-mincho font-extrabold text-[clamp(28px,3.2vw,44px)] leading-tight">街をのぞく
          <span lang="ko" className="ko block font-sans font-bold text-muted text-[15px]">동네 둘러보기</span></h2>
        <div role="tablist" aria-label="種類" className="flex gap-2 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          {Object.entries(TYPES).map(([k, t]) => (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`shrink-0 rounded-full px-4 min-h-[44px] border ${filter === k ? 'bg-ink text-paper border-ink' : 'border-ink/25 hover:border-ink'}`}>
              <Bi ja={t.ja} ko={t.ko} className="text-[14px] font-bold leading-tight" subClass={`text-[10px] ${filter === k ? 'text-paper/70' : ''}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-16 md:gap-24">
        {show('food') && <GupochonSpread p={byId('gupochon')} walk={walk} onToggle={onToggle} onMap={onMap} reduce={reduce} />}
        {show('cafe') && <SellasSpread p={byId('sellas')} walk={walk} onToggle={onToggle} onMap={onMap} />}
      </div>

      {/* 残りの場所：今回は目次だけ（誌面は次の段階でつくる） */}
      {rest.length > 0 && (
        <div className="mt-20 border-t-2 border-ink pt-6">
          <h3 className="font-bold text-[15px]">次の号で誌面になる場所
            <span lang="ko" className="ko block font-normal text-muted text-[12px]">다음 단계에서 페이지로 만들 장소</span></h3>
          <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
            {rest.map(p => (
              <li key={p.id} className="flex items-center justify-between gap-3 border-b border-rule py-3">
                <span className="min-w-0">
                  <span lang="ko" className="ko font-extrabold text-[18px] block truncate">{p.sign}</span>
                  <span className="text-[12px] text-muted">{p.title.ja}</span>
                </span>
                <a href={gmapSearch(p)} target="_blank" rel="noopener" className="shrink-0 text-[12px] font-bold underline underline-offset-4 decoration-rule hover:decoration-ink">
                  住所で検索<span lang="ko" className="ko block font-normal text-muted text-[10px] no-underline">주소로 검색</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div id="credits" className="mt-20 text-[12px] text-muted leading-relaxed border-t border-rule pt-6 scroll-mt-24">
        <p>写真はすべて試作用のイラストです。実際の店の写真ではありません。本番では撮影した写真（10枚以上）と撮影者・掲載許可を記載します。</p>
        <p lang="ko" className="ko">사진은 모두 시험용 일러스트이며 실제 가게 사진이 아닙니다. 본 제작 때 직접 찍은 사진(10장 이상)과 촬영자·게재 허락을 함께 적습니다.</p>
        <p className="mt-2">価格・営業時間・移動時間は、確認できていないため載せていません。<span lang="ko" className="ko"> 가격·영업시간·이동 시간은 확인되지 않아 싣지 않았습니다.</span></p>
        <p className="mt-2">地図 © OpenStreetMap contributors</p>
      </div>
    </section>
  );
}
