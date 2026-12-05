import Bi from './Bi.jsx';
import { SECTIONS } from '../data.js';

const LINKS = [{ id: 'student', ja: '留学生の店', ko: '유학생 단골' }, ...SECTIONS, { id: 'map', ja: '地図', ko: '지도' }];

export default function Header() {
  const go = (e, id) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-[1360px] px-4 md:px-8 flex flex-col md:flex-row md:items-center md:justify-between md:h-[68px]">
        <a href="#top" onClick={e => go(e, 'top')} className="flex items-baseline gap-2 h-[52px] md:h-auto items-center">
          <span className="font-mincho font-extrabold text-[24px] md:text-[28px] leading-none">寄り道</span>
          <span lang="ko" className="ko text-[11px] text-muted">잠깐 동네 한 바퀴</span>
        </a>
        <nav aria-label="目次" className="-mx-4 px-4 md:mx-0 md:px-0 flex gap-1 md:gap-2 overflow-x-auto pb-2 md:pb-0">
          {LINKS.map(l => (
            <a key={l.id} href={`#${l.id}`} onClick={e => go(e, l.id)}
              className="shrink-0 rounded-full px-3 py-1.5 min-h-[44px] flex items-center hover:bg-paper2">
              <Bi ja={l.ja} ko={l.ko} className="text-[13px] md:text-[14px] font-bold leading-tight" subClass="text-[10px]" />
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
