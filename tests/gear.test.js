/* node tests/gear.test.js : hunt gear, what a hunt drops, selling, saves from before the new gear, and a calendar card that was begun before the tickets */
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert'), at = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const names = 'WEARS GEAR_SLOTS GEAR_STATS GRADES GR BOSS_GEAR GEAR_DROPS OLD_GEAR rollGear rollBoss gearName gearWorth sellPrice byBest addGear addWear gearOf gearSum setGear bareGear sellGear markGear trashGear canSell statsOf wornKeys putOn newGame makeCat finishRun fixSave giveAway takeBack HUNT_STAGES CARDS CARDS_WAS CARD_DAYS dayPrize stampDay calendarNow dayKey seeded DAY'.split(' ');
const c = vm.createContext({ console, Math, Date }); vm.runInContext(['js/data/breeds.js', 'js/data/traits.js', 'js/data/goods.js', 'js/data/moments.js', 'js/core/sim.js', 'js/core/daily.js'].map(at).join('\n') + `\nthis.X = {${names.join(',')}, get G() { return G; }, set G(v) { G = v; }};`, c); const X = c.X;
let n = 0; const test = (name, f) => { try { f(); n++; console.log('ok   ' + name); } catch (e) { console.log('FAIL ' + name + '\n     ' + e.message.split('\n')[0]); process.exitCode = 1; } };
const T0 = +new Date(2026, 0, 5, 9), { DAY } = X, copy = o => JSON.parse(JSON.stringify(o)), start = () => { X.G = null; return X.newGame(T0, ['american', 'coon', 'singapura'].map(k => X.makeCat(k))); }, same = (a, b, m) => assert.equal(JSON.stringify(a), JSON.stringify(b), m);

/* ---- rolls ---- */
test('a piece has three different lines, each inside the range of its colour', () => {
  const want = [[2, 3], [4, 5], [6, 7], [8, 9], [10, 12]]; for (let g = 0; g < 5; g++) for (let s = 0; s < 4; s++) { const seen = new Set(); for (let i = 0; i < 800; i++) { const p = X.rollGear(g, s); assert.equal(p.rolls.length, 3); assert.equal(new Set(p.rolls.map(q => q[0])).size, 3, 'a stat twice'); for (const [k, v] of p.rolls) { assert(X.GEAR_STATS[k]); assert(Number.isInteger(v) && v >= want[g][0] && v <= want[g][1], `${g} ${v}`); seen.add(v); } } assert.equal(seen.size, want[g][1] - want[g][0] + 1, 'every number of the range comes'); }
});
test('every stat can come in every slot, but claws rarely have HP and vests rarely have attack', () => {
  const share = s => { const o = {}; for (let i = 0; i < 20000; i++) for (const [k] of X.rollGear(1, s).rolls) o[k] = (o[k] || 0) + 1 / 20000; return o; }, [claws, vest, charm, boots] = [0, 1, 2, 3].map(share);
  for (const o of [claws, vest, charm, boots]) assert.equal(Object.keys(o).length, 5); assert(claws.hp < .2 && claws.atk > .85, JSON.stringify(claws)); assert(vest.atk < .2 && vest.hp > .85, JSON.stringify(vest)); assert(charm.skill > .8 && charm.charge > .8); assert(boots.hit > .8 && boots.skill < .35);
});
test('each boss has one Unique of its own, with two lines and what it does', () => {
  same(Object.entries(X.BOSS_GEAR).map(([k, b]) => [k, b.n, X.GEAR_SLOTS[b.slot].n]), [['pigeon', 'Pigeon Claws', 'Claws'], ['bandit', 'Bandit Boots', 'Boots'], ['ratking', 'Rat King Claws', 'Claws'], ['crazyfrog', 'Crazy Frog Charm', 'Charm'], ['sergeant', 'Sergeant Boots', 'Boots'], ['goose', 'General Vest', 'Vest']]);
  for (const b in X.BOSS_GEAR) for (let i = 0; i < 300; i++) { const p = X.rollBoss(b); assert.equal(p.grade, X.GR.unique); assert.equal(p.rolls.length, 2); assert.notEqual(p.rolls[0][0], p.rolls[1][0]); assert(p.rolls.every(q => q[1] >= 8 && q[1] <= 9)); assert(X.BOSS_GEAR[b].fx); } same(Object.values(X.HUNT_STAGES).map(s => s.boss), Object.keys(X.BOSS_GEAR));
});

