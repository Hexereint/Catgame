/* cat-moves.js: poses and animation.
   A pose says where the hips and paws are; legs are solved with two-bone IK, so paws stay on the floor.
   Pitches are in world terms (0 = level, positive = nose down). */
const STAND = {
  hipY: .40, hipX: 0, hipZ: -.25, pitch: 0, spine: 0, bend: 0, roll: 0, hock: 0, paw: 0,
  neck: 0, head: 0, yaw: 0, tilt: 0, ear: 0, eye: 1,
  flx: .05, fly: .05, flz: .19, frx: -.05, fry: .05, frz: .19,
  hlx: .055, hly: .03, hlz: -.26, hrx: -.055, hry: .03, hrz: -.26,
  tail: .1, curl: .12, side: 0
};
const pose = o => Object.assign({}, STAND, o);
const SIT = { hipY: .118, hipZ: -.14, pitch: -.86, spine: .12, hock: -1.35, flz: .17, frz: .17, flx: .035, frx: -.035, hlx: .085, hrx: -.085, hly: .035, hry: .035, hlz: .05, hrz: .05, neck: -.25, head: -.15, tail: -.25, curl: .045, side: .56 };
const POSE = {
  stand: pose({ head: -.1 }),
  sit: pose(SIT),
  loaf: pose({ hipY: .12, hock: -1.35, flx: .04, frx: -.04, flz: .2, frz: .2, fly: .045, fry: .045, hlx: .08, hrx: -.08, hly: .035, hry: .035, hlz: -.12, hrz: -.12, neck: -.05, head: -.05, tail: -.35, curl: .06, side: .5 }),
  sleep: pose({ hipY: .11, hock: -1.35, bend: 1.5, flx: .09, frx: 0, flz: .22, frz: .22, hlx: .09, hrx: -.05, hly: .035, hry: .035, hlz: -.08, hrz: -.1, neck: 1.0, head: .3, yaw: .9, tilt: .15, tail: -.35, curl: .06, side: -.56, eye: 0, ear: .15 }),
  flop: pose({ hipY: .11, roll: 1.75, spine: .05, bend: .15, hock: .4, flx: .09, frx: -.05, fly: -.12, fry: -.06, flz: .3, frz: .24, hlx: .09, hrx: -.05, hly: -.12, hry: -.08, hlz: -.36, hrz: -.28, neck: .15, head: -.1, yaw: .2, tail: 0, curl: .08, side: .22, eye: .45 }),
  eat: pose({ hipY: .37, pitch: .3, spine: .1, flz: .24, frz: .22, neck: 1.0, head: .85, tail: -.3, curl: .12 }),
  groom: pose({ ...SIT, frx: -.02, fry: .43, frz: .35, neck: .15, head: .5, tilt: -.2, eye: .15 }),
  bow: pose({ hipY: .42, pitch: .5, spine: -.08, flz: .46, frz: .46, neck: -.2, head: -.3, tail: .9, curl: .1, eye: .2 }),
  rear: pose({ hipY: .31, hipZ: -.12, pitch: -1.2, spine: -.05, hock: -.5, fly: .86, fry: .76, flz: .28, frz: .28, flx: .05, frx: -.05, hlz: .02, hrz: .02, neck: -.55, head: -.3, tail: -.4, curl: .06 }),
  crouch: pose({ hipY: .26, pitch: .16, hock: -.5, flz: .3, frz: .2, hlz: -.18, hrz: -.24, neck: .5, head: .05, tail: -.2, curl: .03, ear: .5 }),
  strikeUp: pose({ hipY: .33, hipZ: -.1, pitch: -1.08, spine: -.08, hock: -.45, frx: -.26, fry: 1.0, frz: .2, flx: .06, fly: .5, flz: .36, hlz: .04, hrz: -.1, neck: -.25, head: .05, yaw: -.1, tilt: -.25, tail: .2, curl: -.1, ear: 1 }),
  strikeR: pose({ hipY: .33, hipZ: .02, pitch: -.62, spine: -.05, hock: -.2, frx: .03, fry: .36, frz: .74, flx: .22, fly: .88, flz: .36, hlz: .06, hrz: -.18, neck: 0, head: .05, yaw: .2, tilt: .25, bend: .2, tail: .5, curl: -.1, side: .2, ear: 1 }),
  strikeL: pose({ hipY: .33, hipZ: .05, pitch: -.5, spine: -.05, hock: -.1, flx: -.03, fly: .3, flz: .78, frx: -.12, fry: .42, frz: .5, hlz: -.12, hrz: .07, neck: .05, head: .05, yaw: -.2, tilt: -.2, bend: -.2, tail: .5, curl: -.1, side: -.2, ear: 1 }),
  leap: pose({ hipY: .42, pitch: -.18, hock: .9, fly: .42, fry: .46, flz: .5, frz: .52, hly: .2, hry: .2, hlz: -.58, hrz: -.54, neck: .1, head: 0, tail: .05, curl: .04, ear: .4 }),
  hiss: pose({ hipY: .43, hipZ: -.2, pitch: -.42, spine: .95, hock: .1, flz: .14, frz: .14, hlz: -.15, hrz: -.15, neck: .45, head: .1, tail: 1.45, curl: -.03, side: .04, ear: 1 }),
  swat: pose({ ...SIT, frx: .01, fry: .22, frz: .46, neck: .3, head: .35, tail: -.2, side: .3 }),
  pin: pose({ hipY: .37, pitch: .3, flz: .42, frz: .42, hlz: -.16, hrz: -.25, neck: .6, head: .45, tail: .6, curl: .08, ear: .3 }),
  hang: pose({ hipY: .14, hipZ: 0, pitch: -1.3, spine: .1, hock: -.5, flx: .05, frx: -.05, fly: .3, fry: .27, flz: .2, frz: .22, hlx: .06, hrx: -.06, hly: -.1, hry: -.07, hlz: .2, hrz: .17, neck: -.25, head: .1, tail: -1.9, curl: .3, ear: .6, eye: .7 })
};
const mixPose = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; };

