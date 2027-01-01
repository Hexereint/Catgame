/* cat-model.js: builds each cat in code.
   A breed is a list of soft shapes (capsules) blended into one skin, meshed with
   surface nets, coloured by a coat function and bound to a skeleton. */
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647 - 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const u = smooth(x - X), v = smooth(y - Y), w = smooth(z - Z);
  const c = (a, b, d) => hash3(X + a, Y + b, Z + d);
  return lerp(
    lerp(lerp(c(0,0,0), c(1,0,0), u), lerp(c(0,1,0), c(1,1,0), u), v),
    lerp(lerp(c(0,0,1), c(1,0,1), u), lerp(c(0,1,1), c(1,1,1), u), v), w);
}
/* distance to nearest scattered point, for rosettes */
function cell3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let best = 9;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    const i = X + a, j = Y + b, k = Z + c;
    const dx = i + .2 + .6 * hash3(i, j, k) - x, dy = j + .2 + .6 * hash3(i + 7, j, k) - y, dz = k + .2 + .6 * hash3(i, j + 7, k) - z;
    best = Math.min(best, dx * dx + dy * dy + dz * dz);
  }
  return Math.sqrt(best);
}

/* skeleton: name -> [x, y, z, parent], facing +z. Proportions follow a real cat: shoulder height .5,
   nose to rump about .95, head about a fifth of that. Legs are bound straight and bent by IK, so the
   binding pose reaches a little below the floor. */
const LEG = { f1: .17, f2: .19, h1: .17, h2: .165, hockY: .11, hockZ: .035 };
const BONES = {
  pivot: [0, 0, 0, null], hips: [0, .40, -.25, 'pivot'], chest: [0, .40, -.01, 'hips'],
  neck: [0, .44, .20, 'chest'], head: [0, .545, .325, 'neck'],
  earL: [.045, .625, .365, 'head'], earR: [-.045, .625, .365, 'head'],
  flU: [.055, .38, .19, 'chest'], flL: [.055, .21, .19, 'flU'], flF: [.055, .02, .19, 'flL'],
  frU: [-.055, .38, .19, 'chest'], frL: [-.055, .21, .19, 'frU'], frF: [-.055, .02, .19, 'frL'],
  hlU: [.055, .385, -.25, 'hips'], hlL: [.055, .215, -.25, 'hlU'], hlF: [.055, .05, -.25, 'hlL'],
  hrU: [-.055, .385, -.25, 'hips'], hrL: [-.055, .215, -.25, 'hrU'], hrF: [-.055, .05, -.25, 'hrL'],
  t0: [0, .435, -.345, 'hips'], t1: [0, .435, -.445, 't0'], t2: [0, .435, -.545, 't1'],
  t3: [0, .435, -.645, 't2'], t4: [0, .435, -.745, 't3'], t5: [0, .435, -.845, 't4'],
  jaw: [0, .547, .392, 'head'] // last, because the baked bodies count the bones
};
const BONE_NAMES = Object.keys(BONES);
const PINK = 0xd98f8f;
const HEAD = [0, .575, .375], HEAD_SCALE = 1.85; // coat patterns are written for a larger head

