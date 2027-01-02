/* playthings.js: the laser pointer, the moving mouse, catnip, and the hair and furballs cats leave behind.
   H (scene.js) is the house and home.js the screen. The rules that go into the save are in core/sim.js. */

/* ---------- the laser pointer ----------
   H.dot is where the light is: x, y, z, and what it is on: a cat, or a loose thing (b). It stays there until the player moves it, turns it off or leaves the house.
   Cats run after it while it moves. Left alone, they strike at whatever it is on, until they lose interest */
const LASER = { left: 1.2, hits: 5, bored: [35, 70] };
function aimDot(p) {
  const D = H.dot ||= { x: p.x, y: 0, z: p.z, ax: 1e9, az: 1e9 }, { x, z } = p.cat || p.b ? p : keepIn(H.shown, p.x, p.z, .1), was = D.cat || D.b;
  if (Math.hypot(D.x - x, D.z - z) > .05 || (p.cat || p.b) !== was && (p.cat || p.b)) D.moved = APP.T; Object.assign(D, { x, z, y: p.y || 0, cat: p.cat || null, b: p.b || null }); D.moved ??= APP.T;
  if (Math.hypot(D.ax - x, D.az - z) > .6) { D.ax = x; D.az = z; for (const a of H.cats) { a.dotN = 0; a.dotRest = 0; } } // somewhere new: everybody is curious again
}
/* the piece of furniture the dot shines on */
const dotPiece = D => spotsIn(H.shown).filter(f => !FURN[f.kind].flat && !USES[f.kind]?.tunnel).find(f => { const p = placeOf3(f), F = FURN[f.kind], a = f.turn * Math.PI / 4, dx = D.x - p.x, dz = D.z - p.z; return f.on != null ? Math.hypot(dx, dz) < .26 && D.y > (p.y || 0) - .05 : Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < F.w * SQ / 2 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < F.d * SQ / 2; });
const tipped = f => !!H.models.get(f.id)?.userData.tip;
/* a cat that walks away from under the dot leaves it on the floor, and so does a mug that was knocked off */
function dotFalls(D) {
  const o = D.cat, b = D.b; if (o && (!H.cats.includes(o) || o.gone || o.r !== H.shown || o.step?.n === 'carried' || Math.hypot(o.x - D.x, o.z - D.z) > .5)) D.cat = null; if (b && (!H.items.list.includes(b) || b.held || Math.hypot(b.p.x - D.x, b.p.z - D.z) > .22)) D.b = null; if ((o || b) && !D.cat && !D.b) D.y = H.items.topAt(D.x, D.z);
}
const gaze = (a, d) => { a.dotGo = 0; a.start([{ n: 'watch', d }], 'laser'); };
const mayPlay = a => a.r === H.shown && a.rig && !a.gone && !a.busy && !a.sad && !a.asleep && a.step?.n !== 'eat' && !a.save.need && ['', 'laser', 'lure', 'woken', 'play', 'shy'].includes(a.why || '');
function laserTick(dt, guest) {
  const D = H.dot; if (!D) return; dotFalls(D); if ((D.think = (D.think || 0) - dt) > 0) return; D.think = .35; const left = APP.T - D.moved > LASER.left, f = !D.cat && !D.b && D.y > .1 ? dotPiece(D) : null, busy = H.cats.filter(a => a.why === 'laser' && a.dotGo).length; let n = 0;
  for (const a of H.cats) {
    const dx = D.x - a.x, dz = D.z - a.z, d = Math.hypot(dx, dz), up = a.spot != null && a.y > .12, level = Math.abs(D.y - a.y) < (up ? .3 : D.cat || D.b ? .75 : .4);
    if (!left && a.why === 'laser' && a.step?.n === 'go') { Object.assign(a.step, { x: D.x - dx / (d || 1) * .5, z: D.z - dz / (d || 1) * .5, path: null, near: null }); continue; }
    if (a.asleep && !left && Math.random() < .04 && a.r === H.shown) a.rouse(.3); if (!mayPlay(a) || a.dotRest > H.time || a.wary && Math.random() < .5) continue; const P = a.mood.playful * (a.has('hunter') ? 1.4 : 1) * (H.easy ? 2 : 1) * (guest(a) ? .3 : 1); if (Math.random() > P) { if (!a.why && Math.random() < .3) gaze(a, 2.5); continue; }
    const go = (steps, why = 'laser') => { if (!steps) return; n++; a.dotGo = 1; a.start(steps, why); a.dotAt = H.time + rnd(1.2, 2.6) / Math.max(.3, P); }, strike = hit => a.attack({ style: !up && !a.has('lazy') && Math.random() < .45 ? 'pounce' : 'swipe', at: { x: D.x, z: D.z }, onHit: (c, i) => { if (!i) hit(); } }), look = { n: 'face', at: { x: D.x, z: D.z } };
    if ((a.dotAt || 0) > H.time || a.why === 'laser' && (a.step?.n === 'go' && d > .7 && a.t < 6 || a.step?.n === 'face' || a.step?.n === 'swat')) continue;
    if (D.cat === a) { if (up || Math.random() < .6) { a.dotGo = 0; a.dotAt = H.time + 3; a.start([{ n: up ? 'loaf' : 'sit', d: rnd(4, 7), look: 1 }], 'laser'); } else go([{ n: 'tail', d: rnd(1.4, 2.4), dir: Math.random() < .5 ? 1 : -1, done: () => caught(a, left) }, { n: 'sit', d: 1.5 }]); continue; } // it is on the cat itself
    if (D.cat) { const o = D.cat; if (!left || o.y > .75 || busy + n > 1 || a.save.mate === o.save.id || (a.has('gentle') || a.mood.stands === 0) && Math.random() < .7) { if (!a.why) gaze(a, 3); continue; } const w = { x: o.x - dx / (d || 1) * .62, z: o.z - dz / (d || 1) * .62 }, s = openAt(a.r, ...sqAt(a.r, w.x, w.z)) ? w : beside(a.r, o.x, o.z, a); go(s && [{ n: 'go', ...s, r: .12, run: 1 }, { n: 'face', at: o }, { n: 'crouch', d: .7 }, strike(() => { caught(a, left); hitCat(a, o); }), { n: 'watch', d: 2 }]); continue; }
    if (D.b) { const b = D.b; if (b.p.y > .35) { if (left && busy + n < 1 && a.free('top' + b.name)) go(IDEAS.knock(a, H, b)?.map(s => s.n === 'swat' ? { ...s, onHit: i => { caught(a, left); H.kick(a, b, [.6, 1.2, 3.4][i]); } } : s)); else if (!a.why) gaze(a, 3); } else go([{ n: 'go', x: b.p.x - dx / (d || 1) * .5, z: b.p.z - dz / (d || 1) * .5, r: .14, run: 1 }, { n: 'face', at: b.p }, strike(() => { caught(a, left); H.kick(a, b, 1.5); }), { n: 'watch', d: 2 }]); continue; }
    if (level && d < .9 && (up || !f)) { go([look, strike(() => { if (H.dot === D && Math.hypot(D.x - a.x, D.z - a.z) < 1.1) caught(a, left); H.fx('puff', a); for (const b of H.items.list) if (!b.held && Math.hypot(b.p.x - D.x, b.p.z - D.z) < .32 && Math.abs(b.p.y - D.y) < .3) H.kick(a, b, 2.6); /* what stands next to the dot gets it too */ }), { n: 'watch', d: 2 }]); continue; }
    if (f) { // up on something. A seat or a table top: get up there. A plant or a lamp: over it goes
      const u = seatOf(f), y = H.items.topAt(D.x, D.z), b = beside(a.r, D.x, D.z, a); if (!left || busy + n > 1 || !b) { if (!a.why) gaze(a, 3); continue; }
      if (u && a.free(f.id) && D.y < 1.3) go(a.onto(f, u, [strike(() => caught(a, left)), { n: 'watch', d: 3 }])); else if (SMALL.includes(f.kind) || MESSY.includes(f.kind)) { const L = f.on != null && lowerOf(f), p = placeOf3(f), hop = L && (p.y || 0) < 1.2 ? [{ n: 'jump', to: { x: lerp(b.x, p.x, .5), y: p.y, z: lerp(b.z, p.z, .5), yaw: Math.atan2(p.x - b.x, p.z - b.z) }, f: 'top' + f.id }] : []; go(tipped(f) ? null : [{ n: 'go', ...b, r: .12, run: 1 }, { n: 'face', at: p }, ...hop, { n: 'swat', at: p, d: 3.2, onHit: i => { if (i === 2) tipOver(f, a); else H.jolt(f); } }, { n: 'peer', d: 1.6 }, { n: 'sit', d: 2, look: 1 }]); }
      else if (y < 1.2 && TOPS[f.kind]) go([{ n: 'go', ...b, r: .12, run: 1 }, { n: 'jump', to: { x: lerp(b.x, D.x, .7), y, z: lerp(b.z, D.z, .7), yaw: Math.atan2(dx, dz) }, f: 'top' + f.id }, strike(() => caught(a, left)), { n: 'watch', d: 2 }]); else go([{ n: 'go', ...b, r: .12, run: 1 }, look, { n: 'scratch', d: 2, done: () => { H.jolt(f); caught(a, left); } }, { n: 'watch', d: 2 }]); continue;
    }
    if (busy + n < 6) go([{ n: 'go', x: D.x - dx / (d || 1) * .4, z: D.z - dz / (d || 1) * .4, r: .3, run: 1 }, { n: 'watch', d: rnd(.4, 1.6) }]), a.dotAt = a.dotGo = 0;
  }
}
/* a strike at the light. It is a game for the cat, but one that gets old when the dot does not move, and an unwatched pointer does not raise a happy cat by itself */
function caught(a, left) {
  if (a.r === H.shown) H.sound('laserDot');
  a.dotN = (a.dotN || 0) + 1; if (!(a.dotLove > H.time)) { a.dotLove = H.time + 25; mark(a.save, 'play', G.last); a.save.love = Math.min(100, a.save.love + 5); H.fx('heart', a); GUIDE.hit('play'); H.refresh?.(); }
  if (left && a.dotN >= LASER.hits + Math.round(a.mood.playful * 3)) { a.dotN = 0; a.dotRest = H.time + rnd(...LASER.bored); H.told(`${a.name} has had enough of the dot`, 40); }
}
/* the dot was on another cat. Friends make a game of it, meek cats run, and the rest may hit back: then it is a scuffle by the usual rules */
function hitCat(a, o) {
  if (o.gone || Math.hypot(a.x - o.x, a.z - o.z) > 1.15) return; o.flinch = .24; H.sound('swish'); H.fx('fur', o); H.fx('fur', o); if (o.busy || ['spat', 'held', 'touch'].includes(o.why)) return; const pal = palOf(a.save, o.save), n = o.dotted = (H.time - (o.dottedAt || -99) < 60 ? o.dotted || 0 : 0) + 1; o.dottedAt = H.time;
  if (pal > 30 && n < 3 && o.spot == null) { befriend(a.save, o.save, .5); o.start([{ n: 'startle' }, { n: 'go', ...freeSpot(o.r), r: .3, run: 1 }], 'play'); return; } befriend(a.save, o.save, -1);
  const back = !H.easy && !H.spats.now && o.mood.stands > 0 && Math.random() < clamp(.3 + o.mood.stands * .3 + n * .15 - pal / 150, .05, .95) * (nipSoft(o.save) ? .2 : 1); if (back) { H.told(`${o.name} thinks ${a.name} started it`); H.spats.begin(o, a, 3); return; }
  o.start(o.spot != null ? [{ n: 'sit', d: 4, turned: 1 }] : o.mood.stands > 0 && Math.random() < .5 ? [{ n: 'glare', at: a, d: 1.8 }, { n: 'sit', d: 3, turned: 1 }] : [{ n: 'startle' }, ...o.away(a, 1)], 'play');
}
/* small things and plants fall over, and stay down until the Hand sets them up again. Plants and fish bowls on the floor make a mess, too */
function tipOver(f, a) {
  const g = H.models.get(f.id), what = FURN[f.kind].n.toLowerCase(); if (!g || tipped(f)) return; g.userData.tip = { t: 0, y: g.position.y, s: Math.random() < .5 ? 1 : -1 }; H.sound(/fish/.test(f.kind) ? 'splash' : 'thud'); H.noise(a, .6); if (f.on == null && MESSY.includes(f.kind) && !H.easy && makeMess(f, a.save)) H.messChanged(); caught(a, 1); H.told(`${a.name} knocked the ${what} over. Tap it with the Hand to set it up`);
}
function tipTick(dt) { for (const [id, g] of H.models) { const T = g.userData.tip; if (!T || T.t >= 1) continue; T.t = Math.min(1, T.t + dt * 2.8); const f = G.house.items.find(q => q.id === id), k = T.t * T.t, F = f && FURN[f.kind]; if (!F) continue; g.rotation.z = T.s * k * 1.42; g.position.y = T.y + Math.sin(k * 1.42) * Math.min(.3, F.w * SQ * .3); } }
function setUpright(f) { const g = H.models.get(f.id), T = g?.userData.tip; if (!T) return false; g.rotation.z = 0; g.position.y = T.y; delete g.userData.tip; H.jolt(f); H.sound('pat'); return true; }
/* the light itself, drawn over everything, so it can be seen on a cat as well as on the floor */
function dotMark() { const D = H.dot; if (!D) return; const p = view.project(V(D.x, D.y + (D.cat ? .3 : .02), D.z)), x = Math.round(p[0]), y = Math.round(p[1]), on = calm || Math.sin(APP.T * 22) > -.6; fx2.fillStyle = 'rgba(255,60,80,.35)'; fx2.fillRect(x - 3, y - 2, 7, 5); fx2.fillRect(x - 2, y - 3, 5, 7); fx2.fillStyle = '#ff2f48'; fx2.fillRect(x - 2, y - 1, 5, 3); fx2.fillRect(x - 1, y - 2, 3, 5); if (on) { fx2.fillStyle = '#fff'; fx2.fillRect(x, y, 1, 1); fx2.fillRect(x - 1, y, 1, 1); } }

