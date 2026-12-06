import { KAKAO_KEY } from './config.js';

// カカオマップの SDK を 1 回だけ読み込む（ロードビューを使う場所が画面に入ったときだけ）
let p = null;
export function loadKakao() {
  if (p) return p;
  p = new Promise((resolve, reject) => {
    if (window.kakao?.maps?.Roadview) return resolve(window.kakao);
    const s = document.createElement('script');
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_KEY}&autoload=false`;
    s.async = true;
    s.onload = () => window.kakao?.maps ? window.kakao.maps.load(() => resolve(window.kakao)) : reject(new Error('kakao'));
    s.onerror = () => { p = null; reject(new Error('kakao')); };
    document.head.appendChild(s);
  });
  return p;
}
