import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

// 雑誌の大きさ（3D空間の単位）。5:7 の縦長。
const W = 3, H = 4.2, SEG = 48;

function Magazine({ maps, turned, onTurned, reduce }) {
  const tilt = useRef(), book = useRef(), pivot = useRef();
  const prog = useRef({ v: turned ? 1 : 0 });
  const drag = useRef(null);
  const { size, gl } = useThree();

  // 表紙の形：左端を軸にしたいので、右へ W/2 ずらす
  const geo = useMemo(() => new THREE.PlaneGeometry(W, H, SEG, 1).translate(W / 2, 0, 0), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);

  const animateTo = target => {
    gsap.killTweensOf(prog.current);
    if (reduce) { prog.current.v = target; return; }
    gsap.to(prog.current, { v: target, duration: target ? 1.1 : 0.8, ease: 'power3.inOut' });
  };
  useEffect(() => { animateTo(turned ? 1 : 0); }, [turned]); // eslint-disable-line

  useFrame((state, dt) => {
    const p = prog.current.v;
    // ページをめくる：左端を軸に回し、途中で紙をしならせる
    pivot.current.rotation.y = -Math.PI * 0.97 * p;
    const bend = Math.sin(p * Math.PI);
    const pos = geo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const x0 = base[i], u = x0 / W;
      pos[i] = x0 * (1 - 0.06 * bend * u);
      pos[i + 2] = bend * 0.6 * u * u;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    // 開いたら見開き全体が中央に来るよう右へ。画面に収まる大きさに縮める
    book.current.position.x = -W / 2 + (W / 2) * p;
    const vp = state.viewport;
    const fitClosed = Math.min(1, vp.width / (W * 1.12), vp.height / (H * 1.1));
    const fitOpen = Math.min(1, vp.width / (W * 2 * 1.08), vp.height / (H * 1.1));
    const s = fitClosed + (fitOpen - fitClosed) * p;
    tilt.current.scale.setScalar(s);
    // マウスに合わせて少し傾く
    if (!reduce) {
      const k = 1 - Math.exp(-dt * 4);
      tilt.current.rotation.y += (state.pointer.x * 0.22 - tilt.current.rotation.y) * k;
      tilt.current.rotation.x += (-state.pointer.y * 0.14 - tilt.current.rotation.x) * k;
    }
  });

  // ドラッグ・スワイプでめくる。小さな動きはクリック扱い。
  const down = e => {
    e.stopPropagation();
    e.target.setPointerCapture?.(e.pointerId);
    gsap.killTweensOf(prog.current);
    drag.current = { x: e.clientX, p: prog.current.v, moved: 0 };
    gl.domElement.style.cursor = 'grabbing';
  };
  const move = e => {
    if (!drag.current) return;
    const dx = drag.current.x - e.clientX;
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
    prog.current.v = THREE.MathUtils.clamp(drag.current.p + dx / (size.width * 0.55), 0, 1);
  };
  const up = () => {
    if (!drag.current) return;
    const d = drag.current; drag.current = null;
    gl.domElement.style.cursor = 'grab';
    const target = d.moved < 6 ? (d.p > 0.5 ? 0 : 1) : (prog.current.v > 0.35 ? 1 : 0);
    animateTo(target);
    onTurned(target === 1);
  };

  const paper = '#f3eee4';
  return (
    <group ref={tilt}>
      <group ref={book} position={[-W / 2, 0, 0]}>
        {/* 雑誌の厚み */}
        <mesh position={[W / 2, 0, -0.07]}>
          <boxGeometry args={[W * 0.99, H * 0.99, 0.11]} />
          <meshStandardMaterial color="#e4dccb" roughness={0.95} />
        </mesh>
        {/* 1ページ目（留学生の行きつけ） */}
        <mesh position={[W / 2, 0, -0.012]}>
          <planeGeometry args={[W * 0.985, H * 0.985]} />
          <meshStandardMaterial map={maps.page} roughness={0.9} />
        </mesh>
        {/* 表紙（表と裏） */}
        <group ref={pivot}>
          <mesh geometry={geo} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onPointerOver={() => { gl.domElement.style.cursor = 'grab'; }} onPointerOut={() => { if (!drag.current) gl.domElement.style.cursor = 'auto'; }}>
            <meshStandardMaterial map={maps.cover} roughness={0.75} side={THREE.FrontSide} />
          </mesh>
          <mesh geometry={geo}>
            <meshStandardMaterial map={maps.inner} color={paper} roughness={0.95} side={THREE.BackSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function Cover3D({ canvases, turned, onTurned, reduce, onReady }) {
  const maps = useMemo(() => {
    const mk = (c, mirror) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      if (mirror) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; }
      return t;
    };
    return { cover: mk(canvases.cover), inner: mk(canvases.inner, true), page: mk(canvases.page) };
  }, [canvases]);

  return (
    <Canvas
      className="!absolute inset-0"
      style={{ touchAction: 'pan-y' }}
      dpr={[1, 2]}
      flat
      camera={{ position: [0, 0, 9.2], fov: 32 }}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <ambientLight intensity={2.1} />
      <directionalLight position={[3, 4, 6]} intensity={0.9} />
      <directionalLight position={[-4, -2, 3]} intensity={0.25} />
      <Magazine maps={maps} turned={turned} onTurned={onTurned} reduce={reduce} />
    </Canvas>
  );
}
