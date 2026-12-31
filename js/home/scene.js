/* scene.js: the house itself: the main room, and the areas a bigger house has beside it.
   H is the little world the cats live in: brain.js asks it for toys, sounds and effects. */
/* a theme is only colours and a floor pattern, so a new one is one more line. f floor, g gaps, w wall stripes, p panel, q panel inset, t trim, k curtains, d door */
const THEMES = [
  { n: 'Cozy home', p: 0, pat: 'tile', f: [0x8e97a6, 0x98a1af, 0x858e9e], g: 0x747d8d, w: [0xcf8c7a, 0xd99a87], v: 0xefe3d2, q: 0xe2d2bd, t: 0xfbf2e4, k: [0x3f6f8c, 0x4c80a0], d: 0x4c80a0 },
  { n: 'Moonlight', p: 3000, pat: 'plank', f: [0x7a5a5c, 0x866466, 0x705254], g: 0x503c48, w: [0x474a80, 0x50548e], v: 0x34365f, q: 0x2b2d52, t: 0xd8b56a, k: [0x8a5a94, 0x9c6ca6], d: 0x7a4f86 },
  { n: 'Seaside', p: 3800, pat: 'plank', f: [0xdcc7a0, 0xe6d3b0, 0xd2bb92], g: 0xae956c, w: [0x8cc3cf, 0xe8f3f0], v: 0xf4f7f4, q: 0xd9e6e6, t: 0xffffff, k: [0xe07a64, 0xec907a], d: 0xe07a64 },
  { n: 'Tea house', p: 4500, pat: 'mat', f: [0xa9b577, 0xb4bf84, 0x9fab6c], g: 0x5b4634, w: [0xeee2c6, 0xf3e9d1], v: 0xdcc59c, q: 0xf3e9d1, t: 0x6b4a34, k: [0x79936a, 0x88a278], d: 0x8a5a3c }
];
const TM = {}; let SKY, HILL, LINE, GOOD, BAD, SOFT;
function firstColours() { for (const k of ['f0', 'f1', 'f2', 'g', 'w0', 'w1', 'v', 'q', 't', 'k0', 'k1', 'd']) { const i = ownRow(0); TM[k] = dataMaterial(i, ROOM_ID); TM[k].userData.i = i; } SKY = flat(0x9fd0f0, ROOM_ID, 1); HILL = flat(0x77ab6c, ROOM_ID, 1); LAMP = flat(0xf7dfae, ROOM_ID, 1); LINE = flat(0xdfe9f4); GOOD = flat(0x7fd06c); BAD = flat(0xe4576b); SOFT = flat(0xb7c6dc); }
const paintTheme = n => { const t = THEMES[n]; for (const k in TM) { const v = t[k[0]]; setRow(TM[k].userData.i, shades(Array.isArray(v) ? v[+k[1]] : v)); } };

/* where a piece stands. A diagonal turn is nudged so that its corners stay out of the walls */
function placeOf3(f) { const r = f.room || 0, L = f.on != null && lowerOf(f), up = L && LEDGES[L.kind]?.[f.slot]; if (up) return useAt(L, up); let x = toX(r, f.x), z = toZ(r, f.z); if (f.turn % 2 && !FURN[f.kind].flat) { const [rx, rz] = reachOf(f), a = houseNow().areas.find(a => f.x >= a[0] && f.z >= a[1] && f.x <= a[0] + a[2] && f.z <= a[1] + a[3]) || houseNow().main; x = clamp(x, toX(r, a[0]) + rx, toX(r, a[0] + a[2]) - rx); z = clamp(z, toZ(r, a[1]) + rz, toZ(r, a[1] + a[3]) - rz); } return { x, z }; }
const useAt = (f, [lx, y, lz]) => { const p = placeOf3(f), a = f.turn * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return { x: p.x + lx * c + lz * s, y, z: p.z - lx * s + lz * c, yaw: f.kind === 'sill' ? (f.turn ? -Math.PI / 2 : 0) : a + rnd(-.3, .3) }; };
/* the bowls and the feeder: at = middle of the opening, r = how wide the food lies */
const ring = (x, y, z, r) => Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * .3927) * r, y, z + Math.sin(i * .3927) * r]), boxPts = (w, a, b, d, z) => [a, b].flatMap(y => [-1, 1].flatMap(i => [-1, 1].map(j => [i * w / 2, y, z + j * d / 2])));
const HOLDS = { bowls: [{ n: 'Food bowl', at: [-.24, .12, 0], r: .215, shape: [[...ring(-.24, .12, 0, .24), ...ring(-.24, .014, 0, .19)]] }, { n: 'Water bowl', at: [.29, .12, 0], r: .145, shape: [[...ring(.29, .12, 0, .17), ...ring(.29, .014, 0, .136)]] }], feeder: [{ n: 'Feeder', at: [0, .47, -.08], box: 1, shape: [boxPts(.44, 0, .12, .5, 0), boxPts(.4, .12, .46, .3, -.08), boxPts(.42, .46, .93, .32, -.08), [...ring(0, .11, .14, .13), ...ring(0, .17, .14, .13)]] }] };
for (const k of ['feeder2', 'feeder3', 'feeder4']) HOLDS[k] = HOLDS.feeder;
/* seats: where cats put their heads, when there is room for more than one. tank: the part that shows how much water is left */
const roundHold = (n, y, r, more = {}) => [{ n, at: [0, y, 0], r, shape: [[...ring(0, y, 0, r + .03), ...ring(0, .014, 0, r)]], ...more }];
Object.assign(HOLDS, {
  bowlplain: roundHold('Food bowl', .12, .185), bowlraised: roundHold('Raised bowl', .215, .17), bowlslow: roundHold('Slow bowl', .1, .2), bowltrough: [{ n: 'Trough', at: [0, .16, 0], r: .15, seats: [[-.6, 0], [0, 0], [.6, 0]], shape: [boxPts(1.9, 0, .19, .42, 0)] }],
  waterbowl: roundHold('Water bowl', .11, .17), waterwide: roundHold('Wide water bowl', .12, .345, { seats: [[0, .2], [0, -.2]] }), waterfount: roundHold('Fountain', .2, .36, { seats: [[0, .22], [0, -.22]] }),
  waterbottle: [{ n: 'Water bottle', at: [0, .09, .12], r: .12, tank: { x: 0, y: .24, z: -.1, r: .125, h: .4 }, front: [0, .14], shape: [boxPts(.4, 0, .13, .5, 0), [...ring(0, .13, -.1, .15), ...ring(0, .72, -.1, .12)]] }]
});
const bowlAt = (h, i = 0) => { const q = HOLDS[h.f.kind][h.i], s = q.seats?.[i] || q.front, p = useAt(h.f, s ? [s[0], 0, s[1]] : h.k === 'food' && h.feeder ? [0, 0, .14] : [q.at[0], 0, q.at[2]]); return { x: p.x, z: p.z }; };
/* one pack covers a third of the bowl, and three packs heap it */
function kibble(n, c) { const g = new THREE.Group(), B = builder(g, 8), R = [0, .124, .175, .213][n], many = [0, 9, 20, 34][n], d = mixc(c, .25, 0x3a2430), l = mixc(c, .25); B.cyl(R * .92, R, .02, d, 0, 0, 0, { ...NC, seg: 16 }); if (n === 3) B.cyl(.07, .15, .035, d, 0, .02, 0, { ...NC, seg: 16 }); for (let i = 0; i < many; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / many) * R * .92, y = .02 + (n === 3 ? .036 * (1 - r / R) : 0); B.box(.034, .02, .034, i % 3 ? c : l, Math.cos(a) * r, y, Math.sin(a) * r, { ry: a, ...NC }); } B.done(); return g; }
const wipeGroup = g => { while (g.children.length) { const o = g.children[0]; g.remove(o); o.traverse(m => m.geometry?.dispose()); } };

