// 試作用の画像。すべて「差し替え用」と明示する（実際の店の写真のようには見せない）。
export default function Photo({ src, shot, className = '', imgClass = '', label = true, alt = '' }) {
  return (
    <figure className={`relative overflow-hidden bg-paper2 m-0 ${className}`}>
      <img src={src} alt={alt} className={`placeholder-img w-full h-full object-cover ${imgClass}`} draggable="false" />
      {label && (
        <figcaption className="absolute right-2 bottom-2 max-w-[85%] bg-paper/90 backdrop-blur px-2 py-1 text-[10px] leading-tight text-ink">
          <span className="font-bold">差し替え用イラスト</span>
          <span lang="ko" className="ko text-muted"> · 교체용</span>
          {shot && <span className="block text-muted">{shot}</span>}
        </figcaption>
      )}
    </figure>
  );
}
