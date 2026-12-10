// 日本語を大きく、韓国語を小さく、すぐ下に。サイト全体で使う。
export default function Bi({ ja, ko, className = '', subClass = 'text-[0.68em]', row = false }) {
  return (
    <span className={`${row ? 'inline-flex items-baseline gap-2' : 'flex flex-col'} ${className}`}>
      <span>{ja}</span>
      <span lang="ko" className={`ko font-normal text-muted ${subClass} leading-snug`}>{ko}</span>
    </span>
  );
}
