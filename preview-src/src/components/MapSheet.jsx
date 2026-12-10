import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Bi from './Bi.jsx';
import { IconBack, IconExt } from './Icons.jsx';
import { ALL, STATION, KIND, kindIcon, noOf, byId, routeUrl, straight, fmt, BUFS_POINT } from '../data.js';
import { loadMaps, onMapsAuthFailure } from '../google.js';
import { nameParts } from './JaName.jsx';
import { useWalk } from '../walk.jsx';

// 地図の色を紙の誌面に合わせて落ち着かせる（Google マップの「スタイル」機能）
export const STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f1ece2' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b665c' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f6f2ea' }] },
  // お店などの Google の目印は消す（このサイトのピンと重なるため）。大学・公園の敷地と名前は残す
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.school', elementType: 'geometry', stylers: [{ color: '#e7dcc6' }] },
  { featureType: 'poi.school', elementType: 'labels.text', stylers: [{ visibility: 'on' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#dfe6cf' }] },
  { featureType: 'poi.park', elementType: 'labels.text', stylers: [{ visibility: 'on' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#fbf3df' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f3dfb2' }] },
  { featureType: 'transit.line', elementType: 'geometry', stylers: [{ color: '#c9c1b2' }] },
  { featureType: 'transit.station.bus', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfdbe2' }] }
];

// HTML で描くピン（番号と種類のアイコン）
function htmlMarkerClass(g) {
  return class extends g.OverlayView {
    constructor(pos, onClick) {
      super();
      this.pos = pos;
      this.div = document.createElement('div');
      this.div.className = 'yd-gm-marker';
      this.div.addEventListener('click', e => { e.stopPropagation(); onClick(); });
    }
    setHtml(html) { this.div.innerHTML = html; } // ※ set() は Google マップ内部で使う名前なので使わない
    onAdd() { this.getPanes().overlayMouseTarget.appendChild(this.div); }
    draw() {
      const p = this.getProjection()?.fromLatLngToDivPixel(this.pos);
      if (p) { this.div.style.left = `${p.x}px`; this.div.style.top = `${p.y}px`; }
    }
    onRemove() { this.div.remove(); }
  };
}

const pinHtml = (p, { active, order }) => {
  const size = active ? 46 : 36;
  return `<span class="yd-pin ${active ? 'is-active' : ''}" style="--c:${KIND[p.type].color};width:${size}px;height:${size}px">${kindIcon(p.type, active ? 22 : 18)}<b>${noOf(p)}</b>${order ? `<i>${order}</i>` : ''}</span>`;
};

const PAGES = new Proxy({}, { get: () => true }); // すべての場所に誌面がある

export default function MapSheet({ mode, onClose, onGoto, reduce }) {
  const { walk } = useWalk();
  const walkList = walk.map(byId).filter(Boolean);
  const [filter, setFilter] = useState(mode.walk ? 'walk' : 'all');
  const [status, setStatus] = useState('loading');
  const box = useRef(null), sheet = useRef(null);
  const st = useRef({});               // map, markers, info など
  const [selected, setSelected] = useState(mode.focusId || null);

  const visible = p => filter === 'all' || (filter === 'walk' ? walk.includes(p.id) : p.type === filter);
  // PC：下のボタンは「地図を開いたカードに戻る」ことがはっきりわかる言葉に
  const pc = typeof window !== 'undefined' && window.matchMedia('(min-width: 1100px)').matches;
  const back = mode.walk ? { ja: '行きたい場所に戻る', ko: '가고 싶은 곳으로 돌아가기' }
    : mode.focusId ? (pc ? { ja: '元のカードに戻る', ko: `이전 카드로 돌아가기 · ${byId(mode.focusId)?.sign}` } : { ja: `${byId(mode.focusId)?.reading}に戻る`, ko: `${byId(mode.focusId)?.sign}(으)로 돌아가기` })
      : { ja: '誌面に戻る', ko: '페이지로 돌아가기' };

  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    if (!reduce) gsap.from(sheet.current, { y: 40, opacity: 0, duration: 0.35, ease: 'power2.out' });
    let alive = true;
    const off = onMapsAuthFailure(() => alive && setStatus('auth'));
    loadMaps().then(g => {
      if (!alive) return;
      const map = new g.Map(box.current, {
        center: STATION, zoom: 16, styles: STYLE, clickableIcons: false,
        mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
        gestureHandling: 'greedy', zoomControlOptions: { position: g.ControlPosition.RIGHT_CENTER }
      });
      const info = new g.InfoWindow({ maxWidth: 280, pixelOffset: new g.Size(0, -48) });
      const Marker = htmlMarkerClass(g);
      const markers = {};
      ALL.forEach(p => {
        const m = new Marker(new g.LatLng(p.lat, p.lng), () => setSelected(p.id));
        markers[p.id] = m;
      });
      const station = new Marker(new g.LatLng(STATION.lat, STATION.lng), () => {});
      station.setHtml('<span class="yd-station">駅</span>');
      station.setMap(map);
      st.current = { g, map, info, markers };
      info.addListener('closeclick', () => setSelected(null));
      setStatus('ok');
    }).catch(() => alive && setStatus('error'));
    return () => { alive = false; off(); window.removeEventListener('keydown', k); };
  }, []);

  // ピンの表示・強調を更新し、選んだ場所の説明を開く
  useEffect(() => {
    const { g, map, info, markers } = st.current;
    if (!map) return;
    ALL.forEach(p => {
      const m = markers[p.id];
      const show = visible(p) || p.id === selected;
      if (show && !m.getMap()) m.setMap(map);
      if (!show && m.getMap()) m.setMap(null);
      m.setHtml(pinHtml(p, { active: p.id === selected, order: filter === 'walk' ? walk.indexOf(p.id) + 1 || null : null }));
      m.div.style.zIndex = p.id === selected ? 10 : 1;
    });
    if (selected) {
      const p = byId(selected);
      info.setContent(infoContent(p));
      info.setPosition({ lat: p.lat, lng: p.lng });
      info.open({ map, shouldFocus: false });
    } else info.close();
  }, [status, filter, selected, walk]);

  // 範囲：選んだ場所＋南山駅 ／ 表示中のピン全部
  const fitted = useRef(false);
  useEffect(() => {
    const { g, map } = st.current;
    if (!map) return;
    const pts = (mode.focusId && !fitted.current ? [byId(mode.focusId)] : ALL.filter(visible)).map(p => ({ lat: p.lat, lng: p.lng }));
    const b = new g.LatLngBounds();
    [...pts, STATION].forEach(x => b.extend(x));
    map.fitBounds(b, { top: 170, bottom: 40, left: 40, right: 40 });
    const focusFirst = mode.focusId && pts.length === 1;
    g.event.addListenerOnce(map, 'idle', () => {
      if (map.getZoom() > 17) map.setZoom(17);
      if (focusFirst) { if (map.getZoom() < 16) map.setZoom(16); map.panTo(pts[0]); map.panBy(0, -110); } // 選んだ場所を中央に
    });
    fitted.current = true;
  }, [status, filter]);

  // ピンを押したとき：重なっていそうなら近づいてから開く
  useEffect(() => {
    const { map } = st.current;
    if (!map || !selected) return;
    const p = byId(selected);
    if (map.getZoom() < 16) { map.setZoom(17); }
    map.panTo({ lat: p.lat, lng: p.lng });
    map.panBy(0, -80);
  }, [selected]);

  const infoContent = p => {
    const el = document.createElement('div');
    el.className = 'yd-pop';
    el.innerHTML = `
      <p class="yd-pop-no">No.${noOf(p)} · ${KIND[p.type].ja}${p.pick === 'student' ? ' · 留学生のおすすめ' : ''}</p>
      ${pc
        ? `<p class="yd-pop-ja">${nameParts(p.reading).map(t => `${t}<wbr>`).join('')}</p><p lang="ko" class="yd-pop-ko">${p.sign}</p>`
        : `<p lang="ko" class="yd-pop-sign">${p.sign}</p><p class="yd-pop-read">${p.reading}</p>`}
      <p class="yd-pop-title">${p.reason.ja}<span lang="ko">${p.reason.ko}</span></p>
      <p class="yd-pop-dist">${p.id === 'bufs' ? '' : `釜山外大から約${fmt(straight(p, BUFS_POINT))} · `}南山駅から約${fmt(straight(p))}<span lang="ko">직선거리 · 부산외대 ${p.id === 'bufs' ? '-' : fmt(straight(p, BUFS_POINT))} / 남산역 ${fmt(straight(p))}</span></p>`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'yd-pop-go';
    if (PAGES[p.id]) {
      btn.innerHTML = pc ? 'この場所の紹介を見る ›<span lang="ko">이 장소 소개 보기</span>'
        : p.id === mode.focusId ? 'このページに戻る ›<span lang="ko">이 페이지로 돌아가기</span>' : 'この場所のページへ ›<span lang="ko">이 장소 페이지로</span>';
      btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); onGoto(p.id); });
    } else {
      btn.disabled = true;
      btn.innerHTML = '誌面は次の段階でつくります<span lang="ko">페이지는 다음 단계에서 만들어요</span>';
    }
    el.appendChild(btn);
    return el;
  };

  const chips = [
    { k: 'all', ja: 'すべて', ko: '전체' },
    ...Object.entries(KIND).map(([k, v]) => ({ k, ja: v.ja, ko: v.ko, color: v.color })),
    ...(walkList.length ? [{ k: 'walk', ja: `行きたい場所 ${walkList.length}`, ko: '가고 싶은 곳' }] : [])
  ];

  return (
    <div className="fixed inset-0 z-[60] bg-ink/50 md:p-[3vh_3vw]" onClick={onClose}>
      <div ref={sheet} role="dialog" aria-modal="true" aria-label="地図" onClick={e => e.stopPropagation()}
        className="relative w-full h-full bg-paper md:rounded-xl overflow-hidden flex flex-col shadow-paper">
        {/* 上：種類で絞り込む（重なったピンを選びやすく） */}
        <div className="absolute left-0 right-0 top-0 z-10 p-3 pointer-events-none">
          <div className="flex gap-1.5 overflow-x-auto pointer-events-auto pb-1">
            {chips.map(c => (
              <button key={c.k} type="button" onClick={() => setFilter(c.k)} aria-pressed={filter === c.k}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 min-h-[44px] shadow-paper border ${filter === c.k ? 'bg-ink text-paper border-ink' : 'bg-paper border-ink/15'}`}>
                {c.color && <span className="w-4 h-4 rounded-full grid place-items-center" style={{ background: c.color }} dangerouslySetInnerHTML={{ __html: kindIcon(c.k, 10) }} />}
                <Bi ja={c.ja} ko={c.ko} className="text-[13px] font-bold leading-tight" subClass={`text-[10px] ${filter === c.k ? 'text-paper/70' : ''}`} />
              </button>
            ))}
          </div>
          {filter === 'walk' && <p className="mt-1 inline-block bg-paper/95 px-2 py-1 text-[11px] text-muted shadow-paper pointer-events-auto">青い数字は選んだ順です（道順ではありません）<span lang="ko" className="ko block">파란 숫자는 고른 순서예요 (길 순서 아님)</span></p>}
        </div>
        {/* 地図（Google マップのロゴと出典は地図の下端に出る。下のボタンとは重ならない） */}
        <div className="relative flex-1 min-h-0">
          <div ref={box} className="absolute inset-0" />
          {status === 'auth' && (
            <div className="absolute inset-0 z-20 grid place-items-center text-center p-6 text-[13px] text-muted bg-paper">
              <span><b className="text-ink">このページでは Google マップを表示できません</b><span lang="ko" className="ko block">이 페이지에서는 구글 지도를 표시할 수 없어요</span>
                <span className="block mt-2 text-[11px]">地図は younghun08.github.io のページでだけ表示されます。いま開いているアドレス：{location.origin}</span>
                <span lang="ko" className="ko block text-[11px]">지도는 younghun08.github.io 주소에서만 표시돼요. 지금 주소: {location.origin}</span></span>
            </div>
          )}
          {status !== 'ok' && status !== 'auth' && (
            <div className="absolute inset-0 grid place-items-center text-center p-6 text-[13px] text-muted">
              {status === 'error'
                ? <span><b className="text-ink">Google マップを読み込めませんでした</b><span lang="ko" className="ko block">구글 지도를 불러오지 못했어요</span><span className="block mt-1 text-[11px]">API キーに Maps JavaScript API が追加されているか確認してください。</span></span>
                : <span className="animate-pulse">地図を準備中…<span lang="ko" className="ko block">지도 준비 중</span></span>}
            </div>
          )}
        </div>
        {/* 下：片手で押せる「戻る」 */}
        <div className="shrink-0 flex items-center gap-2 p-3 border-t border-rule bg-paper">
          <button type="button" onClick={onClose} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-ink text-paper min-h-[56px] px-5 hover:bg-blue">
            <IconBack className="w-5 h-5" /><Bi ja={back.ja} ko={back.ko} className="text-[15px] font-bold leading-tight text-left" subClass="text-[11px] text-paper/70" />
          </button>
          {mode.walk && walkList.length > 0 && (
            <a href={routeUrl(walkList)} target="_blank" rel="noopener" className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-ink/25 min-h-[56px] px-4 hover:border-ink">
              <Bi ja="道順" ko="길 안내" className="text-[13px] font-bold leading-tight" subClass="text-[10px]" /><IconExt className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
