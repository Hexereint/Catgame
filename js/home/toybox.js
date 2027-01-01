/* toybox.js: the toys that do something by themselves: the kicker pillow, the paper bag, the bubble blower, the treat ball, the floppy fish, the ball tower and the cucumber.
   Their models are in loose.js with the other loose things. The rules that go into the save (vented, cukeNerve, towerAway) are in core/sim.js. */
const byToy = k => H.items?.list.find(b => b.kind === k && b.r === H.shown && !b.held), restOf = (c, k) => (c.rests ||= {})[k] > c.world.time, tireOf = (c, k, a, b) => { (c.rests ||= {})[k] = c.world.time + rnd(a, b); };
const usersOf = b => H.cats.filter(o => !o.gone && (o.step?.item === b || o.plan.some(s => s.item === b))), facing = b => { const f = V(0, 0, 1).applyQuaternion(b.q); return Math.atan2(f.x, f.z); };
/* how much each of them pulls at a cat right now. Goes into the likes of decide() */
function toyPull(c) {
  const w = c.world, o = {}; if (w.shown !== c.r || w.easy || c.spot != null) return o; const T = q => c.has(q), P = c.save.hooked ? .4 : 1, kick = byToy('kicker'), bag = byToy('paperbag'), ball = byToy('treatball'), tower = byToy('balltower');
  if (kick && !restOf(c, 'kicker') && !usersOf(kick).length) o.hug = (T('feisty') || c.save.edgy > .3 ? 12 : T('playful') || T('hunter') || c.baby ? 5 : 2.5) * P;
  if (bag && !restOf(c, 'bag') && !usersOf(bag).length) o.hide = (T('shy') || T('curious') || T('mischievous') || T('hunter') || c.baby ? 9 : T('lazy') ? 2 : 4.5) * P;
  if (ball && !restOf(c, 'treatball') && usersOf(ball).length < 2 && G.kibbles > 0 && c.save.food < 97) o.rollball = (T('clever') ? 16 : T('greedy') || T('playful') || T('curious') ? 7 : 3) * P;
  if (tower && !restOf(c, 'tower') && usersOf(tower).length < 3) o.tower = (usersOf(tower).length ? 9 : 4) * (T('playful') || c.baby ? 1.8 : T('lazy') ? .5 : 1) * P; return o;
}
const joyFrom = (c, k, love) => { mark(c.save, 'toy', G.last); if (restOf(c, 'joy' + k)) return; tireOf(c, 'joy' + k, 60, 90); c.save.love = Math.min(100, c.save.love + love); H.fx('heart', c); };
/* after a good kick at the pillow the anger is gone for a while */
function hugged(c) { tireOf(c, 'kicker', 90, 200); joyFrom(c, 'kicker', 3); vent(c.save, G.last); c.peace = Math.max(c.peace, rnd(200, 330)); if (c.save.edgy > .3 || c.has('feisty')) H.told(`${c.name} takes it out on the pillow`, 90); }

Object.assign(IDEAS, {
  hug: c => { const b = byToy('kicker'); if (!b) return null; const [a] = c.chase(b); return [{ ...a, run: Math.random() < .5 }, { n: 'face', at: b.p }, { n: 'swat', at: b.p, d: .7 }, { n: 'bunny', item: b, d: rnd(5, 9) }, { n: 'flop', d: 4 }]; },
  hide: c => { const b = byToy('paperbag'); if (!b || b.p.y > .4) return null; const a = facing(b), p = { x: b.p.x + Math.sin(a) * .8, z: b.p.z + Math.cos(a) * .8 }; return openAt(c.r, ...sqAt(c.r, p.x, p.z)) && onFloor(c.r, p.x, p.z, .15) ? [{ n: 'go', ...p, r: .1 }, { n: 'peer', d: 1 }, { n: 'bag', item: b, d: rnd(12, 26) }] : null; },
  rollball: c => { const b = byToy('treatball'); return b && [...c.chase(b), { n: 'chasemore', item: b }]; },
  tower: c => { const b = byToy('balltower'); if (!b) return null; const l = [0, 1, 2, 3, 4, 5].map(i => ({ x: b.p.x + Math.sin(i * 1.047) * .56, z: b.p.z + Math.cos(i * 1.047) * .56 })).filter(p => openAt(c.r, ...sqAt(c.r, p.x, p.z)) && onFloor(c.r, p.x, p.z, .15) && !usersOf(b).some(o => o !== c && Math.hypot((o.towerAt || o).x - p.x, (o.towerAt || o).z - p.z) < .6)).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z)); if (!l.length) return null; c.towerAt = l[0]; return [{ n: 'go', ...l[0], r: .1 }, { n: 'face', at: b.p }, { n: 'spin', item: b, d: rnd(8, 16) }, { n: 'sit', d: 2 }]; }
});