/* write a pose onto the skeleton */
function applyPose(rig, P) {
  const K = rig.legs || 1; if (K < 1) { const u = clamp((P.hipY - .11) / .29, 0, 1.6); P = { ...P, hipY: P.hipY - (LEG_TOP + .06) * (1 - K) * u, pitch: P.pitch * (P.pitch < -.5 ? .8 : 1) }; for (const n of ['fl', 'fr', 'hl', 'hr']) { P[n + 'z'] = lerp(n[0] === 'f' ? P.hipZ + .44 : P.hipZ, P[n + 'z'], .75); if (P[n + 'y'] > .06) P[n + 'y'] = Math.max(.05, P[n + 'y'] - .16 * u); } }
  const B = rig.bone, R = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  B.pivot.position.y = P.hipY; B.pivot.rotation.z = P.roll;
  B.hips.position.set(P.hipX, 0, P.hipZ);
  B.hips.rotation.set(P.pitch, -P.bend * .5, 0);
  B.chest.rotation.set(P.spine, P.bend, 0);
  const cw = P.pitch + P.spine;
  B.neck.rotation.set(P.neck - cw, P.yaw * .4 + P.bend * .5, 0);
  B.head.rotation.set(P.head - P.neck, P.yaw * .6, P.tilt);
  B.earL.rotation.set(-P.ear * .7, 0, -P.ear * .45); B.earR.rotation.set(-P.ear * .7, 0, P.ear * .45);
  const [cy, cz] = R(0, .24, P.pitch), [sy, sz] = R(-.02, .2, cw), [hy, hz] = R(-.015, 0, P.pitch);
  const leg = (n, y, z, par, x0) => {
    const front = n[0] === 'f', L1 = (front ? LEG.f1 : LEG.h1) * K, L2 = (front ? LEG.f2 : LEG.h2) * K, py = P[n + 'y'], up = clamp((py - (front ? .05 : .035)) * 6, 0, 1);
    // hind legs aim for the hock, which stands above and behind the paw
    const foot = front ? up * .7 : P.hock + up * .6 * (P.hock > -1 ? 1 : 0), [oy, oz] = front ? [0, 0] : R(-LEG.hockY * K, LEG.hockZ, foot);
    const dx = P[n + 'x'] - x0 - P.hipX, dy = py - oy - P.hipY - y, dz = P[n + 'z'] - oz - z;
    const D = clamp(Math.hypot(dy, dz), .04, L1 + L2 - .003), th = Math.atan2(-dz, -dy);
    const t1 = th + Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)) * (front ? 1 : -1);
    const t2 = Math.atan2(D * Math.sin(th) - L1 * Math.sin(t1), D * Math.cos(th) - L1 * Math.cos(t1));
    B[n + 'U'].rotation.set(t1 - par, 0, clamp(Math.atan2(dx, D), -1.25, 1.25));
    B[n + 'L'].rotation.x = t2 - t1; B[n + 'F'].rotation.x = front && P.paw ? lerp(foot - t2, 1.35, P.paw) : foot - t2; // paw: how far a front paw points along the arm
  };
  leg('fl', cy + sy, P.hipZ + cz + sz, cw, .055); leg('fr', cy + sy, P.hipZ + cz + sz, cw, -.055);
  leg('hl', hy, P.hipZ + hz, P.pitch, .055); leg('hr', hy, P.hipZ + hz, P.pitch, -.055);
  B.t0.rotation.set(P.tail - P.pitch, P.side * .7, 0);
  for (let i = 1; i < 6; i++) B['t' + i].rotation.set(P.curl, P.side, 0);
  for (const e of rig.eyes) e.state = P.eye < .22 ? 'shut' : P.eye < .75 ? 'relaxed' : P.wide ? 'wide' : 'open';
}

