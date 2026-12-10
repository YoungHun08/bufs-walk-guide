// 日本語の店名・地名を、区切り（・、空白、（ の前）でだけ改行させる
// 例：「ハロー・／サムギョプサル」「イリャイリャ／（南山店）」— 単語の途中では切らない
export const nameParts = s => s.split(/(?<=[・ ])|(?=（)/);

export default function JaName({ text, className = '' }) {
  return (
    <span className={`[word-break:keep-all] [overflow-wrap:anywhere] ${className}`}>
      {nameParts(text).map((t, k) => <span key={k}>{t}<wbr /></span>)}
    </span>
  );
}
