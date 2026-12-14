import { createContext, useContext, useEffect, useState } from 'react';

// 表示する言語：日本語（はじめて来た人）か 한국어。上の切り替えボタンで選ぶ。
// 選んだ言語はブラウザに覚えておく。切り替えても、ページは読み直さず文字だけが変わる（見ていたカードや保存はそのまま）。
const KEY = 'yorimichi.lang';
const LangCtx = createContext({ lang: 'ja', setLang: () => {} });

const read = () => { try { return localStorage.getItem(KEY) === 'ko' ? 'ko' : 'ja'; } catch { return 'ja'; } };
// 最初の描画より前に決めておく（Google マップの表記の言語も、これを見て決まる）
if (typeof document !== 'undefined') document.documentElement.lang = read();

// title：ページごとのタブの題名（省くとサイトの題名）
export function LangProvider({ children, title }) {
  const [lang, setLang] = useState(read);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = title ? title[lang] : lang === 'ko' ? '부산외대에서, 잠깐 동네 한 바퀴' : '釜山外大から、ちょっと寄り道。';
    try { localStorage.setItem(KEY, lang); } catch { /* 保存できない環境ではこのページの中だけ */ }
  }, [lang]);
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}
export const useLang = () => useContext(LangCtx);
// 選んでいる言語の文を返す：t('日本語', '한국어')
export const useT = () => { const { lang } = useLang(); return (ja, ko) => (lang === 'ko' ? ko : ja); };
// 文の中で使う小さな部品
export function T({ ja, ko }) { const { lang } = useLang(); return lang === 'ko' ? ko : ja; }
// 場所の名前：日本語ではカタカナの読み、한국어では実際の看板の名前
export const placeName = (p, lang) => (lang === 'ko' ? p.sign : p.reading);

// 別のページへのリンク。いまの ?photos=on などはそのまま引き継ぐ（extra で足す）
export const pageUrl = (path, extra = {}) => {
  const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
  Object.entries(extra).forEach(([k, v]) => q.set(k, v));
  const s = q.toString();
  return path + (s ? `?${s}` : '');
};