/* ---- wearing ---- */
test('a piece only fits its own slot, one cat wears it at a time, and it never shows on the cat', () => {
  start(); const [a, b] = X.G.cats, g = X.addGear(X.rollGear(2, 0)), v = X.addGear(X.rollGear(2, 1)); assert(!X.setGear(a, 1, g)); assert.equal(g.on, 0); assert(X.setGear(a, 0, g) && X.setGear(a, 1, v)); same(X.wornKeys(a), []); assert(X.setGear(b, 0, g)); assert.equal(a.gear[0], 0); assert.equal(g.on, b.id);
  const h = X.addGear(X.rollGear(3, 0)); X.setGear(b, 0, h); assert.equal(g.on, 0); X.bareGear(b); X.bareGear(a); assert(X.G.gear.every(q => !q.on)); same(a.gear, [0, 0, 0, 0]);
});
test('the lines count in percent of what the breed has, so a cat with much HP and little attack gains less from attack', () => {
  start(); const [, big, small] = X.G.cats; for (const q of [big, small]) { q.lean = [-1, -1]; q.xp = 90; } const before = [big, small].map(X.statsOf); const add = (q, k) => { const g = X.addGear({ slot: 0, grade: 4, rolls: [[k, 10]] }); X.setGear(q, 0, g); };
  const persian = X.makeCat('persian', { lean: [-1, -1], xp: 90 }), siam = X.makeCat('bengal', { lean: [-1, -1], xp: 90 }); X.G.cats.push(persian, siam); const [p0, s0] = [X.statsOf(persian), X.statsOf(siam)]; assert(p0[1] > s0[1] && p0[0] < s0[0]); for (const q of [persian, siam]) add(q, 'atk'); assert(X.statsOf(persian)[0] - p0[0] < X.statsOf(siam)[0] - s0[0]); for (const q of [persian, siam]) add(q, 'hp'); assert(X.statsOf(persian)[1] - p0[1] > X.statsOf(siam)[1] - s0[1]); assert(Math.abs(X.statsOf(persian)[1] / p0[1] - 1.1) < 1e-9);
  assert(before.length === 2);
});
test('a cat that is given away leaves its gear behind', () => { start(); const a = X.G.cats[0]; for (let s = 0; s < 4; s++) X.setGear(a, s, X.addGear(X.rollGear(1, s))); X.giveAway(a, T0); assert(X.G.gear.every(g => !g.on)); assert.equal(X.G.gear.length, 4); });

/* ---- drops ---- */
const hunts = (stage, times) => { start(); for (const q of X.G.cats) q.traits = ['calm', 'quiet', 'vain', 'lazy']; /* a Hunter finds more, see perks.test.js */ const p = X.G.cats.map(q => q.id), o = { g: [0, 0, 0, 0, 0], both: 0, gap: 0, worst: 0, boss: new Set(), each: [] }; for (let i = 0; i < times; i++) { X.G.wears = []; X.G.gear = []; const r = X.finishRun(p, { stage, won: 1, secs: 300, lost: 60, combo: 30, waves: 9, auto: 1 }, T0), gear = r.drops.filter(d => d.gear).map(d => d.gear); o.gap++; for (const g of gear) { o.g[g.grade]++; if (g.boss) { o.boss.add(g.boss); o.worst = Math.max(o.worst, o.gap); o.gap = 0; if (r.drops.some(d => d.wear?.key === X.HUNT_STAGES[stage].piece)) o.both++; } } o.each.push(gear.filter(g => !g.grade).length); assert.equal(X.G.gear.length, gear.length, 'all of it is in the bag'); } o.g = o.g.map(v => v / times); return o; };
test('what a won hunt drops: a Common for certain and half the time two, Rare 60%, Epic 35%, the Unique of the boss by the sixth win, Legendary 20% in the park only', () => {
  const near = (a, b, m) => assert(Math.abs(a - b) < .025, `${m}: ${a} instead of ${b}`); for (const s in X.HUNT_STAGES) { const o = hunts(s, 6000), high = ['pond', 'woods', 'lawn'].includes(s); near(o.g[0], 1.5, s + ' common'); assert(o.each.every(v => v === 1 || v === 2)); near(o.g[1], .6, s + ' rare'); near(o.g[2], .35, s + ' epic'); near(o.g[4], high ? .2 : 0, s + ' legendary'); if (!high) assert.equal(o.g[4], 0); near(o.g[3], .2 / (1 - .8 ** 6), s + ' unique'); assert.equal(o.worst, 6); same([...o.boss], [X.HUNT_STAGES[s].boss]); assert.equal(Math.round(o.g[3] * 6000), o.both, 'the thing it wore comes along'); }
});
test('a lost hunt drops nothing', () => { start(); const o = X.finishRun(X.G.cats.map(q => q.id), { stage: 'lawn', won: 0, secs: 9, lost: 99, combo: 0, waves: 2 }, T0); assert.equal(o.drops.length, 0); assert.equal(X.G.gear.length, 0); });