/* walk and run cycles; ph advances with distance travelled */
function gait(ph, run, sad) {
  const P = pose({}), amp = run ? .18 : .095, lift = run ? .1 : .05;
  const off = run ? { fl: 0, fr: .1, hl: .5, hr: .6 } : { hl: 0, fl: .25, hr: .5, fr: .75 };
  for (const n in off) {
    const t = ((ph + off[n]) % 1 + 1) % 1, st = run ? .45 : .62;
    const f = t < st ? 1 - 2 * t / st : -1 + 2 * smooth((t - st) / (1 - st));
    P[n + 'z'] += f * amp; if (t >= st) P[n + 'y'] += Math.sin((t - st) / (1 - st) * Math.PI) * lift;
  }
  const s = Math.sin(ph * Math.PI * 2);
  if (run) { P.pitch = s * .16; P.spine = -s * .2; P.hipY = .38 + Math.abs(s) * .05; P.neck = .2; P.tail = .25; P.curl = .02; P.ear = .3; }
  else { P.hipY = .395 + Math.abs(s) * .006; P.neck = .12 + s * .04; P.tail = sad ? -.6 : .15; P.curl = sad ? .08 : .17; P.side = Math.sin(ph * 6.28 * .5) * .1; }
  if (sad) { P.neck = .6; P.head = .3; P.ear = .7; P.hipY = .38; }
  return P;
}

/* ATTACK: crouch and wiggle, rear up, right swipe, left swipe, recover.
   hits land at t = .62 and .84 s. Reuse for toys now, for anything later. */
