import { useLang, pageUrl } from '../lang.jsx';
import LangSwitch from './LangSwitch.jsx';
import { ALL } from '../data.js';

// インタビューのページ（interview.html）：釜山外大の日本人留学生 1 名への取材（2026年11月、日本語）。
// 回答はすべて要約（本人の言葉そのままは表紙の一文だけ）。掲載は本人の同意ずみ。
// 釜山外大から遠い場所（西面のカフェ・海雲台）は、話としては載せるが、おすすめの場所には入れていない。
const QA = [
  {
    q: { ja: '学校の近くで、いちばん好きな場所は？', ko: '학교 근처에서 가장 좋아하는 장소는?' },
    a: { ja: '南山駅の近くの「ハロー・サムギョプサル」。サムギョプサルがおいしくて何度も通ううちに、お店の方が顔を覚えてくれて、ときどきサービスもしてもらったそうです。', ko: '남산역 근처의 ‘헬로우 삼겹살’. 삼겹살이 맛있어서 여러 번 다니다 보니 사장님이 얼굴을 알아봐 주셨고, 가끔 서비스도 받았대요.' },
    place: 'hello',
  },
  {
    q: { ja: 'よく行くお店やカフェ、おすすめのメニューは？', ko: '자주 가는 가게나 카페, 추천 메뉴는?' },
    a: { ja: '勉強によく行くのは、西面駅の近くのカフェ。フィナンシェとバニララテが好きで、とくにバニララテがおすすめだそうです。', ko: '공부하러 자주 가는 곳은 서면역 근처 카페. 휘낭시에와 바닐라 라떼를 좋아하고, 특히 바닐라 라떼를 추천했어요.' },
    note: { ja: 'このサイトは釜山外大の近くを紹介するため、西面のカフェはおすすめの場所に入れていません。', ko: '이 사이트는 부산외대 근처를 소개하기 때문에, 서면의 카페는 추천 장소에 넣지 않았어요.' },
  },
  {
    q: { ja: '韓国に来て、最初に行った場所は？', ko: '한국에 와서 처음 가 본 곳은?' },
    a: { ja: '「ホホ・カムジャタン」。ここで青唐辛子を食べてみたら辛すぎて、もう二度と食べないと決めたそうです。', ko: '‘호호감자탕’. 여기서 풋고추를 먹어 봤는데 너무 매워서, 다시는 안 먹기로 했대요.' },
    place: 'hoho',
  },
  {
    q: { ja: '日本の友だちが釜山に来たら、どこに連れて行きたい？', ko: '일본 친구가 부산에 오면 데려가고 싶은 곳은?' },
    a: { ja: '海雲台（ヘウンデ）。自然が好きなので、海と山をいっしょに楽しめるところがよくて、おいしい食べ物も多いからだそうです。', ko: '해운대. 자연을 좋아해서 바다와 산을 함께 즐길 수 있는 점이 좋고, 맛있는 음식도 많아서래요.' },
    note: { ja: '釜山外大から離れているため、おすすめの場所には入れていません。', ko: '부산외대에서 멀어서 추천 장소에는 넣지 않았어요.' },
  },
  {
    q: { ja: '韓国留学を考えている日本人に、ひとこと。', ko: '한국 유학을 고민하는 일본인에게 한마디.' },
    a: { ja: '最初は韓国語がまったくわからないまま来たけれど、まわりの人が親切に韓国語を教えてくれて、友だちもすぐにできたそうです。釜山は充実した留学生活を送れるところなので、韓国留学をぜひ考えてみてほしい、とのことでした。', ko: '처음에는 한국어를 전혀 모르는 채로 왔지만, 주변 사람들이 친절하게 한국어를 알려 주고 친구도 금방 생겼대요. 부산은 알찬 유학 생활을 보낼 수 있는 곳이니 한국 유학을 꼭 생각해 보라고 했어요.' },
  },
];