/* ---- selling ---- */
test('selling pays the price of the colour, once, and never sells what a cat wears', () => {
  start(); same(X.GRADES.map(g => g.sell), [1, 4, 10, 25, 60]); const l = [0, 1, 2, 3, 4].map(g => X.addGear(g === 3 ? X.rollBoss('goose') : X.rollGear(g, 1))), g0 = X.G.gold; X.setGear(X.G.cats[0], 1, l[4]); assert.equal(X.sellGear(l), 40); assert.equal(X.G.gold, g0 + 40); same(X.G.gear.map(g => g.id), [l[4].id]); assert.equal(X.sellGear(l), 0); assert.equal(X.G.gold, g0 + 40);
});
test('selling everything a hunt drops stays small next to what the hunt pays', () => {
  const mean = [1.5, .6, .35, .2 / (1 - .8 ** 6), 0].reduce((a, n, i) => a + n * X.GRADES[i].sell, 0), park = mean + .2 * X.GRADES[4].sell; assert(mean < 20 && park < 30, `${mean} ${park}`);
});
test('best first: the colour, then all lines together', () => { const g = (id, grade, ...v) => ({ id, grade, slot: 0, rolls: v.map((q, i) => ['hp', 'atk', 'hit'][i] && [['hp', 'atk', 'hit'][i], q]) }); same([g(1, 1, 5, 5, 5), g(2, 4, 10, 10, 10), g(3, 1, 4, 4, 5), g(4, 3, 9, 9), g(5, 4, 12, 10, 10)].sort(X.byBest).map(q => q.id), [5, 2, 4, 1, 3]); });

