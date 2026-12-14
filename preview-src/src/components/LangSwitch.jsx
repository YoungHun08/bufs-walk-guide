import { useLang } from '../lang.jsx';

// 日本語 | 한국어 の切り替え（トップとインタビューのページで共通）
export default function LangSwitch() {
  const { lang, setLang } = useLang();
  const opt = (v, label, l) => (
    <button type="button" lang={l} onClick={() => setLang(v)} aria-pressed={lang === v}
      className={`px-2.5 sm:px-3 min-h-[36px] rounded-full text-[12.5px] sm:text-[13px] font-bold transition-colors ${lang === v ? 'bg-ink text-paper' : 'text-ink/70 hover:text-ink'}`}>{label}</button>
  );
  return (
    <div role="group" aria-label="言語 / 언어" className="shrink-0 inline-flex items-center p-[3px] rounded-full border border-ink/25 bg-paper">
      {opt('ja', '日本語', 'ja')}{opt('ko', '한국어', 'ko')}
    </div>
  );
}
