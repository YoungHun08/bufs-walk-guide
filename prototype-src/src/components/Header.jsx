import Bi from './Bi.jsx';

export default function Header({ count, onWalk }) {
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-[1360px] h-[60px] md:h-[68px] px-4 md:px-8 flex items-center justify-between gap-4">
        <a href="#top" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-baseline gap-2">
          <span className="font-mincho font-extrabold text-[24px] md:text-[28px] leading-none">寄り道</span>
          <span lang="ko" className="ko text-[11px] text-muted hidden sm:inline">잠깐 동네 한 바퀴</span>
        </a>
        <nav className="flex items-center gap-1 md:gap-5">
          <button type="button" onClick={() => go('places')} className="hidden md:block px-2 py-1 text-[14px] font-bold">
            <Bi ja="街をのぞく" ko="동네 둘러보기" />
          </button>
          <button type="button" onClick={() => go('credits')} className="hidden md:block px-2 py-1 text-[14px] font-bold">
            <Bi ja="この誌面について" ko="이 사이트에 대해" />
          </button>
          <button type="button" onClick={onWalk}
            className="relative inline-flex items-center gap-2 rounded-full border border-ink/25 pl-3 pr-2 py-1 min-h-[44px] hover:border-ink">
            <Bi ja="私の散歩" ko="내 산책" className="text-[13px] font-bold leading-tight text-left" />
            <span aria-label={`${count}か所`} className={`min-w-[28px] h-[28px] rounded-full grid place-items-center text-[13px] font-bold ${count ? 'bg-blue text-white' : 'bg-paper2 text-muted'}`}>{count}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
