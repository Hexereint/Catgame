/* lane.js: how the cats of the alley (G.alley) walk about and come to a hand with food, and the raccoon in the dustbin.
   They live in alley units (x across, z down the lane); alleyPoint turns that into the picture. */
const LANE = (() => {
  const ROOM = { x: [-.7, 1.15], z: [-6.5, .1] }; let guest = null, on = [], coon = null, scene = null, bin = null, wait = 0, T = 0;
  const spot = me => { let best = null, bd = -1; for (let i = 0; i < 14; i++) { const p = { x: rnd(...ROOM.x), z: guest ? -rnd(2.6, 6.4) : -(Math.random() ** 1.5) * 6.4 + .1 }, d = Math.min(3, ...on.filter(c => c !== me).map(c => Math.hypot((c.to?.x ?? c.x) - p.x, ((c.to?.z ?? c.z) - p.z) * .8))); if (d > bd) { bd = d; best = p; } } return best; };
  const turn = (c, yaw, dt) => { c.yaw += clamp(angle(c.yaw, yaw), -dt * 6, dt * 6); }, idle = c => { c.act = some(['sit', 'sit', 'groom', 'loaf', 'watch', 'stretch']); c.t = rnd(3, 8); c.to = null; c.face = rnd(-.9, .9); };
  const walk = (c, p, run, then) => { c.act = 'go'; c.to = p; c.run = run; c.then = then; c.t = 12; };
  /* two of them meet: they touch noses, then wash, rub or chase */
  function meet(a, b) { const s = a.x < b.x ? -1 : 1; b.act = 'wait'; b.t = 9; b.mate = a; a.mate = b; b.to = null; walk(a, { x: clamp(b.x + s * .62, ...ROOM.x), z: b.z + .02 }, false, () => { if (b.act !== 'wait' || b.mate !== a) { a.mate = null; return idle(a); } /* the other one has something better to do by now */ a.face = Math.atan2(b.x - a.x, b.z - a.z); b.face = Math.atan2(a.x - b.x, a.z - b.z); const k = some(['lick', 'rub', 'chase', 'nose']); a.act = k === 'chase' ? 'crouch' : k; a.t = k === 'chase' ? .7 : rnd(2.5, 4.5); a.mate = b; b.act = k === 'chase' ? 'startle' : 'purr'; b.t = k === 'chase' ? .6 : a.t; if (k === 'chase') a.chase = b.flee = 1; else if (Math.random() < .5) heart(b); }); }
  const about = a => { const n = lookName(a.cat); return a.at ? `${n} trusts you. Look at your door in a few hours.` : a.fed ? `${n} has eaten from your hand ${['', 'once', 'twice', 'three times'][a.fed]}.` : `${n}, ${a.reg ? 'one of the regulars' : 'new here'}. ${['It looks friendly.', 'It keeps an eye on you.', 'Very shy. It will be hard to feed.'][a.wary]}`; };
  const heart = c => FX.add('heart', V(...alleyPoint(c.x, .8, c.z)), {});
  function next(c) {
    if (c.shut) return idle(c);
    if (c.flee) { c.flee = 0; return walk(c, spot(c), true, () => idle(c)); } if (c.chase) { c.chase = 0; const m = c.mate; return walk(c, m?.to || spot(c), true, () => idle(c)); }
    const free = on.filter(q => q !== c && ['sit', 'loaf', 'watch'].includes(q.act)); if (free.length && !guest && Math.random() < .4) return meet(c, some(free)); if (Math.random() < .6) return walk(c, spot(c), false, () => idle(c)); idle(c);
  }
  const POSES = { sit: 'sit', watch: 'sit', wait: 'sit', nose: 'sit', loaf: 'loaf', purr: 'loaf', groom: 'groom', stretch: 'bow', crouch: 'crouch', lick: 'sit', rub: 'stand' };
  function move(c, dt) {
    c.t -= dt; let P; const w = (f, a = 1) => Math.sin(T * f + c.seed) * a;
    if (c.act === 'go') { const dx = c.to.x - c.x, dz = c.to.z - c.z, d = Math.hypot(dx, dz), v = c.run ? 1.9 : c.trot || .55; turn(c, Math.atan2(dx, dz), dt); if (d < .08 || c.t < 0) { const f = c.then; c.to = null; f?.(); if (c.act === 'go') idle(c); } else { const m = Math.min(d, v * dt); c.x += dx / d * m; c.z += dz / d * m; c.ph += m / (c.run ? .85 : c.trot ? .5 : .31); } P = gait(c.ph, c.run, false); }
    else if (c.act === 'lure') { const z = lerp(FAR, NEAR, c.trust), d = clamp(z - c.z, -dt * .5, dt * .7); c.z += d; c.x += (HAND_X - c.x) * Math.min(1, dt * 3); turn(c, 0, dt); c.t = 1; c.still = Math.abs(d) > dt * .06 ? 0 : (c.still || 0) + dt; if (c.still < .25) { c.ph += d / .31; P = gait(c.ph, false, false); P.neck += .25; P.head += .1; } else { P = pose(POSE.crouch); P.side += w(1.6, .3); } P.ear = c.trust < .3 ? .8 : 0; }
    else if (c.act === 'eat') { turn(c, 0, dt); P = pose(POSE.eat); P.head += w(9, .1); P.tail = .5 + w(2, .1); P.eye = .2; if (c.t < 0) { c.trot = 0; walk(c, spot(c), false, () => idle(c)); } }
    else { if (c.face != null) turn(c, c.face, dt); if (c.act === 'startle') { P = pose(POSE.hop); c.up = Math.sin(clamp(1 - c.t / .6, 0, 1) * Math.PI) * .25; } else { c.up = 0; P = pose(POSE[POSES[c.act]] || POSE.sit); P.side += w(1.3, .2); P.tail += w(1.1, .06); if (c.act === 'groom') P.head += w(7, .16); if (c.act === 'lick') { P.neck = .35; P.head = .3 + w(7, .12); P.eye = .1; } if (c.act === 'rub') { P.tilt = w(4, .4); P.tail = 1.3; P.eye = .2; } if (c.act === 'nose') { P.neck = .25; P.head = .1; } if (c.act === 'purr') P.eye = .1; if (c.act === 'watch') P.yaw = w(.8, .7); if (c.act === 'crouch') P.hipX = w(24, .015); } if (c.t < 0) next(c); }
    c.P = mixPose(c.P, P, 1 - Math.exp(-dt * (c.act === 'go' ? 24 : 7)));
  }
  function show(r, x, y, z, yaw, P, k = 1.5, tilt = .42) {
    const s = ALLEY.at(z), p = alleyPoint(x, y, z), g = r.group, K = k * s; g.visible = true; g.scale.setScalar((r.b === BREEDS.raccoon ? 1 : r.size) * K); applyPose(r, P); const n = view.ppu * K; for (const e of [...r.eyes, r.nose]) e.size = n < 50 ? 0 : n < 76 ? 1 : 2; g.position.set(...p); g.rotation.order = 'XYZ'; g.rotation.set(tilt, yaw, 0); g.updateMatrixWorld(true); view.snap(g); return view.project(V(p[0], p[1] + .35 * K, p[2]));
  }
  const HAND_X = .1, FAR = -1.5, NEAR = -.12; // where a cat stands when it is not sure yet, and where it can reach the food
  const of = a => on.find(c => c.a === a), free = c => { for (const q of on) if (q !== c && q.mate === c) { q.mate = null; q.chase = q.flee = q.up = 0; if (q.act !== 'eat') idle(q); } c.mate = null; c.chase = c.flee = c.up = 0; };
  const BIN = { x: -1.3, z: -.3 };
  return {
    about,
    load() { return Promise.all([needCats(fillAlley(G.last).map(a => a.cat)), needBody('raccoon')]); },
    enter(s, b) {
      scene = s; bin = b; on = []; guest = null; for (const a of G.alley) { const c = { a, save: a.cat, seed: rnd(0, 6) }; c.rig = rigFor(c.save); c.rig.setDirt(c.seed > 3 ? .3 : .1); scene.add(c.rig.group); on.push(c); const p = spot(c); Object.assign(c, { ...p, yaw: rnd(-.8, .8), ph: 0, up: 0, chase: 0, flee: 0, P: pose(POSE.sit) }); idle(c); }
      wait = rnd(2, 4); bin.t = 0; const in_ = Math.random() < .45 && BODY.raccoon; if (coon) coon.rig.group.visible = false; if (in_) { coon ||= { rig: buildCat('raccoon', .38) }; Object.assign(coon, { state: 'in', t: 0 }); scene.add(coon.rig.group); coon.rig.group.visible = false; } else if (coon) coon.state = 'gone';
    },
    leave() { for (const c of on) { const g = c.rig.group; g.rotation.x = 0; g.rotation.order = 'YXZ'; g.scale.setScalar(c.rig.size); scene.remove(g); for (const e of [...c.rig.eyes, c.rig.nose]) delete e.size; } on = []; if (coon) scene.remove(coon.rig.group); },
    /* the cat walks up to the hand, holds back or comes closer, eats, or runs off */
    /* while food is held out the others give it room */
    room(yes) { guest = yes; if (yes) for (const c of on) if (c.z > -2.4 && c.act !== 'lure') { free(c); c.trot = 0; walk(c, spot(c), false, () => idle(c)); } },
    call(a, then, run = false) { const c = of(a); if (!c) return false; free(c); c.trot = 1.5; walk(c, { x: HAND_X, z: lerp(FAR, NEAR, .35) }, run, () => { c.act = 'lure'; c.trust = .35; c.still = 1; then(); }); return true; },
    /* another hungry cat pushes in front of the one that is on its way. That one jumps aside and runs back */
    cut(a, b, then) { const c = of(a), d = of(b); if (!c || !d || c.act !== 'go') return false; free(c); c.trot = 0; c.act = 'startle'; c.t = .6; c.flee = 1; FX.add('bang', V(...alleyPoint(c.x, 1.3, c.z)), { life: .8, vy: .1, vx: 0 }); return this.call(b, then, true); },
    /* where the new strays are, for the tags above them */
    news: () => on.filter(c => !c.a.reg && !c.a.at && c.at).map(c => [c.a, view.project(V(...alleyPoint(c.x, 1.35, c.z)))]),
    where(a) { const c = of(a); return c && { x: c.x, z: c.z, act: c.act }; }, HAND: { x: HAND_X, z: NEAR },
    trust(a, v) { const c = of(a); if (c) c.trust = v; },
    eat(a, s) { const c = of(a); if (!c) return; c.act = 'eat'; c.t = s; heart(c); },
    run(a) { const c = of(a); if (!c) return; c.trot = 0; c.act = 'startle'; c.t = .6; c.flee = 1; },
    let(a) { const c = of(a); if (c) { c.trot = 0; walk(c, spot(c), false, () => idle(c)); } },
    /* a tap: on the dustbin, or on one of the cats. Returns what to tell the player, or nothing */
    peek: () => coon?.state,
    tap(a, b) {
      const [x, y] = view.project(V(...alleyPoint(BIN.x, .75, BIN.z))), k = view.ppu; if (Math.abs(a - x) < .5 * k && Math.abs(b - y) < .75 * k) { bin.t = .5; if (coon?.state === 'in') { coon.state = 'up'; coon.t = 0; sound('clink'); FX.add('bang', V(...alleyPoint(BIN.x, 2.3, BIN.z)), { life: .8, vy: .1, vx: 0 }); for (const c of on) if (c.act !== 'go' && Math.random() < .6) { c.act = 'startle'; c.t = .6; c.flee = Math.random() < .6 ? 1 : 0; } return 'A raccoon! It had the bin all to itself.'; } if (coon?.state === 'up' || coon?.state === 'run') return ''; sound('clink'); return some(['Fish bones, and an old sock.', 'Only paper and a tin can.', 'Nobody in here today.']); }
      let best = null, bd = 24; for (const c of on) { const d = Math.hypot(c.at[0] - a, c.at[1] - b); if (d < bd) { bd = d; best = c; } } if (!best) return null; sound(Math.random() < .5 ? 'meow' : 'trill', best.rig.b.voice); if (best.act !== 'go') { best.act = 'sit'; best.face = 0; best.t = 2.5; } if (Math.random() < .5) heart(best); return about(best.a);
    },
    frame(dt) {
      T += dt; const F = []; for (const c of on) { move(c, dt); c.at = show(c.rig, c.x, 0, c.z, c.yaw, c.P); if (c.up) { c.rig.group.position.y += c.up * ALLEY.at(c.z); } const shut = (T * .5 + c.seed) % 4 < .1; c.rig.eyes.forEach(e => { if (shut) e.state = 'shut'; }); F.push(...c.rig.eyes, c.rig.nose); }
      /* the lid jumps when somebody looks, and rattles when somebody is inside */
      if (coon?.state === 'in' && (wait -= dt) < 0) { wait = rnd(5, 9); bin.t = .3; sound('scratch'); } bin.t = Math.max(0, bin.t - dt); const open = coon && coon.state === 'up' ? clamp(coon.t * 8, 0, 1) : 0; bin.lid.position.set(-.62 * open, bin.t > 0 ? Math.abs(Math.sin(bin.t * 26)) * .07 : 0, 0); bin.lid.position.y += open * .34; bin.tip.rotation.z = open * .8;
      if (coon && (coon.state === 'up' || coon.state === 'run')) {
        coon.t += dt; const r = coon.rig, t = coon.t; if (coon.state === 'up') { const u = smooth(clamp(t / .25, 0, 1)), P = pose({ ...POSE.sit, head: -.1, yaw: Math.sin(t * 5) * .7, ear: t > .9 ? .8 : 0 }); show(r, BIN.x, .55 + u * .42, BIN.z, .15, P, 1.75, .2); r.eyes.forEach(e => e.state = 'open'); if (t > 1.5) { coon.state = 'run'; coon.t = 0; sound('trill', .5); } }
        else { const j = clamp(t / .35, 0, 1), k = Math.max(0, t - .35), x = lerp(BIN.x, -.35, j) + Math.sin(k * 5) * .08 + k * .1, z = lerp(BIN.z, .25, j) - Math.max(0, k * 3.1 - .2), y = lerp(.97, 0, j) + Math.sin(j * Math.PI) * .35; if (!coon.told && k > .1) { coon.told = 1; } const P = j < 1 ? pose(POSE.leap) : gait(t * 3.4, true, false); if (j === 1) { P.hipY -= .06; P.tail = -.1; P.hipX = Math.sin(t * 20) * .03; } show(r, x, y, z, j < 1 ? .9 : Math.PI - .05, P, 1.75); if (Math.random() < dt * 7 && j === 1) FX.add('puff', V(...alleyPoint(x, .06, z + .3)), { life: .35, vy: .1 }); if (z < -19) { coon.state = 'gone'; r.group.visible = false; } }
        if (r.group.visible) F.push(...r.eyes, r.nose);
      }
      return F;
    }
  };
})();