const ATTACK = { len: 1.35, hits: [.62, .84] };
function attackPose(t) {
  const key = [[0, 'crouch'], [.38, 'crouch'], [.52, 'strikeUp'], [.62, 'strikeR'], [.7, 'strikeR'], [.84, 'strikeL'], [.96, 'strikeL'], [1.35, 'stand']];
  let i = 0; while (i < key.length - 2 && t >= key[i + 1][0]) i++;
  const P = mixPose(POSE[key[i][1]], POSE[key[i + 1][1]], smooth((t - key[i][0]) / (key[i + 1][0] - key[i][0])));
  if (t < .38) { P.hipX = Math.sin(t * 42) * .03; P.side = Math.sin(t * 30) * .3; }
  return P;
}
/* POUNCE: wiggle, leap, pin. Travel is between .5 and .85 s. */
const POUNCE = { len: 1.5, from: .5, to: .85 };
function pouncePose(t) {
  if (t < .5) { const P = pose(POSE.crouch); P.hipX = Math.sin(t * 40) * .035; P.side = Math.sin(t * 28) * .3; return P; }
  if (t < .85) return mixPose(POSE.crouch, POSE.leap, smooth((t - .5) / .12));
  if (t < 1.2) return mixPose(POSE.leap, POSE.pin, smooth((t - .85) / .1));
  return mixPose(POSE.pin, POSE.stand, smooth((t - 1.2) / .3));
}

/* ---------- more things cats do ---------- */
Object.assign(POSE, {
  back: pose({ hipY: .13, roll: 3.05, spine: .1, bend: .2, hock: .2, flx: .07, frx: -.07, fly: -.1, fry: -.13, flz: .2, frz: .24, hlx: .1, hrx: -.1, hly: -.12, hry: -.09, hlz: -.2, hrz: -.26, neck: -.25, head: -.35, yaw: .25, tail: .1, curl: .06, side: .2, eye: .45 }),
  splat: pose({ hipY: .11, roll: 1.7, spine: .02, bend: .05, hock: .5, flx: .09, frx: -.05, fly: -.14, fry: -.1, flz: .42, frz: .36, hlx: .09, hrx: -.05, hly: -.14, hry: -.1, hlz: -.46, hrz: -.4, neck: .1, head: 0, yaw: .15, tail: 0, curl: .03, side: .1, eye: 0, ear: .2 }),
  beg: pose({ hipY: .15, hipZ: -.1, pitch: -1.32, spine: -.02, hock: -1.35, fly: .5, fry: .5, flz: .2, frz: .2, flx: .05, frx: -.05, hlx: .085, hrx: -.085, hly: .035, hry: .035, hlz: .08, hrz: .08, neck: -.35, head: -.35, tail: -.2, curl: .05, side: .4 }),
  joy: pose({ hipY: .32, hipZ: -.02, pitch: -1.42, spine: -.04, hock: -.3, flx: .04, frx: -.04, fly: .6, fry: .6, flz: .26, frz: .26, hlx: .075, hrx: -.075, hlz: .03, hrz: .03, neck: -.35, head: -.22, tail: -.5, curl: .1, side: .1 }),
  sun: pose({ hipY: .11, roll: 1.62, spine: .02, bend: -.15, hock: .5, flx: .09, frx: -.05, fly: -.13, fry: -.08, flz: .44, frz: .34, hlx: .09, hrx: -.05, hly: -.14, hry: -.1, hlz: -.44, hrz: -.36, neck: -.05, head: -.2, yaw: .3, tail: 0, curl: .05, side: .16, eye: .1 }),
  low: pose({ hipY: .27, pitch: .05, hock: -.4, neck: .45, head: 0, tail: -.25, curl: .02, ear: .35 }),
  itch: pose({ ...SIT, bend: .35, hrx: -.13, hry: .36, hrz: .2, neck: -.1, head: .1, tilt: -.5, yaw: -.2, eye: .15 }),
  hop: pose({ hipY: .5, pitch: .1, spine: .7, fly: .2, fry: .22, hly: .18, hry: .16, flz: .2, frz: .14, hlz: -.2, hrz: -.26, neck: -.2, head: 0, tail: 1.5, curl: -.03, ear: .9 }),
  scoot: pose({ hipY: .39, spine: .12, neck: .75, head: .55, tail: 1.2, curl: .08 }),
  duck: pose({ hipY: .24, hock: -.5, pitch: -.05, neck: .2, head: .35, tail: -.5, curl: .05, ear: 1, side: .5 })
});
