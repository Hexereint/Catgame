/* lane.js: how the cats of the alley (G.alley) walk about, hide, and come to a hand with food, and what is in the dustbin: a cat, a raccoon or junk.
   They live in alley units (x across, z down the lane); alleyPoint turns that into the picture. */
const LANE = (() => {
  const ROOM = { x: [-.7, 1.15], z: [-6.5, .1] }; let guest = null, on = [], coon = null, scene = null, bin = null, wait = 0, T = 0;
  /* where a cat hides: behind something, so that only its ears, its tail or its eyes show. out: where it jumps to when it is found. lift: how far it ducks up and down */
  const HIDE = [
    { k: 'bins', x: -1.72, y: .2, z: -1.5, yaw: .5, p: 'sit', out: [-.5, -1.2] },
    { k: 'machine', x: -1.82, y: 0, z: -3.15, yaw: 1.1, p: 'stand', out: [-.5, -2.9] },
    { k: 'boxes', x: 1.12, y: -.3, z: -3.35, yaw: -.35, p: 'sit', out: [.35, -2.5] },
    { k: 'plant', x: 1.62, y: .05, z: -1.15, yaw: -.5, p: 'sit', out: [.6, -.6] },
    { k: 'pole', x: 1.52, y: 0, z: -2.25, yaw: -1.3, p: 'stand', out: [.45, -1.6] },
    { k: 'pots', x: -1.62, y: .1, z: -5.75, yaw: .5, p: 'sit', out: [-.4, -4.2] },
    { k: 'crates', x: 1.3, y: .55, z: -6.1, yaw: -.3, p: 'sit', out: [.5, -5] }
  ];
  const spot = me => { let best = null, bd = -1; for (let i = 0; i < 14; i++) { const p = { x: rnd(...ROOM.x), z: guest ? -rnd(2.6, 6.4) : -(Math.random() ** 1.5) * 6.4 + .1 }, d = Math.min(3, ...on.filter(c => c !== me && !c.hid).map(c => Math.hypot((c.to?.x ?? c.x) - p.x, ((c.to?.z ?? c.z) - p.z) * .8))); if (d > bd) { bd = d; best = p; } } return best; };
  const turn = (c, yaw, dt) => { c.yaw += clamp(angle(c.yaw, yaw), -dt * 6, dt * 6); }, idle = c => { c.act = some(['sit', 'sit', 'groom', 'loaf', 'watch', 'stretch']); c.t = rnd(3, 8); c.to = null; c.face = rnd(-.9, .9); };
  const walk = (c, p, run, then) => { c.act = 'go'; c.to = p; c.run = run; c.then = then; c.t = 12; };
  /* two of them meet: they touch noses, then wash, rub or chase */
  function meet(a, b) { const s = a.x < b.x ? -1 : 1; b.act = 'wait'; b.t = 9; b.mate = a; a.mate = b; b.to = null; walk(a, { x: clamp(b.x + s * .62, ...ROOM.x), z: b.z + .02 }, false, () => { if (b.act !== 'wait' || b.mate !== a) { a.mate = null; return idle(a); } /* the other one has something better to do by now */ a.face = Math.atan2(b.x - a.x, b.z - a.z); b.face = Math.atan2(a.x - b.x, a.z - b.z); const k = some(['lick', 'rub', 'chase', 'nose']); a.act = k === 'chase' ? 'crouch' : k; a.t = k === 'chase' ? .7 : rnd(2.5, 4.5); a.mate = b; b.act = k === 'chase' ? 'startle' : 'purr'; b.t = k === 'chase' ? .6 : a.t; if (k === 'chase') a.chase = b.flee = 1; else if (Math.random() < .5) heart(b); }); }
  const about = a => { const n = lookName(a.cat); return a.at ? `${n} trusts you. Look at your door in a few hours.` : a.fed ? `${n} has eaten from your hand ${['', 'once', 'twice', 'three times'][a.fed]}.` : `${n}, ${a.reg ? 'one of the regulars' : 'new here'}. ${['It looks friendly.', 'It keeps an eye on you.', 'Very shy. It will be hard to feed.'][a.wary]}`; };
  const heart = c => FX.add('heart', V(...alleyPoint(c.x, .8, c.z)), {});
  function next(c) {
    if (c.hid) { c.t = 9; return; }
    if (c.flee) { c.flee = 0; return walk(c, spot(c), true, () => idle(c)); } if (c.chase) { c.chase = 0; const m = c.mate; return walk(c, m?.to || spot(c), true, () => idle(c)); }
    const free = on.filter(q => q !== c && !q.hid && ['sit', 'loaf', 'watch'].includes(q.act)); if (free.length && !guest && Math.random() < .4) return meet(c, some(free)); if (Math.random() < .6) return walk(c, spot(c), false, () => idle(c)); idle(c);
  }
  const POSES = { sit: 'sit', watch: 'sit', wait: 'sit', nose: 'sit', loaf: 'loaf', purr: 'loaf', groom: 'groom', stretch: 'bow', crouch: 'crouch', lick: 'sit', rub: 'stand' };
  function move(c, dt) {
    c.t -= dt; let P; const w = (f, a = 1) => Math.sin(T * f + c.seed) * a;
    /* hidden: it keeps still, looks out now and then, and the ears and the tail give it away */
    if (c.hid) { const k = smooth(clamp(w(.55) * 3 - 1.2, 0, 1)); P = pose(POSE[c.hid.p] || POSE.sit); P.head -= .15; P.yaw = w(.4, .35); P.ear = k ? 0 : .25; P.tail += .35 + w(1.7, .2); P.side += w(1.5, .4); c.y = c.hid.y + k * .1; c.yaw = c.hid.yaw; c.P = P; return; }
    /* called or startled in the middle of a jump: down to the ground */
    if (c.y && !['pop', 'leap'].includes(c.act)) c.y = Math.max(0, c.y - dt * 4);
    /* out of the dustbin: up, a look around, and over the edge */
    if (c.act === 'pop') { const t = 1.5 - c.t; if (c.t > 0) { c.x = BIN.x; c.z = BIN.z; c.y = .55 + smooth(clamp(t / .25, 0, 1)) * .42; c.yaw = .15; c.P = pose({ ...POSE.sit, head: -.1, yaw: Math.sin(t * 5) * .6 }); return; } const j = clamp(-c.t / .4, 0, 1); c.x = lerp(BIN.x, -.35, j); c.z = lerp(BIN.z, -.1, j); c.y = lerp(.97, 0, j) + Math.sin(j * Math.PI) * .35; c.yaw = .9; c.P = pose(POSE.leap); if (j >= 1) { c.y = 0; walk(c, spot(c), true, () => idle(c)); } return; }
    /* found: one jump into the open */
    if (c.act === 'leap') { const f = c.from, j = clamp(1 - c.t / .5, 0, 1); c.x = lerp(f[0], c.to.x, j); c.z = lerp(f[2], c.to.z, j); c.y = lerp(f[1], 0, j) + Math.sin(j * Math.PI) * .4; c.yaw = Math.atan2(c.to.x - f[0], c.to.z - f[2]); c.P = pose(POSE.leap); if (j >= 1) { c.y = 0; c.to = null; c.act = 'sit'; c.face = 0; c.t = 3; heart(c); } return; }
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
    /* for tests: put the cats in hiding places number i and on, and tell where the first hidden one is in the picture */
    test: { put(i) { on.forEach((c, n) => { c.hid = HIDE[i + n] || null; if (c.hid) { bin.cat = null; c.act = 'sit'; Object.assign(c, { x: c.hid.x, z: c.hid.z, y: c.hid.y }); } }); }, at: () => on.find(c => c.hid && !c.hid.bin)?.at, find: () => on.filter(c => c.hid).map(c => LANE.find(c)).length },
    hides: HIDE, hiding: a => !!of(a)?.hid, hidden: () => on.filter(c => c.hid).length,
    load() { return Promise.all([needCats(fillAlley(G.last).map(a => a.cat)), needBody('raccoon')]); },
    enter(s, b) {
      scene = s; bin = b; on = []; guest = null; /* one or two cats in the open, the others behind something, and at most one of them in the dustbin */ const open = inTheOpen(Date.now()), holes = [...HIDE].sort(() => Math.random() - .5), luck = Math.random(); let inBin = luck < .4; bin.cat = null; for (const a of G.alley) { const c = { a, save: a.cat, seed: rnd(0, 6) }; c.rig = rigFor(c.save); c.rig.setDirt(c.seed > 3 ? .3 : .1); scene.add(c.rig.group); on.push(c); const p = spot(c); Object.assign(c, { ...p, yaw: rnd(-.8, .8), ph: 0, up: 0, chase: 0, flee: 0, P: pose(POSE.sit), y: 0 }); idle(c); if (!open.includes(a) && !a.at) { if (inBin) { inBin = false; c.hid = { bin: 1, ...BIN, y: 0, yaw: 0, p: 'sit' }; bin.cat = c; } else c.hid = holes.pop(); Object.assign(c, { x: c.hid.x, z: c.hid.z, y: c.hid.y, yaw: c.hid.yaw }); } }
      wait = rnd(2, 4); bin.t = 0; const in_ = !bin.cat && luck > .68 && BODY.raccoon; if (coon) coon.rig.group.visible = false; if (in_) { coon ||= { rig: buildCat('raccoon', .38) }; Object.assign(coon, { state: 'in', t: 0 }); scene.add(coon.rig.group); coon.rig.group.visible = false; } else if (coon) coon.state = 'gone';
    },
    leave() { for (const c of on) { const g = c.rig.group; g.rotation.x = 0; g.rotation.order = 'YXZ'; g.scale.setScalar(c.rig.size); scene.remove(g); for (const e of [...c.rig.eyes, c.rig.nose]) delete e.size; } on = []; if (coon) scene.remove(coon.rig.group); },
    /* the cat walks up to the hand, holds back or comes closer, eats, or runs off */
    /* while food is held out the others give it room */
    room(yes) { guest = yes; if (yes) for (const c of on) if (!c.hid && c.z > -2.4 && c.act !== 'lure') { free(c); c.trot = 0; walk(c, spot(c), false, () => idle(c)); } },
    call(a, then, run = false) { const c = of(a); if (!c || c.hid) return false; free(c); c.trot = 1.5; walk(c, { x: HAND_X, z: FAR }, run, () => { c.act = 'lure'; c.trust = 0; c.still = 1; then(); }); return true; },
    /* another hungry cat pushes in front of the one that is on its way. That one jumps aside and runs back */
    cut(a, b, then) { const c = of(a), d = of(b); if (!c || !d || c.act !== 'go') return false; free(c); c.trot = 0; c.act = 'startle'; c.t = .6; c.flee = 1; FX.add('bang', V(...alleyPoint(c.x, 1.3, c.z)), { life: .8, vy: .1, vx: 0 }); return this.call(b, then, true); },
    /* where the new strays are, for the tags above them */
    news: () => on.filter(c => !c.hid && !c.a.reg && !c.a.at && c.at).map(c => [c.a, view.project(V(...alleyPoint(c.x, 1.35, c.z)))]),
    where(a) { const c = of(a); return c && { x: c.x, z: c.z, act: c.act }; }, HAND: { x: HAND_X, z: NEAR },
    trust(a, v) { const c = of(a); if (c) c.trust = v; },
    eat(a, s) { const c = of(a); if (!c) return; c.act = 'eat'; c.t = s; heart(c); },
    run(a) { const c = of(a); if (!c) return; c.trot = 0; c.act = 'startle'; c.t = .6; c.flee = 1; },
    let(a) { const c = of(a); if (c) { c.trot = 0; walk(c, spot(c), false, () => idle(c)); } },
    /* a tap: on the dustbin, or on one of the cats. Returns what to tell the player, or nothing */
    peek: () => bin.cat ? 'cat' : coon?.state,
    /* found! It comes out, and stays out as long as the player is here */
    find(c) { const h = c.hid; if (!h) return ''; c.hid = null; sound('meow', c.rig.b.voice); if (h.bin) { bin.cat = null; c.act = 'pop'; c.t = 1.5; bin.up = 1.9; sound('clink'); FX.add('bang', V(...alleyPoint(BIN.x, 2.3, BIN.z)), { life: .8, vy: .1, vx: 0 }); return `${lookName(c.a.cat)} was in the dustbin!`; } c.from = [c.x, c.y, c.z]; c.to = { x: h.out[0], z: h.out[1] }; c.act = 'leap'; c.t = .5; FX.add('bang', V(...alleyPoint(c.x, c.y + 1.2, c.z)), { life: .8, vy: .1, vx: 0 }); return `You found ${lookName(c.a.cat)}!`; },
    tap(a, b) {
      const [x, y] = view.project(V(...alleyPoint(BIN.x, .75, BIN.z))), k = view.ppu; if (Math.abs(a - x) < .5 * k && Math.abs(b - y) < .75 * k) { if (bin.up > 0) return ''; bin.t = .5; if (bin.cat) return this.find(bin.cat); if (coon?.state === 'in') { coon.state = 'up'; coon.t = 0; sound('clink'); FX.add('bang', V(...alleyPoint(BIN.x, 2.3, BIN.z)), { life: .8, vy: .1, vx: 0 }); for (const c of on) if (!c.hid && c.act !== 'go' && Math.random() < .6) { c.act = 'startle'; c.t = .6; c.flee = Math.random() < .6 ? 1 : 0; } return 'A raccoon! It had the bin all to itself.'; } if (coon?.state === 'up' || coon?.state === 'run') return ''; sound('clink'); return some(['Fish bones, and an old sock.', 'Only paper and a tin can.', 'Nobody in here today.']); }
      let best = null, bd = 24; for (const c of on) { if (c.hid?.bin || ['pop', 'leap'].includes(c.act)) continue; const d = Math.hypot(c.at[0] - a, c.at[1] - (c.hid ? 8 : 0) - b); if (d < bd) { bd = d; best = c; } } if (!best) return null; if (best.hid) return this.find(best); sound(Math.random() < .5 ? 'meow' : 'trill', best.rig.b.voice); if (best.act !== 'go') { best.act = 'sit'; best.face = 0; best.t = 2.5; } if (Math.random() < .5) heart(best); return about(best.a);
    },
    frame(dt) {
      T += dt; const F = []; for (const c of on) { move(c, dt); if (c.hid?.bin) { c.rig.group.visible = false; continue; } c.at = show(c.rig, c.x, c.y || 0, c.z, c.yaw, c.P); if (c.up) { c.rig.group.position.y += c.up * ALLEY.at(c.z); } const shut = (T * .5 + c.seed) % 4 < .1; c.rig.eyes.forEach(e => { if (shut) e.state = 'shut'; }); F.push(...c.rig.eyes, c.rig.nose); }
      /* the lid jumps when somebody looks, and rattles when somebody is inside */
      bin.up = Math.max(0, (bin.up || 0) - dt); if ((bin.cat || coon?.state === 'in') && (wait -= dt) < 0) { wait = rnd(5, 9); bin.t = .3; sound('scratch'); } bin.t = Math.max(0, bin.t - dt); const open = coon && coon.state === 'up' ? clamp(coon.t * 8, 0, 1) : bin.up > 0 ? clamp(Math.min((1.9 - bin.up) * 8, bin.up * 6), 0, 1) : 0; bin.lid.position.set(-.62 * open, bin.t > 0 ? Math.abs(Math.sin(bin.t * 26)) * .07 : 0, 0); bin.lid.position.y += open * .34; bin.tip.rotation.z = open * .8;
      if (coon && (coon.state === 'up' || coon.state === 'run')) {
        coon.t += dt; const r = coon.rig, t = coon.t; if (coon.state === 'up') { const u = smooth(clamp(t / .25, 0, 1)), P = pose({ ...POSE.sit, head: -.1, yaw: Math.sin(t * 5) * .7, ear: t > .9 ? .8 : 0 }); show(r, BIN.x, .55 + u * .42, BIN.z, .15, P, 1.75, .2); r.eyes.forEach(e => e.state = 'open'); if (t > 1.5) { coon.state = 'run'; coon.t = 0; sound('trill', .5); } }
        else { const j = clamp(t / .35, 0, 1), k = Math.max(0, t - .35), x = lerp(BIN.x, -.35, j) + Math.sin(k * 5) * .08 + k * .1, z = lerp(BIN.z, .25, j) - Math.max(0, k * 3.1 - .2), y = lerp(.97, 0, j) + Math.sin(j * Math.PI) * .35; if (!coon.told && k > .1) { coon.told = 1; } const P = j < 1 ? pose(POSE.leap) : gait(t * 3.4, true, false); if (j === 1) { P.hipY -= .06; P.tail = -.1; P.hipX = Math.sin(t * 20) * .03; } show(r, x, y, z, j < 1 ? .9 : Math.PI - .05, P, 1.75); if (Math.random() < dt * 7 && j === 1) FX.add('puff', V(...alleyPoint(x, .06, z + .3)), { life: .35, vy: .1 }); if (z < -19) { coon.state = 'gone'; r.group.visible = false; } }
        if (r.group.visible) F.push(...r.eyes, r.nose);
      }
      return F;
    }
  };
})();
