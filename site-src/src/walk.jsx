import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

// 「私の散歩」：選んだ順に場所を並べ、ブラウザに保存する（新しく開き直しても残る）
const KEY = 'yorimichi.walk.v1';
const Ctx = createContext(null);

const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 保存できない環境ではこのページの中だけ */ } };

export function WalkProvider({ children }) {
  const [walk, setWalk] = useState(read);
  const trayTarget = useRef(null);       // はがきアイコン（写真が飛んでいく先）
  const [pulse, setPulse] = useState(0); // 追加したときにトレイを弾ませる
  useEffect(() => { write(walk); }, [walk]);
  const has = useCallback(id => walk.includes(id), [walk]);
  const add = useCallback(id => setWalk(w => (w.includes(id) ? w : [...w, id])), []);
  const remove = useCallback(id => setWalk(w => w.filter(x => x !== id)), []);
  const move = useCallback((id, d) => setWalk(w => {
    const i = w.indexOf(id), j = i + d;
    if (i < 0 || j < 0 || j >= w.length) return w;
    const n = w.slice(); [n[i], n[j]] = [n[j], n[i]]; return n;
  }), []);
  return <Ctx.Provider value={{ walk, has, add, remove, move, trayTarget, pulse, setPulse }}>{children}</Ctx.Provider>;
}
export const useWalk = () => useContext(Ctx);