BUSY.push('spook', 'popjump');
Object.assign(STEPS, {
  /* in with a rustle, around, and then two eyes look out. Whoever walks past gets pounced on */
  bag(c, s, dt) {
    const b = s.item, w = c.world, f = facing(b), t = c.t; if (b.held || !w.items.list.includes(b) || s.at && Math.hypot(b.p.x - s.at.x, b.p.z - s.at.z) > .1) { c.plan = [{ n: 'startle' }, ...c.away(b.p, 1)]; return [POSE.crouch, 20, true]; } s.at ||= { x: b.p.x, z: b.p.z }; s.from ||= [c.x, c.z];
    const k = clamp(t / 1.1, 0, 1), rustle = t < 2.2 || s.shake > 0 ? 1 : 0; s.shake = (s.shake || 0) - dt; b.g.scale.set(1 + rustle * Math.sin(t * 31) * .035, 1 + rustle * Math.sin(t * 23) * .05, 1); if (rustle && Math.floor(t * 5) !== c.fired) { c.fired = Math.floor(t * 5); w.sound('paperRustle'); }
    c.x = lerp(s.from[0], b.p.x - Math.sin(f) * .04, k); c.z = lerp(s.from[1], b.p.z - Math.cos(f) * .04, k); const to = t < 1.15 ? f + Math.PI : f; c.yaw += clamp(angle(c.yaw, to), -dt * 7, dt * 7); if (k < 1) { const T = gait(t * 2.4, false, false); T.hipY = .26; T.neck = .5; return [T, 20, false]; }
    const T = pose({ ...POSE.crouch, hipY: .2, flz: .16, frz: .12, neck: .42, head: 0, tail: -.45, curl: .2, side: 1.1, eye: 1 }); T.yaw = Math.sin(w.time * .9 + c.phase) * .35;
    if (t > 2.4 && (s.look = (s.look || 0) - dt) <= 0) { s.look = .25; const o = c.others(1.75).find(q => q.spot == null && !q.busy && !q.wary && q.step?.n !== 'eat' && Math.abs(angle(f, Math.atan2(q.x - c.x, q.z - c.z))) < 1.1 && Math.hypot(q.x - c.x, q.z - c.z) > .55), L = w.lure, h = L && !L.off && Math.hypot(L.x - c.x, L.z - c.z) < 1.4 && L; if (o && Math.random() < .5) { b.g.scale.set(1, 1, 1); tireOf(c, 'bag', 25, 60); joyFrom(c, 'bag', 3); c.plan = [{ n: 'crouch', d: .45 }, c.attack({ style: 'pounce', at: { x: o.x, z: o.z }, onHit: () => { if (Math.hypot(o.x - c.x, o.z - c.z) < 1) w.ambush(c, o); } }), { n: 'sit', d: 2.5 }]; H.told(`${c.name} was hiding in the bag`, 60); return [T, 18, true]; } if (h) s.shake = .3; else if (Math.random() < .03) s.shake = .5; }
    const over = t > s.d; if (over) { b.g.scale.set(1, 1, 1); tireOf(c, 'bag', 60, 150); joyFrom(c, 'bag', 3); c.plan = [{ n: 'go', x: b.p.x + Math.sin(f) * .95, z: b.p.z + Math.cos(f) * .95, r: .15 }, { n: 'stretch', d: 2.4 }]; } return [T, 14, over];
  },
  /* a paw at the balls in the tower. They race around, also past the others that sit there */
  spin(c, s, dt) {
    const b = s.item, w = c.world, t = c.t; if (b.held || !w.items.list.includes(b) || Math.hypot(b.p.x - c.x, b.p.z - c.z) > 1) return [POSE.sit, 12, true]; c.yaw += clamp(angle(c.yaw, Math.atan2(b.p.x - c.x, b.p.z - c.z)), -dt * 5, dt * 5); s.next ??= rnd(.4, 1.2); s.side ??= 1; const k = t - s.next, T = pose({ ...POSE.sit, neck: .28, head: .3, eye: 1, tail: -.1 }), q = s.side > 0 ? 'r' : 'l'; T.side = Math.sin(t * 5) * .4; T.yaw = Math.sin(t * 1.7) * .3;
    if (k > -.18 && k < .16) { T[`f${q}y`] = k < 0 ? .42 : .3; T[`f${q}z`] = k < 0 ? .3 : .52; T.pitch = (T.pitch || 0) + .06; } if (k > 0 && !s.hit) { s.hit = 1; const L = b.g.userData.balls, m = L[Math.floor(Math.random() * L.length)]; m.v = (Math.random() < .5 ? 1 : -1) * rnd(6, 10); w.sound('towerRoll'); } if (k > .2) { s.hit = 0; s.next = t + rnd(.35, 1.5); s.side *= Math.random() < .6 ? -1 : 1; }
    const over = t > s.d; if (over) { tireOf(c, 'tower', 50, 130); joyFrom(c, 'tower', 3); const o = usersOf(b).find(o => o !== c && o.step?.n === 'spin'); if (o) { befriend(c.save, o.save, .5); H.told(`${c.name} and ${o.name} play at the ball tower`, 90); } } return [T, 24, over];
  },
  /* down to a bit of kibble, and gone it is */
  munch(c, s, dt) {
    const p = s.bit; if (!H.bits.includes(p)) return [POSE.stand, 12, true]; c.yaw += clamp(angle(c.yaw, Math.atan2(p.x - c.x, p.z - c.z)), -dt * 6, dt * 6); if (c.t > .75) { H.bits.splice(H.bits.indexOf(p), 1); H.scene.remove(p.g); c.save.food = Math.min(100, c.save.food + KIBBLE); c.world.sound('crunch'); c.world.fx('crumb', c); joyFrom(c, 'treatball', 2); return [POSE.eat, 16, true]; } return [POSE.eat, 16, false];
  },
  /* up on the hind legs and into the air, with both paws at a bubble */
  popjump(c, s, dt) {
    const p = s.bub, t = c.t, k = clamp((t - .3) / .62, 0, 1); if (p.gone && t < .3) return [POSE.stand, 14, true]; if (t < .3) { c.yaw += clamp(angle(c.yaw, Math.atan2(p.x - c.x, p.z - c.z)), -dt * 8, dt * 8); return [pose({ ...POSE.crouch, neck: -.3, head: -.4, eye: 1 }), 26, false]; }
    s.h ??= clamp(p.y - .62, .08, .72); c.hopY = Math.sin(k * Math.PI) * s.h; const g = Math.min(.45, Math.hypot(p.x - c.x, p.z - c.z)) * dt * 2.4, a = Math.atan2(p.x - c.x, p.z - c.z); if (!p.gone) c.moveTo(c.x + Math.sin(a) * g, c.z + Math.cos(a) * g);
    if (k > .4 && !p.gone && Math.hypot(p.x - c.x, p.z - c.z) < .7) { popBubble(p); c.world.fx('stars', c); mark(c.save, 'play', G.last); if (!restOf(c, 'joybub')) { tireOf(c, 'joybub', 6, 9); c.save.love = Math.min(100, c.save.love + 4); H.fx('heart', c); } GUIDE.hit('play'); H.refresh?.(); }
    return [pose({ ...POSE.hop, hipY: .44, pitch: -.95, spine: .15, neck: .1, head: -.2, fly: .58, fry: .62, flz: .28, frz: .34, hlz: -.12, hrz: -.18, tail: .3, ear: 0, eye: 1 }), 26, k === 1];
  },
  /* the cucumber: straight up, sideways, and then only away from here */
  spook(c, s, dt) {
    const k = clamp(c.t / .62, 0, 1), a = Math.atan2(c.x - s.at.x, c.z - s.at.z); c.y = Math.sin(k * Math.PI) * .85 * s.k; c.yaw += dt * (k < 1 ? 4.5 * s.turn : 0); if (k < 1) c.moveTo(c.x + Math.sin(a) * dt * 1.25, c.z + Math.cos(a) * dt * 1.25);
    if (!c.fired) { c.fired = 1; c.mouthT = .6; c.world.fx('bang', c); c.world.fx('fur', c); c.world.fx('fur', c); c.world.sound('trill', c.voice * 1.6, BREEDS[c.save.breed].voice); c.world.noise(c, .4); } const T = pose(k < 1 ? { ...POSE.hop, flz: .4, frz: .36, hlz: -.42, hrz: -.36, hly: .24, hry: .22, eye: 1 } : { ...POSE.hiss, eye: 1 }); if (c.t > .85) c.y = 0; return [T, 34, c.t > .85];
  }
});

