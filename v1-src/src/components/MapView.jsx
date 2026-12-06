import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ALL, STATION, KIND, kindIcon, gmapSearch } from '../data.js';
import { loadPhotos } from '../googlePhotos.js';

// ピンの番号はサイト全体で共通（No.01 = 헬로우 삼겹살 …）
const numberOf = p => ALL.indexOf(p) + 1;

// ピン：種類の色＋アイコン、右上に番号。そのページの場所は大きく、青い輪で囲む
const pinIcon = (p, active) => {
  const n = String(numberOf(p)).padStart(2, '0');
  const size = active ? 46 : 36;
  return L.divIcon({
    className: '',
    html: `<span class="yd-pin ${active ? 'is-active' : ''}" style="--c:${KIND[p.type].color};width:${size}px;height:${size}px">${kindIcon(p.type, active ? 22 : 18)}<b>${n}</b></span>`,
    iconSize: [size, size + 10], iconAnchor: [size / 2, size + 10], popupAnchor: [0, -size - 6]
  });
};

// 凡例
function Legend() {
  return (
    <div className="absolute left-2 bottom-2 z-[450] flex flex-wrap gap-x-3 gap-y-1 bg-paper/95 shadow-paper px-2.5 py-1.5 text-[11px] font-bold pointer-events-none">
      {Object.entries(KIND).map(([k, v]) => (
        <span key={k} className="inline-flex items-center gap-1">
          <span className="w-4 h-4 rounded-full grid place-items-center" style={{ background: v.color }} dangerouslySetInnerHTML={{ __html: kindIcon(k, 11) }} />
          {v.ja}<span lang="ko" className="ko font-normal text-muted text-[10px]">{v.ko}</span>
        </span>
      ))}
      <span className="inline-flex items-center gap-1"><span className="w-4 h-4 rounded-[3px] border-2 border-ink bg-white grid place-items-center text-[8px] leading-none">駅</span>南山駅<span lang="ko" className="ko font-normal text-muted text-[10px]">남산역</span></span>
    </div>
  );
}

const stationIcon = L.divIcon({ className: '', html: '<span class="yd-station">駅</span>', iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] });

// 押したボタンがすぐ消えると、Leaflet がそのクリックを「地図をクリックした」と判断して説明を閉じてしまう。
// そのためクリックが地図へ伝わらないように止め、表示の切り替えは少しあとに行う。
function PhotoButton({ onPress }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const h = e => { e.preventDefault(); e.stopPropagation(); setTimeout(onPress, 0); };
    el.addEventListener('click', h);
    return () => el.removeEventListener('click', h);
  }, [onPress]);
  return <button ref={ref} type="button" className="yd-pop-photobtn">写真を見る<span lang="ko">사진 보기 · Google マップ</span></button>;
}

// Google マップの写真（ピンを押したときに読み込む。最初から開いている説明では「写真を見る」ボタン）
function PhotoStrip({ p, auto, onSize }) {
  const [state, setState] = useState(auto ? 'loading' : 'idle');
  const [photos, setPhotos] = useState([]);
  const start = () => setState('loading');
  useEffect(() => {
    if (auto && state === 'idle') setState('loading');
  }, [auto]);
  useEffect(() => {
    if (state !== 'loading') return;
    let alive = true;
    loadPhotos(p.gpid).then(ph => { if (alive) { setPhotos(ph); setState(ph.length ? 'done' : 'none'); } })
      .catch(() => alive && setState('error'));
    return () => { alive = false; };
  }, [state, p.gpid]);
  useEffect(() => { onSize?.(); }, [state]);
  if (!p.gpid) return p.mapLink ? (
    <a className="yd-pop-more" href={p.mapLink.url} target="_blank" rel="noopener">写真は{p.mapLink.ja.replace('で見る', '')}で見る ›<span lang="ko">사진은 {p.mapLink.ko.replace('에서 보기', '')}에서</span></a>
  ) : null;
  if (state === 'idle') return <PhotoButton onPress={start} />;
  if (state === 'loading') return <p className="yd-pop-photomsg">写真を読み込み中… <span lang="ko">사진 불러오는 중</span></p>;
  if (state === 'error') return <p className="yd-pop-photomsg">写真を読み込めませんでした <span lang="ko">사진을 불러오지 못했어요</span></p>;
  if (state === 'none') return <p className="yd-pop-photomsg">写真がありません <span lang="ko">사진이 없어요</span></p>;
  const names = [...new Map(photos.flatMap(ph => ph.authors).map(a => [a.name, a])).values()];
  return (
    <div className="yd-pop-photos">
      <div className="yd-pop-strip">
        {photos.map((ph, i) => <img key={i} src={ph.src} alt="" loading="lazy" onLoad={onSize} />)}
      </div>
      <p className="yd-pop-credit">
        写真: {names.map((a, i) => <span key={a.name}>{i ? ', ' : ''}{a.uri ? <a href={a.uri} target="_blank" rel="noopener">{a.name}</a> : a.name}</span>)}
        <span className="yd-pop-g"> · Google マップ</span>
      </p>
      <a className="yd-pop-more" href={gmapSearch(p)} target="_blank" rel="noopener">Googleマップでもっと見る ›<span lang="ko">구글 지도에서 더 보기</span></a>
    </div>
  );
}

