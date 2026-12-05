import { GOOGLE_KEY } from './config.js';

// ---------- Google マップ（Maps JavaScript API）を必要なときだけ読み込む ----------
let mapsPromise = null;
export function loadMaps() {
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);
  if (!mapsPromise) {
    mapsPromise = new Promise((resolve, reject) => {
      const cb = '__ydMapsReady';
      window[cb] = () => resolve(window.google.maps);
      window.gm_authFailure = () => reject(new Error('auth'));
      const s = document.createElement('script');
      s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&v=weekly&language=ja&region=KR&callback=${cb}&loading=async`;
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
const cache = new Map();
export function loadPhotoList(gpid) {
  if (!gpid) return Promise.resolve([]);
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
      .catch(e => { cache.delete(gpid); throw e; });
    cache.set(gpid, p);
  }
  return cache.get(gpid);
}

export const photoSrc = (ph, w = 1000) => `https://places.googleapis.com/v1/${ph.name}/media?maxWidthPx=${w}&key=${GOOGLE_KEY}`;

// 撮影者名で写真を選ぶ（見つからなければ、まだ使っていない写真を先頭から）
export function pickBy(list, names, used = new Set()) {
  for (const n of [].concat(names || [])) {
    const f = list.find(ph => !used.has(ph.name) && ph.authors.some(a => a.name === n));
    if (f) { used.add(f.name); return f; }
  }
  const f = list.find(ph => !used.has(ph.name));
  if (f) used.add(f.name);
  return f || null;
}

// Google のロゴ（Google が配布している画像を、そのまま表示する）
export const GOOGLE_LOGO = { onDark: 'https://maps.gstatic.com/mapfiles/api-3/images/google_white5.png', onLight: 'https://maps.gstatic.com/mapfiles/api-3/images/google_gray.svg' };