const H = {
  dot: null, nips: [], scene: new THREE.Scene(), shell: new THREE.Group(), cal: new THREE.Group(), things: new THREE.Group(), marks: new THREE.Group(), grid: new THREE.Group(), dirt: new THREE.Group(), shown: 0, time: 0, cats: [], tool: '', lure: null, seen: 0, models: new Map(), light: null, items: null,
  now: () => G.last, hour: () => hourOf(Date.now()), dark: () => isNight(Date.now()) && hourOf(Date.now()) > 20 || hourOf(Date.now()) < 6, snap: o => view.snap(o), sound(k, f, base) { H.tape?.add('n', 0, [k, f, base]); if (!H.mute) sound(k, f, base); },
  told(t, quiet = 0) { if (H.easy || H.replay) return; if (quiet) { if ((H.quiet ||= {})[t] > H.time) return; H.quiet[t] = H.time + quiet; if (H.time < (H.next || 0)) return; } H.next = H.time + 7; if (APP.name === 'home') HOME.say(t); },
  toys: c => H.items.list.filter(b => b.toy && b.kind !== 'robo' && b.r === c.r && !b.held && b.p.y < .3 && openAt(c.r, ...sqAt(c.r, b.p.x, b.p.z))), loose: c => c.r === H.shown ? H.items.list.filter(b => !b.toy && b.r === c.r && !b.held && b.asleep) : [],
  kick(c, b, k = 1) { if (!b || b.r !== H.shown || Math.hypot(b.p.x - c.x, b.p.z - c.z) > 1.1) return; const a = Math.atan2(b.p.x - c.x, b.p.z - c.z) + rnd(-.5, .5), v = (b.toy ? rnd(1.1, 2.1) : .75 * k); H.items.push(b, V(b.p.x, b.p.y + b.h.y * .6, b.p.z), V(Math.sin(a) * v, b.toy ? rnd(.4, 1.1) : .15, Math.cos(a) * v).multiplyScalar(b.m)); b.by = c; if (b.toy) mark(c.save, 'toy', G.last); },
  front(c) { const p = HOME.pan || { x: 0, z: 0 }; return freeSpot(c.r, keepIn(c.r, p.x + rnd(.3, 1.2), p.z + rnd(.5, 1.3)), .5); },
  /* where a cat stands to put a present down: just behind a place where the player can see it */
  behindGift() { const p = H.giftSpot({ x: HOME.pan.x + rnd(-.4, .8), z: HOME.pan.z + rnd(-.4, .8) }); for (const d of [.7, .5]) { const q = { x: p.x - d * Math.SQRT1_2, z: p.z - d * Math.SQRT1_2 }; if (openAt(0, ...sqAt(0, q.x, q.z))) return q; } return p; },
  /* a funny moment that just happened goes into the log. The new ones are also said out loud */
  fun(m, c, what = {}) { if (H.easy || H.replay) return; fun(m, c.save, G.last, what); if (SCENES[m].live && m !== 'miss') { const o = what.o && catBy(what.o); H.told(MOMENTS[m].say(numbered(c.save), o ? numbered(o) : '', what.f), 30); } },
  /* a loud thing wakes light sleepers nearby */
  noise(from, loud) { if (H.replay) return; for (const c of H.cats) if (c !== from && c.r === from.r && Math.hypot(c.x - from.x, c.z - from.z) < 1 + loud * 3) c.rouse(loud, from); },
  purring(c, d) { if (c.r === H.shown) { H.purrT = d; H.tape?.add('p', 0, d); H.sound('pat'); } }, fed(a, k) { HOME.refresh(); if (k) G.stats.fed++; H.looks(); }, moved() { HOME.refresh(); }, jolt(f) { const g = H.models.get(f.id); if (g) { g.userData.jolt = .4; H.tape?.add('j', 0, f.id); } },
  ambush(c, o) { o.flinch = .25; const fun = palOf(c.save, o.save) > 0 || Math.random() > o.mood.stands * .6; if (fun) { befriend(c.save, o.save, 1); if (!o.busy) o.start([{ n: 'startle' }, { n: 'go', ...freeSpot(o.r), r: .3, run: 1 }], 'play'); H.fun('pounce', c, { o: o.save.id }); H.told(`${c.name} ambushed ${o.name}`, 50); } else if (!H.spats.now) { befriend(c.save, o.save, -2); H.spats.begin(o, c); } },

  /* ---------- little effects ---------- */
  spark(n, p, o = {}) { o = { ...o, vx: o.vx ?? rnd(-.1, .1) }; H.tape?.add('f', 0, [n, ...p.toArray().map(v => Math.round(v * 1000)), o]); if (!H.mute) FX.add(n, p, o); },
  fx(kind, c, n = 0) {
    if (c.r != null && c.r !== H.shown || APP.name !== 'home' && !H.fxAnywhere) return; const s = Math.sin(c.yaw || 0), k = Math.cos(c.yaw || 0), at = (f, y) => V(c.x + s * f, (c.y || 0) + y, c.z + k * f), P = H.spark;
    ({ heart: () => P('heart', at(.2, .65), { vx: rnd(-.25, .25) }), nip: () => P(Math.random() < .5 ? 'heart' : 'nipbit', at(rnd(-.2, .3), rnd(.5, .75)), { life: 1.1, vx: rnd(-.35, .35) }), z: () => P('z', at(.25, .4), { life: 2, vy: .22, vx: .1 }), note: () => P('note', at(.5, .75), { life: .9 }), shine: () => P('shine', at(rnd(-.3, .3), rnd(.3, .7)), { life: .5, vy: 0 }), fly: () => P('fly', at(rnd(-.35, .35), rnd(.5, .8)), { life: 1.1, vy: rnd(-.1, .2), vx: rnd(-.6, .6) }), sick: () => P('sweat', at(.3, .7), { life: 1, vy: -.05 }), stars: () => { for (let i = 0; i < 3; i++) P('shine', at(.35, .75), { life: .8, vy: .3, vx: (i - 1) * .5 }); }, bang: () => P('bang', at(.2, .95), { life: .7, vy: .1, vx: 0 }), crumb: () => { for (let i = 0; i < 2; i++) P('crumb', at(.5, .15), { life: .45, vy: .7, vx: rnd(-.5, .5), g: 3 }); }, drip: () => P('drip', at(rnd(-.2, .4), rnd(.2, .5)), { life: .5, vy: .5, vx: rnd(-.6, .6), g: 3 }), rope: () => P('crumb', at(.45, rnd(.5, .8)), { life: .5, vy: .3, vx: rnd(-.6, .6), g: 3 }), soil: () => { for (let i = 0; i < 3; i++) P('crumb', at(rnd(.3, .5), .4), { life: .5, vy: rnd(.5, 1.1), vx: rnd(-.8, .8), g: 4 }); }, foam: () => P('puff', at(rnd(-.3, .3), rnd(.1, .5)), { life: .9, vy: .15, vx: rnd(-.2, .2) }), dust: () => P('puff', at(0, .08), { life: .35, vy: .1 }), hiss: () => P('hiss', at(.5, .62), { life: 1, vy: .05, vx: 0 }), slash: () => P('slash', at(.6, .42 + n * .05), { life: .3, vy: 0, vx: 0, flip: n }), puff: () => { for (let i = 0; i < 4; i++) P('puff', at(.3, .05), { life: .45, vy: .15, vx: (i - 1.5) * .5 }); }, fur: () => P('fur', at(rnd(-.2, .3), rnd(.3, .6)), { life: .9, vy: .1, vx: rnd(-.5, .5), tint: c.save ? '#' + new THREE.Color((FURS[c.save.coat.fur] || POINTS[c.save.coat.fur] || [0, 0xeadcc2])[1]).getHexString() : '#fff' }) })[kind]?.();
  },

  /* ---------- gifts from outside ---------- */
  /* a present is in the save from the moment the cat has it, so it never gets lost on the way */
  takeGift(c) { c.gift = some(['mouse', 'mouse', 'bird', 'fish', 'moth', 'leaf', 'sock']); (G.gifts ||= []).push({ kind: c.gift, x: c.x, z: c.z, room: 0, by: c.save.id, mouth: 1 }); H.hold(c); saveGame(); H.told(`${c.name} is back, with something in its mouth`); if (c.plan[0]?.gift) Object.assign(c.plan[0], H.behindGift()); },
  hold(c) { if (!c.rig) return; if (c.hold) c.hold.parent?.remove(c.hold); c.hold = null; if (!c.gift) return; const g = c.hold = giftModel(c.gift); g.scale.setScalar(inMouth(c.gift)); g.position.set(0, HEAD[1] - .07 - BONES.head[1], HEAD[2] + .17 - BONES.head[2]); c.rig.bone.head.add(g); },
  dropGift(c) { const g = G.gifts?.find(g => g.mouth && g.by === c.save.id), a = c.yaw; if (g) H.layGift(g, { x: c.x + Math.sin(a) * .7, z: c.z + Math.cos(a) * .7 }); },
  /* a present comes to lie on open floor, near a place or near the middle of the view */
  layGift(g, near) {
    delete g.mouth; const c = catBy(g.by), a = H.cats.find(q => q.save === c); if (a) { a.gift = null; H.hold(a); } const p = near && H.openFloor(near.x, near.z) && (HOME.mode === 'cat' || HOME.sees(near)) ? near : H.giftSpot(near, g); Object.assign(g, { x: p.x, z: p.z, room: 0 }); H.dirtChanged(); logIt('gift', c, G.last, { f: g.kind }); saveGame();
    H.told(`${c ? numbered(c) : 'Somebody'} ${g.kind === 'moth' ? 'caught' : 'brought'} you ${GIFTS[g.kind].a}. ${HOME.mode === 'cat' ? 'It is on the floor in the house' : 'Clean it up with the Hand'}`); HOME.refresh();
  },
  /* a cat that was called away, or left the house, does not keep what it carried */
  strayGifts() { for (const g of G.gifts || []) if (g.mouth) { const a = H.cats.find(c => c.save.id === g.by); if (!a || !a.gift || a.why !== 'gift' && !a.busy) return H.layGift(g, a && a.gift && a.spot == null ? { x: a.x, z: a.z } : null); } },
  /* floor in the main room that nothing stands on, and nothing tall stands in front of */
  openFloor: (x, z) => H.hides(x, z) === 0,
  /* how much of what lies there is behind something: 0 is in plain sight, 99 is no place at all */
  hides(x, z) {
    let n = 0; const r = 0, [i, j] = sqAt(r, x, z); if (squareIs(i, j) !== 'm' || !openAt(r, i, j) || DOOR.squares.some(q => q[0] === i && q[1] === j) || !onFloor(r, x, z, .2)) return 99; const T = H.tallAt(), M = mainNow(), dx = toX(r, DOOR.x), dz = toZ(r, M.d);
    for (const s of [-.2, 0, .2]) for (let d = .15; d < 3.4; d += .2) { const X = x + (d + s) * Math.SQRT1_2, Z = z + (d - s) * Math.SQRT1_2, q = sqAt(r, X, Z), h = Z > dz && Z < dz + .16 && Math.abs(X - dx) < .65 ? 1.55 : T.get(q + '') ?? ({ '#': .95, w: .95, y: .5 })[squareIs(...q)] ?? 0; if (h > d * Math.tan(TILT_HOME)) { n++; break; } }
    return n;
  },
  tallAt() { if (H.tall?.v === walkV) return H.tall.m; const m = new Map(); for (const f of itemsIn(0)) if (f.on == null && !FURN[f.kind].flat) { const h = FURN[f.kind].h + (standing(f).length ? .5 : 0); for (const q of squares(f)) m.set(q + '', h); } H.tall = { v: walkV, m }; return m; },
  giftSpot(near, not) {
    const g = grid(0), P = near || HOME.pan, l = g.free.map(k => { const i = k % g.R.w; return { x: toX(0, i + .5), z: toZ(0, (k - i) / g.R.w + .5) }; }), far = p => Math.hypot(p.x - P.x, p.z - P.z) + (HOME.sees(p) ? 0 : 60) + ((G.gifts || []).some(q => q !== not && !q.mouth && Math.hypot(q.x - p.x, q.z - p.z) < .7) ? 20 : 0) + ([...G.mess.filter(m => m.set).map(m => [m.px, m.pz]), ...G.spots.map(s => [toX(0, s.x), toZ(0, s.z)])].some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < .6) ? 10 : 0);
    const open = l.filter(p => H.openFloor(p.x, p.z)), best = (open.length ? open : l).map(p => [far(p) + (open.length ? 0 : H.hides(p.x, p.z) * 9), p]).sort((a, b) => a[0] - b[0])[0]; return best ? best[1] : { x: P.x, z: P.z };
  },
  pickGift() { }, messChanged() { H.dirtChanged(); HOME.refresh(); },

  /* ---------- drawing ---------- */
  setup() { firstColours(); H.light = sunLight(H.scene, 8); H.scene.add(H.shell, H.cal, H.things, H.marks, H.grid, H.dirt, H.step, H.leafBox()); H.items = buildItems(H.scene); H.items.onHit((b, hit) => { H.sound(b.soft ? 'pat' : b.sound); if (hit > 1.4) { H.noise({ x: b.p.x, z: b.p.z, r: b.r }, .4); if (!b.toy && b.by && b.p.y < .3 && !H.replay) { H.fun('knock', b.by, { i: b.on, f: b.name }); H.told(`${b.by.name} knocked the ${b.name} off`, 20); b.by = null; } } }); H.spats = scuffles(H); H.tape = new Tape(H); FILM.open(); },
  step: new THREE.Group(), frame: new THREE.Group(), leaf: new THREE.Group(), parcel: new THREE.Group(),
  leafBox() { // the front door: seen from outside, so whoever stands on the step is in full view
    const g = new THREE.Group(), B = builder(H.step, 6), D = builder(H.frame, 6), L = builder(H.leaf, 6), P = builder(H.parcel, 6); B.box(1.5, .16, .86, 0xa7a0a8, 0, -.24, .46, NC); B.box(1.4, .03, .76, 0xbab3b8, 0, -.08, .46, NC); B.done(); for (const q of [-1, 1]) D.box(.1, 1.5, .12, TM.t, q * .52, -.05, .02); D.box(1.24, .12, .16, TM.t, 0, 1.42, .02); D.done(); H.step.add(H.frame);
    L.box(.92, 1.4, .06, TM.d, .46, 0, 0); L.box(.5, .4, .07, TM.t, .46, .82, 0, NC); L.box(.42, .32, .08, 0xbfe0ea, .46, .86, 0, NC); L.box(.04, .32, .085, TM.t, .46, .86, 0, NC); L.box(.6, .42, .07, TM.q, .46, .18, 0, NC); L.box(.52, .34, .08, TM.d, .46, .22, 0, NC); L.ball(.045, 0xf0c25a, .82, .68, .05); L.done(); H.leaf.position.set(-.46, 0, .02); H.step.add(H.leaf);
    P.box(.52, .36, .42, 0xc99a62, 0, 0, 0); P.box(.09, .365, .425, 0xe8d3a0, 0, 0, 0, NC); P.box(.18, .1, .43, 0xfbf2e4, .15, .12, 0, NC); P.box(.09, .06, .02, 0xe4576b, 0, .365, 0, NC); P.done(); H.parcel.position.set(.1, -.04, .5); H.parcel.rotation.y = .25; H.step.add(H.parcel); return g;
  },
  /* the calendar hangs on the back wall, and is drawn again after each stamp */
  paintCalendar() { wipeGroup(H.cal); if (!H.calAt) return; const B = builder(H.cal, 6); CALENDAR.draw(B, H.calAt.x, H.calAt.z); B.done(); },
  /* shell: only the walls, the floor and the calendar are drawn. What stands in the house, and the save, are not touched */
  room(r, theme = G.house.theme, shell = false) {
    for (const g of [H.shell, H.cal, H.grid]) g.position.set(0, 0, 0); H.plan = null;
    H.shown = r; H.seen = theme; H.soft = null; paintTheme(theme); wipeGroup(H.shell); wipeGroup(H.grid); const P = houseNow(), M = mainNow(), X = P.w * SQ / 2, Z = P.d * SQ / 2, B = builder(H.shell, 6), L = builder(H.grid), big = M.w > 8, pat = THEMES[theme].pat, F = n => TM['f' + n % 3], out = (i, j) => squareIs(i, j) === '.'; H.step.position.set(toX(0, DOOR.x), 0, toZ(0, M.d));
    for (const a of P.areas) { const s = a !== P.main && a !== P.yard ? 1 : 0; B.box((a[2] + s) * SQ, .3, a[3] * SQ, TM.g, toX(r, a[0] - s + (a[2] + s) / 2), -.303, toZ(r, a[1] + a[3] / 2), NC); }
    const tile = (i, j, x, z, pat, F = n => TM['f' + n % 3]) => { const h = n => Math.floor(hash3(i + r * 9, j + 20, n) * 3); if (pat === 'tile') B.box(SQ - .05, .06, SQ - .05, F(h(3)), x, -.06, z, NC); else if (pat === 'plank') for (const q of [-1, 1]) B.box(SQ - (i % 3 === (j + (q > 0)) % 3 ? .04 : 0), .06, SQ / 2 - .025, F(Math.floor(hash3(Math.floor((i + j + (q > 0)) / 3), j * 2 + q + 20, 5 + r) * 3)), x, -.06, z + q * SQ / 4, NC); else B.box(SQ - (i % 2 ? .06 : 0), .06, SQ - (j % 2 ? .06 : 0), F((Math.floor(i / 2) + (j >> 1)) % 2), x - (i % 2 ? .03 : 0), -.06, z - (j % 2 ? .03 : 0), NC); };
    for (let i = 0; i < P.w; i++) for (let j = 0; j < P.d; j++) {
      const c = squareIs(i, j), x = toX(r, i + .5), z = toZ(r, j + .5); if (c === '.') continue; const wash = P.wash && i >= P.wash[0] && j >= P.wash[1] && j < P.wash[1] + P.wash[3], yard = P.yard && j >= P.yard[1] && i >= P.yard[0] && i < P.yard[0] + P.yard[2], den = P.den && i >= P.den[0] && j < P.den[3];
      if (wash) { for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(SQ / 2, .06, SQ / 2, (a * b > 0) ? 0xe9f3f2 : 0xb9d9de, x + a * SQ / 4, -.06, z + b * SQ / 4, NC); } else if (yard) yardFloor(B, theme, i, j, x, z); else tile(i, j, x, z, den ? pat === 'plank' ? 'tile' : 'plank' : pat, den && pat === 'tile' ? n => [0xc79f70, 0xcfa97b, 0xbf9665][n % 3] : undefined);
      const side = wash ? 0xb9d9de : yard ? YARD[theme].side : F(i + j); if (out(i, j + 1)) B.box(SQ - .04, .17, .03, side, x, -.24, z + SQ / 2 + .015, NC); if (out(i + 1, j)) B.box(.03, .17, SQ - .04, side, x + SQ / 2 + .015, -.24, z, NC); if (yard && out(i - 1, j)) B.box(.03, .17, SQ - .04, side, x - SQ / 2 - .015, -.24, z, NC);
    }
    for (const a of P.areas) { const cx = toX(r, a[0] + a[2] / 2), cz = toZ(r, a[1] + a[3] / 2); for (let i = 1; i < a[2]; i++) L.box(.025, .012, a[3] * SQ, LINE, toX(r, a[0] + i), .004, cz, NC); for (let i = 1; i < a[3]; i++) L.box(a[2] * SQ, .012, .025, LINE, cx, .004, toZ(r, a[1] + i), NC); }
    /* the two high walls. The one at the back runs on behind the separate room */
    const HH = 3.5; for (const [left, from, n0, den] of [[true, 0, M.d], [false, 0, M.w], ...(P.den ? [[false, P.den[0] - 1, P.den[2] + 1, 1]] : [])]) {
      const len = n0 * SQ, mid = left ? toZ(r, from + n0 / 2) : toX(r, from + n0 / 2), n = Math.round(len / .275), w = len / n, at = (u, y, dw, h, d, c, out, o = NC) => left ? B.box(d, h, dw, c, -X - .05 + out, y, mid + u, o) : B.box(dw, h, d, c, mid + u, y, -Z - .05 + out, o);
      for (let i = 0; i < n; i++) at(-len / 2 + w * (i + .5), .75, w, HH - .75, .1, den ? TM.w1 : i % 2 ? TM.w0 : TM.w1, 0); at(0, 0, len, .75, .1, TM.v, 0); const m = Math.round(len / .49); for (let i = 0; i < m; i++) at(-len / 2 + len / m * (i + .5), .19, .36, .42, .03, TM.q, .055); at(0, .74, len, .06, .05, TM.t, .07); at(0, 0, len, .1, .04, TM.t, .07); at(0, HH, len + .1, .08, .18, TM.t, .01);
      const mine = P.wins.filter(q => q.left === left && q.at >= from && q.at < from + n0 && (left || !!den === (!!P.den && q.at >= P.den[0]))).map(q => (q.at - from) * SQ - len / 2);
      for (const u of mine) { const y = 1.25; at(u, y - .1, 1.75, 1.75, .04, TM.t, .06); at(u, y, 1.57, 1.55, .05, SKY, .07); at(u, y, 1.57, .4, .055, HILL, .072); at(u, y, .05, 1.55, .06, TM.t, .08); at(u, y + .8, 1.57, .05, .06, TM.t, .08); at(u, SILL - .07, 1.95, .07, .46, 0xf6e8d4, .27, {}); for (const q of [-.7, .7]) at(u + q, SILL - .22, .07, .15, .3, TM.t, .18, {}); if (theme || big) { for (const q of [-1, 1]) for (let i = 0; i < 3; i++) at(u + q * .95 + (i - 1) * .1, y - .1, .07, 1.95, .1, i % 2 ? TM.k0 : TM.k1, .1); at(u, y + 1.86, 2.4, .045, .045, 0x7a4a34, .12); } }
      if (!big && !left) { at(-.35, 2.1, .56, .5, .02, 0xe4b4a2, .045); at(-.35, 2.66, .04, .04, .05, 0x5a3a30, .06); H.calAt = { x: mid + .72, z: -Z }; }
      if (big) for (let i = 0; i <= mine.length; i++) { const a = i ? mine[i - 1] : -len / 2 - 1.1, b = mine[i] ?? len / 2 + 1.1; if (!i && !left && !den) H.calAt = { x: mid + (a + b) / 2, z: -Z }; else if (b - a > 3.4) framed(at, (a + b) / 2, i + (left ? 0 : 2) + (den ? 1 : 0)); }
    }
    /* low walls between the areas, cut off so that nobody is hidden behind them */
    const low = (x0, z0, w, d, c) => { B.box(w, LOWALL - .06, d, c, x0, 0, z0); B.box(w + .06, .06, d + .06, TM.t, x0, LOWALL - .06, z0); }; const WT = 0xd3e8ea;
    for (let i = 0; i < P.w; i++) for (let j = 0; j < P.d; j++) if (squareIs(i, j) === '#') { let n = 1; if (squareIs(i, j - 1) === '#') continue; while (squareIs(i, j + n) === '#') n++; low(toX(r, i + .5), toZ(r, j + n / 2), .16, n * SQ, P.den && j < P.den[3] ? TM.v : WT); }
    if (P.wash) { const [x, z, w, d] = P.wash; low(toX(r, x + w / 2 - .5), toZ(r, z) - .08, (w + 1) * SQ, .16, WT); washThings(B, toX(r, x), toZ(r, z), w * SQ, d * SQ, toX(r, P.tub[0] + 1.5), toZ(r, P.tub[1] + 1)); }
    if (P.yard) yardThings(B, theme, P, r);
    B.done(); L.done(); H.paintCalendar(); if (shell) return; H.furnish(); H.dirtChanged(); plansChanged();
  },
  /* from far away the thin gaps in the floor would flicker, so they take almost the colour of the floor */
  soften(far) { if (H.soft === far) return; H.soft = far; const t = THEMES[H.seen]; setRow(TM.g.userData.i, shades(far ? mixHex(t.f[0], t.g, .15) : t.g)); },
  /* a look at the house in another size, before it is bought. Only the walls and floors of that size are drawn, moved so that they fit around what is there.
     Every piece, cat and toy stays where it is, and nothing in the save changes. Without a size it is the real house again */
  plan: null,
  preview(n) {
    if (n === G.house.size) n = null; if ((H.plan?.n ?? null) === (n ?? null)) return; const was = LAYOUT[G.house.size], P = LAYOUT[n ?? G.house.size], dx = (P.w - was.w) / 2 * SQ, dz = (P.d - was.d) / 2 * SQ, move = []; let to = []; planAs = n ?? null;
    try { H.room(0, G.house.theme, true); if (n != null) to = sills().map(L => ({ L, at: LEDGES.sill.map(s => useAt(L, s)), mid: placeOf3(L) })); } finally { planAs = null; }
    for (const g of [H.shell, H.cal, H.grid]) g.position.set(dx, 0, dz); H.step.position.x += dx; H.step.position.z += dz;
    /* the windows are in other places, and what is on a windowsill goes along to the nearest one on the same wall */
    const near = f => { const p = placeOf3(f), l = to.filter(t => t.L.turn === f.turn).map(t => ({ t, d: Math.hypot(t.mid.x + dx - p.x, t.mid.z + dz - p.z) })).sort((a, b) => a.d - b.d); return l.map(q => q.t); }, full = new Set();
    for (const f of G.house.items) if (typeof f.on === 'string') { H.place(f); if (n == null) continue; const g = H.models.get(f.id); for (const t of near(lowerOf(f))) { const i = [f.slot, 1 - f.slot].find(k => !full.has(t.L.id + k)); if (i == null) continue; full.add(t.L.id + i); g.position.x = t.at[i].x + dx; g.position.z = t.at[i].z + dz; break; } }
    for (const c of H.cats) if (c.rig && c.r === 0) { const f = n != null && typeof c.spot === 'string' && sills().find(q => q.id === c.spot), t = f && near(f)[0], o = f && placeOf3(f); c.rig.group.position.x = c.x + (t ? t.mid.x + dx - o.x : 0); c.rig.group.position.z = c.z + (t ? t.mid.z + dz - o.z : 0); }
    H.plan = n == null ? null : { n, dx, dz };
  },
  /* more floor: the middle of the room moves, so everything that is counted from the middle moves with it */
  grow(size) {
    const old = G.house.items.filter(f => typeof f.on === 'string').map(f => [f, lowerOf(f)]), a = LAYOUT[G.house.size], b = LAYOUT[size], dx = (a.w - b.w) / 2 * SQ, dz = (a.d - b.d) / 2 * SQ; if (H.spats.now) H.spats.stop(H.spats.now.a); G.house.size = size; plansChanged(); moveSills(old);
    for (const c of H.cats) { c.x += dx; c.z += dz; c.was = null; if (c.spot == null || c.busy) { c.spot = null; c.y = 0; } c.start([{ n: c.spot != null ? 'loaf' : 'sit', d: rnd(2, 5) }]); } for (const i of H.items.list) { i.p.x += dx; i.p.z += dz; } for (const g of G.gifts || []) { g.x += dx; g.z += dz; } for (const m of G.mess) if (m.set) { m.px += dx; m.pz += dz; }
    H.room(0); return [dx, dz];
  },
  /* saves from when a bigger house meant more rooms: everything moves into the one room, or into Storage when it does not fit */
  oneRoom() {
    /* saves from before the wash area and the yard: the middle of the house was somewhere else */
    if (!G.house.v) { G.house.v = 1; const L = LAYOUT[G.house.size], M = HOUSE[G.house.size], dx = (M.w - L.w) / 2 * SQ, dz = (M.d - L.d) / 2 * SQ; for (const m of G.mess) m.set = 0; for (const g of G.gifts || []) { g.x += dx; g.z += dz; } }
    for (const f of G.house.items.filter(f => f.room)) { G.house.items.splice(G.house.items.indexOf(f), 1); const p = findPlace(0, f.kind, f.x, f.z, f.turn); if (p) { Object.assign(f, { x: p.x, z: p.z, turn: p.turn, room: 0 }); G.house.items.push(f); plansChanged(); } else G.house.store.push(dyed(f.kind, f.skin)); }
    for (const m of G.mess) if (m.room) { m.room = 0; m.set = 0; } for (const s of G.spots) s.room = 0; for (const g of G.gifts || []) if (g.room) { Object.assign(g, freeSpot(0)); g.room = 0; }
  },
  /* the pieces of the room on show, what is in the bowls, and the loose things */
  furnish() {
    tidyTops(); for (const [id, g] of H.models) { const f = G.house.items.find(q => q.id === id); if (!f || (f.room || 0) !== H.shown) { H.things.remove(g); g.traverse(m => m.geometry?.dispose()); H.models.delete(id); } } for (const f of itemsIn(H.shown)) H.place(f); H.looks(); if (!H.items) return; solidsOf(H.shown); const L = H.items.list;
    const out = t => G.toys.includes(t) && !G.toysAway.includes(t) && H.inHand !== t; for (const t of PTOYS) { const b = L.find(q => q.kind === t); if (out(t) && !b) { const p = freeSpot(0); H.items.add(t, [p.x, .1, p.z], { r: 0 }); } }
    for (const f of G.house.items) { const k = { table: 'mug', coffee: 'mug', tsquare: 'mug', toval: 'mug', dresser: 'book' }[f.kind]; if (k && !standing(f).length && !L.some(b => b.on === f.id)) { const p = useAt(f, [f.kind === 'coffee' ? .1 : -.2, 0, .02]); H.items.add(k, [p.x, TOPS[f.kind] + (k === 'mug' ? .07 : .032), p.z], { r: f.room || 0, on: f.id }); } } for (const b of [...L]) { const f = b.on && G.house.items.find(q => q.id === b.on); if (b.on && (!f || standing(f).length)) H.items.remove(b); else if (b.toy && !out(b.kind)) H.items.remove(b); else b.g.visible = b.r === H.shown; }
  },
  /* a piece that is held floats a little, with what stands on it. One that was put up on something shows its real height at once */
  place(f, lifted, high = lifted ? f.on != null ? .04 : .16 : 0) { let g = H.models.get(f.id); if (!g) { g = build(dyed(f.kind, f.skin)); H.models.set(f.id, g); H.things.add(g); f.fills = null; } const p = placeOf3(f); g.position.set(p.x, (p.y || 0) - (f.on != null ? FURN[f.kind].foot || 0 : 0) + high, p.z); g.rotation.y = f.turn * Math.PI / 4; if (g.userData.tip) { delete g.userData.tip; g.rotation.z = 0; } const l = standing(f); if (g.userData.extra) g.userData.extra.visible = f.on == null && !l.length; for (const q of l) H.place(q, 0, high); return g; },
  looks() {
    if (H.tape) H.tape.stale = 1;
    for (const h of holders()) { const g = H.models.get(h.f.id); if (!g) continue; const q = HOLDS[h.f.kind][h.i], L = h.load, n = L ? (h.k === 'food' && !h.feeder ? L.n < .06 ? 0 : clamp(Math.ceil(L.n * BOWL / h.max - .12), 1, 3) : L.n < .06 ? 0 : Math.round(L.n / h.max * 20) / 20) : 0, key = n && L ? L.id + n : ''; const box = g.userData.fill ||= {}; if (box[h.i + 'k'] === key) continue; box[h.i + 'k'] = key; if (box[h.i]) { g.remove(box[h.i]); box[h.i].traverse(m => m.geometry?.dispose()); box[h.i] = null; } if (!key) continue; const c = (h.k === 'food' ? FOODS : DRINKS)[L.id].c; let m;
      if (h.k === 'water') { m = new THREE.Mesh(new THREE.CylinderGeometry(q.r, q.r, .012, 18), flat(c)); m.position.set(q.at[0], q.at[1] - .002 + .008 * n, q.at[2]); if (q.tank) { const t = q.tank, b = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h * n, 16), flat(c)); b.position.set(t.x - q.at[0], t.y + t.h * n / 2 - m.position.y, t.z - q.at[2]); m.add(b); } } else if (h.feeder) { m = new THREE.Mesh(new THREE.BoxGeometry(.37, .38 * n, .27), flat(c)); m.position.set(0, .47 + .19 * n, -.08); m.position.z = -.075; } else if (q.seats) { m = new THREE.Group(); for (const [x, z] of q.seats) { const p = kibble(n, c); p.position.set(x, q.at[1] + .002, z); p.scale.setScalar(q.r / .215); m.add(p); } } else { m = kibble(n, c); m.position.set(q.at[0], q.at[1] + .002, 0); m.scale.setScalar(q.r / .215); } g.add(m); box[h.i] = m; }
    /* the litter shows every visit: clumps, holes and paw marks, and grains on the floor in front. A full box is dark all over */
    for (const f of trays()) { const g = H.models.get(f.id); if (!g) continue; const M = litterMax(f), k = f.use < .5 ? 0 : Math.max(1, Math.min(9, Math.round(f.use / M * 9))); if (g.userData.tray === k) continue; g.userData.tray = k; if (g.userData.dirt) { wipeGroup(g.userData.dirt); g.remove(g.userData.dirt); g.userData.dirt = null; } if (!k) continue;
      const d = new THREE.Group(), B = builder(d, 8), y = USES[f.kind].wc[1] + .012, round = ['litterround', 'litterplant', 'litteregg', 'litterglobe'].includes(f.kind) ? .8 : 1; if (k === 9) B.cyl(.3, .3, .012, 0xb9a98c, 0, y, .02, { ...NC, seg: 14 });
      for (let i = 0; i < k; i++) { const x = (-.33 + (i * 5 % 9) * .082) * round, z = (-.04 + (i * 4 % 7) * .052) * round, r = .05 + (i % 3) * .012; B.ball(r, i % 3 === 1 ? 0x7a4e34 : i % 2 ? 0xb8a472 : 0xa08a60, x, y + .012, z, NC); if (i % 2 === 0) for (const [u, v, w] of [[0, 0, .034], [-.035, -.045, .015], [0, -.058, .015], [.035, -.045, .015]]) B.cyl(w, w, .008, 0xa99b84, x * -.8 + u, y + .008, .12 * round - i * .025 + v, { ...NC, seg: 8 }); }
      for (let i = 0; i < k * 2; i++) B.box(.035, .014, .035, i % 3 ? 0xcfc6b8 : 0xa9a08c, -.38 + (i * 7 % 18) * .045, 0, .5 + (i * 5 % 7) * .035, { ry: i, ...NC }); B.done(); g.add(d); g.userData.dirt = d; }
    // fur on beds and trees that nobody wiped for a while
    for (const f of itemsIn(H.shown)) if (sheds(f)) { const g = H.models.get(f.id), on = furry(f); if (!g || !!g.userData.fur === on) continue; if (!on) { g.remove(g.userData.fur); g.userData.fur = null; continue; } const d = new THREE.Group(), B = builder(d, 8), U = USES[f.kind], [x, y, z] = U.nap || U.perch || [0, .52, 0]; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .3 * Math.sqrt((i + .5) / 9); B.box(.09, .025, .04, i % 2 ? 0xf6f0e4 : 0xb7aa9c, x + Math.cos(a) * q * (U.tunnel ? 2 : 1), y + .015, z + Math.sin(a) * q, { ry: a * 1.7, ...NC }); } B.done(); g.add(d); g.userData.fur = d; }
  },
  dirtChanged() {
    if (H.tape) H.tape.stale = 1; wipeGroup(H.dirt); const B = builder(H.dirt, 8), r = H.shown; for (const m of G.mess) { const f = m.item && G.house.items.find(q => q.id === m.item); if ((m.room || 0) !== r) continue; if (!m.set) { const p = f ? placeOf3(f) : { x: toX(r, m.x), z: toZ(r, m.z) }, b = beside(r, p.x, p.z) || p; m.set = 1; m.px = b.x; m.pz = b.z; } const k = .4 + m.left * .2; if (m.wet) { B.cyl(.34 * k, .36 * k, .012, 0x8ecbe2, m.px, 0, m.pz, { ...NC, seg: 18 }); B.cyl(.15 * k, .16 * k, .014, 0xbfe6f4, m.px + .3 * k, 0, m.pz + .16 * k, { ...NC, seg: 14 }); } else for (let i = 0; i < 6 + m.left * 6; i++) { const a = i * 2.4, q = .06 * Math.sqrt(i) * 1.6; B.box(.06, .03, .06, m.food ? (i % 2 ? 0xb87843 : 0xd39a5e) : i % 2 ? 0x5a3a30 : 0x7a5440, m.px + Math.cos(a) * q, 0, m.pz + Math.sin(a) * q, { ry: a, ...NC }); } }
    for (const s of G.spots) if ((s.room || 0) === r) { const x = toX(r, s.x), z = toZ(r, s.z); if (s.dry) { for (let i = 0; i < 5; i++) B.cyl(.035, .04, .01, 0xd8c67a, x + Math.cos(i * 2.4) * .055 * i, 0, z + Math.sin(i * 2.4) * .055 * i, { ...NC, seg: 8 }); } else if (s.k === 'poo') for (const [q, y, a] of [[.13, 0, 0], [.095, .075, .035], [.055, .14, -.015]]) B.ball(q, y ? 0x7a4e34 : 0x6b4330, x + a, y + .03, z); else B.cyl(.22, .24, .012, 0xe8d86a, x, 0, z, { ...NC, seg: 16 }); } if (r === 0) drawFluff(B); B.done(); for (const g of G.gifts || []) if (!g.mouth && !g.room && r === 0) { if (!H.openFloor(g.x, g.z)) { const p = H.giftSpot(g, g); if (H.hides(p.x, p.z) < H.hides(g.x, g.z)) Object.assign(g, p); } /* something was put on it or in front of it */ const m = giftModel(g.kind); m.position.set(g.x, 0, g.z); m.rotation.y = YAW; m.scale.setScalar(1.3); H.dirt.add(m); }
  },
  sky(t = Date.now()) { const L = lightAt(hourOf(t)); repaint(SKY, L.sky); repaint(HILL, L.hill); repaint(LAMP, new THREE.Color(L.night > .35 ? 0xffe9a8 : 0xe9cfa4)); view.back.set(L.back); this.back = view.back.clone(); return L; }
};
/* ---------- what stands around in the wash area and the yard ---------- */
const SILL = 1.15, LOWALL = .95;
function framed(at, u, k) { const c = [0x8fb4cc, 0xe0a878, 0x9cc08a, 0xd98a9a][k % 4]; at(u, 1.62, .92, .72, .05, 0x7a4a34, .06); at(u, 1.68, .8, .6, .055, 0xfbf2e4, .065); at(u, 1.74, .66, .48, .06, c, .068); at(u, 1.8, .26, .2, .065, 0x4a3a44, .07); at(u - .09, 1.98, .07, .08, .065, 0x4a3a44, .07); at(u + .09, 1.98, .07, .08, .065, 0x4a3a44, .07); }
function washThings(B, x, z, w, d, tx, tz) {
  B.at(tx, tz); FURN.bath.draw(B); B.cyl(.025, .025, 1.15, 0xc9ccd0, .5, .5, -.42); B.box(.05, .05, .4, 0xc9ccd0, .5, 1.62, -.24); B.cyl(.13, .09, .06, 0xc9ccd0, .5, 1.56, -.06); B.ball(.07, 0xf0c25a, .34, .56, .12); B.ball(.045, 0xf0c25a, .34, .65, .15); B.box(.03, .02, .04, 0xe4803c, .34, .64, .2); B.at(0, 0);
  B.box(1.1, .025, .62, 0xe58fa0, tx, 0, tz + .85, NC); B.box(.96, .028, .48, 0xf3b4be, tx, 0, tz + .85, NC); // the mat a wet cat drips on
  const s = x + .36; B.box(.5, .5, .36, 0xf6f0e4, s, 0, z + .2); B.box(.58, .07, .42, 0xfffaf0, s, .5, z + .22); B.cyl(.15, .12, .05, 0xb9d9de, s, .53, z + .24, NC); B.cyl(.02, .02, .16, 0xc9ccd0, s, .57, z + .08);
  [0xe4576b, 0x5aa39b, 0xf0c25a].forEach((c, i) => { B.cyl(.045, .045, .14, c, x + .8 + i * .14, LOWALL, z - .06); B.cyl(.02, .02, .04, 0xfbf2e4, x + .8 + i * .14, LOWALL + .14, z - .06); }); for (const [i, c] of [[0, 0xf3b4be], [1, 0xfbf2e4]]) B.box(.34, .42, .05, c, x - .02 + i * 0 + w * .5 - .5 + i * .36, .42, z + .03); // bottles and towels
}
/* the yard matches the walls: a picket fence and grass, dark planks with lanterns, a deck with rope, or moss and bamboo */
const YARD = [{ side: 0x8a6a4a, g: [0x86b863, 0x7fb15e, 0x8dbe69], fence: 0xfbf6ec, bush: 0x5c9a4c, dot: 0xf7a8b4 }, { side: 0x3f3450, g: [0x5b4a63, 0x64526c, 0x54445c], fence: 0x7f739c, bush: 0x4a6a7c, dot: 0xcdbcf0 }, { side: 0xb08a5a, g: [0xd9b583, 0xe2c092, 0xcfa974], fence: 0xf4f7f4, bush: 0x7fae6a, dot: 0xffffff }, { side: 0x6f6a58, g: [0x93a56a, 0x8a9c62, 0x9bad72], fence: 0xb89a58, bush: 0x587f4a, dot: 0xe4576b }];
function yardFloor(B, t, i, j, x, z) {
  const Y = YARD[t], h = n => hash3(i, j + 40, n); if (t === 1 || t === 2) { for (const q of [-1, 1]) B.box(SQ / 2 - .03, .06, SQ, Y.g[(i * 2 + (q > 0)) % 3], x + q * SQ / 4, -.06, z, NC); return; }
  B.box(SQ, .06, SQ, Y.g[Math.floor(h(1) * 3)], x, -.06, z, NC); if (t === 3 && h(2) < .3) B.cyl(.2, .22, .02, 0xb7b2a4, x, 0, z, { ...NC, seg: 9 }); else for (let k = 0; k < 2; k++) if (h(3 + k) < .55) B.box(.03, .07, .03, 0x6da24f, x + (h(5 + k) - .5) * .4, 0, z + (h(7 + k) - .5) * .4, NC); if (h(9) < .1 && t !== 3) { B.box(.05, .05, .05, Y.dot, x, .05, z, NC); B.box(.02, .05, .02, 0x5c9a4c, x, 0, z, NC); }
}
function yardThings(B, t, P, r) {
  const Y = YARD[t], [ax, az, aw, ad] = P.yard, x0 = toX(r, ax) + .06, x1 = toX(r, ax + aw) - .06, z0 = toZ(r, az), z1 = toZ(r, az + ad) - .06, FH = .46;
  const run = (xa, za, xb, zb) => { const len = Math.hypot(xb - xa, zb - za), al = Math.abs(xb - xa) > .1, put = (u, y, w, h, d, c) => { const k = u / len, x = lerp(xa, xb, k), z = lerp(za, zb, k); al ? B.box(w, h, d, c, x, y, z) : B.box(d, h, w, c, x, y, z); }, n = Math.round(len / (t === 1 ? .16 : t === 3 ? .13 : .19));
    if (t === 2) { const m = Math.max(1, Math.round(len / 1.1)); for (let i = 0; i <= m; i++) { put(len * i / m, 0, .1, FH + .06, .1, Y.fence); } for (const y of [.2, .38]) put(len / 2, y, len, .035, .035, 0xc9a56a); return; }
    if (t === 3) { for (let i = 0; i <= n; i++) put(len * i / n, 0, .07, FH - (i % 2) * .05, .06, i % 3 ? Y.fence : 0xa3863f); for (const y of [.12, .33]) put(len / 2, y, len, .03, .09, 0x6b4a34); return; }
    for (let i = 0; i <= n; i++) put(len * i / n, 0, t ? .05 : .12, FH - (t ? .06 : 0), .04, Y.fence); if (t) put(len / 2, FH - .06, len, .06, .1, Y.fence); else for (const y of [.12, .32]) put(len / 2, y, len, .05, .06, 0xe6ddcc); };
  run(x0, z0 + .1, x0, z1); run(x1, z0 + .1, x1, z1); run(x0, z1, x1, z1);
  for (const [bx, bz] of P.bushes) { const x = toX(r, bx + 1), z = toZ(r, bz + 1), b = Y.bush, l = mixc(b, .16); if (t === 3) { B.ball(.46, b, x, .36, z); B.ball(.3, l, x + .1, .62, z - .05); } else for (const [q, w, y, s] of [[-.2, .12, .26, .32], [.2, .15, .28, .33], [0, -.18, .34, .36], [.05, .05, .5, .26]]) B.ball(s, s > .33 ? l : b, x + q, y, z + w); for (let i = 0; i < 6; i++) B.ball(.045, Y.dot, x + Math.cos(i * 2.1) * .33, .4 + (i % 3) * .13, z + Math.sin(i * 2.1) * .3 + .06, NC); }
  if (t === 1) for (const x of [x0, x1]) { B.box(.14, .2, .14, LAMP, x, FH, z1, NC); B.box(.2, .04, .2, 0x3f3450, x, FH + .2, z1); B.box(.18, .03, .18, 0x3f3450, x, FH - .02, z1); }
}
/* what cats bring home: how it is called, what happens to it, and its model. It lies on its side with the belly to the player, so it reads well from far away */
const GIFTS = {
  mouse: { a: 'a dead mouse', n: 'dead mouse', end: 'The mouse goes outside' }, bird: { a: 'a dead bird', n: 'dead bird', end: 'The bird gets a small grave' }, fish: { a: 'somebody’s fish', n: 'fish', end: 'You hope nobody misses it' },
  moth: { a: 'a moth', n: 'moth', end: 'It flies off after all' }, leaf: { a: 'a leaf', n: 'leaf', end: 'It goes on the shelf' }, sock: { a: 'a stolen sock', n: 'stolen sock', end: 'One neighbour has a cold foot' }
};
const inMouth = k => k === 'leaf' ? .58 : .36; // how large a present is drawn while a cat carries it
const giftModel = k => {
  const g = new THREE.Group(), B = builder(g, 8), Q = { id: TOY_ID }, egg = (r, a, b, c, col, x, y, z, o) => B.put(new THREE.SphereGeometry(r, 12, 9).scale(a, b, c), col, x, y, z, { ...Q, ...o }), rod = (w, h, d, c, x, y, z, o) => B.box(w, h, d, c, x, y, z, { ...Q, ...o }), cross = (x, y, z) => { for (const q of [-1, 1]) rod(.06, .018, .018, 0x3a2430, x, y, z, { rz: q * .8 }); };
  ({
    mouse() { egg(.13, 1.35, .8, .95, 0xa9a3b4, -.02, .1, 0); egg(.1, 1.2, .7, .7, 0xe6e0ea, -.02, .09, .065); egg(.095, 1.15, .85, .95, 0xa9a3b4, .19, .09, .01); B.ball(.028, 0xf07f92, .3, .085, .02, Q); egg(.062, 1, 1, .5, 0xf0a9b0, .13, .18, -.02); cross(.21, .1, .1); for (const x of [-.13, -.05, .06]) rod(.03, .03, .1, 0xf0a9b0, x, .03, .15); [[-.23, .02, .06], [-.32, .05, .06], [-.4, .1, .05]].forEach(([x, z, w], i) => rod(.11, .035, .035, 0xf0a9b0, x, .02, z, { ry: -.3 * i })); },
    bird() { egg(.13, 1.35, .8, .95, 0x5f8fc0, 0, .1, 0); egg(.1, 1.15, .75, .7, 0xf3ddc0, .02, .09, .065); egg(.09, 1, .95, 1, 0x5f8fc0, .19, .1, .01); rod(.09, .035, .045, 0xf0b23c, .3, .08, .02); cross(.2, .115, .105); rod(.17, .03, .1, 0x3f6796, -.23, .07, -.01, { ry: .25 }); rod(.2, .03, .13, 0x3f6796, -.04, .17, -.05, { ry: -.35 }); for (const x of [-.07, .02]) { rod(.022, .022, .13, 0xf0b23c, x, .1, .16); rod(.06, .022, .022, 0xf0b23c, x, .1, .225); } },
    fish() { egg(.13, 1.6, .5, .95, 0x7fb6d6, .03, .07, 0); egg(.1, 1.6, .45, .55, 0xf0f4f2, .03, .07, .065); B.put(new THREE.ConeGeometry(.12, .16, 4), 0x4f8cb0, -.23, .07, 0, { ...Q, rz: -Math.PI / 2 }); rod(.13, .03, .06, 0x4f8cb0, .03, .08, -.13); cross(.16, .115, .06); },
    moth() { egg(.05, 2.2, .9, .9, 0xf0e2c8, 0, .06, 0); for (const q of [-1, 1]) { egg(.12, 1, .16, 1.15, 0xd98a5a, .06, .05, q * .13); egg(.085, 1, .18, 1.1, 0xe9b584, -.09, .05, q * .11); B.ball(.032, 0x5a3a30, .07, .065, q * .15, Q); rod(.08, .015, .015, 0x5a3a30, .15, .07, q * .03, { ry: q * -.4 }); } },
    leaf() { for (const [x, w] of [[-.085, .07], [-.055, .125], [-.02, .155], [.02, .145], [.055, .105], [.085, .055], [.11, .02]]) rod(.036, .016, w, x < -.03 ? 0x62a044 : 0x74b552, x, 0, 0); rod(.2, .012, .014, 0x3f7038, -.02, .012, 0); rod(.05, .016, .02, 0x3f7038, -.125, 0, 0); }, // small and green, and pointed at one end
    sock() { rod(.3, .08, .13, 0xe4576b, .02, 0, -.06); rod(.13, .08, .2, 0xe4576b, .12, 0, .04); rod(.07, .09, .14, 0xfbf2e4, -.12, 0, -.06); rod(.05, .085, .135, 0xfbf2e4, 0, 0, -.06); rod(.135, .085, .05, 0xfbf2e4, .12, 0, .12); }
  })[k]?.(); B.done(); if (k === 'leaf') for (const m of g.children) { m.rotation.x = .75; m.position.y = .055; } /* tipped up, so that its shape shows */ return g;
};
const themePic = i => PIC['H' + i] ||= (() => { const r = H.shown, t = H.seen; planAs = 0; H.room(0, i, true); const c = studio(62, 58, s => { const up = [H.shell, H.step]; up.forEach(g => s.add(g)); view.turn(TILT_HOME, YAW); view.back.set(0xbfe0f2); view.aim(V(0, 1.15, 0), 9.4, 0); view.faces([]); }); H.scene.add(H.shell, H.step); planAs = null; H.room(r, t); return c; })();
