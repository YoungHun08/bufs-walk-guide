{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bi = (ja, ko) => `<span class="bi"><span class="ja">${esc(ja)}</span><span class="ko">${esc(ko)}</span></span>`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => matchMedia('(max-width: 899px)').matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // ===== アイコン（線のSVG） =====
  const svgI = (d, stroke = 'currentColor') => `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    food: c => svgI('<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>', c),
    cafe: c => svgI('<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 3v3M12 3v3"/>', c),
    spot: c => svgI('<path d="M3 20l6-11 4 7 3-4 5 8z"/><circle cx="17" cy="6" r="2"/>', c),
    pin: c => svgI('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', c),
    map: c => svgI('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>', c),
    ext: c => svgI('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', c),
    train: c => svgI('<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 21l2-4M16 21l-2-4M8 10h8"/>', c)
  };
  const TYPE = {
    food: { ja: '食堂', ko: '맛집', head: ['おなかがすいたら', '배고플 때'] },
    cafe: { ja: 'カフェ', ko: '카페', head: ['ひと休みするなら', '잠깐 쉬고 싶을 때'] },
    spot: { ja: '名所', ko: '명소', head: ['ちょっと歩くなら', '조금 걷고 싶을 때'] }
  };

  // ===== 1. 日本語／한국어 の切り替え =====
  const langBtns = $$('.lang button');
  const setLang = lang => {
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang;
    langBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    store.set('bufs-lang', lang);
  };
  langBtns.forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  setLang(store.get('bufs-lang') === 'ko' ? 'ko' : 'ja');

  // ===== 3. 写真：images/ に写真があればそれを、なければ仮のイラストを表示 =====
  const loadPhoto = ph => {
    const img = new Image();
    img.alt = '';
    img.onload = () => { ph.textContent = ''; ph.appendChild(img); };
    img.onerror = () => {
      if (!ph.dataset.ill || img.dataset.fallback) return;
      img.dataset.fallback = '1';
      ph.classList.add('ill');
      img.src = `images/illust/${ph.dataset.ill}.svg`;
    };
    img.src = ph.dataset.src;
  };

  // ===== 4. カードを作る（ジャンルごとに見出しをつける） =====
  const list = $('#list');
  const gmap = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.gq || `${p.sign} ${p.addr.ko}`);
  ['food', 'cafe', 'spot'].forEach(type => {
    const t = TYPE[type];
    const head = document.createElement('h3');
    head.className = `grp ${type}`;
    head.id = `grp-${type}`;
    head.dataset.type = type;
    head.innerHTML = `<i>${IC[type]('#fff')}</i>${bi(t.head[0], t.head[1])}`;
    list.appendChild(head);
    window.PLACES.filter(p => p.type === type).forEach((p, i) => {
      const hasPin = p.lat != null && p.lng != null;
      const card = document.createElement('article');
      card.className = `place-card ${type} rv d${i % 3}`;
      card.dataset.id = p.id;
      card.dataset.type = type;
      card.innerHTML = `
        <div class="pc-photo"><span class="ph" data-src="${esc(p.photo)}" data-ill="${esc(p.ill)}"></span>
          <div class="chips"><span class="chip ${type}">${IC[type]()}${bi(t.ja, t.ko)}</span></div></div>
        <div class="pc-body">
          <h4 class="reason bi" style="margin:0"><span class="ja">${esc(p.reason.ja)}</span><span class="ko">${esc(p.reason.ko)}</span></h4>
          <div class="sign"><div><small>${bi('看板の表記', '간판 표기')}</small><strong lang="ko">${esc(p.sign)}</strong></div><em>${esc(p.reading)}</em></div>
          <p class="pc-desc bi" style="margin:0"><span class="ja">${esc(p.desc.ja)}</span><span class="ko">${esc(p.desc.ko)}</span></p>
          <div class="addr">${IC.pin()}<div><span lang="ko">${esc(p.addr.ko)}</span><div style="font-size:13px;color:var(--muted)">${esc(p.addr.ja)}</div></div></div>
          <div class="actions">
            ${hasPin ? `<button type="button" class="act main" data-show="${esc(p.id)}">${IC.map()}${bi('地図で見る', '지도에서 보기')}</button>`
                     : `<span class="chip wait">${IC.map()}${bi('地図の位置は確認中', '지도 위치 확인 중')}</span>`}
            <a class="act" href="${gmap(p)}" target="_blank" rel="noopener">${IC.ext()}${bi('Google マップで開く', 'Google 지도에서 열기')}</a>
          </div>
          <p class="pc-src bi"><span class="ja">${esc(p.src.ja)}</span><span class="ko">${esc(p.src.ko)}</span></p>
        </div>`;
      list.appendChild(card);
    });
  });
  $$('.ph[data-src]').forEach(loadPhoto);

  // ===== 5. 絞り込み（すべて／食堂／カフェ／名所） =====
  const markers = new Map();
  let map = null;
  const filterBtns = $$('.filters button');
  const applyFilter = f => {
    filterBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.filter === f)));
    $$('.place-card, .grp').forEach(el => { el.hidden = f !== 'all' && el.dataset.type !== f; });
    if (!map) return;
    markers.forEach((m, id) => {
      const p = window.PLACES.find(x => x.id === id);
      if (f === 'all' || p.type === f) m.addTo(map); else m.remove();
    });
  };
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  // タイル・メニューから「そのジャンル」へ
  $$('[data-jump]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    applyFilter(el.dataset.jump);
    $('#guide').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ===== 6. スクロールで出てくる演出・読み込みバー =====
  const revealer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => revealer.observe(el));
  const bar = $('#progress');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      ticking = false;
    });
  }, { passive: true });

  // ===== 7. 地図（Leaflet + OpenStreetMap） =====
  const fail = $('#map-fail');
  const showFail = () => fail.classList.add('show');
  const S = window.LANDMARKS.station;
  const pinned = window.PLACES.filter(p => p.lat != null && p.lng != null);
  const popHtml = (nameJa, nameKo, sign, addr, url) => `<div class="pop">
      <div class="pop-name">${bi(nameJa, nameKo)}</div>
      ${sign ? `<div class="pop-sign" lang="ko">${esc(sign)}</div>` : ''}
      ${addr ? `<div style="font-size:13px" lang="ko">${esc(addr)}</div>` : ''}
      ${url ? `<a class="act" href="${url}" target="_blank" rel="noopener">${IC.ext('#fff')}${bi('Google マップで開く', 'Google 지도에서 열기')}</a>` : ''}</div>`;
  const highlight = id => $$('.place-card').forEach(c => c.classList.toggle('active', c.dataset.id === id));
  const homeView = () => {
    const pts = [[S.lat, S.lng], ...pinned.map(p => [p.lat, p.lng])];
    if (pts.length > 1) map.fitBounds(pts, { padding: [50, 50], maxZoom: 17 });
    else map.setView(pts[0], 16);
  };

  // ピンがまだ無いときの案内
  if (!pinned.length) {
    $('#map-note').innerHTML = bi('お店・名所の位置は確認中のため、いまは南山駅だけを表示しています。', '가게·명소 위치를 확인 중이라 지금은 남산역만 표시하고 있어요.');
  }

  if (typeof L === 'undefined') {
    showFail();
  } else {
    map = L.map('map', { scrollWheelZoom: false });
    let loaded = 0, errors = 0;
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    tiles.on('tileload', () => { loaded++; fail.classList.remove('show'); });
    tiles.on('tileerror', () => { errors++; if (!loaded && errors >= 3) showFail(); });
    tiles.addTo(map);
    setTimeout(() => { if (!loaded) showFail(); }, 8000);

    // 南山駅（お店ではない目印。グレーの四角）
    L.marker([S.lat, S.lng], { icon: L.divIcon({ className: '', html: `<div class="stn">${IC.train('#fff')}</div>`, iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] }), title: S.name.ja })
      .addTo(map).bindPopup(popHtml(S.name.ja, S.name.ko));

    // お店・名所（位置を確認できたものだけ。食堂・カフェ・名所で色とアイコンを分ける）
    pinned.forEach(p => {
      const icon = L.divIcon({ className: '', html: `<div class="pin ${p.type}">${IC[p.type]('#fff')}</div>`, iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -38] });
      const m = L.marker([p.lat, p.lng], { icon, title: p.sign }).addTo(map)
        .bindPopup(popHtml(p.reason.ja, p.reason.ko, p.sign, p.addr.ko, gmap(p)));
      m.on('click', () => highlight(p.id));
      markers.set(p.id, m);
    });
    homeView();
  }

  // ===== 8. スマホ：地図をシートで開く =====
  const mapcol = $('#mapcol'), scrim = $('#scrim'), openBtn = $('#map-open');
  const openSheet = () => { mapcol.classList.add('open'); scrim.classList.add('show'); setTimeout(() => map && map.invalidateSize(), 460); };
  const closeSheet = () => { mapcol.classList.remove('open'); scrim.classList.remove('show'); };
  openBtn.addEventListener('click', openSheet);
  $('#sheet-close').addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);
  const guideWatch = new IntersectionObserver(es => es.forEach(e => openBtn.classList.toggle('show', e.isIntersecting)), { rootMargin: '-30% 0px -30% 0px' });
  guideWatch.observe($('#guide'));

  // カードの「地図で見る」→ そのピンへ
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-show]');
    if (!b || !map) return;
    const m = markers.get(b.dataset.show);
    if (!m) return;
    highlight(b.dataset.show);
    const go = () => { map.flyTo(m.getLatLng(), 17, { duration: reduce ? 0 : 0.8 }); m.openPopup(); };
    if (isMobile()) { openSheet(); setTimeout(go, 480); } else go();
  });

  // ===== 9. ヘッダーの高さを CSS に伝える =====
  const header = $('#top');
  const hs = new ResizeObserver(() => document.documentElement.style.setProperty('--hh', header.offsetHeight + 'px'));
  hs.observe(header);
}