/* ---------- the moving mouse ----------
   It drives by itself, in circles or from room to room. A paw sends it tumbling, and a moment later it drives on */
const ROBO = { circle: 1.05, patrol: .95 }, roboOut = () => H.items?.list.find(b => b.kind === 'robo');
function roboTick(dt) {
  const b = roboOut(); if (!b || b.r !== H.shown) return; b.runs = !b.held && !(b.stun > 0) && b.p.y < b.h.y + .05; const key = b.g.userData.key; if (key && b.runs) key.rotation.y += dt * 5; if (b.held) { b.way = b.ring = null; b.stun = .5; return; } if (b.asleep && b.p.y > b.h.y + .02 && b.p.y < .3) H.items.wake(b); if (b.stun > 0) { b.stun -= dt; b.way = b.ring = null; return; } if (!b.runs) return;
  const r = b.r, free = (x, z) => openAt(r, ...sqAt(r, x, z)) && onFloor(r, x, z, .14); b.yaw ??= rnd(0, 6); if (b.mode !== G.robo) { b.mode = G.robo; b.way = b.ring = null; } b.wait = (b.wait || 0) - dt; let v = 0;
  const ahead = H.cats.some(c => c.r === r && !c.gone && c.spot == null && Math.hypot(c.x - b.p.x - Math.sin(b.yaw) * .3, c.z - b.p.z - Math.cos(b.yaw) * .3) < .3); if (ahead && b.wait <= 0) { H.sound('toyMotor'); b.wait = .7; b.ring = b.way = null; b.back = .7; b.yawTo = b.yaw + (Math.random() < .5 ? 2 : -2); }
  if (b.back > 0) { b.back -= dt; b.yaw += clamp(angle(b.yaw, b.yawTo), -dt * 5, dt * 5); v = b.back < .35 ? .5 : 0; }
  else if (G.robo === 'circle' && !b.way) {
    if (!b.ring) for (const R of [.8, .62, .46]) for (const s of [1, -1]) { if (b.ring) break; const x = b.p.x + Math.cos(b.yaw) * R * s, z = b.p.z - Math.sin(b.yaw) * R * s; if (Array.from({ length: 12 }, (_, i) => i * .5236).every(a => free(x + Math.cos(a) * R, z + Math.sin(a) * R))) b.ring = { x, z, R, s }; }
    if (b.ring) { v = ROBO.circle; b.yaw += dt * v / b.ring.R * b.ring.s; const o = b.ring, a = b.yaw - o.s * Math.PI / 2; b.p.x = lerp(b.p.x, o.x + Math.sin(a) * o.R, .15); b.p.z = lerp(b.p.z, o.z + Math.cos(a) * o.R, .15); } else b.way = route(r, b.p, roomy({ r }));
  } else {
    if (!b.way?.length) { b.way = route(r, b.p, freeSpot(r)); b.stopped = .5; } if (b.stopped > 0) b.stopped -= dt; const p = b.way?.[0]; if (p && !(b.stopped > 0)) { const x = p.x - b.p.x, z = p.z - b.p.z, off = angle(b.yaw, Math.atan2(x, z)); b.yaw += clamp(off, -dt * 6, dt * 6); v = Math.abs(off) > .7 ? .12 : ROBO.patrol; if (Math.hypot(x, z) < .16) { b.way.shift(); if (!b.way.length && G.robo === 'circle') b.way = null; } }
  }
  b.vel = lerp(b.vel || 0, v, 1 - Math.exp(-dt * 7)); if (!b.ring) { const x = b.p.x + Math.sin(b.yaw) * b.vel * dt, z = b.p.z + Math.cos(b.yaw) * b.vel * dt, k = keepIn(r, x, z, .14), odd = !free(b.p.x, b.p.z); if (odd || free(k.x, k.z)) { b.p.x = k.x; b.p.z = k.z; } else if (!b.way) b.back = 0; }
  b.p.y = b.h.y; b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.asleep = true; b.home.copy(b.p); b.q.setFromAxisAngle(b.axis ||= V(0, 1, 0), b.yaw);
}
/* how much a cat cares: hunters most, then playful ones and kittens */
const roboPull = c => { const b = roboOut(); return b?.runs && b.r === c.r && !(c.roboRest > c.world.time) && c.world.cats.filter(o => o !== c && o.step?.item === b).length < 3 ? (c.has('hunter') ? 24 : c.has('playful') || c.baby ? 15 : c.has('lazy') || c.has('calm') ? 1.5 : 6) : 0; };
Object.assign(STEPS, {
  /* after something that keeps moving: low and slow, then a sprint and a pounce */
  track(c, s, dt) {
    const b = s.item, w = c.world, gone = b.held || !w.items.list.includes(b) || b.r !== c.r || b.p.y > .35, d = Math.hypot(b.p.x - c.x, b.p.z - c.z); if (gone || c.t > 11) return [POSE.stand, 12, true]; const run = c.t > (s.low || 0);
    if ((s.re = (s.re || 0) - dt) <= 0) { s.re = .28; const k = run ? .3 : 0; s.x = b.p.x + Math.sin(b.yaw || 0) * (b.vel || 0) * k; s.z = b.p.z + Math.cos(b.yaw || 0) * (b.vel || 0) * k; s.path = null; s.near = null; } s.r = .4; const was = c.t, S = Object.assign(s, { run, low: s.low }); const lowNow = !run; const over = c.walk(dt, lowNow ? S : Object.assign(S, { low: 0 })); c.t = Math.max(c.t, was);
    if (d < (run ? .72 : .5)) { const got = () => { if (Math.hypot(b.p.x - c.x, b.p.z - c.z) > 1.1) return; w.kick(c, b); b.stun = 1.4; w.fx('puff', c); if (!(c.dotLove > w.time)) { c.dotLove = w.time + 25; c.save.love = Math.min(100, c.save.love + 2); w.fx('heart', c); } if (Math.random() < .35) c.plan = [{ n: 'face', at: b.p }, { n: 'chasemore', item: b }]; else if (Math.random() < .5) { c.plan = [{ n: 'sit', d: 3 }]; c.roboRest = w.time + rnd(15, 40); } }; c.plan = [{ n: 'face', at: { x: b.p.x, z: b.p.z } }, c.attack({ style: Math.random() < .7 ? 'pounce' : 'swipe', at: { x: b.p.x + Math.sin(b.yaw || 0) * .2, z: b.p.z + Math.cos(b.yaw || 0) * .2 }, onHit: (_, i) => { if (!i) got(); } }), { n: 'sit', d: 1.5 }, ...(Math.random() < .4 ? [{ n: 'track', item: b }] : [])]; return [POSE.crouch, 26, true]; }
    if (over && !c.plan.length) return [POSE.crouch, 14, d > 1.4]; const T = gait(c.ph, run && c.vel > .8, false); if (lowNow) { T.hipY -= .1; T.hock = -.3; T.neck = .45; T.tail = -.2; T.side = Math.sin(w.time * 4) * .2; T.ear = .3; } return [T, 22, false];
  },
  /* hck, hck, hck. Low, with the neck stretched out, and then something comes up */
  hack(c, s) {
    const t = c.t, k = t < .5 ? 0 : t < 3 ? Math.max(0, Math.sin((t - .5) * 7.5)) : 0, T = pose({ ...POSE.crouch, hipY: .3, pitch: .1, neck: .75 - k * .3, head: .5 - k * .35, ear: .7, eye: .3, tail: -.4 }); T.hipX = k * .015; T.spine = -.1 + k * .35; const n = Math.floor((t - .5) * 7.5 / 6.2832);
    if (t > .5 && t < 3 && n !== c.fired - 1) { c.fired = n + 1; if (c.world.shown === c.r) c.world.sound('hack', c.voice); c.mouthT = .28; c.wideT = .5; } if (t > 3 && !s.out) { s.out = 1; c.mouthT = .5; c.wideT = .9; if (c.world.shown === c.r) c.world.sound('retch', c.voice); s.hit?.(); } if (t > 3) { T.neck = 1; T.head = .7; } return [T, 18, t > 3.9];
  }
});

