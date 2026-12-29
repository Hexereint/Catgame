/* board.js: draws the pinball tables of layouts.js, the small enemies and the bosses. The looks are the approved ones. */
const LEAN = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -.55), QY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const lean = (g, yaw) => g.quaternion.copy(LEAN).multiply(QY.setFromAxisAngle(UP, yaw));
const pickc = (a, i, j = 0, k = 3) => a[Math.floor(hash3(i, j, k) * a.length)];

/* ---------- animals ---------- */
let foeIds = 0; const IDS = [.72, .68, .64, .6, .56, .52, .48, .44, .4];
function animal(scene, kind, x, z, yaw = 0, k = HC.foe) {
  const g = new THREE.Group(), id = IDS[foeIds++ % IDS.length]; g.position.set(x, 0, z); g.scale.setScalar(k); scene.add(g);
  const add = (geo, c, x, y, z, s, r) => { const m = new THREE.Mesh(geo, c.isMaterial ? c : toon(c, id)); m.position.set(x, y, z); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const S = (r, c, x, y, z, s, t) => add(new THREE.SphereGeometry(r, 14, 10), c, x, y, z, s, t), B = (w, h, d, c, x, y, z, s, r) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, s, r), C = (a, b, h, c, x, y, z, s, r) => add(new THREE.CylinderGeometry(a, b, h, 12), c, x, y, z, s, r), two = f => [-1, 1].forEach(f);
  const o = { kind, g, x, z, yaw, r: .2 }, ink = 0x2a1c26;
  ({
    beetle() { S(.33, 0x6d5bb0, 0, .12, 0, [1, .85, 1.05]); B(.035, .5, .6, 0x453a7a, 0, .16, -.02); S(.17, 0x2f2947, 0, .13, .33); two(q => { B(.06, .06, .05, 0xf6e08a, q * .08, .2, .47); for (let i = -1; i < 2; i++) B(.2, .05, .06, 0x2f2947, q * .36, .05, i * .19); S(.075, 0xf0c25a, q * .17, .36, -.1); }); },
    moth() { S(.13, 0xe9d9c0, 0, .5, .06, [1, 1, 1.7]); two(q => { C(.24, .24, .03, 0xc98a6a, q * .26, .56, -.02, [1, 1, 1.15], [0, 0, q * .35]); C(.09, .09, .04, 0xf3e2b8, q * .28, .58, -.02, null, [0, 0, q * .35]); B(.05, .05, .05, ink, q * .06, .55, .27); }); },
    burr() { S(.34, 0x7a5440, 0, .24, -.04, [1, 1, 1.1]); S(.2, 0xe6c79f, 0, .2, .3); S(.06, ink, 0, .22, .5); two(q => B(.055, .055, .05, ink, q * .1, .3, .46)); for (let i = 0; i < 22; i++) { const a = i * 2.4, u = .15 + i / 22 * .85, y = Math.sqrt(1 - u * u), n = new THREE.Vector3(Math.cos(a) * u, y, Math.sin(a) * u); if (n.z > .62) continue; add(new THREE.ConeGeometry(.06, .22, 5), i % 2 ? 0x4f352e : 0xa67a58, n.x * .37, .24 + n.y * .35, -.04 + n.z * .39).quaternion.setFromUnitVectors(UP, n); } o.r = .24; },
    frog() { S(.32, 0x7dbb5e, 0, .2, 0, [1.1, .75, 1]); S(.24, 0xe9efb8, 0, .13, .14, [1, .6, 1]); two(q => { S(.11, 0x7dbb5e, q * .16, .42, .16); B(.07, .08, .05, ink, q * .16, .45, .26); S(.15, 0x5c9a4c, q * .34, .1, -.08, [1, .7, 1.5]); }); B(.24, .03, .04, ink, 0, .24, .33); },
    dragonfly() { C(.05, .035, .8, 0x3fa3b8, 0, .6, -.2, null, [1.57, 0, 0]); S(.12, 0x3fa3b8, 0, .6, .24); two(q => { S(.08, 0xe4576b, q * .08, .66, .32); for (const z of [.04, -.18]) B(.55, .02, .15, 0xd5f0f4, q * .32, .66, z, null, [0, q * (z > 0 ? -.2 : .2), 0]); }); },
    snail() { S(.3, 0xc98a5a, 0, .32, -.06, [.8, 1, 1]); add(new THREE.TorusGeometry(.18, .045, 6, 16), 0x8d5a3c, .2, .32, -.06, null, [0, 1.57, 0]); B(.24, .12, .8, 0xe8d3a0, 0, .06, .06); S(.13, 0xe8d3a0, 0, .2, .42); two(q => { B(.04, .24, .04, 0xe8d3a0, q * .08, .38, .46); S(.055, ink, q * .08, .52, .46); }); },
    pigeon() { S(.29, 0x8d95ae, 0, .28, -.02, [.9, .85, 1.25]); S(.16, 0x5f7f8a, 0, .5, .22); S(.14, 0x6a728c, 0, .62, .25); add(new THREE.ConeGeometry(.05, .15, 6), 0xf0c25a, 0, .6, .42, null, [1.57, 0, 0]); two(q => { B(.05, .05, .04, 0xe4803c, q * .1, .66, .36); B(.1, .24, .5, 0x646c88, q * .27, .32, -.1); }); B(.24, .05, .3, 0x555d78, 0, .3, -.42); },
    bat() { S(.19, 0x5a4676, 0, .55, 0); two(q => { add(new THREE.ConeGeometry(.08, .2, 5), 0x5a4676, q * .1, .76, 0); B(.05, .06, .04, 0xffd94a, q * .07, .58, .18); B(.36, .03, .3, 0x79609c, q * .34, .62, -.04, null, [0, q * .2, q * .3]); B(.3, .03, .2, 0x6b548c, q * .6, .62, -.1, null, [0, q * -.3, -q * .3]); }); },
    rat() { S(.27, 0x9a8a8c, 0, .2, -.05, [.85, .8, 1.35]); S(.16, 0x9a8a8c, 0, .22, .32, [1, .9, 1.2]); S(.05, 0xf7a8b4, 0, .22, .52); two(q => { S(.1, 0xe8b4b4, q * .14, .38, .24, [1, 1, .4]); B(.05, .05, .04, ink, q * .08, .29, .46); }); C(.03, .02, .6, 0xe8b4b4, .1, .1, -.6, null, [1.57, 0, .3]); },
    sparrow() { S(.27, 0xa9744e, 0, .28, -.02, [.9, .85, 1.2]); S(.2, 0xe9d3b0, 0, .22, .1, [.95, .8, 1]); S(.17, 0x8a5638, 0, .54, .2); S(.1, 0xe9d3b0, 0, .5, .3, [1.2, .8, .6]); add(new THREE.ConeGeometry(.05, .13, 6), 0x3a2c3a, 0, .54, .4, null, [1.57, 0, 0]); two(q => { B(.05, .05, .04, ink, q * .1, .6, .33); const w = B(.09, .24, .44, 0x6b4530, 0, 0, 0); w.geometry.translate(0, -.12, 0); w.position.set(q * .24, .42, -.1); (o.wings ||= []).push(w); }); B(.2, .05, .3, 0x6b4530, 0, .3, -.4); },
    roach() { S(.26, 0x8a4a34, 0, .13, -.05, [.85, .6, 1.5]); B(.03, .3, .7, 0x5d2f26, 0, .02, -.08); S(.13, 0x6b3a2c, 0, .14, .34); two(q => { B(.05, .05, .04, 0xf0c25a, q * .07, .2, .44); B(.02, .02, .4, 0x5d2f26, q * .13, .2, .6, null, [0, q * .4, 0]); for (let i = -1; i < 2; i++) B(.2, .04, .05, 0x5d2f26, q * .28, .05, i * .2); }); },
    thief() { S(.27, 0x8a7a72, 0, .2, -.05, [.85, .8, 1.35]); S(.16, 0x8a7a72, 0, .22, .32, [1, .9, 1.2]); S(.05, 0xf7a8b4, 0, .22, .52); two(q => { S(.1, 0xe8b4b4, q * .14, .38, .24, [1, 1, .4]); B(.05, .05, .04, ink, q * .08, .29, .46); }); C(.03, .02, .6, 0xe8b4b4, .1, .1, -.6, null, [1.57, 0, .3]); C(.2, .2, .08, 0xf0c25a, 0, .5, -.08, null, [.6, 0, 0]); C(.12, .12, .1, 0xffe08a, 0, .5, -.08, null, [.6, 0, 0]); },
  })[kind](); g.rotation.set(0, yaw, 0); return o;
}
/* the cardboard box: a cat hides in it, with only its eyes showing */
function carton(scene, x, z, eye, yaw = .15) {
  const g = new THREE.Group(), B = builder(g, 10), c = 0xd3a266, d = 0xb07f4a; B.at(0, 0, .3); g.position.set(x, 0, z); g.rotation.y = yaw; g.scale.setScalar(1.2); B.box(.78, .54, .62, c, 0, 0, 0); B.box(.8, .04, .3, 0xe0b67c, 0, .55, -.18, { rx: .25 }); B.box(.8, .04, .3, 0xe0b67c, 0, .55, .18, { rx: -.25 }); B.box(.34, .04, .5, d, -.52, .5, 0, { rz: .5 }); B.box(.34, .04, .5, d, .52, .5, 0, { rz: -.5 }); B.box(.13, .55, .02, 0xf0dcae, .22, 0, .312, NC); B.box(.5, .15, .02, 0x33222c, -.08, .3, .315, NC); for (const q of [-1, 1]) { B.box(.09, .09, .02, flat(eye, .3), -.08 + q * .12, .33, .33, NC); B.box(.03, .09, .02, 0x1a1218, -.08 + q * .12, .33, .342, NC); } B.box(.2, .03, .02, d, -.22, .1, .315, NC); B.box(.03, .18, .02, d, .1, .06, .315, { ...NC, rz: .5 }); B.done(); scene.add(g); return { g, x, z };
}

