/* wear.js: everything a cat can wear. Each piece is modelled once, sized from the cat's own body and tied to its skeleton.
   To add one: a line in goods.js (name, place, price) and a line here (m = which model, c and d = its two colours). */
const WEAR_LOOK = {
  helmet: { m: 'pot', c: 0xb9c3cf, d: 0xe4576b }, acorn: { m: 'acorn', c: 0x9a6236, d: 0x6b4226 }, straw: { m: 'straw', c: 0xf0d080, d: 0xe4576b }, beanie: { m: 'beanie', c: 0x5aa39b, d: 0xfbf2e4 }, party: { m: 'party', c: 0xf7a8b4, d: 0xf0c25a },
  cap: { m: 'cap', c: 0x3b3646, d: 0xf0c25a }, crown: { m: 'crown', c: 0xf0c25a, d: 0xd9405a }, lily: { m: 'lily', c: 0x79b85c, d: 0xf7a8b4 }, general: { m: 'general', c: 0x3a4668, d: 0xf0c25a }, whistle: { m: 'whistle', c: 0xd9dcea, d: 0xc9483c },
  goggles: { m: 'goggles', c: 0x4c80a0, d: 0xa8f0c0 }, round: { m: 'round', c: 0x7a2c4a }, shades: { m: 'shades', c: 0x2c2438 },
  bandana: { m: 'bandana', c: 0xe4576b, d: 0xfbf2e4 }, padded: { m: 'padded', c: 0x4c80a0 }, cloth: { m: 'cloth', c: 0xe4576b }, bow: { m: 'bowtie', c: 0x8d74a8 },
  bell: { m: 'bell', c: 0xf0c25a }, fish: { m: 'fish', c: 0xf0913c }, heart: { m: 'heart', c: 0xf7a8b4 },
  boxing: { m: 'big', c: 0xd9405a, d: 0xfbf2e4 }, knit: { m: 'knit', c: 0x79ad6c, d: 0xfbf2e4 }, snow: { m: 'knit', c: 0x9fdcf2, d: 0xfbf2e4 },
  snack: { m: 'pack', c: 0xe08a3c, d: 0xf0c25a }, satchel: { m: 'pack', c: 0x4c80a0, d: 0xfbf2e4 }, leaf: { m: 'turtle', c: 0x79ad6c, d: 0x4f7d58 },
  spring: { m: 'spring', c: 0xc9ccd0 }, beads: { m: 'beads', c: 0xf7a8b4, d: 0x9fdcf2 },
  racer: { m: 'bow', c: 0x4c80a0, d: 0xfbf2e4 }, pink: { m: 'bow', c: 0xf7a8b4, d: 0xe4576b }, gold: { m: 'bow', c: 0xf0c25a, d: 0xfbf2e4 },
  goldbell: { m: 'goldbell', c: 0xd9405a, d: 0xf0c25a }, flower: { m: 'flower', c: 0xf0d080, d: 0x79ad6c }, pilot: { m: 'goggles', c: 0x9a6236, d: 0xf0c25a }, wizard: { m: 'wizard', c: 0x4c4279, d: 0xf0c25a },
  duskwhisper: { m: 'duskwhisper', c: 0x706083, d: 0xae9abc, trim: 0xe8899f },
  dawnwing: { m: 'dawnwing', c: 0xffe4cc, d: 0xfff8f3, trim: 0xf4a6bd },
  berrycup: { m: 'berrycup', c: 0xb92045, d: 0xfff2dc, trim: 0xffc746 },
  cookiepup: { m: 'cookiepup', c: 0xf5bb62, d: 0x76402b, trim: 0xfff0b2 },
  candywrap: { m: 'candywrap', c: 0xbde94b, d: 0x20bd9d, trim: 0xff589a },
  mallowcat: { m: 'mallowcat', c: 0xfff7e8, d: 0xf5d5df, trim: 0x5edacd },
  dairycow: { m: 'dairycow', c: 0xfff6e5, d: 0x373345, trim: 0xf494a2 },
  fortunecat: { m: 'fortunecat', c: 0xffe6b2, d: 0x277f78, trim: 0xffb936 },
  petalpounce: { m: 'petalpounce', c: 0xf790b0, d: 0x8e406a, trim: 0xffedd1 },
  emberstripe: { m: 'emberstripe', c: 0x492939, d: 0xf46736, trim: 0xffcb56 },
  stormmane: { m: 'stormmane', c: 0x473a85, d: 0xffce42, trim: 0x7be7ed },
  startail: { m: 'startail', c: 0xffcf45, d: 0xfff5aa },
  bluelynx: { m: 'lynx', c: 0x55b7ef, d: 0x30344e, trim: 0xf0c25a },
  raincoat: { m: 'raincoat', c: 0xf2c53d, d: 0xd79a1e, trim: 0xfbf2e4 }, rainhat: { m: 'rainhat', c: 0xf2c53d, d: 0xd79a1e }, rainboots: { m: 'boots', c: 0xd9405a, d: 0xfbf2e4 },
  headphones: { m: 'headphones', c: 0xf7a8b4, d: 0x6a5aa8 }, heartglass: { m: 'heartglass', c: 0xe4476b, d: 0xff9db5 }, legwarmers: { m: 'warmers', c: 0x7fd0d8, d: 0xf7a8b4 },
  tiara: { m: 'tiara', c: 0xf0c25a, d: 0x9fdcf2 }, pearls: { m: 'pearls', c: 0xfbf4ec, d: 0xf0c25a }, royalcape: { m: 'cape', c: 0xb0243f, royal: 1 }, champcape: { m: 'cape', c: 0x3f5f94, royal: 1 }, showbow: { c: 0x3d86cc, d: 0xf0c25a },
  batwings: { m: 'batwings', c: 0x4a3a6c, d: 0x2c2440 }, witchhat: { m: 'witch', c: 0x3b3150, d: 0xf0913c }, ghost: { m: 'ghost', c: 0xf7f7fb, d: 0xd8dcea },
  alien: { m: 'alien', c: 0xa6d81c, even: 1 }, bee: { m: 'bee', c: 0xf0c25a, d: 0x3b3646 }, pumpkin: { m: 'pumpkin', c: 0xe08a3c, d: 0xc56a2c }, dino: { m: 'dino', c: 0x79ad6c, d: 0xf0c25a }, space: { m: 'space', c: 0xf6f0e4, d: 0x4c80a0 }, moth: { m: 'moth', c: 0xe9d9c0, d: 0xc98a6a }, nightcape: { m: 'cape', c: 0 }, firefly: { m: 'lantern', c: 0 },
  pawscarf: { m: 'scarf', c: 0xd9405a, d: 0xfbf2e4 }, pawscarf2: { m: 'scarf', c: 0x4c80a0, d: 0xfbf2e4 }, pawscarf3: { m: 'scarf', c: 0x5f9a55, d: 0xfbf2e4 }, barista: { m: 'apron', c: 0x4f7d58, d: 0xf3e2b8 }, barista2: { m: 'apron', c: 0xa83f5c, d: 0xfbd0d8 }, barista3: { m: 'apron', c: 0x3a4668, d: 0xf0c25a },
  chef: { m: 'chef', c: 0xfffaf0, d: 0xd8dcea }, detective: { m: 'deer', c: 0xa9805a, d: 0x6b4a34 }, monocle: { m: 'monocle', c: 0xf0c25a }, eyepatch: { m: 'eyepatch', c: 0x2c2438 }, heromask: { m: 'heromask', c: 0xd9405a, d: 0xf0c25a }, sailor: { m: 'sailor', c: 0x33508a, d: 0xfffaf0 }, garland: { m: 'garland', c: 0xf7a8b4, d: 0x6aa85a },
  jetpack: { m: 'jetpack', c: 0xd9dcea, d: 0xe4576b }, angelwings: { m: 'angel', c: 0xfffaf0, d: 0xe3e6f4 }, balloons: { m: 'balloons', c: 0xe4576b, d: 0x8d74a8 }, sneakers: { m: 'sneaker', c: 0xe4576b, d: 0xfffaf0 }, skates: { m: 'skate', c: 0x7fd0d8, d: 0xf7a8b4 }, bracelets: { m: 'bracelet', c: 0xf0c25a, d: 0x9fdcf2 },
  tailwarmer: { m: 'tailwarmer', c: 0xe4576b, d: 0xfbf2e4 }, jingle: { m: 'jingle', c: 0x4f7d58, d: 0xf0c25a }, tailflag: { m: 'tailflag', c: 0xe4576b, d: 0xfffaf0 }, tuxedo: { m: 'tuxedo', c: 0x3b3646, d: 0x2c2438, trim: 0xfffaf0 }, kimono: { m: 'kimono', c: 0xb0406a, d: 0xf0c25a, trim: 0xfbe3e8 }, pyjamas: { m: 'pyjamas', c: 0x9cc4ea, d: 0xfffaf0, trim: 0xf0d080 },
  moonhalo: { m: 'moonhalo', c: 0xffeeb0, d: 0xe8cf86 }, sunpaws: { m: 'sunpaws', c: 0xf0c25a, d: 0xe4704c },
  moonbell: { m: 'moonbell', c: 0x4c4279, d: 0xf0c25a }, moonbell2: { m: 'moonbell', c: 0xb8486e, d: 0xf6dfa0 }, moonbell3: { m: 'moonbell', c: 0x2c2a40, d: 0xd9dcea }
};
const kindOf = k => WEARS[k].k, KIND_NAME = { hat: 'Hat', glasses: 'Glasses', collar: 'Collar', charm: 'Charm', mittens: 'Mittens', backpack: 'Backpack', anklet: 'Anklet', ribbon: 'Tail ribbon', onesie: 'Onesie', apron: 'Apron', coat: 'Coat', cape: 'Cape', lantern: 'Tail lantern' };
const PIECE_ID = { hat: .97, glasses: .94, collar: .9, charm: .87, mittens: .84, backpack: .31, anklet: .27, ribbon: .23, onesie: .35, coat: .36, apron: .34, cape: .33, lantern: .29 };
/* returns [bone, group] pairs. Points are given where the cat stands in its resting pose; b holds the breed's measures */
function piece(key, b) {
  const p = { k: kindOf(key), ...WEAR_LOOK[key] }, id = PIECE_ID[p.k], out = [], hr = b.head, u = hr / .08, c = p.c, d = p.d ?? c;
  if (p.m === 'cape') return cape(b, p.royal && p); if (p.m === 'lantern') return lantern(b); if (p.m === 'apron') return apron(b, c, d);
  const on = (bone, x, y, z) => { const g = new THREE.Group(), q = BONES[bone]; g.position.set(x - q[0], y - q[1], z - q[2]); out.push([bone, g]); return g; };
  const add = (g, geo, c, x, y, z, s, r) => { const m = new THREE.Mesh(geo, p.even ? dataMaterial(evenRow(c), id) : toon(c, id)); m.position.set(x, y, z); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const S = r => new THREE.SphereGeometry(r, 16, 12), C = (a, e, h, n = 18) => new THREE.CylinderGeometry(a, e, h, n), O = (r, t, n = 24) => new THREE.TorusGeometry(r, t, 8, n), B = (w, h, e) => new THREE.BoxGeometry(w, h, e), two = f => [-1, 1].forEach(f), H = Math.PI / 2;
  if (p.m === 'moonhalo') { // a full moon that floats behind the head, with three small stars
    const g = on('head', 0, .6 + hr * .5, .33 - hr * .75), r = hr * 1.95, h = new THREE.Group(); g.add(h); const moon = STAR.moon ||= flat(0xffeeb0, id), sea = STAR.sea ||= flat(0xecd28a, id), rim = STAR.rim ||= flat(0xfffbe6, id), put = (geo, m, x, y, z, s) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); if (s) e.scale.set(...s); h.add(e); return e; };
    put(C(r, r, .008, 30).rotateX(H), moon, 0, 0, 0); put(O(r * 1.0, r * .05, 34), rim, 0, 0, 0); for (const [x, y, s] of [[-.45, .35, .2], [.4, .5, .15], [.62, .02, .12], [-.68, -.12, .13], [.1, .72, .09], [-.15, .68, .07]]) for (const z of [-.005, .005]) put(C(r * s, r * s, .004, 14).rotateX(H), sea, x * r, y * r, z);
    g.stars = [[-1.25, .55, 0], [1.2, .8, 2], [.95, -.6, 4]].map(([x, y, ph]) => { const s = new THREE.Group(); s.position.set(x * r, y * r, 0); for (const [w, e] of [[.034, .01], [.01, .034]]) s.add(new THREE.Mesh(B(w, e, .008), rim)); s.ph = ph; h.add(s); return s; }); g.bob = h; return out;
  }
  if (p.k === 'hat') {
    const g = on('head', 0, .575 + hr * .8, .37); g.rotation.x = -.12; const a = (...q) => add(g, ...q); g.scale.setScalar(u);
    ({ pot() { a(new THREE.SphereGeometry(.062, 18, 10, 0, 6.3, 0, H), c, 0, 0, 0, [1, .95, 1.05]); a(O(.061, .008), 0x8d97a6, 0, .002, 0, [1, 1.05, 1], [H, 0, 0]); a(S(.014), d, 0, .064, 0); },
      acorn() { a(new THREE.SphereGeometry(.066, 18, 10, 0, 6.3, 0, H), c, 0, -.004, 0, [1, .72, 1]); a(O(.062, .011), d, 0, 0, 0, null, [H, 0, 0]); a(C(.007, .01, .035), d, .004, .058, 0, null, [0, 0, -.3]); },
      straw() { a(C(.108, .112, .009, 26), c, 0, .004, 0); a(C(.05, .06, .05), c, 0, .03, 0); a(C(.0605, .0625, .016), d, 0, .016, 0); },
      cap() { // a black school cap: soft wide top, gold band, short shiny peak, and a pigeon's footprint for a badge
        a(C(.066, .064, .03, 24), c, 0, .012, 0); a(C(.0685, .0675, .011, 24), d, 0, .008, 0); a(C(.086, .067, .026, 26), c, 0, .038, .002); a(S(.086), c, 0, .049, .002, [1, .26, 1]);
        const peak = new THREE.CylinderGeometry(.068, .072, .008, 24, 1, false, -H, Math.PI); a(peak, 0x5b566c, 0, -.006, .034, [1.02, 1, .88], [.34, 0, 0]); a(B(.05, .004, .012), 0xd9dcea, -.014, -.0045, .072, null, [.34, .2, 0]);
        for (const q of [-.62, 0, .62]) a(B(.0075, .027, .006), d, Math.sin(q) * .014, .038 + Math.cos(q) * .012, .083, null, [.36, 0, -q]); a(B(.0075, .014, .006), d, 0, .027, .078, null, [.36, 0, 0]);
      },
      crown() { // a bottle cap turned upside down: its crimped edge makes the points
        a(C(.052, .05, .012, 24), d, 0, .002, 0); for (let i = 0; i < 11; i++) { const t = i / 11 * Math.PI * 2, x = Math.sin(t), z = Math.cos(t); a(new THREE.ConeGeometry(.0205, .056, 4), c, x * .058, .031, z * .058, [1, 1, .55], [z * .3, t, -x * .3]); a(S(.0072), 0xf6f0e4, x * .0665, .059, z * .0665); }
        a(O(.0545, .0085, 26), d, 0, .008, 0, null, [H, 0, 0]); a(C(.047, .047, .004, 22), 0xf6f0e4, 0, .011, 0);
      },
      lily() { // a round leaf with a slice missing, and its flower
        a(new THREE.CylinderGeometry(.094, .088, .01, 26, 1, false, .35, 5.6), c, 0, .012, 0); a(new THREE.CylinderGeometry(.07, .07, .004, 24, 1, false, .35, 5.6), 0x92cc70, 0, .019, 0); for (let i = 0; i < 5; i++) { const t = .35 + i * 1.12 + .56; a(B(.004, .004, .07), 0x4f8a4a, Math.sin(t) * .04, .021, Math.cos(t) * .04, null, [0, t, 0]); }
        for (let i = 0; i < 7; i++) { const t = i * .898; a(S(.016), i % 2 ? d : 0xfbd0d8, .03 + Math.sin(t) * .017, .035, -.014 + Math.cos(t) * .017, [.7, 1.3, .7], [Math.cos(t) * .5, 0, -Math.sin(t) * .5]); } a(S(.01), 0xf0c25a, .03, .045, -.014);
      },
      general() { // two turned-up sides, gold along the edge, a badge and a red plume
        a(S(.06), c, 0, .012, 0, [1.05, .75, .85]); for (const q of [-1, 1]) { a(new THREE.CylinderGeometry(.108, .108, .014, 26, 1, false, -H, Math.PI), c, 0, .0, q * .03, [1, 1, .72], [-H - q * .16, 0, 0]); a(new THREE.TorusGeometry(.106, .006, 6, 22, Math.PI), d, 0, .0, q * .036, [1, .72, 1], [q * -.16, 0, 0]); }
        a(S(.016), d, 0, .038, .05, [1, 1, .5]); a(S(.009), 0xc9483c, 0, .038, .058); for (let i = 0; i < 5; i++) a(S(.017 - i * .001), i % 2 ? 0xe4576b : 0xc9483c, -.035 - i * .008, .075 + i * .017, .0, [1, 1.1, 1]);
      },
      flower() { a(C(.092, .096, .009, 26), c, 0, .004, 0); a(C(.046, .056, .042), c, 0, .026, 0); for (let i = 0; i < 9; i++) { const t = i * .698, x = Math.cos(t) * .057, z = Math.sin(t) * .057, w = [0xe4576b, 0xf7a8b4, 0xfbf2e4][i % 3]; a(S(.017), w, x, .02, z); a(S(.008), 0xf0c25a, x * 1.24, .024, z * 1.24); a(S(.011), d, Math.cos(t + .35) * .06, .012, Math.sin(t + .35) * .06, [1.3, .6, 1]); } },
      rainhat() { // a round crown, and a brim that is long at the back and turned up in front
        a(new THREE.SphereGeometry(.066, 20, 10, 0, 6.3, 0, H), c, 0, .004, 0, [1, .92, 1.04]); a(O(.0655, .0055), d, 0, .012, 0, [1, 1.04, 1], [H, 0, 0]); a(C(.09, .104, .012, 28), c, 0, 0, -.016, [1, 1, 1.24], [-.13, 0, 0]); a(O(.103, .0045, 30), d, 0, -.002, -.016, [1, 1.24, 1], [H - .13, 0, 0]); for (const q of [-.5, .5]) a(B(.004, .052, .004), d, Math.sin(q) * .05, .04, Math.cos(q) * .045, null, [-.5, 0, -q * .4]); a(S(.01), d, 0, .066, 0);
      },
      headphones() { // over the head between the ears, with a cup on each side
        const w = hr * 1.05 / u; a(new THREE.TorusGeometry(w, .0105, 8, 26, Math.PI), d, 0, -.045, -.03, [1, 1.12, 1.5]); a(new THREE.TorusGeometry(w + .003, .0125, 8, 14, .9), c, 0, -.045, -.03, [1, 1.12, 1.9], [0, 0, H - .45]);
        two(q => { a(C(.034, .036, .02, 20), d, q * (w + .001), -.05, -.022, null, [0, 0, H]); a(C(.029, .031, .016, 20), c, q * (w + .017), -.05, -.022, null, [0, 0, H]); for (const s of [-1, 1]) a(S(.0085), 0xfffaf0, q * (w + .026), -.046, -.022 + s * .0065, [.5, 1, 1]); a(B(.006, .013, .013), 0xfffaf0, q * (w + .025), -.055, -.022, null, [.785, 0, 0]); });
      },
      tiara() { // a band with five points, the middle one the highest, and a stone in each
        a(new THREE.TorusGeometry(.058, .0065, 8, 26, Math.PI), c, 0, .004, -.006, [1, .92, 1], [H, 0, 0]); [[-1.05, .018], [-.55, .03], [0, .046], [.55, .03], [1.05, .018]].forEach(([t, h], i) => { const x = Math.sin(t) * .058, z = Math.cos(t) * .053 - .006; a(new THREE.ConeGeometry(.0135, h + .014, 5), c, x, .008 + h / 2, z, [1, 1, .5], [0, t, 0]); a(S(i === 2 ? .0115 : .0075), i % 2 ? 0xf7a8b4 : d, x * 1.06, .012 + (i === 2 ? .008 : 0), z + .006, [1, 1.25, .8]); a(S(.0055), 0xfffaf0, x, .018 + h, z); });
      },
      chef() { // a tall band and a soft, puffy top
        a(C(.056, .054, .062, 24), c, 0, .03, 0); a(O(.056, .006, 26), d, 0, .004, 0, null, [H, 0, 0]); for (let i = 0; i < 7; i++) { const t = i * .898; a(S(.036), c, Math.sin(t) * .045, .083, Math.cos(t) * .045, [1, .95, 1]); a(B(.004, .036, .004), d, Math.sin(t + .45) * .0555, .034, Math.cos(t + .45) * .0555, null, [0, t + .45, 0]); } a(S(.05), c, 0, .1, 0, [1, .72, 1]);
      },
      deer() { // checked, with a peak in front and behind, and the flaps tied on top
        a(new THREE.SphereGeometry(.066, 20, 10, 0, 6.3, 0, H), c, 0, .002, 0, [1, .95, 1.08]); for (const q of [-1, 1]) a(new THREE.CylinderGeometry(.06, .066, .009, 20, 1, false, -H, Math.PI), c, 0, .0, q * .042, [1, 1, .82], [q * .32, q > 0 ? 0 : Math.PI, 0]); for (const t of [-.7, 0, .7]) { a(new THREE.TorusGeometry(.0665, .0032, 5, 20, Math.PI), d, Math.sin(t) * .012, .002, 0, [1, .95, 1.08], [0, H + t * .55, 0]); } a(new THREE.TorusGeometry(.0665, .0032, 5, 20, Math.PI), d, 0, .004, 0, [1, .95, 1]); a(O(.0655, .005, 28), d, 0, .006, 0, [1, 1.08, 1], [H, 0, 0]);
        two(q => { a(S(.03), mixc(c, .15), q * .038, .052, 0, [1, .55, .85], [0, 0, -q * .6]); a(S(.012), d, q * .016, .077, .004, [1.5, .8, .7], [0, 0, q * .4]); }); a(S(.0085), d, 0, .075, .005);
      },
      witch() { // wide, black and bent at the tip
        a(C(.116, .122, .01, 30), c, 0, .003, 0, null, [.05, 0, 0]); a(O(.119, .005, 30), 0x241d36, 0, .003, 0, null, [H + .05, 0, 0]); a(C(.043, .064, .062, 20), c, 0, .034, 0); a(C(.066, .068, .02, 20), d, 0, .015, 0, [.99, 1, .99]); a(C(.022, .043, .055, 16), c, .004, .09, -.006, null, [-.12, 0, -.1]); a(C(.008, .022, .045, 12), c, .02, .132, -.014, null, [-.2, 0, -.6]); a(new THREE.ConeGeometry(.0085, .03, 10), c, .046, .147, -.018, null, [-.1, 0, -1.2]); a(B(.03, .026, .006), 0xf0c25a, 0, .016, .067); a(B(.017, .013, .008), c, 0, .016, .067);
      },
      wizard() { a(C(.1, .104, .009, 26), c, 0, .003, 0); a(C(.036, .058, .07), c, 0, .038, 0); a(new THREE.ConeGeometry(.037, .085, 14), c, 0, .112, -.012, null, [-.3, 0, 0]); a(C(.0595, .061, .014), d, 0, .016, 0); for (const [x, y, z] of [[.03, .05, .043], [-.028, .038, .05], [.002, .078, .033]]) { a(B(.02, .006, .006), d, x, y, z); a(B(.006, .02, .006), d, x, y, z); } a(S(.012), d, 0, .152, -.03); },
      beanie() { a(new THREE.SphereGeometry(.062, 18, 10, 0, 6.3, 0, H), c, 0, .006, 0, [1, 1.05, 1]); a(O(.059, .013), d, 0, .006, 0, null, [H, 0, 0]); a(S(.02), d, 0, .078, 0); },
      party() { a(new THREE.ConeGeometry(.045, .12, 18), c, 0, .056, 0); a(C(.027, .035, .018), d, 0, .056, 0); a(S(.018), d, 0, .118, 0); a(O(.043, .007), d, 0, 0, 0, null, [H, 0, 0]); } })[p.m]();
  }
  if (p.m === 'heartglass') { // two hearts with a pink glass
    const gap = b.eyeGap, g = on('head', 0, .583, .375 + hr * .93), sh = new THREE.Shape(), r = .034; sh.moveTo(0, -r); sh.bezierCurveTo(-r * 1.75, -r * .1, -r * 1.05, r * 1.15, 0, r * .42); sh.bezierCurveTo(r * 1.05, r * 1.15, r * 1.75, -r * .1, 0, -r); const G = new THREE.ExtrudeGeometry(sh, { depth: .007, bevelEnabled: false, curveSegments: 8 });
    two(q => { const h = new THREE.Group(); h.position.set(q * gap * 1.05, 0, 0); h.rotation.y = q * .4; g.add(h); add(h, G, c, 0, -.002, .004, [1.12, 1.12, 1]); add(h, G, d, 0, -.0015, .007, [.74, .74, 1]); add(h, B(.007, .007, .003), 0xfffaf0, -.008, .011, .0145); add(g, B(.006, .009, .075), c, q * (hr * .93), .002, -hr * .45, null, [0, q * -.12, 0]); }); add(g, B(gap * .7, .008, .008), c, 0, .004, .014); return out;
  }
  if (['monocle', 'eyepatch', 'heromask'].includes(p.m)) {
    const gap = b.eyeGap * 1.04, g = on('head', 0, .583, .375 + hr * .93), side = (q, y = 0) => { const h = new THREE.Group(); h.position.set(q * gap, y, 0); h.rotation.y = q * .42; g.add(h); return h; };
    if (p.m === 'monocle') { const h = side(1); add(h, O(.029, .0065), c, 0, 0, .012); for (let i = 0; i < 9; i++) add(h, S(.0048), c, .03 + Math.sin(i / 8 * Math.PI) * .012, -.008 - i * .0115, .008 - i * .002); }
    if (p.m === 'eyepatch') { const h = side(1, -.002); add(h, S(.031), c, 0, 0, .004, [1, 1, .5]); add(g, O(hr * 1.03, .0052, 30), c, 0, .012, -hr * .93, [1, 1, 1], [H, -.34, 0]); }
    if (p.m === 'heromask') { two(q => { const h = side(q); for (let i = 0; i < 12; i++) { const t = i * .5236; add(h, S(.0135), c, Math.cos(t) * .031, Math.sin(t) * .026, .004, [1, 1, .6]); } add(h, new THREE.ConeGeometry(.016, .05, 8), c, q * .034, .026, -.002, [1, 1, .55], [0, 0, -q * .95]); for (const t of [.5, 1.05, 1.6]) add(h, S(.0045), d, q * Math.cos(t) * .034, Math.sin(t) * .032, .013); add(g, B(.006, .014, .075), c, q * (hr * .95), .004, -hr * .45, null, [0, q * -.1, 0]); }); add(g, B(gap * .9, .02, .01), c, 0, .004, .01); } return out;
  }
  if (p.k === 'glasses') {
    const gap = b.eyeGap, g = on('head', 0, .583, .375 + hr * .93), r = p.m === 'goggles' ? .029 : .027; two(q => { const h = new THREE.Group(); h.position.set(q * gap * 1.02, 0, 0); h.rotation.y = q * .42; g.add(h); if (p.m === 'shades') add(h, C(.03, .027, .012), c, 0, -.002, .006, [1, 1, .85], [H, 0, 0]); else add(h, O(r, p.m === 'goggles' ? .009 : .0075), c, 0, 0, .013); add(g, B(.006, .009, .075), c, q * (hr * .96), .003, -.045); }); add(g, B(gap * .7, .008, .008), c, 0, .006, .012); if (p.m === 'goggles') add(g, O(hr * 1.02, .009), 0x2c2438, 0, .012, -.075, [1, 1, 1], [H, 0, 0]);
  }
  if (p.k === 'collar' || p.k === 'charm') {
    const g = on('neck', 0, .485, .255), k = b.neck > 1.15 ? 1.12 : b.neck < .9 ? .95 : 1; g.scale.setScalar(k); const ring = (t, c, s = 1) => add(g, O(.088, t), c, 0, 0, 0, [s, 1.45 * s, 1.3], [-.95, 0, 0]), low = [0, -.078, .112];
    ({ cloth() { ring(.013, c); },
      pearls() { // one row around the neck, a bigger one hangs in front
        const e = new THREE.Group(); e.scale.set(1, 1.45, 1.3); e.rotation.x = -.95; g.add(e); for (let i = 0; i < 24; i++) { const t = i / 24 * 6.2832; const m = add(e, S(.0128), i % 6 ? c : 0xf3dfe4, Math.cos(t) * .092, Math.sin(t) * .092, 0); m.scale.set(1, .69, .77); } add(g, S(.014), d, 0, -.092, .124); add(g, S(.021), c, 0, -.119, .13);
      },
      sailor() { // a wide collar with a white edge that lies on the shoulders, and a red bow
        ring(.02, c); const F = b.fat, W = .078 * (.5 + .5 * F), y = -.485 + .405 + .1 * F + (b.fluff > .5 ? .026 : .004); add(g, B(W * 2, .012, .105), d, 0, y, -.155, null, [.06, 0, 0]); add(g, B(W * 2 - .016, .014, .09), c, 0, y + .002, -.15, null, [.06, 0, 0]); two(q => { add(g, B(.05, .012, .11), c, q * W * .86, y - .004, -.06, null, [.35, q * -.2, q * -.6]); add(g, new THREE.ConeGeometry(.036, .1, 4), c, q * .032, -.1, .116, [1, 1, .35], [Math.PI - .2, 0, q * .5]); add(g, new THREE.ConeGeometry(.026, .046, 12), 0xe4576b, q * .025, -.128, .142, [1, 1, .6], [0, 0, q * H]); add(g, B(.014, .05, .008), 0xe4576b, q * .014, -.158, .138, null, [0, 0, q * .3]); }); add(g, S(.012), 0xb0243f, 0, -.128, .146);
      },
      garland() { // flowers all around, in three colours, with leaves between them
        const e = new THREE.Group(); e.scale.set(1, 1.45, 1.3); e.rotation.x = -.95; g.add(e); add(e, O(.09, .006), d, 0, 0, 0); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.2832, x = Math.cos(t) * .096, y = Math.sin(t) * .096, w = [c, 0xfffaf0, 0xf0913c][i % 3]; for (let j = 0; j < 5; j++) { const v = j * 1.2566; add(e, S(.0115), w, x + Math.cos(v) * .0105, y + Math.sin(v) * .0085, .01, [1, .8, .7]); } add(e, S(.0075), i % 3 === 1 ? 0xe4576b : 0xf0d060, x, y, .019); add(e, S(.01), d, Math.cos(t + .26) * .1, Math.sin(t + .26) * .1, .0, [1.2, .8, .6]); }
      },
      scarf() { // wound around once, with two ends that hang down in front. A paw print on each, and fringes
        ring(.027, c); add(g, S(.034), c, .03, -.088, .118, [1.1, .9, .8]); for (const [x, y, r, l] of [[.052, -.155, .28, .12], [.006, -.145, -.12, .1]]) { const e = new THREE.Group(); e.position.set(x, y, .128); e.rotation.z = r; g.add(e); add(e, B(.056, l, .018), c, 0, 0, 0); add(e, B(.058, .012, .02), d, 0, -l / 2 + .018, 0); for (const q of [-.02, 0, .02]) add(e, B(.01, .02, .012), d, q, -l / 2 - .008, 0); add(e, S(.0125), d, 0, -.004, .01, [1.15, .9, .5]); for (const q of [-1, 0, 1]) add(e, S(.0062), d, q * .0135, .015 - Math.abs(q) * .004, .01, [1, 1, .5]); }
      },
      moonbell() { // a crescent moon that holds a small bell, and two stars on the band
        ring(.015, c); add(g, O(.092, .0045), d, 0, .008, 0, [1, 1.45, 1.3], [-.95, 0, 0]); const P = new THREE.Group(); P.position.set(0, -.128, .135); P.scale.setScalar(1.55); g.add(P); const m = add(P, new THREE.TorusGeometry(.029, .0095, 8, 20, 4.1), d, 0, 0, 0, [1, 1, .8]); m.rotation.z = 1.12; for (const w of [0, 4.1]) add(P, S(.0065), d, Math.cos(w + 1.12) * .029, Math.sin(w + 1.12) * .029, 0);
        add(P, S(.0155), 0xfbf2e4, .003, -.001, .004); add(P, B(.028, .004, .026), c, .003, -.003, .004); add(P, B(.004, .009, .006), 0x3a2430, .003, -.009, .018); two(q => { add(g, B(.02, .006, .006), d, q * .066, -.034, .112); add(g, B(.006, .02, .006), d, q * .066, -.034, .112); });
      }, padded() { ring(.022, c); }, goldbell() { ring(.014, c); add(g, O(.092, .005), d, 0, .006, 0, [1, 1.45, 1.3], [-.95, 0, 0]); add(g, S(.034), d, 0, -.11, .126); add(g, B(.052, .007, .052), 0xc98a2c, 0, -.114, .127); add(g, B(.007, .02, .012), 0x3a2430, 0, -.125, .156); }, bandana() { ring(.014, c); const m = add(g, new THREE.ConeGeometry(.088, .13, 3), c, 0, -.128, .118, [1, 1, .3], [Math.PI - .12, 0, 0]); m.rotation.order = 'YXZ'; m.rotation.set(Math.PI - .12, Math.PI, 0); for (const [x, y] of [[-.03, -.105], [.03, -.105], [0, -.14]]) add(g, S(.0085), d, x, y, .15); }, bowtie() { ring(.008, c); two(q => add(g, new THREE.ConeGeometry(.03, .05, 10), c, q * .028, low[1] + .01, low[2] + .018, [1, 1, .6], [0, 0, q * H])); add(g, S(.013), mixc(c, .3), 0, low[1] + .01, low[2] + .024); },
      whistle() { ring(.006, d); add(g, S(.026), c, .006, -.108, .13, [1, 1, .75]); add(g, B(.045, .018, .02), c, -.022, -.094, .13); add(g, B(.014, .012, .022), 0x3a2430, .002, -.084, .13); add(g, S(.009), d, .008, -.108, .148); },
      bell() { add(g, S(.027), c, 0, -.105, .124); add(g, B(.006, .022, .01), 0x3a2430, 0, -.112, .148); }, fish() { add(g, S(.022), c, .004, -.105, .13, [1.35, .8, .6]); add(g, new THREE.ConeGeometry(.018, .025, 4), c, -.032, -.105, .13, [1, 1, .6], [0, 0, -H]); }, heart() { two(q => add(g, S(.016), c, q * .011, -.098, .13, [1, 1, .7])); add(g, new THREE.ConeGeometry(.025, .034, 4), c, 0, -.118, .13, [1, 1, .6], [Math.PI, .78, 0]); } })[p.m]();
  }
  if (p.k === 'coat' && p.m !== 'raincoat') { // what goes on top of a tuxedo, a kimono and pyjamas. The cloth itself is cut by suit()
    const k = b.neck > 1.15 ? 1.12 : b.neck < .9 ? .95 : 1, g = on('neck', 0, .485, .255), h = on('chest', 0, 0, 0), f = b.fat, fl = b.fluff > .5 ? .034 : .006, ry = .12 * f + fl * .7 + .015, top = .39 + .1 * f + (b.fluff > .5 ? .03 : .012); g.scale.setScalar(k); const ring = (r, t, c, y = 0) => add(g, O(r, t), c, 0, y, 0, [1, 1.45, 1.3], [-.95, 0, 0]);
    if (p.m === 'tuxedo') { ring(.093, .014, p.trim, -.004); two(q => { add(g, new THREE.ConeGeometry(.03, .11, 4), d, q * .05, -.13, .105, [1, 1, .4], [Math.PI - .3, 0, q * .35]); add(g, new THREE.ConeGeometry(.03, .05, 12), 0xd9405a, q * .027, -.092, .135, [1, 1, .6], [0, 0, q * H]); }); add(g, S(.0125), 0xb0243f, 0, -.092, .14); for (const i of [0, 1, 2]) add(h, S(.0075), 0x2c2438, 0, .39 - ry * (.72 + i * .13), .29 + (f - 1) * .05 + fl * .5 - i * .035); }
    if (p.m === 'kimono') { ring(.096, .016, p.trim, -.006); ring(.1, .009, d, .006); const Z = -.06; two(q => { add(h, S(.05), d, q * .052, top + .012, Z, [1.1, .5, .75], [0, 0, q * .3]); add(h, B(.034, .012, .1), d, q * .03, top, Z - .065, null, [-.12, q * -.35, 0]); }); add(h, B(.034, .034, .05), p.trim, 0, top + .012, Z); }
    if (p.m === 'pyjamas') { ring(.094, .016, d, -.006); two(q => add(g, S(.032), d, q * .036, -.096, .118, [1, 1.1, .4], [0, 0, q * .5])); for (const i of [0, 1, 2]) add(h, C(.011, .011, .007, 12), p.trim, 0, .39 - ry * (.72 + i * .13), .285 + (f - 1) * .05 + fl * .5 - i * .035, null, [H + .75 + i * .25, 0, 0]); }
    return out;
  }
  if (p.k === 'coat') { // the collar and the buttons. The coat is cut from the cat's own shape by suit()
    const g = on('neck', 0, .485, .255), k = b.neck > 1.15 ? 1.12 : b.neck < .9 ? .95 : 1; g.scale.setScalar(k); add(g, O(.094, .019), c, 0, -.012, -.004, [1, 1.45, 1.3], [-.95, 0, 0]); add(g, O(.1, .006), d, 0, .004, .002, [1, 1.45, 1.3], [-.95, 0, 0]); for (const q of [-1, 1]) add(g, new THREE.ConeGeometry(.034, .07, 4), c, q * .034, -.115, .118, [1, 1, .35], [Math.PI - .2, 0, q * .5]);
    const f = b.fat, fl = b.fluff > .5 ? .034 : .006, h = on('chest', 0, 0, 0), rx = .1 * f + fl + .017, ry = .12 * f + fl * .7 + .015; for (let i = 0; i < 3; i++) add(h, C(.0125, .0125, .007, 14), 0xfbf2e4, 0, .39 - ry * (.72 + i * .13), .285 + (f - 1) * .05 + fl * .5 - i * .035, null, [H + .75 + i * .25, 0, 0]); for (const q of [-1, 1]) { add(h, B(.012, .05, .085), d, q * rx * 1.02, .36, -.03, null, [0, 0, q * -.12]); add(h, B(.01, .012, .09), p.trim, q * (rx * 1.02 + .004), .386, -.03, null, [0, 0, q * -.12]); } return out;
  }
  if (p.k === 'onesie') { // the hood and what sits on it. The suit itself is cut from the cat's own shape by suit()
    const g = on('head', ...HEAD), R = hr * 1.17, a = (...q) => add(g, ...q), hood = new THREE.SphereGeometry(R, 22, 14, 0, 6.3, 0, 1.75); a(hood, c, 0, .004, -.012, [1.02, 1, 1.02], [-.95, 0, 0]); a(O(R * .97, .009, 26), p.m === 'space' ? 0xb9c3cf : d, 0, .018, .012, [1.02, 1, 1], [.62, 0, 0]); const back = on('chest', 0, .395 + .108 * b.fat + (b.fluff > .5 ? .03 : 0), 0), tl = on('hips', 0, .42, -.36);
    if (p.m === 'duskwhisper' || p.m === 'dawnwing') {
      const dawn = p.m === 'dawnwing', rose = 0xe79997, pearl = 0xfff8f6;
      const edge = dawn ? 0xf6b9cb : 0x584869, light = dawn ? pearl : 0xa992bc;
      // Form a curved, tapered plume along local Y, with its base at the joint.
      function plume(parent, color, x, y, z, length, width, roll, bend = 0, pitch = 0) {
        const geo = new THREE.SphereGeometry(1,12,12), pos = geo.attributes.position;
        for (let i=0;i<pos.count;i++) {
          const t = (pos.getY(i)+1)*.5, w = width*(1.32-.76*t);
          pos.setXYZ(i,pos.getX(i)*w + bend*t*t,t*length,pos.getZ(i)*w*.62);
        }
        geo.computeVertexNormals();
        return add(parent,geo,color,x,y,z,null,[pitch,0,roll]);
      }
      const crown = new THREE.Group();
      g.add(crown);
      crown.scale.setScalar(R/.1);
      // Inlaid jewel and five-petal clasp above the face.
      for (const [i,col] of (dawn ? [0xffc570,0xa6e6ff,0xffdb82] : [0x59d2c7,0xf375c4,0x91e6df]).entries())
        plume(crown,col,0,.082,.044+i*.018,.138-i*.032,.051-i*.011,0,0,.12);
      for (let j=0;j<5;j++) {
        const t=j*2*Math.PI/5;
        add(crown,S(.013),0xffccb6,.017*Math.sin(t),.085+.017*Math.cos(t),.094,[.82,1.35,.7],[0,0,-t]);
      }
      add(crown,S(.013),rose,0,.085,.104);
      add(crown,S(.007),dawn ? 0x91e6ff : 0xffdc8a,0,.085,.115);
      const bib = on('chest',0,.377,.28+(b.fat-1)*.07+(b.fluff > .5 ? .026 : 0));
      bib.scale.setScalar(.85+b.fat*.15);
      two(q => {
        add(crown,S(.049),c,q*.065,.061,-.012,[1.04,1.16,1.12]);
        if (dawn) {
          // Sky-blue wing ears and blush inner feathers.
          plume(crown,0x83cafa,q*.061,.047,-.012,.262,.055,-q*.62,-q*.055);
          plume(crown,0xb0e2ff,q*.085,.02,.006,.182,.059,-q*.88,-q*.038);
          plume(crown,c,q*.054,.05,.022,.156,.037,-q*.42,-q*.006);
          for (let j=0;j<3;j++) plume(crown,j===1?pearl:edge,q*.081,.034,.052,.082,.024,-q*(.53+j*.55));
          for (let j=0;j<3;j++) plume(crown,j===0?c:pearl,q*.073,-.042,.015,.16-j*.03,.029,-q*(1.26+j*.39),0,-.2);
        } else {
          // Long lop ears and overlapping cheek tufts.
          for (let j=0;j<3;j++) plume(crown,j===2?edge:c,q*(.074+j*.021),.082-j*.05,-.018,.238,.056,-q*2.68,q*.068,.15);
          for (let j=0;j<3;j++) plume(crown,j===1?0x807096:c,q*.089,-.004-j*.031,.052,.08,.025,q*2.58,0,.03);
        }
        add(bib,S(.085),light,q*.044,.023,.01,[1.04,1.12,.75]);
        plume(bib,light,q*.075,.028,.024,.15,.042,q*2.64);
        // Layered shoulder wings swept towards the hips.
        for (let j=0;j<3;j++) {
          const span=.239-j*.026;
          const feather=plume(back,j===0 ? c : j===1 ? d : edge,q*(.094*b.fat+.05),-.035-j*.025,.114,span,.056,-q*.44,q*.015,(dawn ? -.98 : -1.12)-j*.32);
          feather.rotation.y=-q*.16;
        }
        for (let j=0;j<2;j++) plume(bib,j?c:edge,q*.087,-.005-j*.033,-.07,.11-j*.024,.027,-q*1.62,0,-.7);
      });
      plume(bib,light,0,.04,.035,.18,.092,Math.PI);
      // A scalloped tail cover tracks the actual tail joints.
      const count = b.bob == null ? 6 : b.bob ? 1 : 0;
      for (let j=0;j<count;j++) {
        const t=on('t'+j,0,.435,-.345-.1*j), w=(.08+.041*Math.sin(j*.66))*(b.fur?1.1:1);
        add(t,S(w),c,0,0,-.05,[1,1,1.23]);
        add(t,S(w*.91),d,0,-w*.45,-.05,[1,1,1.16]);
        two(q => {
          add(t,C(.010,.010,.124,8),0xf4ad95,q*w*1.00,-w*.14,-.05,null,[H,0,0]);
          if (j===3) add(t,O(.033,.009,14),0xf4ad95,q*w*1.02,-w*.14-.032,-.044,null,[0,H,0]);
        });
      }
      return out;
    }
    // The four cat hoods share a soft ear base, scaled with the breed.
    if (['fortunecat', 'petalpounce', 'emberstripe', 'stormmane'].includes(p.m)) {
      two(q => {
        const ear = new THREE.Group();
        ear.position.set(q * .63 * R, .83 * R, -.012);
        ear.rotation.z = -q * .34;
        g.add(ear);
        add(ear, C(.06 * R, .47 * R, .87 * R, 8), c, 0, .13 * R, 0, [1, 1, .72]);
        add(ear, C(.02 * R, .31 * R, .58 * R, 8), p.trim, 0, .12 * R, .18 * R, [1, 1, .49]);
      });
    }
    ({
      berrycup() {
        // A scalloped cream collar, berry ears and gold sugar stars.
        for (let j = -4; j <= 4; j++) {
          const t = j * .38;
          a(S(.25 * R), d, R * Math.sin(t), .018 + R * .79 * Math.cos(t), .012 + R * .57 * Math.cos(t));
        }
        two(q => {
          a(C(.006, .036, .083, 9), 0xf45364, q * R * .63, R, -.005, [1,1,.78], [0,0,-q*.25]);
          a(S(.018), 0xffb7ad, q * R * .63, R, .014, [1,1.45,.45]);
        });
      },
      cookiepup() {
        // Toasted biscuit ears with chocolate chips and a checkerboard wafer.
        two(q => {
          a(S(.056), d, q*R, .004, -.016, [.56,1.86,1.03], [.23,0,q*.29]);
          a(S(.054), c, q*(R+.008), .005, -.012, [.58,1.78,1.01], [.23,0,q*.29]);
          for (const [y,z] of [[.043,0],[-.015,.01],[-.05,-.042]])
            a(S(.009), d, q*(R+.035-y*.26), y, z);
          a(C(.007,.036,.078,8), c, q*R*.56, R, -.02, [1,1,.72], [0,0,-q*.27]);
        });
        const wafer = on('neck', 0, .407, .37 + b.fluff*.018);
        add(wafer, B(.097,.097,.026), d, 0,0,0, null, [.36,0,.15]);
        for (const x of [-1,1]) for (const y of [-1,1])
          add(wafer,B(.041,.041,.014), x===y ? d : p.trim, x*.021-y*.003,y*.02,.017+y*.007,null,[.36,0,.15]);
      },
      candywrap() {
        const aqua = 0x42cffa, lemon = 0xffe757;
        for (const [i,col] of [aqua,lemon,p.trim].entries())
          a(O(R*(.98-i*.08), .013), col, 0,.018+i*.013,.012-i*.019,null,[.62,0,0]);
        two(q => {
          for (const [j,col] of [lemon,p.trim,aqua].entries())
            a(C(.042-(j+1)*.013,.042-j*.013,.031,8),col,q*(.051+j*.009),R-.017+j*.028,-.016,[1,1,.72],[0,0,-q*.3]);

        });
        const bow = on('neck', 0, .413, .371 + b.fluff*.018);
        two(q => {
          add(bow,O(.036,.011,16),p.trim,q*.05,.012,0,[1.36,.82,1],[.35,0,q*.38]);
          add(bow,B(.026,.082,.014),p.trim,q*.03,-.034,-.009,null,[.35,0,q*.55]);
        });
        add(bow,S(.023),p.trim,0,0,.009);
        // Stow the spiral sweet on the saddle so both paws can still move.
        add(back,C(.009,.009,.2),0xfff6ea,.03,.081,-.055,null,[0,0,-.34]);
        add(back,C(.09,.09,.039,26),lemon,.066,.197,-.055,null,[H,0,0]);
        for (const side of [-1,1]) for (const [j,col] of [p.trim,aqua].entries()) {
          const path = [];
          for (let k=0;k<=45;k++) {
            const t = k*.207+j*Math.PI, r = .006+.00175*k;
            path.push(new THREE.Vector3(r*Math.cos(t),r*Math.sin(t),0));
          }
          add(back,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),48,.009,6,false),col,.066,.197,-.055+side*.022);
        }
      },
      mallowcat() {
        const ink = 0x452f40;
        // The marshmallow's little face sits above the real cat's eyes.
        a(S(R),c,0,.037,-.018,[1.1,1.04,1]);
        two(q => {
          a(C(.012,.047,.076,12),c,q*R*.67,R+.023,-.023,[1,1,.76],[0,0,-q*.29]);
          a(S(.012),ink,q*.037,R+.011,.045);
          a(S(.013),0xffaaca,q*.063,R-.01,.049,[1,.58,.48]);
        });
        const smile = [-2,-1,0,1,2].map(j=>new THREE.Vector3(j*.018, j%2 ? -.009 : 0,0));
        a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smile),16,.007,6,false),ink,0,R-.009,.075);
        for (const [j,col] of [p.trim,0xffefac,0xcb99e5,0xffb6cc].entries())
          add(back,S(.041),col,(j-1.5)*.049,.024,.045,[.9,1,1.12]);
      },
      dairycow() {
        two(q => {
          a(S(.37 * R), q < 0 ? d : c, q * R, .5 * R, -.012, [1.18, .62, .6], [0, 0, -q * .38]);
          a(S(.25 * R), p.trim, q * 1.07 * R, .48 * R, .003, [1.1, .52, .42], [0, 0, -q * .38]);
          a(C(.04 * R, .21 * R, .52 * R), 0xe4b473, q * .56 * R, R, -.014, null, [0, 0, -q * .4]);
        });
        a(S(.38 * R), d, -.45 * R, .8 * R, -.022, [1.15, .56, 1], [0, 0, .45]);
        a(S(.22 * R), d, .42 * R, .84 * R, -.043);
      },
      ghost() { // two big eyes and an open mouth on the forehead
        two(q => a(S(.17 * R), 0x2c2438, q * .33 * R, .86 * R, .5 * R, [.95, 1.35, .5], [-.95, 0, 0])); a(S(.1 * R), 0x2c2438, 0, .6 * R, .76 * R, [1.3, 1, .45], [-.7, 0, 0]); two(q => a(S(.16 * R), 0xf7b8c6, q * .56 * R, .52 * R, .66 * R, [1, .55, .4], [-.55, q * .4, 0])); a(S(.3 * R), c, 0, 1.02 * R, -.2 * R, [1, .75, 1]);
      },
      fortunecat() {
        // A knotted teal bow with a round, square-holed lucky coin.
        two(q => a(S(.19 * R), d, q * .17 * R, R, .006, [1.15, .88, .5], [0, 0, q * .38]));
        a(C(.2 * R, .2 * R, .009), p.trim, 0, R, .021, null, [H, 0, 0]);
        a(B(.14 * R, .14 * R, .012), d, 0, R, .022);
      },
      petalpounce() {
        for (let j = 0; j < 5; j++) {
          const t = j * 2 * Math.PI / 5;
          a(S(.16 * R), p.trim, (.59 + .2 * Math.sin(t)) * R, (.81 + .2 * Math.cos(t)) * R, .028, [.85, 1.3, .6], [0, 0, -t]);
        }
        a(S(.145 * R), 0xffc544, .59 * R, .81 * R, .038);
      },
      emberstripe() {
        // Three overlapping flames form a swept crest.
        for (let j = -1; j <= 1; j++) {
          const h = j ? .49 : .78;
          a(C(0, .24 * R, h * R, 7), j ? d : p.trim, j * .24 * R, ( .89 + h * .35) * R, -.019, null, [-.43, 0, -.34 * j]);
        }
        two(q => a(S(.22 * R), d, q * .94 * R, .05 * R, -.01, [.95, 1.5, .62], [0, 0, q * .35]));
      },
      stormmane() {
        for (let j = -4; j <= 4; j++) {
          const t = j * .43;
          a(C(0, .27 * R, (j % 2 ? .55 : .78) * R, 5), j % 2 ? p.trim : d,
            Math.sin(t) * 1.09 * R, Math.cos(t) * 1.09 * R, -.046, [1, 1, .58], [0, 0, -t]);
        }
      },
      lynx() {
        two(q => {
          // Broad triangular ears with inset lining and long dark tips.
          const ear = new THREE.Group();
          ear.position.set(q * R * .59, R * .83, -.01);
          ear.rotation.z = -q * .26;
          g.add(ear);
          add(ear, C(0, .46 * R, .93 * R, 8), d, 0, .13 * R, 0, [1, 1, .63]);
          add(ear, C(0, .29 * R, .58 * R, 8), p.trim, 0, .12 * R, .16 * R, [1, 1, .44]);
          add(ear, C(0, .09 * R, .47 * R, 6), d, 0, .71 * R, 0, null, [0, 0, -q * .15]);
          // A pair of swept cheek tufts on each side of the hood.
          for (const j of [0, 1]) a(C(0, .21 * R, .56 * R, 6), c,
            q * R * (1.02 - .08 * j), R * (.04 - .23 * j), .004,
            [1, 1, .68], [0, 0, -q * (1.82 + .2 * j)]);
        });
        a(B(.22 * R, .22 * R, .014), p.trim, 0, .018 + .79 * R, .019 + .56 * R, null, [.62, 0, Math.PI / 4]);
      },
      alien() { // big pointed ears and two antennae, all in one green with its own shadow, and no lighter patches
      two(q => { a(new THREE.ConeGeometry(.034, .06, 4), c, q * .058, R - .004, -.012, [1, 1, .6], [-.1, 0, -q * .4]); a(C(.007, .008, .1), d, q * .028, R + .045, .012, null, [.2, 0, -q * .3]); a(S(.025), c, q * .046, R + .1, .022); }); }, bee() { two(q => { a(C(.004, .004, .06), d, q * .03, R + .03, .01, null, [.2, 0, -q * .35]); a(S(.013), d, q * .042, R + .06, .015); add(back, S(.06), 0xdff2f8, q * .055, .045, -.01, [1, .18, .7], [0, q * .4, q * .55]); }); add(tl, new THREE.ConeGeometry(.018, .05, 8), d, 0, .03, -.03, null, [-2, 0, 0]); }, pumpkin() { a(C(.012, .018, .04), 0x5d7a3c, 0, R + .015, -.01, null, [.2, 0, .15]); two(q => a(S(.026), 0x79ad6c, q * .03, R, -.005, [1.2, .35, .8], [0, 0, -q * .3])); }, dino() { for (let i = 0; i < 4; i++) a(new THREE.ConeGeometry(.022 - Math.abs(i - 1.5) * .003, .05, 4), d, 0, Math.cos(i * .5 - .35) * R + .014, -Math.sin(i * .5 - .35) * R - .012, [.5, 1, 1], [-(i * .5 - .35), 0, 0]); for (let i = 0; i < 5; i++) add(back, new THREE.ConeGeometry(.028, .055, 4), d, 0, .016, .11 - i * .085, [.5, 1, 1]); }, space() { a(new THREE.SphereGeometry(R * 1.1, 20, 12, .5, 2.1, .75, .5), 0xbfe6f4, 0, .012, 0); two(q => a(C(.02, .02, .02), d, q * R, .005, 0, null, [0, 0, H])); add(back, B(.11, .06, .12), 0xb9c3cf, 0, .03, -.02); two(q => add(back, C(.022, .026, .13), 0xf6f0e4, q * .05, .05, -.02, null, [H, 0, 0])); add(back, B(.03, .02, .02), 0xe4576b, 0, .07, .03); } })[p.m]();
  }
  /* shoes for all four paws: sneakers, roller skates and cuffs. The cuffs leave prints behind, see live() */
  if (['sneaker', 'skate', 'sunpaws'].includes(p.m)) { for (const [bone, x, z] of [['flF', .055, .195], ['frF', -.055, .195], ['hlF', .055, -.245], ['hrF', -.055, -.245]]) { const k = b.leg, h = bone[0] === 'h', g = on(bone, x, h ? -.046 : .02, z), a = (...q) => add(g, ...q); if (h) g.position.y = .02 - BONES[bone][1];
      if (p.m === 'sunpaws') { const glow = STAR.sun ||= flat(0xffd070, id); a(C(.043 * k, .045 * k, .034), c, 0, .056, -.002); for (const y of [.04, .073]) a(O(.044 * k, .0055), d, 0, y, -.002, null, [H, 0, 0]); for (let i = 0; i < 5; i++) { const t = (i - 2) * .7, e = new THREE.Mesh(S(.0075), glow); e.position.set(Math.sin(t) * .046 * k, .056, Math.cos(t) * .046 * k); g.add(e); } if (bone === 'flF') g.prints = glow; continue; }
      const sk = p.m === 'skate', y = sk ? .012 : 0; a(S(.038 * k), c, 0, .012 + y, .018, [1, .8, 1.3]); a(C(.037 * k, .038 * k, sk ? .07 : .042), c, 0, (sk ? .05 : .034) + y, -.003); a(S(.03 * k), d, 0, .008 + y, .042 * k, [1.06, .8, .8]); a(C(.042 * k, .042 * k, .01), d, 0, -.012 + y, .01, [1, 1, 1.35]); a(C(.04 * k, .04 * k, .012), d, 0, (sk ? .088 : .056) + y, -.003); for (const i of [0, 1, 2]) a(B(.03 * k, .005, .006), d, 0, .026 + y + i * .012, .037 * k - i * .004);
      if (sk) for (const u of [-1, 1]) for (const v of [-.022, .038]) a(C(.0125, .0125, .012, 12), 0xf0c25a, u * .023 * k, -.006, v, null, [0, 0, H]); } return out; }
  if (p.m === 'bracelet') { for (const q of [1, -1]) { const g = on(q > 0 ? 'flL' : 'frL', q * .055, .11, .19), r = .037 * b.leg + .003, w = STAR.w ||= flat(0xffffff, id); for (const y of [-.014, .012]) add(g, O(r, .006), c, 0, y, 0, null, [H, 0, 0]); for (let i = 0; i < 8; i++) { const t = i * .785; add(g, S(.0095), [d, 0xf7a8b4, 0xc9a8ee][i % 3], Math.sin(t) * r * 1.04, -.001, Math.cos(t) * r * 1.04); } g.stars = [[.5, .02, 0], [-.7, -.014, 2.4], [1.7, .0, 4.1]].map(([t, y, ph]) => { const s = new THREE.Group(); s.position.set(Math.sin(t) * (r + .014), y, Math.cos(t) * (r + .014)); for (const [u, v] of [[.026, .007], [.007, .026]]) s.add(new THREE.Mesh(B(u, v, .007), w)); s.ph = ph + q; g.add(s); return s; }); } return out; }
  /* boots and leg warmers come in fours */
  if (p.m === 'boots' || p.m === 'warmers') { for (const [bone, x, z] of [['flF', .055, .195], ['frF', -.055, .195], ['hlF', .055, -.245], ['hrF', -.055, -.245]]) { const k = b.leg, y0 = bone[0] === 'h' && p.m === 'boots' ? -.046 : .02, g = on(p.m === 'boots' ? bone : bone[0] + bone[1] + 'L', x, y0, z), at = (geo, col, y, dz = 0, s) => add(g, geo, col, 0, y, dz, s); if (p.m === 'boots') { at(S(.039 * k), c, .004, .02, [1, .85, 1.3]); at(C(.038 * k, .037 * k, .082), c, .046, -.002); at(C(.042 * k, .042 * k, .014), d, .088, -.002); at(C(.041 * k, .043 * k, .01), 0x7a2438, -.014, .014, [1, 1, 1.35]); } else for (let i = 0; i < 6; i++) at(O(.034 * k + (i === 0 || i === 5 ? .005 : 0), .0125), i % 2 ? d : c, .04 + i * .0165, -.002, [1, 1, 1]).rotation.x = H; } return out; }
  if (p.k === 'mittens') for (const q of [1, -1]) { const g = on(q > 0 ? 'flF' : 'frF', q * .055, .02, .195), k = b.leg, f = p.m === 'big' ? 1.3 : 1; add(g, S(.036 * k * f), c, 0, 0, .022, [1, .85, 1.25]); add(g, C(.034 * k, .036 * k * f, .05), c, 0, .035, -.002); add(g, C(.04 * k, .04 * k, .018), d, 0, .066, -.002); add(g, S(.014 * k * f), c, -q * .034 * k * f, .012, .02); }
  if (p.k === 'anklet') { const g = on('flL', .055, .125, .19), r = .036 * b.leg + .002; if (p.m === 'beads') for (let i = 0; i < 10; i++) add(g, S(.0125), i % 2 ? c : d, Math.cos(i * .628) * r, 0, Math.sin(i * .628) * r); else for (const y of [-.016, 0, .016]) add(g, O(r, .007), y ? c : 0x8d97a6, 0, y, 0, null, [H + .2, 0, 0]); }
  if (p.k === 'backpack') {
    const f = b.fat, y = .392 + .1 * f + (b.fluff > .5 ? .018 : 0), g = on('chest', 0, y, .02), k = .92 + (f - .95) * .5; const h = new THREE.Group(); h.scale.setScalar(k); g.add(h); const a = (...q) => add(h, ...q);
    if (p.m === 'moth') { g.wings = [1, -1].map(q => { const w = new THREE.Group(); w.position.set(q * .02, .02, 0); h.add(w); for (const [r, x, y, z, l] of [[.1, .1, .06, -.01, 1.25], [.07, .07, .03, -.12, 1.1]]) { add(w, S(r), c, q * x, y, z, [1, .12, l], [0, 0, q * .5]); add(w, S(r * .62), d, q * x, y + .008, z, [1, .14, l], [0, 0, q * .5]); add(w, S(r * .3), 0x4c4279, q * (x + .012), y + .02, z + .01, [1, .2, 1], [0, 0, q * .5]); } w.side = q; return w; }); a(S(.035), 0xf6f0e4, 0, .012, 0, [.8, .7, 1.6]); return out; }
    if (p.m === 'batwings') { // three fingers and a skin with scalloped edges
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.05, .1, .115, .118); sh.lineTo(.21, .085); sh.quadraticCurveTo(.175, .045, .185, .005); sh.quadraticCurveTo(.14, .018, .118, -.035); sh.quadraticCurveTo(.085, .0, .05, -.032); sh.quadraticCurveTo(.03, -.01, 0, -.015); const G = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: false, curveSegments: 6 });
      g.wings = [1, -1].map(q => { const w = new THREE.Group(), s = new THREE.Group(); w.position.set(q * .02, .02, .01); h.add(w); s.scale.set(q * 1.45, 1.45, 1.45); s.rotation.set(-1.02, 0, 0); w.add(s); const m = add(s, G, c, 0, 0, 0); m.material.side = THREE.DoubleSide; for (const [x, y] of [[.21, .085], [.185, .005], [.118, -.035]]) { const l = Math.hypot(x - .1, y - .1); add(s, B(.007, l, .013), d, (x + .1) / 2, (y + .1) / 2, .004, null, [0, 0, Math.atan2(x - .1, -(y - .1)) ]); } add(s, B(.01, .15, .014), d, .052, .056, .004, null, [0, 0, -.78]); add(s, new THREE.ConeGeometry(.009, .028, 8), 0xf6dfa0, .112, .13, .004); w.side = q; return w; });
      a(S(.03), d, 0, .012, 0, [1, .7, 1.5]); for (const q of [1]) add(g, O(.108 * f, .009, 30), d, 0, .392 - y + .004, .125, [.86 + (b.fluff > .5 ? .22 : 0), 1.1, 1]); return out; }
    if (p.m === 'angel') { // three rows of feathers on each side
      g.wings = [1, -1].map(q => { const w = new THREE.Group(), s = new THREE.Group(); w.position.set(q * .02, .02, .01); h.add(w); s.rotation.set(-.95, 0, 0); s.scale.setScalar(1.25); w.add(s); [[.05, .07, .05, .9, .034], [.1, .1, .062, .55, .032], [.15, .105, .07, .25, .03], [.19, .085, .07, -.1, .026], [.075, .03, .05, .5, .03], [.125, .05, .058, .2, .028], [.165, .04, .056, -.15, .024], [.05, .0, .04, .3, .026], [.1, .005, .045, .05, .024]].forEach(([x, y, l, r, t], i) => add(s, S(1), i > 3 ? d : c, q * x, y, (i > 3 ? .008 : 0), [l, t, .012], [0, 0, q * (r - .5)])); add(s, S(1), c, q * .09, .125, .006, [.085, .022, .018], [0, 0, q * .32]); w.side = q; return w; });
      a(S(.03), c, 0, .012, 0, [1, .7, 1.5]); add(g, O(.108 * f, .009, 30), c, 0, .392 - y + .004, .125, [.86 + (b.fluff > .5 ? .22 : 0), 1.1, 1]); return out; }
    if (p.m === 'jetpack') { two(q => { a(C(.04, .04, .15, 20), c, q * .047, .046, -.01, null, [H, 0, 0]); a(S(.04), d, q * .047, .046, .065, [1, 1, 1.25]); a(O(.0405, .006), d, q * .047, .046, -.05); a(C(.022, .034, .03, 16), 0x5b566c, q * .047, .046, -.1, null, [H, 0, 0]); a(B(.008, .03, .1), d, q * .088, .05, -.03, null, [0, 0, q * -.5]); }); a(B(.05, .04, .1), 0x5b566c, 0, .034, 0); a(C(.014, .014, .006, 14), 0x9fdcf2, 0, .056, .02); const hot = STAR.hot ||= flat(0xf7a03c, id), core = STAR.core ||= flat(0xffe9a0, id); g.flames = [1, -1].map(q => { const e = new THREE.Group(); e.position.set(q * .047, .046, -.115); for (const [m, r, l] of [[hot, .024, .085], [core, .013, .1]]) { const n = new THREE.Mesh(new THREE.ConeGeometry(r, l, 10), m); n.rotation.x = -H; n.position.z = -l / 2; e.add(n); } h.add(e); return e; }); }
    else if (p.m === 'balloons') { a(S(.02), d, 0, .01, 0, [1, .7, 1]); const e = new THREE.Group(); e.position.y = .015; h.add(e); for (const [x, y, z, w] of [[0, .36, 0, c], [-.085, .3, .03, 0xf0c25a], [.085, .31, -.02, 0x7fd0d8], [-.045, .27, -.07, d], [.05, .25, .065, 0xf7a8b4]]) { const n = Math.hypot(x, y - .05, z), m = add(e, C(.0025, .0025, n, 5), 0xfbf2e4, x / 2, (y - .05) / 2, z / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y - .05, z).normalize()); add(e, S(.054), w, x, y, z, [1, 1.18, 1]); add(e, new THREE.ConeGeometry(.012, .016, 8), w, x, y - .068, z); add(e, S(.012), 0xfffaf0, x + .018, y + .026, z + .038, [1, 1.3, .6]); } g.sway = e; }
    else if (p.m === 'turtle') { a(S(.092), c, 0, .012, 0, [.95, .75, 1.15]); a(O(.088, .012), 0xf3e2b8, 0, .008, 0, [.95, 1.15, 1], [H, 0, 0]); for (const [x, z] of [[0, 0], [.045, .045], [-.045, .045], [.045, -.045], [-.045, -.045]]) a(S(.021), d, x, .074 - Math.abs(x) * .35, z, [1, .5, 1]); } else { a(B(.15, .085, .15), c, 0, .042, 0); a(B(.154, .03, .07), mixc(c, .18), 0, .075, .045); a(B(.1, .035, .07), mixc(c, .18), 0, .092, -.03); a(B(.03, .02, .03), d, 0, .115, -.0); a(O(.022, .007), d, 0, .055, .085, null, [0, 0, 0]); }
    for (const q of [1, -1]) add(g, O(.108 * f, .011, 30), d, 0, .392 - y + .004, .125 + q * .0, [.86 + (b.fluff > .5 ? .22 : 0), 1.1, 1], [0, 0, 0]);
  }
  if (p.m === 'startail') {
    // A faceted five-point star on the last joint. Extend past long fur.
    const g = on('t5', 0, .435, b.fur ? -.995 : -.954);
    const shape = new THREE.Shape();
    for (let j = 0; j < 10; j++) {
      const t = j * Math.PI / 5, r = j % 2 ? .038 : .079;
      const x = Math.sin(t) * r, y = Math.cos(t) * r;
      if (j) shape.lineTo(x, y); else shape.moveTo(x, y);
    }
    shape.closePath();
    const star = new THREE.ExtrudeGeometry(shape, { depth: .028, bevelThickness: .01, bevelSize: .007, bevelSegments: 2 });
    star.center();
    add(g, star, c, 0, 0, 0, null, [0, .55, 0]);
    add(g, S(.027), d, 0, 0, 0, [1, 1, 1.25], [0, .55, 0]);
    add(g, C(.026, .023, b.fur ? .099 : .055), c, 0, 0, b.fur ? .05 : .027, null, [H, 0, 0]);
    return out;
  }
  if (['tailwarmer', 'jingle', 'tailflag'].includes(p.m)) {
    const t = Math.max(.026, b.tailShape ? .078 : b.tail * (b.plume ? 1.08 : .9)), bob = b.bob != null, two2 = (n, z) => on(n, 0, .435, z);
    if (p.m === 'tailwarmer') { const l = bob ? [['t2', -.6]] : ['t2', 't3', 't4'].map(n => [n, BONES[n][2]]); l.forEach(([n, z], j) => { const g = two2(n, z); for (let i = 0; i < 4; i++) add(g, C(t + .012, t + .012, .0255, 18), i % 2 ? d : c, 0, 0, -.0125 - i * .025, null, [H, 0, 0]); if (!j) add(g, O(t + .012, .0085), d, 0, 0, 0); if (j === l.length - 1) add(g, O(t + .012, .0085), c, 0, 0, -.1); }); return out; }
    if (p.m === 'jingle') { const g = two2('t2', -.6); add(g, O(t + .005, .011), c, 0, 0, 0); for (let i = 0; i < 5; i++) { const v = H + (i - 2) * 1.1, r = t + .024, e = new THREE.Group(); e.position.set(Math.cos(v) * r, Math.sin(v) * r, 0); e.rotation.z = v - H; g.add(e); add(e, S(.0205), d, 0, 0, 0); add(e, B(.03, .005, .03), 0xc98a2c, 0, -.001, 0); add(e, B(.006, .02, .012), 0x3a2430, 0, .012, .014); } return out; }
    const g = bob ? on('hips', 0, .44 + .09 * b.fat, -.3) : on('t5', 0, .435, b.fur ? -.97 : -.93), e = new THREE.Group(); g.add(e); if (bob) e.rotation.x = H - .2; add(e, C(.0055, .0055, .2, 8), 0x8a5a38, 0, 0, -.09, null, [H, 0, 0]); add(e, S(.011), 0xf0c25a, 0, 0, -.192); add(e, B(.14, .01, .088), c, .072, 0, -.14); add(e, B(.14, .012, .022), d, .072, 0, -.14); add(e, B(.022, .012, .088), d, .05, 0, -.14); if (!bob) add(g, O(t * .8 + .006, .008), d, 0, 0, .03); return out;
  }
  if (p.k === 'ribbon') { const t = Math.max(.026, b.tailShape ? .078 : b.tail * (b.plume ? 1.08 : .9)), g = on('t2', 0, .435, -.6); add(g, O(t + .004, .011), c, 0, 0, 0); two(q => { add(g, new THREE.ConeGeometry(.036, .068, 12), c, q * .04, t + .02, 0, [1, 1, .6], [0, 0, q * H]); add(g, B(.02, .065, .012), d, q * .024, t - .02, -.022, null, [.3, 0, q * .45]); }); add(g, S(.018), d, 0, t + .02, 0); }
  return out;
}
function cape(b, royal) {
  const q = BONES.chest, g = new THREE.Group(), id = .33, f = b.fat, fl = b.fluff > .5 ? .03 : 0, U = 28, N = 18, pos = [], idx = [], len = .2 + .09 * f; g.position.set(-q[0], -q[1], -q[2]);
  const at = (u, v) => { const z = .215 - v * .62, w = smooth(Math.min(1, v * 3)), r = (.1 + .052 * w) * (.35 + .65 * f) + fl + v * .02, s = u * len * (.72 + .5 * w), a = clamp(s / r, -1.5, 1.5), over = Math.abs(s) - 1.5 * r, y0 = .4 + (1 - w) * .055, hem = Math.sin(u * 9) * .008 * v; return over > 0 ? [Math.sign(u) * (r + over * .12), y0 + .07 * r - over + hem, z] : [Math.sin(a) * r, y0 + Math.cos(a) * r + hem, z]; };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= U; i++) pos.push(...at(i / U * 2 - 1, j / N)); for (let j = 0; j < N; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, c = a + U + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const N0 = G.attributes.normal; if (N0.getY(Math.floor(N / 2) * (U + 1) + U / 2) < 0) { G.setIndex(idx.map((_, i) => idx[i - i % 3 + 2 - i % 3])); G.computeVertexNormals(); }
  const m = new THREE.Mesh(G, toon(royal ? royal.c : 0x343a86, id)); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; g.add(m);
  const add = (geo, c, x, y, z, r) => { const e = new THREE.Mesh(geo, c.isMaterial ? c : toon(c, id)); e.position.set(x, y, z); if (r) e.rotation.set(...r); g.add(e); return e; }, gold = 0xf0c25a;
  if (royal) { // white fur with black dashes along the hem and around the neck, and a golden clasp
    for (let i = 0; i < 46; i++) { const [x, y, z] = at(i / 45 * 2 - 1, .985); add(new THREE.SphereGeometry(.021, 8, 6), 0xfbf4ec, x, y + .004, z); if (i % 4 === 2) { const n = Math.hypot(x, y - .36) || 1; add(new THREE.SphereGeometry(.0085, 6, 5), 0x2c2438, x * (1 + .016 / n), y + .008 + (y - .36) / n * .018, z - .006); } } for (const u of [-1, 1]) for (let i = 1; i < 12; i++) { const [x, y, z] = at(u, i / 12); add(new THREE.SphereGeometry(.016, 8, 6), 0xfbf4ec, x, y, z); }
    const c = new THREE.Group(); g.add(c); c.position.set(0, .465, .235); c.rotation.x = -.95; c.scale.set(1, 1.35, 1.2); const R = .1 * (b.neck > 1.15 ? 1.16 : 1); for (let i = 0; i < 22; i++) { const t = i / 22 * 6.2832; const e = new THREE.Mesh(new THREE.SphereGeometry(.024, 8, 6), toon(0xfbf4ec, id)); e.position.set(Math.cos(t) * R, Math.sin(t) * R, 0); c.add(e); if (i % 3 === 0) { const o = new THREE.Mesh(new THREE.SphereGeometry(.008, 6, 5), toon(0x2c2438, id)); o.position.set(Math.cos(t) * (R + .018), Math.sin(t) * (R + .018), .012); c.add(o); } }
    add(new THREE.SphereGeometry(.024, 14, 10), 0xf0c25a, 0, .38, .368); add(new THREE.SphereGeometry(.013, 12, 8), 0x9fdcf2, 0, .383, .386); for (const [u, v] of [[0, .3], [.4, .42], [-.4, .42], [0, .6], [.62, .68], [-.62, .68], [.25, .82], [-.25, .82]]) { const [x, y, z] = at(u, v), n = Math.hypot(x, y - .3) || 1; add(new THREE.SphereGeometry(.009, 6, 5), 0xf0c25a, x * (1 + .003 / n), y + .003, z); } return [['chest', g]];
  }
  for (let i = 0; i < 40; i++) { const [x, y, z] = at(i / 39 * 2 - 1, 1); add(new THREE.SphereGeometry(.0085, 6, 5), gold, x, y, z); } // a gold hem
  add(new THREE.TorusGeometry(.092 * (b.neck > 1.15 ? 1.16 : 1), .012, 8, 26), gold, 0, .47, .235, [-.95, 0, 0]).scale.set(1, 1.35, 1.2); add(new THREE.SphereGeometry(.024, 14, 10), 0xf6e6b0, 0, .385, .355);
  /* stars: some are a cross, some are a dot. rig.stars lets the room make them twinkle */
  const glow = STAR.a ||= flat(0xfff3c4, id), pale = STAR.b ||= flat(0x9fb4f0, id); g.stars = [];
  [[0, .3, 1], [.42, .22, 0], [-.4, .36, 1], [.2, .52, 0], [-.18, .62, 1], [.56, .5, 1], [-.62, .6, 0], [.34, .78, 1], [-.44, .84, 1], [.02, .86, 0], [.78, .72, 0], [-.8, .4, 1], [.74, .3, 1], [-.14, .16, 0], [.62, .92, 0], [-.72, .88, 0], [.9, .52, 1], [-.92, .7, 1]].forEach(([u, v, big], i) => {
    const p = new THREE.Vector3(...at(u, v)), e = .02, n = new THREE.Vector3(...at(u + e, v)).sub(p).cross(new THREE.Vector3(...at(u, v + e)).sub(p)).normalize(); if (n.dot(new THREE.Vector3(p.x, p.y - .36, 0)) < 0) n.negate(); const s = new THREE.Group(); s.position.copy(p).addScaledVector(n, .005); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); for (const [w, h] of big ? [[.036, .011], [.011, .036]] : [[.015, .015]]) s.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, .004), i % 3 === 1 ? pale : glow)); s.ph = i * 1.7; g.add(s); g.stars.push(s);
  });
  return [['chest', g]];
}
const STAR = {};
/* an apron: a bib on the chest, a cloth around the belly with a pocket, a string around the neck and a bow on the back */
function apron(b, c, d) {
  const q = BONES.chest, g = new THREE.Group(), id = PIECE_ID.apron, f = b.fat, fl = b.fluff > .5 ? .034 : .006, U = 22, N = 14; g.position.set(-q[0], -q[1], -q[2]);
  const add = (geo, c, x, y, z, s, r) => { const e = new THREE.Mesh(geo, toon(c, id)); e.position.set(x, y, z); if (s) e.scale.set(...s); if (r) e.rotation.set(...r); e.castShadow = e.receiveShadow = true; g.add(e); return e; };
  const sheet = (at, c, z = 0) => { const pos = [], idx = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= U; i++) pos.push(...at(i / U * 2 - 1, j / N)); for (let j = 0; j < N; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, e = a + U + 1; idx.push(a, e, a + 1, a + 1, e, e + 1); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const m = new THREE.Mesh(G, toon(c, id)); m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; g.add(m); };
  const rx = .1 * f + fl, ry = .12 * f + fl * .7, oval = (a, z, k = 1) => [Math.sin(a) * rx * k, .39 - Math.cos(a) * ry * k, z], belly = (k = 1) => (u, v) => oval(u * 1.9, .15 - v * .33, k); sheet(belly(1.03), c);
  const w1 = Math.min(.1, .072 * (.4 + .6 * f) + fl * .5), bib = more => (u, v) => { const x = u * lerp(.05, w1, Math.min(1, v * 1.6)), z = .372 + (f - 1) * .05 + fl * .5 - v * v * .06; return [x, .455 - v * .2, z - x * x * 6 + more]; }; sheet(bib(0), c);
  for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(.0065, 6, 5), d, ...bib(.002)(i / 11 * 2 - 1, 1)); { const [x, y, z] = bib(.006)(0, .56); add(new THREE.BoxGeometry(.05, .034, .008), d, x - .005, y, z); add(new THREE.TorusGeometry(.011, .0045, 6, 12), d, x + .025, y + .001, z); for (const s of [-.014, .004]) add(new THREE.BoxGeometry(.006, .018, .006), d, x + s, y + .032, z); }
  for (let i = 0; i < 26; i++) add(new THREE.SphereGeometry(.0075, 6, 5), d, ...belly(1.04)(i / 25 * 2 - 1, 1)); const at = -.04, top = .39 + ry;
  add(new THREE.TorusGeometry(.088 * (b.neck > 1.15 ? 1.14 : 1), .0075, 8, 24), d, 0, .485, .255, [1, 1.45, 1.3], [-.95, 0, 0]); add(new THREE.TorusGeometry(1, .0085 / rx, 8, 34), d, 0, .39, at, [rx * 1.04, ry * 1.04, rx]);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(.027, 12, 8), d, s * .033, top + .014, at, [1.25, .55, .9], [0, 0, s * .35]); add(new THREE.BoxGeometry(.012, .006, .07), d, s * .022, top + .006, at - .04, null, [.1, s * -.4, 0]); } add(new THREE.SphereGeometry(.013, 10, 8), d, 0, top + .014, at);
  return [['chest', g]];
}
function lantern(b) {
  const q = BONES.t5, g = new THREE.Group(), h = new THREE.Group(), id = .29; g.position.set(0, .435 - q[1], -.9 - q[2]); g.add(h); h.scale.setScalar(1.55); const add = (geo, c, x, y, z, r) => { const e = new THREE.Mesh(geo, c.isMaterial ? c : toon(c, id)); e.position.set(x, y, z); if (r) e.rotation.set(...r); e.castShadow = !c.isMaterial; h.add(e); return e; }, C = (a, c, d) => new THREE.CylinderGeometry(a, c, d, 16), iron = 0x4c4279;
  add(new THREE.TorusGeometry(.034, .009, 6, 16), 0xe4576b, 0, -.004, 0); add(C(.005, .005, .06), iron, 0, -.06, 0); add(C(.02, .066, .034), iron, 0, -.103, 0); add(C(.05, .05, .1), STAR.g ||= flat(0xe6f58a, id), 0, -.17, 0); for (const i of [0, 1, 2, 3]) add(new THREE.BoxGeometry(.01, .1, .01), iron, Math.cos(i * 1.571 + .4) * .051, -.17, Math.sin(i * 1.571 + .4) * .051); add(C(.06, .056, .022), iron, 0, -.23, 0); add(new THREE.SphereGeometry(.012, 8, 6), 0xf0c25a, 0, -.246, 0);
  const mote = STAR.m ||= flat(0xf6ffb0, id); h.motes = [0, 1, 2, 3].map(i => { const e = new THREE.Mesh(new THREE.BoxGeometry(.018, .018, .018), mote); e.ph = i * 1.57; h.add(e); return e; }); const bug = new THREE.Mesh(new THREE.BoxGeometry(.02, .026, .02), toon(0x6b4a2c, id)); bug.position.set(.02, -.17, .045); h.add(bug); g.hang = h; return [['t5', g]];
}
/* stars twinkle, and the lantern always hangs straight down however the tail moves */
const Q3 = new THREE.Vector3();
const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E1 = new THREE.Euler();
/* glowing paw prints behind a cat with the cuffs from the arcade. They hang on the cat, but are moved so that they stay where they were left */
const PRINT = (() => { let g; return () => g ||= [[0, -.008, .02], [-.021, .016, .0095], [-.0075, .027, .0095], [.0075, .027, .0095], [.021, .016, .0095]].map(([x, z, r]) => new THREE.CylinderGeometry(r, r, .003, 10).translate(x, 0, z)); })();
function pawPrints(rig, g, t) {
  const o = rig.group; o.updateWorldMatrix(true, false); let P = g.trail; if (!P) { P = g.trail = new THREE.Group(); P.matrixAutoUpdate = false; P.l = Array.from({ length: 12 }, () => { const e = new THREE.Group(); for (const geo of PRINT()) e.add(new THREE.Mesh(geo, g.prints)); e.visible = false; e.left = 0; P.add(e); return e; }); P.n = 0; P.t = t; o.add(P); rig.pieces.push(P); }
  const at = Q3.setFromMatrixPosition(o.matrixWorld), dt = clamp(t - P.t, 0, .1), far = P.at ? at.distanceTo(P.at) : 9, k = o.scale.x; P.t = t; P.matrix.copy(o.matrixWorld).invert(); P.wait = (P.wait || 0) - dt; const shown = rig.wornKey === '?' || typeof APP !== 'undefined' && APP.name === 'room';
  if (far > .16 * k || shown && P.wait < 0) { const stand = far <= .16 * k, e = P.l[P.n++ % 12], s = P.n % 2 ? 1 : -1, yaw = Math.atan2(o.matrixWorld.elements[8], o.matrixWorld.elements[10]), a = stand ? P.n * 2.4 : 0, x = stand ? Math.sin(a) * .36 : s * .055, z = stand ? Math.cos(a) * .36 : -.2; if (!stand || P.at) { e.position.set(at.x + (x * Math.cos(yaw) + z * Math.sin(yaw)) * k, at.y + .012, at.z + (z * Math.cos(yaw) - x * Math.sin(yaw)) * k); e.rotation.y = stand ? yaw + a : yaw; e.left = 1.9; } P.at = (P.at || new THREE.Vector3()).copy(at); P.wait = .45; }
  for (const e of P.l) { e.left -= dt; e.visible = e.left > 0 && !(e.left < .5 && Math.floor(e.left * 12) % 2); e.scale.setScalar(k * 1.35 * Math.min(1, .55 + e.left)); }
}
function live(rig, t) { for (const g of rig.pieces || []) { if (g.prints) pawPrints(rig, g, t); if (g.bob) g.bob.position.y = Math.sin(t * 1.5) * .008; g.flames?.forEach((e, i) => e.scale.set(1, 1, .75 + Math.sin(t * 21 + i * 2) * .16 + Math.sin(t * 34) * .1)); if (g.sway) { g.getWorldQuaternion(Q1).invert(); g.sway.quaternion.copy(Q1).multiply(Q2.setFromEuler(E1.set(Math.sin(t * 1.3) * .1, 0, Math.sin(t * 1.7) * .12))); } g.wings?.forEach(w => { w.rotation.z = w.side * (.25 + Math.sin(t * 2.6) * .22); }); g.stars?.forEach(s => { const v = Math.sin(t * 1.6 + s.ph); s.visible = v > -.72; s.scale.setScalar(v > .55 ? 1.35 : 1); }); if (g.hang) { g.getWorldQuaternion(Q1).invert(); g.hang.quaternion.copy(Q1).multiply(Q2.setFromEuler(E1.set(Math.sin(t * 1.7) * .12, 0, Math.sin(t * 1.3) * .16))); g.hang.motes.forEach(m => { const a = t * .9 + m.ph; m.position.set(Math.cos(a) * (.1 + .03 * Math.sin(t + m.ph)), -.14 + Math.sin(t * 1.9 + m.ph) * .07, Math.sin(a) * .1); m.visible = Math.sin(t * 2.3 + m.ph * 2) > -.5; }); } } }

