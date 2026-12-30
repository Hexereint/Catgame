/* replay.js: the cat camera. A yellow line in the cat log opens a clip (home/film.js) and plays exactly what is on it, the same every time.
   What the player missed was not filmed, so the first time somebody asks, the scene is played once with the real rules in the room of that day. That take is kept like any other clip.
   The clip has its own room, furniture, toys and light. The house itself waits, and nothing in here changes the save. */
const REPLAY = (() => {
  let now = null; const LONG = 15, FAR = 19, AFTER = 4.6; // seconds: the longest scene, the longest run through the house, and how long it goes on after the thing itself
  const sceneOf = q => q.k === 'fun' ? q.m : q.k === 'pee' || q.k === 'poo' ? 'floor' : q.k, pieces = () => G.house.items.filter(f => !f.room), copy = o => JSON.parse(JSON.stringify(o));
  /* the cats and things a scene needs, or nothing if somebody moved out or the piece is gone */
  function cast(q) {
    const m = sceneOf(q), S = SCENES[m], M = MOMENTS[m], a = catBy(q.c), need = !!(M?.two || q.o), b = q.o ? catBy(q.o) : null; if (!S || !a || need && !b) return null; let f = null, h = null;
    if (m === 'knock') { const l = pieces().filter(p => M.at.includes(sortOf(p)) && !G.house.items.some(o => o.on === p.id) && (ON_TOP[sortOf(p)] || 'mug') === q.f); f = l.find(p => p.id === q.i) || l[0]; if (!f) return null; }
    else if (M?.at || m === 'mess' && q.f !== 'food' && q.f !== 'water') { const l = pieces().filter(p => p.on == null); f = l.find(p => p.id === q.i && baseOf(p.kind) === baseOf(q.f)) || l.find(p => baseOf(p.kind) === baseOf(q.f)); if (!f) return null; }
    if (m === 'snatch' || m === 'self' || m === 'mess' && !f) { const l = holders(m === 'mess' ? q.f : 'food'); h = l.find(p => p.f.id === q.i) || l[0]; if (!h) return null; }
    return { m, S, a, b, f, h };
  }
  const waiting = q => H.tape?.cuts.find(c => c.q === q), can = q => filmed(q) && (q.v ? FILM.has(q.v) || !!waiting(q) : !!(q.s && FILM.has(q.s)) || !!cast(q));

  /* ---------- another room in the place of the real one: on, and off again without a trace ---------- */
  let real = null;
  function swap(room) {
    H.replay = 1; real = { shown: H.cats.map(a => [a, a.rig?.group.visible]), H: {}, room: [G.house.size, G.house.theme], jolts: [] }; for (const k of ['models', 'things', 'dirt', 'items', 'tape', 'cats', 'spats']) real.H[k] = H[k]; for (const g of [H.things, H.dirt, H.items.root]) g.visible = false;
    for (const a of H.cats) if (a.rig) { a.rig.group.visible = false; a.rig.mouth.visible = false; if (a.hold) a.hold.visible = false; } H.models = new Map(); H.things = new THREE.Group(); H.dirt = new THREE.Group(); H.scene.add(H.things, H.dirt); H.items = buildItems(H.scene); H.tape = null; H.cats = []; real.same = 0; look(room);
  }
  /* the game as it was in that room. Rules that ask G get the answers of that day; saving is off, and it all happens in one go */
  function within(room, f, more) { const g = G, off = saveOff; saveOff = true; G = Object.assign({}, g, more?.(), copy({ mess: room.mess, spots: room.spots, gifts: room.gifts, toys: room.toys }), { toysAway: [], house: { ...g.house, size: room.size, theme: room.theme, items: copy(room.items), store: [] } }); const hand = H.inHand; H.inHand = null; plansChanged(); try { return f(); } finally { G = g; saveOff = off; H.inHand = hand; plansChanged(); } }
  const look = room => within(room, dress); // the furniture, the bowls and the floor of one moment
  function dress() { const r = [G.house.size, G.house.theme], at = real.at || real.room; if (r[0] !== at[0] || r[1] !== at[1]) { real.at = r; H.room(0); } else { H.furnish(); H.dirtChanged(); } }
  function unswap() {
    const o = real; if (!o) return; for (const g of [H.things, H.dirt, H.items.root]) { H.scene.remove(g); g.traverse(m => m.geometry?.dispose()); } Object.assign(H, o.H); for (const g of [H.things, H.dirt, H.items.root]) g.visible = true; for (const [a, v] of o.shown) if (a.rig) { a.rig.group.visible = !!v; a.was = null; a.holdT = 0; if (a.hold) a.hold.visible = true; wearNow(a.rig, a.save); }
    H.replay = 0; real = null; if (o.at) H.room(0); else solidsOf(0); H.sky();
  }

  /* ---------- one take of something nobody saw ---------- */
  /* a place where the camera sees everything */
  function openPlace() { let best = null, bd = -1e9; for (let i = 0; i < 40; i++) { const p = i % 2 ? roomy({ r: 0 }) : freeSpot(0), d = -H.hides(p.x, p.z) * 3 - Math.hypot(p.x, p.z) * .15 + Math.random() + (openAt(0, ...sqAt(0, p.x + 1, p.z)) && openAt(0, ...sqAt(0, p.x, p.z + 1)) ? 1 : 0); if (d > bd) { bd = d; best = p; } } return best; }
  function actor(c, W) {
    const s = Object.assign(c, { open: 1, need: null, ill: 0, hurt: 0, food: Math.max(60, c.food), water: Math.max(60, c.water) }), a = new Cat(s, W, 0); a.rig = now.rigs(c); a.plan = []; a.why = ''; a.over = 0; a.decide = () => { a.over++; return a.rest ? a.rest.shift() || { n: 'sit', d: 60 } : { n: 'sit', d: 4, look: 1 }; };
    a.hold2 = l => { a.spot = null; a.plan = l.slice(); a.next(); a.P = pose(POSE[a.step.n === 'sleep' ? 'sleep' : a.step.n === 'purr' ? 'loaf' : 'sit']); }; a.finds = () => true; return a;
  }
  /* the other cats were at home too. They mind their own business: a nap on a bed, a wash, a short walk */
  function crowd(W, P, l) {
    const beds = pieces().filter(f => f.on == null && USES[f.kind]?.nap && f !== now.C.f); for (const c of l) {
      const a = actor(c, W), bed = Math.random() < .6 && beds.length && beds.splice(Math.floor(Math.random() * beds.length), 1)[0]; if (bed) { const p = useAt(bed, USES[bed.kind].nap); Object.assign(a, { x: p.x, y: p.y, z: p.z, yaw: rnd(-3, 3) }); a.plan = [{ n: 'sleep', d: 99, p: 'sleep' }]; a.next(); a.spot = bed.id; a.P = pose(POSE.sleep); }
      else { let p = freeSpot(0); for (let i = 0; i < 12 && (Math.hypot(p.x - P.x, p.z - P.z) < 1.3 || W.cats.some(o => Math.hypot(o.x - p.x, o.z - p.z) < .7)); i++) p = freeSpot(0); Object.assign(a, { x: p.x, z: p.z }); const n = some(['sit', 'loaf', 'groom', 'sit']); a.plan = [{ n, d: rnd(2, 8), look: 1 }]; a.next(); a.P = pose(POSE[n === 'groom' ? 'sit' : n]); a.decide = () => some([{ n: 'sit', d: rnd(2, 5), look: 1 }, { n: 'loaf', d: rnd(4, 8) }, { n: 'groom', d: rnd(3, 6) }, { n: 'go', ...freeSpot(0, a, 1.6), r: .3 }]); } W.cats.push(a);
    }
  }
  function take(q, C, room) {
    const night = lightAt(hourOf(q.t)).night > .5; let hit = null, T = 0; const W = Object.assign(Object.create(H), { replay: 1, time: 100, cats: [], easy: false, tool: '', lure: null, treat: null, posing: null, shown: 0, told() { }, fun() { hit ??= T; }, noise() { }, fed() { }, hurt() { }, washed() { }, messChanged() { }, ambush() { }, hour: () => hourOf(q.t), dark: () => night, spats: { now: 1, stop() { } } }), P1 = W.tape = H.tape = new Tape(W);
    W.kick = (c, b, k = 1) => { if (!b || Math.hypot(b.p.x - c.x, b.p.z - c.z) > 1.3) return; const a = Math.atan2(b.p.x - c.x, b.p.z - c.z), v = b.toy ? 1.6 : k > 1 ? 2.3 : .5 * k; /* the last push always sends it over the edge */ H.items.push(b, V(b.p.x, b.p.y + b.h.y * .6, b.p.z), V(Math.sin(a) * v, b.toy ? .7 : .15, Math.cos(a) * v).multiplyScalar(b.m)); };
    /* what the scene leaves behind: the very thing that lay there when the player came home, or a new one like it */
    W.dropGift = c => { G.gifts.push({ kind: q.f, x: c.x + Math.sin(c.yaw) * .7, z: c.z + Math.cos(c.yaw) * .7, room: 0, by: c.save.id }); c.gift = c.hold = null; H.dirtChanged(); };
    W.puddle = (c, k) => { G.spots.push(now.left || { k, x: (c.x - Math.sin(c.yaw) * .24) / SQ + ROOMSIZE[0].w / 2, z: (c.z - Math.cos(c.yaw) * .24) / SQ + ROOMSIZE[0].d / 2, room: 0, by: c.save.id }); H.dirtChanged(); };
    W.spilled = () => { if (now.left) G.mess.push(now.left); else if (C.h) spillFood(C.h); else makeMess(C.f); H.dirtChanged(); };
    const a = actor(C.a, W), b = C.b ? actor(C.b, W) : null, { f, h } = C, left = now.left; W.cats = [a, b].filter(Boolean); const P = W.stagePlace = C.m === 'floor' && left ? { x: toX(0, left.x), z: toZ(0, left.z) } : f ? placeOf3(f) : h ? bowlAt(h) : openPlace(); let item = null; H.items.onHit((b, n) => { H.sound(b.soft ? 'pat' : b.sound); if (C.m === 'knock' && b === item && n > 1.2 && b.p.y < .3) hit ??= T; });
    if (b) Object.assign(b, { x: P.x, z: P.z, y: 0, yaw: YAW_TO_YOU + rnd(-.5, .5) }); if (C.m === 'knock') { item = H.items.list.find(t => t.on === f.id); if (item) H.items.reset(item); } if (C.m === 'gift') { a.gift = q.f; a.hold = 1; }
    if (C.m === 'steal') { item = H.items.list.find(t => t.kind === q.f); const p = beside(0, P.x + .5, P.z + .5) || P; if (!item) item = H.items.add(PTOYS.includes(q.f) ? q.f : 'ball', [p.x, .1, p.z], { r: 0 }); item.p.set(P.x + .42, item.h.y + .01, P.z + .42); item.v.set(0, 0, 0); H.items.wake(item); }
    const from = f || h ? beside(0, P.x, P.z) || P : P; let at = null, d0 = 1e9; for (let i = 0; i < 30; i++) { const p = freeSpot(0), d = Math.abs(Math.hypot(p.x - from.x, p.z - from.z) - 1.7) + (H.hides(p.x, p.z) ? .8 : 0); if (d < d0) { d0 = d; at = p; } } Object.assign(a, { x: at.x, z: at.z, y: 0, yaw: Math.atan2(P.x - at.x, P.z - at.z) }); a.step = null; C.S.set?.(a, b, f, h);
    const l = C.S.act(a, W, b, f, item || h, q); if (!l) return null; const g1 = C.m !== 'dash' && l.find(s => s.n === 'go'); if (g1 && Math.hypot(a.x - g1.x, a.z - g1.z) > 1.5) { let bd = 1e9; for (let i = 0; i < 30; i++) { const p = freeSpot(0, g1), r = route(0, p, g1), d = Math.abs(Math.hypot(p.x - g1.x, p.z - g1.z) - 1.1) + (r ? r.length * .3 : 9); if (d < bd) { bd = d; at = p; } } Object.assign(a, { x: at.x, z: at.z, yaw: Math.atan2(g1.x - at.x, g1.z - at.z) }); } // nobody wants to watch a long walk
    a.plan = [{ n: 'sit', d: .9 }, ...l]; a.over = 0; a.next(); crowd(W, P, G.cats.filter(c => c !== C.a && c !== C.b && c.home)); const start = W.time, dt = 1 / 30;
    for (; ;) {
      T += dt; W.time += dt; for (const c of W.cats) c.update(dt); if (T < .05) for (const c of W.cats) c.mouthT = 0; H.items.step(dt, W.cats.map(a => ({ x: a.x, y: a.y, z: a.z, r: .2, vx: Math.sin(a.yaw) * a.vel, vz: Math.cos(a.yaw) * a.vel }))); P1.tick();
      if (a.over || T > (C.m === 'dash' ? FAR : LONG) || hit != null && T > hit + AFTER) break;
    }
    return { ok: hit != null || q.k !== 'fun', clip: P1.cut(start, W.time, { at: start + (hit ?? Math.max(0, T - AFTER)), t: q.t, m: C.m, who: [q.c, q.o].filter(Boolean) }) };
  }
  async function make(q) {
    const s = q.s && await FILM.load(q.s) || { ...copy(roomState()), loose: [], cats: homeCats().filter(c => !onHunt(c) && !c.stay) }, room = { ...s }, mine = m => m.by === q.c; now.left = null;
    /* what this cat left on the floor is not there yet when the scene starts */
    const cut = (k, f) => { const i = room[k].findIndex(f); if (i >= 0) { now.left = room[k][i]; room[k] = room[k].filter((_, j) => j !== i); } }; if (q.k === 'pee' || q.k === 'poo') cut('spots', m => mine(m) && m.k === q.k); if (q.k === 'mess') cut('mess', m => mine(m) && (m.item ? m.item === q.i : !!m.food === (q.f === 'food'))); if (q.k === 'gift') room.gifts = room.gifts.filter(g => !(mine(g) && g.kind === q.f));
    await needCats([...s.cats, catBy(q.c), q.o && catBy(q.o)].filter(Boolean)); if (!now) return null; let best = null; const others = new Map(), cats = s.cats.map(c => ({ ...c, home: 1 })); for (const id of [q.c, q.o]) if (id && !cats.some(c => c.id === id) && catBy(id)) cats.push({ ...catBy(id) });
    now.rigs = c => { const w = homeCats().find(k => k.id === c.id); if (w && lookKey(w) === lookKey(c)) return rigFor(w); if (!others.has(c.id)) others.set(c.id, buildCat(c, RIG_ID(others.size + 11))); return others.get(c.id); };
    H.mute = 1; try { for (let i = 0; i < 4 && !best?.ok; i++) { swap(room); try { const t = within(room, () => { const C = now.C = cast(q); if (!C) return null; for (const [k, ...p] of s.loose) { const b = H.items.list.find(b => itemKey(b) === k); if (b && p.length === 7 && b.toy) { b.p.fromArray(p); b.q.fromArray(p, 3); } } return take(q, C, room); }, () => ({ ...copy(G), cats: copy(cats), log: [] })); if (t) best = t; } finally { unswap(); } } } finally { H.mute = 0; for (const r of others.values()) r.free(); }
    if (!best) return null; const clip = copy(best.clip); q.v = FILM.key(q.t); await FILM.save(q.v, clip); saveGame(); return clip;
  }

  /* ---------- playing a clip ---------- */
  async function play(q, back) {
    if (now) stop(); const [t] = logLine(q); const box = ask({ title: 'Cat camera', cls: 'cam', html: `<div class="screen"><canvas></canvas><b class="rec">Replay</b><time>${clockText(q.t)}</time><p class="soft">One moment</p></div><p>${t}</p>`, buttons: [['Back to the log', () => back?.(), 'alt'], ['Watch again', null, 'rose']] });
    const again = box.querySelector('.rose'), it = now = { q, box, cv: box.querySelector('canvas') }, gone = () => now !== it || !box.isConnected || APP.name !== 'home', quit = () => { if (now === it) now = null; }; again.disabled = true; again.onclick = () => { if (now === it && it.clip) rewind(); };
    /* it happened a moment ago: the camera is still running */
    for (let c, i = 0; (c = waiting(q)) && i < 90; i++) { if (H.time - c.at > 2.5) { H.tape.finish(c, H.time); break; } await new Promise(r => setTimeout(r, 100)); if (gone()) return quit(); }
    let clip = null; try { clip = q.v ? await FILM.load(q.v) : await make(q); if (clip) await needCats(clip.cats.map(c => c.c)); } catch (e) { console.error(e); clip = null; } if (gone()) return quit(); const p = box.querySelector('.screen p'); if (!clip) { p.textContent = q.v ? 'This clip is gone' : 'The camera missed this one'; if (q.v) q.v = 'x'; return quit(); } p.remove();
    /* the room behind the box stays as a still picture, because the camera needs the canvas */
    const still = it.still = document.createElement('canvas'); still.id = 'still'; still.width = view.w; still.height = view.h; still.style.cssText = $('view').style.cssText; const g = still.getContext('2d'); view.draw(H.scene); g.drawImage($('view'), 0, 0); g.drawImage(fxCv, 0, 0); fxCv.after(still); fx2.clearRect(0, 0, view.w, view.h); it.parts = parts.splice(0);
    it.clip = clip; thread(clip); it.room = it.rooms[0]; swap(it.room.d); H.sky(clip.hour); it.toys = {}; cats(); APP.over = frame; size(); rewind();
  }
  /* from the clip's list to one track for each cat and thing */
  function thread(clip) {
    const last = {}; now.ev = clip.ev.map(([t, y, k, d]) => { if (y === 'c') { const l = last[k]; last[k] = d = l ? d.map((v, i) => v + l[i]) : d; } return { t, y, k, d }; }); now.rooms = now.ev.filter(e => e.y === 's'); now.loose = {}; for (const e of now.ev) if (e.y === 'i') (now.loose[e.k] ||= []).push(e); path();
  }
  /* the way of the camera is worked out before the clip starts, so it is the same each time. It hangs still while the cats stay in the middle of the picture, and turns after them when they leave it */
  function path() {
    const { clip } = now, who = clip.who.length ? clip.who : [0], at = who.map(i => now.ev.filter(e => e.y === 'c' && e.k === i)), dash = clip.m === 'dash', pos = (l, t, m) => { while (m.i + 1 < l.length && l[m.i + 1].t <= t) m.i++; const e = l[m.i]; return e && [e.d[0] / 1000, e.d[1] / 1000, e.d[2] / 1000]; }, marks = who.map(() => ({ i: 0 })), eyes = now.eyes = [], goal = [];
    for (let t = 0; t <= clip.dur + 100; t += 50) { const p = who.map((_, i) => pos(at[i], t, marks[i])), a = p[0] || [0, 0, 0], b = p[1], two = b && Math.hypot(a[0] - b[0], a[2] - b[2]) < 2.6; goal.push(two ? [(a[0] + b[0]) / 2, .38 + (a[1] + b[1]) * .3, (a[2] + b[2]) / 2] : [a[0], .38 + a[1] * .6, a[2]]); }
    /* a calm camera shows a run from one place, far enough away to see all of it */
    const lo = [0, 2].map(k => Math.min(...goal.map(g => g[k]))), hi = [0, 2].map(k => Math.max(...goal.map(g => g[k]))); now.wide = dash ? 6 : 3.7; if (calm && dash) { const span = Math.hypot(hi[0] - lo[0], hi[1] - lo[1]); now.wide = clamp(span + 1.6, 6, 15); for (const _ of goal) eyes.push([(lo[0] + hi[0]) / 2, .4, (lo[1] + hi[1]) / 2]); return; }
    const h = goal[Math.min(goal.length - 1, Math.round(clip.hit / 50))], s = goal[0]; let e = Math.hypot(h[0] - s[0], h[2] - s[2]) < 1.7 && !dash ? [(h[0] * 2 + s[0]) / 3, h[1], (h[2] * 2 + s[2]) / 3] : s.slice(); const free = dash ? .25 : .55, k = 1 - Math.exp(-.05 * (dash ? 6 : calm ? 1.6 : 3)); let go = 0;
    for (const g of goal) { const d = Math.hypot(g[0] - e[0], g[2] - e[2]); if (d > free) go = 1; else if (d < free * .3) go = 0; if (go) for (const i of [0, 2]) e[i] += (g[i] - e[i]) * k; e[1] += (g[1] - e[1]) * k * .6; eyes.push(e.slice()); }
  }
  const eyeAt = t => { const l = now.eyes, i = Math.min(l.length - 1, Math.floor(t / 50)), a = l[i], b = l[Math.min(l.length - 1, i + 1)], f = clamp(t / 50 - i, 0, 1); return V(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)); };
  /* the cats on the clip, as they looked then: the same bodies as in the house, or a borrowed one for a cat that has changed or moved out */
  function cats() { now.cast = now.clip.cats.map((q, i) => { const w = homeCats().find(c => c.id === q.id), own = w && lookKey(w) === q.look && !(G.run?.party || []).includes(w.id), r = own ? rigFor(w) : buildCat(q.c, RIG_ID(i + 11)); dressRig(r, q.c.breed, q.worn); r.wornKey = q.worn.join(); if (r.group.parent !== H.scene) H.scene.add(r.group); return { q, r, own, was: null, mouth: 0, on: 0 }; }); }
  function size() { const c = now.cv, w = Math.max(90, Math.round(c.clientWidth / APP.scale)), h = Math.round(w * .72); c.width = w; c.height = h; view.size(w, h); fxCv.width = w; fxCv.height = h; now.ppu = w / now.wide; }
  /* back to the first second */
  function rewind() { parts.length = 0; purr(false); now.t = 0; now.i = 0; now.purr = 0; now.done = 0; for (const c of now.cast) { c.was = c.d = null; c.r.group.visible = false; c.r.mouth.visible = false; carry(c, ''); } for (const [, g] of H.models) { g.userData.jolt = 0; g.rotation.z = 0; } toy(0); now.box.querySelector('.rose').disabled = true; now.box.classList.remove('ended'); }
  function carry(c, k) { if (c.h) { c.h.parent?.remove(c.h); c.h = null; } if (!k) return; const g = c.h = giftModel(k), B = c.r.bone.head; g.scale.setScalar(.36); g.position.set(0, HEAD[1] - .07 - BONES.head[1], HEAD[2] + .17 - BONES.head[2]); B.add(g); }
  /* the player's own toy, when somebody was playing */
  function toy(d) { for (const k in now.toys) now.toys[k].visible = false; if (!d) return; const [k, x, y, z, turn, ...l] = d, g = now.toys[k] ||= (() => { const m = HOME.toyModel(k); H.scene.add(m); return m; })(), n = v => v / 1000; g.visible = true; g.position.set(n(x), n(y), n(z)); g.rotation.y = n(turn); g.children.forEach((m, i) => { const o = l.slice(i * 5, i * 5 + 5); if (k === 'string' && o.length === 5) { m.position.set(n(o[0]), n(o[1]), n(o[2])); m.rotation.order = 'YXZ'; m.rotation.x = n(o[3]); m.rotation.y = n(o[4]); } }); }
  function put(c, d, t) { const P = c.P ||= pose({}), f = d[4]; POSE_KEYS.forEach((k, i) => { P[k] = d[8 + i] / 250; }); P.wide = !!(f & 2); c.d = d; c.r.setDirt(d[7] / 200); c.r.setWet(d[6] / 200); c.r.setRough(f & 4 ? 1 : 0); poseCat(c.r, { P, x: d[0] / 1000, y: d[1] / 1000, z: d[2] / 1000, yaw: d[3] / 1000, puff: d[5] / 200 }, c, t / 1000, g => view.snap(g)); c.r.mouth.visible = !!(f & 1); }
  function step(e) {
    const { y, k, d } = e; if (y === 'c') put(now.cast[k], d, e.t); else if (y === 'v') now.cast[k].r.group.visible = !!d; else if (y === 'h') carry(now.cast[k], d); else if (y === 's') { if (now.room !== e) { now.room = e; look(d); } } else if (y === 'l') toy(d); else if (y === 'n') sound(...d.map(v => v ?? undefined)); else if (y === 'p') { now.purr = d; purr(true); } else if (y === 'j') { const g = H.models.get(k || d); if (g) g.userData.jolt = .4; } else if (y === 'f') FX.add(d[0], V(d[1] / 1000, d[2] / 1000, d[3] / 1000), { ...d[4] });
  }
  /* toys and mugs roll smoothly between two notes on the clip */
  function loose() { for (const b of H.items.list) if (!now.loose[itemKey(b)]) b.g.visible = false; for (const k in now.loose) { const l = now.loose[k]; let i = 0; while (i + 1 < l.length && l[i + 1].t <= now.t) i++; const e = l[i], n = l[i + 1]; let b = H.items.list.find(b => itemKey(b) === k); if (!b && e.d) b = H.items.add(k.split(':')[0], [0, 0, 0], { r: 0, ...(k.includes(':') ? { on: +k.split(':')[1] } : {}) }); if (!b) continue; b.g.visible = !!e.d && e.t <= now.t; if (!e.d) continue; b.g.position.fromArray(e.d).divideScalar(1000); b.g.quaternion.set(...e.d.slice(3).map(v => v / 1000)).normalize(); if (n?.d) { const g = Math.min(40, n.t - e.t), f = clamp(1 - (n.t - now.t) / g, 0, 1); /* it lay still until just before the next note */ b.g.position.lerp(V(...n.d.slice(0, 3)).divideScalar(1000), f); b.g.quaternion.slerp(new THREE.Quaternion(...n.d.slice(3).map(v => v / 1000)).normalize(), f); } } }
  function frame(dt) {
    if (!now) return; if (!now.box.isConnected) return stop(); if (dt < 0) return size(); if (now.done) { if ((now.done += dt) > .5 && !now.box.classList.contains('ended')) { now.box.classList.add('ended'); now.box.querySelector('.rose').disabled = false; } return; }
    const { clip } = now; now.t += dt * 1000; if (now.t >= clip.dur) { now.t = clip.dur; now.done = .01; purr(false); }
    now.eye = eyeAt(now.t); view.turn(TILT_HOME, YAW); view.catScale = 1; view.aim(now.eye, now.ppu, 0); while (now.i < now.ev.length && now.ev[now.i].t <= now.t) step(now.ev[now.i++]); loose(); if (now.purr > 0 && (now.purr -= dt) <= 0) purr(false);
    for (const [, g] of H.models) if (g.userData.jolt > 0) { g.userData.jolt -= dt; g.rotation.z = Math.sin(g.userData.jolt * 50) * g.userData.jolt * .12; if (g.userData.jolt <= 0) g.rotation.z = 0; }
    H.soften(false); const L = lightAt(hourOf(clip.hour)), S = H.light.shadow.camera; if (S.right !== 8) { S.right = S.top = 8; S.left = S.bottom = -8; S.far = 28; S.updateProjectionMatrix(); } H.light.position.set(now.eye.x + 3, 7, now.eye.z + 1.4); H.light.target.position.set(now.eye.x, 0, now.eye.z); view.back.copy(H.back); view.tint.set(0xfffaf4).lerp(L.amb, L.night * .34);
    view.faces(now.cast.filter(c => c.r.group.visible).flatMap(c => [...c.r.eyes, c.r.nose])); view.draw(H.scene); FX.draw(dt); const g = now.cv.getContext('2d'); g.drawImage($('view'), 0, 0); g.drawImage(fxCv, 0, 0);
  }
  function stop() {
    if (!now) return; const n = now; now = null; if (!n.cast) return; parts.length = 0; parts.push(...n.parts); purr(false); APP.over = null; for (const k in n.toys) { H.scene.remove(n.toys[k]); n.toys[k].traverse(m => m.geometry?.dispose()); }
    for (const c of n.cast) { c.r.mouth.visible = false; carry(c, ''); if (!c.own) c.r.free(); else { c.r.wornKey = null; c.r.group.visible = false; if (c.r.group.parent === H.scene && !real.H.cats.some(a => a.rig === c.r)) H.scene.remove(c.r.group); } } unswap(); n.still.remove(); APP.resize();
  }
  return { can, cast, play, stop, make: async q => { if (now) return null; now = {}; try { return await make(q); } finally { now = null; } }, get now() { return now; } };
})();
