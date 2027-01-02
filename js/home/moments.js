/* moments.js: how the funny moments from data/moments.js are acted out, live in the house and again in a replay.
   Each scene has  live: when it can happen right now, as [who else, what]   set: where everybody is when a replay starts   act: the steps. The other cat is told what to do on the way. */
const near2 = (c, o, d) => { const a = Math.atan2(c.x - o.x, c.z - o.z); return { x: o.x + Math.sin(a) * d, z: o.z + Math.cos(a) * d }; };
const seatOf = f => { const u = USES[f.kind]; return u && (u.nap || u.perch || u.box); }, idle = q => q.spot == null && !q.busy && !q.why && !q.asleep && !q.wary && !q.gone;
/* what a cat does when somebody startled it: up in the air from the floor, a sour look from a bed */
const shaken = (o, from) => o.spot != null ? [{ n: 'yawn', d: 1.8 }, { n: 'sit', d: 4, turned: 1 }] : [{ n: 'startle' }, { n: 'glare', at: from, d: 1.6, calm: !o.has('feisty') }, { n: 'sit', d: 3, turned: 1 }];

/* more steps for a plan. Each gives back the pose, how fast it gets there, and if it is over */
const STEPS = {
  /* one tap with a paw, and then it wasn't me */
  boop(c, s, dt) {
    const t = c.t, up = t < .55; c.yaw += clamp(angle(c.yaw, Math.atan2(s.at.x - c.x, s.at.z - c.z)), -dt * 5, dt * 5); const T = pose({ ...POSE.sit, fry: up ? .62 : t < .85 ? .42 : 0, frz: up ? .3 : t < .85 ? .62 : 0, neck: -.1, tail: .4 }); T.side += Math.sin(t * 6) * .3; if (t > 1) { T.yaw = 1; T.head = -.2; }
    if (t > .62 && !c.fired) { c.fired = 1; c.world.sound('pat'); c.world.fx('stars', s.at); s.hit?.(); } return [T, 26, t > 2.1];
  },
  /* asleep on top of somebody else, for as long as that one holds still */
  napon(c, s) { const T = pose(POSE.sleep); T.hipY += Math.sin(c.world.time * 1.6) * .008; if (Math.random() < .012) c.world.fx('z', c); return [T, 4, c.t > s.d || !s.on.asleep || s.on.gone || s.on.r !== c.r || Math.hypot(c.x-s.on.x,c.z-s.on.z) > .4]; },
  /* the front half is in there, the back half is not happy about it */
  stuck(c, s, dt) {
    if (!s.a) { const a = Math.atan2(s.at.x - c.x, s.at.z - c.z); s.yaw = a; s.a = [c.x, c.z]; s.b = [c.x + Math.sin(a) * .42, c.z + Math.cos(a) * .42]; } const t = c.t, end = s.d, q = Math.sin(t * 19), pull = Math.max(0, Math.sin(t * 2.6)); let T;
    if (t < .5) { const k = t / .5; c.x = lerp(s.a[0], s.b[0], k); c.z = lerp(s.a[1], s.b[1], k); T = pose(POSE.crouch); } else if (t < end) { const k = .06 * pull; c.x = lerp(s.b[0], s.a[0], k); c.z = lerp(s.b[1], s.a[1], k); T = pose({ ...POSE.bow, ear: 1, eye: 1, tail: 1.1 + Math.sin(t * 9) * .4 }); T.hlz = -.2 + q * .14 * pull; T.hrz = -.2 - q * .14 * pull; T.hipX = q * .02 * pull; if (Math.floor(t * 2.6 / 6.28) !== c.fired) { c.fired = Math.floor(t * 2.6 / 6.28); c.world.sound('scratch'); c.world.fx('puff', c); s.pull?.(); } }
    else { const k = clamp((t - end) / .35, 0, 1); c.x = lerp(s.b[0], s.a[0], k); c.z = lerp(s.b[1], s.a[1], k); c.hopY = Math.sin(k * 3.14) * .3; T = pose(POSE.hop); if (!s.free) { s.free = 1; c.world.sound('pop'); c.world.fx('stars', c); s.hit?.(); } }
    c.yaw = s.yaw; return [T, 24, t > end + .5];
  },
  /* over the edge of the bed, without waking up on the way */
  rolloff(c, s) {
    if (!s.a) { const p = beside(c.r, c.x, c.z) || c; s.a = [c.x, c.y, c.z]; s.b = [p.x, 0, p.z]; } const t = c.t, k = clamp((t - 1.1) / .5, 0, 1), T = pose(t < 1.6 ? POSE.sleep : POSE.back); T.roll = t < 1.1 ? Math.sin(t * 5) * .12 * t : 1.4 + k * 1.75; T.eye = t < 1.75 ? 0 : 1; if (t >= 1.6) T.roll = 3.14;
    c.x = lerp(s.a[0], s.b[0], k); c.z = lerp(s.a[2], s.b[2], k); c.y = lerp(s.a[1], 0, k * k); if (k === 1 && !c.fired) { c.fired = 1; c.world.sound('thud'); c.world.fx('stars', c); c.world.fx('puff', c); c.world.noise(c, .4); s.hit?.(); } if (t > 2.9) { c.y = 0; c.spot = null; } return [T, t < 1.1 ? 8 : 26, t > 2.9];
  },
  /* picks up a toy. Every walk with loot: 1 carries it along (haul) */
  take(c, s) { if (c.t > .35 && !c.loot) { c.loot = s.item; c.world.sound('pat'); s.hit?.(); } return [pose(POSE.eat), 16, c.t > .5]; }
};
/* a toy in the mouth. It drops the moment the cat does anything else */
function haul(c) {
  const b = c.loot; if (b.held || !c.world.items.list.includes(b) || !(c.step?.loot || c.step?.n === 'take')) { if (!b.held) c.world.items.wake(b); c.loot = null; return; }
  const a = c.yaw; b.p.set(c.x + Math.sin(a) * .46, .34 + (c.y || 0), c.z + Math.cos(a) * .46); b.v.set(0, 0, 0); b.w.set(0, 0, 0); c.world.items.wake(b); b.q.setFromAxisAngle(c.up ||= V(0, 1, 0), a + 1.57);
}

