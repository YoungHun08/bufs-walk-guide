// 表紙・ページの「印刷面」を canvas に描く。3D 表紙のテクスチャと、2D 表紙の両方で使う。
const PAPER = '#f3eee4', INK = '#1b1a17', MUTED = '#6b665c', BLUE = '#1f4fd6';
const MINCHO = '"Shippori Mincho B1", serif';
const GOTHIC = '"Zen Kaku Gothic New", sans-serif';
const KR = '"Noto Sans KR", sans-serif';

export function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

export async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`800 80px ${MINCHO}`), document.fonts.load(`700 20px ${GOTHIC}`),
      document.fonts.load(`800 40px ${KR}`), document.fonts.load(`400 20px ${KR}`)
    ]);
  } catch (e) { /* フォントが読めなくても代わりの書体で描く */ }
}

function cover(ctx, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height);
  const iw = img.width * r, ih = img.height * r;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.filter = 'saturate(0.75)';
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  ctx.restore();
}

// 日本語は1文字ずつ、韓国語は単語ごとに折り返す
function wrap(ctx, text, maxW, byWord) {
  const units = byWord ? text.split(/(\s+)/) : [...text];
  const lines = []; let line = '';
  for (const u of units) {
    if (ctx.measureText(line + u).width > maxW && line.trim()) { lines.push(line.trim()); line = u.trimStart(); }
    else line += u;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
function para(ctx, text, x, y, maxW, lh, byWord = false) {
  wrap(ctx, text, maxW, byWord).forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return y + wrap(ctx, text, maxW, byWord).length * lh;
}
function tag(ctx, x, y, text) {
  ctx.font = `700 22px ${GOTHIC}`;
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(243,238,228,.92)'; ctx.fillRect(x - w, y - 38, w, 38);
  ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(text, x - 14, y - 12); ctx.textAlign = 'left';
}

// ---- 表紙 ----
export function drawCover(canvas, photo) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const ph = H * 0.74;
  cover(ctx, photo, 0, 0, W, ph);
  const g = ctx.createLinearGradient(0, 0, 0, ph);
  g.addColorStop(0, 'rgba(27,26,23,.55)'); g.addColorStop(.38, 'rgba(27,26,23,0)'); g.addColorStop(1, 'rgba(27,26,23,.25)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, ph);
  // 題字
  ctx.fillStyle = '#fff';
  ctx.font = `700 30px ${GOTHIC}`; ctx.fillText('釜山外大から、ちょっと寄り道。', 64, 92);
  ctx.font = `400 22px ${KR}`; ctx.fillText('부산외대에서, 잠깐 동네 한 바퀴', 64, 128);
  ctx.font = `800 ${Math.round(W * 0.27)}px ${MINCHO}`; ctx.fillText('寄り道', 52, 128 + W * 0.27);
  ctx.font = `700 22px ${GOTHIC}`; ctx.fillText('デジタル旅行誌 · 試作号', 64, 128 + W * 0.27 + 52);
  tag(ctx, W - 24, ph - 24, '表紙の写真は差し替え用');
  // 下の帯
  ctx.fillStyle = INK; ctx.fillRect(64, ph + 54, 6, 120);
  ctx.font = `800 44px ${MINCHO}`; ctx.fillText('看板をたよりに歩く', 96, ph + 100);
  ctx.font = `700 26px ${GOTHIC}`; ctx.fillStyle = MUTED; ctx.fillText('食堂・カフェ・名所 9か所 + 留学生の行きつけ', 96, ph + 146);
  ctx.font = `400 22px ${KR}`; ctx.fillText('간판을 따라 걷는 9곳 + 유학생 단골집', 96, ph + 180);
  // めくる（右下の角）
  ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(W, H - 170); ctx.lineTo(W, H); ctx.lineTo(W - 170, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 26px ${GOTHIC}`; ctx.textAlign = 'right'; ctx.fillText('めくる', W - 22, H - 46); ctx.font = `400 18px ${KR}`; ctx.fillText('넘기기', W - 22, H - 20); ctx.textAlign = 'left';
}

// ---- 表紙の裏 ----
export function drawInner(canvas) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ebe4d6'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = INK; ctx.font = `800 64px ${MINCHO}`; ctx.fillText('この号の歩き方', 80, 200);
  ctx.font = `400 26px ${KR}`; ctx.fillStyle = MUTED; ctx.fillText('이번 호를 걷는 방법', 80, 246);
  const steps = [['写真を見る', '사진 보기'], ['食堂とカフェを選ぶ', '식당과 카페 고르기'], ['地図で確かめる', '지도에서 확인하기'], ['散歩カードをつくる', '산책 카드 만들기']];
  steps.forEach(([ja, ko], i) => {
    const y = 380 + i * 170;
    ctx.fillStyle = BLUE; ctx.font = `800 72px ${MINCHO}`; ctx.fillText(String(i + 1), 80, y);
    ctx.fillStyle = INK; ctx.font = `700 40px ${GOTHIC}`; ctx.fillText(ja, 180, y - 18);
    ctx.fillStyle = MUTED; ctx.font = `400 24px ${KR}`; ctx.fillText(ko, 180, y + 18);
    ctx.fillStyle = 'rgba(27,26,23,.15)'; ctx.fillRect(80, y + 50, W - 160, 2);
  });
}

// ---- 1ページ目：留学生の行きつけ ----
export function drawHelloPage(canvas, photo) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const ph = H * 0.5;
  cover(ctx, photo, 0, 0, W, ph);
  tag(ctx, W - 24, ph - 24, '差し替え用イラスト');
  let y = ph + 70;
  ctx.strokeStyle = BLUE; ctx.lineWidth = 3; ctx.strokeRect(64, y - 38, 360, 52);
  ctx.fillStyle = BLUE; ctx.font = `700 26px ${GOTHIC}`; ctx.fillText('留学生のおすすめ', 84, y - 2);
  ctx.font = `400 20px ${KR}`; ctx.fillText('유학생 추천', 312, y - 2);
  y += 110;
  ctx.fillStyle = INK; ctx.font = `800 92px ${KR}`; ctx.fillText('헬로우 삼겹살', 60, y);
  ctx.fillStyle = MUTED; ctx.font = `700 30px ${GOTHIC}`; ctx.fillText('ハロー サムギョプサル', 66, y + 50);
  y += 140;
  ctx.fillStyle = INK; ctx.font = `800 50px ${MINCHO}`; ctx.fillText('通うほど、常連になれる店。', 64, y);
  ctx.fillStyle = MUTED; ctx.font = `400 24px ${KR}`; ctx.fillText('다닐수록 단골이 되는 가게.', 66, y + 40);
  ctx.fillStyle = INK; ctx.font = `400 28px ${GOTHIC}`;
  y = para(ctx, 'インタビューした日本人留学生が、大学の近くでいちばん好きだと話してくれたお店。', 64, y + 108, W - 128, 46);
  ctx.fillStyle = MUTED; ctx.font = `700 24px ${GOTHIC}`; ctx.fillText('南山駅のあたり（住所は確認中）', 64, y + 30);
  ctx.fillStyle = INK; ctx.font = `700 22px ${GOTHIC}`; ctx.textAlign = 'right'; ctx.fillText('1', W - 50, H - 40); ctx.textAlign = 'left';
}