const TAU = Math.PI * 2;
/* a small modelling helper: every shape is merged by colour, so a detailed boss stays cheap */
function clay(id, blend = 7) {
  const g = new THREE.Group(), T = builder(g, blend); T.at(0, 0, id); const put = (geo, c, x, y, z, s, r = [0, 0, 0]) => { if (s) geo.scale(...s); T.put(geo, c, x, y, z, { rx: r[0], ry: r[1], rz: r[2] }); };
  return { g, S: (r, c, x, y, z, s, t) => put(new THREE.SphereGeometry(r, 16, 12), c, x, y, z, s, t), B: (w, h, d, c, x, y, z, t) => put(new THREE.BoxGeometry(w, h, d), c, x, y, z, null, t), C: (a, b, h, c, x, y, z, t, n = 14) => put(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, null, t), K: (r, h, c, x, y, z, s, t, n = 8) => put(new THREE.ConeGeometry(r, h, n), c, x, y, z, s, t), put, done() { T.done(); return g; } };
}
/* the drop itself, taken from the pieces a cat can wear, so boss and cat wear the very same thing */
function dropModel(key, size) { const g = piece(key, { head: .08 })[0][1], o = new THREE.Group(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(size); o.add(g); return o; }

/* ---------- Delinquent Pigeon ---------- */
function delinquent() {
  const g = new THREE.Group(), body = clay(.72), { S, B, C, K } = body, grey = 0x9aa3b8, pale = 0xb9c1d0, dark = 0x474c61, red = 0xd9605a;
  S(.56, grey, 0, .86, -.12, [.94, .86, 1.22], [-.28, 0, 0]); S(.45, 0x8a92aa, 0, .95, .26, [1, 1.02, .82]); S(.4, pale, 0, .58, -.04, [1, .7, 1.1]);
  /* the wings, with the two dark bars every street pigeon has. They hang from the shoulder: folded against the body, or swung out and up to flap */
  const wings = [-1, 1].map(q => { const w = new THREE.Group(), c = clay(.72), X = .3, Y = 1.16, Z = -.12; w.position.set(q * X, Y, Z); c.S(.42, pale, q * (.43 - X), .92 - Y, -.2 - Z, [.36, .82, 1.42], [-.32, q * -.1, 0]); for (const [z, y] of [[-.18, .84], [-.46, .74]]) c.B(.07, .5, .11, dark, q * (.56 - X), y - Y, z - Z, [-.5, q * -.12, q * .1]); c.S(.2, dark, q * (.34 - X), .58 - Y, -.84 - Z, [.4, .5, 1.7], [-.3, q * .25, 0]); w.add(c.done()); g.add(w); return w; });
  for (const q of [-1, 1]) {
    C(.05, .045, .36, red, q * .2, .2, .06); for (const a of [-.55, 0, .55]) B(.06, .05, .28, red, q * .2 + Math.sin(a) * .13, .03, .06 + Math.cos(a) * .15, [0, a, 0]); B(.06, .05, .16, red, q * .2, .03, -.06); S(.1, pale, q * .2, .38, .06, [1, .9, 1]);
  }
  for (let i = -2; i < 3; i++) { B(.15, .05, .55, grey, i * .1, .56, -.98, [-.32, i * -.1, 0]); B(.15, .055, .14, dark, i * .125, .47, -1.27, [-.32, i * -.1, 0]); }
  // the shimmering neck, green over purple
  [[.36, 0x6d5f92, 1.17, .27], [.31, 0x5a8a86, 1.33, .29], [.27, 0x4f9a83, 1.47, .31]].forEach(([r, c, y, z]) => S(r, c, 0, y, z, [1, .72, .95])); for (const [x, y, z] of [[-.2, 1.24, .53], [.22, 1.2, .52], [.05, 1.3, .59], [-.09, 1.17, .59]]) S(.045, 0x9a7fc4, x, y, z, [1.5, .7, .6]);
  g.add(body.done());
  const head = new THREE.Group(), h = clay(.6); head.position.set(0, 1.7, .33); h.S(.255, 0x7f88a2, 0, 0, 0, [1, .95, 1.06]);
  for (const q of [-1, 1]) { h.C(.082, .082, .05, 0xf0913c, q * .175, .015, .185, [1.35, 0, q * -.62]); h.C(.042, .042, .06, 0x2a1c26, q * .175, .008, .195, [1.35, 0, q * -.62]); h.B(.2, .075, .07, 0x656d88, q * .178, .078, .2, [0, q * .62, q * .22]); h.S(.055, 0xfbf2e4, q * .045, -.035, .275, [1, .75, .9]); }
  h.K(.085, .27, 0x5b5563, 0, -.085, .37, [1, 1, .72], [1.85, 0, 0]);
  // the twig, held sideways in the beak, with its one leaf
  h.C(.021, .026, .78, 0x7a5236, .1, -.115, .42, [0, .12, 1.45], 7); h.C(.014, .017, .16, 0x7a5236, -.12, -.09, .43, [.2, 0, .5], 6); h.S(.13, 0x6fae55, .55, -.02, .37, [1.35, .22, .75], [.75, .1, .45]); h.B(.27, .02, .025, 0xb5d98a, .55, .0, .395, [.75, .1, .45]);
  head.add(h.done()); const cap = dropModel('cap', 4.1); cap.position.set(0, .16, .0); cap.rotation.set(-.12, .1, -.1); head.add(cap); g.add(head); head.rotation.set(.02, .12, .07);
  return { g, r: .8, move(t, e = {}) { cap.position.set(0, e.blind > 0 ? .02 : .16, e.blind > 0 ? .1 : 0); head.rotation.x = e.calling ? -.5 : .02; head.rotation.z = e.calling ? Math.sin(t * 20) * .08 : .07; head.rotation.y = .12 + Math.sin(t * 1.1) * .16; head.position.z = .33 + Math.max(0, Math.sin(t * 2.6)) * .06;
    const all = e.calling || e.blind > 0, u = t % 3.6, k = all ? 1 : u < 1.5 ? Math.sin(u / 1.5 * Math.PI) ** .5 : 0, beat = .5 - Math.cos(t * (all ? 19 : 15)) * .5; wings.forEach((w, i) => { const q = i ? 1 : -1; w.rotation.z = q * k * (.45 + beat * 1.75); w.scale.set(1 + k * .15, 1 + k * .75, 1); }); g.position.y = k * beat * .06; } };
}

/* ---------- Rat King ---------- */
const RATS = [
  { fur: 0x8a7a72, belly: 0xb9a798, fat: 1.12, eye: 0xf6d04a, crown: 1, bald: 1, torn: 1 },           // the big one that wears the crown
  { fur: 0x4a4452, belly: 0x6b6272, fat: .84, eye: 0xf08a4a, long: 1.14, tuft: 1.4 },                 // black and bony
  { fur: 0xe0d8d2, belly: 0xf3ece6, fat: .94, eye: 0xe4576b, bald: 1 },                               // pale, red-eyed
  { fur: 0x9a6a48, belly: 0xc99a72, fat: 1.22, eye: 0x2a1c26, teeth: 1.7 },                           // fat and brown, long teeth
  { fur: 0xa99872, belly: 0xcfc09a, fat: .96, eye: 0xf6d04a, blind: 1, patch: 0x5a5048, torn: 1 }     // patchy, one clouded eye
];
function oneRat(o, id, n, R) {
  const g = new THREE.Group(), b = clay(id), f = o.fat, L = o.long || 1, skin = 0xdba0a0, rnd = (i, k) => hash3(i, n, k);
  b.S(.33, o.fur, 0, .33 * f, -.12, [.86 * f, .84 * f, 1.36 * L]); b.S(.25, o.fur, 0, .31 * f, .24 * L, [.95 * f, .92 * f, 1.1]); b.S(.24, o.belly, 0, .2, .0, [.9 * f, .7, 1.5]);
  for (const q of [-1, 1]) { b.S(.19, o.fur, q * .25 * f, .22, -.34, [.75, 1, 1.15]); for (const [z, x] of [[.36, .19], [-.22, .3]]) { b.S(.06, skin, q * x * f, .05, z * L, [1, .7, 1.7]); for (const k of [-1, 0, 1]) b.B(.022, .025, .08, 0xf0d9cf, q * x * f + k * .035, .035, z * L + .11, [0, k * .3, 0]); } }
  if (o.patch) { b.S(.2, o.patch, .13, .47, -.22, [1, .75, 1.2]); b.S(.13, o.patch, -.2, .4, .14, [.8, .9, 1]); }
  if (o.bald) { b.S(.12, skin, -.19 * f, .49 * f, -.1, [.85, .62, 1.25]); for (const z of [-.16, -.04]) b.B(.13, .02, .02, 0xb87a80, -.21 * f, .575 * f, z, [0, .4, .5]); }
  for (let i = 0; i < 26 * (o.tuft || 1); i++) { // scruffy fur, all of it lying the wrong way
    const a = (rnd(i, 1) - .5) * 2.7, z = -.5 + rnd(i, 2) * .85, r = .3 * f * Math.sqrt(Math.max(.1, 1 - (z + .12) * (z + .12) / .24)), c = new THREE.Color(o.fur).multiplyScalar(i % 3 ? .78 : 1.14).getHex(); if (o.bald && a < -.2 && a > -1.1 && z > -.3 && z < .1) continue;
    b.K(.042, .15, c, Math.sin(a) * r, .33 * f + Math.cos(a) * r * .94, z * L, null, [-1.0 - rnd(i, 4) * .5, (rnd(i, 5) - .5) * 1.4, -a * .7], 4);
  }
  // the bare tail, ending in the knot
  const w = (rnd(1, 9) - .5) * .5, pts = [[0, .24, -.5 * L], [w, .13, -.5 * L - (R - .5) * .34], [-w * .7, .2, -.5 * L - (R - .5) * .7], [0, .17, -R]].map(p => new THREE.Vector3(...p)); b.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, .052, 7), n % 2 ? 0xd59a98 : 0xc48a8c, 0, 0, 0);
  g.add(b.done());
  const head = new THREE.Group(), h = clay(id - .015); head.position.set(0, .42 * f + (o.crown ? .1 : .02), .5 * L); h.S(.2, o.fur, 0, 0, 0, [1.02, .94, 1.12]); h.S(.125, o.fur, 0, -.05, .2, [.9, .78, 1.5]); h.S(.09, o.belly, 0, -.1, .19, [.95, .6, 1.5]); h.S(.045, skin, 0, -.02, .385);
  const t = o.teeth || 1; for (const q of [-1, 1]) { h.B(.034, .085 * t, .025, 0xf6e6b0, q * .02, -.125 - .03 * t, .335);
    const bit = o.torn && q > 0; h.C(.115, .115, .035, o.fur, q * .175, .16, -.05, [1.35, 0, q * -.45]); h.C(.08, .08, .045, skin, q * .172, .16, -.038, [1.35, 0, q * -.45]); if (bit) h.B(.1, .1, .09, o.fur, q * .235, .245, -.06, [0, 0, .7]);
    const cloudy = o.blind && q < 0; h.S(cloudy ? .058 : .05, cloudy ? 0xe6eef0 : o.eye, q * .112, .052, .148, [1, 1, .8]); if (!cloudy && o.eye !== 0x2a1c26) h.B(.022, .045, .02, 0x2a1c26, q * .118, .05, .19); if (cloudy) h.B(.02, .17, .02, 0x6b4a4a, q * .118, .05, .19, [0, 0, .5]); h.B(.13, .035, .04, new THREE.Color(o.fur).multiplyScalar(.6).getHex(), q * .11, .112, .15, [0, 0, q * .42]);
    for (const k of [-1, 1]) h.B(.24, .012, .012, 0xf3ece6, q * .2, -.045 + k * .025, .3, [0, q * .35, k * q * .14]); }
  for (let i = 0; i < 6; i++) h.K(.035, .12, new THREE.Color(o.fur).multiplyScalar(i % 2 ? .75 : 1.1).getHex(), (rnd(i, 6) - .5) * .2, .17, -.02 - rnd(i, 7) * .12, null, [-.6, 0, (rnd(i, 8) - .5) * 1.4], 4);
  head.add(h.done()); if (o.crown) { const c = dropModel('crown', 2.75); c.position.set(-.01, .165, .02); c.rotation.set(-.08, .2, .14); head.add(c); } g.add(head); g.userData.head = head; return g;
}
function ratKing() {
  const g = new THREE.Group(), R = 1.12, rats = RATS.map((o, i) => {
    const slot = [.5, 1.5, -.5, 2.5, -1.5][i], a = slot * TAU / 5, r = oneRat(o, [.72, .64, .56, .48, .4][i], i + 1, R), p = new THREE.Group(); p.rotation.y = a; r.position.set(0, 0, R); p.add(r); g.add(p); r.rotation.order = 'YXZ'; // the ones behind look back over a shoulder
    r.userData.look = [-.45, -.75, .4, .9, .75][i]; r.userData.head.rotation.set(i === 0 ? -.5 : i === 2 ? -.35 : -.28, r.userData.look, 0); return r; });
  const k = clay(.8), pinks = [0xd59a98, 0xc48a8c, 0xb87a80]; // five tails in one bad knot, with string and rubbish caught in it
  k.put(new THREE.TorusKnotGeometry(.17, .056, 80, 8, 2, 3), pinks[0], 0, .24, 0, [1, 1, .8], [1.45, 0, 0]); k.put(new THREE.TorusKnotGeometry(.12, .05, 60, 7, 3, 2), pinks[1], .03, .33, .02, null, [1.1, .6, 0]); for (let i = 0; i < 5; i++) k.put(new THREE.TorusGeometry(.11, .046, 7, 14), pinks[i % 3], Math.cos(i * 1.257) * .17, .2 + (i % 2) * .07, Math.sin(i * 1.257) * .17, null, [1 + i, i * 1.3, 0]);
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + .5; k.K(.036, .22, pinks[i % 3], Math.cos(a) * .2, .42, Math.sin(a) * .2, null, [Math.sin(a) * .8, 0, -Math.cos(a) * .8], 6); } k.put(new THREE.TorusGeometry(.23, .018, 6, 22), 0xe9d8a8, 0, .27, 0, null, [1.35, .25, 0]); k.put(new THREE.TorusGeometry(.2, .018, 6, 22), 0xe9d8a8, 0, .3, 0, null, [1.9, -.4, 0]); k.B(.02, .02, .34, 0xe9d8a8, .24, .2, .2, [.3, .7, 0]); k.C(.02, .02, .36, 0x7a5236, -.12, .36, .1, [.5, 0, 1.1], 6);
  const knot = k.done(); knot.scale.setScalar(1.35); knot.position.z = .1; g.add(knot);
  return { g, rats, r: 1.4, move(t, dizzy = []) { rats.forEach((r, i) => { const d = dizzy[[0, 1, 4, 2, 3][i]]; const s = Math.sin(t * 2.1 + i * 1.9); r.rotation.y = s * .07; r.position.z = R + Math.sin(t * 3 + i * 2.3) * .03; r.userData.head.rotation.y = r.userData.look + Math.sin(t * (d ? 7 : 1.4) + i * 1.7) * (d ? .5 : .14); r.rotation.z = d ? .5 : 0; r.rotation.x = i === 0 ? -.1 : 0; r.position.y = i === 0 ? .06 : 0; }); } };
}