/* ---------- the cucumber ----------
   A cat that sees it coming only has a sniff. One that finds it behind its back, or has forgotten about it and walks into it, jumps out of its skin */
const CUKE = { near: .85, behind: 1.25, sees: 2.8, forgets: [35, 80] };
function cukeTick(dt) {
  const b = byToy('cucumber'); if (!b || b.p.y > .3) return; if ((b.think = (b.think || 0) - dt) > 0) return; b.think = .2;
  for (const c of H.cats) {
    if (c.r !== b.r || c.gone || !c.rig) continue; if (c.asleep || c.y > .15 || c.spot != null || ['held', 'bath', 'gift', 'spat', 'cuke'].includes(c.why) || c.busy) { c.cukeT = null; continue; }
    const d = Math.hypot(b.p.x - c.x, b.p.z - c.z), turn = Math.abs(angle(c.yaw, Math.atan2(b.p.x - c.x, b.p.z - c.z))), M = c.cuke, knows = M && M.till > H.time && Math.hypot(M.x - b.p.x, M.z - b.p.z) < .45, still = c.step?.n !== 'go' && c.step?.n !== 'eat', see = () => { c.cuke = { x: b.p.x, z: b.p.z, till: H.time + rnd(...CUKE.forgets) * (c.has('clever') ? 2.5 : 1) }; c.cukeT = null; };
    if (d < CUKE.sees && turn < 1.05 && (knows || Math.random() < (still ? .5 : .05))) { const first = !knows; see(); if (first && still && !c.why && d < 1.6 && Math.random() < .5) c.start([{ n: 'go', x: b.p.x + (c.x - b.p.x) / d * .55, z: b.p.z + (c.z - b.p.z) / d * .55, r: .1, low: 1 }, { n: 'face', at: b.p }, { n: 'peer', d: 1.8 }, { n: 'sit', d: 3 }]); continue; }
    if (knows) continue; if (still && turn > 1.05 ? d < CUKE.behind : d < CUKE.near) { c.cukeT = (c.cukeT ?? (still || c.step?.n === 'eat' ? rnd(.6, 2) : 0)) - .2; if (c.cukeT > 0) continue; see(); scareCat(c, b); } else c.cukeT = null;
  }
}
function scareCat(c, b) {
  const p = cukeNerve(c.save, G.last), n = c.save.cuke?.n || 0; if (Math.random() > p) { c.start([{ n: 'face', at: b.p }, { n: 'peer', d: 2 }, { n: 'sit', d: 3 }], 'cuke'); if (n) H.told(`${c.name} knows that cucumber by now`, 40); return; }
  spooked(c.save, G.last); H.sound('startle'); const at = { x: b.p.x, z: b.p.z }, far = () => { let q = null, bd = -1; for (let i = 0; i < 9; i++) { const f = freeSpot(c.r), d = Math.hypot(f.x - at.x, f.z - at.z); if (d > bd) { bd = d; q = f; } } return q; }; c.spats?.stop?.(c); c.goal = null;
  c.force([{ n: 'spook', at, k: clamp(.55 + p * .5, .6, 1.05), turn: Math.random() < .5 ? 1 : -1 }, { n: 'go', ...far(), r: .3, run: 1 }, ...(c.has('shy') || Math.random() < .4 ? [{ n: 'go', ...far(), r: .3, run: 1 }] : []), { n: 'face', at }, { n: 'glare', at, d: 2.4, calm: 1 }, { n: 'groom', d: 4 }], 'cuke'); H.told(`${c.name} did not see that cucumber coming`); H.refresh?.();
}

