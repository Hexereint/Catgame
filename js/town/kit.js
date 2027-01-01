/* kit.js: what every interior is made of. A room is seen from the front, as if you had just come in from the street.
   x runs left to right (-2.1 to 2.1), z runs from the back wall (-4.2) to the door you came in by (4.2). */
let TILT = .5, BACK = -4.2, FRONT = 4.2, SIDE = 2.1; // a room can have its own size and be seen from higher up: see fitRoom
const fitRoom = o => { TILT = o.tilt || .5; BACK = o.back ?? -4.2; FRONT = o.front ?? 4.2; SIDE = o.side || 2.1; };
const ROOM_CAT = 1.78;
const WHITE = 0xfbf2e4, WOOD = 0x8d5a4a, INKY = 0x4a3328, STEEL = 0xc9ccd0, IRON = 0x5a5f72, LEAF = 0x6b9a5a, GOLD = 0xf0c25a, RED = 0xe4576b;
const ROOMS = {};
const mixCol = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

function makeKit(game) {
  const scene = new THREE.Scene(), things = [], cats = [], people = [], ticks = [], moves = []; let nextId = .04;
  const l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(-2.6, 8, 5.4); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.004; l.shadow.normalBias = .02;
  Object.assign(l.shadow.camera, { left: -6, right: 6, top: 8, bottom: -8, near: .5, far: 24 }); scene.add(l);
  const T = builder(scene, 14), sky = SKY, hill = HILL;
  const k = {
    scene, things, cats, people, T, game,
    tick(f) { ticks.push(f); },

    /* walls and floor. The side walls are cut low so that you can see in */
    shell(o) {
      const { box } = T, H = 9, n = o.stripes || 14, w = 2 * SIDE / n, mid = (FRONT + BACK) / 2;
      if (o.b) for (let i = 0; i < n; i++) box(w + .004, H, .1, i % 2 ? o.a : o.b, -SIDE + w * (i + .5), 0, BACK - .05, NC); else box(2 * SIDE, H, .1, o.a, 0, 0, BACK - .05, NC);
      box(2 * SIDE, o.low, .06, o.wains, 0, 0, BACK + .02, NC); box(2 * SIDE, .09, .12, o.trim, 0, o.low, BACK + .05, NC); box(2 * SIDE, .16, .1, o.trim, 0, 0, BACK + .06, NC); box(2 * SIDE, .16, .2, o.trim, 0, H - .1, BACK, NC);
      for (const q of [-1, 1]) { box(.13, .5, FRONT - BACK + .1, o.wains, q * (SIDE + .065), 0, mid, NC); box(.17, .07, FRONT - BACK + .14, o.trim, q * (SIDE + .065), .5, mid, NC); box(.17, H + .06, .14, o.trim, q * (SIDE + .065), 0, BACK, NC); }
      const f = o.floor; box(2 * SIDE, .3, FRONT - BACK, f.gap, 0, -.31, mid, NC);
      if (f.wood) for (let i = 0; i < 12; i++) { const pw = 2 * SIDE / 12; let z = BACK - hash3(i, 1, 1) * 1.4; for (let j = 0; z < FRONT; j++) { const len = 1.5 + hash3(i, j, 4) * .9, a = Math.max(z, BACK), b = Math.min(z + len, FRONT); if (b > a) box(pw - .025, .04, b - a - .03, f.c[Math.floor(hash3(i, j, 2) * f.c.length)], -SIDE + pw * (i + .5), -.04, (a + b) / 2, NC); z += len; } }
      else { const nx = f.n || 7, s = 2 * SIDE / nx, nz = Math.ceil((FRONT - BACK) / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = f.check ? f.c[(i + j) % 2] : f.c[Math.floor(hash3(i, j, 3) * f.c.length)], z = FRONT - s * (j + .5); if (z > BACK - s / 2) box(s - .03, .04, s - .03, c, -SIDE + s * (i + .5), -.04, z, NC); } }
      const lip = Math.round(SIDE / .35); for (let i = 0; i < lip; i++) box(2 * SIDE / lip - .02, .2, .04, f.c[i % f.c.length], -SIDE + (i + .5) * 2 * SIDE / lip, -.27, FRONT + .02, NC);
      // the way out: a gap in the front, with a mat
      box(1.5, .03, .6, o.mat, o.door || 0, 0, FRONT - .42, NC); box(1.3, .035, .44, mixCol(o.mat, 0xffffff, .25), o.door || 0, 0, FRONT - .42, NC);
    },
    window(x, y, w, h, frame, sill = frame, B = T) { const { box } = B, z = BACK + .06; box(w + .2, h + .2, .06, frame, x, y - .1, z, NC); box(w, h, .08, sky, x, y, z, NC); box(w, h * .26, .09, hill, x, y, z, NC); box(.06, h, .12, frame, x, y, z, NC); box(w, .06, .12, frame, x, y + h * .56, z, NC); box(w + .34, .09, .26, sill, x, y - .16, z + .08); },
    pot(x, z, c, leaf = LEAF, s = 1, B = T, y = 0) { B.cyl(.2 * s, .15 * s, .32 * s, c, x, y, z); B.cyl(.22 * s, .22 * s, .07 * s, mixCol(c, 0xffffff, .2), x, y + .28 * s, z); B.ball(.3 * s, leaf, x, y + .56 * s, z); B.ball(.2 * s, mixCol(leaf, 0xffffff, .14), x - .1 * s, y + .74 * s, z + .1 * s); B.ball(.18 * s, leaf, x + .2 * s, y + .48 * s, z + .1 * s); },
    /* a pixel drawing standing up in the room */
    decal(B, name, x, y, z, px = .05, o = NC) { const A = ART[name], w = artWide(name); A.forEach((r, j) => { for (let i = 0; i < r.length;) { let n = 1; while (r[i + n] === r[i]) n++; if (r[i] !== '.') B.box(px * n, px * 1.12, .03, parseInt(INK[r[i]].slice(1), 16), x + (i + n / 2 - w / 2) * px, y + (A.length - 1 - j) * px * 1.12, z, o); i += n; } }); },

    /* something you can tap: it stands apart from the room and gets an ink outline */
    thing(key, o, draw) {
      const g = new THREE.Group(), B = builder(g, 14), id = o.id ?? (nextId += .031); g.position.set(o.x || 0, o.y || 0, o.z || 0); B.at(0, 0, id); draw(B); B.done(); scene.add(g);
      const t = { key, g, id, x: 0, y: 0, z: 0, w: 1, h: 1, hop: 0, on: true, ...o }; things.push(t); return t;
    },
    /* a tappable place with nothing of its own to draw */
    spot(key, o) { const t = { key, x: 0, y: 0, z: 0, w: 1, h: 1, hop: 0, on: true, ...o }; things.push(t); return t; },
    cat(save, o) {
      const rig = rigFor(save), c = { key: 'cat' + save.id, save, name: numbered(save), rig, isCat: true, x: 0, y: 0, z: 0, yaw: 0, pose: 'sit', k: 1, w: 1, h: 1.3, on: true, hop: 0, ph: cats.length * 1.9 + 1, ...o };
      rig.setDirt(o.dirt ?? (coatOf(save) > 2 ? .5 : 0)); scene.add(rig.group); cats.push(c); things.push(c); return c;
    },
    /* a finished room gives back its shapes, and lets go of the cats */
    free() { for (const c of cats) { c.rig.group.scale.setScalar(c.rig.size); scene.remove(c.rig.group); } scene.traverse(m => { m.geometry?.dispose(); }); },
    /* people: rounded and simple, like the ones on the street but close enough to have faces. A grown-up is about 2.6 tall */
    person(key, o) {
      const id = nextId += .031, g = new THREE.Group(), body = new THREE.Group(); g.add(body); scene.add(g);
      const add = (to, geo, c, x, y, z, s) => { const m = new THREE.Mesh(geo, toon(c, id)); m.position.set(x, y, z); if (s) m.scale.set(...s); m.castShadow = m.receiveShadow = true; to.add(m); return m; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d), S = r => new THREE.SphereGeometry(r, 16, 12), C = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 16);
      const skin = o.skin || 0xf0c8a4, top = o.top, hair = o.hair || 0x6b4530, low = o.legs || 0x3f4a6c;
      /* legs hang from the hip, so that they can swing */
      const limbs = o.sit ? [] : [-1, 1].map(q => { const a = new THREE.Group(); a.position.set(q * .16, .84, 0); body.add(a); add(a, C(.13, .12, .8), low, 0, -.4, 0); add(a, B(.24, .13, .36), INKY, 0, -.77, .06); return a; });
      add(body, C(.3, .36, .95), top, 0, 1.28, 0, [1, 1, .78]); add(body, S(.3), top, 0, 1.72, 0, [1.08, .5, .8]);
      if (o.coat) { add(body, C(.35, .43, .62), top, 0, .92, 0, [1, 1, .78]); add(body, B(.03, 1.05, .04), mixCol(top, 0x5b4c86, .3), 0, 1.12, .29); }
      if (o.apron) { add(body, B(.46, .95, .08), o.apron, 0, 1.18, .27); for (const q of [-1, 1]) add(body, B(.07, .36, .06), o.apron, q * .17, 1.72, .22); add(body, B(.26, .16, .05), mixCol(o.apron, 0xffffff, .3), 0, 1.0, .315); }
      const neck = new THREE.Group(); neck.position.set(0, 1.84, 0); body.add(neck); add(neck, C(.11, .12, .16), skin, 0, .02, 0);
      add(neck, S(.34), skin, 0, .38, .02, [1, 1.02, .95]); for (const q of [-1, 1]) add(neck, S(.07), skin, q * .335, .36, 0);
      add(neck, S(.37), hair, 0, .47, -.07, [1.02, .98, .95]); add(neck, B(.5, .1, .1), hair, 0, .62, .25);
      if (o.style === 'bob') for (const q of [-1, 1]) add(neck, S(.17), hair, q * .3, .26, -.06, [.7, 1.6, 1.1]);
      if (o.style === 'bun') add(neck, S(.17), hair, 0, .92, -.1); if (o.style === 'tail') { add(neck, S(.15), hair, .33, .42, -.22); add(neck, S(.13), hair, .42, .18, -.2, [.9, 1.7, .9]); }
      if (o.cap) { add(neck, C(.35, .37, .2), o.cap, 0, .74, -.02); add(neck, B(.46, .05, .26), o.cap, 0, .66, .32); }
      if (o.beard) add(neck, S(.25), hair, 0, .2, .12, [1.05, .7, .95]);
      const eyes = [-1, 1].map(q => add(neck, B(.055, .1, .05), 0x3a2430, q * .13, .4, .325)); for (const q of [-1, 1]) add(neck, B(.1, .05, .04), mixCol(skin, 0xe4576b, .3), q * .21, .28, .28); add(neck, B(.12, .04, .05), mixCol(skin, 0x7a2c38, .7), 0, .22, .315);
      if (o.glasses) { for (const q of [-1, 1]) { add(neck, B(.2, .035, .04), 0x3a2430, q * .13, .47, .34); add(neck, B(.2, .035, .04), 0x3a2430, q * .13, .33, .34); } add(neck, B(.08, .035, .04), 0x3a2430, 0, .42, .35); }
      const arms = [-1, 1].map(q => { const a = new THREE.Group(); a.position.set(q * .37, 1.7, 0); body.add(a); add(a, S(.13), top, 0, 0, 0); add(a, C(.115, .1, .5), top, 0, -.26, 0); const f = new THREE.Group(); f.position.set(0, -.52, 0); a.add(f); add(f, C(.09, .08, .32), o.sleeve || skin, 0, -.14, 0); add(f, S(.1), skin, 0, -.34, 0); a.fore = f; return a; });
      const p = { key, g, body, neck, eyes, arms, limbs, id, gait: 0, stride: 0, x: 0, y: 0, z: 0, w: 1, h: 2.7, yaw: 0, on: true, hop: 0, ph: people.length * 2.3, reach: [-.5, -.5], bend: [-.9, -.9], look: 0, add: (to, geo, c, x, y, z, s) => add(to, geo, c, x, y, z, s), ...o }; people.push(p); if (o.tap) things.push(p); return p;
    },

    drop(t) { if (t.rig) t.rig.group.scale.setScalar(t.rig.size); else t.g?.traverse(m => m.geometry?.dispose()); scene.remove(t.g || t.rig?.group); for (const l of [things, cats, people]) { const i = l.indexOf(t); if (i >= 0) l.splice(i, 1); } },
    /* small changes over time */
    move(o, to, d = .7, arc = .5) { if (o.real) o.moving = 1; return new Promise(done => moves.push({ o, from: { x: o.x, y: o.y, z: o.z }, to: { x: o.x, y: o.y, z: o.z, ...to }, d, arc, t: 0, done, yaw: o.yaw, pose: o.pose })); },
    wait: s => new Promise(done => moves.push({ d: s, t: 0, done })),
    step(dt, t, snap) {
      for (let i = moves.length; i--;) { const m = moves[i]; m.t += dt; const q = Math.min(1, m.t / m.d), e = smooth(q); if (m.o) { for (const a of 'xyz') m.o[a] = lerp(m.from[a], m.to[a], e); m.o.y += Math.sin(q * Math.PI) * m.arc; if (m.o.isCat) { m.o.pose = q < 1 ? 'leap' : m.to.pose || m.pose; m.o.yaw = q < 1 ? Math.atan2(m.to.x - m.from.x, m.to.z - m.from.z) : m.to.yaw ?? m.yaw; } } if (q >= 1) { moves.splice(i, 1); if (m.o) m.o.moving = 0; m.done(); } }
      for (const f of ticks) f(dt, t);
      for (const o of things) { if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 3); if (o.g && !o.body) { o.g.visible = o.show !== false; o.g.position.set(o.x, o.y + Math.sin(o.hop * Math.PI) * .12, o.z); } }
      for (const c of cats) {
        if (c.real) { c.rig.group.visible = c.show !== false; c.real(dt, t); if (c.rig.live) live(c.rig, t); c.rig.group.updateMatrixWorld(true); continue; }
        const s = Math.sin(t * 1.3 + c.ph * 2), b = (t * .5 + c.ph * 1.37) % 4, P = pose({ ...(typeof c.pose === 'string' ? POSE[c.pose] : c.pose) }), rest = P.eye === 0; c.rig.group.visible = c.show !== false; P.tail += s * (rest ? .02 : .1); if (!rest) { P.side += Math.sin(t * .9 + c.ph) * .16; P.yaw += (c.look || 0) + (Math.sin(t * .31 + c.ph * 1.9) > .72 ? .3 : 0); }
        if (!rest) { P.head -= .2 + (TILT - .5) * .7; P.neck -= .1 + (TILT - .5) * .3; } if (c.tail != null) P.side = c.tail; c.rig.fit(ROOM_CAT * c.k); applyPose(c.rig, P); c.rig.group.position.set(c.x, c.y + Math.sin(c.hop * Math.PI) * .12, c.z); c.rig.group.rotation.y = c.yaw; snap(c.rig.group); c.rig.group.updateMatrixWorld(true);
        if (c.rig.live) live(c.rig, t); c.lids = rest ? 'shut' : b < .1 ? 'shut' : c.eyes || (P.eye < .75 ? 'relaxed' : 'open'); for (const e of c.rig.eyes) e.state = c.lids;
      }
      /* whoever moves over the floor walks: the steps follow the ground covered, so they slow down and stop with the person */
      for (const p of people) { const far = p.px == null ? 0 : Math.hypot(p.x - p.px, p.z - p.pz), v = dt > 0 && far < 1 ? far / dt : 0, size = p.k || 1; p.px = p.x; p.pz = p.z; if (p.limbs.length) { p.gait += far < 1 ? far * 3.3 / size : 0; p.stride += (Math.min(1, v / size / 1.6) - p.stride) * Math.min(1, dt * 14); if (p.stride < .02) p.stride = 0; }
        const sw = Math.sin(p.gait) * p.stride; p.limbs.forEach((a, i) => a.rotation.x = (i ? -sw : sw) * .62); p.body.position.y = Math.abs(Math.cos(p.gait)) * p.stride * .05; p.body.rotation.x = p.stride * .05; p.g.visible = p.show !== false; p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.says ? clamp(p.yaw, -.3, .3) : p.yaw; p.neck.rotation.y = p.look + (Math.sin(t * .37 + p.ph) > .7 ? .25 : 0); p.neck.rotation.x = (p.nod || 0) - (TILT - .5) * .75; p.g.scale.setScalar(p.k || 1); const b = (t * .42 + p.ph) % 3 < .1; p.eyes.forEach(e => e.scale.y = b ? .3 : 1); p.arms.forEach((a, i) => { const w = p.busy ? Math.sin(t * 9 + i * 2) * .22 : Math.sin(t * 1.4 + p.ph + i) * .03; a.rotation.x = p.reach[i] + w + (i ? sw : -sw) * .6; a.rotation.z = (i ? 1 : -1) * .1; a.fore.rotation.x = p.bend[i]; a.fore.rotation.z = (i ? -1 : 1) * (p.inward ?? .25); }); snap(p.g); }
    },
    faces: () => cats.filter(c => c.show !== false).flatMap(c => [...c.rig.eyes, c.rig.nose]).slice(0, MAX_STAMPS)
  };
  return k;
}

/* the same drawing in another colour */
function tinted(cv, name, c) { icon(cv, name); if (!c) return; const g = cv.getContext('2d'), base = new THREE.Color(c), dark = base.clone().multiplyScalar(.76); ART[name].forEach((r, y) => [...r].forEach((q, x) => { if (q === 'r' || q === 'R' || (q === 'b' && !/r/.test(ART[name].join('')))) { g.fillStyle = '#' + (q === 'R' ? dark : base).getHexString(); g.fillRect(x, y, 1, 1); } })); }
