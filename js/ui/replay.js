/* replay.js: something from the cat log, seen once more through the camera in the living room.
   Nothing was filmed. The log only knows who, what, where and when, and the same cats act it out again in the room as it is now.
   While it runs the house itself stands still, and nothing in here changes the save. */
const REPLAY = (() => {
  let now = null; const LONG = 15, FAR = 19, AFTER = 4.6; // seconds: the longest replay, the longest one of a run through the house, and how long it goes on after the thing itself
  const sceneOf = q => q.k === 'fun' ? q.m : q.k === 'pee' || q.k === 'poo' ? 'floor' : q.k, pieces = () => G.house.items.filter(f => !f.room);
  /* the cats and things a scene needs, or nothing if somebody moved out or the piece is gone */
  function cast(q) {
    const m = sceneOf(q), S = SCENES[m], M = MOMENTS[m], a = catBy(q.c), need = !!(M?.two || q.o), b = q.o ? catBy(q.o) : null; if (!S || !a || need && !b) return null; let f = null, h = null;
    if (m === 'knock') { const l = pieces().filter(p => M.at.includes(sortOf(p)) && !G.house.items.some(o => o.on === p.id) && (ON_TOP[sortOf(p)] || 'mug') === q.f); f = l.find(p => p.id === q.i) || l[0]; if (!f) return null; }
    else if (M?.at || m === 'mess' && q.f !== 'food' && q.f !== 'water') { const l = pieces().filter(p => p.on == null); f = l.find(p => p.id === q.i && baseOf(p.kind) === baseOf(q.f)) || l.find(p => baseOf(p.kind) === baseOf(q.f)); if (!f) return null; }
    if (m === 'snatch' || m === 'self' || m === 'mess' && !f) { const l = holders(m === 'mess' ? q.f : 'food'); h = l.find(p => p.f.id === q.i) || l[0]; if (!h) return null; }
    return { m, S, a, b, f, h };
  }
  /* what the player can click on: funny moments, fights, messes, presents and couples. Meals and the usual puddles are everyday things */
  const can = q => (q.k === 'fun' || ['fight', 'mess', 'gift', 'couple'].includes(q.k) || (q.k === 'pee' || q.k === 'poo') && !!q.odd) && !!cast(q);

  async function play(q, back) {
    if (now) stop(); const C = cast(q); if (!C) return back?.(); const [t] = logLine(q), cats = [C.a, C.b].filter(Boolean);
    const box = ask({ title: 'Cat camera', cls: 'cam', html: `<div class="screen"><canvas></canvas><b class="rec">Replay</b><time>${clockText(q.t)}</time><p class="soft">One moment</p></div><p>${t}</p>`, buttons: [['Back to the log', () => back?.(), 'alt'], ['Watch again', null, 'rose']] });
    const again = box.querySelector('.rose'); again.onclick = () => { if (now?.box === box) stage2(); }; const it = { q, C, box, cv: box.querySelector('canvas'), extra: [] }; await needCats(cats); if (!box.isConnected || APP.name !== 'home') return; now = it; box.querySelector('.screen p').remove();
    /* the room behind the box stays as a still picture, because the camera needs the canvas */
    const still = it.still = document.createElement('canvas'); still.id = 'still'; still.width = view.w; still.height = view.h; still.style.cssText = $('view').style.cssText; H.replay = 1; const g = still.getContext('2d'); view.draw(H.scene); g.drawImage($('view'), 0, 0); g.drawImage(fxCv, 0, 0); fxCv.after(still); fx2.clearRect(0, 0, view.w, view.h);
    it.old = { parts: parts.splice(0), items: H.items.list.map(b => [b, b.p.clone(), b.q.clone(), b.asleep, b.home.clone(), b.by]), seen: H.cats.map(a => [a, a.rig?.group.visible]) }; for (const a of H.cats) if (a.rig) { a.rig.group.visible = false; a.rig.mouth.visible = false; if (a.hold) a.hold.visible = false; }
    H.sky(q.t); APP.over = frame; size(); stage2();
  }
  function size() { const c = now.cv, w = Math.max(90, Math.round(c.clientWidth / APP.scale)), h = Math.round(w * .72); c.width = w; c.height = h; view.size(w, h); fxCv.width = w; fxCv.height = h; now.ppu = w / (now.C.m === 'dash' ? calm ? 8.4 : 6 : 3.5); now.eye = null; }
  /* put everybody and everything back to where it was */
  function clear() { for (const m of now.extra) { H.scene.remove(m); m.traverse(o => o.geometry?.dispose()); } now.extra = []; for (const b of now.toys || []) H.items.remove(b); now.toys = []; parts.length = 0; for (const [b, p, r, z, home, by] of now.old.items) { b.p.copy(p); b.q.copy(r); b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.asleep = z; b.home.copy(home); b.by = by; b.g.position.copy(p); b.g.quaternion.copy(r); } }
  /* a place where the camera sees everything */
  function openPlace(room = 1) { let best = null, bd = -1e9; for (let i = 0; i < 40; i++) { const p = i % 2 ? roomy({ r: 0 }) : freeSpot(0), d = -H.hides(p.x, p.z) * 3 - Math.hypot(p.x, p.z) * .15 + Math.random() + (room && openAt(0, ...sqAt(0, p.x + 1, p.z)) && openAt(0, ...sqAt(0, p.x, p.z + 1)) ? 1 : 0); if (d > bd) { bd = d; best = p; } } return best; }
  function actor(c, W) {
    const s = Object.assign({}, c, { open: 1, need: null, ill: 0, hurt: 0, food: Math.max(60, c.food), water: Math.max(60, c.water), today: { ...c.today }, id: c.id }), a = new Cat(s, W, 0); a.rig = rigFor(c); a.plan = []; a.why = ''; a.over = 0; a.decide = () => { a.over++; return a.rest ? a.rest.shift() || { n: 'sit', d: 60 } : { n: 'sit', d: 4, look: 1 }; };
    a.hold2 = l => { a.spot = null; a.plan = l.slice(); a.next(); a.P = pose(POSE[a.step.n === 'sleep' ? 'sleep' : a.step.n === 'purr' ? 'loaf' : 'sit']); }; a.finds = () => true; if (a.rig.group.parent !== H.scene) H.scene.add(a.rig.group); a.rig.group.visible = true; a.was = null; return a;
  }
  function stage2() {
    clear(); const { C, q } = now, night = lightAt(hourOf(q.t)).night > .5, W = now.W = Object.assign(Object.create(H), { replay: 1, time: 100, cats: [], easy: false, tool: '', lure: null, treat: null, posing: null, shown: 0, told() { }, fun() { now.hit ??= now.t; }, noise() { }, fed() { }, purring() { }, hurt() { }, washed() { }, messChanged() { }, ambush() { }, hour: () => hourOf(q.t), dark: () => night, spats: { now: 1, stop() { } } });
    W.kick = (c, b, k = 1) => { if (!b || Math.hypot(b.p.x - c.x, b.p.z - c.z) > 1.3) return; const a = Math.atan2(b.p.x - c.x, b.p.z - c.z), v = b.toy ? 1.6 : k > 1 ? 2.3 : .5 * k; /* the last push always sends it over the edge */ H.items.push(b, V(b.p.x, b.p.y + b.h.y * .6, b.p.z), V(Math.sin(a) * v, b.toy ? .7 : .15, Math.cos(a) * v).multiplyScalar(b.m)); };
    W.dropGift = c => { const m = giftModel(q.f), s = c.yaw; m.position.set(c.x + Math.sin(s) * .7, 0, c.z + Math.cos(s) * .7); H.scene.add(m); now.extra.push(m); };
    W.puddle = (c, k) => { const m = new THREE.Group(), B = builder(m, 8), s = c.yaw; if (k === 'poo') for (const [r, y, x] of [[.13, 0, 0], [.095, .075, .035], [.055, .14, -.015]]) B.ball(r, y ? 0x7a4e34 : 0x6b4330, x, y + .03, 0); else B.cyl(.22, .24, .012, 0xe8d86a, 0, 0, 0, { ...NC, seg: 16 }); B.done(); m.position.set(c.x - Math.sin(s) * .24, 0, c.z - Math.cos(s) * .24); H.scene.add(m); now.extra.push(m); };
    const a = now.a = actor(C.a, W), b = now.b = C.b ? actor(C.b, W) : null; W.cats = [a, b].filter(Boolean); const { f, h } = C, P = W.stagePlace = f ? placeOf3(f) : h ? bowlAt(h) : openPlace(); let item = null;
    if (b) Object.assign(b, { x: P.x, z: P.z, y: 0, yaw: YAW_TO_YOU + rnd(-.5, .5) }); if (C.m === 'knock') { item = H.items.list.find(t => t.on === f.id); if (!item) { H.furnish(); item = H.items.list.find(t => t.on === f.id); } if (item) H.items.reset(item); }
    if (C.m === 'steal') { item = H.items.list.find(t => t.kind === q.f); const p = beside(0, P.x + .5, P.z + .5) || P; if (!item) { item = H.items.add(PTOYS.includes(q.f) ? q.f : 'ball', [p.x, .1, p.z], { r: 0 }); now.toys.push(item); } item.p.set(P.x + .42, item.h.y + .01, P.z + .42); item.v.set(0, 0, 0); H.items.wake(item); }
    const from = f || h ? beside(0, P.x, P.z) || P : P; let at = null, d0 = 1e9; for (let i = 0; i < 30; i++) { const p = freeSpot(0), d = Math.abs(Math.hypot(p.x - from.x, p.z - from.z) - 1.7) + (H.hides(p.x, p.z) ? .8 : 0); if (d < d0) { d0 = d; at = p; } } Object.assign(a, { x: at.x, z: at.z, y: 0, yaw: Math.atan2(P.x - at.x, P.z - at.z) }); a.step = null; C.S.set?.(a, b, f, h);
    if (C.m === 'dash' && calm) W.stay = { x: P.x, z: P.z, d: 2.9 }; // a calm camera stands still, so the cat stays around it
    const l = C.S.act(a, W, b, f, item || h, q); const g1 = C.m !== 'dash' && l?.find(s => s.n === 'go'); if (g1 && Math.hypot(a.x - g1.x, a.z - g1.z) > 1.5) { let bd = 1e9; for (let i = 0; i < 30; i++) { const p = freeSpot(0, g1), r = route(0, p, g1), d = Math.abs(Math.hypot(p.x - g1.x, p.z - g1.z) - 1.1) + (r ? r.length * .3 : 9); if (d < bd) { bd = d; at = p; } } Object.assign(a, { x: at.x, z: at.z, yaw: Math.atan2(g1.x - at.x, g1.z - at.z) }); } // nobody wants to watch a long walk
    a.plan = [{ n: 'sit', d: .7 }, ...(l || [{ n: 'sit', d: 4, look: 1 }])]; a.over = 0; a.next(); now.t = 0; now.done = 0; now.hit = null; now.eye = null; now.mids = { ...from }; const g = now.box.querySelector('.rose'); g.disabled = true; now.box.classList.remove('ended');
  }
  function frame(dt) {
    if (!now) return; if (!now.box.isConnected) return stop(); if (dt < 0) return size(); const { W, a, b } = now; now.t += dt; W.time += dt; if (now.done && (now.done += dt) > 1.6) { if (!now.box.classList.contains('ended')) { now.box.classList.add('ended'); now.box.querySelector('.rose').disabled = false; } return; }
    for (const c of W.cats) { c.update(dt); c.rig.group.visible = true; } H.items.step(dt, []); for (const [, g] of H.models) if (g.userData.jolt > 0) { g.userData.jolt -= dt; g.rotation.z = Math.sin(g.userData.jolt * 50) * g.userData.jolt * .12; if (g.userData.jolt <= 0) g.rotation.z = 0; }
    if (!now.done && (a.over || now.t > (now.C.m === 'dash' ? FAR : LONG) || now.hit != null && now.t > now.hit + AFTER)) now.done = .01;
    /* the camera follows the cat this is about, and keeps the other one in the picture while it is close */
    const both = b && Math.hypot(a.x - b.x, a.z - b.z) < 2.6, x = both ? (a.x + b.x) / 2 : a.x, z = both ? (a.z + b.z) / 2 : a.z, y = .38 + (a.y || 0) * .6, dash = now.C.m === 'dash', k = calm ? dash ? 0 : 1 - Math.exp(-dt * 1.5) : 1 - Math.exp(-dt * (dash ? 6 : 3.5)); now.eye ||= dash && calm ? V(W.stagePlace.x, .4, W.stagePlace.z) : V((x + now.mids.x) / 2, y, (z + now.mids.z) / 2); now.eye.lerp(V(x, y, z), k);
    view.turn(TILT_HOME, YAW); view.catScale = 1; view.aim(now.eye, now.ppu, 0); H.soften(false); const L = lightAt(hourOf(now.q.t)), S = H.light.shadow.camera; if (S.right !== 8) { S.right = S.top = 8; S.left = S.bottom = -8; S.far = 28; S.updateProjectionMatrix(); } H.light.position.set(now.eye.x + 3, 7, now.eye.z + 1.4); H.light.target.position.set(now.eye.x, 0, now.eye.z); view.back.copy(H.back); view.tint.set(0xfffaf4).lerp(L.amb, L.night * .34);
    view.faces(W.cats.flatMap(c => [...c.rig.eyes, c.rig.nose])); view.draw(H.scene); FX.draw(dt); const g = now.cv.getContext('2d'); g.drawImage($('view'), 0, 0); g.drawImage(fxCv, 0, 0);
  }
  function stop() {
    if (!now) return; clear(); const n = now; now = null; APP.over = null; H.replay = 0; parts.push(...n.old.parts); for (const c of n.W?.cats || []) { c.rig.mouth.visible = false; if (!H.cats.some(h => h.rig === c.rig)) c.rig.group.parent?.remove(c.rig.group); } for (const [a, v] of n.old.seen) if (a.rig) { a.rig.group.visible = !!v; a.was = null; a.holdT = 0; if (a.hold) a.hold.visible = true; }
    for (const [, g] of H.models) if (g.userData.jolt > 0) { g.userData.jolt = 0; g.rotation.z = 0; } n.still.remove(); H.sky(); APP.resize();
  }
  return { can, play, stop, get now() { return now; } };
})();
