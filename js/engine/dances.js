/* dances.js: what three cats do after a won hunt. Each dance gives a pose for a moment in time, and how far the whole cat has turned.
   Arms are told as three numbers: how far they are raised (0 down, 90 to the front, 180 up), how straight they are (0 to 1),
   and how far they point away from the body in degrees. Below zero they cross to the other side. */
const ARM_LONG = LEG.f1 + LEG.f2;
const UPRIGHT = { y: .34, x: 0, lean: 0, wide: .085, head: -.2, yaw: 0, tilt: 0, ear: 0, eye: 1, tail: -.5, side: .1, l1: 30, l2: .8, l3: 10, r1: 30, r2: .8, r3: 10, lift: 0 };
/* L and R are the two arms. A spec becomes numbers only, so that two of them can be mixed */
const step2 = ({ L, R, ...o }) => ({ ...UPRIGHT, ...o, ...(L ? { l1: L[0], l2: L[1], l3: L[2] } : {}), ...(R ? { r1: R[0], r2: R[1], r3: R[2] } : {}) });
const arms = (a, o = {}) => step2({ L: a, R: a, ...o });
/* puts both front paws where the arms point, for a cat whose body already stands up */
function pointArms(P, L, R = L) {
  const cw = P.pitch + P.spine, up = P.hipY - .24 * Math.sin(P.pitch) - .02 * Math.cos(cw) - .2 * Math.sin(cw), out = P.hipZ + .24 * Math.cos(P.pitch) - .02 * Math.sin(cw) + .2 * Math.cos(cw), rad = Math.PI / 180;
  for (const [n, e, r, s, k] of [['fl', ...L, 1], ['fr', ...R, -1]]) { const D = ARM_LONG * clamp(r, .2, .995); P[n + 'y'] = up - D * Math.cos(e * rad); P[n + 'z'] = out + D * Math.sin(e * rad); P[n + 'x'] = P.hipX + k * (.055 + D * Math.tan(clamp(s, -71, 71) * rad)); }
  return P;
}
function standUp(q) {
  const P = pose({ hipY: q.y, hipX: q.x, hipZ: -.02, pitch: -1.42, spine: -.04, bend: q.lean, hock: -.3, hlx: q.wide, hrx: -q.wide, hlz: .03, hrz: .03, hly: .03 + Math.max(0, q.lift), hry: .03 + Math.max(0, -q.lift), neck: -.35, head: q.head, yaw: q.yaw, tilt: q.tilt, ear: q.ear, eye: q.eye, tail: q.tail, curl: .1, side: q.side });
  return pointArms(P, [q.l1, q.l2, q.l3], [q.r1, q.r2, q.r3]);
}
/* key poses: [when, pose]. Each one is reached within "quick" seconds and then held */
function dancePart(keys, t, len, quick) { let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--; const a = keys[(i + keys.length - 1) % keys.length][1], b = keys[i][1], end = i + 1 < keys.length ? keys[i + 1][0] : len, k = smooth(clamp((t - keys[i][0]) / Math.min(quick, end - keys[i][0]), 0, 1)), o = {}; for (const n in b) o[n] = lerp(a[n], b[n], k); return o; }
const CHEST = [62, .42, -22], CROSSED = [70, .55, -34], OUT = [92, .99, 71], HUG = [122, .97, 52];
const JUSTICE = [
  [1.8, arms(CHEST)], [2.2, step2({ L: [150, .62, 20], R: CHEST, tilt: -.12 })], [2.7, step2({ L: [165, .99, 40], R: CHEST, tilt: .2, yaw: .25, lean: .08 })], [4.5, arms(CHEST)], [4.75, arms([25, .95, 45])], [5.05, arms([118, .5, -12], { head: -.3 })]
];
const PAIR = [[2.3, arms(CHEST, { wide: .13 })], [2.6, arms([165, .72, 26], { wide: .13 })], [3.1, arms(OUT, { wide: .15 })]];
const SNAPPY = [
  [0, arms(CROSSED, { wide: .14, tilt: .1 })], [.42, arms([75, .4, 42], { wide: .14 })], [.62, arms([150, .6, 58], { wide: .14, head: -.3 })], [.84, arms([18, .95, 24], { wide: .14 })], [1.0, arms([172, .72, -6], { wide: .14, lean: .24, tilt: .18 })], [1.24, arms([128, .58, -16], { wide: .14, head: -.05, eye: 0 })], [1.44, arms([18, .95, 24], { wide: .14 })], [1.6, arms(CHEST, { wide: .14 })],
  [1.76, arms(CROSSED, { y: .22, wide: .16, head: -.1 })], [2.06, arms([100, .97, 66], { y: .36, wide: .14, head: -.32 })], [2.3, arms([135, .55, 24], { wide: .14, eye: .5 })], [2.52, arms([128, .58, -16], { wide: .14, head: -.05, eye: 0 })], [2.74, arms(CROSSED, { wide: .14, tilt: -.1 })]
];
/* the hips go out to one side by x while the head stays where it is: the body leans the other way, and the feet keep their place on the floor */
function sway(P, x, still = .62) {
  const r = Math.asin(clamp(x / still, -.6, .6)), c = Math.cos(r), s = Math.sin(r), h = P.hipY; P.hipX += x; P.roll = r; P.tilt -= r * .8;
  for (const n of ['hl', 'hr']) { const a = P[n + 'x'], b = P[n + 'y'] - h; P[n + 'x'] = a * c + b * s; P[n + 'y'] = h - a * s + b * c; } return P;
}
/* the steps of the four dances with music of their own. b counts beats */
const beatOf = (t, bpm) => t * bpm / 60, wave2 = b => Math.sin(b * Math.PI), bounce = b => Math.abs(Math.sin(b * Math.PI));
const GALLOP = 132, GALLOP_LEN = 16 * 60 / GALLOP, MAC = 104, MAC_LEN = 16 * 60 / MAC, MOON = 112, MOON_LEN = 12 * 60 / MOON, CARA = 164, CARA_LEN = 8 * 60 / CARA;
const PALM = [88, .97, 4], ACROSS = [84, .55, -46], HEADBACK = [200, .56, 10], HIPS = [22, .62, 34], DOWNS = [14, .95, 16];
/* each beat moves one paw: first the right, then the left */
const macArms = b => { const at = [DOWNS, PALM, PALM, ACROSS, HEADBACK, HIPS], arm = from => { let i = clamp(Math.floor((b - from) / 2) + 1, 0, 5), k = smooth(clamp(((b - from) - (i - 1) * 2) / .4, 0, 1)); if (b < from) { i = 0; k = 1; } const p = at[Math.max(0, i - 1)], q = at[i]; return [0, 1, 2].map(n => lerp(p[n], q[n], k)); }; return [arm(1), arm(0)]; };
const DANCES = [
  /* three fast turns, flat on the floor */
  { name: 'spin', len: .9, at(t) { const k = clamp((t - .2) / .55, 0, 1), low = smooth(clamp((t - .12) / .08, 0, 1)) * (1 - smooth(clamp((t - .76) / .1, 0, 1))), P = mixPose(pose({ ...POSE.stand, head: -.2 }), pose({ ...POSE.loaf, hipY: .13, hlx: .06, hrx: -.06, tail: .1, curl: .02, side: .3, head: -.05, ear: .5 }), low); return { P, turn: k * Math.PI * 6 }; } },
  { name: 'justice', len: 5.4, at(t) {
    const w = Math.PI * 2 / .9; let q; if (t < 1.8) { const s = Math.sin(t * w), a = s * 42; q = step2({ L: [58, .72, a], R: [58, .72, -a], lean: -s * .06, yaw: s * .25 }); const e = smooth(clamp(t / .15, 0, 1)); if (e < 1) { const z = JUSTICE[JUSTICE.length - 1][1]; for (const n in q) q[n] = lerp(z[n], q[n], e); } } else q = dancePart(JUSTICE, t, 5.4, .2);
    q.x -= Math.sin(t * w) * .05; q.lean += Math.sin(t * w) * .1; q.y += Math.abs(Math.sin(t * w)) * .012; q.side = Math.sin(t * w) * .3; return { P: standUp(q), turn: 0 };
  } },
  { name: 'pair', len: 3.9, at(t) {
    const out = PAIR[2][1]; let q = t < 2.3 ? { ...out } : dancePart(PAIR, t, 3.9, .22); if (t >= 2.3 && t < 2.52) { const k = smooth((t - 2.3) / .22); for (const n in q) q[n] = lerp(out[n], PAIR[0][1][n], k); }
    const on = 1 - smooth(clamp((t - 2.2) / .2, 0, 1)) * (1 - smooth(clamp((t - 3.1) / .2, 0, 1))), s = Math.sin(t * Math.PI * 2 / 1.15 + .35); q.wide = lerp(q.wide, .19, on); q.y = lerp(q.y, .315 + .012 * (1 - s * s), on); q.l1 = lerp(q.l1, 90 + s * 7, on); q.r1 = lerp(q.r1, 90 - s * 7, on); if (on < 1) q.x += Math.sin(t * 26) * .045 * (1 - on);
    q.side = s * .4 * on; return { P: sway(standUp(q), s * .125 * on), turn: 0 };
  } },
  { name: 'cross', len: 3, at(t) { const q = dancePart(SNAPPY, t, 3, .11); q.y += Math.sin(t * 21) * .004; return { P: standUp(q), turn: 0 }; } },
  /* a gallop on an invisible horse with crossed paws, then a lasso over the head, a side step and a pose */
  { name: 'gallop', len: GALLOP_LEN, bpm: GALLOP, at(t) {
    const b = beatOf(t, GALLOP), up = bounce(b), leg = Math.floor(b * 2) % 4, kick = bounce(b * 2); let q, x = 0;
    if (b < 12) { const lasso = smooth(clamp((b - 6) / .5, 0, 1)), w = b * Math.PI * 2, rein = [66 + up * 14, .8, -30]; q = step2({ L: rein, R: [lerp(rein[0], 176 + Math.sin(w) * 16, lasso), lerp(rein[1], .93, lasso), lerp(rein[2], Math.cos(w) * 24, lasso)], y: .285 + up * .055, wide: .15, head: -.15 - up * .08, tilt: lasso * .12, lean: wave2(b / 2) * .1 }); q.lift = (leg < 2 ? 1 : -1) * kick * .075; q.x = (leg < 2 ? -1 : 1) * .03; }
    else if (b < 14) { const k = b - 12; q = arms([30 + up * 30, .8, 30], { y: .32 + up * .02, wide: .1 + .09 * bounce(k), lean: .1, tilt: -.1 }); q.lift = (k % 1 < .5 ? 1 : -1) * kick * .05; x = -.3 * smooth(k / 2); }
    else { const k = smooth(clamp((b - 14) / .35, 0, 1)); q = step2({ L: HIPS, R: [lerp(40, 158, k), .96, 30], y: .33, wide: .17, tilt: .2 * k, head: -.3, eye: b > 14.6 && b < 15.2 ? .1 : 1 }); x = -.3 * (1 - smooth(clamp((b - 15.5) / .5, 0, 1))); }
    return { P: standUp(q), turn: b > 14 && b < 15.5 ? -.3 * smooth((b - 14) / .3) : 0, x };
  } },
  /* paws out, turned over, to the shoulders, behind the head, to the hips, a wiggle and a hop a quarter round */
  { name: 'paws', len: MAC_LEN, bpm: MAC, at(t, n = 0) {
    const b = beatOf(t, MAC), [L, R] = macArms(b), wig = smooth(clamp((b - 10) / .3, 0, 1)) * (1 - smooth(clamp((b - 13) / .3, 0, 1))), hop = clamp((b - 13.2) / .9, 0, 1), end = smooth(clamp((b - 14.6) / 1, 0, 1)), m = (a, k) => a.map((v, i) => lerp(v, DOWNS[i], k)), q = step2({ L: m(L, end), R: m(R, end), y: .325 + bounce(b) * .018, wide: .13, head: -.2 + .05 * wave2(b), tilt: wave2(b / 2) * .07 }), P = standUp(q), over = from => smooth(clamp((b - from) / .4, 0, 1)) * (1 - smooth(clamp((b - from - 2) / .4, 0, 1)));
    P.frt = over(2); P.flt = over(3); sway(P, .03 * wave2(b / 2 + .5) + wig * .12 * wave2(b * 2)); const j = Math.sin(hop * Math.PI) * .16; return { P, turn: (n % 4 + smooth(hop)) * Math.PI / 2, y: j };
  } },
  /* gliding backwards on flat feet, a spin, and a stop on the toes. The next time it goes the other way */
  { name: 'glide', len: MOON_LEN, bpm: MOON, at(t, n = 0) {
    const b = beatOf(t, MOON), way = n % 2 ? -1 : 1, far = .42, side = way * Math.PI / 2, go = clamp(b / 7, 0, 1), spin = smooth(clamp((b - 7.2) / 1.5, 0, 1)), stop = smooth(clamp((b - 8.7) / .25, 0, 1)) * (1 - smooth(clamp((b - 11.5) / .5, 0, 1))), g = b < 7.2 ? 1 : 0, k = (b % 2) / 2, s = b % 2 < 1;
    const q = step2({ L: [lerp(-16 * wave2(b) * g + 6, 20, stop), .9, 12], R: [lerp(16 * wave2(b) * g + 6, 150, stop), lerp(.9, .6, stop), lerp(12, 4, stop)], y: .33 + stop * .05, wide: .085 + stop * .03, head: -.12 + .09 * bounce(b) * g + stop * .18, lean: 0, tilt: stop * .12, eye: stop > .5 ? .6 : 1 }), P = standUp(q);
    if (g) { const u = smooth(b % 1), a = lerp(.11, -.11, u), c = lerp(-.11, .11, u); P.hlz = s ? a : c; P.hrz = s ? c : a; P.hly = s ? .03 : .03 + .035 * (1 - u); P.hry = s ? .03 + .035 * (1 - u) : .03; P.pitch += .1; }
    if (stop) { P.hly += .05 * stop; P.hry += .05 * stop; P.hock = lerp(P.hock, .55, stop); }
    return { P, turn: side * (1 - smooth(clamp((b - 7) / 1, 0, 1))) + way * spin * Math.PI * 4 - (b > 11.5 ? way * smooth((b - 11.5) * 2) * Math.PI / 2 : 0), x: way * lerp(far, -far, go) };
  } },
  /* paws up by the ears, flapping like a rabbit's, and quick hips */
  { name: 'bunny', len: CARA_LEN, bpm: CARA, at(t) {
    const b = beatOf(t, CARA), f = .5 + .5 * Math.cos(b * Math.PI * 2), a = [158 + f * 14, .68 + f * .14, 56 - f * 26], q = arms(a, { y: .318 + bounce(b) * .016, wide: .15, head: -.24, eye: b % 8 > 6 ? .1 : 1, ear: 0, side: wave2(b) * .4 }), P = standUp(q); return { P: sway(P, wave2(b) * .1), turn: 0 };
  } }
];
