import { GOOGLE_KEY } from './config.js';

// Google マップの写真を取ってくる（Places API (New)）。
//  - 1回のページ表示で同じ場所を何度も取りに行かないよう、結果をメモリに置いておく。
//  - 写真には必ず撮影者の名前（authorAttributions）を出す。
const cache = new Map();

export function loadPhotos(gpid, count = 3) {
  if (!gpid) return Promise.resolve([]);
  if (!cache.has(gpid)) {
    const p = fetch(`https://places.googleapis.com/v1/places/${gpid}?languageCode=ko`, {
      headers: { 'X-Goog-Api-Key': GOOGLE_KEY, 'X-Goog-FieldMask': 'photos' }
    })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(j => (j.photos || []).slice(0, count).map(ph => ({
        src: `https://places.googleapis.com/v1/${ph.name}/media?maxWidthPx=480&key=${GOOGLE_KEY}`,
        authors: (ph.authorAttributions || []).map(a => ({ name: a.displayName, uri: a.uri }))
      })))
      .catch(err => { cache.delete(gpid); throw err; });
    cache.set(gpid, p);
  }
  return cache.get(gpid);
}