function PopupBody({ p, full, auto, onSize }) {
  return (
    <div className="yd-pop">
      <p className="yd-pop-no">No.{String(numberOf(p)).padStart(2, '0')}{p.pick === 'student' ? ' · 留学生のおすすめ' : ''}</p>
      <p lang="ko" className="yd-pop-sign">{p.sign}</p>
      <p className="yd-pop-read">{p.reading}</p>
      <p className="yd-pop-title">{p.title.ja}<span lang="ko">{p.title.ko}</span></p>
      {full && <p className="yd-pop-body">{p.body.ja}<span lang="ko">{p.body.ko}</span></p>}
      {p.addr && <p lang="ko" className="yd-pop-addr">{p.addr.ko}</p>}
      {p.approx && <p className="yd-pop-addr">地図の位置は代表地点です · 대표 지점</p>}
      <PhotoStrip p={p} auto={auto} onSize={onSize} />
      {full && <a className="yd-pop-link" href={`#place-${p.id}`}>この場所のページへ ›<span lang="ko">페이지로 이동</span></a>}
    </div>
  );
}

// 地図の範囲を決める。
//  - 1か所のページ：その場所のピンを横の中央・少し下に置き、上に説明が開く余白をつくる（南山駅もなるべく入る縮尺）
//  - 全体の地図：すべてのピンと南山駅が入るように
function Fit({ points, focus }) {
  const map = useMap();
  useEffect(() => {
    const b = L.latLngBounds(points);
    if (focus) {
      const size = map.getSize();
      const z = Math.min(17, map.getBoundsZoom(b, false, L.point(120, 300)));
      const pt = map.project([focus.lat, focus.lng], z).subtract([0, size.y * 0.24]);
      map.setView(map.unproject(pt, z), z, { animate: false });
    } else {
      map.fitBounds(b, { padding: [40, 40], maxZoom: 17, animate: false });
    }
    setTimeout(() => map.invalidateSize(), 60);
  }, [map]);
  return null;
}

function TileWatch({ onFail }) {
  const map = useMap();
  useEffect(() => {
    let errs = 0, loaded = false;
    const layer = Object.values(map._layers).find(l => l instanceof L.TileLayer);
    if (!layer) return;
    const e = () => { if (++errs >= 3 && !loaded) onFail(); };
    const ok = () => { loaded = true; };
    layer.on('tileerror', e); layer.on('tileload', ok);
    const t = setTimeout(() => { if (!loaded) onFail(); }, 9000);
    return () => { layer.off('tileerror', e); layer.off('tileload', ok); clearTimeout(t); };
  }, [map]);
  return null;
}

function PlaceMarker({ p, active, open, full }) {
  const ref = useRef(null);
  const popRef = useRef(null);
  const [clicked, setClicked] = useState(false); // 人がピンを押したら写真を自動で読み込む
  useEffect(() => { if (open && ref.current) setTimeout(() => ref.current?.openPopup(), 120); }, [open]);
  const resize = () => setTimeout(() => { const pp = popRef.current; if (!pp || !pp._map) return; pp.update(); pp._adjustPan?.(); }, 0);
  return (
    <Marker ref={ref} position={[p.lat, p.lng]} icon={pinIcon(p, active)} zIndexOffset={active ? 1000 : 0}
      eventHandlers={{ click: () => setClicked(true) }}>
      <Popup ref={popRef} maxWidth={280} minWidth={220} autoPan>
        <PopupBody p={p} full={full} auto={clicked} onSize={resize} />
      </Popup>
    </Marker>
  );
}

/**
 * places: ピンを立てる場所。focusId: そのページの場所（ピンを強調し、説明を最初から開く）
 */
export default function MapView({ places, focusId = null, full = false }) {
  const [failed, setFailed] = useState(false);
  const pins = places.filter(p => p.lat != null);
  const focus = pins.find(p => p.id === focusId);
  const points = [[STATION.lat, STATION.lng], ...(focus ? [[focus.lat, focus.lng]] : pins.map(p => [p.lat, p.lng]))];
  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  return (
    <div className="relative w-full h-full">
      <MapContainer center={[STATION.lat, STATION.lng]} zoom={16} scrollWheelZoom={false} dragging={!touch} tap={false}
        zoomControl={false} className="w-full h-full">
        <ZoomControl position="bottomright" />
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
        <Fit points={points} focus={focus} />
        <Marker position={[STATION.lat, STATION.lng]} icon={stationIcon}>
          <Popup><b>{STATION.name.ja}</b><br /><span lang="ko">{STATION.name.ko}</span></Popup>
        </Marker>
        {pins.map(p => (
          <PlaceMarker key={p.id} p={p} active={p.id === focusId} open={p.id === focusId} full={full} />
        ))}
        <TileWatch onFail={() => setFailed(true)} />
      </MapContainer>
      <Legend />
      {failed && (
        <div className="absolute inset-x-0 bottom-0 z-[500] bg-paper/95 border-t border-rule p-3 text-center text-[12px]">
          <b>地図の画像を読み込めませんでした</b> <span lang="ko" className="ko text-muted">지도 이미지를 불러오지 못했어요</span>
          <span className="block text-muted">ピンと説明は表示されています。「Googleマップで見る」からも確認できます。</span>
        </div>
      )}
    </div>
  );
}
