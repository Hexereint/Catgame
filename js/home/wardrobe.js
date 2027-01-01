/* wardrobe.js: the page where one cat is dressed. The cat stands on a rug, with a slot for each place around it.
   A tap on a slot shows below what fits there. What may be worn together is decided by putOn() in sim.js.
   The second tab is the hunt gear: four slots around the cat, which keeps its accessories on, and all pieces in the storage below. The squares and the card of a piece are in gear.js.
   It also opens from the team page of a hunt and from the cat cafe, and goes back to where it came from. */
(() => {
  /* name, the kinds of things that fit, its picture when it is empty, how the cat turns to show it, and where the dotted line ends: a bone and an offset */
  const SLOTS = [
    ['Head', ['hat'], 'hat', -.55, 'head', [0, .13, 0]], ['Face', ['glasses'], 'glasses', -.3, 'head', [0, .01, .08]], ['Collar', ['collar'], 'collar', -.5, 'neck', [0, 0, .06]], ['Charm', ['charm'], 'heart', -.4, 'neck', [0, -.09, .12]],
    ['Tail', ['ribbon', 'lantern'], 'bowtie', -1.1, 't3', [0, 0, 0]], ['Back', ['backpack', 'cape'], 'pack2', -1.2, 'chest', [0, .1, -.06]], ['Body', ['onesie', 'apron', 'coat'], 'onesie', -1.15, 'hips', [0, 0, .06]], ['Paws', ['mittens', 'anklet'], 'mitten', -.8, 'flF', [0, .02, 0]]
  ].map(([n, kinds, art, yaw, bone, at]) => ({ n, kinds, art, yaw, bone, at }));
  const UNDER = ['Collar', 'Charm', 'Back', 'Paws'], slotOf = kind => SLOTS.find(s => s.kinds.includes(kind));
  let c = null, rig = null, room = null, sel = 'Head', gear = false, only = -1, sort = 0, marks = null, from = 'home', yaw = -.8, want = -.8, T = 0, hold = null, dots = null;
  const worn = s => { const k = s.kinds.find(k => c.wear[k]); return k && G.wears.find(w => w.id === c.wear[k]); };
  const cover = () => worn(slotOf('onesie')), covers = (k, s) => COVERS[k]?.includes(PLACES[s.kinds[0]]), covered = s => { const o = !worn(s) && cover(); return o && covers(WEARS[o.key].k, s) ? o : null; }, low = t => t.toLowerCase(), others = () => from === 'hunt' ? HUNTS.team() : (from === 'cafe' ? cafeCats() : HOME.roster()).filter(q => !onHunt(q) && !q.stay);
  const back = () => from === 'hunt' ? APP.go('huntmenu', { choose: 1 }) : from === 'show' ? APP.go('show', { cat: c }) : from === 'cafe' ? APP.go('room', { id: 'cafe', cat: c }) : APP.go('home', { cat: c });

  /* ---------- the buttons ---------- */
  const button = (on, f, cls, label, inside) => `<button type="button" class="${cls}" data-f="${f}" aria-pressed="${on}" aria-label="${esc(label)}">${inside}</button>`;
  function slotHtml(s) {
    const w = worn(s), by = covered(s), n = w ? WEARS[w.key].n : by ? 'Covered' : 'Empty';
    return button(sel === s.n, 'slot:' + s.n, 'wslot box' + (w ? '' : by ? ' shut' : ' no'), `${s.n}: ${n}`, `<small>${s.n}</small>${w ? pic('wear', w.key) : art(by ? 'lock' : s.art)}<span>${n}</span>`);
  }
  /* ---------- hunt gear ---------- */
  function gearHtml(i) { const g = gearOf(c, i), S = GEAR_SLOTS[i]; return button(only === i, 'gear:' + i, `wslot gslot box ${g ? 'g' + g.grade : 'no'}`, g ? GEARUI.say(g) : S.n + ': empty', `<small>${S.n}</small>${g ? GEARUI.pieceArt(g) : art(S.art, 'big')}<span class="glist">${g ? GEARUI.lines(g) : 'Empty'}</span>`); }
  const SORTS = [['Best first', byBest], ['Newest first', (a, b) => b.id - a.id], ...Object.entries(GEARUI.SHORT).map(([k, n]) => [`Most ${n === 'HP' ? n : n.toLowerCase()}`, (a, b) => { const v = g => g.rolls.find(q => q[0] === k)?.[1] || 0; return v(b) - v(a) || byBest(a, b); }])];
  const shown = () => G.gear.filter(g => only < 0 || g.slot === only).sort(SORTS[sort][1]);
  function storage() {
    const l = shown(), all = marks && G.gear.filter(g => marks.has(g.id)), m = all && all.filter(canSell), T = trashGear(), tsum = T.reduce((a, g) => a + sellPrice(g), 0), sum = m ? m.reduce((a, g) => a + sellPrice(g), 0) : 0, have = GRADES.map((q, i) => l.some(g => g.grade === i && canSell(g)));
    return `<div class="wtray box store"><div class="shead"><h3>Storage <small>${l.length} ${l.length === 1 ? 'piece' : 'pieces'}</small></h3><button type="button" class="btn alt" data-f="sort" aria-label="Sorted: ${SORTS[sort][0]}. Change">${SORTS[sort][0]}</button><button type="button" class="btn ${marks ? '' : 'alt'}" data-f="many" aria-pressed="${!!marks}" ${marks || G.gear.some(g => !g.on) ? '' : 'disabled'}>${marks ? 'Done' : 'Sell or sort'}</button></div>
      <div class="stabs" role="group" aria-label="Show">${['All', ...GEAR_SLOTS.map(q => q.n === 'Vest' || q.n === 'Charm' ? q.n + 's' : q.n)].map((n, i) => button(only === i - 1, 'only:' + (i - 1), '', n, n)).join('')}</div>
      <div class="ggrid">${l.map(g => GEARUI.tile(g, marks?.has(g.id), !!marks)).join('') || `<p class="soft">${only < 0 ? 'No hunt gear yet. Every hunt you win brings some home.' : 'Nothing for this slot yet. Every hunt you win brings some gear home.'}</p>`}</div>
      ${marks ? `<div class="sellbar"><span class="quick">${GRADES.map((q, i) => i < GR.unique && have[i] ? `<button type="button" class="g${i}" data-f="all:${i}">All ${q.n}</button>` : '').join('')}</span><button type="button" class="btn" data-f="trashout" ${T.length ? '' : 'disabled'}>${T.length ? `Sell trash<small>${T.length} for ${money(tsum)}g</small>` : 'No trash'}</button></div>
      <div class="sellbar two">${[['lock', 'Lock', 'Unlock'], ['trash', 'Trash', 'Not trash']].map(([k, on, off]) => `<button type="button" class="btn alt" data-f="set:${k}" ${(k === 'trash' ? all.some(g => !g.lock) : all.length) ? '' : 'disabled'}>${all.length && all.every(g => g[k]) ? off : on}</button>`).join('')}<button type="button" class="btn rose" data-f="sell" ${m.length ? '' : 'disabled'}>${m.length ? `Sell ${m.length} for ${money(sum)}g` : all.length ? 'These are locked' : 'Tap pieces to pick'}</button></div>` : ''}</div>`;
  }
  function gearClick(a, v) {
    if (a === 'gear') { const g = gearOf(c, +v); if (g && !marks && only === +v) { sound('tap'); return void GEARUI.card(g, c, ui); } only = only === +v ? -1 : +v; }
    if (a === 'only') only = +v; if (a === 'sort') sort = (sort + 1) % SORTS.length; if (a === 'many') marks = marks ? null : new Set(); if (a === 'mark') marks.has(+v) ? marks.delete(+v) : marks.add(+v);
    if (a === 'see') { sound('tap'); return void GEARUI.card(G.gear.find(g => g.id === +v), c, ui); }
    if (a === 'all') { const l = shown().filter(g => g.grade === +v && canSell(g)), on = l.every(g => marks.has(g.id)); for (const g of l) on ? marks.delete(g.id) : marks.add(g.id); }
    /* lock or trash for all picked pieces at once. When all of them have the mark already, it comes off */
    if (a === 'set') { const l = G.gear.filter(g => marks.has(g.id)), off = l.every(g => g[v]), n = markGear(l, off ? '' : v); if (n < l.length) toast(`${l.length - n} locked ${l.length - n === 1 ? 'piece stays' : 'pieces stay'} as ${l.length - n === 1 ? 'it is' : 'they are'}.`); marks = new Set(); saveGame(); }
    if (a === 'trashout') { const l = trashGear(), n = l.length, s = sellGear(l); marks = new Set(); sound('coin'); saveGame(); ui(); return void toast(`${n} ${n === 1 ? 'piece' : 'pieces'} sold for ${money(s)}g.`); }
    if (a === 'sell') { const l = G.gear.filter(g => marks.has(g.id) && canSell(g)), go = () => { const n = l.length, s = sellGear(l); marks = new Set(); sound('coin'); saveGame(); ui(); toast(`${n} ${n === 1 ? 'piece' : 'pieces'} sold for ${money(s)}g.`); }; if (!l.some(g => g.grade >= GR.unique)) return void go(); const top = l.filter(g => g.grade >= GR.unique).length, sum = l.reduce((a, g) => a + sellPrice(g), 0); return void ask({ title: `Sell ${l.length} ${l.length === 1 ? 'piece' : 'pieces'}?`, text: `You get ${money(sum)} gold.${top ? ` ${top === 1 ? 'One of them is' : top + ' of them are'} Unique or Legendary.` : ''}`, buttons: [['Keep them', null, 'alt'], [`Sell for ${money(sum)}g`, go, 'rose']] }); }
    if (a === 'bare') bareGear(c); sound(a === 'bare' ? 'pat' : 'tap'); ui();
  }

  /* ---------- accessories ---------- */
  function tray() {
    const s = SLOTS.find(q => q.n === sel), on = worn(s), by = covered(s), keys = [...new Set(G.wears.map(w => w.key))].filter(k => s.kinds.includes(WEARS[k].k)), under = SLOTS.filter(q => UNDER.includes(q.n) && worn(q)).map(q => WEARS[worn(q).key].n);
    const note = by ? `The ${low(WEARS[by.key].n)} covers this. It comes off when you put something on here.` : s.n === 'Body' && !on && under.length && keys.length ? `A onesie or apron takes off: ${low(under.join(', '))}.` : '';
    return `<div class="wtray box"><h3>${s.n}${note ? ` <small>${note}</small>` : ''}</h3><div class="roll">${button(!on, 'off', 'card', 'Nothing here', `${art('nothing', 'big')}<span>Nothing here</span>`)}${keys.map(k => {
      const l = G.wears.filter(w => w.key === k), mine = on?.key === k, free = l.filter(w => !w.on).length, o = !mine && !free && catBy(l[0].on), tag = from === 'show' ? wearStyle(k)[0].toUpperCase() + wearStyle(k).slice(1) : o ? `on ${numbered(o)}` : free > 1 ? 'x' + free : '';
      return button(mine, 'wear:' + k, 'card', WEARS[k].n + (tag ? ', ' + tag : ''), `${pic('wear', k)}<span>${WEARS[k].n}</span>${tag ? `<b>${esc(tag)}</b>` : ''}`);
    }).join('')}<button type="button" class="card more" data-f="shop">${art('coin', 'big')}<span>More in the boutique</span></button></div></div>`;
  }
  function ui() {
    const U = $('ui'), was = U.contains(document.activeElement) && document.activeElement.dataset.f, list = U.querySelector('.roll,.ggrid'), at = list && list.dataset.at === where() ? [list.scrollLeft, list.scrollTop] : null, n = SLOTS.filter(worn).length, m = gearsOf(c).length, side = gear ? [[0, 1].map(gearHtml), [2, 3].map(gearHtml)] : [SLOTS.slice(0, 4).map(slotHtml), SLOTS.slice(4).map(slotHtml)];
    U.innerHTML = `<div class="wroom${gear ? ' gearing' : ''}${gear && marks ? ' sorting' : ''}"><div class="wtop"><button class="pill box" type="button" data-f="back">${art('left')}Back</button><div class="wname box"><h2>${esc(numbered(c))}</h2><small role="status">${gear ? `Hunt gear: ${m} of 4` : `Wearing ${n} of 8`}</small></div>${others().length > 1 ? `<button class="pill box" type="button" data-f="next">Next cat${art('right')}</button>` : '<span></span>'}</div>
      <div class="pickrow">${[['acc', 'Accessories'], ['gear', 'Hunt gear']].map(([k, t]) => `<button type="button" data-f="show:${k}" aria-pressed="${gear === (k === 'gear')}">${t}</button>`).join('')}</div>
      <div class="wmid${gear ? ' two' : ''}"><div class="wside">${side[0].join('')}</div><div class="wcat">${(gear ? m : n) ? `<button type="button" class="btn alt" data-f="bare">Take all off</button>` : ''}</div><div class="wside">${side[1].join('')}</div></div>${gear ? storage() : tray()}</div>`;
    dressArt(U); drawPics(U); const l = U.querySelector('.roll,.ggrid'); if (l) { l.dataset.at = where(); if (at) [l.scrollLeft, l.scrollTop] = at; else { const o = l.querySelector('.card[aria-pressed=true]'); if (o) l.scrollLeft = o.offsetLeft - l.clientWidth / 2 + o.offsetWidth / 2; } }
    if (was) (U.querySelector(`[data-f="${was}"]`) || U.querySelector('.wslot[aria-pressed=true]') || U.querySelector('button')).focus({ preventScroll: true }); dots = null;
  }
  const where = () => c.id + (gear ? 'g' + only + sort : sel);
  const face = () => { want = gear ? -.8 : SLOTS.find(q => q.n === sel).yaw; };
  function click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const [a, v] = (b.dataset.f || '').split(':');
    if (a === 'back') return S.escape(); if (a === 'shop') return APP.go('room', { id: 'boutique', cat: c, kind: PLACES[SLOTS.find(s => s.n === sel).kinds[0]] });
    if (a === 'next') { const l = others(); return APP.go('wardrobe', { cat: l[(l.indexOf(c) + 1) % l.length], next: 1 }); }
    if (a === 'show') { gear = v === 'gear'; marks = null; sound('tap'); face(); return ui(); } if (gear) return gearClick(a, v); if (a === 'slot') sel = v;
    if (a === 'off') for (const k of SLOTS.find(s => s.n === sel).kinds) takeOff(c, k); if (a === 'bare') for (const k of Object.keys(c.wear)) takeOff(c, k);
    if (a === 'wear') { const l = G.wears.filter(w => w.key === v); if (c.wear[WEARS[v].k] && l.some(w => w.id === c.wear[WEARS[v].k])) takeOff(c, WEARS[v].k); else putOn(c, l.find(w => !w.on) || l[0]); }
    sound(['off', 'bare', 'wear'].includes(a) ? 'pat' : 'tap'); face(); ui();
  }

  /* ---------- the picture ---------- */
  function build() {
    const s = new THREE.Scene(), Q = builder(s, 14), { box, cyl } = Q, l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(-2.4, 5, 5); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 18 }); s.add(l);
    box(14, 10, .2, 0x7fa7b5, 0, 0, -1.7, NC); for (let i = -11; i < 12; i++) box(.24, 10, .04, 0x8bb2bf, i * .56, 0, -1.59, NC); box(14, .62, .08, 0xf3e6cc, 0, 0, -1.56, NC); box(14, .07, .14, 0xfff6e4, 0, .62, -1.54, NC);
    box(14, .1, 12, 0xb98a5c, 0, -.1, 4.2, NC); for (let i = 0; i < 20; i++) box(14, .012, .035, 0xa07448, 0, 0, -1.3 + i * .5, NC);
    cyl(.78, .78, .02, 0xb83b54, 0, 0, 0, { ...NC, seg: 40 }); cyl(.7, .7, .024, 0xf3e6cc, 0, 0, 0, { ...NC, seg: 40 }); cyl(.62, .62, .028, 0xd9607a, 0, 0, 0, { ...NC, seg: 40 }); cyl(.3, .3, .032, 0xf0c25a, 0, 0, 0, { ...NC, seg: 30 }); Q.done(); return s;
  }
  /* the middle of the free space between the slots, in the pixels of the stage */
  function space() { const e = $('ui').querySelector('.wcat'), r = stage.getBoundingClientRect(), q = e.getBoundingClientRect(), z = APP.zoom, b = e.firstChild?.offsetHeight || 0; return { w: q.width / z, h: q.height / z - b, y: (q.top - r.top) / z + (q.height / z - b) / 2 }; }
  function line() {
    if (gear) return; const b = $('ui').querySelector('.wslot[aria-pressed=true]'), s = SLOTS.find(q => q.n === sel); if (!b || !s) return;
    dots ||= (() => { const r = stage.getBoundingClientRect(), q = b.getBoundingClientRect(), left = q.left + q.width / 2 < r.left + r.width / 2, k = APP.zoom * APP.scale; return [((left ? q.right : q.left) - r.left) / k + (left ? 3 : -3), (q.top + q.height / 2 - r.top) / k]; })();
    const o = BONES[s.bone], e = view.project(rig.bone[s.bone].localToWorld(s.bone === 'head' ? V(HEAD[0] - o[0] + s.at[0], HEAD[1] - o[1] + s.at[1], HEAD[2] - o[2] + s.at[2]) : V(...s.at))), n = Math.max(2, Math.round(Math.hypot(e[0] - dots[0], e[1] - dots[1]) / 6));
    for (let i = 0; i <= n; i++) { const x = Math.round(lerp(dots[0], e[0], i / n)), y = Math.round(lerp(dots[1], e[1], i / n)), w = 1; fx2.fillStyle = '#fff3e2'; fx2.fillRect(x - w - 1, y - w - 1, w * 2 + 2, w * 2 + 2); fx2.fillStyle = '#d9405a'; fx2.fillRect(x - w, y - w, w * 2, w * 2); }
  }
  const S = {
    load: a => bodiesFor(a.cat).every(k => BODY[k]) ? null : needCats([a.cat]), loadText: () => 'Opening the wardrobe',
    enter(a) {
      c = a.cat; room ||= build(); if (!a.next) { from = a.from || 'home'; sel = (SLOTS.find(worn) || SLOTS[0]).n; gear = a.gear != null; only = a.gear ?? -1; } marks = null; hold = null; T = 0; rig = rigFor(c); room.add(rig.group); rig.group.visible = true; rig.gape(0); face(); yaw = want; $('ui').onclick = click; ui(); if (a.next) $('ui').querySelector('[data-f=next]')?.focus({ preventScroll: true });
    },
    leave() { rig.group.parent?.remove(rig.group); $('ui').onclick = null; rig = null; }, resize() { dots = null; },
    escape() { back(); }, tick() { if (onHunt(c) || c.stay || !G.cats.includes(c)) from === 'home' || !G.cats.includes(c) ? APP.go('home') : back(); },
    /* a finger turns the cat around, and so do the arrow keys */
    down(e) { hold = { id: e.pointerId, x: e.clientX, yaw: want }; }, move(e) { if (hold?.id === e.pointerId) want = hold.yaw + (e.clientX - hold.x) / APP.zoom * .014; }, up() { hold = null; },
    key(e, on) { if (on && !asked && /^Arrow(Left|Right)$/.test(e.key) && !e.target.closest?.('.wtray')) want += e.key === 'ArrowLeft' ? -.35 : .35; },
    frame(dt) {
      T += dt; wearNow(rig, c); yaw = calm || hold ? want : yaw + (want - yaw) * (1 - Math.exp(-dt * 8)); const s = calm ? 0 : Math.sin(T * 1.4), P = pose(POSE.stand), g = rig.group, o = space(), k = view.h / stage.clientHeight; P.tail += .8 + s * .06; P.side = .12 + s * .12; P.head += s * .02; P.neck += Math.sin(T * .7) * (calm ? 0 : .03); if (!calm && T % 4.3 > 4.15) P.eye = 0;
      applyPose(rig, P); g.quaternion.identity(); g.rotation.set(0, yaw, 0); g.position.set(Math.sin(yaw) * .12, .03, Math.cos(yaw) * .12); view.back.set(0x7fa7b5); view.tint.set(0xfffaf4); view.turn(.42, 0); view.catScale = 1; view.aim(V(0, .36, 0), Math.min(o.w * k / 1.24, o.h * k / 1.5) / Math.max(1, (rig.size || 1) * 1.04), .5 - o.y / stage.clientHeight); view.snap(g); g.updateMatrixWorld(true); live(rig, T); view.faces([...rig.eyes, rig.nose]); view.draw(room); line(); FX.draw(dt);
    }
  };
  APP.screens.wardrobe = S;
})();
