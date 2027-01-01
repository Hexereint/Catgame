/* street.js: the main street and the alley where a stray hides, built in code. A new building is one line in LOTS, one in TOWN and a drawing in make */
/* the main street, left to right, seen from the front. Widths are in the same unit as people: a grown-up is 1 tall */
const LOTS = [
  ['house', 3.4, { n: 4, c: 0x9a6a58, trim: 0xd9c6b4, roof: 'flat', rc: 0x6b4a42 }],
  ['stray', 4.8],
  ['house', 3.2, { n: 3, c: 0xc99a6a, trim: 0xf3e6d2, roof: 'tile', rc: 0x8e523b, shut: 0x5f7f78 }],
  ['house', 3.0, { n: 2, c: 0xdfd6c6, trim: 0xffffff, roof: 'tile', rc: 0x6c6f80, door: 0x3f6f8c }],
  ['vet', 5.0],
  ['furn', 4.6],
  ['house', 2.8, { n: 3, c: 0xa8b7a0, trim: 0xf6f1e6, roof: 'flat', rc: 0x6d7a68, door: 0x7a4a34 }],
  ['house', 2.8, { n: 2, c: 0xc9857a, trim: 0xf6f1e6, roof: 'gable', rc: 0x6b4a52, door: 0x4a5a72 }],
  ['adopt', 6.0],
  ['road', 4.4],
  ['shop', 4.8],
  ['house', 4.0, { n: 4, c: 0xa8654a, trim: 0xe9dccb, roof: 'flat', rc: 0x7a4a34, balcony: 1, door: 0x3a4a44 }],
  ['boutique', 4.4],
  ['house', 3.0, { n: 3, c: 0xe3cfa6, trim: 0xffffff, roof: 'tile', rc: 0x9c5b42, shut: 0x7a4a34 }],
  ['arcade', 4.4],
  ['house', 2.8, { n: 2, c: 0xd9c2a0, trim: 0xffffff, roof: 'tile', rc: 0x6c6f80, door: 0x55804f }],
  ['groom', 4.2],
  ['house', 2.8, { n: 2, c: 0x9fb3bd, trim: 0xffffff, roof: 'gable', rc: 0x55606e, door: 0xb9523b }],
  ['house', 3.0, { n: 3, c: 0xd8b79a, trim: 0xf6f1e6, roof: 'tile', rc: 0x7a5a5c, door: 0x55804f }],
  ['park', 5.4],
  ['cafe', 5.6],
  ['house', 3.0, { n: 2, c: 0xb9c0a6, trim: 0xffffff, roof: 'tile', rc: 0x8e523b, door: 0x8d5a4a }],
  ['house', 3.4, { n: 4, c: 0xb08a78, trim: 0xefe3d2, roof: 'flat', rc: 0x6b4a42, shut: 0x6b5a72 }]
];
const TOWN = { stray: { name: 'Cat alley', h: 4.7 }, vet: { name: 'Vet', h: 4.2 }, adopt: { name: 'Adoption', h: 4 }, shop: { name: 'Pet shop', h: 4.6 }, boutique: { name: 'Boutique', h: 4.2 }, furn: { name: 'Furniture', h: 4 }, arcade: { name: 'Capsules', h: 4.2 }, groom: { name: 'Groomer', h: 4.2 }, cafe: { name: 'Cat cafe', h: 4.4 } };
let STREET = 0; for (const l of LOTS) { l[3] = STREET + l[1] / 2; if (TOWN[l[0]]) Object.assign(TOWN[l[0]], { x: l[3], w: l[1], z: 0 }); STREET += l[1]; }
const TOWN_ID = { vet: .1, adopt: .14, shop: .18, groom: .22, cafe: .26, stray: .3, furn: .12, arcade: .2, boutique: .24 }, SIGN = .34, TOWN_TILT = .31;