export default function Interview() {
  const { lang } = useLang();
  const t = (ja, ko) => (lang === 'ko' ? ko : ja);
  return (
    <>
    {/* 上の帯：サイトに戻る ・ 言語の切り替え */}
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-rule">
      <div className="mx-auto max-w-[1360px] h-[60px] md:h-[68px] px-3 sm:px-4 md:px-8 flex items-center justify-between gap-3">
        <a href={pageUrl('./')} className="shrink-0 font-mincho font-extrabold text-[22px] sm:text-[24px] md:text-[28px] leading-none">寄り道</a>
        <nav className="flex items-center gap-1.5 whitespace-nowrap">
          <a href={pageUrl('./')} className="hidden sm:inline-flex items-center px-2.5 min-h-[44px] rounded-full hover:bg-paper2 text-[13px] font-bold">{t('← 街をのぞく', '← 동네 둘러보기')}</a>
          <LangSwitch />
        </nav>
      </div>
    </header>
    <main id="interview" className="mx-auto max-w-[1360px] px-4 md:px-8 pt-10 md:pt-14 pb-20 md:pb-28" aria-labelledby="interview-title">
      <header className="border-t-2 border-ink pt-5 mb-10 md:mb-14 flex items-end justify-between gap-2">
        <h1 id="interview-title" className="flex items-baseline gap-4">
          <span className="font-mincho font-extrabold text-[clamp(30px,3.6vw,52px)] leading-tight">{t('留学生に聞く', '유학생에게 묻다')}</span>
        </h1>
        <p className="text-[12px] font-bold tracking-[.3em] text-muted">INTERVIEW</p>
      </header>

      {/* いちばん大事な一言（本人の言葉そのまま。表紙と同じ一文） */}
      <figure className="mb-12 md:mb-16 grid md:grid-cols-12 gap-4 md:gap-10 items-end">
        <blockquote lang="ja" className="md:col-span-9 font-mincho font-extrabold text-[clamp(28px,3.4vw,50px)] leading-[1.35] tracking-tight [text-wrap:balance]">
          <span className="text-blue">“</span>サムギョプサルがおいしくて、<br className="hidden md:block" />何度も通いました。<span className="text-blue">”</span>
        </blockquote>
        <figcaption className="md:col-span-3 text-[12.5px] text-muted leading-relaxed md:pb-3">
          {t('— 釜山外大の日本人留学生。この一文だけは、ご本人の言葉そのままです。', '— 부산외대 일본인 유학생. 이 한 문장만은 본인이 한 말 그대로예요.')}
        </figcaption>
      </figure>
      <div className="grid md:grid-cols-12 gap-8 md:gap-10">
        {/* 左：だれに、いつ、どこで、何語で */}
        <aside className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <p className="font-mincho font-extrabold text-[clamp(22px,2.2vw,30px)] leading-snug">
              {t(<>釜山外大で学ぶ、<br />日本人留学生に<br className="md:hidden" />聞きました。</>, <>부산외대에서 공부하는<br />일본인 유학생에게 물었어요.</>)}
            </p>
            <span aria-hidden className="block w-10 h-[3px] bg-blue mt-5" />
            <dl className="mt-6 grid grid-cols-[auto,1fr] gap-x-5 gap-y-2.5 text-[13.5px] leading-snug">
              <dt className="text-muted">{t('お話を聞いた人', '인터뷰한 사람')}</dt>
              <dd className="font-bold">{t('釜山外国語大学の日本人留学生（1名）', '부산외국어대학교 일본인 유학생 (1명)')}</dd>
              <dt className="text-muted">{t('いつ', '언제')}</dt>
              <dd className="font-bold">{t('2026年11月', '2026년 11월')}</dd>
              <dt className="text-muted">{t('どこで', '어디서')}</dt>
              <dd className="font-bold">{t('釜山外大のキャンパス', '부산외대 캠퍼스')}</dd>
              <dt className="text-muted">{t('ことば', '언어')}</dt>
              <dd className="font-bold">{t('日本語', '일본어')}</dd>
            </dl>
            <p className="mt-6 text-[12px] text-muted leading-relaxed">
              {t('上の一文のほかは、回答を要約して紹介しています。このサイトへの掲載について、ご本人の同意を得ています。',
                 '위의 한 문장 말고는 답변을 요약해서 소개했어요. 이 사이트에 싣는 것은 본인 동의를 받았어요.')}
            </p>
          </div>
        </aside>

        {/* 右：5 つの質問と答え */}
        <ol className="md:col-span-8 md:border-l md:border-ink/15 md:pl-10">
          {QA.map((x, i) => (
            <li key={i} className={`grid grid-cols-[auto,1fr] gap-x-4 md:gap-x-6 py-6 md:py-7 ${i ? 'border-t border-dashed border-ink/20' : 'pt-0 md:pt-0'}`}>
              <span aria-hidden className="font-mincho font-extrabold text-blue text-[30px] md:text-[38px] leading-none tabular-nums">Q{i + 1}</span>
              <div className="min-w-0">
                <h3 className="font-bold text-[15px] md:text-[16px] leading-snug pt-1">{t(x.q.ja, x.q.ko)}</h3>
                <p className="mt-3 font-mincho font-bold text-[16px] md:text-[18px] leading-[1.85] text-ink [text-wrap:pretty]">{t(x.a.ja, x.a.ko)}</p>
                {x.note && <p className="mt-3 inline-block text-[12px] text-muted leading-snug border-l-2 border-ink/20 pl-2.5">{t(x.note.ja, x.note.ko)}</p>}
                {x.place && (
                  <a href={pageUrl('./', { place: x.place })} className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-blue underline underline-offset-4 decoration-blue/40 hover:decoration-blue">
                    {t('この店のカードを見る', '이 가게 카드 보기')}<span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      {/* 最後：サイトへ */}
      <div className="mt-14 md:mt-20 pt-8 border-t border-dashed border-ink/25 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mincho font-bold text-[16px] md:text-[18px]">{t(`この話から、${ALL.length} か所の寄り道が生まれました。`, `이 이야기에서 ${ALL.length}곳의 寄り道가 시작됐어요.`)}</p>
        <a href={pageUrl('./')} className="inline-flex items-center gap-2 rounded-full bg-ink text-paper min-h-[52px] px-6 text-[14px] font-bold hover:bg-blue">{t('街をのぞく', '동네 둘러보기')}<span aria-hidden>→</span></a>
      </div>
    </main>
    </>
  );
}
