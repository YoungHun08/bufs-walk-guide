import { GOOGLE_LOGO } from '../google.js';
import { useLang } from '../lang.jsx';

// Google マップの写真のクレジット：撮影者名（リンク）＋ Google のロゴ。写真のすぐそばに出す。
export default function Credit({ authors = [], dark = false, className = '' }) {
  const { lang } = useLang();
  const uniq = [...new Map(authors.map(a => [a.name, a])).values()];
  if (!uniq.length) return null;   // 白い仮の写真（?photos=on でないとき）には出さない
  return (
    <p className={`flex items-center gap-1.5 text-[10px] leading-tight ${dark ? 'text-white/90' : 'text-muted'} ${className}`}>
      <span className="min-w-0 truncate">
        {lang === 'ko' ? '사진' : '写真'} {uniq.map((a, i) => (
          <span key={a.name}>{i ? ', ' : ''}{a.uri
            ? <a href={a.uri} target="_blank" rel="noopener" className="underline underline-offset-2">{a.name}</a>
            : a.name}</span>
        ))}
      </span>
      <img src={dark ? GOOGLE_LOGO.onDark : GOOGLE_LOGO.onLight} alt="Google" className="h-[13px] w-auto shrink-0" />
    </p>
  );
}