function buildTown(scene) {
  const T = builder(scene, 18), { box, cyl, ball, cut, put, at } = T, S = { id: SIGN };
  const glass = flat(0x8fc3e0), dusk = flat(0x7fb0cf), glowRed = flat(0xd9503f), glowWhite = flat(0xd6eef6), lampM = flat(0xfbf2e4), white = 0xfbf2e4, wood = 0x8d5a4a, ink = 0x4a3328, L = -14, E = STREET + 14;
  const pick = (a, i, j = 0, k = 7) => a[Math.floor(hash3(i, j, k) * a.length)];

  /* sky, and the city behind the street: four rows of blocks, paler the further away they are */
  const sky = [flat(0x9fd0f0), flat(0xb4dcf2), flat(0xcfe8f0)], puff = flat(0xf4f8f6), HAZE = new THREE.Color(0xb9d3e0), road = TOWN.shop.x - 4.6;
  [[70, 0], [19.5, .1], [14.5, .2]].forEach(([y, z], i) => box(E - L + 40, y + 20, .02, sky[i], STREET / 2, -20, -31 + z, NC));
  for (const [x, y, s] of [[5, 21.6, 1.3], [17, 20.4, .9], [38, 21, 1.2], [47, 22.6, 1], [57, 20.6, 1.25], [68, 22, 1]]) { for (const [a, b, r] of [[0, 0, 1], [1.2, -.2, .75], [-1.2, -.25, .7], [2.1, -.45, .42], [-2, -.45, .4]]) put(new THREE.CircleGeometry(r * s, 18), puff, x + a * s, y + b * s, -30.6, NC); box(4.9 * s, .5 * s, .01, puff, x, y - .86 * s, -30.6, NC); }
  const far = (c, k) => new THREE.Color(c).lerp(HAZE, k).getHex(), CITY = [0xcdb8a2, 0xb59a8c, 0xa9adb8, 0xd8cdbd, 0x9c8f96, 0xb8b9a8, 0xa27f72], panes = [];
  box(E - L, .1, 27, 0x9a96a0, STREET / 2, -.14, -16.8, NC);
  const block = (x, w, z, h, k, i, P) => { // one city building, with its windows and what stands on its roof
    const kind = Math.floor(hash3(i, z, 8) * 4), c = far(pick(CITY, i, z), k), lite = far(0xe9e0d4, k), dk = far(0x5f5a68, k * .9), C = { cast: k < .4 }, pane = (a, b, u, v, m) => put(new THREE.PlaneGeometry(u, v), m, a, b, z + .03, NC);
    box(w, h, 3.4, c, x, 0, z - 1.7, C); box(w, .22, .16, lite, x, h, z - .08, NC); for (const q of [-1, 1]) box(.12, .22, 3.3, lite, x + q * (w / 2 - .06), h, z - 1.7, NC); box(w - .3, .04, 3.1, far(0x8f8b94, k), x, h, z - 1.7, NC);
    const lights = (a, b) => hash3(Math.round(a * 7), Math.round(b * 7), 5) > .52 ? P[0] : P[1];
    if (kind === 1) for (let y = 1.2; y < h - .7; y += 1.05) { const n = Math.max(2, Math.round(w / 1.3)); for (let q = 0; q < n; q++) pane(x - w / 2 + .2 + (w - .4) / n * (q + .5), y + .2, (w - .4) / n - .06, .46, lights(x + q, y)); } // office floors
    else if (kind === 2) { const n = Math.round((w - .3) / .72); for (let q = 0; q < n; q++) { const a = x - w / 2 + .15 + (w - .3) / n * (q + .5); for (let y = 1; y < h - .8; y += .95) pane(a, y + .3, .32, .72, lights(a, y)); } }
    else { const n = Math.max(2, Math.round((w - .2) / .66)); for (let q = 0; q < n; q++) for (let y = 1; y < h - .6; y += .86) { const a = x - w / 2 + .1 + (w - .2) / n * (q + .5); pane(a, y + .22, .34, .42, lights(a, y)); } if (kind === 3 && k < .5) for (let y = 1; y < h - 1; y += .86) box(w * .46, .2, .3, lite, x + w * .2, y - .1, z + .15, NC); } // flats, some with balconies
    const r = hash3(i, z, 11), a = x - w * .22, b = x + w * .24; if (r < .3) { for (const q of [-.3, .3]) box(.08, .5, .08, dk, a + q, h, z - 1.4, NC); cyl(.44, .44, .72, far(0xa8785c, k), a, h + .45, z - 1.4, { cast: false, seg: 10 }); put(new THREE.CylinderGeometry(0, .5, .34, 10), dk, a, h + 1.34, z - 1.4, NC); } else if (r < .55) { box(.95, .75, 1.1, c, a, h, z - 1.5, NC); box(1.05, .1, 1.2, lite, a, h + .75, z - 1.5, NC); } else if (r < .72 && w > 2.6) box(w * .62, Math.min(1.6, h * .22), 2, c, x, h, z - 1.8, NC); else for (let q = 0; q < 3; q++) ball(.32, far(0x6f9a62, k), a + q * .42, h + .3, z - 1, NC);
    if (hash3(i, z, 12) > .45) { box(.6, .36, .5, far(0xc9ccd0, k), b, h, z - 1, NC); box(.4, .2, .04, dk, b, h + .08, z - .74, NC); } if (hash3(i, z, 13) > .66) { box(.1, 1.7, .1, dk, b + .3, h, z - 2, NC); box(.6, .1, .1, dk, b + .3, h + 1.1, z - 2, NC); }
  };
  const tower = z => { const x = TOWN.adopt.x + 1.1, k = .42, a = far(0xd8604e, k), b = far(0xf4ece0, k); let y = 0, w = 3.6; for (let i = 0; i < 8; i++) { const h = 2.7 - i * .14, n = w * .78, c = i % 2 ? b : a; for (const q of [-1, 1]) box(.3, Math.hypot(h, (w - n) / 2), .3, c, x + q * (w + n) / 4, y, z, { rz: q * Math.atan2((w - n) / 2, h), cast: false }); box(n, .2, .3, c, x, y + h - .1, z, NC); for (const q of [-1, 1]) if (i < 6) box(.16, Math.hypot(h, w * .86), .16, c, x, y + h / 2 - Math.hypot(h, w * .86) / 2, z, { rz: q * Math.atan2(w * .86, h), cast: false }); y += h; w = n; if (i === 4) { box(w + 1, .6, 1.2, b, x, y - .1, z, NC); box(w + 1.1, .14, 1.3, a, x, y + .5, z, NC); } } box(.2, 2.6, .2, a, x, y - .2, z, NC); }; // the city's radio tower
  const city = () => [[-25.5, .8, 9, 18.5, 2.4, 2.6, 0], [-18.8, .6, 8, 16.5, 2.4, 2.2, 0], [-12.2, .4, 6, 11.5, 2.6, 2, 1.9], [-6.2, .2, 4.6, 7.6, 2.6, 1.8, 2.3]].forEach(([z, k, h0, h1, w0, wr, gap], n) => {
    const P = [flat(0), flat(0)]; panes.push([P[0], P[1], k]);
    for (let x = L - n * .7, i = n * 40; x < E; i++) { let w = w0 + hash3(i, n, 1) * wr; if (gap && x < road - gap && x + w > road - gap) w = road - gap - x; if (gap && x >= road - gap - .01 && x < road + gap) { x = road + gap; continue; } if (w < 1) { x += w; continue; } const t = hash3(i, n, 2); block(x + w / 2, w - .02, z - hash3(i, n, 3) * .5, h0 + t * t * (h1 - h0), k, i, P); x += w; }
    if (n === 0) tower(-22);
  });

  /* the street itself */
  const slab = [0xd3c9bd, 0xccc1b5, 0xd8cfc4], walkZ = (z0, z1, step) => { for (let x = L, i = 0; x < E; x += 1.1, i++) for (let z = z0, j = 0; z < z1 - .01; z += step, j++) box(1.1, .12, step, pick(slab, i, j, z0 * 3 + 1), x + .55, -.12, z + step / 2, NC); };
  walkZ(-3.3, 3, 1.05); box(E - L, .14, .16, 0xeae2d6, STREET / 2, -.13, 3.02, NC); box(E - L, .06, 3.9, 0x8d8a94, STREET / 2, -.24, 4.95, NC); box(E - L, .14, .16, 0xeae2d6, STREET / 2, -.13, 6.88, NC); walkZ(6.9, 8.7, .9);
  for (let x = L; x < E; x += 2.2) box(1.1, .02, .16, 0xe8dcc0, x, -.18, 4.95, NC);
  box(3.1, .1, 21, 0x8d8a94, road, -.08, -7.4, NC); for (const q of [-1, 1]) box(.75, .12, 21, slab[0], road + q * 1.85, -.08, -7.4, NC); for (let i = 0; i < 10; i++) box(.14, .03, 1.1, 0xe8dcc0, road, .02, 1.4 - i * 1.9, NC); // the side road runs on into the city
  for (let i = 0; i < 6; i++) box(.34, .03, 3.6, white, road - 1.45 + i * .58, -.18, 4.95, NC); // crossing
  /* a green edge on the near side, where the names stand */
  for (let i = L; i < E; i += 2) for (let j = 0; j < 28; j++) { box(2, .05, 2, [0x8fb36c, 0x8bb069][(i / 2 + j) & 1], i + 1, -.08, 9.7 + j * 2, NC); }
  box(E - L, .36, .34, 0x6b9a5a, STREET / 2, 0, 9.0); box(E - L, .1, .36, 0x7fab66, STREET / 2, .33, 9.0, NC);
  for (let i = 0; i < 150; i++) { const x = L + hash3(i, 1, 3) * (E - L), z = 10 + hash3(i, 2, 3) * 20; box(.07, .16, .07, 0x6f9554, x, 0, z, NC); if (i % 3 === 0) box(.14, .16, .14, pick([0xf7d774, 0xf7a8b4, white], i), x + .3, 0, z + .3, NC); }

  /* parts for house fronts. Everything faces the street; the front wall stands at z = 0 */
  const win = (x, y, w, h, o = {}) => { const f = o.f || white; box(w + .16, h + .16, .06, f, x, y - .08, .02); box(w, h, .1, o.g || (hash3(Math.round(x * 9 + (o.k || 0)), Math.round(y * 9), 3) > .42 ? glass : dusk), x, y, .02, NC); if (w > .34) box(.06, h, .12, f, x, y, .02, NC); if (h > .7) box(w, .06, .12, f, x, y + h * .56, .02, NC); box(w + .28, .08, .16, o.sill || f, x, y - .14, .07); };
  const door = (x, w, h, c, o = {}) => { box(w + .22, h + .12, .06, o.f || white, x, 0, .03); box(w, h, .1, c, x, 0, .03); if (o.glass) box(w - .2, h - .36, .12, glass, x, .24, .03, NC); else { box(w - .22, .3, .12, glass, x, h - .42, .03, NC); } ball(.05, 0xf0c25a, x + w * .32, h * .48, .1); box(w + .4, .1, .4, 0xb7aca2, x, 0, .2); };
  const awning = (x, y, w, a, b, n, deep = .8) => { for (let i = 0; i < n; i++) { const c = i % 2 ? a : b, q = x - w / 2 + w / n * (i + .5); box(w / n, .08, deep, c, q, y, deep / 2, { rx: .5 }); box(w / n, .2, .06, c, q, y - .34, deep - .1); } };
  const pot = (x, z, c = 0xd77b57, leaf = 0x6b9a5a, s = 1) => { cyl(.19 * s, .14 * s, .3 * s, c, x, 0, z); ball(.27 * s, leaf, x, .5 * s, z); };
  const tileRoof = (x, y, w, h, c, d = 1.5) => { const a = Math.atan2(h, d), n = Math.hypot(h, d); box(w + .3, .14, n + .12, c, x, y + h / 2 - .07, -d / 2 + .1, { rx: a }); const dark = new THREE.Color(c).multiplyScalar(.86).getHex(); for (let i = 1; i < 4; i++) box(w + .3, .05, .07, dark, x, y + h * i / 4, -d * i / 4 + .17, { rx: a, cast: false }); box(w + .36, .14, .2, dark, x, y + h, -d + .1); box(w + .3, .1, .12, white, x, y - .1, .16); };
  const stack = (x, y) => { box(.5, .8, .4, 0xa8654a, x, y, -1.6); box(.6, .1, .5, 0xc4b6a8, x, y + .78, -1.6); for (const q of [-.13, .13]) cyl(.07, .08, .2, 0xc9705c, x + q, y + .86, -1.6); };
  const lit = c => { const q = new THREE.Color(c); return new THREE.Color(Math.min(1, q.r * 1.1), Math.min(1, q.g * 1.1), Math.min(1, q.b * 1.1)).getHex(); };
  const tree = (x, z, s = 1, c = 0x6b9a5a, y = 0) => { cyl(.09 * s, .13 * s, 1.1 * s, wood, x, y, z); ball(.72 * s, c, x, y + 1.6 * s, z); ball(.52 * s, lit(c), x - .2 * s, y + 2.05 * s, z + .16 * s); ball(.46 * s, c, x + .5 * s, y + 1.4 * s, z + .1); };
  const iron = 0x5a5f72, lamp = (x, z) => { const o = { id: ROOM_ID, cast: false }; box(.1, 2.1, .1, iron, x, 0, z, o); box(.24, .2, .24, iron, x, 0, z, o); box(.3, .4, .3, lampM, x, 2.1, z, o); box(.42, .1, .42, iron, x, 2.5, z, o); };
  const bench = (x, z) => { box(1.3, .08, .36, 0xc99a62, x, .34, z); box(1.3, .3, .06, 0xc99a62, x, .48, z - .18); for (const q of [-.5, .5]) box(.08, .34, .3, ink, x + q, 0, z); };

  const house = (w, o, i) => { // an ordinary neighbour
    const F = 1.45, H = o.n * F + .15, bays = w > 3.7 ? 4 : w > 3.1 ? 3 : 2, step = (w - .5) / bays, dx = b => -w / 2 + .25 + step * (b + .5), dark = new THREE.Color(o.c).multiplyScalar(.84).getHex(), at0 = i % 2 ? 0 : bays - 1;
    box(w - .06, H, 3, o.c, 0, 0, -1.5); box(w - .02, .34, .1, dark, 0, 0, 0); for (let f = 1; f < o.n; f++) box(w - .02, .08, .1, o.trim, 0, f * F + .08, .01);
    for (let f = 0; f < o.n; f++) for (let b = 0; b < bays; b++) { const x = dx(b), y = f * F + .48; if (!f && b === at0) { door(x, .6, 1.15, o.door || 0x6b4a52, { f: o.trim }); continue; } win(x, y, .46, f ? .74 : .66, { f: o.trim, k: i }); if (o.shut && f) for (const q of [-1, 1]) box(.17, .78, .08, o.shut, x + q * .4, y - .02, .03); if (f === 1 && (i + b) % 3 === 0) { box(.66, .14, .2, 0x8d5a4a, x, y - .22, .16); for (const q of [-.2, 0, .2]) box(.16, .16, .14, pick([0xe4576b, 0xf0c25a, 0xf7a8b4], i, b), x + q, y - .1, .2, NC); } }
    if (o.balcony) for (let f = 2; f < o.n; f++) { box(1.9, .1, .6, 0xc4b6a8, 0, f * F + .24, .3); for (let q = 0; q < 8; q++) box(.05, .42, .05, ink, -.9 + q * .257, f * F + .34, .56); box(1.9, .06, .06, ink, 0, f * F + .74, .56); }
    if (o.roof === 'flat') { box(w + .12, .22, .5, o.trim, 0, H, -.1); box(w - .06, .3, 2.8, o.rc, 0, H + .12, -1.5); } else if (o.roof === 'tile') tileRoof(0, H + .1, w - .1, 1.05, o.rc);
    else { cut([[-w / 2 + .05, 0], [w / 2 - .05, 0], [0, 1.35]], 2.9, o.c, 0, H, -2.9); const a = Math.atan2(1.35, w / 2), n = Math.hypot(1.35, w / 2) + .3; for (const q of [-1, 1]) box(n, .15, 3.2, o.rc, q * (w / 4 + .04), H + .66, -1.4, { rz: -q * a }); win(0, H + .28, .4, .46, { f: o.trim, k: i }); }
    stack(o.roof === 'gable' ? w * .3 : (i % 2 ? w * .28 : -w * .28), H + (o.roof === 'flat' ? .3 : o.roof === 'gable' ? .3 : .75)); if (i % 3 === 1) pot(i % 2 ? w * .3 : -w * .3, .4);
  };

  const make = {
    vet(w) { // white clinic, teal trim, red cross over the doors
      const t = 0x5aa39b, W = w - .4; box(W, 3.05, 3, 0xf3eee7, 0, 0, -1.5); box(W + .04, .42, .1, t, 0, 0, 0); box(W + .04, .16, .12, t, 0, 1.62, 0); box(W + .2, .26, .5, t, 0, 3.05, -.12); box(W, .2, 2.8, 0xcfdcd8, 0, 3.2, -1.5);
      door(0, 1.3, 1.36, t, { glass: 1 }); box(.08, 1.3, .16, white, 0, 0, .04, NC); box(1.9, .12, .8, t, 0, 1.5, .4); for (const q of [-.85, .85]) cyl(.04, .04, 1.5, white, q, 0, .74); for (const q of [-1.55, 1.55]) win(q, .58, .92, .84, { f: white, g: glass, sill: t });
      for (const q of [-1.7, 1.7]) win(q, 1.98, .68, .74, { f: white }); box(1.5, 1.5, .16, white, 0, 2.02, .12, S); box(.4, 1.14, .22, 0xe0483f, 0, 2.2, .14, S); box(1.14, .4, .22, 0xe0483f, 0, 2.57, .14, S); for (const q of [-1.35, 1.35]) pot(q, .7, t); box(.8, .4, .7, 0xb9c7c4, 1.4, 3.4, -1.2); },
    adopt(w) { // yellow cottage, heart in the gable, white fence
      const W = 3.7, y = 0xf4d58d, r = 0xd4674a; box(W, 1.75, 3, y, 0, 0, -1.5); box(W + .04, .28, .1, 0xc9a066, 0, 0, 0); cut([[-W / 2, 0], [W / 2, 0], [0, 1.95]], 2.9, y, 0, 1.75, -2.9); const a = Math.atan2(1.95, W / 2), n = Math.hypot(1.95, W / 2) + .42; for (const q of [-1, 1]) { box(n, .2, 3.4, r, q * (W / 4 + .07), 1.75 + .94, -1.35, { rz: -q * a }); box(n, .12, .1, white, q * (W / 4 + .05), 1.75 + .84, .32, { rz: -q * a }); }
      door(0, .76, 1.24, 0x7d8f6a); for (const q of [-1.18, 1.18]) win(q, .56, .84, .72, { f: white, g: glass, sill: r }); cut(heart(.92), .16, 0xe4576b, 0, 2.52, .06, S); cut(heart(.5), .2, 0xf7a8b4, -.06, 2.56, .07, S);
      for (const q of [-1, 1]) { for (let i = 0; i < 7; i++) box(.12, .56, .07, white, q * (.85 + i * .34), 0, 1.5); box(2.3, .08, .05, white, q * 1.87, .36, 1.46); box(2.1, .05, 1.3, 0x8fb36c, q * 1.9, 0, .8, NC); for (let i = 0; i < 4; i++) { ball(.17, 0x6b9a5a, q * (1 + i * .5), .12, .5); box(.13, .13, .13, [0xe4576b, 0xf7d774, white][i % 3], q * (1 + i * .5), .24, .58, NC); } }
      tree(-2.6, -.9, .9); tree(2.62, -1.1, .8, 0xe8a8b4); },
    shop(w) { // blue shop, big window of goods, yellow awning, a fish on the sign
      const b = 0x5b8db0, d = 0x3f6f8c, W = w - .2; box(W, 3.2, 3, b, 0, 0, -1.5); box(W + .04, .4, .1, d, 0, 0, 0); tileRoof(0, 3.3, W - .1, 1, d);
      box(2.86, 1.14, .08, white, -.66, .36, .02); box(2.7, .98, .1, glass, -.66, .44, .03, NC); box(2.7, .07, .14, 0xc99a62, -.66, .44, .06, NC); for (const [q, c, h] of [[-1.76, 0xe4576b, .42], [-1.38, 0xf0c25a, .3], [-1, 0x79ad6c, .46], [-.6, 0xe4576b, .28], [-.2, 0xf09a4c, .44], [.22, 0xf0c25a, .32]]) box(.27, h, .08, c, q, .5, .09, NC); box(.08, .98, .14, white, -.66, .44, .04, NC);
      door(1.48, .78, 1.3, 0xe4576b, { glass: 1 }); awning(0, 1.86, W + .1, 0xf0c25a, white, 11, .86); for (const q of [-1.72, 1.72]) win(q, 2.24, .56, .72, { f: white }); box(2.3, 1.12, .14, white, 0, 2.12, .1, S); cut(oval(.62, .33), .14, 0xf09a4c, .12, 2.68, .16, S); cut([[-.4, 0], [-.92, .34], [-.8, 0], [-.92, -.34]], .13, 0xe07f38, .1, 2.68, .16, S); box(.12, .12, .18, 0x3a2430, .48, 2.7, .2, S);
      box(.9, .42, .56, 0xc99a62, -1.6, 0, .9); for (const [x, c] of [[-1.85, 0xe4576b], [-1.6, 0xf0c25a], [-1.35, 0x7fb0a0]]) ball(.17, c, x, .46, .9); for (const q of [.42, .82]) { box(.36, .56, .28, 0xf6ead2, q, 0, .62); box(.38, .2, .3, 0xe4576b, q, .18, .62); } },
    boutique(w) { // the cat boutique: cream and wine red, a big bow on the sign, a cat in a dress in the window
      const c = 0xf6e6d4, d = 0xa63d5c, g = 0xf0c25a, W = w - .24; box(W, 3.0, 3, c, 0, 0, -1.5); box(W + .04, .4, .1, d, 0, 0, 0); box(W + .2, .22, .5, d, 0, 3.0, -.1); box(W + .24, .07, .54, g, 0, 3.2, -.1); box(W, .26, 2.8, 0x8a344e, 0, 3.12, -1.5); for (const q of [-1, 1]) box(.16, 2.6, .12, d, q * (W / 2 - .1), .4, .02);
      box(2.5, 1.26, .08, g, -.66, .38, .02); box(2.36, 1.12, .1, glass, -.66, .45, .03, NC); box(2.36, .08, .16, 0xc99a62, -.66, .45, .07, NC);
      box(.44, .5, .1, 0xb3263f, -1.3, .62, .1, NC); box(.5, .07, .11, white, -1.3, .6, .1, NC); ball(.17, 0xd98d4a, -1.3, 1.24, .06, NC); for (const q of [-1, 1]) cut([[-.07, 0], [.07, 0], [0, .15]], .08, 0xd98d4a, -1.3 + q * .1, 1.34, .08, NC); box(.24, .08, .1, g, -1.3, 1.4, .1, NC);
      cyl(.03, .03, .34, white, -.62, .53, .08, NC); cyl(.2, .2, .04, 0x4a3b66, -.62, .86, .08, NC); cut([[-.12, 0], [.12, 0], [0, .36]], .08, 0x4a3b66, -.62, .88, .06, NC); for (const q of [-1, 1]) cut([[0, 0], [q * .24, .13], [q * .24, -.13]], .07, 0x5aa39b, .06, .86, .08, NC); box(.09, .13, .1, 0x3f8a8c, .06, .8, .09, NC);
      door(1.36, .76, 1.3, d, { glass: 1, f: g }); awning(0, 1.84, W + .06, d, white, 11, .8); for (const q of [-1.6, 1.6]) win(q, 2.2, .5, .6, { f: d });
      box(1.9, 1.0, .14, white, 0, 2.08, .1, S); for (const q of [-1, 1]) cut([[0, 0], [q * .68, .34], [q * .68, -.34]], .14, 0xe4576b, 0, 2.58, .16, S); for (const q of [-1, 1]) cut([[0, 0], [q * .1, -.42], [q * .38, -.36]], .12, 0xc23a50, 0, 2.58, .15, S); box(.24, .3, .2, 0xc23a50, 0, 2.43, .18, S);
      pot(-1.86, .6, d, 0xf2b6c4); pot(1.98, .62, d, 0xf2b6c4); },
    furn(w) { // the furniture shop: green, a sofa and a lamp in the window, and no sign
      const c = 0x6f9a7c, d = 0x44705a, W = w - .3, plum = 0x9a5a78; box(W, 2.95, 3, c, 0, 0, -1.5); box(W + .04, .4, .1, d, 0, 0, 0); box(W + .2, .24, .5, d, 0, 2.95, -.1); box(W, .24, 2.8, 0x5a7f68, 0, 3.1, -1.5);
      box(2.7, 1.3, .08, white, -.6, .34, .02); box(2.54, 1.14, .1, glass, -.6, .42, .03, NC); box(2.54, .08, .16, 0xc99a62, -.6, .42, .07, NC); box(1.2, .24, .1, plum, -.85, .56, .1, NC); box(1.2, .3, .08, 0xb06f8e, -.85, .78, .09, NC); for (const q of [-1, 1]) box(.16, .42, .11, plum, -.85 + q * .6, .56, .11, NC); box(.05, .66, .06, ink, .3, .5, .1, NC); box(.34, .28, .1, 0xf7dfae, .3, 1.12, .1, NC); box(.24, .04, .08, ink, .3, .5, .1, NC);
      door(1.42, .78, 1.3, plum, { glass: 1 }); awning(0, 1.86, W + .06, plum, white, 11, .8); for (const q of [-1.4, 0, 1.4]) win(q, 2.16, .6, .6, { f: white }); pot(-1.95, .6, plum); pot(1.98, .6, plum); },
    arcade(w) { // the capsule arcade: sand and teal, coloured balls along the front, two small machines outside
      const c = 0xf0cf8a, d = 0x3f8a8c, W = w - .3, B = [0xe4576b, 0xf0c25a, 0x5aa39b, 0x8d74a8, 0xf7a8b4, 0x4c80a0]; box(W, 3.05, 3, c, 0, 0, -1.5); box(W + .04, .42, .1, d, 0, 0, 0); box(W + .2, .24, .5, d, 0, 3.05, -.1); box(W, .24, 2.8, 0xcbb27a, 0, 3.2, -1.5); for (let i = 0; i < 9; i++) ball(.13, B[i % 6], -1.8 + i * .45, 3.0, .24, S);
      door(0, 1.1, 1.36, d, { glass: 1 }); awning(0, 1.74, W + .06, 0xe4576b, white, 11, .7); for (const q of [-1.45, 1.45]) win(q, 2.1, .62, .62, { f: white });
      put(new THREE.SphereGeometry(.42, 18, 12), 0xe4576b, 0, 2.5, .16, S); box(.86, .12, .6, white, 0, 2.44, .2, S); put(new THREE.SphereGeometry(.4, 18, 12, 0, 6.3, 1.57, 1.57), white, 0, 2.48, .18, S);
      for (const [q, m] of [[-1.45, 0x5a4f9a], [1.45, 0xe08a3c]]) { box(.62, .62, .5, m, q, 0, .5); box(.58, .5, .46, 0xcfeaf0, q, .64, .5); for (let i = 0; i < 6; i++) ball(.09, B[(i * 5 + (q > 0)) % 6], q - .18 + (i % 3) * .18, .74 + Math.floor(i / 3) * .16, .7, NC); box(.66, .12, .54, m, q, 1.14, .5); cyl(.1, .1, .06, white, q, .3, .76, { rx: Math.PI / 2 }); } },
    groom(w) { // pink parlour, lilac roof, striped pole, a comb on the sign
      const p = 0xf0a6b4, v = 0x8d74a8, W = w - .3; box(W, 2.95, 3, p, 0, 0, -1.5); box(W + .04, .42, .1, 0xfbe3e2, 0, 0, 0); box(W + .16, .18, .4, white, 0, 2.95, 0); box(W - .1, 1.05, .2, v, 0, 3.05, -.3, { rx: -.3 }); box(W - .5, .14, .8, 0xa48bbd, 0, 3.98, -.8); for (const q of [-1, 1]) { box(.62, .74, .5, white, q * 1.0, 3.12, -.1); box(.4, .5, .54, glass, q * 1.0, 3.22, -.1, NC); box(.76, .1, .64, v, q * 1.0, 3.84, -.08); }
      win(-.72, .56, 1.5, .86, { f: white, g: glass, sill: v }); door(1.0, .72, 1.28, v, { glass: 1 }); awning(-.72, 1.78, 1.9, v, white, 7, .7);
      box(2.5, .86, .14, white, 0, 1.96, .1, S); box(1.9, .24, .16, 0xf0c25a, 0, 2.44, .16, S); for (let i = 0; i < 8; i++) box(.13, .34, .15, 0xf0c25a, -.88 + i * .252, 2.12, .16, S);
      for (let i = 0; i < 8; i++) cyl(.12, .12, .13, [0xe4576b, white, 0x4c80a0, white][i % 4], 1.66, .42 + i * .13, .28, S); cyl(.16, .16, .1, 0xf0c25a, 1.66, .32, .28, S); ball(.16, 0xf0c25a, 1.66, 1.54, .28, S); pot(-1.6, .55, v, 0xf2b6c4); },
    cafe(w) { // brick below, cream above, red awning, a cup on the sign, tables outside
      const W = w - .2, br = 0xa8654a; box(W, 1.7, 3, br, 0, 0, -1.5); for (let i = 0; i < 6; i++) box(W + .02, .04, .06, 0x8e523b, 0, .2 + i * .25, 0, NC); box(W, 1.6, 3, 0xf6e2c4, 0, 1.7, -1.5); box(W + .2, .22, .5, 0x7a4a34, 0, 3.3, -.1); box(W, .3, 2.7, 0x9c6a50, 0, 3.42, -1.5); stack(2, 3.6);
      for (const q of [-1.72, 1.72]) win(q, .42, 1.5, .98, { f: 0x7a4a34, g: glass, sill: 0x7a4a34 }); door(0, .9, 1.36, 0x7a4a34, { glass: 1, f: 0xf6e2c4 }); awning(0, 1.96, W + .1, 0xe4576b, white, 13, .95); for (const q of [-2.05, 2.05]) win(q, 2.32, .62, .74, { f: 0x7a4a34 });
      cyl(.88, .88, .14, 0x7a4a34, 0, 2.9, .18, { ...S, rx: Math.PI / 2, seg: 26 }); cyl(.76, .76, .16, white, 0, 2.9, .2, { ...S, rx: Math.PI / 2, seg: 26 }); cut([[-.4, .22], [.3, .22], [.22, -.3], [-.32, -.3]], .1, 0xe4576b, -.02, 3, .26, S); box(.7, .1, .12, 0x7a4a34, -.07, 3.15, .32, S); for (const [a, b, c, e] of [[.36, 3.1, .22, .09], [.36, 2.86, .22, .09], [.46, 2.9, .09, .26]]) box(c, e, .1, 0xe4576b, a, b, .3, S); box(.86, .08, .1, 0xb98a55, -.05, 2.6, .3, S); 
      for (const [x, c] of [[-1.75, 0xe4576b], [1.75, 0x4c80a0]]) { cyl(.5, .5, .07, 0xc99a62, x, .56, 1.6, { seg: 18 }); cyl(.05, .05, 1.8, wood, x, 0, 1.6); cyl(.26, .3, .05, wood, x, 0, 1.6); cyl(.03, 1.02, .42, c, x, 1.62, 1.6, { seg: 10 }); ball(.07, white, x, 2.08, 1.6); for (const q of [-.78, .78]) { cyl(.2, .2, .08, 0xf0c25a, x + q, .34, 1.6); cyl(.04, .04, .34, wood, x + q, 0, 1.6); } } box(.56, .74, .07, 0x4a3a40, 0.86, .02, 1.2, { rx: -.2 }); box(.4, .07, .09, white, .86, .5, 1.14, { rx: -.2 }); },
    stray(w) { // the mouth of the cat alley: two narrow old houses, a lane running away between them, wires overhead
      const FL = { cast: false, id: ROOM_ID }, dark = 0x6b4a3a, plank = 0x7f5a46, tile = 0x55606e, cx = TOWN.stray.x, O = 1.12, F = 3.2, EY = 1.15;
      T.warp = (x, y, z) => { const s = F / (F - z); return [cx + .12 + (x - cx - .12) * s, EY + (y - EY) * s, -F * (1 - s) * .9]; };
      for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) box(O / 2 - .02, .1, .98, pick([0xb3a89c, 0xa89d92, 0xbdb2a6], i, j), -O + O / 2 * (i + .5), -.08, .6 - j, FL);
      for (const [q, z0, z1, h, c, x] of [[-1, 0, 3, 3.5, 0x8a6a56, O], [-1, 3, 7, 4.6, 0xc9bba8, O - .1], [-1, 7, 12, 3.4, 0x7f6a62, O], [1, 0, 2.4, 4, 0xb9a48e, O], [1, 2.4, 6, 3.2, 0x7a5a4a, O - .1], [1, 6, 12, 4.6, 0xa9a5a8, O]]) { box(1, h, z1 - z0, c, q * (x + .5), 0, -(z0 + z1) / 2, FL); box(1.5, .1, z1 - z0, tile, q * (x + .5), h, -(z0 + z1) / 2, FL); box(.06, .7, .8, dusk, q * x, 1.9, -(z0 + z1) / 2, FL); box(.06, 1.3, .8, dark, q * x, 0, -(z0 + z1) / 2, FL); }
      for (const [x, y, z] of [[-.72, 1.75, -.9], [.7, 1.8, -1.7], [-.7, 1.8, -3.2], [.66, 1.85, -4.6]]) { box(.05, .3, .05, ink, x, y + .3, z, FL); ball(.19, glowRed, x, y + .16, z, FL); } box(2, 3, .1, 0x8f8f98, 0, 0, -12, FL); T.warp = null;
      for (const [q, h, c, n] of [[-1, 3.7, 0x8a6a56, 0], [1, 3.35, 0xcbb79c, 1]]) { const bw = w / 2 - O - .03, x = q * (O + bw / 2 + .02), v = n ? dark : 0x5d4236; box(bw, h, 2.6, c, x, 0, -1.3); box(bw + .02, .3, .1, v, x, 0, 0); for (const a of [-1, 1]) box(.09, h, .08, v, x + a * (bw / 2 - .06), 0, .02); box(bw, .1, .08, v, x, 1.7, .02); tileRoof(x, h + .05, bw - .1, .75, tile, 1.2); box(bw + .24, .1, .6, tile, x, 1.86, .26, { rx: .4 });
        box(.8, 1.34, .08, v, x, 0, .03); for (const a of [-.19, .19]) box(.32, 1.1, .1, dusk, x + a, .12, .04, NC); box(.9, .34, .06, n ? 0xb9483c : 0x3f5f8c, x, 1.2, .16); for (const a of [-.15, .15]) box(.03, .3, .08, white, x + a, 1.2, .17, NC); // cloth over the door
        box(.86, .66, .06, v, x, 2.36, .03); box(.74, .54, .1, dusk, x, 2.42, .03, NC); for (let a = -2; a < 3; a++) box(.04, .54, .13, v, x + a * .15, 2.42, .03, NC); box(.05, .16, .05, ink, x - q * .62, 1.66, .45); ball(.17, glowRed, x - q * .62, 1.5, .45, S); }
      box(2 * O + .1, .62, .12, 0xb9483c, 0, 2.86, .24, S); box(2 * O - .1, .44, .14, white, 0, 2.95, .25, S); cut([[-.24, -.16], [.24, -.16], [.27, .04], [.25, .24], [.12, .13], [-.12, .13], [-.25, .24], [-.27, .04]], .12, ink, 0, 3.15, .24, S); for (const q of [-.72, .72]) for (const [a, b] of [[0, 0], [-.13, .12], [0, .17], [.13, .12]]) box(a || b ? .09 : .2, a || b ? .09 : .14, .16, 0xb9483c, q + a, 3.05 + b, .26, S); // a cat's head and two paw prints
      const px = O - .12, grey = 0x8f8f98; cyl(.1, .12, 5.4, grey, px, 0, .5, { id: ROOM_ID }); for (let i = 0; i < 4; i++) cyl(.125, .125, .13, i % 2 ? ink : 0xf0c25a, px, .3 + i * .13, .5, { id: ROOM_ID }); box(1.1, .08, .08, ink, px, 4.9, .5); box(.8, .08, .08, ink, px, 4.5, .5); cyl(.17, .17, .42, 0x7d8088, px + .26, 3.95, .55); // the pole
      for (const [y, x, e] of [[4.94, -2.35, 3.2], [4.94, 2.35, 3.5], [4.54, -2.35, 2.9], [4.54, 2.35, 3.1], [4.94, -5.5, 5], [4.94, 6, 5]]) { let a = [px, y]; for (let i = 1; i < 9; i++) { const t = i / 8, b = [lerp(px, x, t), lerp(y, e, t) - Math.sin(t * Math.PI) * .22], m = Math.hypot(b[0] - a[0], b[1] - a[1]); box(m + .04, .06, .03, ink, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .5, { ...FL, rz: Math.atan2(b[1] - a[1], b[0] - a[0]) }); a = b; } }
      cyl(.22, .18, .55, 0x4f86b8, .46, 0, .45); cyl(.25, .25, .08, 0x3f6f9c, .46, .55, .45); box(.56, 1.25, .46, 0xe8e4e0, -O - .2, 0, .42); box(.44, .56, .5, glowWhite, -O - .2, .58, .42, NC); box(.44, .14, .5, 0xb9483c, -O - .2, .2, .42, NC); pot(O + 1.1, .5, 0x8f6f5a); },
    park(w) { // a small square, so the cafe has open space beside it
      box(w - .4, .06, 3, 0x8fb36c, 0, 0, -1.8, NC); box(w - .4, .3, .24, 0x6b9a5a, 0, 0, -3.1); tree(-1.9, -1.9, 1.25); tree(1.95, -2.1, 1.1, 0xe8a8b4); tree(.1, -4.6, 1.2, 0x5f8f58, .3); cyl(1.05, 1.15, .34, 0xc4b6a8, 0, 0, -.6, { seg: 20 }); cyl(.92, .92, .04, 0x9fdcf2, 0, .32, -.6, { ...NC, seg: 20 }); cyl(.12, .2, .9, 0xc4b6a8, 0, .3, -.6); cyl(.46, .2, .16, 0xc4b6a8, 0, 1.1, -.6); cyl(.38, .38, .03, 0x9fdcf2, 0, 1.25, -.6, NC); bench(-1.85, .3); bench(1.85, .3); },
    road() { }
  };
  LOTS.forEach(([k, w, o, x], i) => { at(x, 0, TOWN_ID[k] || ROOM_ID); k === 'house' ? house(w, o, i) : make[k](w); });
  at(0, 0); for (const [x, i] of [[-1.7, 1], [-4.9, 2], [-8, 3], [STREET + 1.7, 4], [STREET + 4.9, 5], [STREET + 8, 6]]) { at(x, 0); house(3.1, { n: 2 + i % 3, c: pick([0xc9a58a, 0xb9c0a6, 0xa9b3bd], i), trim: white, roof: i % 2 ? 'tile' : 'flat', rc: 0x7a5a5c }, i); }
  at(0, 0); { let last = -9; for (const l of LOTS) { const e = l[3] + l[1] / 2; if (e - last > 6 && l[0] !== 'cafe') { lamp(e, 2.6); last = e; } } for (const x of [9.8, 22.6, 43, 55]) tree(x, 7.9, .82, x > 40 ? 0x7aa866 : 0x6b9a5a); for (const x of [16, 36.5, 61]) bench(x, 7.6); }
  at(0, 0); T.loose(30); city(); // last, so the front row picks its colours first
  T.done(); 

  /* people: a few boxes each, a dozen pixels tall. They stroll, wait, chat and cross the road */
  const SKIN = [0xf0c8a4, 0xd9a47c, 0xa8714e, 0x7a4e38], HAIR = [0x3a2a2c, 0x6b4530, 0xc99a50, 0x9a9aa2, 0x8e3f2c], TOP = [0xe4576b, 0x4c80a0, 0xf0c25a, 0x5f9f7a, 0x8d74a8, 0xf09a4c, 0xfbf2e4, 0x3f5f6c], LEG = [0x3f4a6c, 0x5a4a44, 0x4a4a55, 0x8a7a66], people = [];
  const person = (i, o) => {
    const id = ROOM_ID, g = new THREE.Group(), body = new THREE.Group(), s = o.s || .92 + hash3(i, 3, 1) * .14, skin = pick(SKIN, i, 1), top = TOP[i % TOP.length], leg = pick(LEG, i, 4), hair = pick(HAIR, i, 5), skirt = i % 5 === 2;
    const add = (to, geo, c, x, y, z) => { const m = new THREE.Mesh(geo, toon(c, id)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; to.add(m); return m; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const limb = (x, y, w, h, c, foot) => { const p = new THREE.Group(); p.position.set(x, y, 0); add(p, B(w, h, w), c, 0, -h / 2, 0); add(p, B(w + .01, .07, foot ? w + .1 : w), foot ? 0x4a3328 : skin, 0, -h - .02, foot ? .04 : 0); body.add(p); return p; };
    const legs = [limb(-.08, .46, .13, .38, leg, 1), limb(.08, .46, .13, .38, leg, 1)], arms = [limb(-.22, .8, .1, .3, top), limb(.22, .8, .1, .3, top)];
    add(body, B(.34, .4, .24), top, 0, .63, 0); if (skirt) add(body, new THREE.CylinderGeometry(.17, .28, .32, 8), top, 0, .4, 0); add(body, new THREE.SphereGeometry(.145, 10, 8), skin, 0, .97, 0); add(body, new THREE.SphereGeometry(.16, 10, 8), hair, 0, 1.01, -.035); if (i % 4 === 1) add(body, B(.2, .3, .08), hair, 0, .88, -.12); if (i % 6 === 3) add(body, B(.2, .22, .14), 0xc99a62, .3, .3, 0);
    body.scale.setScalar(s); g.add(body); scene.add(g); people.push({ g, legs, arms, ph: i * 1.7, ...o });
  };
  const lanes = [2.05, 2.3, 2.6, 7.3, 7.9]; for (let i = 0; i < 24; i++) person(i, { x: -3 + (i * 7.31 + 3) % (STREET + 6), z: lanes[i % 5], dir: i % 2 ? 1 : -1, v: .5 + hash3(i, 8, 1) * .35, s: i % 8 === 5 ? .66 : 0 });
  const V0 = TOWN.vet.x, A0 = TOWN.adopt.x, S0 = TOWN.shop.x, C0 = TOWN.cafe.x, G0 = TOWN.groom.x;
  [[A0 - .5, 1.1, 1.2], [A0 + .3, 1.15, -1.2], [S0 - .9, .72, Math.PI], [V0 + 1.1, 1.3, .4], [G0 + .1, 1.2, .7], [G0 + .7, 1.25, -.9], [C0 - .75, .5, .1], [C0 - 6.3, 1.95, Math.PI - .5], [C0 - 5.6, 1.9, Math.PI + .6], [C0 - .97, 1.55, -1.3], [C0 + .97, 1.55, 1.3], [C0 + 2.53, 1.6, -1.3]].forEach(([x, z, yaw], i) => person(30 + i, { x, z, yaw, sit: i > 8 }));
  /* the cat show beside the cafe: a stage with flags on Saturday and Sunday, and a board with the next theme on other days */
  const PX = LOTS.find(l => l[0] === 'park')[3], SHOW_ID = .28, both = [0, 1].map(j => { const g = new THREE.Group(), B = builder(g, 18); B.at(0, 0, SHOW_ID); g.position.set(PX, 0, .75);
    if (j) { B.box(3.1, .3, 1.15, 0x8d5a4a, 0, 0, 0); B.box(3.14, .06, 1.2, 0xc99a62, 0, .3, 0, NC); B.box(1, .07, 1.22, 0xb83b54, 0, .3, .01, NC); for (const q of [-1, 1]) { B.box(.1, 2.5, .1, 0xfbf2e4, q * 1.48, 0, -.45); B.ball(.11, 0xf0c25a, q * 1.48, 2.56, -.45); B.cut([[0, 0], [.42 * q, .14], [0, .28]], .03, q > 0 ? 0xe4576b : 0x4c80a0, q * 1.48, 2.2, -.44, NC); } for (let i = 0; i < 11; i++) { const u = (i - 5) / 5; B.cut([[-.12, 0], [.12, 0], [0, -.25]], .02, [0xe4576b, 0xf0c25a, 0x4c80a0, 0x79ad6c][i % 4], u * 1.34, 1.84 + u * u * .24, -.42, NC); } B.box(1.3, .62, .07, 0xe4576b, 0, 1.0, -.46); B.box(1.18, .5, .08, 0xfbf2e4, 0, 1.06, -.455, NC); B.ball(.13, 0xe4576b, 0, 1.24, -.4, NC); for (const [x, y] of [[-.17, 1.4], [-.06, 1.47], [.06, 1.47], [.17, 1.4]]) B.ball(.05, 0xe4576b, x, y, -.4, NC);
      for (const [x, c, d] of [[-.85, 0xf09a4c, 0xfbf2e4], [.85, 0x6b6f86, 0x8d93a8]]) { B.cyl(.28, .3, .3, 0xfbf2e4, x, .36, .05, { seg: 16 }); B.ball(.17, c, x, .84, .02); B.ball(.13, d, x, 1.08, .08); for (const q of [-1, 1]) B.put(new THREE.ConeGeometry(.05, .11, 4), c, x + q * .08, 1.23, .07); } }
    else { for (const q of [-1, 1]) B.box(.1, 1.5, .1, 0x8d5a4a, .9 + q * .52, 0, .2); B.box(1.16, .95, .08, 0x8d5a4a, .9, .55, .2); B.box(1.0, .8, .1, 0xfbf2e4, .9, .63, .2, NC); B.box(1.0, .2, .11, 0xe4576b, .9, 1.23, .2, NC); B.ball(.12, 0x4a3328, .9, .9, .26, NC); for (const x of [-.16, -.05, .05, .16]) B.ball(.045, 0x4a3328, .9 + x, 1.03 + (Math.abs(x) < .1 ? .06 : 0), .26, NC); B.box(1.3, .08, .3, 0xe4576b, .9, 1.52, .2); }
    B.done(); scene.add(g); return g; });
  for (let i = 0; i < 3; i++) person(50 + i, { x: road - 1 + i * .8, z: 3 + i * 1.6, cross: i % 2 ? 1 : -1, v: .6 });
  return {
    show(on) { both[1].visible = on; both[0].visible = !on; },
    walk(dt, snap, t) {
      for (const p of people) {
        let yaw = p.yaw ?? 0, sw = 0; if (p.dir) { p.x += p.dir * p.v * dt; if (p.x > STREET + 4) p.x = -4; if (p.x < -4) p.x = STREET + 4; yaw = p.dir * 1.25; p.ph += dt * p.v * 9; sw = Math.sin(p.ph) * .6; } else if (p.cross) { p.z += p.cross * p.v * dt; if (p.z > 7.4) { p.z = 7.4; p.cross = -1; } if (p.z < 1.9) { p.z = 1.9; p.cross = 1; } yaw = p.cross > 0 ? 0 : Math.PI; p.ph += dt * p.v * 9; sw = Math.sin(p.ph) * .6; }
        p.legs[0].rotation.x = p.sit ? -1.3 : sw; p.legs[1].rotation.x = p.sit ? -1.3 : -sw; p.arms[0].rotation.x = p.sit ? -.7 : -sw * .7; p.arms[1].rotation.x = p.sit ? -.9 : p.dir || p.cross ? sw * .7 : Math.sin(t * 2 + p.ph) > .5 ? -.8 : 0;
        const ground = p.z > 3.05 && p.z < 6.85 ? -.18 : 0; p.g.position.set(p.x, ground + (p.sit ? -.02 : 0), p.z); p.g.rotation.y = yaw; snap(p.g);
      }
    },
    setNight(n, tint) { const w = new THREE.Color(0xffd98a), C = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), n); repaint(glass, n > .5 ? w : new THREE.Color(0x8fc3e0)); repaint(dusk, C(0x7fb0cf, 0x3d4a72)); repaint(lampM, new THREE.Color(n > .3 ? 0xffe9a8 : 0xfbf2e4)); repaint(sky[0], C(0x9fd0f0, 0x232a56)); repaint(sky[1], C(0xb4dcf2, 0x303a6c)); repaint(sky[2], C(0xcfe8f0, 0x44508a)); repaint(puff, C(0xf4f8f6, 0x3f4a80)); repaint(glowRed, C(0xd9503f, 0xff9a5c)); repaint(glowWhite, C(0xd6eef6, 0xf4fbff)); const t = tint || { r: 1, g: 1, b: 1 }; for (const [a, b, k] of panes) { const day = q => { const c = new THREE.Color(q).lerp(HAZE, k); c.r *= t.r; c.g *= t.g; c.b *= t.b; return c; }; repaint(a, n > .5 ? new THREE.Color(0xffd98a).lerp(new THREE.Color(0x5a6494), k * .7) : day(0x86aabf)); repaint(b, n > .5 ? new THREE.Color(0x2c335c).lerp(new THREE.Color(0x3a4678), k) : day(0x7494ab)); } }
  };
}


