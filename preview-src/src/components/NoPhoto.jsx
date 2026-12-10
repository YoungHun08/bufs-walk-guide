import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { loadMaps } from '../google.js';
import { loadKakao } from '../kakao.js';
import { STYLE } from './MapSheet.jsx';
import { KIND, kindIcon } from '../data.js';
import { whenIdle } from '../busy.js';

// 写真がまだない場所の代わり。
//  - p.kv があればカカオマップのロードビュー（Google より新しい）、だめなら p.sv の Google ストリートビュー
//  - なければ、その場所を真ん中にした小さな Google マップ
// 画面に入ってから読み込む。指でなぞっても動かない（カードのスワイプをじゃましない）。
// bare：説明の札を出さない（はがきの切手など小さい枠）／ failed：写真を読み込めなかったときの代わり
// mapOnly：ロードビューがある場所でも地図を出す（小さな位置案内）
//
// 一度つくった地図・ロードビューは取っておき、同じ場所がもう一度出たら同じものを付け替える
// （本をめくるとページの入れ物が変わるので、毎回つくり直すと灰色の画面が一瞬見えてチカチカする）
const pool = new Map();   // key → { node, kind, inst, busy }

// kvView：ロードビューの向き・広さをこの枠だけ変える（例：縦長の切手）
export default function NoPhoto({ p, small = false, bare = false, failed = false, mapOnly = false, kvView = null, chipTop = false }) {
  const box = useRef(null);
  const target = useRef(null);
  const key = `${p.id}|${small ? 's' : ''}${bare ? 'b' : ''}${failed ? 'f' : ''}${mapOnly ? 'm' : ''}${kvView ? `v${kvView.pan}` : ''}`;
  const free = () => { const e = pool.get(key); return e && !e.busy ? e : null; };
  const [state, setState] = useState(() => (free() ? 'ok' : 'idle')); // idle | ok | err
  const [kind, setKind] = useState(() => free()?.kind ?? null);       // 'kv' | 'sv' | 'map'
  const mine = useRef(null);

  // 取っておいたものがあれば、画面に出る前に付け替える
  useLayoutEffect(() => {
    const e = free();
    if (!e || !target.current) return;
    e.busy = true; mine.current = e;
    target.current.appendChild(e.node);
    setKind(e.kind); setState('ok');
    requestAnimationFrame(() => { try { e.kind === 'kv' ? e.inst.relayout() : e.inst.setCenter?.(e.inst.getCenter()); } catch {} });
    return () => { e.busy = false; e.node.remove(); mine.current = null; };
  }, [key]);

  useEffect(() => {
    const el = box.current; if (!el || mine.current) return;
    let alive = true;
    // 新しくつくる入れ物（あとで付け替えられるように、プールに登録する）
    const make = (kindName, build) => {
      const node = document.createElement('div');
      node.style.cssText = 'position:absolute;inset:0';
      target.current.appendChild(node);
      const inst = build(node);
      node.__view = inst;   // 確認用（向きの調整）
      const e = { node, kind: kindName, inst, busy: true };
      if (!pool.has(key)) pool.set(key, e);
      mine.current = e;
      setKind(kindName); setState('ok');
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const google = () => loadMaps().then(g => {
        if (!alive || !target.current) return;
        if (p.sv && !failed && !mapOnly) {
          make('sv', node => new g.StreetViewPanorama(node, {
            pano: p.sv.pano, pov: { heading: p.sv.heading ?? 0, pitch: p.sv.pitch ?? 0 }, zoom: 0,
            disableDefaultUI: true, clickToGo: false, linksControl: false, scrollwheel: false,
            showRoadLabels: false, motionTracking: false, motionTrackingControl: false
          }));
        } else {
          make('map', node => new g.Map(node, {
            center: { lat: p.lat, lng: p.lng }, zoom: bare ? 15 : small ? 16 : 17, styles: STYLE,
            disableDefaultUI: true, gestureHandling: 'none', keyboardShortcuts: false, clickableIcons: false
          }));
        }
      }).catch(() => alive && setState('err'));
      whenIdle(() => { if (!alive) return;
      if (p.kv && !failed && !mapOnly) {
        loadKakao().then(k => {
          if (!alive || !target.current) return;
          make('kv', node => {
            const rv = new k.maps.Roadview(node);
            rv.setPanoId(p.kv.pano, new k.maps.LatLng(p.kv.lat, p.kv.lng));
            const v = kvView ? { ...p.kv, ...kvView } : p.kv;
            k.maps.event.addListener(rv, 'init', () => rv.setViewpoint({ pan: v.pan ?? 0, tilt: v.tilt ?? 0, zoom: v.zoom ?? 0 }));
            return rv;
          });
        }).catch(() => { if (alive) google(); });
      } else google();
      });
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => {
      alive = false; io.disconnect();
      // 自分がつくったものは捨てずにプールへ戻す
      const e = mine.current;
      if (e && pool.get(key) === e) { e.busy = false; e.node.remove(); }
      mine.current = null;
    };
  }, [key]);

  const sv = kind === 'sv' || kind === 'kv';
  return (
    <div ref={box} className="yd-kv absolute inset-0 overflow-hidden bg-[repeating-linear-gradient(135deg,#ebe4d6_0_12px,#e5ddcd_12px_24px)]">
      <div ref={target} className="absolute inset-0" />
      {/* 地図・ストリートビューを指で動かさないための覆い（下の Google 表記は押せるように空ける） */}
      {state === 'ok' && <div className="absolute inset-x-0 top-0 bottom-7 z-[5]" aria-hidden />}
      {/* 地図のときは、真ん中にピン */}
      {state === 'ok' && !sv && (
        <span aria-hidden className="absolute z-[5] left-1/2 top-1/2 -translate-x-1/2 -translate-y-full pointer-events-none">
          <span className="yd-pin" style={{ '--c': KIND[p.type].color, width: 36, height: 36 }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 18) }} />
        </span>
      )}
      {state !== 'ok' && bare && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="yd-pin" style={{ '--c': KIND[p.type].color, width: 28, height: 28, marginBottom: 0 }} dangerouslySetInnerHTML={{ __html: kindIcon(p.type, 14) }} />
        </span>
      )}
      {state !== 'ok' && !bare && (
        <span className="absolute inset-0 grid place-items-center text-center px-6">
          <span className={`${small ? 'text-[12px]' : 'text-[13px]'} font-bold text-muted leading-snug`}>{failed ? '写真を読み込めませんでした' : '写真は撮影予定'}<span lang="ko" className="ko block font-normal text-[11px]">{failed ? '사진을 불러오지 못했어요' : '사진 촬영 예정'}</span></span>
        </span>
      )}
      {/* 何を見せているかの説明 */}
      {state === 'ok' && !bare && (
        <span className={`absolute z-[5] right-2 ${chipTop === 'always' ? 'top-2' : chipTop ? 'top-11 md:top-2' : small ? 'bottom-8' : 'bottom-9'} max-w-[70%] bg-paper/95 text-ink border border-ink/20 px-2 py-1 leading-tight pointer-events-none`}>
          {kind === 'kv' ? (
            <span className="block text-[11px] font-bold">カカオマップ ロードビュー（{p.kv.date}）<span lang="ko" className="ko block font-normal text-[10px]">카카오맵 로드뷰 ({p.kv.dateKo})</span></span>
          ) : kind === 'sv' ? (
            <span className="block text-[11px] font-bold">ストリートビュー（{p.sv.date}）<span lang="ko" className="ko block font-normal text-[10px]">스트리트뷰 ({p.sv.dateKo}) · 사진 촬영 예정</span></span>
          ) : failed ? (
            <span className="block text-[11px] font-bold">写真の代わりに地図で<span lang="ko" className="ko block font-normal text-[10px]">사진 대신 지도로 보여 줘요</span></span>
          ) : (
            <span className="block text-[11px] font-bold">写真は撮影予定・場所はここ<span lang="ko" className="ko block font-normal text-[10px]">사진 촬영 예정 · 위치는 여기</span></span>
          )}
        </span>
      )}
    </div>
  );
}