/* ---- old saves ---- */
const OLD = Object.keys(X.OLD_GEAR), oldSave = f => { start(); const s = copy(X.G); delete s.gear4; delete s.calendar.from; for (const q of s.cats) { q.gear = [0, 0]; q.show = 'acc'; } s.gear = OLD.map((key, i) => ({ id: 500 + i, key, rolls: typeof X.OLD_GEAR[key] === 'string' ? [[0, 7], [1, 8]] : i % 2 ? [[1, 9]] : [[3, 4], [2, 5]], stars: typeof X.OLD_GEAR[key] === 'string' ? 1 : 0, on: 0 })); s.nextItem = 600; f?.(s); return s; };
test('an old save gets, for each of the 14 pieces, the piece to wear and a new piece of its worth', () => {
  const s = X.fixSave(oldSave()); assert.equal(s.gear.length, 14); same(s.wears.map(w => w.key), OLD); OLD.forEach((k, i) => { const g = s.gear[i], to = X.OLD_GEAR[k]; assert(X.WEARS[k] && !X.WEARS[k].fx); if (typeof to === 'string') { assert.equal(g.boss, to); assert.equal(g.grade, X.GR.unique); assert.equal(g.rolls.length, 2); same(g.rolls.map(q => q[0]), ['atk', 'hp'], 'it does what it did'); } else { assert.equal(g.grade, X.GR.rare); assert.equal(g.slot, to); assert.equal(g.rolls.length, 3); assert.equal(g.rolls[0][0], i % 2 ? 'hp' : 'hit'); } assert.equal(new Set(g.rolls.map(q => q[0])).size, g.rolls.length); });
  assert.equal(new Set([...s.gear, ...s.wears].map(q => q.id)).size, 28, 'every id is its own'); assert(s.nextItem > Math.max(...[...s.gear, ...s.wears].map(q => q.id)));
});
test('stars become the best rolls', () => { for (const stars of [2, 5]) { const s = X.fixSave(oldSave(s => s.gear.forEach(g => { if (g.stars) g.stars = stars; }))); for (const g of s.gear) if (g.boss) assert(g.rolls.every(q => q[1] === 9)); } });
test('it is converted once: opening the save again changes nothing', () => { const a = X.fixSave(oldSave(s => { s.gear[0].on = s.cats[0].id; s.cats[0].gear = [500, 0]; })), b = X.fixSave(copy(a)), d = X.fixSave(copy(b)); same(b, a); same(d, a); const o = oldSave(), x = X.fixSave(copy(o)), y = X.fixSave(copy(o)); same(x.gear, y.gear, 'closing before it was saved gives the same rolls'); });
test('a cat keeps the gear it wore, in the right slot, and keeps the look it had', () => {
  const s = X.fixSave(oldSave(s => { const [a, b, d] = s.cats; s.wears = [{ id: 100, key: 'straw', on: a.id }, { id: 101, key: 'beanie', on: b.id }, { id: 102, key: 'bow', on: d.id }]; a.wear = { hat: 100 }; b.wear = { hat: 101 }; d.wear = { collar: 102 }; const put = (c, i, key) => { const g = s.gear.find(q => q.key === key); g.on = c.id; c.gear[i] = g.id; }; put(a, 0, 'cap'); put(a, 1, 'spring'); put(b, 0, 'crown'); put(b, 1, 'goggles'); put(d, 0, 'fish'); b.show = 'gear'; d.show = 'none'; })); X.G = s; const [a, b, d] = s.cats;
  same(a.gear.map(i => !!i), [true, false, false, true]); assert.equal(X.gearOf(a, 0).boss, 'pigeon'); same(X.wornKeys(a), ['straw'], 'gear was not shown, so nothing changes'); same(X.wornKeys(b).sort(), ['crown', 'goggles'], 'it showed its gear'); same(X.wornKeys(d), [], 'it showed nothing'); assert.equal(s.wears.length, 17); assert.equal(X.gearOf(b, 0).boss, 'ratking'); assert.equal(s.gear.filter(g => g.on === b.id).length, 1, 'two claws: the second waits in storage'); assert(X.gearOf(d, 2));
  for (const g of s.gear) if (g.on) assert(s.cats.find(q => q.id === g.on).gear.includes(g.id)); for (const w of s.wears) if (w.on) assert(Object.values(s.cats.find(q => q.id === w.on).wear).includes(w.id)); assert(s.cats.every(q => q.show === undefined && q.gear.length === 4));
});
test('an old save keeps its gold, trophies and count to the next Unique, and a given cat comes back', () => { const s = X.fixSave(oldSave(s => { s.gold = 4321; s.hunt.trophies = { cap: { got: 1, gold: 1 } }; s.hunt.miss = { pigeon: 5 }; s.hunt.cleared = ['street', 'alley']; s.given = [{ cat: { ...copy(s.cats[0]), id: 77, gear: [0, 0] }, at: T0 }]; })); X.G = s; assert.equal(s.gold, 4321); same(s.hunt.trophies, { cap: { got: 1, gold: 1 } }); assert.equal(s.cats.length, 3); assert(X.takeBack(s.given[0], 'home', T0 + DAY) || X.takeBack(s.given[0], 'cafe', T0 + DAY)); const o = X.finishRun([s.cats[0].id], { stage: 'street', won: 1, secs: 300, lost: 60, combo: 30, waves: 4 }, T0); assert(o.drops.some(d => d.gear?.boss === 'pigeon')); });
test('a save without gear, or with a damaged piece, opens too', () => { for (const f of [s => { delete s.gear; }, s => { s.gear = [null, { id: 3, key: 'gone', rolls: [] }, { id: 4, key: 'helmet' }]; }, s => { delete s.wears; }]) { const s = X.fixSave(oldSave(f)); assert(Array.isArray(s.gear) && Array.isArray(s.wears) && s.cats.length === 3); } });

