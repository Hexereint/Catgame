/* cafe-cats.js: the cats in the cafe and the petting corner are the cats from home: the same size on the screen, the same poses, steps and sixteen directions (poseCat in home/film.js).
   Between visitors they walk about, sit, wash, stretch and nap. In a shift they stay near their place, so that they are easy to tap. */
const CAFE_CAT = 1.12;
/* o: a cat of the room kit. W: { busy(): a shift is on, petter(o): who pets it now, others(o): who is in the way, floor(x, z): how high the floor is there, open(x, z): may a cat be there, goal(o): somewhere to walk to } */
function homely(o, W, size = CAFE_CAT) {
  const A = o.at = { act: 'sit', t: rnd(1, 5), len: 9, ph: rnd(0, 1), P: pose(typeof o.pose === 'string' ? POSE[o.pose] : o.pose || POSE.sit), seed: rnd(0, 6), blink: rnd(2, 8), gaze: 0, hold: 0, vel: 0, up: 0, m: {} }; A.shown = A.P; let T = 0;
  const wave = (f, a = 1) => Math.sin(T * f + A.seed) * a, high = () => (o.home?.y || 0) > .5, sitting = () => pose({ ...POSE.sit, ...(o.rig.sit?.() || {}) }), turn = (y, dt, v = 5.5) => { o.yaw += clamp(angle(o.yaw, y), -dt * v, dt * v); };
  const act = (n, d) => { A.act = n; A.t = A.len = d; A.to = null; }, walk = (p, run) => { A.act = 'go'; A.to = p; A.run = run; A.t = 14; A.stuck = 0; A.near = 99; };
  const jump = p => { A.act = 'jump'; A.t = 0; A.from = { x: o.x, y: o.y, z: o.z }; A.to = p; };
  /* in front of a high place, where a cat jumps up and lands */
  const below = () => ({ x: o.home.x, z: o.home.z + (o.home.y > 1 ? 1.25 : .9) }), rest = () => { const r = Math.random(), lazy = o.save.traits.some(t => ['lazy', 'calm'].includes(t)); return r < .2 ? act('groom', rnd(4, 8)) : r < .42 ? act('loaf', rnd(6, 13)) : r < (lazy ? .72 : .54) && !W.busy() ? act('sleep', rnd(12, 24)) : r < .76 ? act('sit', rnd(4, 9)) : r < .86 && o.y < .5 ? act('stretch', 2.6) : act('watch', rnd(4, 8)); };
  /* what next? Who is petted stays where it is. In a shift nobody goes far */
  function next() {
    if (A.stays) return act('sit', 9);
    if (W.busy() && o.home && !o.guest && (high() ? o.y < .5 : Math.hypot(o.x - o.home.x, o.z - o.home.z) > .6)) return A.home(1); // a shift is on, and it is not at its place yet
    if (o.guest || W.petter(o)) { const q = Math.random(); return q < .35 ? act('purr', rnd(3, 6)) : q < .6 ? act('loaf', rnd(3, 6)) : q < .8 ? act('sit', rnd(3, 5)) : act('rub', rnd(1.5, 3)); }
    if (A.act !== 'go' && A.act !== 'jump' && Math.random() < (W.busy() ? .3 : .62)) {
      if (high()) { if (o.y > .5) { if (!W.busy() && Math.random() < .6) return jump({ ...below(), y: 0 }); } else if (Math.random() < .5) return A.home(); }
      if (o.y < .5 && !(W.busy() && high())) { const p = W.goal(o); if (p) return walk(p, !W.busy() && Math.random() < .07); }
    }
    rest();
  }
  /* back to its own place: on foot, and with a jump where it is high up */
  A.home = run => { if (!o.home) return; if (!high()) return Math.hypot(o.x - o.home.x, o.z - o.home.z) > .3 ? walk(o.home, run) : 0; if (o.y > .5 || A.act === 'jump') return; A.climb = 1; walk(below(), run); };
  /* for the petting rounds: come here and stay, and a pose that holds until the cat goes */
  A.come = p => new Promise(done => { A.stays = 1; A.then = done; walk(p, 1); });
  A.strike = p => { A.p = p; act('held', 99); };
  A.still = () => { if (A.act === 'go') act('sit', 3); };
  o.real = (dt, t) => {
    T = t; A.t -= dt; let P = pose({}), rate = 6; const own = typeof o.pose === 'string' ? o.pose : null;
    if (o.ails) { P = pose(o.pose); P.hipY += wave(1.6, .005); P.eye = wave(.4) > .2 ? Math.min(P.eye, .3) : P.eye; rate = 5; } // ill or gloomy: it lies there and waits for help
    else if (o.moving || o.off) { P = pose(POSE[own] || POSE.sit); rate = 14; A.act = 'sit'; A.t = 2; }
    else if (A.act === 'go') {
      const dx = A.to.x - o.x, dz = A.to.z - o.z, d = Math.hypot(dx, dz), v = (A.run ? 1.9 : .62) * size; let ax = dx / (d || 1), az = dz / (d || 1); for (const q of W.others(o)) { const ex = o.x - q.x, ez = o.z - q.z, e = Math.hypot(ex, ez) || .01, r = q.r + .32; if (e < r && Math.hypot(q.x - A.to.x, q.z - A.to.z) > .3) { const s = (r - e) * 4; ax += (ex / e + ez / e * .9) * s; az += (ez / e - ex / e * .9) * s; } }
      const want = Math.atan2(ax, az), off = Math.abs(angle(o.yaw, want)); turn(want, dt); A.vel = lerp(A.vel, v * (off > 1.2 ? .2 : 1) * clamp(d * 3 + .3, .3, 1), 1 - Math.exp(-dt * 6)); const nx = o.x + Math.sin(o.yaw) * A.vel * dt, nz = o.z + Math.cos(o.yaw) * A.vel * dt; if (W.open(nx, nz) || !W.open(o.x, o.z)) { o.x = nx; o.z = nz; } A.ph += A.vel * dt / (A.run ? .85 : .31) / size; P = gait(A.ph, A.run && A.vel > .9, false); rate = 24;
      if (d < A.near - .04) { A.near = d; A.stuck = 0; } else A.stuck += dt; if (d < .12 || A.t < 0 || A.stuck > 1.6) { const up = A.climb && d < .4; A.climb = 0; A.vel = 0; if (up) jump({ ...o.home }); else if (A.then) { o.x = A.to.x; o.z = A.to.z; A.face = A.to.yaw || 0; const f = A.then; A.then = null; act('sit', 9); f(); } else { if (o.home && d < .12 && Math.hypot(o.x - o.home.x, o.z - o.home.z) < .2) A.face = o.home.yaw || 0; else A.face = Math.random() < .7 ? rnd(-1, 1) : o.yaw; next(); } }
    } else if (A.act === 'jump') {
      const j = clamp(A.t / -.62, 0, 1), f = A.from, p = A.to, e = clamp((j - .3) / .7, 0, 1); turn(Math.atan2(p.x - f.x, p.z - f.z), dt, 12); o.x = lerp(f.x, p.x, e); o.z = lerp(f.z, p.z, e); o.y = lerp(f.y, p.y || 0, smooth(e)) + Math.sin(e * Math.PI) * .35; P = pose(j < .3 ? POSE.crouch : POSE.leap); rate = 20; if (j >= 1) { o.y = p.y || 0; A.face = o.home?.yaw || 0; A.act = ''; act('sit', rnd(2, 5)); }
    } else {
      const g = W.petter(o); if (A.face != null) turn(g && A.act === 'rub' ? Math.atan2(g.x - o.x, g.z - o.z) : A.face, dt, 3); const q = A.len - A.t;
      if (A.act === 'loaf') { P = pose(POSE.loaf); P.yaw = A.gaze * .7; P.eye = wave(.35) > .1 ? .35 : 1; rate = 5; } else if (A.act === 'sleep') { P = pose(POSE.sleep); P.hipY += wave(1.6, .005); rate = 3; if (Math.random() < dt * .6) FX.add('z', V(o.x + .2, o.y + .4, o.z + .1), { life: 2, vy: .22, vx: .1 }); } else if (A.act === 'groom') { P = pose(POSE.groom); const w = Math.sin(q * 7); P.head += w * .16; P.fry += w * .015; rate = 7; }
      else if (A.act === 'stretch') { P = q < 1.5 ? pose(POSE.bow) : pose({ hipZ: -.18, hlz: -.46, hrz: -.42, hly: .06, pitch: .05, neck: -.2, head: -.3, eye: .2, tail: .5 }); rate = 4; } else if (A.act === 'purr') { P = pose(POSE.loaf); P.eye = .1; P.hipY += Math.sin(T * 14) * .002; rate = 5; if (Math.random() < dt * .25) FX.add('heart', V(o.x, o.y + .8, o.z + .1), {}); } else if (A.act === 'rub') { P = pose(POSE.stand); P.tilt = wave(4, .4); P.tail = 1.3; P.eye = .2; }
      else if (A.act === 'held') { P = pose(POSE[A.p]); rate = 12; }
      else { P = sitting(); P.side += wave(1.1, .12); P.yaw = A.act === 'watch' ? wave(.8, .7) : A.gaze; } if (A.t < 0) next();
    }
    if (!o.moving && !o.off && A.act !== 'jump' && !(o.y > .5)) o.y = lerp(o.y, W.floor(o.x, o.z), 1 - Math.exp(-dt * 12)); if (Math.random() < dt * .4) A.gaze = rnd(-.7, .7); if (o.look) P.yaw += o.look; o.touch?.(P);
    /* the cafe is seen from higher up than the house. The head comes up by as much, so that the face looks the same */
    if (['sit', 'watch', 'loaf', 'purr', 'rub'].includes(A.act) && !o.ails) { const q = TILT - TILT_HOME; P = pose(P); P.head -= q * .75; P.neck -= q * .3; }
    A.P = mixPose(A.P, P, 1 - Math.exp(-dt * rate)); const calmNow = ['sit', 'loaf'].includes(A.act), slow = calmNow ? 1.1 : .16; A.blink -= dt; if (A.blink < 0) { A.blink = rnd(3, 9); A.drowsy = calmNow && Math.random() < .3; } let lids = calmNow && A.drowsy ? .5 : 1; if (A.blink < slow) lids = Math.abs(A.blink / slow - .5) < .22 || !calmNow ? 0 : .5; if (o.eyes === 'relaxed') lids = Math.min(lids, .35);
    /* drawn like a sprite: held for a moment, in one of sixteen directions */
    if ((A.hold -= dt) > 0 && !o.moving) return; A.hold = ['go', 'jump', 'rub', 'stretch'].includes(A.act) || o.touch ? 1 / 12 : 1 / 7; const step = Math.PI / 8; if (A.dir == null || Math.abs(angle(A.dir, o.yaw)) > step * .62) A.dir = Math.round(o.yaw / step) * step; poseCat(o.rig, { P: { ...A.P, eye: Math.min(A.P.eye, lids) }, x: o.x, y: o.y + Math.sin(o.hop * Math.PI) * .12, z: o.z, yaw: A.dir, puff: 0, k: size }, A.m, T, g => view.snap(g));
  };
  return o;
}
