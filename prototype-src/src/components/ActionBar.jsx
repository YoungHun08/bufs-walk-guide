import Bi from './Bi.jsx';
import { IconMap, IconPlus, IconCheck } from './Icons.jsx';

// 「地図で見る」「散歩に追加」— どの誌面でも同じ並び・同じ位置に置く
export default function ActionBar({ place, inWalk, onToggle, onMap, compact = false }) {
  return (
    <div className={`flex gap-2 ${compact ? '' : 'pt-5 border-t border-rule'}`}>
      <button type="button" onClick={() => onMap(place.id)}
        className="flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 bg-paper px-4 hover:border-ink transition-colors">
        <IconMap className="w-5 h-5 shrink-0" />
        <Bi ja="地図で見る" ko="지도에서 보기" className="text-[14px] font-bold leading-tight text-left" />
      </button>
      <button type="button" onClick={() => onToggle(place.id)} aria-pressed={inWalk}
        className={`flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 rounded-full px-4 transition-colors ${inWalk ? 'bg-ink text-paper' : 'bg-blue text-white hover:bg-blue-dark'}`}>
        {inWalk ? <IconCheck className="w-5 h-5 shrink-0" /> : <IconPlus className="w-5 h-5 shrink-0" />}
        <span className="flex flex-col text-left leading-tight">
          <span className="text-[14px] font-bold">{inWalk ? '散歩に追加済み' : '散歩に追加'}</span>
          <span lang="ko" className="ko text-[10px] opacity-80">{inWalk ? '산책에 담김' : '산책에 담기'}</span>
        </span>
      </button>
    </div>
  );
}