/* a onesie is the cat's own skin, a little larger, without the face, paws and tail. So it bends exactly as the cat does */
const SHORT = new Set(['raincoat', 'tuxedo', 'kimono']); // coats that end above the knee
const SUIT = {}, SUIT_IN = new Set(['hips', 'chest', 'neck', 'flU', 'frU', 'hlU', 'hrU', 'flL', 'frL', 'hlL', 'hrL'].map(n => BONE_NAMES.indexOf(n)));
function suitArea(geo, m) { // which points of the skin the suit covers
  const P = (geo.full || geo.attributes.position).array, SI = geo.attributes.skinIndex.array, SW = geo.attributes.skinWeight.array, n = P.length / 3, ok = new Uint8Array(n);
  for (let v = 0; v < n; v++) { let w = 0; for (let k = 0; k < 4; k++) if (SUIT_IN.has(SI[v * 4 + k])) w += SW[v * 4 + k] / 255; const y = P[v * 3 + 1], z = P[v * 3 + 2]; ok[v] = w > .55 && !(y > .53 && z > .27) && !(SHORT.has(m) && y < .205); } return ok;
}
/* the skin under a suit is not drawn. Where a cat bends, it came through the suit as dots of fur. A small rim stays, a little deeper than the skin was, so there is no gap at the neck, the paws and the tail */
function hideSkin(rig) {
  for (const geo of [rig.mesh.geometry, rig.other]) { if (!geo) continue; geo.bare ||= geo.index; geo.full ||= geo.attributes.position; const m = rig.suitKey && WEAR_LOOK[rig.suitKey].m, cut = rig.suitKey && ((geo.cuts ||= {})[SHORT.has(m) ? 'short' : 'long'] ||= cutSkin(geo, m)); geo.setIndex(cut ? cut.index : geo.bare); geo.setAttribute('position', cut ? cut.position : geo.full); }
}
function cutSkin(geo, m) { // two rings of triangles stay under the edge of the suit
  const I = geo.bare.array, ok = suitArea(geo, m), idx = [], p = new Float32Array(geo.full.array), N = geo.attributes.normal.array, all = (l, i) => l[I[i]] && l[I[i + 1]] && l[I[i + 2]]; let deep = ok;
  for (let ring = 0; ring < 2; ring++) { const was = deep; deep = was.slice(); for (let i = 0; i < I.length; i += 3) if (!all(was, i)) deep[I[i]] = deep[I[i + 1]] = deep[I[i + 2]] = 0; }
  for (let i = 0; i < I.length; i += 3) if (!all(deep, i)) idx.push(I[i], I[i + 1], I[i + 2]);
  for (let v = 0; v < ok.length; v++) if (ok[v]) for (let k = 0; k < 3; k++) p[v * 3 + k] -= N[v * 3 + k] / 127 * .03;
  return { index: new THREE.BufferAttribute(new geo.bare.array.constructor(idx), 1), position: new THREE.BufferAttribute(p, 3) };
}
// Sample in bind space so the five points stay crisp across fur triangles and poses.
function parfaitStars(material, gold) {
  const coat = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'coat-parfait';
  material.onBeforeCompile = s => {
    coat(s);
    s.uniforms.uGold = { value: gold };
    s.vertexShader = 'varying vec3 vCloth;\n' + s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvCloth = position;');
    s.fragmentShader = `
      varying vec3 vCloth;
      uniform float uGold;
      bool sugarStar(vec2 p, float size) {
        // Fold into one half-point, then test against the straight outer edge.
        float angle = abs(mod(atan(p.x, p.y) + .628319 + .32, 1.256637) - .628319);
        return length(p) * (cos(angle) + 2.98 * sin(angle)) < size;
      }
    ` + s.fragmentShader.replace('float own =', `
      float arc = .16 * atan(vCloth.y - .39, abs(vCloth.x));
      bool star = sugarStar(vec2(vCloth.z - .105, (arc - .082) * .85), .069)
               || sugarStar(vec2(vCloth.z + .185, (arc - .052) * .78), .075)
               || sugarStar(vec2(vCloth.x, (vCloth.z + .185) * .86), .080) && vCloth.y > .43;
      float own = star ? uGold :`);
  };
}

