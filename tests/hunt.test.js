/* node tests/hunt.test.js [street|alley|sewers] : a simple bot plays each stage from the first board to the boss */
const fs = require('fs'), vm = require('vm'), path = require('path'), at = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const c = vm.createContext({ console, Math, Date }); vm.runInContext(['js/data/breeds.js', 'js/data/traits.js', 'js/data/goods.js', 'js/core/sim.js', 'js/hunt/layouts.js', 'js/hunt/rules.js'].map(at).join('\n') + '\nthis.X = { newGame, makeCat, statsOf, BREED_LIST, RUNS, newRun, autoPlay, stepRun, LAYOUTS, scoreOf, rankOf, HUNT_STAGES };', c); const X = c.X;
const only = process.argv[2], plan = { street: 3, alley: 8, sewers: 13 }, keys = Object.keys(X.BREED_LIST).filter(k => X.BREED_LIST[k].traits);
for (const stage in plan) {
  if (only && only !== stage) continue; const cats = [0, 1, 2].map(() => X.makeCat(keys[Math.floor(Math.random() * keys.length)])); cats.forEach(q => q.xp = X.RUNS[plan[stage]]);
  const R = X.newRun({ stage, auto: 1, cats: cats.map(q => ({ id: q.id, st: X.statsOf(q), shape: X.BREED_LIST[q.breed].shape, skill: X.BREED_LIST[q.breed].skill })) }), bot = {}, seen = new Set(); let T = 0, bad = '';
  while (!['won', 'lost'].includes(R.state) && !bad) { X.autoPlay(R, bot, 1 / 60); X.stepRun(R, 1 / 60); T += 1 / 60; R.ev.length = 0; seen.add(R.level); if (!Number.isFinite(R.vx) || !Number.isFinite(R.cats[0].x)) bad = 'a cat flew off to nowhere'; if (T > 1500) bad = 'the run never ends'; }
  if (!bad && R.state === 'won' && seen.size < X.LAYOUTS[stage].length) bad = `only ${seen.size} boards were played`;
  if (bad) { console.log(`FAIL ${stage}: ${bad}`); process.exitCode = 1; } else console.log(`ok   ${stage}: ${R.state} after ${seen.size} boards in ${Math.round(R.secs)} s, rank ${R.state === 'won' ? X.rankOf(X.scoreOf(R.secs, X.HUNT_STAGES[stage].target, R.lost, R.best).total) : 'none'}`);
}
