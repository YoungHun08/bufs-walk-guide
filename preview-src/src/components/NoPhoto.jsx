import { useEffect, useRef, useState } from 'react';
import { loadMaps } from '../google.js';
import { loadKakao } from '../kakao.js';
import { STYLE } from './MapSheet.jsx';
import { KIND, kindIcon } from '../data.js';

// 写真がまだない場所の代わり。
//  - p.kv があればカカオマップのロードビュー（Google より新しい）、だめなら p.sv の Google ストリートビュー
//  - なければ、その場所を真ん中にした小さな Google マップ
// 画面に入ってから読み込む。指でなぞっても動かない（カードのスワイプをじゃましない）。
// bare：説明の札を出さない（はがきの切手など小さい枠）／ failed：写真を読み込めなかったときの代わり
// mapOnly：ロードビューがある場所でも地図を出す（小さな位置案内）
export default function NoPhoto({ p, small = false, bare = false, failed = false, mapOnly = false }) {
  const box = useRef(null);
  const target = useRef(null);
  const [state, setState] = useState('idle'); // idle | ok | err
  const [kind, setKind] = useState(null);       // 'kv' | 'sv' | 'map'

  useEffect(() => {
    const el = box.current; if (!el) return;
    let alive = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const google = () => loadMaps().then(g => {
        if (!alive || !target.current) return;
        if (p.sv && !failed && !mapOnly) {
          new g.StreetViewPanorama(target.current, {
            pano: p.sv.pano, pov: { heading: p.sv.heading ?? 0, pitch: p.sv.pitch ?? 0 }, zoom: 0,
            disableDefaultUI: true, clickToGo: false, linksControl: false, scrollwheel: false,
            showRoadLabels: false, motionTracking: false, motionTrackingControl: false
          });
          setKind('sv');
        } else {
          new g.Map(target.current, {
            center: { lat: p.lat, lng: p.lng }, zoom: bare ? 15 : small ? 16 : 17, styles: STYLE,
            disableDefaultUI: true, gestureHandling: 'none', keyboardShortcuts: false, clickableIcons: false
          });
          setKind('map');
        }
        setState('ok');
      }).catch(() => alive && setState('err'));
      if (p.kv && !failed && !mapOnly) {
        loadKakao().then(k => {
          if (!alive || !target.current) return;
          const rv = new k.maps.Roadview(target.current);
          rv.setPanoId(p.kv.pano, new k.maps.LatLng(p.kv.lat, p.kv.lng));
          k.maps.event.addListener(rv, 'init', () => rv.setViewpoint({ pan: p.kv.pan ?? 0, tilt: p.kv.tilt ?? 0, zoom: p.kv.zoom ?? 0 }));
          setKind('kv'); setState('ok');
        }).catch(() => { if (alive) google(); });
      } else google();
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, [p.id]);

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
        <span className={`absolute z-[5] right-2 ${small ? 'bottom-8' : 'bottom-9'} max-w-[70%] bg-paper/95 text-ink border border-ink/20 px-2 py-1 leading-tight pointer-events-none`}>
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
