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
const DANCES = [
  /* three fast turns, flat on the floor */
  { name: 'spin', len: .9, at(t) { const k = clamp((t - .2) / .55, 0, 1), low = smooth(clamp((t - .12) / .08, 0, 1)) * (1 - smooth(clamp((t - .76) / .1, 0, 1))), P = mixPose(pose({ ...POSE.stand, head: -.2 }), pose({ ...POSE.loaf, hipY: .13, hlx: .06, hrx: -.06, tail: .1, curl: .02, side: .3, head: -.05, ear: .5 }), low); return { P, turn: k * Math.PI * 6 }; } },
  { name: 'justice', len: 5.4, at(t) {
    const w = Math.PI * 2 / .9; let q; if (t < 1.8) { const s = Math.sin(t * w), a = s * 42; q = step2({ L: [58, .72, a], R: [58, .72, -a], lean: -s * .06, yaw: s * .25 }); const e = smooth(clamp(t / .15, 0, 1)); if (e < 1) { const z = JUSTICE[JUSTICE.length - 1][1]; for (const n in q) q[n] = lerp(z[n], q[n], e); } } else q = dancePart(JUSTICE, t, 5.4, .2);
    q.x -= Math.sin(t * w) * .05; q.lean += Math.sin(t * w) * .1; q.y += Math.abs(Math.sin(t * w)) * .012; q.side = Math.sin(t * w) * .3; return { P: standUp(q), turn: 0 };
  } },
  { name: 'pair', len: 3.9, at(t) {
    const out = PAIR[2][1]; let q = t < 2.3 ? { ...out } : dancePart(PAIR, t, 3.9, .22); if (t >= 2.3 && t < 2.52) { const k = smooth((t - 2.3) / .22); for (const n in q) q[n] = lerp(out[n], PAIR[0][1][n], k); }
    if (t < 2.3 || t > 3.1) { const s = Math.sin(t * Math.PI * 2 / 1.15); q.x = s * .07; q.lean = -s * .2; q.lift = Math.sin(t * Math.PI * 2 / 1.15 + 1.2) * .07; q.tilt = -s * .15; q.l1 = q.r1 = 92; q.y += Math.abs(s) * .012; } else q.x += Math.sin(t * 26) * .045;
    return { P: standUp(q), turn: 0 };
  } },
  { name: 'cross', len: 3, at(t) { const q = dancePart(SNAPPY, t, 3, .11); q.y += Math.sin(t * 21) * .004; return { P: standUp(q), turn: 0 }; } }
];