const eatFrom = (c, h, then = {}) => { const p = bowlAt(h), b = beside(c.r, p.x, p.z, c); return b && [{ n: 'go', x: b.x, z: b.z, r: .12 }, { n: 'face', at: p }, { n: 'eat', k: 'food', h, like: 0, at: p, d: 4, ...then }]; };
const SCENES = {
  dash: { act: (c, w) => IDEAS.dash(c, w) },
  knock: { act: (c, w, o, f, b) => IDEAS.knock(c, w, b) },
  tail: { act: (c, w) => [{ n: 'go', ...roomy(c), r: .2 }, { n: 'tail', d: 3.4, dir: Math.random() < .5 ? 1 : -1 }, { n: 'trip', v: 0, side: 1, hit: () => w.fun('tail', c) }, { n: 'shake' }, { n: 'sit', d: 3, look: 1 }], live: c => c.spot == null && [] },
  stare: { act: (c, w) => IDEAS.stare(c, w) },
  bump: { act: (c, w, o, f) => IDEAS.bump(c, w, f) },
  sneeze: { live: c => c.spot == null && [], act: (c, w) => [{ n: 'sneeze' }, { n: 'startle', done: () => w.fun('sneeze', c) }, { n: 'go', ...freeSpot(c.r, c, 2.5), r: .3, run: 1 }, { n: 'sit', d: 3, look: 1 }] },
  bop: {
    live: c => { const o = some(c.others(5).filter(idle)); return c.spot == null && o && [o]; }, set: (c, o) => o.hold2([{ n: 'sit', d: 60 }]),
    act: (c, w, o) => [{ n: 'go', ...near2(c, o, .62), r: .12 }, { n: 'face', at: o }, { n: 'sit', d: .8 }, { n: 'boop', at: o, hit: () => { if (Math.hypot(o.x - c.x, o.z - c.z) > 1.1 || o.busy) return; o.flinch = .35; o.start(shaken(o, c)); w.fun('bop', c, { o: o.save.id }); } }, { n: 'go', ...freeSpot(c.r, c, 2.5), r: .3 }, { n: 'groom', d: 4 }]
  },
  wake: {
    live: c => { const o = some(c.others(7).filter(q => q.asleep && !q.why)); return c.spot == null && o && [o]; }, set: (c, o) => o.hold2([{ n: 'sleep', d: 60, p: 'sleep' }]),
    act: (c, w, o) => { const p = beside(c.r, ...Object.values(near2(c, o, .6)), c); return p && [{ n: 'go', x: p.x, z: p.z, r: .12 }, { n: 'face', at: o }, { n: 'meow', d: 1.8 }, { n: 'boop', at: o, hit: () => { if (!o.asleep || Math.hypot(o.x - c.x, o.z - c.z) > 1.6) return; o.start(shaken(o, c)); o.meow(); w.fun('wake', c, { o: o.save.id }); } }, { n: 'sit', d: 2.5, look: 1 }, { n: 'go', ...freeSpot(c.r), r: .3 }]; }
  },
  tankFall: {
    act(c,w,o,f) {
      const p = placeOf3(f), b = beside(c.r,p.x,p.z,c);
      return b && [{ n:'go', x:b.x, z:b.z, r:.12 }, { n:'face', at:p }, { n:'peer', d:2 },
        { n:'fall', at:{...p,y:.85} }, { n:'shake' }, { n:'groom', d:3 }];
    }
  },
  heap: {
    live: c => { const o = some(c.others(7).filter(q => q.asleep && (q.step.depth || 1) < 3 && !q.why && q.y < .7 && palOf(c.save, q.save) > -10 && c.free('cat' + q.save.id))); return c.spot == null && !c.wary && o && [o]; }, set: (c, o) => o.hold2([{ n: 'sleep', d: 60, p: 'sleep', deep: 1 }]),
    act: (c, w, o) => { const p = beside(c.r, o.x, o.z, c); return p && [{ n: 'go', x: p.x, z: p.z, r: .15 }, { n: 'face', at: o }, { n: 'peer', d: 1.4 }, { n: 'jump', sure: 1, base:o, to: { x: o.x + .09*Math.cos(o.yaw), y: (o.y || 0) + .2*(o.rig?.size || 1), z: o.z - .09*Math.sin(o.yaw), yaw: o.yaw + 1.4 }, f: 'cat' + o.save.id, done: () => o.asleep && w.fun('heap', c, { o: o.save.id }) }, { n: 'napon', on: o, depth:(o.step?.depth || 1)+1, d: rnd(22, 36) }, { n: 'down' }, { n: 'stretch', d: 2.4 }]; }
  },
  steal: {
    live: (c, w) => { const l = w.toys(c).map(b => [some(c.others().filter(q => (idle(q) || ['bat', 'bunny'].includes(q.step?.n)) && Math.hypot(q.x - b.p.x, q.z - b.p.z) < 2)), b.kind, b]).filter(q => q[0]); return c.spot == null && some(l); }, set: (c, o) => o.hold2([{ n: 'sit', d: 60 }]),
    act: (c, w, o, f, b) => { const p = { x: b.p.x, z: b.p.z }, [far, far2] = [0, 1].map(() => { let q = freeSpot(c.r); for (let i = 0; i < 8 && Math.hypot(q.x - p.x, q.z - p.z) < 2; i++) q = freeSpot(c.r); return q; }); return [{ n: 'go', ...near2(c, p, .45), r: .12, run: 1 }, { n: 'face', at: b.p }, { n: 'take', item: b, hit: () => { w.fun('steal', c, { o: o.save.id, f: b.kind }); if (!o.busy && !o.why) o.start([{ n: 'startle' }, { n: 'go', x: far.x, z: far.z, r: .9, run: 1 }, { n: 'sit', d: 4, look: 1 }], 'play'); } }, { n: 'go', ...far, r: .3, run: 1, loot: 1 }, { n: 'go', ...far2, r: .3, run: 1, loot: 1 }, { n: 'sit', d: 3 }]; }
  },
  stuck: { live: c => { const f = some(itemsIn(c.r).filter(q => q.on == null && MOMENTS.stuck.at.includes(sortOf(q)))); return c.spot == null && f && [null, f]; }, act: (c, w, o, f) => c.upTo(f, [{ n: 'peer', d: 1.2 }, { n: 'stuck', at: placeOf3(f), d: 5, pull: () => w.jolt(f), hit: () => w.fun('stuck', c, { i: f.id, f: baseOf(f.kind) }) }, { n: 'shake' }, { n: 'groom', d: 4 }]) },
  miss: { live: c => { const f = some([...c.uses('nap'), ...c.uses('perch')].filter(q => MOMENTS.miss.at.includes(sortOf(q)))); return c.spot == null && f && [null, f]; }, act: (c, w, o, f) => c.onto(f, seatOf(f), [])?.map(s => s.n === 'jump' ? { ...s, oops: 1 } : s) },
  roll: { live: c => { const f = some(c.uses('nap').filter(q => MOMENTS.roll.at.includes(sortOf(q)))); return f && [null, f]; }, act: (c, w, o, f) => c.onto(f, seatOf(f), [{ n: 'loaf', d: 1.6 }, { n: 'sleep', d: w.replay ? 2.5 : rnd(8, 16), p: 'sleep' }, { n: 'rolloff', hit: () => w.fun('roll', c, { i: f.id, f: baseOf(f.kind) }) }, { n: 'shake' }, { n: 'sit', d: 3, look: 1 }]) },
  snatch: {
    live: c => { const o = c.others(6).find(q => q.step?.n === 'eat' && q.step.k === 'food' && !q.why); return c.spot == null && c.save.food < 78 && !c.baby && o && [o, o.step.h, o.step.h]; }, set: (c, o, f, h) => { const p = bowlAt(h), b = beside(o.r, p.x, p.z, o) || p; Object.assign(o, { x: b.x, z: b.z }); o.hold2([{ n: 'eat', k: 'food', h, like: 0, at: p, d: 60, fake: 1 }]); },
    act: (c, w, o, f, h) => { const e = eatFrom(c, h, { fake: w.replay }); return e && [{ n: 'go', ...near2(c, o, .55), r: .15, run: 1 }, { n: 'face', at: o }, { n: 'boop', at: o, hit: () => { if (Math.hypot(o.x - c.x, o.z - c.z) > 1.3) return; o.flinch = .3; o.start([...o.away(c), { n: 'sit', d: 5, look: 1 }]); w.fun('snatch', c, { o: o.save.id, i: h.f.id }); } }, ...e, { n: 'groom', d: 3 }]; }
  },
  pounce: { set: (c, o) => o.hold2([{ n: 'sit', d: 60 }]), act: (c, w, o) => { const p = near2(c, o, 1.1); return [{ n: 'go', ...p, r: .15, low: 1 }, { n: 'face', at: o }, { n: 'crouch', d: 1.2 }, c.attack({ style: 'pounce', at: { x: o.x, z: o.z }, onHit: () => { o.flinch = .25; o.start([{ n: 'startle' }, { n: 'go', ...freeSpot(o.r), r: .3, run: 1 }]); } }), { n: 'sit', d: 3 }]; } },
  self: { act: (c, w, o, f, h) => [{ n: 'peer', d: 1.2 }, ...(eatFrom(c, h, { fake: 1 }) || []), { n: 'purr', d: 3 }] },
  /* the rest of the log can be seen again too */
  fight: { set: (c, o) => o.hold2([{ n: 'glare', at: c, d: 60 }]), act: (c, w, o, f, h, q) => { const hiss = a => { a.mouthT = .7; w.sound('hiss'); w.fx('hiss', a); }, hit = () => { o.flinch = .25; w.sound('swish'); w.fx('fur', o); w.fx('fur', o); }, end = { n: 'glare', at: o, d: .7, done: () => o.start(o.away(c, 1)) }; return [{ n: 'go', ...near2(c, o, .9), r: .1 }, { n: 'glare', at: o, d: 1.4, done: () => hiss(o) }, { n: 'glare', at: o, d: 1.2, done: () => hiss(c) }, ...(q.how === 'yield' ? [] : [c.attack({ onHit: hit }), { n: 'glare', at: o, d: .8 }, c.attack({ onHit: hit })]), end, { n: 'sit', d: 2 }, { n: 'groom', d: 3 }]; } },
  mess: { act: (c, w, o, f, h, q) => { const drink = q.f === 'water', bowl = q.f === 'food' || drink; if (!bowl) return c.upTo(f, [{ n: USES[f.kind]?.dip ? 'dip' : 'dig', d: 4, done: () => w.spilled?.() }, { n: 'shake' }, { n: 'sit', d: 3, look: 1 }]); const p = bowlAt(h), b = beside(c.r, p.x, p.z, c); return b && [{ n: 'go', x: b.x, z: b.z, r: .1 }, { n: 'face', at: p }, { n: 'swat', at: p, d: 3.2, onHit: i => { w.jolt(h.f); if (i === 2) { w.spilled?.(); w.sound(drink ? 'splash' : 'crunch'); for (let k = 0; k < 5; k++) w.fx(drink ? 'drip' : 'crumb', { ...p, r: c.r, yaw: c.yaw, y: 0 }); } } }, { n: 'peer', d: 2 }, { n: 'go', ...freeSpot(c.r), r: .3, run: 1 }]; } },
  gift: { act: (c, w, o, f) => [{ n: 'go', ...w.stagePlace, r: .15 }, { n: 'face', yaw: YAW_TO_YOU }, { n: 'offer' }, { n: 'sit', d: 5, look: 1 }] },
  couple: { set: (c, o) => o.hold2([{ n: 'purr', d: 60, p: 'loaf' }]), act: (c, w, o) => [{ n: 'go', ...near2(c, o, .5), r: .1 }, { n: 'face', at: o }, { n: 'lick', d: 3 }, { n: 'rub', d: 2.5, done: () => { for (let i = 0; i < 3; i++) { w.fx('heart', c); w.fx('heart', o); } } }, { n: 'purr', d: 4 }] },
  floor: { act: (c, w, o, f, h, q) => [{ n: 'go', ...w.stagePlace, r: .15 }, { n: 'peer', d: 1.4 }, { n: 'squat', k: q.k, d: q.k === 'poo' ? 4 : 2.8, done: () => w.puddle(c, q.k) }, ...c.away(w.stagePlace), { n: 'groom', d: 3 }] }
};
/* the live ones join the ideas in brain.js, with a weight from the cat's traits */
for (const m in SCENES) if (SCENES[m].live) IDEAS['fun_' + m] = (c, w) => { if (w.easy || c.wary || c.sad || w.time < (w.funAt || 40)) return null; const q = SCENES[m].live(c, w); if (!q) return null; const l = SCENES[m].act(c, w, ...q); if (l) w.funAt = w.time + 25; return l || null; };
const FUN_IDEAS = Object.keys(SCENES).filter(m => SCENES[m].live);
const funLikes = (c, night) => Object.fromEntries(FUN_IDEAS.map(m => ['fun_' + m, MOMENTS[m].w * liking(MOMENTS[m], c, night) * (m === 'snatch' ? .8 : .16)]));