function shapes(b) {
  const S = [], H = HEAD;
  const add = (bone, a, c, r1, r2, k = .035, s = null) => S.push({ bone: BONE_NAMES.indexOf(bone), a, c, r1, r2, k, s });
  const f = b.fat, g = b.leg, slim = [.8, 1, 1];
  add('hips', [0, .395, -.27], [0, .395, -.02], .105 * f, .1 * f, .04, slim);
  add('chest', [0, .392, -.02], [0, .388, .17], .1 * f, .115 * f, .04, slim);
  add('chest', [0, .47, .1], [0, .47, .15], .045, .045, .05); // withers
  add('neck', [0, .43, .19], [0, .55, .335], .078 * b.neck, .066 * b.neck, .05);
  const hr = b.head;
  add('head', [0, H[1], H[2] - .02], [0, H[1] - .004, H[2] + .02], hr, hr * .93, .03, [1, .92, 1]);
  add('head', [0, H[1] - .012, H[2] + .055], [0, H[1] - .024, H[2] + .088 + b.muzzle], .038, .024, .03); // bridge of the nose
  for (const s of [1, -1]) {
    add('head', [s * .042, H[1] - .025, H[2] + .01], [s * .045, H[1] - .03, H[2] + .03], .044 * b.cheek, .04 * b.cheek, .03);
    add('head', [s * .014, H[1] - .038, H[2] + .065], [s * .013, H[1] - .04, H[2] + .083 + b.muzzle], .026, .021, .02);
    const e = s > 0 ? 'earL' : 'earR';
    if (b.curl) { add(e, [s * .05, H[1] + .05, H[2] - .012], [s * .072, H[1] + .098, H[2] - .014], b.earW, .024, .014, [1, 1, .55]); add(e, [s * .073, H[1] + .1, H[2] - .018], [s * .05, H[1] + .134, H[2] - .07], .022, .006, .012, [1, 1, .7]); } // up first, then over to the back
    else add(e, [s * .05, H[1] + .05, H[2] - .015], [s * (.062 + b.earOut), H[1] + .072 + b.ear, H[2] - .02], b.earW, .005, .014, [1, 1, .5]);
    const F = s > 0 ? 'fl' : 'fr', B = s > 0 ? 'hl' : 'hr', x = s * .055;
    add(F + 'U', [s * .05, .41, .17], [x, .22, .19], .068 * g, .037 * g, .035);
    add(F + 'L', [x, .21, .19], [x, .035, .19], .036 * g, .025 * g, .018);
    add(F + 'F', [x, .015, .192], [x, -.005, .222], .027 * g, .026 * g, .014);
    add(B + 'U', [s * .05, .362, -.245], [x, .225, -.245], .078 * g, .05 * g, .035);
    add(B + 'L', [x, .215, -.25], [x, .06, -.25], .044 * g, .025 * g, .018);
    add(B + 'F', [x, .05, -.25], [x, -.045, -.222], .025 * g, .024 * g, .014);
    add(B + 'F', [x, -.052, -.215], [x, -.058, -.185], .027 * g, .025 * g, .014);
  }
  if (b.bob != null) { add('t0', [0, .42, -.325], [0, .435, -.345], .05, .034, .035); if (b.bob) { add('t0', [0, .445, -.375], [0, .455, -.395], b.bob * .9, b.bob, .014); for (let i = 0; i < 7; i++) { const a = i * .9, x = Math.sin(a) * .8, y = Math.cos(a) * .8; add('t0', [x * .03, .452 + y * .03, -.392], [x * b.bob * 1.15, .456 + y * b.bob * 1.15, -.415], .024, .008, .012); } } }
  else for (let i = 0; i < 6; i++) {
    const at = q => b.tailShape ? b.tailShape[q] : b.tail * (b.plume ? .6 + .5 * Math.sin((q + .6) / 6.6 * Math.PI) : 1 - q * .08);
    add('t' + i, [0, .435, -.325 - i * .1], [0, .435, -.425 - i * .1], at(i), at(i + 1), .02);
  }
  if (b.tufts) for (const s of [1, -1]) add(s > 0 ? 'earL' : 'earR', [s * (.062 + b.earOut), H[1] + .066 + b.ear, H[2] - .02], [s * (.068 + b.earOut), H[1] + .1 + b.ear, H[2] - .024], .008, .003, .006);
  if (b.fur) b.fur(add, S);
  else if (b.fluff > .5) { // ruff, cheek and flank fur
    add('chest', [0, .42, .24], [0, .3, .26], .062, .03, .04);
    for (const s of [1, -1]) {
      add('head', [s * .06, H[1] - .025, H[2] - .02], [s * .095, H[1] - .07, H[2] - .03], .034, .008, .025);
      add('hips', [s * .055, .3, -.29], [s * .06, .23, -.33], .05, .015, .04);
      add('hips', [s * .03, .32, -.1], [s * .03, .29, .1], .05, .05, .04);
    }
  }
  return S;
}

/* ---------- fur looks ----------
   At this size a single hair is noise, so long fur is drawn as tufts: tapered locks that step two or three
   pixels out of the outline. They are part of the skin, so light and shade fall on whole clumps.
   A look changes the shape and the colours and keeps the skeleton, so every pose and move still works. */
