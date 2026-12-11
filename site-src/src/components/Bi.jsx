import { useLang } from '../lang.jsx';
// ボタンや見出しの文。選んでいる言語だけを出す（前は日本語の下に韓国語を小さく並べていた）
export default function Bi({ ja, ko, className = '' }) {
  const { lang } = useLang();
  return <span className={className} lang={lang}>{lang === 'ko' ? ko : ja}</span>;
}