/* ---------- bubbles ---------- */
H.bubs = []; H.bits = [];
const BUBBLES = { most: 14, every: .26 };
function popBubble(p) { if (p.gone) return; p.gone = 1; H.sound('bubblePop'); for (let i = 0; i < 5; i++) H.spark('drip', V(p.x, p.y, p.z), { life: .35, vy: rnd(.1, .7), vx: rnd(-.7, .7), g: 3 }); }
function bubbleTick(dt, blow) {
  const L = H.lure, l = H.bubs; if (L?.k === 'bubbles' && blow && (H.bubT = (H.bubT || 0) - dt) <= 0 && l.length < BUBBLES.most) { H.bubT = BUBBLES.every * rnd(.7, 1.5); l.push({ x: L.x + rnd(-.1, .1), y: (L.y || 0) + .5, z: L.z + rnd(-.1, .1), r: rnd(.05, .115), vx: rnd(-.35, .35), vz: rnd(-.35, .35), a: rnd(0, 6), t: 0, life: rnd(6, 11) }); if (Math.random() < .3) H.sound('bubblesOut'); }
  for (const p of l) { p.t += dt; const k = Math.exp(-dt * .7); p.vx *= k; p.vz *= k; p.x += (p.vx + Math.sin(p.t * 1.3 + p.a) * .07) * dt; p.z += (p.vz + Math.cos(p.t * 1.1 + p.a) * .07) * dt; p.y += (p.t < 1.6 ? .24 : -.085) * dt; if (p.t > p.life || p.y < H.items.topAt(p.x, p.z) + .05) popBubble(p); } H.bubs = l.filter(p => !p.gone); if (!H.bubs.length || (H.bubThink = (H.bubThink || 0) - dt) > 0) return; H.bubThink = .3; let n = H.cats.filter(c => c.why === 'bubble').length;
  for (const c of H.cats) {
    if (c.asleep && Math.random() < .03 && c.r === H.shown) c.rouse(.2); if (c.r !== H.shown || c.gone || !c.rig || c.busy || c.sad || c.asleep || c.spot != null || c.save.need || c.step?.n === 'eat' || !['', 'bubble', 'lure', 'woken', 'play'].includes(c.why || '') || c.wary && Math.random() < .5) continue; const P = c.mood.playful * (H.easy ? 2 : 1) * (HOME.mode === 'cat' && c.save !== HOME.one ? .4 : 1), low = H.bubs.filter(p => p.y < 1.35 && p.t > .7 && !(p.by && p.by !== c && p.by.why === 'bubble')).sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z)), p = low[0]; if (!p) continue; const d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d < .6) { if ((c.hopAt || 0) < H.time && Math.random() < P) { p.by = c; c.hopAt = H.time + rnd(.8, 1.8); if (c.why !== 'bubble') n++; c.start([{ n: 'popjump', bub: p }, { n: 'sit', d: 1.6, look: 1 }], 'bubble'); } } else if (c.step?.n === 'go' && c.why === 'bubble') Object.assign(c.step, { x: p.x, z: p.z, path: null, near: null }); else if (n < 6 && d < 5 && Math.random() < P * .7) { n++; c.start([{ n: 'go', x: p.x, z: p.z, r: .3, run: 1 }, { n: 'sit', d: 1.2, look: 1 }], 'bubble'); }
  }
}
/* the bubbles are drawn over the picture: a thin ring with a shine */
function bubbleMarks() {
  for (const p of H.bubs) { const q = view.project(V(p.x, p.y, p.z)), e = view.project(V(p.x, p.y + p.r, p.z)), R = Math.max(2, Math.round(Math.abs(q[1] - e[1]) * 1.15)), x = Math.round(q[0]), y = Math.round(q[1]), n = Math.max(12, R * 7); fx2.fillStyle = 'rgba(200,236,255,.22)'; for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt(R * R - j * j)); fx2.fillRect(x - w, y + j, w * 2 + 1, 1); } for (let i = 0; i < n; i++) { const a = i / n * 6.283, on = Math.sin(a * 2 + p.a + p.t); fx2.fillStyle = on > .55 ? '#f7a8b4' : on < -.55 ? '#9fdcf2' : '#e8f6ff'; fx2.fillRect(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R), 1, 1); } fx2.fillStyle = '#ffffff'; fx2.fillRect(x - Math.round(R * .45), y - Math.round(R * .5), Math.max(1, Math.round(R * .3)), Math.max(1, Math.round(R * .3))); }
}