/* ---------- the places ---------- */
const HC = { cat: .44, squat: [1.35, 1.12, .84], head: 1.6, foe: .52 }; // the approved size of the cats in a hunt
const FLOORS = {
  street(T, L, B0, H = BOARD) { const { box, cyl, ball } = T, W = 0xfbf2e4;
    box(9, .1, 12, 0x565a74, 0, -.12, 0, NC); for (let i = 0; i < 60; i++) box(.1 + hash3(i, 3, 1) * .2, .02, .06, i % 2 ? 0x62667f : 0x4c5069, (hash3(i, 1, 6) - .5) * 4.8, -.025, H.top + hash3(i, 2, 6) * 9.2, NC);
    for (let i = 0; i < 6; i++) box(.15, .02, .7, 0xe9d9a0, 0, -.012, -3.9 + i * 1.45, NC); for (let i = 0; i < 8; i++) box(.34, .02, 1, 0xc9ccd8, -2.1 + i * .6, -.016, .15 + 3.1 * 0, { ...NC }); // a zebra crossing through the middle
    for (const q of [-1, 1]) { box(1.2, .2, 11, 0x8d8ca0, q * (H.half + .68), 0, -.2); for (let i = 0; i < 16; i++) box(.12, .24, .62, i % 2 ? 0xd9d6de : 0xc9605a, q * (H.half + .08), 0, H.top + .2 + i * .65); for (let i = 0; i < 9; i++) box(1.0, .02, .05, 0x74748c, q * (H.half + .7), .21, H.top + .6 + i * 1.1, NC); }
    // shop fronts at the far end
    for (let i = 0; i < 4; i++) { const x = -2.25 + i * 1.5, c = [0x4c80a0, 0xc9605a, 0x5f8f6a, 0x8d74a8][i]; box(1.46, 1.5, .3, [0xa5655a, 0xc9a27c, 0x8b8794, 0xb5705a][i], x, 0, H.top - .5); box(1.0, .62, .06, flat(i % 2 ? 0xffd27a : 0xffe2a0), x, .2, H.top - .33, NC); box(.05, .62, .08, INKY, x, .2, H.top - .32, NC); for (let k = 0; k < 6; k++) box(.235, .09, .42, k % 2 ? mixc(c, .45, 0x34345a) : c, x - .59 + k * .236, .94, H.top - .18, { rx: .45 }); box(1.1, .22, .05, c, x, 1.16, H.top - .33, NC); }
    for (const q of [-1, 1]) { T.at(q * 2.2, 3.75, .22); T.put(new THREE.ConeGeometry(.2, .52, 12), 0xf0913c, 0, .28, 0); cyl(.135, .155, .09, W, 0, .22, 0); box(.46, .05, .46, 0xd9763a, 0, 0, 0); T.at(0, 0); box(.5, .5, .5, 0x4c80a0, q * 2.25, 0, 4.4); box(.54, .06, .54, 0x35506a, q * 2.25, .5, 4.4); }
  },
  alley(T, L, B0, H = BOARD) { const { box, cyl, ball } = T, W = 0xfbf2e4;
    for (let j = 0; j < 15; j++) for (let i = 0; i < 6; i++) box(.92, .1, .64, pickc([0x8b8a9c, 0x82829a, 0x9492a2, 0x7c7c92], i, j), -2.4 + i * .95 + (j % 2 ? .2 : -.2), -.1, H.top + .1 + j * .67, NC);
    box(9, .1, 12, 0x5a5a74, 0, -.13, 0, NC); cyl(.45, .45, .02, 0x5f5f78, .1, 0, .75, { ...NC, seg: 22 }); cyl(.36, .36, .02, 0x74748c, .1, .01, .75, { ...NC, seg: 22 }); for (const q of [-.16, 0, .16]) box(.44, .02, .05, 0x5f5f78, .1, .025, .75 + q, NC);
    // brick walls at the sides, a wooden fence and lit window at the far end
    for (const q of [-1, 1]) { box(1, .62, 11, 0x7a4a48, q * (H.half + .56), 0, -.2); box(1.04, .08, 11, 0xa0665c, q * (H.half + .56), .62, -.2); for (let i = 0; i < 25; i++) for (const r of [0, 1]) box(.05, .13, .36, pickc([0x96584f, 0x87504c, 0xa5655a], i, r), q * (H.half + .05), .1 + r * .2, H.top + .2 + i * .42 + r * .2, NC), box(.4, .03, .36, pickc([0xb27a6c, 0xa56c60], i, r, 8), q * (H.half + .3 + r * .45), .69, H.top + .2 + i * .42 + r * .2, NC); }
    for (let i = 0; i < 12; i++) box(.4, .95 + (i % 3 === 1 ? .1 : 0), .1, i % 2 ? 0x8a6450 : 0x977059, -2.42 + i * .44, 0, H.top - .22); for (const y of [.2, .6]) box(5.4, .1, .06, 0x6b4a40, 0, y, H.top - .15);
    for (const x of [-1.9, 1.9]) { box(.06, .06, .4, INKY, x, 1.02, H.top); cyl(.15, .15, .26, flat(0xffc85a), x, .7, H.top + .14, NC); cyl(.17, .17, .05, 0xc9483c, x, .95, H.top + .14); cyl(.17, .17, .05, 0xc9483c, x, .66, H.top + .14); }
    for (const [x, z, r] of [[-2.2, 3.7, .36], [-1.75, 4.3, .3], [2.2, 3.75, .34], [2.35, 4.4, .36], [1.7, 4.5, .26]]) { ball(r, 0x3b3a56, x, r * .6, z); ball(r * .3, 0x55547a, x, r * 1.45, z); }
    for (let i = 0; i < 12; i++) box(.3, .02, .1, 0x44445e, -1.6 + i * .3, .0, 4.62, NC); box(3.8, .02, .5, 0x33334a, 0, -.01, 4.62, NC); for (let i = 0; i < 5; i++) box(.3 + (i % 2) * .2, .02, .1, 0x99a0c0, -1.2 + i * .62, .012, 2 + Math.sin(i * 2) * .5, NC);
  },
  sewers(T, L, B0, H = BOARD) { const { box, cyl, ball } = T, W = 0xfbf2e4;
    box(9, .1, 12, 0x3c4a4c, 0, -.14, 0, NC); for (let j = 0; j < 18; j++) for (let i = 0; i < 7; i++) box(.7, .08, .5, pickc([0x66706e, 0x5e6867, 0x6f7a76, 0x586260], i, j), -2.3 + i * .76 + (j % 2 ? .19 : -.19), -.08, H.top + .1 + j * .55, NC);
    if (L.water) { for (let i = 0; i < 26; i++) { const z = -4.1 + i * .2, x = riverAt(z); box(.95, .03, .23, 0x4f8f62, x, -.012, z, NC); for (const q of [-1, 1]) box(.09, .05, .23, 0x7f8a84, x + q * .5, -.01, z, NC); if (i % 3 === 0) box(.3, .02, .05, 0x8cc67c, x + (hash3(i, 1, 1) - .5) * .5, .022, z, NC); } }
    for (const q of [-1, 1]) { box(1.1, .7, 11, 0x4a4650, q * (H.half + .62), 0, -.2); for (let i = 0; i < 24; i++) for (const r of [0, 1]) { box(.05, .15, .38, pickc([0x7a5a58, 0x6d5052, 0x86645e], i, r), q * (H.half + .06), .08 + r * .24, H.top + .2 + i * .43 + r * .2, NC); box(.4, .03, .38, pickc([0x86645e, 0x7a5a58], i, r, 5), q * (H.half + .32 + r * .44), .7, H.top + .2 + i * .43 + r * .2, NC); } for (let i = 0; i < 7; i++) ball(.13, i % 2 ? 0x6fa05c : 0x86b56a, q * (H.half + .05), .62 - (i % 3) * .1, H.top + .9 + i * 1.25 + (q > 0 ? .5 : 0), NC); }
    // the tunnel mouth at the far end
    box(6.4, 1.5, .3, 0x5c4a50, 0, 0, H.top - .55); for (let i = 0; i < 15; i++) { const a = Math.PI * i / 14; box(.26, .2, .16, i % 2 ? 0x9a7a70 : 0x86645e, Math.cos(a) * 1.05, .28 + Math.sin(a) * .95, H.top - .36, { rz: a + Math.PI / 2 }); } T.put(new THREE.CircleGeometry(.98, 24, 0, Math.PI), 0x1f2430, 0, .28, H.top - .38, NC); box(1.96, .3, .04, 0x1f2430, 0, 0, H.top - .39, NC); for (let i = -2; i < 3; i++) box(.06, 1.1 - Math.abs(i) * .12, .06, 0x6b7a80, i * .36, 0, H.top - .32); for (const x of [-1.9, 1.9]) { cyl(.17, .17, .08, INKY, x, .85, H.top - .34, { rx: Math.PI / 2 }); ball(.13, flat(0xffc85a), x, .85, H.top - .26, NC); }
    for (const q of [-1, 1]) { T.at(q * 2.2, 3.85, .22); cyl(.26, .26, .55, 0x6b7a80, 0, 0, 0, { seg: 18 }); cyl(.29, .29, .07, 0x8d97a6, 0, .5, 0, { seg: 18 }); cyl(.2, .2, .03, 0x4f8f62, 0, .56, 0, NC); T.at(0, 0); for (const [x, z, r] of [[2.35, 4.45, .16], [2.05, 4.6, .11], [2.5, 3.4, .12]]) { cyl(.04, .05, r * 1.4, W, q * x, 0, z); ball(r, flat(0x8fd8c0), q * x, r * 1.4, z, NC); } }
  }
};
const HUNT_LOOK = { street: { back: 0x3c3a5e, tint: 0xe2e0fa, wood: 0x8d6748, rope: 0xb98d56, cap: 0xe4576b, sling: [0xe4576b, 0xfbf2e4, 0xf0c25a], curve: 'kerb', peg: [0xf0913c, 0xfbf2e4] }, alley: { back: 0x34345a, tint: 0xd6defc, wood: 0x8d6748, rope: 0xb98d56, cap: 0xe4576b, sling: [0x5f8f8a, 0xfbf2e4, 0xf0c25a], curve: 'drain', peg: [0x9492a2, 0xd9d6de] }, sewers: { back: 0x232c34, tint: 0xd4ecdc, wood: 0x6b5648, rope: 0x9a8a60, cap: 0x79ad6c, sling: [0x4a5a66, 0x9fd07a, 0xf0c25a], curve: 'pipe', peg: [0x8d97a6, 0xf0c25a] } };

