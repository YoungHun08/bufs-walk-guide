import { useLang } from '../lang.jsx';

// 写真を読み込まないとき（ふだんの表示）に、白い「PHOTO」の代わりに置く紙。
// 看板の名前（韓国語）を大きく。確認ずみの言葉の説明（p.gloss）がある場所だけ、日本語のときに小さく添える。
// 写真 API には一切問い合わせない。発表用（?photos=on）で写真が読み込めたときは、これまでどおり写真を出す。
export default function PaperName({ p }) {
  const { lang } = useLang();
  const gloss = lang === 'ja' && p.gloss?.ja;
  const [word, mean] = gloss ? gloss.split('＝') : [];
  const len = [...p.sign.replace(/\s/g, '')].length;
  // 枠の幅に合わせて文字の大きさを決める（長い名前ほど小さく）
  const size = `min(${Math.min(17, 82 / Math.max(len, 3)).toFixed(1)}cqw, 104px)`;
  return (
    <div className="absolute inset-0 bg-white grid place-items-center overflow-hidden border border-ink/30" style={{ containerType: 'inline-size' }}>
      {/* 紙のふち（外の線）と、内側の細い枠。背景のベージュと見分けやすいように濃いめに */}
      <span aria-hidden className="absolute inset-3 md:inset-4 border border-ink/20 pointer-events-none" />
      <div className="relative text-center px-6">
        <p lang="ko" className="ko font-extrabold text-ink leading-none tracking-tight whitespace-nowrap" style={{ fontSize: size }}>{p.sign}</p>
        {gloss && (
          <p className="mt-[min(4cqw,22px)] inline-flex items-baseline gap-1.5 text-[13px] md:text-[15px] font-bold text-ink/75">
            <span aria-hidden className="w-5 h-px bg-blue self-center" />
            <span lang="ko" className="ko">{word}</span><span className="text-blue">＝</span><span>{mean}</span>
            <span aria-hidden className="w-5 h-px bg-blue self-center" />
          </p>
        )}
      </div>
    </div>
  );
}

// カードの説明文から、紙の上に出した言葉の説明と同じ文を外す（同じ説明を二度言わない）
export const leadWithoutGloss = (p, text, shown) => (shown && p.gloss?.from ? text.replace(p.gloss.from, '').trim() : text);
