import { useLang } from '../lang.jsx';
import { KIND } from '../data.js';

// 写真を読み込まないとき（ふだんの表示）や、ロードビューが出るまでのあいだに置く紙。
// 看板の名前（韓国語）を大きく。確認ずみの言葉の説明（p.gloss）がある場所だけ、日本語のときに小さく添える。
// 写真 API には一切問い合わせない。発表用（?photos=on）で写真が読み込めたときは、これまでどおり写真を出す。
//  stamp：「行きたい場所」の切手の中（縦長で小さい）。長い名前は言葉の切れ目で折り返す
//  frame：外の線（まわりに別の枠があるところでは出さない）
export default function PaperName({ p, stamp = false, frame = true }) {
  const { lang } = useLang();
  const gloss = lang === 'ja' && p.gloss?.ja;
  const [word, mean] = gloss ? gloss.split('＝') : [];
  const color = KIND[p.type].color;
  // 切手で折り返すときは、言葉の切れ目（スペースか signBreak）で。いちばん長い行に合わせて大きさを決める
  const lines = stamp ? (p.signBreak || p.sign.split(' ')) : [p.sign];
  const len = Math.max(...lines.map(l => [...l.replace(/\s/g, '')].length));
  // 枠の幅に合わせて文字の大きさを決める（長い名前ほど小さく）。切手は 2 行まで折り返す前提で大きめに
  const per = stamp ? Math.min(19, 80 / Math.max(len, 4)) : Math.min(17, 82 / Math.max(len, 3));
  const size = `min(${per.toFixed(1)}cqw, ${stamp ? 40 : 104}px)`;
  return (
    <div className={`absolute inset-0 bg-white grid place-items-center overflow-hidden ${frame ? 'border border-ink/30' : ''}`} style={{ containerType: 'inline-size' }}>
      {/* 紙のふち（内側の細い枠）。背景のベージュと見分けやすいように濃いめに */}
      <span aria-hidden className={`absolute border border-ink/20 pointer-events-none ${stamp ? 'inset-2' : 'inset-3 md:inset-4'}`} />
      <div className={`relative text-center ${stamp ? 'px-4' : 'px-6'}`}>
        <p lang="ko" className={`ko font-extrabold text-ink tracking-tight ${stamp ? 'leading-[1.15] [word-break:keep-all]' : 'leading-none whitespace-nowrap'}`} style={{ fontSize: size }}>{stamp ? lines.map((l, k) => <span key={k} className="block whitespace-nowrap">{l}</span>) : p.sign}</p>
        {gloss ? (
          <p className={`inline-flex items-baseline gap-1.5 font-bold text-ink/75 ${stamp ? 'mt-2 text-[11px]' : 'mt-[min(4cqw,22px)] text-[13px] md:text-[15px]'}`}>
            <span aria-hidden className="w-5 h-px bg-blue self-center" />
            <span lang="ko" className="ko">{word}</span><span className="text-blue">＝</span><span>{mean}</span>
            <span aria-hidden className="w-5 h-px bg-blue self-center" />
          </p>
        ) : (
          // 種類の色（ごはん・カフェ・名所）の短い線
          <span aria-hidden className={`block mx-auto h-[3px] rounded-full ${stamp ? 'mt-2.5 w-7' : 'mt-[min(4cqw,22px)] w-10'}`} style={{ background: color }} />
        )}
      </div>
    </div>
  );
}

// カードの説明文から、紙の上に出した言葉の説明と同じ文を外す（同じ説明を二度言わない）
export const leadWithoutGloss = (p, text, shown) => (shown && p.gloss?.from ? text.replace(p.gloss.from, '').trim() : text);