/* the things cats bounce off. Each is its own small model, so that it can jump, slide, sink or fall over */
const PADS = {
  round(B, r, c, ring, glow) { B.cyl(r * .98, r * 1.08, .12, INKY, 0, 0, 0, { seg: 22 }); B.put(new THREE.TorusGeometry(r, .075, 8, 26), ring, 0, .2, 0, { rx: Math.PI / 2 }); B.cyl(r * .82, r * .9, .22, c, 0, .12, 0, { seg: 22 }); B.cyl(r * .56, r * .56, .05, flat(glow, .26), 0, .34, 0, { ...NC, seg: 18 }); },
  post(B, r) { B.cyl(r, r * 1.05, .1, INKY, 0, 0, 0, { seg: 20 }); B.cyl(r * .86, r * .86, .66, 0xd9405a, 0, .08, 0, { seg: 20 }); B.cyl(r * 1.02, r * 1.02, .1, 0xb8324a, 0, .7, 0, { seg: 20 }); B.put(new THREE.SphereGeometry(r * .9, 16, 8, 0, 6.3, 0, 1.57).scale(1, .5, 1), 0xe4576b, 0, .8, 0); B.box(r * 1.1, .06, .05, INKY, 0, .56, r * .84, NC); B.box(r * .8, .2, .04, 0xfbf2e4, 0, .26, r * .86, NC); },
  bike(B, r) { PADS.round(B, r, 0x4c80a0, 0x35313f, 0xd5f0f4); for (let i = 0; i < 4; i++) B.box(r * 1.8, .03, .03, 0xd9d6de, 0, .37, 0, { ...NC, ry: i * .785 }); B.cyl(.07, .07, .06, 0xf0c25a, 0, .36, 0, NC); }, tyre(B, r) { PADS.round(B, r, 0xf0c25a, 0x35313f, 0xfff2c8); },
  lamp(B, r) { PADS.round(B, r, 0x4a5068, 0x6c7390, 0xffe08a); B.cyl(.05, .07, 1.0, INKY, 0, .3, 0); B.cyl(.15, .1, .2, flat(0xffe08a), 0, 1.24, 0, NC); B.cyl(.05, .18, .1, INKY, 0, 1.44, 0); },
  bin(B, r) { const c = [0x5f8f8a, 0x8b8fa8, 0x6f8f5a][B.nth % 3]; B.cyl(r * .92, r * .78, .44, c, 0, 0, 0); B.cyl(r, r, .07, mixc(c, .25), 0, .44, 0); B.box(.14, .06, .05, INKY, 0, .51, 0); for (const y of [.12, .28]) B.cyl(r * .9, r * .88, .03, mixc(c, .25, 0x2a2438), 0, y, 0, NC); },
  crate(B, r) { const s = r * 1.75; B.box(s, s, s, 0xb98a5c, 0, 0, 0); for (const y of [0, s - .06]) B.box(s + .03, .06, s + .03, 0x8d6748, 0, y, 0); B.box(.06, s, s + .02, 0x8d6748, 0, 0, 0, { ry: .78 }); },
  pillow(B, r) { const c = [0xf7a8b4, 0x9fdcf2, 0xf0c25a][B.nth % 3]; B.put(new THREE.SphereGeometry(r * 1.05, 16, 10).scale(1.15, .5, .9), c, 0, .3, 0); for (const q of [-1, 1]) B.box(.05, .24, .05, 0xc99a62, q * r * .7, .36, 0); B.box(.12, .04, .12, 0xfbf2e4, 0, .43, 0, NC); },
  valve(B, r) { const c = [0xc9483c, 0x79ad6c][B.nth % 2]; PADS.round(B, r, c, 0x8d97a6, B.nth % 2 ? 0xd8f0a8 : 0xffb88a); for (let i = 0; i < 3; i++) B.box(r * 1.9, .05, .07, 0x8d97a6, 0, .37, 0, { ...NC, ry: i * 1.047 }); }
};
function makeBoard(stage, S, L) {
  const scene = new THREE.Scene(), T = builder(scene, 14), { box, cyl, ball } = T, K = HUNT_LOOK[stage], F = BOARD.flip, l = new THREE.DirectionalLight(0xffffff, 1);
  l.position.set(-2.6, 6, 2.6); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 18 }); scene.add(l); FLOORS[stage](T, L);
  for (let i = 0; i < 12; i++) box(.3, .02, .1, mixc(K.back, .1), -1.6 + i * .3, .03, 4.62, NC);
  /* curves: kerbs in the street, drainpipes in the alley, pipes in the sewers */
  L.curves.forEach((c, i) => { const look = L.look?.[i] || (K.curve === 'drain' ? 'fence' : K.curve), dense = []; for (let k = 1; k < c.length; k++) { const [a, b] = [c[k - 1], c[k]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .24)); for (let j = 0; j < n; j++) dense.push([a, b, (j + .5) / n, Math.hypot(b[0] - a[0], b[1] - a[1]) / n]); }
    if (look === 'pipe' || look === 'drain') { const r = look === 'pipe' ? .13 : .11, col = look === 'pipe' ? [0x5f8f8a, 0x3f6a6a] : [0x8b8fa8, 0x5f6580], v = new THREE.CatmullRomCurve3(c.map(([x, z]) => new THREE.Vector3(x, r, z)), false, 'catmullrom', .3); T.put(new THREE.TubeGeometry(v, 40, r, 10), col[0], 0, 0, 0); for (let k = 0; k <= 4; k++) { const p = v.getPoint(k / 4), t = v.getTangent(k / 4); T.put(new THREE.CylinderGeometry(r * 1.3, r * 1.3, .09, 14), col[1], p.x, p.y, p.z, { rx: Math.PI / 2, rz: -Math.atan2(t.x, t.z) }); } return; }
    const [h, w, cols, top] = { kerb: [.26, .13, [0xd9d6de, 0xc9605a], 0xf3ece6], fence: [.5, .1, [0x8a6450, 0x977059], 0xb98a5c], bank: [.22, .16, [0x7f8a84, 0x6f7a76], 0x9aa69e], floor: [.3, .16, [0x86645e, 0x7a5a58], 0x9a7a70] }[look]; dense.forEach(([a, b, t, len], k) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); box(len + .02, h, w, cols[k % 2], x, 0, z, { ry }); box(len + .02, .05, w + .05, top, x, h, z, { ry, cast: false }); }); });
  for (const p of S.pegs) { const [c, t] = { peg: K.peg, bolt: K.peg, bottle: [0x5f9f7a, 0xd8f0c8], stone: [0x9492a2, 0xb9b7c6], clip: [0xc99a62, 0xf0c25a], cap: [0xc9483c, 0xf0c25a] }[p.look]; if (p.look === 'bottle') { cyl(.08, .085, .3, c, p.x, 0, p.z, { seg: 10 }); cyl(.03, .05, .14, c, p.x, .3, p.z, { seg: 8 }); ball(.04, t, p.x, .46, p.z, NC); } else if (p.look === 'stone') { ball(.11, c, p.x, .05, p.z); ball(.07, t, p.x - .02, .12, p.z, NC); } else if (p.look === 'cap') { cyl(.1, .115, .1, c, p.x, 0, p.z, { seg: 12 }); cyl(.06, .06, .03, t, p.x, .1, p.z, NC); } else { cyl(.075, .085, .24, c, p.x, 0, p.z, { seg: 10 }); ball(.085, t, p.x, .26, p.z); } }
  for (const [x, z, w, h] of L.block || []) { T.at(x, z, .28); const c = 0x4c80a0; box(w * 2, .3, h * 2, c, 0, .1, 0); box(w * 1.75, .26, h * 1.05, mixc(c, .2), 0, .4, .05); box(w * 1.6, .18, h * 1.1, 0xcfeaf0, 0, .44, .05, NC); box(w * 1.6, .04, h * .8, mixc(c, .3), 0, .66, .05); for (const q of [-1, 1]) for (const v of [-1, 1]) { T.put(new THREE.CylinderGeometry(.13, .13, .1, 14), INKY, q * w * .98, .13, v * h * .62, { rz: Math.PI / 2 }); box(.12, .08, .04, v > 0 ? 0xffe08a : 0xe4576b, q * w * .7, .24, v * (h + .01), NC); } T.at(0, 0); }
  for (const p of S.pipes) { const a = Math.atan2(-p.x, .8); T.at(p.x, p.z, .24); cyl(.3, .32, .14, 0x5f8f8a, 0, 0, 0, { seg: 20 }); cyl(.21, .21, .03, 0x1f2430, 0, .13, 0, { ...NC, seg: 18 }); T.at(p.u, p.v, .24); cyl(.24, .26, .3, 0x5f8f8a, 0, 0, -.1, { seg: 18 }); T.put(new THREE.CylinderGeometry(.17, .17, .04, 16), 0x1f2430, 0, .16, .14, { ...NC, rx: Math.PI / 2 }); T.at(0, 0); }
  if (L.pads.some(p => p[4]?.slide)) for (const p of L.pads) { box(4.9, .02, .03, 0xe9e2d0, 0, .62, p[1], NC); for (const q of [-1, 1]) cyl(.04, .05, .66, 0x8a6450, q * 2.42, 0, p[1]); }
  // the slopes and pads above the flippers, the same everywhere
  for (const q of [-1, 1]) { const a = [q * (BOARD.half + .1), 2.55], b = [q * (F.x + .08), F.z + .02], n = Math.hypot(b[0] - a[0], b[1] - a[1]); box(n + .1, .26, .24, K.wood, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, { ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); const P = [[q * 1.98, 1.3], [q * 1.98, 2.28], [q * 1.28, 2.72]], sh = new THREE.Shape(); P.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); T.put(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }), K.sling[0], 0, .02, 0, { rx: -Math.PI / 2 }); P.forEach(([x, z], i) => { const [u, v] = P[(i + 1) % 3], n = Math.hypot(u - x, v - z); box(n, .1, .09, K.sling[1], (x + u) / 2, .14, (z + v) / 2, { ry: -Math.atan2(v - z, u - x) }); cyl(.1, .1, .3, INKY, x, 0, z, { seg: 10 }); ball(.09, K.sling[2], x, .32, z); }); }
  T.done();
  const own = (x, z, f) => { const g = new THREE.Group(), B = builder(g, 12); g.position.set(x, 0, z); f(B, g); B.done(); scene.add(g); return g; };
  const flips = [-1, 1].map(q => own(q * F.x, F.z, (B, g) => { g.position.y = .16; B.at(0, 0, .34); B.box(F.len, .16, .16, 0xe0c08a, -q * F.len / 2, -.08, 0); for (let i = 0; i < 5; i++) B.box(.05, .175, .175, K.rope, -q * (.2 + i * .29), -.0875, 0); B.ball(.12, K.cap, 0, .05, 0); })), pads = S.pads.map((p, i) => own(p.x, p.z, B => { B.nth = i; B.at(0, 0, .26); PADS[p.look](B, p.r); }));
  const birds = S.pads.map(p => p.look === 'lamp' ? own(p.x, p.z, (B, g) => { g.position.y = 1.4; B.at(0, 0, .5); for (const q of [-.12, .14]) { B.ball(.13, 0xa9744e, q, .12, 0); B.ball(.08, 0x8a5638, q, .26, .05); B.box(.04, .04, .08, 0xf0c25a, q, .25, .14, NC); } }) : null);
  const wheel = S.wheel && own(S.wheel.x, S.wheel.z, B => { B.at(0, 0, .3); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; B.box(S.wheel.len, .26, .16, 0x8a5638, Math.cos(a) * S.wheel.len / 2, .06, Math.sin(a) * S.wheel.len / 2, { ry: -a }); B.box(.1, .3, .3, 0x8d97a6, Math.cos(a) * S.wheel.len * .95, .04, Math.sin(a) * S.wheel.len * .95, { ry: -a }); } B.cyl(.24, .26, .4, 0x8d97a6, 0, 0, 0, { seg: 18 }); B.cyl(.13, .13, .05, 0xf0c25a, 0, .4, 0, NC); });
  return { scene, flips, pads, birds, wheel, free() { scene.traverse(m => m.geometry?.dispose()); } };
}
/* ---------- a backdrop for the close-ups ---------- */
function backdrop(place) { const W = 0xfbf2e4;
  const scene = new THREE.Scene(), T = builder(scene, 14), { box, cyl, ball } = T, l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(-2.6, 5.5, 5); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: .5, far: 20 }); scene.add(l);
  if (place === 'street') {
    box(12, .1, 7, 0x8d8ca0, 0, -.12, .4, NC); for (let j = 0; j < 8; j++) for (let i = 0; i < 11; i++) box(.96, .1, .9, pickc([0x9c9bb0, 0x9493a8, 0xa6a5b8], i, j), -5 + i, -.1, -1.6 + j * .94, NC); box(12, .16, .22, 0xd9d6de, 0, -.1, 2.3); 
    box(12, 7, .2, 0x7a4a48, 0, 0, -2, NC); for (let j = 0; j < 24; j++) for (let i = -10; i < 11; i++) box(.52, .21, .06, pickc([0x96584f, 0x87504c, 0xa5655a, 0x8c5450], i + 11, j), i * .58 + (j % 2) * .29, .05 + j * .27, -1.88, NC);
    box(2.5, 1.5, .1, INKY, 1.75, .9, -1.85, NC); box(2.3, 1.3, .1, flat(0xffd68a), 1.75, 1, -1.8, NC); box(.08, 1.3, .12, INKY, 1.75, 1, -1.78, NC); for (let k = 0; k < 9; k++) box(.29, .12, .8, k % 2 ? W : 0x4c80a0, .6 + k * .29, 2.6, -1.5, { rx: .5 });
    box(.12, 3.6, .12, INKY, -2.15, 0, -1.2); ball(.26, flat(0xffe08a), -2.15, 3.7, -1.2, NC); cyl(.1, .3, .16, INKY, -2.15, 3.85, -1.2); for (const [x, y, c] of [[-1.35, 1.5, 0xf0c25a], [-1.0, 1.75, 0x9fdcf2], [-1.4, 2.15, 0xf7a8b4]]) box(.42, .52, .03, c, x, y, -1.83, { ...NC, rz: (x + 1.2) * .3 });
  } else {
    box(14, .1, 10, 0x3c4a4c, 0, -.16, 0, NC); for (let j = 0; j < 15; j++) for (let i = 0; i < 12; i++) box(.78, .08, .55, pickc([0x66706e, 0x5e6867, 0x6f7a76, 0x586260], i, j), -4.6 + i * .84 + (j % 2 ? .21 : -.21), -.09, -3.6 + j * .6, NC); for (let i = 0; i < 14; i++) box(.86, .03, .32, 0x4f8f62, 2.3 + Math.sin(i * .5) * .3, -.005, -3.2 + i * .62 * .5, NC);
    box(14, 6, .2, 0x4a4650, 0, 0, -3, NC); for (let j = 0; j < 18; j++) for (let i = -10; i < 11; i++) box(.56, .24, .06, pickc([0x7a5a58, 0x6d5052, 0x86645e, 0x624a4e], i + 11, j), i * .62 + (j % 2) * .31, .05 + j * .3, -2.88, NC);
    T.put(new THREE.CircleGeometry(1.5, 28, 0, Math.PI), 0x1f2430, 0, .4, -2.8, NC); box(3, .42, .04, 0x1f2430, 0, 0, -2.8, NC); for (let i = 0; i < 19; i++) { const a = Math.PI * i / 18; box(.32, .3, .2, i % 2 ? 0x9a7a70 : 0x86645e, Math.cos(a) * 1.62, .4 + Math.sin(a) * 1.55, -2.76, { rz: a + Math.PI / 2 }); }
    for (const [x, y] of [[-2.5, 2.2], [2.5, 2.2]]) { ball(.16, flat(0xffc85a), x, y, -2.7, NC); cyl(.22, .22, .06, INKY, x, y + .16, -2.7); } for (const [x, z, r] of [[-2.3, -1.6, .2], [-2.6, -1.2, .14], [2.45, -1.9, .17], [-2.0, 2.1, .13]]) { cyl(.05, .06, r * 1.5, W, x, 0, z); ball(r, flat(0x8fd8c0), x, r * 1.5, z, NC); } for (let i = 0; i < 12; i++) ball(.12, i % 2 ? 0x6fa05c : 0x86b56a, -3 + i * .55, .05, -2.8, NC);
  }
  T.done(); return { scene };
}
/* ---------- the three cats waiting: used for choosing, gear and the end ---------- */
function lineup(warm) {
  const scene = new THREE.Scene(), T = builder(scene, 12), { box, cyl, ball } = T; const l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(-2.6, 5, 6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: .5, far: 18 }); scene.add(l);
  /* wide enough for a computer screen */
  box(30, 8, .2, 0x6f4648, 0, 0, -1.3, NC); for (let j = 0; j < 22; j++) for (let i = -28; i < 29; i++) box(.46, .19, .06, pickc([0x87504f, 0x945a54, 0x7d4a4c, 0x8c5450], i + 29, j), i * .52 + (j % 2) * .26, .06 + j * .25, -1.18, NC);
  for (let j = 0; j < 5; j++) for (let i = -11; i < 20; i++) box(.96, .1, .9, pickc([0x8b8a9c, 0x82829a, 0x9492a2], i + 20, j), -4 + i + (j % 2) * .4, -.1, -.8 + j * .94, NC); box(30, .1, 6, 0x5a5a74, 0, -.14, 1, NC);
  for (const x of [-1.28, 0, 1.28]) { const h = x ? .42 : .7; box(1.12, h, .95, 0xb98a5c, x, 0, 0); for (const y of [0, h - .1]) box(1.16, .1, 1, 0x8d6748, x, y, 0); for (const q of [-.53, .53]) box(.1, h, 1, 0x9a7350, x + q, 0, 0); }
  box(1.5, 1.1, .1, 0x5d4236, 0, 2.55, -1.12, NC); box(1.3, .92, .1, flat(warm ? 0xffd68a : 0xf6c878), 0, 2.64, -1.06, NC); box(.07, .92, .12, 0x5d4236, 0, 2.64, -1.04, NC); box(1.3, .06, .12, 0x5d4236, 0, 3.06, -1.04, NC); box(1.8, .1, .3, 0xa0665c, 0, 2.45, -1.05);
  for (const x of [-1.6, 1.6]) { box(.05, .3, .05, INKY, x, 3.1, -.85); T.at(x, -.8, .22); cyl(.2, .2, .4, flat(0xffb84e, .22), 0, 2.66, 0, NC); cyl(.22, .22, .06, 0xc9483c, 0, 3.05, 0); cyl(.22, .22, .06, 0xc9483c, 0, 2.62, 0); T.at(0, 0); }
  T.done(); return { scene };
}