/* ---- the calendar ---- */
test('nine gacha tickets a card, on every third day, and 900 gold', () => { X.CARDS.forEach((C, i) => { same(C.d.map((q, d) => q[0] === 'turn' ? d + 1 : 0).filter(Boolean), [3, 6, 9, 12, 15, 18, 21, 24, 27]); assert(C.d.every(q => q[0] !== 'turn' || q[1] === 1)); assert.equal(C.d.filter(q => q[0] === 'gold').reduce((a, q) => a + q[1], 0), 900); same(C.d[6], ['gold', 200]); same(C.d[19], X.CARDS_WAS[i][20], 'furniture on day 20'); assert.equal(C.d[27][0], 'wear'); }); });
test('whoever is in the middle of a card gets 900 gold, the furniture and the wearable once, and whatever day it was', () => {
  for (let card = 0; card < 3; card++) for (let day = 0; day <= 28; day++) {
    start(); const s = copy(X.G), now = T0 + 40 * DAY; delete s.calendar.from; s.calendar = { card, round: 0, day, last: X.dayKey(now), seen: 0 }; s.toys = []; X.G = X.fixSave(s); const v = X.calendarNow(now), all = X.CARDS[card].d.map((_, i) => X.dayPrize(v, i)), sum = k => all.filter(p => p.k === k).reduce((a, p) => a + p.n, 0), furn = X.CARDS[card].d[19][0];
    assert.equal(sum('gold'), 900, `card ${card} day ${day}: ${sum('gold')} gold`); assert.equal(sum(furn), 1, `card ${card} day ${day}: furniture`); assert.equal(all.filter(p => p.wear).length, 1); for (let i = 0; i < day; i++) { const [k, n] = X.CARDS_WAS[card][i] || X.CARDS[card].d[i]; if (k !== 'wear') same(all[i], { k, n }, 'a stamped day shows what it gave'); }
    let t = now, gold = 0, got = 0; while (X.G.calendar.day < 28) { t += DAY; const p = X.stampDay(t); same({ k: p.k, n: p.n }, { k: all[X.G.calendar.day - 1].k, n: all[X.G.calendar.day - 1].n }); if (p.k === furn) got++; if (p.k === 'gold') gold += p.n; } assert.equal(got, day > 20 || day === 21 ? 0 : 1); X.G = X.fixSave(copy(X.G)); X.stampDay(t + DAY); assert.equal(X.G.calendar.from, 0, 'the next card is new'); assert.equal(X.G.calendar.day, 1); assert.equal(X.dayPrize(X.calendarNow(t + DAY), 6).k, 'gold');
  }
});
/* ---- lock and trash ---- */
test('locked and worn pieces are never sold, in a storage of 600 pieces', () => {
  start(); for (let i = 0; i < 600; i++) X.addGear(X.rollGear(i % 5, i % 4)); const [a] = X.G.cats, l = X.G.gear, worn = [20, 41, 62, 83].map(i => l[i]), locked = l.filter((g, i) => i % 7 === 0); worn.forEach(g => X.setGear(a, g.slot, g)); X.markGear(locked, 'lock'); const keep = new Set([...worn, ...locked].map(g => g.id)), sum = l.filter(g => !keep.has(g.id)).reduce((n, g) => n + X.sellPrice(g), 0), g0 = X.G.gold;
  assert.equal(X.sellGear([...l]), sum); assert.equal(X.G.gold, g0 + sum); assert.equal(X.G.gear.length, keep.size); assert(X.G.gear.every(g => keep.has(g.id)));
});
test('lock and trash exclude each other, and what is locked or worn does not become trash', () => {
  start(); const [a] = X.G.cats, [p, q, w] = [0, 1, 2].map(s => X.addGear(X.rollGear(1, s))); X.setGear(a, 2, w); assert.equal(X.markGear([p, q, w], 'trash'), 2); same(X.trashGear().map(g => g.id), [p.id, q.id]); X.markGear([p], 'lock'); assert(p.lock && !p.trash); assert.equal(X.markGear([p], 'trash'), 0); assert(p.lock && !p.trash); X.markGear([p], ''); assert(!p.lock); assert.equal(X.markGear([p], 'trash'), 1);
  X.setGear(a, 0, p); assert(!p.trash, 'worn, so no trash any more'); X.setGear(a, 0, null); assert(!X.trashGear().includes(p)); assert.equal(X.sellGear(X.trashGear()), X.sellPrice(q)); assert(X.G.gear.includes(p) && X.G.gear.includes(w));
});
test('marks are saved, and a save from before them opens without any', () => { start(); const [p, q, n] = [0, 1, 2].map(s => X.addGear(X.rollGear(2, s))); X.markGear([p], 'lock'); X.markGear([q], 'trash'); const s = X.fixSave(copy(X.G)); same(s.gear.map(g => [!!g.lock, !!g.trash]), [[true, false], [false, true], [false, false]]); });
test('a hunt pays the same with Auto as by hand, double gold and the gold frame included', () => {
  const win = (o) => { start(); X.G.hunt.cleared = ['street']; const g = X.finishRun(X.G.cats.map(c => c.id), { stage: 'street', won: 1, secs: 100, lost: 0, combo: 50, waves: 3, ...o }, T0, () => .99); return [g.gold, X.G.hunt.bonus, !!X.G.hunt.trophies.cap?.gold]; };
  same(win({ auto: true }), [320, 2, true]); same(win({ auto: false }), [320, 2, true]); same(win({ auto: true, extraGold: 10 }), [340, 2, true]); { const o = JSON.parse(JSON.stringify(X.G)); o.hunt.trophies = {}; o.hunt.best = { street: { score: 7e4, rank: 'S' }, alley: { score: 9e3, rank: 'B' } }; const t = X.fixSave(o).hunt.trophies; same([!!t.cap?.gold, Object.keys(t).length], [true, 1]); }
});
console.log(n + ' passed');
