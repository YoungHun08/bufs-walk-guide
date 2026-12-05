import { useLayoutEffect, useRef, useState } from 'react';
import { useIsMobile } from '../hooks.js';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import Bi from './Bi.jsx';
import { IconLeft, IconRight, IconX, IconCard, IconMap } from './Icons.jsx';
import { byId } from '../data.js';

gsap.registerPlugin(Flip);

// 画面下のトレイ：選んだ順に並ぶ（実際の道順ではない）
export default function WalkDock({ hidden, walk, setWalk, onCard, onMap, reduce }) {
  const listRef = useRef(null);
  const flipState = useRef(null);
  const capture = () => { if (!reduce && listRef.current) flipState.current = Flip.getState(listRef.current.children); };
  useLayoutEffect(() => {
    if (flipState.current) { Flip.from(flipState.current, { duration: .4, ease: 'power2.out', absolute: false }); flipState.current = null; }
  }, [walk]);

  const move = (i, d) => { const j = i + d; if (j < 0 || j >= walk.length) return; capture(); const n = walk.slice(); [n[i], n[j]] = [n[j], n[i]]; setWalk(n); };
  const remove = id => { capture(); setWalk(walk.filter(x => x !== id)); };
  const empty = walk.length === 0;
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const expanded = !mobile || open;

  return (
    <div role="region" aria-label="私の散歩" aria-hidden={hidden} className={`fixed z-40 inset-x-0 bottom-0 pointer-events-none transition-transform duration-500 ${hidden ? 'translate-y-[110%]' : ''}`}>
      <div className="mx-auto max-w-[1360px] px-3 md:px-8 pb-3 md:pb-5">
        <div className="pointer-events-auto bg-ink text-paper rounded-2xl shadow-paper p-3 md:p-4 flex flex-col md:flex-row md:items-center gap-3">
          {mobile ? (
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-3 text-left min-h-[44px]">
              <span className={`min-w-[32px] h-[32px] rounded-full grid place-items-center text-[14px] font-bold ${empty ? 'bg-paper/15' : 'bg-blue'}`}>{walk.length}</span>
              <span className="flex-1 min-w-0 leading-tight">
                <span className="block text-[14px] font-bold">私の散歩</span>
                <span lang="ko" className="ko block text-[11px] text-paper/60 truncate">{empty ? '내 산책 · 아직 비어 있어요' : walk.map(id => byId(id).sign).join(' → ')}</span>
              </span>
              <span className="text-[11px] text-paper/70 text-right leading-tight">{open ? '閉じる' : '並べ替え'}<span lang="ko" className="ko block text-[10px] text-paper/50">{open ? '닫기' : '순서 바꾸기'}</span></span>
            </button>
          ) : (
            <div className="shrink-0">
              <Bi ja={`私の散歩 · ${walk.length}か所`} ko={`내 산책 · ${walk.length}곳`} className="text-[14px] font-bold leading-tight" subClass="text-[11px] text-paper/60" />
            </div>
          )}
          <ol ref={listRef} className={`${expanded ? 'flex' : 'hidden'} gap-2 overflow-x-auto flex-1 min-h-[52px] items-center`}>
            {empty && <li className="text-[13px] text-paper/70 leading-tight">気になる場所を「散歩に追加」してください<span lang="ko" className="ko block text-[11px] text-paper/50">마음에 드는 곳을 ‘산책에 담기’ 해 주세요</span></li>}
            {walk.map((id, i) => {
              const p = byId(id);
              return (
                <li key={id} data-flip-id={id} className="shrink-0 flex items-center gap-1 bg-paper text-ink rounded-full pl-1 pr-1 h-[48px]">
                  <span className="w-[30px] h-[30px] rounded-full bg-blue text-white grid place-items-center text-[13px] font-bold">{i + 1}</span>
                  <span className="px-1.5 leading-tight">
                    <span lang="ko" className="ko block text-[14px] font-extrabold">{p.sign}</span>
                    <span className="block text-[10px] text-muted max-w-[9em] truncate">{p.postcard.ja}</span>
                  </span>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${p.sign}を前へ`} className="w-[32px] h-[40px] grid place-items-center rounded-full disabled:opacity-25 hover:bg-paper2"><IconLeft className="w-4 h-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === walk.length - 1} aria-label={`${p.sign}を後ろへ`} className="w-[32px] h-[40px] grid place-items-center rounded-full disabled:opacity-25 hover:bg-paper2"><IconRight className="w-4 h-4" /></button>
                  <button type="button" onClick={() => remove(id)} aria-label={`${p.sign}を外す`} className="w-[32px] h-[40px] grid place-items-center rounded-full hover:bg-paper2"><IconX className="w-4 h-4" /></button>
                </li>
              );
            })}
          </ol>
          <div className="flex gap-2 shrink-0">
            <button type="button" onClick={onMap} className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-full border border-paper/30 px-4 min-h-[48px] hover:border-paper">
              <IconMap className="w-5 h-5" />
              <Bi ja="私の散歩地図" ko="내 산책 지도" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px] text-paper/60" />
            </button>
            <button type="button" onClick={onCard} disabled={empty} className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-full bg-blue px-4 min-h-[48px] hover:bg-blue-dark disabled:opacity-40 disabled:cursor-not-allowed">
              <IconCard className="w-5 h-5" />
              <Bi ja="散歩カードを見る" ko="산책 카드 보기" className="text-[13px] font-bold leading-tight text-left" subClass="text-[10px] text-white/70" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