/* ---------- hair and furballs ---------- */
Object.assign(IDEAS, {
  track: (c, w) => { const b = roboOut(); return b && [{ n: 'track', item: b, low: c.has('hunter') || Math.random() < .4 ? rnd(.8, 2) : 0 }]; },
  shed: (c, w) => c.spot != null ? null : [{ n: Math.random() < .5 ? 'itch' : 'shake', d: 1.8, done: () => w.fluffDown?.(c, 'hair') }, { n: 'groom', d: 3 }],
  furball: (c, w) => { w.told(`${c.name} starts to cough`); return [{ n: 'go', ...freeSpot(c.r, c, 1.4), r: .3 }, { n: 'hack', hit: () => w.fluffDown?.(c, 'ball') }, { n: 'peer', d: 1.6 }, { n: 'groom', d: 2 }, ...c.away(c)]; },
  /* hooked: it asks for more, and nothing else is as good */
  crave: (c, w) => { w.told(`${c.name} begs for catnip. The vet can help it stop`, 90); return [{ n: 'go', ...w.front(c), r: .25 }, { n: 'face', yaw: YAW_TO_YOU }, { n: 'beg', d: 3.6 }, { n: 'meow', d: 2 }, { n: 'sit', d: 3, look: 1 }]; }
});
H.fluffDown = (a, k) => {
  const c = a.save, s = k === 'ball' ? .46 : -.3; let x = a.x + Math.sin(a.yaw) * s, z = a.z + Math.cos(a.yaw) * s; if (!onFloor(a.r, x, z, .15) || !openAt(a.r, ...sqAt(a.r, x, z))) { x = a.x; z = a.z; } c.due = null; const q = dropFluff(c, k, G.last, { x: x / SQ + ROOMSIZE[a.r].w / 2, z: z / SQ + ROOMSIZE[a.r].d / 2 }); if (!q) return; if (k === 'ball' && a.r === H.shown) H.sound('furDrop'); H.messChanged(); H.told(k === 'ball' ? `${a.name} coughed up a furball. Rub it away with the Hand` : `${a.name} left a tuft of hair behind`, k === 'ball' ? 0 : 60);
};
/* a tuft is a flat swirl of loose hairs, a furball a wet little sausage. Both have the colour of the cat */
function drawFluff(B, floor, edge) {
  for (const q of G.fluff) {
    let x = toX(0, q.x), z = toZ(0, q.z); if (!openAt(0, ...sqAt(0, x, z))) { const p = beside(0, x, z); if (p) { q.x = p.x / SQ + ROOMSIZE[0].w / 2; q.z = p.z / SQ + ROOMSIZE[0].d / 2; x = p.x; z = p.z; } } const dark = mixHex(q.c, 0x3a2430, .28), pale = mixHex(q.c, 0xffffff, .3), t = q.turn;
    if (q.k === 'ball') { floor.cyl(.2, .22, .01, 0xd9d3b4, x, 0, z, { ...NC, seg: 14 }); for (const [u, r] of [[-.09, .062], [0, .075], [.09, .06]]) edge.ball(r, u ? q.c : dark, x + Math.cos(t) * u, .055, z + Math.sin(t) * u); for (let i = 0; i < 6; i++) edge.box(.1, .014, .014, i % 2 ? pale : dark, x + Math.cos(i * 1.05) * .11, .02 + (i % 3) * .03, z + Math.sin(i * 1.05) * .09, { ry: i * 1.3, ...NC }); continue; }
    const k = .7 + q.left * .15; for (let i = 0; i < 5; i++) { const a = t + i * 2.4, r = .055 * i * k; B.put(new THREE.TorusGeometry((.1 + i * .014) * k, .017, 4, 9, 3.6), [q.c, pale, dark][i % 3], x + Math.cos(a) * r, .02 + (i % 3) * .018, z + Math.sin(a) * r * .8, { rx: Math.PI / 2, rz: a, ...NC }); } B.ball(.085 * k, q.c, x, .03, z, NC); for (let i = 0; i < 7; i++) B.box(.13 * k, .012, .016, i % 2 ? pale : q.c, x + Math.cos(i * .9) * .25 * k, .006, z + Math.sin(i * .9) * .2 * k, { ry: i * 1.9 + t, ...NC });
  }
  if (!H.replay) for (const p of H.nips || []) for (let i = 0; i < 10 + p.left * 9; i++) { const a = i * 2.4, r = .058 * Math.sqrt(i); floor.box(.075, .025, .04, i % 3 ? 0x7fae5a : 0x5c8a45, p.x + Math.cos(a) * r, .002, p.z + Math.sin(a) * r, { ry: a * 1.3, ...NC }); }
}