function suit(rig, breed, key) {
  const src = rig.mesh.geometry, P = (src.full || src.attributes.position).array, N = src.attributes.normal.array, n = P.length / 3, p = WEAR_LOOK[key], pos = new Float32Array(P), rows = new Float32Array(n * 2), ok = suitArea(src, p.m), c = p.even ? evenRow(p.c) : row(p.c), d = p.d == null ? c : row(p.d), white = row(0xfbf2e4), trim = p.trim != null ? row(p.trim) : c;
  const padded = p.m === 'duskwhisper' || p.m === 'dawnwing';
  const thickness = kindOf(key) === 'coat' ? .017 : .013;
  for (let v = 0; v < n; v++) {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    // Quilt the body and taper the padding toward the cuffs and neckline.
    const loft = padded ? .031 * THREE.MathUtils.smoothstep(y,.05,.31) * (1 - THREE.MathUtils.smoothstep(y,.45,.55)) : 0;
    for (let k = 0; k < 3; k++) pos[v * 3 + k] += N[v * 3 + k] / 127 * (thickness + loft);
    const leg = y < .28; let i = c; if (p.m === 'bee') i = !leg && z < .16 && Math.floor((z + 1) * 11) % 2 ? d : c; if (p.m === 'pumpkin') i = !leg && Math.abs(((Math.atan2(x, y - .39) * 3.2) % 1 + 1) % 1 - .5) > .38 ? d : c; if (p.m === 'dino') i = !leg && N[v * 3 + 1] < -70 ? d : c; if (p.m === 'space') i = y < .13 && y > .09 || Math.abs(z - .13) < .02 && !leg ? d : c; if (p.m === 'bee' && leg) i = d;
    if (p.m === 'raincoat') i = y < .225 || Math.abs(x) < .009 && y > .38 ? d : c; if (p.m === 'ghost') i = y < .15 ? d : c;
    if (p.m === 'tuxedo') i = Math.abs(x) < .034 && (y < .4 || z > .2) && !leg ? trim : y < .225 ? d : c;
    if (p.m === 'kimono') { const o = cell3(x * 12 + 3, y * 12, z * 11); i = !leg && Math.abs(z + .05) < .052 ? (Math.abs(z + .05) < .012 ? trim : d) : y < .23 ? d : o < .2 ? d : o < .36 ? trim : c; }
    if (p.m === 'pyjamas') i = leg ? (y < .115 ? d : Math.floor(y * 38) % 3 ? c : d) : Math.floor((z + 1) * 38) % 3 ? c : d;
    if (padded) {
      i = leg ? (y < .085 ? trim : y < .125 ? d : c) : (y < .34 || z > .21 ? d : c);
    }
    if (p.m === 'berrycup') {
      const band = z + .025 + .09 * (y-.4);
      i = leg ? (y < .16 ? d : c) : Math.abs(band) < .047 || z > .19 ? d : c;
    }
    if (p.m === 'cookiepup') {
      const chip = Math.sin(80*z+34*y)+Math.cos(77*y-15*x);
      i = leg ? (y < .155 ? d : c) : y < .34 || Math.abs(z+.07)<.041 ? trim : chip > 1.63 ? d : c;
    }
    if (p.m === 'candywrap') {
      const wave = Math.sin(35*z+1.5*Math.cos(y*37)+x*4);
      i = leg ? (y < .135 ? trim : c) : wave > .42 ? d : wave < -.74 ? white : c;
    }
    if (p.m === 'mallowcat') {
      const seed = Math.floor((z+1)*12);
      const sprinkle = Math.sin(z*78+x*27)+Math.cos(y*79+seed*2);
      i = leg ? (y < .13 ? d : c) : sprinkle > 1.74 ? (seed%2 ? trim : row(0xff9c9d)) : c;
    }
    if (p.m === 'dairycow') {
      const spots = Math.sin(26 * z + 7 * y) + Math.cos(29 * y - 6 * x) + Math.sin(22 * x + 9 * z);
      i = leg ? (y < .125 ? d : c) : spots > .67 ? d : c;
    }
    if (p.m === 'fortunecat') {
      const sash = Math.abs(z + .06 - .4 * x);
      i = leg ? (y < .14 ? d : c) : sash < .034 ? trim : sash < .082 ? d : c;
    }
    if (p.m === 'petalpounce') {
      const edge = .418 + .029 * Math.cos(z * 48);
      i = leg ? (y < .14 ? trim : c) : y > edge ? c : y > edge - .037 ? d : trim;
    }
    if (p.m === 'emberstripe') {
      const stripe = Math.cos(40 * z - 16 * Math.abs(x) + 6 * y);
      i = leg ? (y < .15 ? d : c) : y < .34 ? trim : stripe > .28 ? d : c;
    }
    if (p.m === 'stormmane') {
      const bolt = Math.abs(z + .04 + .048 * Math.sin(44 * y));
      i = leg ? (y < .14 ? trim : c) : bolt < .032 ? trim : bolt < .085 || z > .175 ? d : c;
    }
    if (p.m === 'lynx') {
      // Gold cuffs and a chevron across the saddle, following the skinned coat.
      const seam = z + .085 - .65 * Math.abs(x);
      if (leg) i = z < 0 ? d : y > .095 && y < .15 ? trim : c;
      else i = Math.abs(seam) < .023 ? trim : seam < 0 ? d : c;
    }
    rows[v * 2] = rows[v * 2 + 1] = i; }
  const I = (src.bare || src.index).array, idx = []; for (let i = 0; i < I.length; i += 3) if (ok[I[i]] && ok[I[i + 1]] && ok[I[i + 2]]) idx.push(I[i], I[i + 1], I[i + 2]); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); for (const a of ['normal', 'skinIndex', 'skinWeight']) G.setAttribute(a, src.attributes[a]); G.setAttribute('aRow', new THREE.BufferAttribute(rows, 2)); G.setAttribute('aDirt', new THREE.BufferAttribute(new Uint8Array(n).fill(255), 1, true)); G.setAttribute('aTip', new THREE.BufferAttribute(new Uint8Array(n), 1, true)); G.setIndex(idx);
  const m = new THREE.SkinnedMesh(G, coatMaterial(PIECE_ID.onesie, { value: 0 }, { value: new THREE.Vector3() }));
  if (p.m === 'berrycup') parfaitStars(m.material, trim);
  m.bind(rig.mesh.skeleton, rig.mesh.bindMatrix); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; rig.group.add(m); return m;
}
/* takes off what the cat wears and puts these on */
function dressRig(rig, breed, keys) {
  for (const g of rig.pieces || []) { g.parent.remove(g); g.traverse(m => m.geometry?.dispose()); } rig.pieces = []; const b = BREEDS[breed]; rig.eyes.forEach((e, i) => { e.off = keys.includes('shades') || keys.includes('heartglass') || i === 0 && keys.includes('eyepatch'); });
  for (const k of keys) if (WEAR_LOOK[k]) { for (const [bone, g] of piece(k, b)) { rig.bone[bone].add(g); rig.pieces.push(g); } if (['onesie', 'coat'].includes(kindOf(k))) rig.pieces.push(suit(rig, breed, k)); } rig.suitKey = keys.find(k => WEAR_LOOK[k] && ['onesie', 'coat'].includes(kindOf(k))); hideSkin(rig); rig.live = rig.pieces.some(g => g.stars || g.hang || g.wings || g.prints || g.flames || g.sway || g.bob);
}
/* a picture of one piece on its own */
function wearPic(key) { const cut = ['onesie', 'coat'].includes(kindOf(key)); return PIC['W' + key] ||= studio(40, 34, s => { const g = new THREE.Group(), b = BREEDS.siamese; if (cut) { const q = G.cats[0], r = buildCat(q, .4); dressRig(r, q.breed, [key]); r.mesh.material.visible = false; /* only the body: the hood hangs on its bones */ const h = new THREE.Group(); h.add(r.group); applyPose(r, pose({ ...POSE.sit, head: -.3, neck: -.2 })); g.add(h); } else for (const [bone, q] of piece(key, b)) { q.position.x += BONES[bone][0]; q.position.y += BONES[bone][1]; q.position.z += BONES[bone][2]; g.add(q); } s.add(g); g.rotation.y = kindOf(key) === 'cape' ? 2.4 : YAW - (cut ? .15 : .4); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(V(0, 0, 0)), z = bb.getSize(V(0, 0, 0)), w = Math.max(z.x, z.z) * 1.15, h = z.y * .87 + Math.max(z.x, z.z) * .5; if (WEAR_LOOK[key].even) s.children[0].position.set(1, 6, 5); /* one clean shadow on one side */ if (cut) { c.set(0, .44, 0); view.turn(TILT_HOME, YAW); view.back.set(0xffffff); view.aim(c, 35, 0); } else { view.turn(TILT_HOME, YAW); view.back.set(0xffffff); view.aim(c, Math.min(36 / w, 30 / h), 0); } view.faces([]); }); }
