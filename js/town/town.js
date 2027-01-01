/* town.js: walking along the main street, and the alley where strays eat from your hand */
const TOWN_LIST = [['cafe', 'cafe'], ['shop', 'shop'], ['boutique', 'boutique'], ['furn', 'couch'], ['vet', 'vet'], ['groom', 'groom'], ['adopt', 'adopt'], ['arcade', 'capsule'], ['stray', 'stray']];
const SHOW_AT = (l => ({ name: 'Cat show', x: l[3], w: 3.4, h: 2.8, z: 0 }))(LOTS.find(l => l[0] === 'park')); // no button of its own: its name tag is there on show days only
const spotOf = k => k === 'show' ? SHOW_AT : TOWN[k];
const STREETS = {}; // the street and the alley are drawn once and kept
(() => {
 let x = 12, vx = 0, tags = [], ptr = null, town = null, sel = '';
 const need = () => G.cats.some(c => vetPrice(c) && !c.stay) ? { vet: 1 } : {}, marks = () => ({ ...need(), ...(G.tickets.length ? { shop: 1 } : {}), ...(cafeGloomy().length || G.cafe.bank >= cafeCap() * .95 && cafeCap() ? { cafe: 1 } : {}), ...(alleyCalls(G.last) ? { stray: 1 } : {}) });
 const lightScene = (L, night) => { for (const k of ['r', 'g', 'b']) view.tint[k] = Math.min(1.04, L.amb[k] * L.ambI + L.key[k] * L.keyI); };
 APP.screens.town = {
   load: () => town ? null : new Promise(r => setTimeout(r, 50)), loadText: () => 'Walking to town',
   enter(at) {
     if (!town) { const s = new THREE.Scene(), l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -15, right: 15, top: 17.7, bottom: -15, near: .5, far: 80 }); s.add(l, l.target); town = STREETS.town = { s, l, b: buildTown(s) }; }
     if (typeof at === 'string') sel = at; if (sel && spotOf(sel)) x = spotOf(sel).x; vx = 0; const m = marks();
     $('ui').innerHTML = `<div class="up"><div class="row1"><div class="pill box">${art('coin')}<span>${money(G.gold)}</span></div><span></span><div class="pill box">${art('clock')}<span>${clockText(Date.now())}</span></div></div><nav class="main" aria-label="Main menus"><button type="button" class="box town here" aria-current="page" id="goTown">${art('town')}Town</button><button type="button" class="box night" id="goHunt">${art('moon')}Hunt${HUNTS.done ? '<em></em>' : ''}</button><button type="button" class="box" id="goHome2">${art('home')}Home</button></nav><div class="showrow" id="showRow"></div></div><nav class="tags" aria-label="Places in town"></nav><div class="down"><div class="places box">${TOWN_LIST.map(([k, i]) => `<button type="button" data-place="${k}">${art(i)}<span>${TOWN[k].name}</span>${m[k] ? '<em></em>' : ''}</button>`).join('')}</div></div>`; dressArt($('ui'));
     const t = $('ui').querySelector('.tags'); tags = [...TOWN_LIST, ...(showDay(Date.now()) ? [['show']] : [])].map(([k, i]) => { const b = el('button', 'btag box', spotOf(k).name, () => go(k)); t.append(b); return [k, b]; }); dressArt(t); $('ui').querySelector('.places').onclick = e => { const b = e.target.closest('[data-place]'); if (b) go(b.dataset.place); }; $('goHome2').onclick = () => APP.go('home'); $('goHunt').onclick = () => APP.go('huntmenu'); this.light(); showRow();
   },
   light() { const L = lightAt(hourOf(Date.now())); lightScene(L); view.back.set(0x9fd0f0); town.b.setNight(L.night, view.tint); town.b.show(showDay(Date.now())); },
   tick() { this.light(); showRow(); },
   frame(dt) {
     if (!ptr) { x += vx * dt; vx *= Math.exp(-dt * 4); } view.turn(TOWN_TILT, 0); view.catScale = 1; const HH = stage.clientHeight, px = view.h / HH, top = $('ui').querySelector('.up').offsetHeight + 12, bot = $('ui').querySelector('.down').offsetHeight + 24, free = Math.max(120, HH - top - bot), ppu = view.phone / 20, half = view.w / ppu / 2, side = Math.max(3, half - 11), sh = Math.max(15, half + 5), C = town.l.shadow.camera, up = -24 * Math.sin(TOWN_TILT) + free * px / ppu / 2; x = side > STREET / 2 ? STREET / 2 : clamp(x, side, STREET - side); if (C.right !== sh) { C.right = sh; C.left = -sh; C.updateProjectionMatrix(); if (sh > 18 && town.l.shadow.mapSize.x < 4096) { town.l.shadow.mapSize.set(4096, 2048); town.l.shadow.map?.dispose(); town.l.shadow.map = null; } } view.aim(V(x, up / Math.cos(TOWN_TILT), 0), ppu, (bot - top) / 2 / HH);
     const X = Math.round(x); town.l.target.position.set(X, 0, -2); town.l.position.set(X - 11, 32, 19); town.b.walk(dt, o => view.snap(o), APP.T); view.faces([]); view.draw(town.s); FX.draw(dt); let lastR = -99; for (const [k, b] of tags) { const [a, y] = APP.px(V(spotOf(k).x, 0, 14)), on = a > -30 && a < stage.clientWidth + 30; b.style.display = on ? '' : 'none'; if (!on) continue; b.style.left = a + 'px'; b.style.top = y + 'px'; }
   },
   down(e) { ptr = { x: e.clientX, x0: x, sx: e.clientX, sy: e.clientY, t: APP.T, v: 0 }; vx = 0; },
   move(e) { if (!ptr) return; const k = 1 / APP.real / view.ppu, d = (ptr.x - e.clientX) * k; ptr.v = ptr.v * .6 + d * 12; ptr.x = e.clientX; x += d; },
   up(e, c) { const p = ptr; ptr = null; if (!p) return; vx = clamp(p.v, -14, 14); if (c || Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) return; const [a, b] = APP.low(e); for (const [k] of [...TOWN_LIST, ['show']]) { const T = spotOf(k), [l] = view.project(V(T.x - T.w / 2, 0, 0)), [r, y0] = view.project(V(T.x + T.w / 2, 0, 1.5)), [, y1] = view.project(V(T.x, T.h, 0)); if (a > l && a < r && b > y1 && b < y0) return go(k); } },
   key(e, on) { if (on && e.key === 'ArrowLeft') vx = -8; if (on && e.key === 'ArrowRight') vx = 8; }, escape: () => APP.go('home')
 };
 /* on show days: the way straight to the stage, with the entries that are left. Grey once all are used, but practice still goes on */
 function showRow() { const box = $('showRow'), on = showDay(Date.now()), n = showLeft(Date.now()), key = on ? 'n' + n : ''; if (!box || box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = on ? `<button type="button" class="box showgo${n ? '' : ' used'}" aria-label="Cat show, ${n} of ${SHOW_TRIES} entries left">${art('rosette')}<span>Cat show</span><b>${n}</b></button>` : ''; dressArt(box); if (on) box.firstChild.onclick = () => go('show'); }
 function go(k) { sel = k; if (k === 'show') { sound('tap'); return showDay(Date.now()) ? APP.go('show') : showPoster(); } sound('door'); if (k === 'stray') { alleySeen(G.last); return APP.go('alley'); } if (k === 'cafe') return APP.go('room', { id: 'cafe' }); APP.go('room', { id: k }); }

 /* the alley. Hold out some food and a stray may walk up. Then it is like fishing: tap to keep the hand in the zone (lureStep in core/sim.js) until the cat dares to eat */
 let lane = null;
 /* the first time: what a tap does, what waiting does, the zone, and trust. Nothing can go wrong until the last step is done */
 const LESSON = ['The yellow marker is your hand. Tap three times to push it to the right.', 'Now wait. It slips back to the left by itself.', 'Tap now and then to keep it inside the green zone.', 'Now the zone will move! The heart starts empty. It fills inside the zone and drains outside. Full, and the cat eats. Empty again, and it runs off.'];
 const minutes = ms => { const m = Math.max(1, Math.ceil(ms / 60e3)); return m > 1 ? `${m} minutes` : 'a minute'; }, buzz = n => { if (G.set.buzz) navigator.vibrate?.(n); };
 /* an open hand with food on it, seen from behind, low in the picture */
 function makeHand(s) {
   const g = new THREE.Group(), B = builder(g, 14), skin = 0xf0c8a4, lo = 0xe0b08c; B.at(0, 0, .5);
   B.put(new THREE.CylinderGeometry(.13, .19, 1.1, 14), 0x4c80a0, .1, -.62, .42, { rx: .5 }); B.put(new THREE.CylinderGeometry(.15, .15, .1, 14), 0xfbf2e4, .06, -.14, .17, { rx: .5 }); B.put(new THREE.SphereGeometry(.2, 14, 10).scale(1, .5, .9), skin, 0, 0, 0);
   for (let i = 0; i < 4; i++) B.put(new THREE.CylinderGeometry(.045, .05, .22, 8), i % 2 ? skin : lo, -.13 + i * .087, .05, -.2 - (i === 1 || i === 2 ? .03 : 0), { rx: -1.1 }); B.put(new THREE.CylinderGeometry(.045, .055, .2, 8), skin, .21, .05, -.03, { rz: -.8 }); B.done();
   const food = new THREE.Group(); g.add(food); s.add(g); g.visible = false; return { g, food, of: '' };
 }
 function fillHand(h, k) { if (h.of === k) return; h.of = k; h.food.traverse(m => m.geometry?.dispose()); h.food.clear(); if (!k) return; const B = builder(h.food, 0), c = FOODS[k]?.c || 0xb08a5c, d = mixCol(c, 0x3a2430, .25); B.at(0, 0, .55); for (let i = 0; i < 9; i++) B.ball(.05, i % 3 ? c : d, (i % 3 - 1) * .075 + (i > 5 ? .03 : 0), .1 + (i > 5 ? .05 : 0), (Math.floor(i / 3) % 2) * .08 - .05); B.done(); }
 APP.screens.alley = {
   load: () => LANE.load(), loadText: () => 'Into the alley',
   enter() {
     if (!lane) { const s = new THREE.Scene(), l = sunLight(s, 9, [5, 10, 7]); l.shadow.camera.far = 30; l.target.position.set(0, 3, -1); lane = STREETS.lane = { s, b: buildAlley(s), hand: makeHand(s) }; } this.f = null; alleySeen(G.last); const gone = G.alleyLeft.splice(0); this.say = gone.length ? `${gone.join(' and ')} got too hungry and left the alley.` : ''; this.low = null; this.rise = this.near = 0; lane.hand.g.visible = false; LANE.enter(lane.s, lane.b.bin); saveGame(); this.ui(); this.light();
   },
   /* f is what happens at the hand: wait, come, play, eat. Without it the hand is empty */
   ui() {
     const f = this.f, now = Date.now(), k = cheapest(), a = f?.a, hid = q => LANE.hiding(q), up = G.alley.filter(q => hungry(q, now) && !q.be && !hid(q)).length, lost = G.alley.filter(hid).length, all = G.alley.filter(q => hungry(q, now)).length, next = Math.min(...G.alley.filter(q => !q.at).map(q => Math.max(q.last + FULL, q.scared || 0))) - now;
     APP.catOf = id => G.alley.find(q => 'a' + q.cat.id === id)?.cat;
     const top = `<div class="up"><div class="row1"><div class="pill box">${art('coin')}${money(G.gold)}</div><span></span><div class="pill box">${art('stray')}Cat alley</div></div>${!f ? `<div class="known">${G.alley.map(q => `<button type="button" class="box${hid(q) ? ' hid' : q.be ? ' be' : ''}" data-stray="${q.cat.id}" aria-label="${hid(q) ? 'A cat that hides' : `${lookName(q.cat)}, ${this.mood(q, now)}`}">${hid(q) ? `<span class="what">${art('eye', 'big')}</span>` : pic('cat', 'a' + q.cat.id)}<b>${q.reg ? 'Regular' : 'New'}</b><small>${hid(q) ? 'Hiding' : this.mood(q, now)}</small></button>`).join('')}</div>` : ''}</div>`;
     const low = f?.n === 'play' ? `<div class="lure box${f.les == null ? '' : ' les' + f.les}"><header><b>${lookName(a.cat)}</b><small>${WARY[a.wary].n}${f.L.kind ? ', ' + LURE_KIND[f.L.kind].n : ''}</small></header><div class="track"><i></i><b></b></div><div class="trust">${art('heart')}<span class="bar"><i></i></span></div><p>${f.les == null ? 'Tap to move right, wait to slip left. Stay in the zone!' : `<small>How it works, ${f.les + 1} of ${LESSON.length}</small>${LESSON[f.les]}`}</p></div>${f.les == null ? '<button type="button" class="btn alt" id="lStop">Stop</button>' : f.les < 3 ? '<button type="button" class="btn alt" id="lSkip">Skip the tutorial</button>' : '<button type="button" class="btn rose" id="lSkip">Start</button>'}`
       : f ? `<p class="hint">${f.n === 'wait' ? 'You hold out some food and keep still…' : f.n === 'come' ? f.cut ? `${lookName(a.cat)} pushes in front of ${lookName(f.cut.cat)}! Get ready to tap!` : `${lookName(a.cat)} walks up. Get ready to tap!` : 'It eats from your hand!'}</p>${f.n === 'eat' ? '' : '<button type="button" class="btn alt" id="lStop">Stop</button>'}`
       : `<p class="hint">${this.say || (up ? lost ? 'Some cats hide. Look for ears, tails and eyes, and tap them.' : 'Hold out some food, and a cat might walk up. Or tap a cat above.' : lost ? 'Somebody hides here. Look for ears, tails and eyes, and tap them.' : all ? 'You are leaving them be.' : '')} ${up || lost ? '' : all ? '' : G.alley.every(q => q.at) ? 'All of them are on their way to you.' : `Nobody is hungry now. Come back in ${minutes(next)}.`}</p><button type="button" class="btn rose" id="lFeed"${up ? '' : ' disabled'}>${art(k ? FOODS[k]?.art || 'pack' : 'pack')}Feed${k ? `<small>${G.food[k]} left</small>` : ''}</button><button type="button" class="btn alt" id="lOut">${art('town')}Back to the street</button>`;
     $('ui').innerHTML = `<div class="tags" aria-hidden="true"></div>${top}<div class="down">${low}</div>`; drawPics($('ui')); dressArt($('ui')); const on = (id, g) => { if ($(id)) $(id).onclick = g; };
     $('ui').querySelectorAll('[data-stray]').forEach(b => b.onclick = () => this.pick(G.alley.find(q => q.cat.id === +b.dataset.stray))); on('lOut', () => APP.go('town', 'stray')); on('lFeed', () => this.offer()); on('lStop', () => this.stop('')); on('lSkip', () => this.begin()); const p = $('ui').querySelector('.lure'); if (p) p.onpointerdown = e => { e.preventDefault(); this.push(); }; this.bars = p && { z: p.querySelector('.track i'), x: p.querySelector('.track b'), t: p.querySelector('.trust i') };
   },
   mood: (q, now) => q.at ? 'On its way' : q.be ? 'Left alone' : q.scared > now ? 'Scared' : !hungry(q, now) ? 'Full' : leavesAt(q) - now < DAY ? 'Very hungry' : 'Hungry',
   /* one cat: feed it, or let it be. Who is left alone does not come to the hand and looks for another alley when it gets too hungry */
   pick(a) {
     if (!a || this.f) return; if (LANE.hiding(a)) { sound('tap'); this.say = 'This one hides. Look for ears, tails and eyes, and in the dustbin.'; return this.ui(); } const now = Date.now(), n = lookName(a.cat), left = Math.max(1, Math.round((leavesAt(a) - now) / DAY)), can = hungry(a, now), be = v => { a.be = v; saveGame(); this.say = ''; this.ui(); }; sound('tap');
     ask({ title: n, html: `<div class="bigcat">${pic('big', 'a' + a.cat.id)}</div>`, text: a.at ? 'It trusts you, and is on its way to your door.' : `${LANE.about(a).replace(/^.*?, (\w)/, (_, q) => q.toUpperCase())} ${LURE_KIND[lureKind(a)].t ? LURE_KIND[lureKind(a)].t + ' ' : ''}${can ? '' : a.scared > now ? 'It is still scared. ' : 'It is not hungry now. '}Without food it leaves the alley in about ${left === 1 ? 'a day' : left + ' days'}.`,
       buttons: a.at ? [['Close', null, 'alt']] : [a.be ? ['Let it come', () => be(0), 'alt'] : ['Leave it be', () => be(1), 'alt'], can ? ['Feed it', () => { a.be = 0; this.offer(a); }, 'rose'] : ['Close', null, 'rose']] });
   },
   offer(one) { const k = cheapest(); if (!k) return toast('No food to give. The pet shop sells it.'); fillHand(lane.hand, k); LANE.room(true); this.f = { n: 'wait', t: 1.2 + Math.random() * 2.5, a: one?.cat ? one : G.lured ? whoComes(Date.now(), Math.random, q => !LANE.hiding(q)) : G.alley.filter(q => hungry(q, Date.now()) && !q.be && !LANE.hiding(q)).sort((a, b) => a.reg - b.reg || a.wary - b.wary)[0] }; sound('pour'); this.ui(); },
   stop(say) { const f = this.f; if (!f) return; purr(false); if (f.a && (f.n === 'come' || f.n === 'play')) LANE.let(f.a); this.f = null; LANE.room(false); this.say = say; this.ui(); },
   push() { const f = this.f; if (f?.n !== 'play' || f.les === 3) return; f.taps = (f.taps || 0) + 1; lureTap(f.L); sound('pat'); },
   /* the tutorial is over, or skipped: now it counts */
   begin() { const f = this.f; if (f?.les == null) return; G.lured = 1; saveGame(); f.les = null; f.L = newLure(f.a.wary, f.a.reg, lureKind(f.a)); purr(false); this.ui(); },
   lesson(dt) { const f = this.f, L = f.L; L.trust = .35; L.begun = 0; L.end = ''; if (f.les === 0 ? f.taps > 2 && L.x > L.z : f.les === 1 ? L.x < .08 : f.les === 2 && (f.held = L.on ? (f.held || 0) + dt : f.held || 0) > 2.2) { f.les++; sound('tick'); this.ui(); } },
   down() { this.push(); }, key(e, on) { if (!on || e.repeat || this.f?.n !== 'play' || e.target.closest?.('button')) return; if (this.f.les === 3) { if (e.key === 'Enter') { e.preventDefault(); this.begin(); } return; } if ([' ', 'Enter', 'ArrowRight', 'ArrowUp'].includes(e.key)) { e.preventDefault(); this.push(); } },
   /* the cat stands at the hand: the bar appears */
   here(f) { if (this.f !== f) return; const a = f.a; f.n = 'play'; f.L = newLure(a.wary, a.reg, lureKind(a)); if (!G.lured) { f.les = 0; f.L.calm = 1e9; } sound('trill', BREEDS[a.cat.breed]?.voice); this.ui(); },
   feed(dt) {
     const f = this.f; if (!f || asked) return; const a = f.a; f.t -= dt;
     if (f.n === 'wait' && f.t < 0) { if (!a) return this.stop('Nobody came this time. Try again.'); f.n = 'come'; f.next = G.lured ? whoCutsIn(a, Date.now(), Math.random, q => !LANE.hiding(q)) : null; sound('meow', BREEDS[a.cat.breed]?.voice); if (!LANE.call(a, () => this.here(f))) return this.stop('Nobody came this time. Try again.'); this.ui(); }
     else if (f.n === 'come' && f.next && LANE.where(a)?.z > -2.3) { const b = f.next; f.next = null; if (LANE.cut(a, b, () => this.here(f))) { f.a = b; f.cut = a; sound('hiss', BREEDS[b.cat.breed]?.voice); this.ui(); } }
     else if (f.n === 'play') {
       const L = f.les === 3 ? f.L : lureStep(f.L, dt); if (f.les != null) this.lesson(dt); const b = this.bars; LANE.trust(a, L.trust); purr(L.on && (L.t > L.calm || f.les === 2)); if (b) { b.z.style.left = (L.z - L.w / 2) * 100 + '%'; b.z.style.width = L.w * 100 + '%'; b.z.className = L.on ? 'on' : ''; b.x.style.left = L.x * 100 + '%'; b.t.style.width = L.trust * 100 + '%'; b.t.className = L.begun && L.trust < .2 ? 'low' : ''; }
       if (L.end === 'fed') { purr(false); if (!ateFromHand(a, Date.now())) return this.stop(''); f.n = 'eat'; f.t = 3; LANE.eat(a, 3); sound('crunch'); buzz(30); saveGame(); this.ui(); }
       else if (L.end) { purr(false); ranOff(a, Date.now()); LANE.run(a); sound('hiss', BREEDS[a.cat.breed]?.voice); buzz(60); saveGame(); this.f = null; LANE.room(false); this.say = `${lookName(a.cat)} ${L.end === 'late' ? 'got bored of waiting' : 'got scared'} and ran off. You still have the food.`; this.ui(); }
     } else if (f.n === 'eat' && f.t < 0) {
       this.f = null; LANE.room(false); const n = lookName(a.cat), left = mealsFor(a) - a.fed; this.say = left > 0 ? `${n} liked that. It trusts you a little more.` : ''; sound(left > 0 ? 'coin' : 'win'); this.ui();
       if (left <= 0) ask({ title: 'It trusts you!', html: `<div class="bigcat">${pic('big', 'a' + a.cat.id)}</div>`, text: `${n} will turn up at your door within three hours.${houseRoom() < 1 && cafeRoom() < 1 ? ' The house and the cafe are full, so make some room.' : ''}` });
     }
   },
   light() { const L = lightAt(hourOf(Date.now())); lightScene(L); view.back.set(0x9fd0f0); lane.b.setNight(L.night, view.tint); }, tick() { this.light(); if (!this.f) this.ui(); },
   leave() { purr(false); this.f = null; view.keep.value = 0; LANE.leave(); }, escape() { this.f ? this.stop('') : APP.go('town', 'stray'); },
   up(e, c) { if (c || this.f) return; const t = LANE.tap(...APP.low(e)); if (t) { this.say = t; if (/You found|was in the/.test(t)) return this.ui(); const h = $('ui').querySelector('.hint'); h ? h.textContent = t : toast(t); } },
   frame(dt) {
     this.feed(dt); view.turn(0, 0); view.keep.value = 1; view.catScale = 1; const HH = stage.clientHeight, k0 = view.phone / (195 / ALLEY.PPU), bot = $('ui').querySelector('.down').offsetHeight + 10; this.low = this.low == null || calm ? bot : this.low + (bot - this.low) * Math.min(1, dt * 6); this.near = calm ? +!!this.f : clamp((this.near || 0) + (this.f ? dt : -dt) * 1.6, 0, 1);
     /* close to the ground while food is held out, so that the cat and the hand are easy to see */
     const n = smooth(this.near), K = k0 * (1 + n * .9), low = this.low * view.h / HH / K, floor = lerp(-low * .72 - .45, -low - .62, n); view.aim(V(.16 * n, view.h / 2 / K + floor, 0), K, 0);
     /* the hand comes up from below, and shakes a little when trust is low */
     const h = lane.hand, f = this.f, up = f && !(f.n === 'eat' && f.t < .5); this.rise = calm ? +!!up : clamp(this.rise + (up ? dt : -dt) * 3, 0, 1); h.g.visible = this.rise > 0; if (h.g.visible) { const y = -.42, q = f?.L && !calm && f.n === 'play' && f.L.begun && f.L.trust < .2 ? Math.sin(APP.T * 30) * .02 : 0; h.g.position.set(.2 + q, y - (1 - smooth(this.rise)) * 1.2, 1.6); h.food.visible = f?.n !== 'eat' || f.t > 1; }
     view.faces(LANE.frame(dt)); view.draw(lane.s); FX.draw(dt);
     /* a tag above every new stray, while nobody is being fed */
     const l = f ? [] : LANE.news(), ts = $('ui').querySelector('.tags'); if (ts) { while (ts.children.length < l.length) ts.append(el('span', '', 'New')); while (ts.children.length > l.length) ts.lastChild.remove(); l.forEach(([, [x, y]], i) => { ts.children[i].style.transform = `translate(${Math.round(x * APP.scale)}px,${Math.round(y * APP.scale)}px) translate(-50%,-100%)`; }); }
   }
 };
})();