/* ---------- catnip ---------- */
/* rolling, rubbing and racing about, and then a heap of happy cat */
const nipTrip = a => [{ n: 'rub', d: 2.6 }, { n: 'roll', d: 4.6, dir: 1, k: 2 }, { n: 'roll', d: 4, dir: -1, k: 2 }, ...(a.has('lazy') || a.save.age >= 20 ? [] : IDEAS.zoom(a, H).slice(0, -1)), { n: 'flop', d: 4 }, { n: 'roll', d: 4, dir: 1, k: 1 }, { n: 'purr', d: 7, p: 'flop' }];
/* nothing warns before it happens. Once a cat is hooked, this says so, and where to get help */
const hookedAsk = c => { const n = esc(numbered(c)); ask({ title: `${n} is hooked on catnip`, text: `It had too much. From now on ${n} begs for more, and hardly plays. The vet can fix that for ${VET_NIP}g.`, buttons: [['Later', null, 'alt'], ['To the vet', () => HOME.sendVet(c), 'rose']] }); };
/* a free place around p for cat number i, so that they don't stand in each other */
function aroundIt(a, p, i, r = .42) { for (let k = 0; k < 8; k++) { const t = Math.atan2(a.x - p.x, a.z - p.z) + [0, 1, -1, 2, -2, 3, -3, 4][(k + i) % 8] * .785, q = { x: p.x + Math.sin(t) * r, z: p.z + Math.cos(t) * r }; if (openAt(a.r, ...sqAt(a.r, q.x, q.z)) && onFloor(a.r, q.x, q.z, .1) && !a.others(99).some(o => o.to9 && Math.hypot(o.to9.x - q.x, o.to9.z - q.z) < .4)) return q; } return beside(a.r, p.x, p.z, a) || { x: a.x, z: a.z }; }
/* cats that can come when something happens on the floor: not in the middle of something, and not asleep */
const canCome = a => a.r === H.shown && a.rig && !a.gone && !a.busy && !['timeout', 'eat'].includes(a.step?.n) && !a.save.need;
/* a pinch on the floor. The player pays for it once, however many cats come. near: the cat whose page is open */
function dropNip(p, done) {
  const home = H.cats.filter(a => a.r === H.shown && a.rig && !a.gone && !a.save.out), l = home.filter(a => nipWants(a.save)); if (!(G.nip > 0)) return HOME.say('No catnip left.');
  if (!l.length) { const rest = home.filter(a => nipAsk(a.save) === 'rest').map(a => a.save.nip + CATNIP.rest); return HOME.say(rest.length ? `They had some a short while ago. Wait ${until(Math.min(...rest))}.` : 'No cat here cares for catnip right now.'); }
  const q = openAt(0, ...sqAt(0, p.x, p.z)) ? { x: p.x, z: p.z } : beside(0, p.x, p.z); if (!q) return HOME.say('There is no room for it here.'); G.nip--; const N = { ...q, left: NIP_SHARE, had: [], to: H.time + 180, next: 0 }; (H.nips ||= []).push(N); H.dirtChanged(); H.sound('paperRustle'); for (let i = 0; i < 3; i++) H.spark('nipbit', new THREE.Vector3(q.x + (i - 1) * .12, .15, q.z), { life: .7, vy: .2, vx: (i - 1) * .2 });
  const come = callNip(N); HOME.say(come.length ? `${come.slice(0, 2).map(a => numbered(a.save)).join(' and ')} ${come.length > 1 ? 'come' : 'comes'} over.` : 'It waits on the floor for a cat that likes it.'); saveGame(); done?.();
}
/* who comes: hooked cats first and at a run, then whoever is awake and close. A sleeping cat only wakes up when nobody else wants it */
function callNip(N) {
  const coming = H.cats.filter(a => a.nipAt === N && a.why === 'nip').length, l = H.cats.filter(a => a.nipAt !== N && canCome(a) && (!a.why || ['lure', 'poke', 'track'].includes(a.why)) && nipWants(a.save)), awake = l.filter(a => !a.asleep || a.save.hooked), far = a => Math.hypot(a.x - N.x, a.z - N.z);
  const go = (awake.length || coming ? awake : l).sort((a, b) => !!b.save.hooked - !!a.save.hooked || far(a) - far(b)).slice(0, N.left - coming);
  go.forEach((a, i) => { if (a.asleep) a.rouse(1); a.nipAt = N; const h = a.save.hooked; a.to9 = null; const q = a.to9 = aroundIt(a, N, i), wait = h ? 0 : .4 + i * .7; a.start([...(wait && a.spot == null ? [{ n: 'face', at: N }, { n: 'sit', d: wait }] : []), { n: 'go', ...q, r: .2, run: h ? 1 : 0 }, { n: 'face', at: N }, { n: 'peer', d: 1.5, done: () => shareNip(a, N) }, ...nipTrip(a)], 'nip'); }); return go;
}
/* a cat had its sniff. One that was called away in the middle gets nothing, and may come back for it */
function shareNip(a, N) {
  a.to9 = a.nipAt = null; if (N.left < 1 || a.t < 1.3 || Math.hypot(a.x - N.x, a.z - N.z) > 1.1) return; const c = a.save, r = giveNip(c, G.last); if (!r) return; N.left--; N.had.push(c); if (!N.left) N.to = H.time + 15; a.reads(); H.fx('nip', a); H.dirtChanged();
  if (r === 'hooked') hookedAsk(c); else if (N.had.length > 1) HOME.say(`${N.had.map(q => numbered(q)).join(', ').replace(/, ([^,]*)$/, ' and $1')} share the catnip.`); else HOME.say(c.traits.includes('feisty') ? `${numbered(c)} goes soft. For an hour you may pet it more.` : `${numbered(c)} loves it!`); saveGame();
}
/* leaving the house: a pinch that nobody touched goes back in the tin */
function nipsIn() { for (const N of H.nips || []) if (!N.had.length) G.nip++; H.nips = []; for (const a of H.cats) a.nipAt = a.to9 = null; }
function nipTick() { for (const N of H.nips || []) if (N.left > 0 && H.time > N.next) { N.next = H.time + 2; for (const a of H.cats) if (a.nipAt === N && a.why !== 'nip') a.nipAt = a.to9 = null; callNip(N); } if (H.nips?.some(p => p.to < H.time)) { H.nips = H.nips.filter(p => p.to >= H.time); H.dirtChanged(); } for (const a of H.cats) if (nipHigh(a.save) && a.rig && !a.gone && Math.random() < (nipWild(a.save) ? .03 : .008)) H.fx('nip', a); }

