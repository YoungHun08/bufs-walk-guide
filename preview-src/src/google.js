import { GOOGLE_KEY } from './config.js';

// ---------- Google マップ（Maps JavaScript API）を必要なときだけ読み込む ----------
let mapsPromise = null;
// キーの設定やアクセス元が原因で Google マップが使えないとき、Google はこの関数を呼ぶ
let authFailed = false;
const authListeners = new Set();
window.gm_authFailure = () => { authFailed = true; authListeners.forEach(f => f()); };
export const onMapsAuthFailure = f => { if (authFailed) f(); authListeners.add(f); return () => authListeners.delete(f); };

export function loadMaps() {
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);
  if (!mapsPromise) {
    mapsPromise = new Promise((resolve, reject) => {
      const cb = '__ydMapsReady';
      window[cb] = () => resolve(window.google.maps);
      const s = document.createElement('script');
      s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&v=weekly&language=${document.documentElement.lang === 'ko' ? 'ko' : 'ja'}&region=KR&callback=${cb}&loading=async`;
      s.async = true;
      s.onerror = () => reject(new Error('load'));
      document.head.appendChild(s);
    }).catch(e => { mapsPromise = null; throw e; });
  }
  return mapsPromise;
}

// ---------- Google マップの写真（Places API (New)）----------
//  - その場で読み込むだけで、保存しない。撮影者名（authorAttributions）を必ず一緒に出す。
//  - 同じページの中では、同じ場所を二度取りに行かない。
// 写真（Places API）を読み込むのは、アドレスの最後に ?photos=on を付けたときだけ。
// ふだん（修正の確認など）は白い紙を写真の代わりに置き、Places API へは一度も問い合わせない（発表のために回数を残す）。
export const PHOTOS_ON = typeof location !== 'undefined' && /[?&]photos=on(&|$)/.test(location.search);
const BLANK = 'data:image/svg+xml,' + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1000' viewBox='0 0 1600 1000'><rect width='1600' height='1000' fill='#fff'/>" +
  "<text x='800' y='512' text-anchor='middle' font-family='sans-serif' font-size='30' letter-spacing='8' fill='#d6d0c4'>PHOTO</text></svg>");
const BLANK_LIST = Array.from({ length: 10 }, (_, i) => ({ name: `blank-${i}`, w: 1600, h: 1000, authors: [], blank: true }));

const cache = new Map();
const done = new Map();   // 読み込みが終わった写真リスト（同期で取り出せる → 本をめくったときに写真が一瞬消えない）
export const peekPhotoList = gpid => done.get(gpid);
export function loadPhotoList(gpid) {
  if (!gpid) return Promise.resolve([]);
  if (!PHOTOS_ON) { done.set(gpid, BLANK_LIST); return Promise.resolve(BLANK_LIST); }
  if (!cache.has(gpid)) {
    const p = fetch(`https://places.googleapis.com/v1/places/${gpid}?languageCode=ko`, {
      headers: { 'X-Goog-Api-Key': GOOGLE_KEY, 'X-Goog-FieldMask': 'photos' }
    })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(j => (j.photos || []).map(ph => ({
        name: ph.name,
        w: ph.widthPx, h: ph.heightPx,
        authors: (ph.authorAttributions || []).map(a => ({ name: a.displayName, uri: a.uri }))
      })))
      .then(list => { done.set(gpid, list); return list; })
      .catch(e => { cache.delete(gpid); throw e; });
    cache.set(gpid, p);
  }
  return cache.get(gpid);
}

export const photoSrc = (ph, w = 1000) => (ph.blank ? BLANK : `https://places.googleapis.com/v1/${ph.name}/media?maxWidthPx=${w}&key=${GOOGLE_KEY}`);

// 写真の「行き先の URL」を先に聞いておく（skipHttpRedirect）。
// ふつうの URL は毎回転送（リダイレクト）されるので、同じ写真でも新しい <img> を置くたびに一瞬空になる。
// 行き先の URL ならブラウザのキャッシュからすぐ出るので、本をめくってもチカッとしない。
const urlDone = new Map(), urlWait = new Map(), keep = [];
export const peekPhotoUrl = (ph, w = 1000) => urlDone.get(`${ph.name}|${w}`);
export function resolvePhotoUrl(ph, w = 1000) {
  const k = `${ph.name}|${w}`;
  if (ph.blank) { urlDone.set(k, BLANK); return Promise.resolve(BLANK); }
  if (urlDone.has(k)) return Promise.resolve(urlDone.get(k));
  if (!urlWait.has(k)) {
    urlWait.set(k, fetch(`${photoSrc(ph, w)}&skipHttpRedirect=true`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(j => {
        const u = j.photoUri || photoSrc(ph, w);
        // 先に読み込んでデコードしておく（img を置いた瞬間に描ける）
        const im = new Image(); im.src = u; keep.push(im);
        return (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { urlDone.set(k, u); return u; });
      })
      .catch(() => { const u = photoSrc(ph, w); urlDone.set(k, u); return u; }));
  }
  return urlWait.get(k);
}

// 写真を選ぶ：{ i: 番号, a: 撮影者名 } の両方が合う写真を優先。順番が変わっていたら撮影者名で探し、
// それもなければ、まだ使っていない写真を先頭から使う。
export function pickBy(list, wants, used = new Set()) {
  for (const w of [].concat(wants || [])) {
    const want = typeof w === 'string' ? { a: w } : w;
    const at = want.i != null ? list[want.i] : null;
    if (at && !used.has(at.name) && (!want.a || at.authors.some(x => x.name === want.a))) { used.add(at.name); return at; }
    const f = want.a && list.find(ph => !used.has(ph.name) && ph.authors.some(x => x.name === want.a));
    if (f) { used.add(f.name); return f; }
  }
  const f = list.find(ph => !used.has(ph.name));
  if (f) used.add(f.name);
  return f || null;
}

// Google のロゴ（Google が配布している画像を、そのまま表示する）
export const GOOGLE_LOGO = { onDark: 'https://maps.gstatic.com/mapfiles/api-3/images/google_white5.png', onLight: 'https://maps.gstatic.com/mapfiles/api-3/images/google_gray.svg' };
