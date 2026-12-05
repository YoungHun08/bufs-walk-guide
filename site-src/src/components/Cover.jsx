// 表紙（動かない雑誌の表紙）。めくる機能はなし。
export default function Cover() {
  return (
    <div className="relative mx-auto h-full aspect-[5/7] max-w-full">
      {/* うしろに重なるページ */}
      <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 bg-paper2 shadow-paper" />
      <span aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-[#efe9dd] shadow-paper" />
      <div className="absolute inset-0 bg-paper shadow-paper overflow-hidden flex flex-col">
        <div className="relative h-[74%]">
          <img src="./illust/street.svg" alt="" className="placeholder-img w-full h-full object-cover" draggable="false" />
          <span className="absolute inset-0 bg-gradient-to-b from-ink/55 via-transparent to-ink/20" />
          <span className="absolute left-[6%] top-[5%] text-white">
            <span className="block text-[clamp(10px,1.1vw,14px)] font-bold">釜山外大から、ちょっと寄り道。</span>
            <span lang="ko" className="ko block text-[clamp(9px,.9vw,11px)] opacity-90">부산외대에서, 잠깐 동네 한 바퀴</span>
            <span className="block font-mincho font-extrabold leading-none text-[clamp(56px,7vw,104px)] mt-1">寄り道</span>
          </span>
          <span className="absolute right-2 bottom-2 bg-paper/90 text-[10px] px-2 py-0.5 text-ink">表紙の写真は差し替え用 <span lang="ko" className="ko text-muted">교체용</span></span>
        </div>
        <div className="flex-1 flex flex-col justify-center pl-[6%] border-l-4 border-ink ml-[6%] my-[5%]">
          <span className="font-mincho font-extrabold text-[clamp(14px,1.6vw,20px)]">看板をたよりに歩く</span>
          <span className="text-muted text-[clamp(10px,1vw,12px)] font-bold">食堂・カフェ・名所 9か所 + 留学生の行きつけ</span>
          <span lang="ko" className="ko text-muted text-[clamp(9px,.85vw,11px)]">간판을 따라 걷는 9곳 + 유학생 단골집</span>
        </div>
      </div>
    </div>
  );
}
