/* node tests/hunt.test.js [street|alley|sewers] : a simple bot plays each stage from the first board to the boss */
const fs = require('fs'), vm = require('vm'), path = require('path'), at = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const c = vm.createContext({ console, Math, Date }); vm.runInContext(['js/data/breeds.js', 'js/data/traits.js', 'js/data/goods.js', 'js/core/sim.js', 'js/hunt/layouts.js', 'js/hunt/rules.js'].map(at).join('\n') + '\nthis.X = { newGame, makeCat, statsOf, BREED_LIST, RUNS, HUNT, BOARD, dash, physics, flipAngle, newRun, autoPlay, stepRun, LAYOUTS, scoreOf, rankOf, HUNT_STAGES };', c); const X = c.X;
const only = process.argv[2], plan = { street: 3, alley: 8, sewers: 13 }, keys = Object.keys(X.BREED_LIST).filter(k => X.BREED_LIST[k].traits);
for (const stage in plan) {
  if (only && only !== stage) continue; const cats = [0, 1, 2].map(() => X.makeCat(keys[Math.floor(Math.random() * keys.length)])); cats.forEach(q => q.xp = X.RUNS[plan[stage]]);
  const R = X.newRun({ stage, auto: 1, cats: cats.map(q => ({ id: q.id, st: X.statsOf(q), shape: X.BREED_LIST[q.breed].shape, skill: X.BREED_LIST[q.breed].skill })) }), bot = {}, seen = new Set(); let T = 0, bad = '';
  while (!['won', 'lost'].includes(R.state) && !bad) { X.autoPlay(R, bot, 1 / 60); X.stepRun(R, 1 / 60); T += 1 / 60; R.ev.length = 0; seen.add(R.level); if (!Number.isFinite(R.vx) || !Number.isFinite(R.cats[0].x)) bad = 'a cat flew off to nowhere'; if (T > 1500) bad = 'the run never ends'; }
  if (!bad && R.state === 'won' && seen.size < X.LAYOUTS[stage].length) bad = `only ${seen.size} boards were played`;
  if (bad) { console.log(`FAIL ${stage}: ${bad}`); process.exitCode = 1; } else console.log(`ok   ${stage}: ${R.state} after ${seen.size} boards in ${Math.round(R.secs)} s, rank ${R.state === 'won' ? X.rankOf(X.scoreOf(R.secs, X.HUNT_STAGES[stage].target, R.lost, R.best).total) : 'none'}`);
}
/* the ball itself: how paddles, slings and the pounce behave */
const say = (n, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${more}`); if (!ok) process.exitCode = 1; };
const ball = (shapes = ['muscle'], o = {}) => { const R = X.newRun({ stage: 'street', r: () => .5, cats: shapes.map((shape, id) => ({ id, st: [100, 100, 100, 100], shape, skill: 'calm' })) }); R.foes = []; R.state = 'play'; Object.assign(R.cats[0], { x: o.x ?? -1, z: o.z ?? 3 }); R.vx = o.vx || 0; R.vz = o.vz || 0; return R; };
if (!only) {
  const flip = (x, wait, shapes) => { const R = ball(shapes, { x, vz: 2 }), c = R.cats[0]; let t = 0, hit = 0; for (; t < 1.5; t += 1 / 480) { R.up = t > wait && t < wait + .2; X.physics(R, 1 / 480); hit ||= R.ev.some(e => e[0] === 'flip'); if (hit && c.z < 2.55) return Math.atan2(R.vx, -R.vz) * 57.3; if (c.z > 4.8) return null; } return null; };
  const l = []; for (let x = -1.6; x <= -.3; x += .1) for (let w = 0; w < .4; w += .02) { const a = flip(x, w); if (a !== null) l.push(a); } l.sort((a, b) => a - b); const p = k => l[Math.floor(k * (l.length - 1))];
  say('one paddle can send a cat in many directions', p(.95) - p(.05) > 55 && p(.75) - p(.25) > 25, `(${Math.round(p(.05))} to ${Math.round(p(.95))} degrees)`);
  const path = shapes => { const R = ball(shapes, { x: -.6, z: 1, vx: 2, vz: 3 }); for (let i = 0; i < 900; i++) { R.up = i % 200 > 150; X.physics(R, 1 / 480); } return R.cats[0].x.toFixed(6) + R.cats[0].z.toFixed(6); }; say('the front cat moves the same alone, in a party, and whatever its size', path(['muscle']) === path(['muscle', 'big', 'slim']) && path(['muscle']) === path(['round']));
  const D = ball(['muscle'], { x: 0, z: 1 }), foe = d => ({ x: 0, z: 1 - d - .2, T: { r: .2 } }); D.foes = [foe(X.HUNT.reach + .1)]; const far = X.dash(D); D.foes = [foe(X.HUNT.reach - .1)]; say('a pounce only reaches enemies close by', !far && X.dash(D));
  let long = 0; for (let i = 0; i < 40; i++) { const R = ball(['muscle'], { x: -1.2 + i * .06, z: 1.2 + i % 5 * .2, vx: 4 - i % 9, vz: 2 }); let t = 0; for (; t < 40 && R.cats[0].z < 3; t += 1 / 480) X.physics(R, 1 / 480); long = Math.max(long, t); } say('slings never keep a cat for long', long < 15, `(${long.toFixed(1)} s at most)`);
}