function lock(add, bone, root, dir, len, r1, r2, k, mat) {
  const L = Math.hypot(...dir) || 1; add(bone, root, root.map((v, i) => v + dir[i] / L * len), r1, r2, k);
  return Object.assign(lock.S[lock.S.length - 1], { lock: true, mat });
}
const RINGS = [['chest', .13], ['chest', .04], ['hips', -.05], ['hips', -.14], ['hips', -.23], ['hips', -.31]]; // where locks grow along the body
const FUR = {
  groomed(add, S) { // brushed out: the volume comes from big smooth shapes, and a few soft tufts finish the edges
    lock.S = S;
    add('neck', [0, .445, .225], [0, .39, .245], .07, .085, .04); // ruff, widest at the chest, then drawn in to a bib
    add('chest', [0, .4, .235], [0, .315, .255], .075, .04, .05);
    for (const s of [1, -1]) {
      add('neck', [s * .05, .425, .2], [s * .078, .365, .2], .056, .056, .035);
      add('chest', [s * .012, .36, .08], [s * .014, .36, .0], .07, .072, .05); // long coat lying over the flanks
      add('hips', [s * .02, .355, -.08], [s * .052, .345, -.24], .072, .086, .05);
      add(s > 0 ? 'hlU' : 'hrU', [s * .07, .33, -.265], [s * .074, .24, -.3], .072, .04, .05); // trousers
      lock(add, 'head', [s * .064, HEAD[1] - .03, HEAD[2] - .035], [s, -.65, -.4], .082, .036, .003, .016); // cheeks
      lock(add, 'neck', [s * .092, .365, .205], [s * .6, -.8, -.3], .096, .042, .003, .014); // bottom of the ruff
      lock(add, 'chest', [s * .034, .34, .25], [s * .3, -1, .05], .08, .034, .004, .016);
      lock(add, s > 0 ? 'hlU' : 'hrU', [s * .084, .29, -.3], [s * .5, -.6, -.8], .115, .044, .003, .014); // back of the thigh
    }
    lock(add, 'chest', [0, .335, .262], [0, -1, .08], .1, .036, .004, .016);
    lock(add, 't5', [0, .435, -.9], [0, .12, -1], .11, .032, .006, .02); // tapered tip of the plume
  },
  fluffy(add, S) {
    lock.S = S;
    add('chest', [0, .42, .24], [0, .31, .265], .075, .045, .04);
    for (const s of [1, -1]) {
      add('hips', [s * .055, .3, -.29], [s * .06, .23, -.33], .058, .02, .04);
      add('hips', [s * .03, .32, -.1], [s * .03, .29, .1], .055, .055, .04);
      // cheeks and ear tips
      lock(add, 'head', [s * .062, HEAD[1] - .012, HEAD[2] - .02], [s, -.35, -.35], .066, .034, .005, .02);
      lock(add, 'head', [s * .055, HEAD[1] - .045, HEAD[2] - .01], [s * .8, -.8, -.2], .066, .032, .005, .02);
      // trousers and the backs of the legs
      for (let i = 0; i < 3; i++) lock(add, s > 0 ? 'hlU' : 'hrU', [s * (.055 + i * .012), .345 - i * .045, -.275], [s * .35, -.75, -1 + i * .2], .1, .046, .007, .016);
      lock(add, s > 0 ? 'flU' : 'frU', [s * .06, .31, .165], [s * .3, -.8, -.7], .085, .034, .006, .016);
    }
    // ruff: a double collar of big locks
    for (let q = 0; q < 2; q++) for (let i = -3; i < 4; i++) {
      const a = (i + (q ? .5 : 0)) * .52, x = Math.sin(a), y = -Math.cos(a);
      lock(add, q ? 'chest' : 'neck', [x * .062, .455 + y * .05 - q * .045, .225 + Math.cos(a) * .025 - q * .015], [x * 1.1, y * .9 - .25, .35 - q * .3], .1, .042, .006, .014);
    }
    // body: overlapping rows that lie back and out
    RINGS.forEach(([bone, z], n) => { for (let i = 0; i < 5; i++) for (const s of [1, -1]) {
      const a = .12 + (i + (n % 2) * .5) * .55, x = Math.sin(a) * s, y = Math.cos(a);
      lock(add, bone, [x * .07, .395 + y * .092, z], [x * 1.05, y * (y > 0 ? .5 : .75) - .22, -1], .115 + .02 * hash3(n, i, s), .04, .004, .009);
    } });
    // plume
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      const a = (j + (i % 2) * .5) * Math.PI * .4, R = [.03, .042, .05, .052, .045, .025][i], x = Math.sin(a), y = Math.cos(a);
      lock(add, 't' + i, [x * R * .7, .435 + y * R * .7, -.335 - i * .1], [x * .8, y * .8, -1], [.085, .1, .11, .11, .1, .09][i], .034, .005, .014);
    }
  },
  trimmed(add, S) { // clipped short; the head and the end of the tail keep their fur
    lock.S = S;
    for (const s of [1, -1]) {
      lock(add, 'head', [s * .06, HEAD[1] - .02, HEAD[2] - .02], [s, -.5, -.3], .058, .034, .006, .02);
      lock(add, 'head', [s * .045, HEAD[1] - .05, HEAD[2] - .015], [s * .6, -1, -.2], .045, .03, .006, .02);
    }
    add('t5', [0, .435, -.83], [0, .435, -.9], .046, .042, .02);
    for (let j = 0; j < 5; j++) { const a = j * Math.PI * .4, x = Math.sin(a), y = Math.cos(a); lock(add, 't5', [x * .026, .435 + y * .026, -.86], [x * .7, y * .7, -1], .085, .026, .005, .014); }
  },
  neglected(add, S) { // fur has clumped: few heavy locks of uneven length, hanging, with bare gaps between
    lock.S = S; const h = (i, j) => hash3(i * 7 + 3, j * 5 + 1, 11);
    for (const s of [1, -1]) {
      lock(add, 'head', [s * .06, HEAD[1] - .03, HEAD[2] - .015], [s * .55, -1, -.1], s > 0 ? .085 : .06, .026, .008, .01);
      lock(add, 'head', [s * .072, HEAD[1] + .005, HEAD[2] - .03], [s, -.5, -.4], s > 0 ? .04 : .06, .022, .007, .01);
      lock(add, s > 0 ? 'hlU' : 'hrU', [s * .075, .32, -.285], [s * .3, -1, -.45], s > 0 ? .13 : .09, .032, .01, .01, s > 0);
      lock(add, s > 0 ? 'flU' : 'frU', [s * .068, .3, .165], [s * .3, -1, -.4], s > 0 ? .07 : .1, .024, .009, .008);
    }
    [[-.06, .13, 1], [-.015, .085, 0], [.045, .15, 0]].forEach(([x, len, m]) => lock(add, 'chest', [x, .385, .245], [x * 3, -1, .12], len, .03, .01, .01, !!m));
    RINGS.forEach(([bone, z], n) => { for (let i = 0; i < 3; i++) for (const s of [1, -1]) {
      const q = h(n * 2 + (s > 0), i); if (q < .34) continue; // a gap
      const a = .75 + i * .62 + (q - .5) * .5, x = Math.sin(a) * s, y = Math.cos(a);
      lock(add, bone, [x * .074, .39 + y * .088, z + (q - .5) * .04], [x * .9, -.75 + y * .35, -.6], .055 + q * .11, .021 + q * .015, .009, .007, q > .84);
    } });
    for (let i = 1; i < 6; i++) { const q = h(i, 9), s = i % 2 ? 1 : -1; lock(add, 't' + i, [0, .43, -.35 - i * .1], [s * .5, -.9, -.7], .05 + q * .05, .02, .006, .008, i === 3); }
  }
};
const PROPER_SIT = { pitch: -.98, spine: .1, flx: .024, frx: -.024, flz: .15, frz: .15, neck: -.2, head: -.12, side: .45, tail: -.3 }; // upright, front paws together, tail in one long curve
const LOOKS = {
  ragdoll: {
    fluffy: { name: 'Fluffy', neck: 1.25, tail: .046, fluff: .7, fur: FUR.fluffy, under: { 0xeadcc2: 0xd3bd98, 0xc2a37c: 0xa88560, 0xfffaf0: 0xe6d9cb } },
    brushed: { name: 'Brushed', neck: 1.25, tailShape: [.036, .06, .08, .086, .074, .05, .024], fluff: 1, smoothBody: .12, margin: .0825, // whole mesh steps, so the face is cut exactly as it was before the coats
      fur: FUR.groomed, sit: PROPER_SIT },
    trimmed: { name: 'Trimmed', fat: .9, leg: .86, neck: .84, tail: .022, plume: false, fluff: 0, fur: FUR.trimmed, tone: 'trimmed' },
    neglected: { name: 'Neglected', fat: .95, leg: .92, neck: .95, tail: .02, plume: false, fluff: .35, fur: FUR.neglected, under: { 0xc9b99c: 0x9c8468, 0x9c8468: 0x7b654f, 0xdcd2be: 0xb3a48c }, tone: 'neglected' }
  }
};
function shapeDist(s, x, y, z) {
  let px = x - s.a[0], py = y - s.a[1], pz = z - s.a[2], m = 1;
  let bx = s.c[0] - s.a[0], by = s.c[1] - s.a[1], bz = s.c[2] - s.a[2];
  if (s.s) { px /= s.s[0]; py /= s.s[1]; pz /= s.s[2]; bx /= s.s[0]; by /= s.s[1]; bz /= s.s[2]; m = Math.min(...s.s); }
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  px -= bx * t; py -= by * t; pz -= bz * t;
  return (Math.sqrt(px * px + py * py + pz * pz) - s.r1 - (s.r2 - s.r1) * t) * m;
}