const ALLEY = { F: 5, EY: 4.5, CX: .45, PPU: 40, at: z => 5 / (5 - z), spots: { // where a cat can hide, and where it steps out to
  bin: { hide: [-1.0, -1.0], out: [-.12, -.3], yaw: .3, near: [-1.3, 1] },
  pole: { hide: [1.07, -2.2], out: [.35, -1.2], yaw: -.25, near: [1.28, 1.2] }
} };
const alleyPoint = (x, y, z) => { const s = ALLEY.at(z); return [ALLEY.CX + (x - ALLEY.CX) * s, ALLEY.EY + (y - ALLEY.EY) * s, -ALLEY.F * (1 - s)]; };

function buildAlley(scene) {
  const T = builder(scene, 22), { box, cyl, ball, cut, put, at } = T, ink = 0x3a2c30, white = 0xfbf2e4, wood = 0x8d5a4a, dark = 0x5d4236, tile = 0x55606e, pick = (a, i, j = 0, k = 7) => a[Math.floor(hash3(i, j, k) * a.length)];
  const winA = flat(0x8fc3e0), winB = flat(0x7a9fb8), red = flat(0xd9503f, .1), redLo = flat(0xb03c36, .1), glow = flat(0xe4f2f6, .14), sky = [flat(0x9fd0f0), flat(0xb4dcf2), flat(0xcfe8f0)], puff = flat(0xf4f8f6);
  const lineM = flat(0x3a3038);
  /* sky between the roofs, and the pale city past the far end */
  [[30, 0], [7.6, .01], [5.2, .02]].forEach(([y, z], i) => box(14, y + 5, .005, sky[i], 0, -4, -5.4 + z, NC));
  for (const [x, y, s] of [[.1, 9.2, .5], [1.1, 7.4, .32]]) { for (const [a, b, r] of [[0, 0, 1], [1.2, -.2, .75], [-1.2, -.25, .7]]) put(new THREE.CircleGeometry(r * s, 16), puff, x + a * s, y + b * s, -5.3, NC); box(3.6 * s, .5 * s, .002, puff, x, y - .86 * s, -5.3, NC); }
  [[-.1, .5, 4.4, 0xaebfcc], [.33, .42, 5.0, 0xa3b5c4], [.72, .4, 4.6, 0xb4c6d0], [1.1, .5, 5.2, 0xa9bac8]].forEach(([x, w, h, c]) => box(w, h + 1.1, .01, c, x, 0, -5.1, NC));

  /* on a wide screen the houses on both sides go on, dark and out of the light */
  for (const [x, c, d] of [[-9.46, 0x5d4236, 0x3a2c30], [8.66, 0x5d4236, 0x3a2c30]]) { box(10, 26, .02, c, x, -8, 4.2, NC); for (let i = 0; i < 13; i++) box(10, .07, .02, d, x, -8 + i * 2, 4.22, NC); }
  T.warp = alleyPoint; at(0, 0);
  const round = (x, y, z, f) => { const s = ALLEY.at(z), p = alleyPoint(x, y, z); T.warp = (a, b, c) => [p[0] + (a - x) * s, p[1] + (b - y) * s - (c - z) * s * s * (ALLEY.EY - y) / ALLEY.F, p[2] + (c - z) * s * s]; f(); T.warp = alleyPoint; }; // round things keep their shape near the edges
  /* ground: worn paving, a gutter down each side */
  const stone = [0xb3a89c, 0xaa9f94, 0xbcb1a5, 0xa79c94]; for (let j = 0; j < 23; j++) for (let i = 0; i < 4; i++) box(.94, .1, .97, pick(stone, i, j, 3), -1.44 + i * .96 + (j % 2 ? .12 : -.12), -.1, 1.8 - j, NC);
  box(9, .1, 26, 0x857b76, 0, -.13, -10, NC); for (const q of [-1, 1]) { box(.34, .1, 24, 0x8f8a8c, q * 2.05, -.095, -10, NC); for (let j = 0; j < 22; j++) box(.3, .02, .1, 0x6c676c, q * 2.05, .0, 1.6 - j, NC); }
  cyl(.42, .42, .02, 0x7b7780, .35, .0, -.75, { ...NC, seg: 20 }); cyl(.33, .33, .02, 0x918c94, .35, .012, -.75, { ...NC, seg: 20 }); box(.5, .02, .07, 0x7b7780, .35, .024, -.75, NC); box(.07, .02, .5, 0x7b7780, .35, .024, -.75, NC);

  /* the houses. q is the side, -1 left and 1 right; x is how far the wall stands from the middle */
  const on = (q, x, z, y, w, h, out, c, o = {}) => box(out, h, w, c, q * (x - out / 2 + .02), y, z, { cast: false, ...o }); // something fixed flat on a side wall
  const wall = (q, z0, z1, x, h, c) => box(3, h, z0 - z1, c, q * (x + 1.5), 0, (z0 + z1) / 2, NC);
  const eave = (q, x, z0, z1, y, out, c) => { box(out, .14, z0 - z1, c, q * (x - out / 2), y, (z0 + z1) / 2, { rz: q * .22, cast: q < 0 }); box(.1, .16, z0 - z1 + .06, 0x474f5c, q * (x - out), y - out * .11 - .03, (z0 + z1) / 2, NC); };
  const window2 = (q, x, z, y, w, h, m, bars) => { on(q, x, z, y - .1, w + .2, h + .2, .06, dark); on(q, x, z, y, w, h, .1, m); on(q, x, z, y, .07, h, .13, dark); if (bars) for (let i = 1; i < 5; i++) on(q, x, z - w / 2 + w * i / 5, y, .05, h, .15, ink); on(q, x, z, y - .16, w + .3, .1, .2, 0x9a8f8a); };
  const ac = (q, x, z, y) => { box(.62, .8, 1.05, 0xd9d6d0, q * (x - .34), y, z, { id: .18, cast: false }); box(.06, .6, .7, 0x8b9096, q * (x - .66), y + .1, z, { id: .18, cast: false }); cyl(.05, .05, y, 0xbdb6ac, q * (x - .1), 0, z - .4, NC); box(.5, .06, .06, ink, q * (x - .28), y - .06, z + .4, NC); };
  const pipe = (q, x, z, h, c = 0xa39a90) => { cyl(.07, .07, h, c, q * (x - .09), 0, z, NC); for (let y = 1.4; y < h; y += 2.4) box(.2, .07, .2, 0x7d757a, q * (x - .09), y, z, NC); };

  // left: a noodle house in dark wood, a plain grey house, a wine shop, a tall one at the end
  wall(-1, 2.2, -3.1, 2.3, 11.6, 0xe3d3b8); on(-1, 2.3, -.45, 0, 5.3, 4.7, .06, 0x7a5644); for (let z = 1.9; z > -3; z -= .62) on(-1, 2.3, z, 0, .08, 4.7, .1, dark); for (const y of [4.6, 7.2, 9.6]) on(-1, 2.3, -.45, y, 5.3, .2, .12, dark); for (const z of [.9, -1.3, -3]) on(-1, 2.3, z, 4.7, .2, 6.6, .12, dark);
  eave(-1, 2.3, 2.2, -3.2, 5.0, .95, tile); eave(-1, 2.3, 2.2, -3.2, 11.5, .9, tile); window2(-1, 2.3, -.2, 7.6, 1.5, 1.7, winA, 1); window2(-1, 2.3, -2.2, 7.6, 1.2, 1.7, winB, 1); on(-1, 2.3, .55, 0, 1.7, 3.7, .12, dark); for (const z of [.15, .95]) { on(-1, 2.3, z, 1.1, .66, 2.4, .15, winB); for (const y of [1.7, 2.3, 2.9]) on(-1, 2.3, z, y, .66, .06, .17, dark); }
  wall(-1, -3.1, -7.2, 1.98, 13, 0xb3b1ab); for (const y of [4.8, 9.4]) on(-1, 1.98, -5.15, y, 4.1, .16, .08, 0x8f8f90); window2(-1, 1.98, -5.6, 6, 1.6, 1.8, winA); window2(-1, 1.98, -5.4, 10.2, 1.6, 1.6, winB); window2(-1, 1.98, -5.8, 1.6, 1.4, 1.5, winB, 1); pipe(-1, 1.98, -3.7, 12, 0x9a9490); box(2.4, .3, 4.2, 0x8f8f90, -2.7, 13, -5.15, NC);
  wall(-1, -7.2, -12, 2.2, 9.4, 0x94705c); eave(-1, 2.2, -7.2, -12, 4.7, .8, tile); eave(-1, 2.2, -7.2, -12, 9.4, .8, tile); window2(-1, 2.2, -9.4, 6, 2, 1.6, winA); on(-1, 2.2, -9, 0, 1.8, 3.6, .1, dark);
  wall(-1, -12, -20, 1.86, 13.4, 0xc4bdb4); window2(-1, 1.86, -14, 6, 2, 1.8, winA); window2(-1, 1.86, -14, 10, 2, 1.8, winB); window2(-1, 1.86, -17, 6, 2, 1.8, winB);
  // right: a tiled shop, a timber tea house, concrete flats, an old wooden one
  wall(1, 2.2, -2.9, 2.25, 13, 0xc9b6a2); for (let y = .9; y < 4.6; y += .9) on(1, 2.25, -.35, y, 5.1, .06, .04, 0xb09a88); on(1, 2.25, -.35, 4.6, 5.1, .24, .1, 0x8a6f62); window2(1, 2.25, .1, 6.2, 1.5, 1.8, winB); window2(1, 2.25, -1.9, 6.2, 1.1, 1.8, winA); window2(1, 2.25, -.7, 10.2, 1.5, 1.8, winB); pipe(1, 2.25, -2.55, 13);
  wall(1, -2.9, -6.8, 1.98, 9.2, 0x7f5c4a); for (let z = -3.1; z > -6.8; z -= .55) on(1, 1.98, z, 0, .07, 9.2, .06, dark); eave(1, 1.98, -2.9, -6.8, 4.8, .85, tile); eave(1, 1.98, -2.9, -6.8, 9.2, .85, tile); window2(1, 1.98, -4.8, 6.2, 2, 1.6, winA, 1); on(1, 1.98, -4.6, 0, 1.9, 3.7, .14, dark); for (const z of [-4.1, -5.1]) on(1, 1.98, z, .4, .8, 3, .17, winA);
  wall(1, -6.8, -12.5, 2.2, 14, 0xb9b5bb); for (const y of [5, 9.4]) { window2(1, 2.2, -8.6, y + 1, 1.8, 1.8, winA); window2(1, 2.2, -11, y + 1, 1.6, 1.8, winB); } wall(1, -12.5, -20, 1.9, 10, 0x8c6a58); eave(1, 1.9, -12.5, -20, 5, .8, tile); eave(1, 1.9, -12.5, -20, 10, .8, tile); window2(1, 1.9, -15, 6.4, 2, 1.6, winA);
  ac(1, 2.25, -.95, 8.4); ac(1, 1.98, -3.5, 7); ac(-1, 1.98, -4.1, 7.8); ac(-1, 1.98, -6.6, 5.2); ac(1, 2.2, -7.6, 9); ac(-1, 2.3, -2.7, 5.55);

  /* the far end: a few steps up to a red gate and trees */
  for (let i = 0; i < 6; i++) box(4.6, .5, 1, i % 2 ? 0xb3a89c : 0xc4b9ac, 0, i * .42 - .3, -20 - i, NC); for (const [x, y, z] of [[-1.7, 4.4, -29], [1.6, 4.8, -29], [-.5, 6, -31], [.9, 5.6, -30]]) ball(1.5, 0x7aa866, x, y, z, NC); box(6, 2.6, .3, 0x6b9a5a, 0, 1.6, -27.4, NC);
  for (const q of [-1, 1]) cyl(.17, .2, 4.2, 0xc9483c, q * 1.15, 2.1, -25.5, NC); box(3.5, .34, .4, 0xc9483c, 0, 6.2, -25.5, NC); box(3.8, .16, .5, 0x4a3a40, 0, 6.5, -25.5, NC); box(2.6, .26, .3, 0xc9483c, 0, 5.3, -25.5, NC);

  /* lanterns under the noodle house's eave, and further down on the right */
  const lantern = (x, y, z, r = .34) => round(x, y, z, () => { at(0, 0, .1); cyl(.02, .02, .4, ink, x, y + r, z, { id: ROOM_ID, cast: false }); put(new THREE.SphereGeometry(r, 12, 9), red, x, y, z, NC); for (const v of [-.4, 0, .4]) cyl(r * Math.cos(v * 1.1) * 1.03, r * Math.cos(v * 1.1) * 1.03, .035, redLo, x, y + v * r * 1.3, z, NC); for (const v of [-1, .86]) cyl(r * .5, r * .5, .09, ink, x, y + v * r, z, NC); at(0, 0); });
  lantern(-1.62, 4.35, -.1, .36); lantern(-1.62, 4.35, -1.15, .36); lantern(1.05, 4.2, -5.4, .4); lantern(1.05, 4.2, -6.5, .4); lantern(-1.3, 4.1, -8.6, .4); lantern(-1.3, 4.1, -10.6, .4); lantern(1.05, 4.3, -13.6, .4);
  { const z = .55; box(.07, .07, 2.2, ink, -2.0, 3.9, z, NC); for (let i = 0; i < 4; i++) on(-1, 2.02, z + .72 - i * .48, 2.75 - (i % 2 ? .06 : 0), .44, 1.15, .05, i % 2 ? 0x3f5f8c : 0x46699a); } // cloth over the door

  /* drinks machine against the noodle house */
  { const z = -2.35, x = -1.86, o = { id: .14, cast: true }, f = x + .46; box(.9, 3.5, 1.15, 0xe8e4e0, x, .08, z, o); box(.86, .14, 1.1, ink, x, 0, z, { id: .14, cast: false }); box(.05, 1.7, .98, glow, f, 1.6, z, NC); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) box(.05, .34, .12, pick([0xe4576b, 0x4c80a0, 0xf0c25a, 0x5f9f7a, 0x7a4a34], i, r), f + .02, 1.72 + r * .52, z - .38 + i * .19, { id: .14, cast: false }); box(.05, .3, .9, 0xb9483c, f, 1.18, z, { id: .14, cast: false }); box(.05, .34, .7, ink, f, .4, z, { id: .14, cast: false }); box(.8, 1.1, .05, 0xc9483c, x, 1.9, z + .58, { id: .14, cast: false }); }

  /* what a cat can hide behind: the blue bins, and the electric pole */
  const top = (T, c, lid, s) => { T.cyl(.5 * s, .5 * s, .12 * s, lid, 0, 1.1 * s, 0, { seg: 18 }); T.cyl(.4 * s, .46 * s, .09 * s, c, 0, 1.22 * s, 0, { ...NC, seg: 18 }); T.box(.34 * s, .1, .1, lid, 0, 1.31 * s, 0, NC); };
  const bin = (x, z, c, lid, s = 1) => { at(x, z, .06); cyl(.44 * s, .35 * s, 1.12 * s, c, 0, 0, 0, { seg: 18 }); for (const y of [.36, .72]) cyl(.42 * s, .41 * s, .06, lid, 0, y * s, 0, { ...NC, seg: 18 }); if (s > 1) top(T, c, lid, s); else cyl(.38, .38, .03, 0x2a2430, 0, 1.1, 0, { ...NC, seg: 18 }); for (const q of [-1, 1]) box(.1, .22 * s, .2, lid, q * .46 * s, .84 * s, 0, NC); at(0, 0); };
  bin(-1.3, -.3, 0x4f86b8, 0x3b6a98); bin(-2.02, -.95, 0x8a9a8c, 0x66776a, 1.05); // two bins
  /* the lid of the front bin is a piece of its own, so that it can jump. tip turns around the middle of the lid */
  const lidP = alleyPoint(-1.3, 1.15, -.3), lidIn = new THREE.Group(), tip = new THREE.Group(), lid = new THREE.Group(), LT = builder(lidIn, 22); LT.warp = alleyPoint; LT.at(-1.3, -.3, .06); top(LT, 0x4f86b8, 0x3b6a98, 1); LT.done(); lidIn.position.set(-lidP[0], -lidP[1], -lidP[2]); tip.position.set(...lidP); tip.add(lidIn); lid.add(tip); scene.add(lid);
  { const x = 1.28, z = -1.72, g = 0x9b979b; at(x, z, .34); cyl(.2, .27, 13, g, 0, 0, 0, { seg: 14 }); for (let i = 0; i < 6; i++) cyl(.285, .29, .26, i % 2 ? ink : 0xf0c25a, 0, .5 + i * .26, 0, { ...NC, seg: 14 });
    for (let y = 4.4; y < 9; y += .8) box(.6, .06, .06, 0x6c676c, 0, y, 0, NC); cyl(.38, .38, 1.15, 0xb4b2b6, .0, 7.1, .5, { ...NC, seg: 16 }); cyl(.42, .42, .1, 0x8c8a92, 0, 8.24, .5, { ...NC, seg: 16 }); for (const q of [-.18, .18]) cyl(.06, .07, .28, 0x7a4a34, q, 8.32, .5, NC); box(1.9, .14, .14, 0x6c676c, -.2, 9, .1, NC); box(1.6, .12, .14, 0x6c676c, -.2, 7.4, .1, NC); for (const q of [-1, -.5, .5]) for (const y of [7.52, 9.14]) cyl(.06, .08, .2, white, q, y, .1, NC); at(0, 0); }

  { const x = -1.42, z = -13, g = 0x8f8b92; at(x, z, .34); cyl(.13, .16, 12, g, 0, 0, 0, { ...NC, seg: 10 }); for (const y of [10.9, 8.9]) box(1.5, .16, .14, 0x6c676c, 0, y, .1, NC); at(0, 0); } // the next pole along, where the wires go

  /* wires, in long slack curves. Each is one screen pixel thick however far away it is */
  const wire = (a, b, sag, t = 1.15) => { let p = null; const N = 14; for (let i = 0; i <= N; i++) { const k = i / N, q = [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * sag, lerp(a[2], b[2], k)]; if (p) { const [l, r] = alleyPoint(...p)[0] < alleyPoint(...q)[0] ? [p, q] : [q, p], hl = t / 2 / (ALLEY.PPU * ALLEY.at(l[2])), hr = t / 2 / (ALLEY.PPU * ALLEY.at(r[2])), dx = Math.abs(alleyPoint(...p)[0] - alleyPoint(...q)[0]), dy = Math.abs(alleyPoint(...p)[1] - alleyPoint(...q)[1]), up = dy > dx ? 0 : 1, sd = dy > dx ? 1 : 0, g = new THREE.BufferGeometry(); let c = [[l[0] - sd * hl, l[1] - up * hl, l[2]], [r[0] - sd * hr, r[1] - up * hr, r[2]], [r[0] + sd * hr, r[1] + up * hr, r[2]], [l[0] + sd * hl, l[1] + up * hl, l[2]]]; if (sd) { const lo = l[1] < r[1] ? [l, hl] : [r, hr], hi = l[1] < r[1] ? [r, hr] : [l, hl]; c = [[lo[0][0] - lo[1], lo[0][1], lo[0][2]], [lo[0][0] + lo[1], lo[0][1], lo[0][2]], [hi[0][0] + hi[1], hi[0][1], hi[0][2]], [hi[0][0] - hi[1], hi[0][1], hi[0][2]]]; } g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => c[i]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([...Array(6)].flatMap(() => [0, 0, 1]), 3)); put(g, lineM, 0, 0, 0, NC); } p = q; } };
  { const X = 1.28, Z = -1.62; for (const q of [-1, -.5, .5]) { wire([X + q, 9.34, Z], [-1.42 + q * .5, 11.1, -12.9], 1.1); wire([X + q, 9.34, Z], [-2.2 + q * .2, 10.4 + q, .8], .5); } for (const q of [-1, -.5, .5]) wire([X + q, 7.72, Z], [-1.42 + q * .5, 9.1, -12.9], .9); wire([X - 1, 7.72, Z], [-1.98, 9.2, -4.6], .6); wire([X - .5, 7.72, Z], [-2.2, 7.1, -.6], .7); wire([X, 8.3, Z + .4], [2.2, 10, -.2], .3); wire([X, 7.4, Z], [1.9, 8.2, -4], .5); wire([-1.98, 11, -4], [2.1, 11.6, -7.5], .7); wire([-2.1, 8.8, -8], [2.1, 10.4, -8.5], .5); }

  /* life along the walls: plants, crates, a stool, meters, washing */
  const pot = (x, z, c, leaf, s = 1, tall) => round(x, 0, z, () => { at(x, z, .38); cyl(.27 * s, .2 * s, .42 * s, c, 0, 0, 0); if (tall) { for (let i = 0; i < 3; i++) ball((.3 - i * .05) * s, leaf, (i % 2 ? .1 : -.08) * s, (.68 + i * .4) * s, 0); } else { ball(.34 * s, leaf, 0, .66 * s, 0); ball(.2 * s, leaf, .2 * s, .5 * s, .1); } at(0, 0); });
  pot(-1.72, -3.5, 0xb5654a, 0x5f8f58, 1.2, 1); pot(-1.5, -4.3, 0x6c7f96, 0x7aa866, 1.1); pot(-1.66, -5.2, 0xb5654a, 0x6b9a5a, 1.2, 1); pot(1.72, -.55, 0x6c7f96, 0x6b9a5a, 1.25, 1); pot(1.86, .25, 0xb5654a, 0x7aa866, 1.15); pot(1.6, -3.4, 0xb5654a, 0x5f8f58, 1.1, 1); pot(1.5, -6.6, 0x8f6f5a, 0x7aa866, 1.2); pot(-1.7, -8, 0xb5654a, 0x5f8f58, 1.3, 1); pot(1.7, -9, 0x6c7f96, 0x6b9a5a, 1.3, 1);
  for (const [x, z, c] of [[1.86, -.55, 0xe4576b], [1.62, -.45, white], [-1.4, -4.2, 0xf7a8b4], [-1.6, -4.15, white]]) box(.12, .12, .12, c, x, .95, z + .32, NC);
  const crate = (x, y, z, c, lo) => { box(.8, .55, .62, c, x, y, z, { id: .3 }); for (const q of [-.2, .2]) box(.28, .18, .03, lo, x + q, y + .2, z + .32, { id: .3, cast: false }); box(.82, .07, .64, lo, x, y + .5, z, { id: .3, cast: false }); }; crate(1.42, 0, -5.6, 0xe0b23e, 0xb0842c); crate(1.42, .57, -5.6, 0xe0b23e, 0xb0842c); crate(-1.6, 0, -6.4, 0xb9483c, 0x8a3a34); crate(-1.6, .57, -6.4, 0xb9483c, 0x8a3a34);
  /* cardboard boxes on the right, for cats that hide */
  const carton2 = (x, y, z, w, h, d, c) => { box(w, h, d, c, x, y, z, { id: .22 }); box(w * .16, .02, d + .02, 0xe8cf9c, x, y + h, z, { id: .22, cast: false }); box(w * .16, h * .4, .02, 0xe8cf9c, x, y + h * .6, z + d / 2 + .01, { id: .22, cast: false }); box(w + .03, .05, d + .03, 0xa87c4c, x, y + h - .05, z, { id: .22, cast: false }); }; carton2(1.18, 0, -2.85, .95, .62, .6, 0xcfa36a); carton2(1.5, .62, -2.9, .5, .42, .46, 0xc29258);
  on(1, 2.25, -2.1, 2.6, .6, .8, .22, 0xc9ccd0, { id: .18 }); on(1, 2.25, -2.1, 3, .34, .26, .26, winB); on(-1, 1.98, -4.5, 2.8, .6, .8, .22, 0xc9ccd0, { id: .18 }); pipe(-1, 2.2, -7.6, 9); pipe(1, 2.2, -7.1, 14);
  box(4.3, .06, .06, 0xc9c4bc, 0, 9.4, -5.6, NC); for (const [x, c, a, b] of [[-1.3, white, .62, .95], [-.55, 0x7fb0cf, .56, .8], [.75, 0xe8a8b4, .6, .85], [1.4, white, .5, .7]]) box(a, b, .05, c, x, 9.4 - b, -5.55, NC);
  T.done(); T.warp = null;
  return { bin: { lid, tip }, setNight(n, t) { const C = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), n), D = c => { const q = new THREE.Color(c); q.r *= t.r; q.g *= t.g; q.b *= t.b; return q; }; repaint(winA, n > .5 ? new THREE.Color(0xffd98a) : D(0x8fc3e0)); repaint(winB, n > .5 ? new THREE.Color(0x35406a) : D(0x7a9fb8)); repaint(red, C(0xd9503f, 0xff8f58)); repaint(redLo, C(0xb03c36, 0xd9603f)); repaint(glow, C(0xe4f2f6, 0xf4fbff)); repaint(lineM, C(0x3a3038, 0x141424)); repaint(sky[0], C(0x9fd0f0, 0x232a56)); repaint(sky[1], C(0xb4dcf2, 0x303a6c)); repaint(sky[2], C(0xcfe8f0, 0x44508a)); repaint(puff, C(0xf4f8f6, 0x3f4a80)); } };
}
