/* guide.js: the tutorial. One small thing at a time: a card says what to do, a white hand shows the movement, and the step
   ends when the player has really done it. G.guide is the step: 0 not begun, 1 and up running, -1 over, -2 an older save that may be asked once.
   home.js gives it what it needs to see (U), calls frame, and calls hit when something was done. */
const GUIDE = (() => {
  let U = null, won = 0, began = 0, cat = null, T = 0, thing = null, been = false, zoomWas = 0, shown = '';
  const on = () => G && G.guide > 0 && G.guide <= STEPS.length, now = () => on() ? STEPS[G.guide - 1] : null, lit = q => $('ui').querySelector(q);
  const pickTool = (k, n) => U.tool === k ? '' : `Tap ${n}. It is the lit button.`;
  /* where things are on the screen, in the same units as the buttons */
  const mid = e => { if (!e) return null; const r = e.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return r.width ? [(r.left + r.width / 2 - s.left) / APP.zoom, (r.top + r.height / 2 - s.top) / APP.zoom] : null; };
  const spot = new THREE.Vector3(), part = n => { if (!cat?.rig) return null; cat.rig.bone[n].getWorldPosition(spot); return APP.px(spot); };
  /* the shown movements. t runs from 0 to 1, and each gives [x, y, hand, pressed] */
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const tap = p => t => p && [p[0], p[1], 'point', t > .4 && t < .62], drag = (a, b, k = 'fist') => t => a && b && [lerp(a[0], b[0], ease((t - .25) / .5)), lerp(a[1], b[1], ease((t - .25) / .5)), k, t > .15 && t < .85];
  const rub = p => t => p && [p[0] + Math.sin(t * 25.1) * 24, p[1] + Math.sin(t * 12.5) * 4, 'palm', 1], button = k => tap(mid(lit(`[data-tool="${k}"]`)));
  const pack = () => drag(mid(lit('.tray [data-item]')), mid(lit('.aim.yes')));
  const bowl = () => U.targets().find(t => t.ok)?.at();
  const noCats = 'All your cats are out right now. Do this one another time.';
  const STEPS = [
    { k: 'food', n: 'Food', tool: 'food', text: () => pickTool('food', 'Food') || (Object.values(G.food).some(n => n > 0) ? 'Drag the pack up onto the food bowl with the green ring.' : ''), at: bowl, wide: 1, none: 'You have no food left. The pet shop in Town sells it.', demo: pack, done: 'Well done! Cats eat about twice a day.' },
    { k: 'water', n: 'Water', tool: 'water', text: () => pickTool('water', 'Water') || 'Now drag the water onto the water bowl. Water is free.', at: bowl, wide: 1, demo: pack, done: 'Good. They drink when they like.' },
    { k: 'play', n: 'Play', tool: 'play', cats: 1, at: () => cat, wide: 1, text: () => pickTool('play', 'Play') || 'Drag the toy slowly over the floor, past a cat, until the cat catches it.', demo: () => { const p = part('chest'); return t => p && [p[0] + Math.sin(t * 6.28) * 46, p[1] + 34 + Math.cos(t * 6.28) * 10, 'point', 1]; }, done: 'Caught it! A little play every day keeps cats happy.' },
    { k: 'brush', n: 'Brush', tool: 'brush', cats: 1, stay: 1, text: () => pickTool('brush', 'Brush') || 'Rub back and forth over the cat until its coat shines.', demo: () => rub(part('chest')), done: 'It shines! Brush each cat once a day.' },
    { k: 'meet', n: 'A closer look', cats: 1, text: () => U.mode === 'cat' ? 'Every cat has its own page. It says how the cat feels, and shows its traits once you know them. Tap House at the top to go back.' : 'Tap the picture of a cat on the left.', demo: () => tap(mid(lit(U.mode === 'cat' ? '.up [data-act="home"]' : '.colroll [data-cat]'))), tick() { if (U.mode === 'cat') been = true; else if (been && U.mode === 'home') hit('meet'); }, done: 'You can visit a cat like this at any time.' },
    { k: 'prod', n: 'The Hand: tap', tool: 'hand', cats: 1, stay: 1, text: () => pickTool('hand', 'Hand') || 'The Hand can do many things. First: tap the cat once. That is a small prod, to say hello.', demo: () => tap(part('chest')), ring: 'chest', done: 'It noticed you. One tap is fine, but many taps annoy a cat.' },
    { k: 'stroke', n: 'The Hand: stroke', tool: 'hand', cats: 1, stay: 1, text: () => pickTool('hand', 'Hand') || 'Put a finger on the cat and rub gently back and forth. Hearts mean that it likes this.', demo: () => rub(part('chest')), ring: 'chest', done: 'Hearts! Stroking makes a cat trust you.' },
    { k: 'lift', n: 'The Hand: lift', tool: 'hand', cats: 1, stay: 1, near: 'neck', text: () => { const p = U.ptr; return pickTool('hand', 'Hand') || (p?.grip === 2 ? 'Now carry the cat somewhere, and let go.' : p?.grip === 1 ? p.part === 'neck' ? 'Good. Keep holding, until the circle is full.' : 'That is not the neck. Let go, and put your finger inside the ring.' : 'Put a finger on the neck, inside the ring, and hold it still. Mother cats lift their kittens like this.'); },
      demo: () => { const p = part('neck'); return t => p && (t < .6 ? [p[0], p[1], 'fist', t > .08] : [p[0] + ease((t - .6) / .3) * 56, p[1] - Math.sin(ease((t - .6) / .3) * 3.14) * 46, 'pinch', t < .92]); }, ring: 'neck', done: 'Safe landing. Kittens need this: they can’t get to the bowls alone, so carry them there.' },
    { k: 'pull', n: 'The Hand: move', tool: 'hand', cats: 1, stay: 1, near: 'body', text: () => { const p = U.ptr; return pickTool('hand', 'Hand') || (p?.grip === 1 ? p.part === 'tail' ? 'That is the tail! Let go, no cat likes that.' : 'You have it. Now move your finger, and the cat comes along.' : 'Hold a finger still on its back for a moment, then move it. The cat slides over the floor. Stay away from the tail.'); }, demo: () => { const p = part('hips'); return drag(p, p && [p[0] + 60, p[1] + 26]); }, ring: 'hips', done: 'Moved. Most cats only allow this for a few seconds.' },
    { k: 'pick', n: 'The Hand: pick up', tool: 'hand', text: () => pickTool('hand', 'Hand') || 'Somebody left a mug on the floor. Put a finger on it, move it somewhere else, and let go.', start() { drop(); }, tick() { if (!H.items.list.includes(thing)) drop(); }, end() { if (H.items.list.includes(thing)) H.items.remove(thing); thing = null; }, at: () => thing?.p, demo: () => { const p = thing && APP.px(thing.p); return drag(p, p && [p[0] + 54, p[1] - 20]); }, done: 'Toys and small things all move like this.' },
    { k: 'wipe', n: 'The Hand: wipe', tool: 'hand', text: () => pickTool('hand', 'Hand') || 'Oh, spilled water. Rub over the puddle until it is gone.', start() { if (!puddle()) { const p = near(); G.mess.push({ item: 0, wet: true, x: p.x / SQ + ROOMSIZE[0].w / 2, z: p.z / SQ + ROOMSIZE[0].d / 2, room: 0, left: 2, tut: 1 }); H.dirtChanged(); } }, end() { const n = G.mess.length; G.mess = G.mess.filter(m => !m.tut); if (n !== G.mess.length) H.dirtChanged(); }, at: () => { const m = puddle(); return m && spot.set(m.px, 0, m.pz); }, demo: () => { const m = puddle(); return rub(m && APP.px(new THREE.Vector3(m.px, .02, m.pz))); }, done: 'All clean. Wipe up every mess like this.' },
    { k: 'moods', n: 'Warnings', cats: 1, stay: 1, text: () => 'Ears back, a whipping tail, a hiss: that means stop. Go on, and it may scratch or bite the hand. Too many taps, a pulled tail or being woken up can do that. Calm cats just walk away.', next: 'I see', tick() { if (cat && T > 1 && cat.why !== 'cross' && !cat.busy && (this.t || 0) < T) { this.t = T + 4.5; if (cat.asleep) cat.rouse(1); cat.warn(1); } }, start() { this.t = 0; } }
  ];
  const puddle = () => G.mess.find(m => m.tut && m.px != null), near = () => { const c = cat || H.cats[0]; return freeSpot(0, c ? { x: c.x + .9, z: c.z + .6 } : { x: 0, z: 0 }, .7); };
  function drop() { const p = near(); thing = H.items.add('mug', [p.x, .2, p.z], { r: 0 }); H.items.wake(thing); }
  const free = c => c.r === H.shown && c.rig && !c.gone, tame = c => (['cuddly', 'calm', 'lazy', 'gentle'].some(t => c.has(t)) ? 2 : 0) - (c.has('feisty') || c.has('shy') ? 1 : 0) - (c.baby ? 4 : 0) - (c.spot != null ? 2 : 0) - (c.asleep ? 1 : 0);
  function begin() { won = 0; T = 0; been = false; shown = ''; began = G.guide; now()?.start?.(); }
  function next() { now()?.end?.(); G.guide++; began = 0; if (!on()) return finish(); saveGame(); U.ui(); }
  function hit(k) { const s = now(); if (!s || s.k !== k || won) return; won = 2.2; sound('level'); }
  function stop() { now()?.end?.(); G.guide = -1; clear(); saveGame(); U.ui(); }
  function clear() { cat = null; H.easy = false; if (zoomWas) U.zoom = zoomWas; zoomWas = 0; $('guideHand').hidden = true; }
  function finish() {
    G.guide = -1; clear(); const pay = G.tut < 5; if (pay) { G.tut = 5; G.gold += 60; } saveGame(); U.ui(); sound('happy');
    ask({ title: 'Tutorial complete', text: `That is all a cat needs: two meals, water and a little attention every day. Do that, and each cat opens up and takes a name. The town has a pet shop, and Hunt earns gold.${pay ? ' Here is 60g to begin with.' : ''}`, html: '<p class="soft">To see this again: Menu, then Cat 101.</p>', buttons: [['Let’s go', null, 'rose']] });
  }
  function start(k) { now()?.end?.(); const i = STEPS.findIndex(s => s.k === k); G.guide = i < 0 ? 1 : i + 1; began = 0; if (APP.name !== 'home') APP.go('home'); else if (U.mode !== 'home') U.act('home'); else U.ui(); }
  /* on coming home: a new game says hello, an older save where the first day was never finished is asked once */
  function hello() {
    if (G.guide === 0) { G.guide = 1; ask({ title: 'Welcome home', text: 'Your cats have moved in. Let’s go through how to care for them, one small step at a time. The Hand gets a few steps of its own.', buttons: [['Skip', stop, 'alt'], ['Show me', null, 'rose']] }); return true; }
    if (G.guide === -2) { G.guide = -1; ask({ title: 'A new tutorial', text: 'It shows step by step how to care for your cats, and everything the Hand can do. You also find it later: Menu, Cat 101.', buttons: [['No thanks', null, 'alt'], ['Show me', () => start(), 'rose']] }); return true; }
  }
  const skip = () => ask({ title: 'Skip?', text: 'You find the tutorial again in the Menu, under Cat 101.', buttons: [['End tutorial', stop, 'alt'], ['Next step', next, 'alt'], ['Keep going', null, 'rose']] });
  /* what the card says right now. Another screen of the house asks to come back first */
  function says() { const s = now(), away = s.k !== 'meet' && U.mode === 'cat' && (!s.tool || s.tool !== 'hand' || s.at); if (won) return { t: s.done, ok: 1 }; if (s.cats && !H.cats.some(c => c.r === H.shown && !c.gone)) return { t: noCats, b: 'Next' }; if (away) return { t: 'Tap House at the top to go on.', home: 1 }; const t = s.text(); return { t: t || s.none, b: s.next || (t ? '' : 'Next') }; }
  function html() { if (!on()) return ''; const s = now(), q = says(); return `<div class="guide box${q.ok ? ' won' : ''}" id="guide" role="status"><div><b>${q.ok ? art('check', 'sm') : ''}${s.n}</b><span>${G.guide} of ${STEPS.length}</span><button type="button" data-act="guideSkip">Skip</button></div><p>${q.t}</p>${q.b ? `<button type="button" class="btn rose" data-act="guideNext">${q.b}</button>` : ''}</div>`; }
  /* the ring around the part of the cat, or the thing, that the step is about */
  function ring(p, k) { const r = Math.max(9, 24 / APP.scale) + Math.sin(APP.T * 5), n = 24; for (let i = 0; i < n; i++) { const w = i / n * 6.2832 - 1.5708; fx2.fillStyle = i / n < k ? '#b6ff8a' : '#4fe04a'; const z = i / n < k ? 3 : 2; fx2.fillRect(Math.round(p[0] / APP.scale + Math.cos(w) * r) - 1, Math.round(p[1] / APP.scale + Math.sin(w) * r) - 1, z, z); } }
  function frame(dt) {
    const hand = $('guideHand'); for (const e of $('ui').querySelectorAll('.lead')) e.classList.remove('lead'); H.easy = on(); if (!on() || !['home', 'cat'].includes(U.mode) || asked) { hand.hidden = true; return; }
    if (began !== G.guide) begin(); const s = now(); T += dt; if (won) { if (!U.ptr && (won -= dt) <= 0) { won = 0; return next(); } } else s.tick?.(); if (!on()) return;
    if (U.mode === 'cat') cat = H.cats.find(c => c.save === U.one) || cat; if (!cat || !free(cat) || !H.cats.includes(cat)) cat = H.cats.filter(free).sort((a, b) => tame(b) - tame(a))[0] || null;
    /* the cat of this lesson stays where it is, and the picture comes closer */
    if (s.stay && cat && !cat.busy && !cat.why && (cat.spot == null || !U.ptr) && cat.step?.n !== 'eat') { if (cat.asleep) cat.rouse(1); cat.start([{ n: 'face', yaw: YAW_TO_YOU }, { n: 'sit', d: 20, look: 1 }], 'guide'); }
    const focus = s.at ? s.at() : s.stay && cat; if (U.mode === 'home' && !U.ptr && focus) { if (!zoomWas) { zoomWas = U.zoom; } if (!s.wide) U.zoom = Math.max(U.zoom, 1.7); else U.zoom = Math.max(zoomWas, Math.min(U.zoom, 1.3)); U.pan.x = lerp(U.pan.x, focus.x, 1 - Math.exp(-dt * 3)); U.pan.z = lerp(U.pan.z, focus.z, 1 - Math.exp(-dt * 3)); U.hold(); } else if (zoomWas && !focus && U.mode === 'home') { U.zoom = zoomWas; zoomWas = 0; }
    const q = says(), key = G.guide + q.t + (q.b || ''); if (!$('guide')) U.ui(); if (key !== shown) { shown = key; const e = $('guide'); if (e) { e.outerHTML = html(); if (U.mode === 'cat') $('guide').classList.add('top'); dressArt($('guide')); } }
    if (won || q.b) { hand.hidden = true; return; } const need = s.tool && U.tool !== s.tool && !(U.mode === 'cat' && s.tool === 'hand' && U.tool === 'hand');
    const b = q.home ? lit('.up [data-act="home"]') : need ? lit(`[data-tool="${s.tool}"]`) : s.k === 'meet' ? lit(U.mode === 'cat' ? '.up [data-act="home"]' : '.colroll [data-cat]') : null; b?.classList.add('lead');
    const ready = !need && !q.home; if (ready && !U.ptr?.grip) { const p = s.ring ? part(s.ring) : !s.wide && s.at?.() && APP.px(s.at()); if (p) ring(p, s.k === 'lift' && !U.ptr ? clamp(((T / 3.2) % 1 - .08) / .5, 0, 1) : 0); }
    if (U.ptr || U.grab) { hand.hidden = true; return; } const f = b && !ready ? tap(mid(b)) : s.demo(), h = f((T / (s.k === 'lift' ? 3.2 : 2.4)) % 1); hand.hidden = !h; if (!h) return;
    if (hand.dataset.k !== h[2]) { hand.dataset.k = h[2]; hand.innerHTML = art(h[2], 'big'); dressArt(hand); } hand.classList.toggle('press', !!h[3]); hand.classList.toggle('over', h[2] === 'point' && h[1] > 110); hand.style.left = h[0] + 'px'; hand.style.top = h[1] + 'px';
  }
  return { init: u => U = u, on, hit, frame, html, hello, start, skip, next, get low() { return zoomWas && $('guide')?.offsetHeight || 0; }, get at() { return now()?.k; }, get near() { return now()?.near; } };
})();