/* ---------- the treat ball, the floppy fish and the tower ---------- */
const TREATBALL = { every: .5, most: 9 };
function treatballTick(dt) {
  const b = byToy('treatball'), day = dayKey(G.last); if (G.kibbleDay !== day) { G.kibbleDay = day; G.kibbles = KIBBLES; } if (H.easy) return;
  if (b && !b.asleep) { const v = Math.hypot(b.v.x, b.v.z), c = b.by; if (v > .22 && b.p.y < .3) b.rolled = (b.rolled || 0) + v * dt * (c?.has('clever') ? 2.2 : 1); if (b.rolled > TREATBALL.every && G.kibbles > 0 && H.bits.length < TREATBALL.most) { b.rolled = 0; G.kibbles--; const g = new THREE.Group(), B = builder(g, 8); for (let i = 0; i < 2; i++) B.box(.05, .035, .05, i ? 0xc98a2c : 0xa8683a, i * .05 - .025, .02, i * .03, { ry: i }); B.done(); const p = { ...keepIn(b.r, b.p.x + rnd(-.1, .1), b.p.z + rnd(-.1, .1), .1), r: b.r, g }; g.position.set(p.x, 0, p.z); H.scene.add(g); H.bits.push(p); H.sound('kibbleDrop'); if (!G.kibbles) H.told('The treat ball is empty. It is full again tomorrow'); } }
  for (const p of H.bits) p.g.visible = p.r === H.shown; if (!H.bits.length || (H.bitT = (H.bitT || 0) - dt) > 0) return; H.bitT = .4;
  for (const p of H.bits) { if (H.cats.some(o => o.plan.some(s => s.bit === p) || o.step?.bit === p) || p.r !== H.shown) continue; const c = H.cats.filter(o => o.r === p.r && !o.gone && o.rig && !o.busy && !o.asleep && o.spot == null && !o.save.ill && o.save.food < 97 && !(o.why || '') && !o.plan.some(s => s.bit) && !['eat', 'munch', 'bag', 'spin'].includes(o.step?.n) && Math.hypot(o.x - p.x, o.z - p.z) < (b?.by === o ? 4 : 2)).sort((q, o) => Math.hypot(q.x - p.x, q.z - p.z) - Math.hypot(o.x - p.x, o.z - p.z))[0]; if (!c) continue; const d = Math.hypot(c.x - p.x, c.z - p.z) || 1; c.start([{ n: 'go', x: p.x + (c.x - p.x) / d * .42, z: p.z + (c.z - p.z) / d * .42, r: .12 }, { n: 'munch', bit: p }, ...(G.kibbles > 0 && b && c.has('clever') ? c.chase(b) : [])]); }
}
function flopTick(dt) {
  const b = byToy('flopfish'); if (!b) return; const tail = b.g.userData.tail; if (!(b.flop > 0)) { if (tail) tail.rotation.y = 0; b.lay = (b.lay || 0) - dt; if (b.lay > 0 || b.p.y > .3) return; const c = H.cats.find(o => o.r === b.r && !o.gone && o.rig && o.y < .1 && Math.hypot(o.x + Math.sin(o.yaw) * .3 - b.p.x, o.z + Math.cos(o.yaw) * .3 - b.p.z) < .26); if (c) flopNow(b, c); return; }
  b.flop -= dt; if (tail) tail.rotation.y = Math.sin(H.time * 34) * .7; if (b.flop <= 0) b.lay = 2.5; if (H.cats.some(o => o.step?.n === 'bunny' && o.step.item === b)) return; if ((b.beat = (b.beat || 0) - dt) <= 0 && b.p.y < .2) { b.beat = .19; H.items.push(b, V(b.p.x + rnd(-.04, .04), b.p.y, b.p.z + rnd(-.09, .09)), V(rnd(-.22, .22), rnd(.55, .95), rnd(-.22, .22)).multiplyScalar(b.m)); H.sound('fishFlop'); }
}
function flopNow(b, c) { b.flop = rnd(1.6, 3); b.beat = 0; if (!c || c.busy || c.why && c.why !== 'play') return; joyFrom(c, 'flopfish', 2); if ((c.wary || c.has('shy')) && !c.flopped) { c.flopped = 1; c.start([{ n: 'startle' }, { n: 'watch', d: 3 }]); } }
function towerTick(dt) { const b = byToy('balltower'), L = b?.g.userData.balls; if (!L) return; for (const m of L) { m.a += m.v * dt; m.v *= Math.exp(-dt * .75); if (Math.abs(m.v) < .15) m.v = 0; m.m.position.set(Math.sin(m.a) * m.r, m.y, Math.cos(m.a) * m.r); } }
/* the bag and the tower stand where they are: cats walk around them */
function aroundToys(dt) { for (const b of H.items.list) if (b.fixed && !b.held && b.r === H.shown && b.p.y < .5) for (const c of H.cats) { if (c.r !== b.r || c.gone || c.spot != null || c.y > .3 || c.busy || c.step?.item === b) continue; const x = c.x - b.p.x, z = c.z - b.p.z, d = Math.hypot(x, z) || .01, k = (b.kind === 'paperbag' ? .5 : .44) - d; if (k <= 0) continue; const s = c.phase > 3 ? 1 : -1, m = Math.min(k, dt * 1.6), go = c.step?.n === 'go' ? .9 : 0; c.moveTo(c.x + (x / d + s * z / d * go) * m, c.z + (z / d - s * x / d * go) * m); } }
/* what the player only puts down. The rest of the toys are waved about */
const STAYS = ['treatball', 'paperbag', 'balltower', 'cucumber'];
function toyboxTick(dt, blow) { cukeTick(dt); bubbleTick(dt, blow); treatballTick(dt); flopTick(dt); towerTick(dt); aroundToys(dt); }
function toyboxLeave() { H.bubs = []; for (const p of H.bits) H.scene.remove(p.g); H.bits = []; }
