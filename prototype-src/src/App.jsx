import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Places from './components/Places.jsx';
import WalkDock from './components/WalkDock.jsx';
import Postcard from './components/Postcard.jsx';
import MapPanel from './components/MapPanel.jsx';
import { useReducedMotion, useIsMobile } from './hooks.js';

export default function App() {
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const [turned, setTurned] = useState(false);
  const [walk, setWalk] = useState([]);           // 選んだ順（道順ではない）
  const [card, setCard] = useState(false);
  const [map, setMap] = useState(null);           // null | { focus: id | null }

  // 表紙を見ているあいだは、空のトレイを隠す
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.45);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const toggle = id => setWalk(w => (w.includes(id) ? w.filter(x => x !== id) : [...w, id]));
  const openMap = id => setMap({ focus: typeof id === 'string' ? id : null });

  return (
    <>
      <Header count={walk.length} onWalk={() => (walk.length ? setCard(true) : openMap(null))} />
      <main>
        <Hero turned={turned} setTurned={setTurned} reduce={reduce} walk={walk} onToggle={toggle} onMap={openMap} />
        <Places walk={walk} onToggle={toggle} onMap={openMap} reduce={reduce} />
      </main>
      <WalkDock hidden={!scrolled && walk.length === 0} walk={walk} setWalk={setWalk} onCard={() => setCard(true)} onMap={() => openMap(null)} reduce={reduce} />
      {card && <Postcard walk={walk} onClose={() => setCard(false)} reduce={reduce} />}
      {map && <MapPanel walk={walk} focusId={map.focus} onClose={() => setMap(null)} mobile={mobile} reduce={reduce} />}
    </>
  );
}