/* every shape that can be built: the breeds from js/data/breeds.js, and a neglected version of each long coat */
const BREEDS = {};
for (const k in BREED_LIST) BREEDS[k] = Object.assign({ label: BREED_LIST[k].n }, BREED_LIST[k].body, BREED_LIST[k].body.long && !BREED_LIST[k].body.noFur ? { fur: FUR.groomed } : {});
const ROUGH = { fat: -.13, leg: -.12, neckK: .8, tail: .021, tailShape: null, plume: false, fluff: .35, smoothBody: 0, margin: .0825, fur: FUR.neglected };
const bodyOf = key => { const [k, rough] = key.split('.'), b = BREEDS[k]; return rough ? Object.assign({}, b, ROUGH, { fat: b.fat + ROUGH.fat, leg: b.leg + ROUGH.leg, neck: b.neck * ROUGH.neckK }) : b; };
const PARTS = ['body', 'head', 'ear', 'tail', 'legU', 'legL', 'foot'], PART = n => /^t\d/.test(n) ? 'tail' : /^ear/.test(n) ? 'ear' : n === 'head' ? 'head' : /U$/.test(n) ? 'legU' : /L$/.test(n) ? 'legL' : /F$/.test(n) ? 'foot' : 'body';

/* ---------- mesh the soft shapes (surface nets) ---------- */
function sculpt(b) {
  const S = shapes(b), step = .0165;
  const reach = (x, y, z, r) => { let m = 9; const D = S.map(s => { const d = shapeDist(s, x, y, z); m = Math.min(m, d); return d; }); return S.filter((s, i) => D[i] < m + r); }; // only the shapes that matter near a point
  const field = (x, y, z, fur = true, near = S) => {
    let d = 1;
    for (const s of near) {
      const e = shapeDist(s, x, y, z), h = clamp(.5 + .5 * (d - e) / s.k, 0, 1);
      d = d + (e - d) * h - s.k * h * (1 - h);
    }
    if (fur && b.fluff && d < .08) {
      const face = Math.hypot(x, y - HEAD[1] + .01, z - HEAD[2] - .08);
      const m = clamp((face - .085) * 14, 0, 1) * clamp((y - .06) * 7, 0, 1);
      const f = b.smoothBody ? lerp(b.smoothBody, b.fluff, clamp((z - .27) * 14, 0, 1) * clamp((y - .49) * 20, 0, 1)) : b.fluff; // a groomed coat is only full around the face
      d -= f * m * .03 * (noise3(x * 20, y * 12, z * 17) - .3);
      if (b.wool && y < .655) d -= m * .046 * (noise3(x * 24 + 9, y * 24, z * 24) - .42); // curls stand out as small knobs
    }
    return d;
  };
  const wide = b.margin || (b.fur ? .08 : 0), lo = [-.18 - wide, -.11, -1.02 - wide], hi = [.18 + wide, .78, .53];
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / step) + 1), [nx, ny, nz] = n;
  const F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  // sample blocks first and skip the ones far from the skin
  const at = (i, j, k, near) => field(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step, true, near), B = 5;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const mid = at(i + 2, j + 2, k + 2), skip = Math.abs(mid) > step * 7.5, near = skip ? S : reach(lo[0] + (i + 2) * step, lo[1] + (j + 2) * step, lo[2] + (k + 2) * step, .22);
    for (let c = k; c < Math.min(nz, k + B); c++) for (let d = j; d < Math.min(ny, j + B); d++) for (let e = i; e < Math.min(nx, i + B); e++) F[id(e, d, c)] = skip ? mid : at(e, d, c, near);
  }
  const V = new Int32Array(F.length).fill(-1), pos = [], idx = [];
  const E = [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = []; let neg = 0;
    for (let q = 0; q < 8; q++) { c[q] = F[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) neg++; }
    if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, m = 0;
    for (const [p, q] of E) if (c[p] < 0 !== c[q] < 0) {
      const t = c[p] / (c[p] - c[q]);
      x += lerp(p & 1, q & 1, t); y += lerp(p >> 1 & 1, q >> 1 & 1, t); z += lerp(p >> 2, q >> 2, t); m++;
    }
    V[id(i, j, k)] = pos.length / 3;
    pos.push(lo[0] + (i + x / m) * step, lo[1] + (j + y / m) * step, lo[2] + (k + z / m) * step);
  }
  const quad = (a, b2, c, d, flip) => flip ? idx.push(a, c, b2, a, d, c) : idx.push(a, b2, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !s);
    if (s !== F[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !s);
    if (s !== F[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !s);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), part = new Uint8Array(N), kind = new Uint8Array(N), dirt = new Float32Array(N), tip = new Float32Array(N);
  const si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  for (let v = 0; v < N; v++) {
    const p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], e = .024, close = reach(...p, .16);
    const g = [0, 1, 2].map(a => { const u = [...p], w = [...p]; u[a] += e; w[a] -= e; return field(...u, false, close) - field(...w, false, close); });
    const L = Math.hypot(...g) || 1; g.forEach((q, a) => { g[a] = nor[v * 3 + a] = q / L; });
    const near = new Map(); let min = 9, own = 0, by = null;
    for (const s of close) {
      const d = shapeDist(s, ...p);
      if (d < min) { min = d; own = s.bone; by = s; }
      if (!near.has(s.bone) || near.get(s.bone) > d) near.set(s.bone, d);
    }
    const w = [...near].map(([i, d]) => [i, Math.max(0, 1 - (d - min) / .042) ** 2]).sort((a, c) => c[1] - a[1]).slice(0, 4);
    const sum = w.reduce((a, c) => a + c[1], 0);
    w.forEach(([i, q], a) => { si[v * 4 + a] = i; sw[v * 4 + a] = q / sum; });
    part[v] = PARTS.indexOf(PART(BONE_NAMES[own]));
    if (by.lock) { // how far along its lock: tips move the most
      const c = by.c.map((q, i) => q - by.a[i]), t = clamp(c.reduce((m, q, i) => m + q * (p[i] - by.a[i]), 0) / c.reduce((m, q) => m + q * q, 0), 0, 1);
      tip[v] = t * t; kind[v] = by.mat && t > .15 ? 2 : t < .3 ? 1 : 0;
    }
    dirt[v] = clamp(noise3(p[0] * 17 + 5, p[1] * 17, p[2] * 17) * 1.1 + (p[1] - .3) * .35, .02, 1);
  }
  const front = (x, y) => { let z = HEAD[2] + .2; while (z > HEAD[2] && field(x, y, z) > 0) z -= .002; return z; };
  const spot = (x, y) => [x, y, front(x, y)], e = b.eyeGap;
  return { n: N, pos, nor, idx, si, sw, part, kind, dirt, tip, spots: [spot(e, HEAD[1] + .008), spot(-e, HEAD[1] + .008), spot(0, HEAD[1] - .022), spot(0, HEAD[1] - .052)] };
}

