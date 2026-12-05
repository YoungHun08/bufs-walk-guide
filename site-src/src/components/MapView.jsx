import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { STATION } from '../data.js';

const dot = (html, cls) => L.divIcon({ className: '', html: `<span class="${cls}">${html}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] });
const stationIcon = dot('駅', 'grid place-items-center w-[34px] h-[34px] rounded-full bg-ink text-white text-[13px] font-bold border-2 border-white shadow');

function TileWatch({ onFail }) {
  const map = useMap();
  useEffect(() => {
    let errs = 0, loaded = false;
    const layer = Object.values(map._layers).find(l => l instanceof L.TileLayer);
    if (!layer) return;
    const e = () => { if (++errs >= 3 && !loaded) onFail(); };
    const ok = () => { loaded = true; };
    layer.on('tileerror', e); layer.on('tileload', ok);
    const t = setTimeout(() => { if (!loaded) onFail(); }, 8000);
    setTimeout(() => map.invalidateSize(), 50);
    return () => { layer.off('tileerror', e); layer.off('tileload', ok); clearTimeout(t); };
  }, [map]);
  return null;
}

// 確認済みの座標がある場所だけピンを立てる
export default function MapView({ places }) {
  const [failed, setFailed] = useState(false);
  const pins = places.filter(p => p.lat != null && p.lng != null);
  return (
    <div className="relative w-full h-full">
      <MapContainer center={[STATION.lat, STATION.lng]} zoom={16} scrollWheelZoom={false} className="w-full h-full">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' maxZoom={19} />
        <Marker position={[STATION.lat, STATION.lng]} icon={stationIcon}>
          <Popup><b>{STATION.name.ja}</b><br /><span lang="ko">{STATION.name.ko}</span></Popup>
        </Marker>
        {pins.map((p, i) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={dot(String(i + 1), 'grid place-items-center w-[34px] h-[34px] rounded-full bg-blue text-white text-[13px] font-bold border-2 border-white shadow')}>
            <Popup><b lang="ko">{p.sign}</b><br />{p.reading}</Popup>
          </Marker>
        ))}
        <TileWatch onFail={() => setFailed(true)} />
      </MapContainer>
      {failed && (
        <div className="absolute inset-0 z-[500] bg-paper2/95 grid place-items-center p-6 text-center">
          <div>
            <p className="font-bold text-[15px]">地図の画像を読み込めませんでした</p>
            <p lang="ko" className="ko text-muted text-[12px]">지도 이미지를 불러오지 못했어요</p>
            <p className="text-[12px] text-muted mt-2">この環境では OpenStreetMap に接続できない場合があります。右の「地図で見る」から Google マップで確認できます。</p>
          </div>
        </div>
      )}
    </div>
  );
}