/* ---------- a finger that taps the floor ----------
   Curious cats trot over and paw at it. Clever cats watch first, come for a look, and after a few taps for nothing they have seen enough. The others stay where they are, and nobody wakes up */
const POKE = { near: 6, most: 3, bored: 4, forget: 90 };
function pokeFloor(p) {
  H.spark('puff', new THREE.Vector3(p.x, .05, p.z), { life: .4 }); H.sound('pat'); if (!insideRoom(0, sqAt(0, p.x, p.z))) return; const far = a => Math.hypot(a.x - p.x, a.z - p.z);
  const l = H.cats.filter(a => (a.has('curious') || a.has('clever')) && canCome(a) && !a.asleep && !a.sad && (!a.why || a.why === 'poke') && far(a) < POKE.near).sort((a, b) => far(a) - far(b)).slice(0, POKE.most);
  l.forEach((a, i) => {
    const K = a.pokes && H.time - a.pokes.t < POKE.forget ? a.pokes : a.pokes = { n: 0, t: 0 }; K.n++; K.t = H.time; const close = far(a) < .85 && a.spot == null, at = { x: p.x, z: p.z }, there = () => (a.to9 = null, [{ n: 'go', ...(a.to9 = aroundIt(a, p, i, .5)), r: .15, run: a.has('curious') && far(a) > 1.2 ? 1 : 0 }, { n: 'face', at }]), paw = () => a.attack({ at });
    if (a.has('curious')) return a.start(close ? [{ n: 'face', at }, paw(), { n: 'peer', d: 1.4 }, { n: 'sit', d: 2.5, look: 1 }] : [...there(), { n: 'peer', d: 1.3 }, paw(), { n: 'sit', d: 2.5, look: 1 }], 'poke');
    if (K.n > POKE.bored) return; if (K.n === POKE.bored) { HOME.say(`${numbered(a.save)} has seen enough. There is nothing there.`); return a.start([{ n: 'face', yaw: Math.atan2(a.x - p.x, a.z - p.z) }, { n: 'sit', d: 4, turned: 1 }, { n: 'groom', d: 3 }], 'poke'); }
    a.start([{ n: 'face', at }, { n: 'sit', d: K.n > 1 ? .8 : 2 }, ...(close ? [] : [...(a.spot != null ? [{ n: 'down' }] : []), ...there()]), { n: 'peer', d: 1.8 }, { n: 'sit', d: 2.5, look: 1 }], 'poke');
  }); return l;
}
