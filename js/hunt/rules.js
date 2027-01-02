/* rules.js: the hunt without any drawing, so that the computer can play it too: in the background, and thousands of times as a test.
   newRun() starts a run, stepRun() moves it on by a moment, and R.ev lists what happened for whoever draws it. */
const HUNT = { gravity: 4.1, launch: 9.4, cap: 10.4, zoomCap: 12.2, foeKick: 4.7, padKick: 5.9, slingKick: 5.4, near: .95, zoomies: 7, zoomBonus: 1.6, dashRest: 1.5, reach: 2, far: 3, stuck: 5, power: [8, 16, 24], box: 8, fall: 9, groups: 5, bite: { street: 1.45, alley: .9, sewers: 1.08, pond: .7, woods: .64, lawn: .48 }, below: { hit: .06, hp: .04 }, rest: ['street', 'alley'], breath: 2, start: 2.75 };
const FOES = { // hp, size, seconds between shots
  beetle: { n: 'Beetle', hp: 54, r: .2 }, moth: { n: 'Dust moth', hp: 40, r: .19, shoot: 4.4, fan: [0], hit: 5, fly: 1 }, burr: { n: 'Hedgehog', hp: 96, r: .24, shoot: 5.2, fan: [-.45, 0, .45], hit: 5, spike: 2 }, sparrow: { n: 'Sparrow', hp: 46, r: .19, hop: 1, shoot: 6, fan: [0], hit: 4, fly: 1 },
  rat: { n: 'Rat', hp: 64, r: .2, run: 1.5, bite: 5 }, roach: { n: 'Cockroach', hp: 44, r: .17, run: 2.4 }, frog: { n: 'Frog', hp: 80, r: .21, hop: 2, shoot: 4.6, fan: [-.2, .2], hit: 5 }, thief: { n: 'Gold thief', hp: 44, r: .2, bite: 0 },
  pigeon: { n: 'Delinquent Pigeon', hp: 4100, r: .72, boss: 1, shoot: 3.3, fan: [-.5, -.15, .2, .55], hit: 7, home: [0, -3.15] }, bandit: { n: 'Old Bandit', hp: 2700, r: .55, boss: 1, shoot: 3.1, fan: [-.45, 0, .45], hit: 8, home: [0, -3.2] }, ratking: { n: 'Rat King', hp: 8200, r: .34, boss: 1, shoot: 2.9, fan: [-.6, -.2, .2, .6], hit: 8, home: [0, -2.15] },
  dragonfly: { n: 'Dragonfly', hp: 56, r: .19, run: 1.5, fly: 1, shoot: 5.5, fan: [0], hit: 5 }, snail: { n: 'Snail', hp: 120, r: .23, run: .35 }, squirrel: { n: 'Recruit', hp: 72, r: .2, run: 1.8, shoot: 5.5, fan: [0], hit: 5 }, gosling: { n: 'Gosling', hp: 62, r: .18, run: 1.2, bite: 5 },
  crazyfrog: { n: 'Crazy Frog', hp: 6400, r: .6, boss: 1, shoot: 3.4, fan: [-.5, 0, .5], hit: 7, home: [0, -3.1] }, sergeant: { n: 'Sergeant Squirrel', hp: 4300, r: .52, boss: 1, hit: 7, home: [0, -2.95] }, goose: { n: 'General Goose', hp: 8000, r: .6, boss: 1, shoot: 3.6, fan: [-.7, -.35, 0, .35, .7], hit: 7, home: [0, -2.7] }
};
const KING = { ring: .92, r: .33, dizzy: 90 }; // five rats around one knot
/* the skills, one for each breed: name, what it does */
const SKILLS = {
  fetch: ['Fetch', 'Grabs a small enemy and throws it at the others.'], flop: ['Big flop', 'Goes limp, drops, and stuns everything around it.'], treetop: ['Treetop drop', 'Shakes the treetop. Pinecones fall on random enemies.'], coat: ['Winter coat', 'Shields all three cats for five seconds.'], wall: ['Plush wall', 'Sits between the flippers and bounces falling cats back up.'], calm: ['Calm down', 'Every enemy stands still for three seconds.'], pillow: ['Pillow bounce', 'Its next five bounces hit twice as hard.'], pest: ['Pest control', 'Chases down up to five small enemies in a row.'], dash: ['Wild dash', 'Runs straight through every enemy in its path.'], shadow: ['Shadow strike', 'Hides, can’t be hit, then lands one very hard hit.'], look: ['Curious look', 'Finds every weak spot. All hits do more for six seconds.'], slide: ['Low slide', 'Slides under spikes and hits the soft side.'], call: ['Loud call', 'Calls the others over, and all three strike together.'], charge: ['Take charge', 'Fills a third of the other two cats’ skills.'], curse: ['Pharaoh’s Curse', 'Curses every enemy for six seconds. They lose health, and the curse jumps on when one falls.'], ride: ['Shoulder ride', 'Jumps on the biggest enemy and scratches for four seconds.'], nine: ['Nine lives', 'Shares its luck: all three cats get 25% of their health back.'], gems: ['Two-coloured gaze', 'The blue eye stuns the strongest enemy, the gold eye fills the Zoomies bar.'], tiger: ['Tiny roar', 'Pushes every enemy back and leaves claw marks. Enemies that touch them get hurt.'], panther: ['Panther Dash', 'Appears next to each enemy, one after the other, and strikes once.'], star: ['Star Strike', 'Dashes five times in the shape of a star around the strongest enemy. It hits everything on its way.'],
  twins: ['Two shadows', 'Two afterimages hit alongside it for seven seconds.'], lucky: ['Lucky paw', 'Swats three enemies. Every enemy that falls in the next eight seconds drops gold.'], hops: ['Triple hop', 'Three big hops. Each landing sends out a shockwave.'], boomerang: ['Curled claw', 'Its claw swipe flies out, and then comes back.'], ripple: ['Ripples', 'For six seconds every bounce sends out a ring that hurts.'],
  wool: ['Wool tangle', 'Tangles every enemy in wool. They are slow for six seconds.'], wave: ['Big wave', 'A wave washes all enemy shots away and hits everyone.'], charm: ['Charming smile', 'Charmed enemies fight each other for six seconds.'], rescue: ['White gloves', 'Brings a knocked-out cat back. If nobody is down, it heals the weakest.'], copy: ['Copycat', 'Does the last skill that a teammate used.'],
  cry: ['Jumping cry', 'Its loud cry jumps from enemy to enemy.'], fire: ['Fox fire', 'Leaves a trail of fire for five seconds.'], snowball: ['Snowball', 'Rolls a snowball that keeps growing.'], leap: ['Sky leap', 'Leaps over everything onto the strongest enemy.'], howl: ['Full moon', 'For eight seconds: the lower its health, the harder it hits.']
};
const STYLES = { big: { n: 'Hits hardest', bounce: 1.1, v: .95 }, round: { n: 'Takes the most hits', hp: 1.1 }, muscle: { n: 'Quick hits add up', chain: .05 }, slim: { n: 'Flies fastest', v: 1.07, fill: 1.15 }, light: { n: 'Bounces highest', kick: 1.1 } };
const styleOf = shape => STYLES[shape] || STYLES.muscle;
const flat2 = (x, z) => Math.hypot(x, z);

/* everything solid on a board, as circles and as thick lines. Pegs that would leave a gap a cat can get wedged in are left out */
function tableOf(L) {
  const pads = L.pads.map(([x, z, r, look, o = {}], i) => ({ i, x, z, x0: x, r, look, ...o, max: o.hp, on: true, hit: 0 })), walls = [], F = BOARD.flip;
  const line = (a, b, o = {}) => walls.push({ a, b, r: .065, e: .8, ...o });
  L.curves.forEach((c, i) => { for (let k = 1; k < c.length; k++) line(c[k - 1], c[k], { curve: i }); });
  for (const q of [-1, 1]) { line([q * 2.6, 2.55], [q * (F.x + .08), F.z + .02], { r: .12, e: .35 }); const P = [[q * 1.98, 1.3], [q * 1.98, 2.28], [q * 1.28, 2.72]]; line(P[0], P[1], { r: .1, e: .5 }); line(P[1], P[2], { r: .1, e: .5 }); line(P[2], P[0], { r: .1, e: .7, kick: HUNT.slingKick, sling: q }); }
  for (const [x, z, w, h] of L.block || []) { const P = [[x - w, z - h], [x + w, z - h], [x + w, z + h], [x - w, z + h]]; P.forEach((p, i) => line(p, P[(i + 1) % 4], { r: .08, e: .75, block: 1 })); }
  const room = (x, z, r) => { let d = BOARD.half - Math.abs(x) - r; for (const p of pads) d = Math.min(d, flat2(p.x - x, p.z - z) - p.r - r); for (const w of walls) d = Math.min(d, toLine(x, z, w)[2] - w.r - r); return d; }, pegs = [];
  for (const [x, z, look = 'peg'] of L.pegs) { const d = Math.min(room(x, z, .085), ...pegs.map(p => flat2(p.x - x, p.z - z) - .17)); if (d > .02 && (d < .28 || d > .37)) pegs.push({ x, z, r: .085, look }); }
  const wheel = L.wheel && { x: L.wheel[0], z: L.wheel[1], len: L.wheel[2], a: 0, w: 1.5, t: 8 };
  return { pads, walls, pegs, pipes: (L.pipes || []).map(([x, z, u, v]) => ({ x, z, u, v, r: .24 })), wheel, water: !!L.water, round: L.curves.includes(roundTop), inside: L.block };
}
function toLine(x, z, w) { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], t = Math.max(0, Math.min(1, ((x - w.a[0]) * dx + (z - w.a[1]) * dz) / (dx * dx + dz * dz))), px = w.a[0] + dx * t, pz = w.a[1] + dz * t; return [px, pz, flat2(x - px, z - pz)]; }

/* o = {stage, cats: [{id, st: [attack, hp, skill, speed], shape, skill, lv, fx, charge, hits}], auto, r}. st has the gear in it. fx: the bosses whose gear it wears. charge and hits: percent from gear, for the skill gauge and for extra hits */
function newRun(o) {
  const cats = o.cats.map((c, i) => { const s = styleOf(c.shape), max = Math.round(100 * c.st[1] / 100 * (s.hp || 1)); return { ...c, i, s, max, hp: max, dealt: 0, skillDamage: 0, taken: 0, bounce: 29 * c.st[0] / 100 * (s.bounce || 1), swipe: 9.5 * c.st[0] / 100, every: .62 * 100 / c.st[3], sp: c.st[2] / 100, fill: s.fill || 1, charge: 0, x: 0, z: 0, yaw: Math.PI, cool: Math.random() * .4, v: 0, hurt: 0, box: null, boxes: 0, chain: 0, chainT: 0, fx: c.fx || [], gain: (1 + (c.charge || 0) / 100) * (c.traits?.includes('clever') ? PERK.hunt : 1), zing: c.traits?.includes('feisty') ? PERK.hunt : 1, reach: c.traits?.includes('climber') ? PERK.hunt : 1, brave: c.traits?.includes('bold') ? PERK.hunt : 1, dark: o.night && c.traits?.includes('owl') ? PERK.hunt : 1, extra: (c.hits || 0) / 100, more: 0 }; });
  const R = { stage: o.stage, auto: !!o.auto, rnd: o.r || Math.random, cats, line: [...cats], level: -1, secs: 0, lost: 0, best: 0, combo: 0, meter: 0, pow: null, zoom: 0, zoomT: 0, dashT: 0, foes: [], shots: [], ev: [], state: 'aim', t: 0, gold: 0, part: 0, up: false, ang: 0, vx: 0, vz: 0, path: [], buff: {}, id: 0, full: cats.reduce((a, c) => a + c.max, 0) };
  nextBoard(R); return R;
}
const stageLv = R => { const S = HUNT_STAGES[R.stage]; return R.level < S.waves.length ? S.waves[R.level] : S.bossLv; };
/* how many levels the three cats are below an enemy, on average */
const below = (R, L) => { const l = R.cats.filter(c => c.lv); return l.length ? Math.max(0, L - l.reduce((a, c) => a + c.lv, 0) / l.length) : 0; };
const awake = R => R.line.filter(c => !c.box), lead = R => R.line.find(c => !c.box), bossOf = R => R.foes.find(e => e.T.boss), say2 = (R, ...e) => R.ev.push(e);
function nextBoard(R, at) {
  R.level = at ?? R.level + 1; R.L = LAYOUTS[R.stage][R.level]; R.S = tableOf(R.L); R.foes = []; R.shots = []; R.group = 0; R.gapT = 0; R.combo = R.meter = 0; R.pow = null; R.wall = 0; R.boardT = R.idle = 0; R.panther = R.star = R.cones = R.hold = null; R.falling = []; R.claws = []; R.acts = []; R.fires = []; R.curse = R.lucky = R.ripple = null; for (const c of R.cats) { c.flash = null; c.twins = c.howl = c.fire = 0; }
  if (R.L.boss) R.foes.push(newBoss(R, R.L.boss)); addGroup(R); R.part = stageShare(R, 0); const shut = R.cats.filter(c => c.box); for (const c of shut) c.box = { left: c.box.left }; for (const c of shut) c.box = boxAt(R, 0, -.4, c.box.left); toStart(R); say2(R, 'board');
}
/* on the street and in the alley the cats rest after each level. From the sewers on they do not: no health comes back, and who is in a box stays in it */
const rests = R => HUNT.rest.includes(R.stage);
/* carries a run over to a later day: only what is needed to start the same board again */
const keepRun = R => ({ stage: R.stage, auto: R.auto, level: R.level, secs: R.secs, lost: R.lost, best: R.best, gold: R.gold, zoom: R.zoom, cats: R.cats.map(c => ({ hp: c.hp, charge: c.charge, box: c.box ? c.box.left : 0, boxes: c.boxes, dealt: c.dealt, skillDamage: c.skillDamage, taken: c.taken })) });
function openRun(o, k) { const R = newRun({ ...o, stage: k.stage, auto: k.auto }); Object.assign(R, { secs: k.secs, lost: k.lost, best: k.best, gold: k.gold || 0, zoom: k.zoom || 0 }); R.cats.forEach((c, i) => { const q = k.cats[i]; if (!q) return; c.hp = Math.max(1, Math.min(c.max, q.hp)); c.charge = q.charge; c.boxes = q.boxes; c.dealt = q.dealt || 0; c.skillDamage = q.skillDamage || 0; c.taken = q.taken || 0; if (q.box && rests(R)) c.hp = Math.round(c.max / 2); else if (q.box) { c.hp = 0; c.box = { left: q.box === true ? HUNT.box : q.box }; } }); nextBoard(R, Math.min(k.level, LAYOUTS[k.stage].length - 1)); return R; }
function clearAt(R, x, z, r, foes = true) { if (Math.abs(x) > BOARD.half - r - .1 || z < BOARD.top + r + .1) return false; const S = R.S; if (S.round && z < -2.2 && flat2(x, z + 2.2) > 2.3 - r) return false; /* behind the round end no cat gets to it */ if (S.inside?.some(([a, b, w, h]) => Math.abs(x - a) < w && Math.abs(z - b) < h)) return false; for (const p of [...S.pads, ...S.pegs]) { if (!p.on && p.on !== undefined) continue; const w = p.slide ? 0 : flat2(p.x - x, p.z - z); if (p.slide ? Math.abs(p.z - z) < p.r + r + .05 && Math.abs(x) < p.slide + .4 : w < p.r + r + .07) return false; } for (const w of S.walls) if (toLine(x, z, w)[2] < w.r + r + .07) return false; if (S.wheel && flat2(S.wheel.x - x, S.wheel.z - z) < S.wheel.len + r + .1) return false; for (const p of S.pipes) if (flat2(p.x - x, p.z - z) < .5 || flat2(p.u - x, p.v - z) < .45) return false; if (foes) for (const e of R.foes) if (flat2(e.x - x, e.z - z) < e.T.r + r + (e.kind === 'ratking' ? 1.3 : .28)) return false; return true; }
function openSpot(R, r, z0 = -4.2, z1 = -.1) { for (let i = 0; i < 90; i++) { const x = (R.rnd() - .5) * 4.5, z = z0 + R.rnd() * (z1 - z0); if (clearAt(R, x, z, r)) return [x, z]; } return [(R.rnd() - .5) * 2, -1 + R.rnd()]; }
function newFoe(R, kind, x, z) { const T = FOES[kind], L = stageLv(R), D = below(R, L), k = (1 + .044 * (L - 1)) * (1 + D * HUNT.below.hp); return { id: ++R.id, kind, T, x, z, hx: x, hz: z, hp: T.hp * k, max: T.hp * k, hitK: (1 + .035 * (L - 1)) * HUNT.bite[R.stage] * (1 + D * HUNT.below.hit), t: R.rnd() * 6, shootT: 1.5 + R.rnd() * 3, hopT: 2 + R.rnd() * 3, cool: 0, hurt: 0, stun: 0, dir: R.rnd() < .5 ? -1 : 1, yaw: 0, born: R.t }; }
/* how much of the whole hunt is done, 0 to 1, for the score. Every level counts once and the boss twice. Within a level the damage counts, and each beaten enemy a bit more. It never goes back, whoever a boss calls for help */
const stageShare = (R, k) => { const n = LAYOUTS[R.stage].length; return (R.level + k * (R.L.boss ? 2 : 1)) / (n + 1); };
function progress(R) {
  if (R.state === 'won') return R.part = 1; if (R.state === 'next') return R.part = Math.max(R.part, stageShare(R, 1)); const L = stageLv(R), k = (1 + .044 * (L - 1)) * (1 + below(R, L) * HUNT.below.hp), B = bossOf(R); let all = 0, hp = 0, up = 0;
  if (R.L.boss) { if (!B || B.gone) return R.part = Math.max(R.part, stageShare(R, 1)); all = B.max; hp = up = Math.max(0, B.hp); }
  else { for (let i = 0; i < HUNT.groups; i++) for (const f of R.L.foes[i % R.L.foes.length]) { const n = FOES[f].hp * k; all += n; if (i >= R.group) { hp += n; up += n; } } for (const e of R.foes) if (!e.gone) { hp += Math.max(0, e.hp); up += e.max; } }
  return R.part = Math.max(R.part, stageShare(R, Math.max(0, 1 - (hp * .6 + up * .4) / all)));
}
/* a level has five groups of enemies, a boss calls his own */
const moreGroups = R => !R.L.boss && R.group < HUNT.groups;
function addGroup(R) { const g = R.L.foes[R.group % R.L.foes.length]; R.group++; for (const k of g) R.foes.push(newFoe(R, k, ...openSpot(R, FOES[k].r))); }
function newBoss(R, kind) { const e = newFoe(R, kind, ...FOES[kind].home); e.shootT = 3; e.callT = 7; if (kind === 'ratking') { e.a = 0; e.rats = [0, 1, 2, 3, 4].map(i => ({ i, take: 0, dizzy: 0 })); } if (kind === 'bandit') { e.moveT = 3; e.to = [e.x, e.z]; } if (kind === 'crazyfrog') e.leapT = 4; if (kind === 'goose') { e.runT = 6; e.way = 0; } return e; }
function toStart(R) { R.state = 'aim'; R.vx = R.vz = 0; R.waitT = 0; const c = lead(R); if (!c) return; c.x = 0; c.z = HUNT.start; R.path = []; for (let i = 0; i < 60; i++) R.path.push([(i < 10 ? -1 : 1) * Math.min(i, Math.abs(21 - Math.min(i, 21))) * .034, HUNT.start + Math.min(i, 14) * .008]); awake(R).forEach((q, i) => { if (i) [q.x, q.z] = R.path[i * 7]; }); R.ang = 0; say2(R, 'aim'); }
function launch(R, a = R.ang) { if (R.state !== 'aim') return; const c = lead(R), v = HUNT.launch * (c.s.v || 1); R.vx = Math.sin(a) * v; R.vz = -Math.cos(a) * v; R.state = 'play'; R.path = [[c.x, c.z]]; say2(R, 'launch', c.x, c.z); }

/* ---- hits ---- */
function power(R) { return (R.zoomT > 0 ? HUNT.zoomBonus : 1) * (R.pow ? 1.45 : 1) * (R.buff.look > 0 ? 1.5 : 1); }
function strike(R, e, c, dmg, how = 'bounce', part, skillHit = how === 'skill' || how === 'curse') {
  if (e.hp <= 0 || e.gone) return; const bounce = how === 'bounce' || how === 'dash';
  if (c.s.chain && how !== 'curse') { c.chain = c.chainT > 0 ? Math.min(6, c.chain + 1) : 0; c.chainT = 1.5; dmg *= 1 + c.chain * c.s.chain; }
  if (c.fx.includes('pigeon') && !e.capped && how !== 'curse') { e.capped = 1; dmg *= 1.6; } if (how === 'dash' && c.fx.includes('bandit')) dmg *= 1.4; if (c.pillow > 0 && how === 'bounce') { c.pillow--; dmg *= 2; }
  if (c.howl > 0 && how !== 'curse') dmg *= 1.25 + 1.35 * (1 - c.hp / c.max); if (c.twins > 0 && (bounce || how === 'swipe')) for (const _ of [0, 1]) strike(R, e, c, dmg * .32, 'more', part, true); if (e.hp <= 0 || e.gone) return;
  dmg *= c.dark * (e.T.boss ? c.brave : 1) * power(R) * (.88 + R.rnd() * .24) * (e.stun > 0 ? 1.1 : 1);
  if (e.kind === 'ratking') { const open = e.rats.filter(r => r.dizzy > 0).length > 1; if (part) { part.take += dmg; if (part.take > KING.dizzy * e.hitK && !(part.dizzy > 0)) { part.dizzy = 9; part.take = 0; say2(R, 'dizzy', part.i); } dmg *= .7; } else dmg *= open ? 1.7 : .35; }
  if (e.kind === 'pigeon' && (R.pow || how === 'dash' || how === 'skill') && !(e.blind > 0)) { e.blind = 4.5; e.calling = 0; say2(R, 'cap'); }
  if (e.kind === 'sergeant' && R.foes.some(q => q.kind === 'squirrel' && !q.gone)) dmg *= .7; if (e.kind === 'goose' && e.way === 3) dmg *= 1.5; if (how === 'swipe' && c.fx.includes('sergeant')) dmg *= 1.3;
  // Credit only HP actually removed, after defence and before chained hits.
  dmg = Math.max(1, Math.round(dmg));
  const dealt = Math.min(e.hp, dmg);
  c.dealt += dealt;
  if (skillHit) c.skillDamage += dealt;
  /* the curse works by itself: it fills no bar and counts for no combo */
  if (how === 'curse') { e.hp -= dmg; say2(R, 'sting', e.x, e.z, dmg, e.T.r); if (e.hp <= 0) beaten(R, e); return; }
  e.hp -= dmg; e.hurt = .16; R.combo++; R.idle = 0; R.meter++; R.best = Math.max(R.best, R.combo); const big = e.T.boss ? 1 : .38;
  if (R.zoomT <= 0) R.zoom = Math.min(100, R.zoom + (bounce ? 4.2 : 1.3) * big * c.fill * c.zing); c.charge = Math.min(100, c.charge + (bounce ? 5.5 : 2) * c.fill * c.gain * (c.fx.includes('crazyfrog') ? 1.2 : 1));
  const at = part ? ratAt(e, part.i) : [e.x, e.z]; say2(R, 'hit', at[0], at[1], dmg, bounce, e.T.r); if (c.fx.includes('ratking') && how !== 'more') { const n = near(R, e.x, e.z, 1.6, e)[0]; if (n) strike(R, n, c, 9 * c.st[0] / 100, 'more'); }
  if (e.T.hop === 1 && e.hp > 0 && !e.T.boss) e.hopT = Math.min(e.hopT, .12); if (e.hp <= 0) beaten(R, e);
}
const CURSE = { every: .5, foe: 7, boss: 8, jump: 26 };
function beaten(R, e) { e.hp = 0; e.gone = 1; say2(R, 'down', e.x, e.z, e.T.boss, e.kind); if (e.kind === 'thief') { R.gold += 3; say2(R, 'gold', e.x, e.z); } if (R.lucky && e.kind !== 'thief') { R.gold += 2; say2(R, 'gold', e.x, e.z); } if (e.T.boss) for (const q of R.foes) if (!q.gone) { q.gone = 1; say2(R, 'down', q.x, q.z, 0, q.kind); }
  const P = R.curse, n = e.cursed && P && near(R, e.x, e.z, 9)[0]; e.cursed = 0; if (n) { n.cursed = 1; say2(R, 'jump', e.x, e.z, n.x, n.z); strike(R, n, P.c, CURSE.jump * P.c.sp * Math.sqrt(P.c.st[0] / 100), 'curse'); } }
const near = (R, x, z, d, not) => R.foes.filter(e => !e.gone && e !== not && flat2(e.x - x, e.z - z) - e.T.r < d).sort((a, b) => flat2(a.x - x, a.z - z) - flat2(b.x - x, b.z - z));
const ratAt = (e, i) => { const a = e.a + i * 1.2566; return [e.x + Math.sin(a) * KING.ring, e.z + Math.cos(a) * KING.ring]; };
function wound(R, c, n, fall) {
  if (c.box || R.buff.coat > 0 && !fall || c.hide > 0) { if (!c.box) say2(R, 'block', c.x, c.z); return; } if (c.wary && !fall) n *= .9; if (!fall && c.fx.includes('goose')) n *= .85; n = Math.max(1, Math.round(n)); if (fall) n = Math.min(n, c.hp - 1); if (n <= 0) return; c.taken += Math.min(n, c.hp); R.lost += Math.min(n, c.hp) / R.full * 100; c.hp -= n; c.hurt = .35; say2(R, 'ouch', c.x, c.z, n);
  if (c.hp <= 0) { c.hp = 0; intoBox(R, c); }
}
/* a free place for a box, as near to x, z as it gets */
function boxAt(R, x, z, left) { for (let i = 0; i < 60 && !clearAt(R, x, z, .32) || R.cats.some(q => q.box?.x != null && flat2(q.box.x - x, q.box.z - z) < .7); i++) { x = (R.rnd() - .5) * 3; z = -1.6 + R.rnd() * 2.3; if (i > 200) break; } return { x, z, left, cool: 0, t: 0 }; }
/* a cat without health hides in a cardboard box, which drops onto the board */
function intoBox(R, c) {
  const was = lead(R), b = c.box = boxAt(R, Math.max(-1.6, Math.min(1.6, c.x)), Math.max(-1.4, Math.min(.9, c.z)), HUNT.box + c.boxes * 3); c.boxes++; say2(R, 'box', b.x, b.z, c.i);
  if (!awake(R).length) { R.state = 'lost'; R.endT = 0; say2(R, 'lost'); return; } const now = lead(R); if (now !== was) { now.x = was.x; now.z = was.z; if (R.state === 'aim') toStart(R); }
}
function outOfBox(R, c, k = .5) { const b = c.box; c.box = null; c.hp = Math.round(c.max * k); c.x = b.x; c.z = b.z; c.hide = 1; say2(R, 'pop', b.x, b.z, c.i); }

/* ---- dash and skills ---- */
/* how far a pounce goes: farther when nothing was hit for a while, so that the last enemy does not take forever */
const pounceReach = R => R.idle > HUNT.stuck ? HUNT.far : HUNT.reach;
function dash(R) { if (R.state !== 'play' || R.dashT > 0 && R.zoomT <= 0) return false; let best = null, bd = 9; for (const c of awake(R)) for (const e of R.foes) if (!e.gone) { const d = flat2(e.x - c.x, e.z - c.z) - e.T.r; if (d < bd && d < pounceReach(R) * c.reach) { bd = d; best = [c, e]; } } if (!best) { say2(R, 'far', lead(R).x, lead(R).z); return false; } const [c, e] = best; R.dashT = HUNT.dashRest; if (c === lead(R)) { const d = flat2(e.x - c.x, e.z - c.z) || .01, v = 9.6; R.vx = (e.x - c.x) / d * v; R.vz = (e.z - c.z) / d * v; R.dashLead = .45; } else c.lunge = { e, t: 0 }; say2(R, 'dash', c.x, c.z); return true; }
function skill(R, i) {
  const c = R.cats[i]; if (!c || c.box || c.charge < 100 || R.state !== 'play') return false; c.charge = c.next = 0; say2(R, 'skill', i, c.skill);
  /* a Copycat does what somebody else did last, or what the cat next to it can do */
  let does = c.skill; if (does === 'copy') does = R.lastSkill || R.cats.find(q => q.skill !== 'copy')?.skill || 'flop'; else R.lastSkill = does; const k = c.sp, a = Math.sqrt(c.st[0] / 100), all = R.foes.filter(e => !e.gone), small = all.filter(e => !e.T.boss), top = [...all].sort((a, b) => b.hp - a.hp)[0], bang = (e, n) => e && !e.gone && strike(R, e, c, n * k * a, 'skill'), stun = (e, t) => { if (e) e.stun = Math.max(e.stun, e.T.boss ? t * .55 : t); }, go = e => e && (c.flash = { x: e.x, z: e.z + .3, t: .5 });
  const run = {
    fetch() { const e = near(R, c.x, c.z, 9).find(e => !e.T.boss), to = all.find(q => q !== e && q.T.boss) || small.find(q => q !== e); go(e || top); if (e) { bang(e, 60); if (to) { say2(R, 'throw', e.x, e.z, to.x, to.z); bang(to, 65); for (const q of near(R, to.x, to.z, .8, to)) bang(q, 35); } } else bang(top, 90); }, flop() { say2(R, 'ring', c.x, c.z, 1.7); for (const e of near(R, c.x, c.z, 1.7)) { bang(e, 42); stun(e, 3); } }, treetop() { c.flash = { x: 0, z: BOARD.top + .7, t: 1.1 }; R.cones = { c, n: 6, t: .15 }; say2(R, 'shake', 0, BOARD.top + .5); }, coat() { R.buff.coat = 5 * Math.sqrt(k); }, wall() { R.wall = 8 * Math.sqrt(k); },
    calm() { for (const e of all) stun(e, 3 * Math.sqrt(k) * (e.T.boss ? 1.5 : 1)); }, pillow() { c.pillow = 5; R.pillowAll = c; }, pest() { R.pest = { c, n: 5, t: 0 }; }, dash() { const [dx, dz] = top ? [(top.x - c.x), (top.z - c.z)] : [0, -1], d = flat2(dx, dz) || 1; for (const e of all) { const t = Math.max(0, ((e.x - c.x) * dx + (e.z - c.z) * dz) / d), ox = c.x + dx / d * t - e.x, oz = c.z + dz / d * t - e.z; if (flat2(ox, oz) < e.T.r + .55) bang(e, 78); } if (top) say2(R, 'streak', c.x, c.z, top.x, top.z); go(top); },
    shadow() { c.hide = 1.4; R.later = { t: 1.1, f: () => { const e = R.foes.filter(e => !e.gone).sort((a, b) => b.hp - a.hp)[0]; go(e); bang(e, 135); } }; }, look() { R.buff.look = 6 * Math.sqrt(k); }, slide() { const l = [...all].sort((a, b) => b.hp - a.hp).slice(0, 3); go(l[0]); for (const e of l) bang(e, 62); }, call() { for (const q of awake(R)) { if (top) q.flash = { x: top.x + (q.i - 1) * .4, z: top.z + .5, t: .5 }; if (top && !top.gone) strike(R, top, q, 42 * k * a, 'skill'); } }, charge() { for (const q of R.cats) if (q !== c) q.charge = Math.min(100, q.charge + 34 * Math.sqrt(k)); },
    curse() { for (const e of R.foes) e.cursed = 0; R.curse = { c, t: 6 * Math.sqrt(k), n: .5 }; for (const e of all) { e.cursed = 1; say2(R, 'cursed', e.x, e.z); } }, ride() { R.ride = { c, e: bossOf(R) || top, t: 4, n: 0 }; }, nine() { for (const q of awake(R)) { q.hp = Math.min(q.max, q.hp + q.max * .25); say2(R, 'heal', q.x, q.z); } }, gems() { stun(top, 7); if (R.zoomT <= 0) R.zoom = Math.min(100, R.zoom + 22 * k); }, tiger() { for (const e of all) if (!e.T.boss) { e.z = Math.max(BOARD.top + .5, e.z - .4); if (e.hx != null) e.hz = e.z; stun(e, .8); } for (const s of R.shots) s.gone = 1; say2(R, 'ring', c.x, c.z, 2.2); const l = all.slice(0, 5).map(e => [e.x, e.z + (e.T.boss ? e.T.r * .6 : 0)]); while (l.length < 5) l.push([(R.rnd() - .5) * 4, -3.6 + R.rnd() * 3.4]); R.claws = l.map(([x, z]) => ({ x, z, a: (R.rnd() - .5) * .7, t: 6 * Math.sqrt(k), c })); },
    panther() { const l = [...all]; let x = c.x, z = c.z, way = []; while (l.length) { l.sort((a, b) => flat2(a.x - x, a.z - z) - flat2(b.x - x, b.z - z)); const e = l.shift(); way.push(e); x = e.x; z = e.z; } R.panther = { c, way, t: 0, n: 50 + 50 / Math.max(1, way.length) }; R.hold = c; },
    star() { const s = top && starAt(R, top); if (!s) return; R.star = { c, p: s, i: 0, t: 0, hit: new Set() }; R.hold = c; }
  }; if (run[does]) run[does](); else TRICKS[does]?.(R, c, { k, all, small, top, bang, stun, go }); return true;
}

/* ---- the skills of the newer breeds. Most of them go on for a while: R.acts holds what is moving over the board right now ---- */
const TRICKS = {
  twins(R, c, { k }) { c.twins = 7 * Math.sqrt(k); },
  lucky(R, c, { k, all, bang, go }) { R.lucky = { c, t: 8 * Math.sqrt(k) }; const l = [...all].sort((a, b) => flat2(a.x - c.x, a.z - c.z) - flat2(b.x - c.x, b.z - c.z)).slice(0, 3); go(l[0]); for (const e of l) bang(e, 50); },
  hops(R, c, { top }) { R.acts.push({ k: 'hop', c, n: 3, t: 0, d: .36, x: c.x, z: c.z, e: top, was: [] }); R.hold = c; },
  boomerang(R, c, { top }) { const e = top || { x: 0, z: -3 }, d = flat2(e.x - c.x, e.z - c.z) || 1; R.acts.push({ k: 'claw', c, t: 0, d: 1.3, x0: c.x, z0: c.z, u: (e.x - c.x) / d, v: (e.z - c.z) / d, len: Math.max(2.4, d + .7), hit: new Set() }); },
  ripple(R, c, { k }) { R.ripple = { c, t: 6 * Math.sqrt(k), at: -9 }; ripple(R, c.x, c.z); },
  wool(R, c, { k, all, bang }) { for (const e of all) { e.wool = 6 * Math.sqrt(k); bang(e, 30); } say2(R, 'wool'); },
  wave(R, c) { R.acts.push({ k: 'wave', c, z: 4.2, hit: new Set() }); say2(R, 'splash', 0, 3.6, 1.6); },
  charm(R, c, { k, all }) { for (const e of all) { e.charm = (e.T.boss ? 4 : 6) * Math.sqrt(k); e.charmT = R.rnd() * .5; say2(R, 'heal', e.x, e.z); } R.acts.push({ k: 'charm', c, t: 6 * Math.sqrt(k) }); },
  rescue(R, c, { k }) { const q = R.cats.find(q => q.box); if (q) { outOfBox(R, q, Math.min(1, .6 * Math.sqrt(k))); say2(R, 'heal', q.x, q.z); return; } const w = [...awake(R)].sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; w.hp = Math.min(w.max, w.hp + w.max * .4 * Math.sqrt(k)); say2(R, 'heal', w.x, w.z); },
  cry(R, c) { R.acts.push({ k: 'cry', c, t: 0, n: 7, x: c.x, z: c.z, last: null }); },
  fire(R, c, { k, top }) { c.fire = 5 * Math.sqrt(k); if (top) for (let i = 1; i < 9; i++) flame(R, c, c.x + (top.x - c.x) * i / 8, c.z + (top.z - c.z) * i / 8); },
  snowball(R, c, { top }) { const e = top || { x: 0, z: -3 }, d = flat2(e.x - c.x, e.z - c.z) || 1; R.acts.push({ k: 'snow', c, t: 3.6, x: c.x, z: c.z, r: .16, u: (e.x - c.x) / d * 3.3, v: (e.z - c.z) / d * 3.3, hit: new Map() }); },
  leap(R, c, { top }) { if (!top) return; R.acts.push({ k: 'leap', c, e: top, t: 0, d: .5, x: c.x, z: c.z }); R.hold = c; },
  howl(R, c, { k, all, stun }) { c.howl = 8 * Math.sqrt(k); for (const e of all) stun(e, 1); say2(R, 'ring', c.x, c.z, 2); }
};
const flame = (R, c, x, z) => R.fires.push({ c, x, z, t: 2.4 });
/* a ring from a bounce, for the Cornish Rex. Not more than five a second */
function ripple(R, x, z) { const P = R.ripple; if (!P || R.t - P.at < .2 || R.state !== 'play') return; P.at = R.t; say2(R, 'ripple', x, z, 1.05); for (const e of near(R, x, z, 1.05)) strike(R, e, P.c, 24 * P.c.sp * Math.sqrt(P.c.st[0] / 100), 'curse'); }
function trickSteps(R, dt) {
  const hurt = (c, e, n, how = 'skill') => strike(R, e, c, n * c.sp * Math.sqrt(c.st[0] / 100), how), free = c => { if (R.hold === c) R.hold = null; c.flash = null; };
  for (const c of R.cats) for (const q of ['twins', 'howl', 'fire']) if (c[q] > 0) c[q] -= dt; for (const q of ['lucky', 'ripple']) if (R[q] && (R[q].t -= dt) <= 0) R[q] = null;
  for (const c of R.cats) if (c.fire > 0 && !c.box && (c.fireT = (c.fireT || 0) - dt) <= 0) { c.fireT = .09; flame(R, c, c.x, c.z); }
  for (const m of R.fires) { m.t -= dt; for (const e of R.foes) if (!e.gone && !((e.burn || 0) > R.t) && flat2(e.x - m.x, e.z - m.z) < e.T.r + .3) { e.burn = R.t + .4; hurt(m.c, e, 14, 'curse'); } } R.fires = R.fires.filter(m => m.t > 0);
  for (const P of [...R.acts]) { const c = P.c, end = () => { P.over = 1; }; if (c.box && P.k !== 'snow' && P.k !== 'claw' && P.k !== 'wave') { free(c); end(); continue; }
    if (P.k === 'leap') { P.t += dt; const k = Math.min(1, P.t / P.d), e = P.e.gone ? [...R.foes].filter(q => !q.gone).sort((a, b) => b.hp - a.hp)[0] : P.e; if (!e) { free(c); end(); continue; } P.e = e; c.hide = .25; c.flash = { x: P.x + (e.x - P.x) * k, z: P.z + (e.z + .25 - P.z) * k, t: .3, y: Math.sin(k * Math.PI) * 1.5, yaw: Math.atan2(e.x - P.x, e.z - P.z) }; if (k >= 1) { say2(R, 'ring', e.x, e.z, 1.2); hurt(c, e, 125); for (const q of near(R, e.x, e.z, 1, e)) hurt(c, q, 45); if (R.hold === c) R.hold = null; c.flash.t = .25; c.flash.y = 0; end(); } }
    else if (P.k === 'hop') { if (!P.t) { const l = R.foes.filter(e => !e.gone && !P.was.includes(e)), e = l.sort((a, b) => flat2(a.x - P.x, a.z - P.z) - flat2(b.x - P.x, b.z - P.z))[0] || R.foes.find(e => !e.gone); if (!e) { free(c); end(); continue; } P.was.push(e); P.u = e.x; P.v = e.z + e.T.r * .6; } P.t += dt; const k = Math.min(1, P.t / P.d); c.hide = .25; c.flash = { x: P.x + (P.u - P.x) * k, z: P.z + (P.v - P.z) * k, t: .3, y: Math.sin(k * Math.PI) * .9, yaw: Math.atan2(P.u - P.x, P.v - P.z) }; if (k >= 1) { say2(R, 'ring', P.u, P.v, 1.15); for (const e of near(R, P.u, P.v, 1.15)) hurt(c, e, 40); P.x = P.u; P.z = P.v; P.t = 0; if (--P.n <= 0) { if (R.hold === c) R.hold = null; c.flash.t = .2; c.flash.y = 0; end(); } } }
    else if (P.k === 'claw') { const was = P.t / P.d; P.t += dt; const k = Math.min(1, P.t / P.d), s = Math.sin(k * Math.PI) * P.len, w = Math.sin(k * Math.PI * 2) * .32; if (was < .5 && k >= .5) P.hit.clear(); P.x = P.x0 + P.u * s - P.v * w; P.z = P.z0 + P.v * s + P.u * w; for (const e of near(R, P.x, P.z, .42)) if (!P.hit.has(e)) { P.hit.add(e); hurt(c, e, 52); } if (k >= 1) end(); }
    else if (P.k === 'wave') { P.z -= dt * 9; for (const s of R.shots) if (s.z > P.z) s.gone = 1; for (const e of R.foes) if (!e.gone && e.z > P.z && !P.hit.has(e)) { P.hit.add(e); hurt(c, e, e.T.boss ? 75 : 46); if (!e.T.boss) { e.z = Math.max(BOARD.top + .5, e.z - .3); if (e.hx != null) e.hz = e.z; } } if (P.z < BOARD.top) end(); }
    else if (P.k === 'charm') { P.t -= dt; for (const e of R.foes) if (!e.gone && e.charm > 0) { e.charm -= dt; if ((e.charmT -= dt) <= 0) { e.charmT = .6; const q = near(R, e.x, e.z, 9, e)[0]; if (q) { say2(R, 'streak', e.x, e.z, q.x, q.z); hurt(c, q, e.T.boss ? 30 : 15, 'curse'); } else hurt(c, e, e.T.boss ? 16 : 9, 'curse'); /* alone it is only confused */ } } if (P.t <= 0) { for (const e of R.foes) e.charm = 0; end(); } }
    else if (P.k === 'cry') { if ((P.t -= dt) > 0) continue; P.t = .13; const l = near(R, P.x, P.z, 9), e = l.find(q => q !== P.last) || (P.n > 4 ? l[0] : null); if (!e || P.n-- <= 0) { end(); continue; } say2(R, 'jump', P.x, P.z, e.x, e.z); P.x = e.x; P.z = e.z; P.last = e; hurt(c, e, 44); }
    else if (P.k === 'snow') { P.t -= dt; P.r = Math.min(.62, P.r + dt * .13); P.x += P.u * dt; P.z += P.v * dt; const m = BOARD.half - P.r; if (Math.abs(P.x) > m) { P.x = Math.sign(P.x) * m; P.u = -P.u; } if (P.z < BOARD.top + P.r) { P.z = BOARD.top + P.r; P.v = Math.abs(P.v); } if (P.z > 1.6 && P.v > 0) P.v = -P.v; for (const e of near(R, P.x, P.z, P.r)) if (!((P.hit.get(e) || 0) > R.t)) { P.hit.set(e, R.t + .55); hurt(c, e, 18 + P.r * 70); P.r = Math.min(.62, P.r + .05); } if (P.t <= 0) { say2(R, 'ring', P.x, P.z, P.r + .5); for (const e of near(R, P.x, P.z, P.r + .5)) hurt(c, e, 30); end(); } }
  }
  R.acts = R.acts.filter(P => !P.over);
}

/* the six corners of the star, the last one the same as the first. It moves a little to stay on the board, and it turns until its last tip is a place where a cat can stand */
const STAR_R = 1.05, STAR_STEP = .14;
function starAt(R, e) { const m = STAR_R + .2, x = Math.max(-BOARD.half + m, Math.min(BOARD.half - m, e.x)), z = Math.max(BOARD.top + m, Math.min(1.2, e.z)), at = a => [x + Math.sin(a) * STAR_R, z - Math.cos(a) * STAR_R]; let from = 0; for (let i = 0; i < 40; i++) { const a = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .157; if (clearAt(R, ...at(a), BOARD.r, false)) { from = a; break; } } return [0, 1, 2, 3, 4, 5].map(i => at(from + i * 2.51327)); }
/* skills that go on for a moment */
function skillSteps(R, dt) {
  const hurt = (c, e, n, how = 'skill') => strike(R, e, c, n * c.sp * Math.sqrt(c.st[0] / 100), how);
  if (R.panther && (R.panther.t -= dt) <= 0) { const P = R.panther, e = P.way.find(e => !e.gone); P.t = .15; if (!e || P.c.box) { R.panther = null; if (R.hold === P.c) R.hold = null; } else { P.way.splice(0, P.way.indexOf(e) + 1); P.c.flash = { x: e.x, z: e.z + e.T.r + .1, t: .2 }; P.c.hide = .25; act2(R, P.c, 'swipe', e); say2(R, 'warp', e.x, e.z); hurt(P.c, e, P.n); } }
  if (R.star) { const P = R.star, c = P.c; P.t += dt; const k = Math.min(1, P.t / STAR_STEP), [a, b] = P.p[P.i], [u, v] = P.p[P.i + 1], x = a + (u - a) * k, z = b + (v - b) * k; c.flash = { x, z, t: .1, yaw: Math.atan2(u - a, v - b) }; c.hide = .2;
    for (const e of R.foes) if (!e.gone && !P.hit.has(e) && toLine(e.x, e.z, { a: [a, b], b: [x, z] })[2] < e.T.r + .3) { P.hit.add(e); hurt(c, e, 32); }
    if (k >= 1) { say2(R, 'streak', a, b, u, v); P.i++; P.t = 0; P.hit.clear(); if (P.i > 4) { R.star = null; if (R.hold === c) R.hold = null; c.flash = null; if (c === lead(R)) { if (clearAt(R, u, v, BOARD.r - .02, false)) { c.x = u; c.z = v; R.path = [[u, v]]; R.vx = 0; R.vz = -2.5; } } else c.flash = { x: u, z: v, t: .45 }; } } }
  if (R.cones && (R.cones.t -= dt) <= 0) { const P = R.cones, l = R.foes.filter(e => !e.gone); P.t = .17; if (!l.length || P.n-- <= 0) R.cones = null; else { const e = l[Math.floor(R.rnd() * l.length)]; R.falling.push({ e, c: P.c, x: e.x + (R.rnd() - .5) * .3, z: e.z, t: .45, a: R.rnd() * 6 }); } }
  for (const p of R.falling) if ((p.t -= dt) <= 0) { p.gone = 1; say2(R, 'cone', p.x, p.z); for (const e of near(R, p.x, p.z, .4)) hurt(p.c, e, e === p.e ? 30 : 16); } R.falling = R.falling.filter(p => !p.gone);
  if (R.curse) { const P = R.curse; P.t -= dt; if ((P.n -= dt) <= 0) { P.n += CURSE.every; for (const e of [...R.foes]) if (e.cursed && !e.gone) hurt(P.c, e, e.T.boss ? CURSE.boss : CURSE.foe, 'curse'); } if (P.t <= 0) { R.curse = null; for (const e of R.foes) e.cursed = 0; } }
  for (const m of R.claws) { m.t -= dt; for (const e of R.foes) if (!e.gone && !((e.claw || 0) > R.t) && flat2(e.x - m.x, e.z - m.z) < e.T.r + .3) { e.claw = R.t + .6; hurt(m.c, e, 9, 'more'); } } R.claws = R.claws.filter(m => m.t > 0);
}

/* ---- pinball ---- */
function bounce2(R, nx, nz, e, kick = 0, sx = 0, sz = 0) { const v = (R.vx - sx) * nx + (R.vz - sz) * nz; if (v >= 0) return false; R.vx -= (1 + e) * v * nx; R.vz -= (1 + e) * v * nz; const o = R.vx * nx + R.vz * nz; if (o < kick) { R.vx += (kick - o) * nx; R.vz += (kick - o) * nz; } return true; }
function onLine(R, c, w, turn = 0) { const [px, pz] = toLine(c.x, c.z, w), ex = c.x - px, ez = c.z - pz, d = flat2(ex, ez) || .001, r2 = w.r + BOARD.r; if (d >= r2) return false; const nx = ex / d, nz = ez / d; c.x = px + nx * r2; c.z = pz + nz * r2; return bounce2(R, nx, nz, w.e, 0, turn ? -(pz - w.a[1]) * turn : 0, turn ? (px - w.a[0]) * turn : 0) ? [nx, nz] : false; }
function padHit(R, p, c) {
  p.hit = .18; if (p.birds) { p.birds = 0; say2(R, 'bird', p.x, p.z); return; } if (p.look !== 'crate') say2(R, 'pad', p.x, p.z); ripple(R, p.x, p.z);
  if (p.hp && --p.hp <= 0) { p.on = false; say2(R, 'break', p.x, p.z, p.look); if (p.gold) { R.gold += 2; say2(R, 'gold', p.x, p.z); } const b = bossOf(R); if (p.hide && b) { b.moveT = 0; b.burst = 0; b.stun = Math.max(b.stun, 1.6); if (b.kind === 'sergeant') say2(R, 'spill'); } }
}
/* (each sling kick within three seconds of the last is weaker, or two slings could throw a cat back and forth for ever) */
/* where a paddle sends the cat, 0 is straight up. Close to the hinge it shoots across the board, close to the tip it goes up and back over its own side.
   An early hit goes a bit further across than a late one, and the cat keeps some of its own sideways speed */
function flipAngle(i, x, a, vx) { const F = BOARD.flip, q = i ? 1 : -1, t = Math.max(0, Math.min(1, (F.x - q * x) / (F.len * Math.cos(a)))), early = (a - F.up) / (F.rest - F.up) - .5; return -q * Math.max(F.back, Math.min(F.across, 1.12 - 1.5 * t + early * .24 - q * vx * .035)); }
/* where the front cat would go if the player flipped right now: a few points of its way, or nothing when it is not on a paddle.
   It is not worked out separately: a copy of the cat takes the same shot with the same physics, on a board with nothing but the walls */
const ON_PADDLE = .1;
function flipPath(R) {
  const c = lead(R), F = BOARD.flip; if (R.state !== 'play' || R.up || !c || R.hold === c || c.flash || c.z < 2.6 || !R.fa) return null;
  const i = [0, 1].find(i => { const q = i ? 1 : -1, a = R.fa[i]; return a > F.up + .2 && toLine(c.x, c.z, { a: [q * F.x, F.z], b: [q * (F.x - F.len * Math.cos(a)), F.z + F.len * Math.sin(a)] })[2] < F.r + BOARD.r + ON_PADDLE; }); if (i == null) return null;
  const S = R.S.bare ||= { pads: [], pegs: [], pipes: [], walls: R.S.walls.map(w => ({ ...w })), water: R.S.water }, me = { ...c }, g = { ...R, S, cats: [me], line: [me], foes: [], ev: [], path: [], fa: [...R.fa], swung: [...(R.swung || [0, 0])], up: true, flipT: 0, wall: 0, rnd: () => .5 }, h = 1 / 480, l = []; let far = 0;
  for (let n = 0; n < 40 && !(g.flipT > 0); n++) physics(g, h); if (!(g.flipT > 0)) return null; const a = Math.atan2(g.vx, -g.vz); let [x, z] = [me.x, me.z];
  for (let n = 0; n < 260 && far < 3.3; n++) { physics(g, h); const d = flat2(me.x - x, me.z - z); far += d; x = me.x; z = me.z; if (far >= (l.length + 1) * .06) l.push([x, z]); } return { i, a, l };
}
/* the way of the first cat when it is launched right now: up to the first thing it hits, and a fifth of the board farther. Here too a copy takes the shot, on a copy of the board as it stands at this moment.
   l: points of the way, n: how many of them come before the bounce. hit: where that is, or nothing when a pipe swallows the cat first */
const AFTER_BOUNCE = 1.9;
function launchPath(R) {
  const c = lead(R); if (R.state !== 'aim' || !c) return null; const S = R.S, no = q => ({ ...q, cool: 9 }), me = { ...c }, h = 1 / 480, l = [];
  const g = { ...R, S: { ...S, pads: S.pads.map(p => ({ ...p })), pegs: S.pegs.map(p => ({ ...p })), walls: S.walls.map(w => ({ ...w })), wheel: S.wheel && { ...S.wheel } }, cats: R.cats.map(q => q === c ? me : { ...q, box: q.box && no(q.box) }), line: [me], foes: R.foes.map(e => ({ ...no(e), born: -9, rats: e.rats?.map(no) })), ev: [], path: [], fa: undefined, swung: undefined, pow: null, up: false, wall: 0, pipeT: 0, rnd: () => .5 };
  launch(g); let [x, z] = [me.x, me.z], far = 0, hit = null, n = 0, end = 1e9;
  for (let i = 0; i < 1400 && far < end; i++) { const u = g.vx, v = g.vz; physics(g, h); if (g.pipeT > 0) break; far += flat2(me.x - x, me.z - z); x = me.x; z = me.z; if (!hit && flat2(g.vx - u, g.vz - v) > .15) { hit = [x, z]; n = l.length; end = far + AFTER_BOUNCE; } if (far >= (l.length + 1) * .06) l.push([x, z]); if (z > BOARD.end) break; }
  return { l, hit, n: hit ? n : l.length };
}
function physics(R, h) {
  const S = R.S, F = BOARD.flip, c = lead(R); R.fa ??= [F.rest, F.rest]; R.swung ??= [0, 0]; R.fw = R.fa.map((a, i) => { const to = R.up ? F.up : F.rest, b = to > a ? Math.min(to, a + F.speed * h) : Math.max(to, a - F.speed * h); R.fa[i] = b; return (b - a) / h; });
  if (R.state !== 'play' || !c || R.hold === c) return; R.vz += HUNT.gravity * h; const sty = c.s.v || 1, cap = (R.zoomT > 0 ? HUNT.zoomCap : HUNT.cap) * sty, v = flat2(R.vx, R.vz); if (v > cap) { R.vx *= cap / v; R.vz *= cap / v; }
  if (S.water && c.z > -4 && c.z < 1 && Math.abs(c.x - riverAt(c.z)) < .48) R.vx += (Math.floor(R.boardT / 7) % 2 ? -1 : 1) * 5.5 * h;
  c.x += R.vx * h; c.z += R.vz * h; const r = BOARD.r, kick = c.s.kick || 1;
  if (Math.abs(c.x) > BOARD.half - r) { c.x = Math.sign(c.x) * (BOARD.half - r); bounce2(R, -Math.sign(c.x), 0, .82); } if (c.z < BOARD.top + r) { c.z = BOARD.top + r; bounce2(R, 0, 1, .82); }
  for (const w of S.walls) { if (c.z < Math.min(w.a[1], w.b[1]) - .3 || c.z > Math.max(w.a[1], w.b[1]) + .3) continue; const n = onLine(R, c, w); if (n && w.kick) { R.slings = R.t - (R.slingAt ?? -9) < 3 ? R.slings + 1 : 0; R.slingAt = R.t; const o = R.vx * n[0] + R.vz * n[1], k = w.kick * Math.max(.2, 1 - .27 * R.slings); if (o < k) { R.vx += (k - o) * n[0]; R.vz += (k - o) * n[1]; } w.hit = .15; R.slingHit = { q: w.sling, t: .15 }; ripple(R, c.x, c.z); say2(R, 'sling', c.x, c.z); } }
  if (S.wheel) for (let i = 0; i < 4; i++) { const a = S.wheel.a + i * Math.PI / 2, w = { a: [S.wheel.x, S.wheel.z], b: [S.wheel.x + Math.cos(a) * S.wheel.len, S.wheel.z + Math.sin(a) * S.wheel.len], r: .09, e: .9 }, n = onLine(R, c, w, S.wheel.w * 2.2); if (n) { const o = R.vx * n[0] + R.vz * n[1]; if (o < 5) { R.vx += (5 - o) * n[0]; R.vz += (5 - o) * n[1]; } if (R.t - (S.wheel.said || 0) > .15) { S.wheel.said = R.t; say2(R, 'pad', c.x, c.z); } } }
  if (c.z > 2.2) for (const i of [0, 1]) { const q = i ? 1 : -1, a = R.fa[i], w = { a: [q * F.x, F.z], b: [q * (F.x - F.len * Math.cos(a)), F.z + F.len * Math.sin(a)], r: F.r, e: .25 }; up = R.fw[i] < -2, was = [R.vx, R.vz]; if (!up && R.fa[i] > F.up) R.swung[i] = 0;
    const n = onLine(R, c, w, -q * R.fw[i]); if (n && up && R.swung[i]) [R.vx, R.vz] = was; else if (n && up && n[1] < -.6) { R.swung[i] = 1; R.flipT = .15; const s = Math.max(flat2(R.vx, R.vz), F.kick * kick), g = flipAngle(i, c.x, a, was[0]); R.vx = Math.sin(g) * s; R.vz = -Math.cos(g) * s; const lv = HUNT.power.filter(n => R.meter >= n).length; if (lv && R.t - (R.powAt || -9) > .5) { R.pow = { lv, t: 3.2 }; R.powAt = R.t; R.meter = 0; say2(R, 'power', lv, c.x, c.z); } else if (R.t - (R.flipSaid || -9) > .2) say2(R, 'flip', c.x, c.z); R.flipSaid = R.t; } }
  for (const p of S.pegs) { const ex = c.x - p.x, ez = c.z - p.z, d = flat2(ex, ez) || .001; if (d < p.r + r) { c.x = p.x + ex / d * (p.r + r); c.z = p.z + ez / d * (p.r + r); if (bounce2(R, ex / d, ez / d, .72, 1.2) && R.t - (p.said || 0) > .12) { p.said = R.t; say2(R, 'peg', p.x, p.z); } } }
  for (const p of S.pads) { if (!p.on || p.down) continue; const ex = c.x - p.x, ez = c.z - p.z, d = flat2(ex, ez) || .001; if (d < p.r + r) { c.x = p.x + ex / d * (p.r + r); c.z = p.z + ez / d * (p.r + r); if (bounce2(R, ex / d, ez / d, p.look === 'crate' ? .6 : .9, p.birds || p.look === 'crate' ? 2 : HUNT.padKick * kick)) padHit(R, p, c); } }
  for (const p of S.pipes) if (flat2(c.x - p.x, c.z - p.z) < p.r && !(R.pipeT > 0)) { say2(R, 'pipe', p.x, p.z, p.u, p.v); c.x = p.u; c.z = p.v; R.vx = (R.rnd() - .5) * 3; R.vz = 3.4; R.pipeT = .6; R.path = [[c.x, c.z]]; }
  for (const e of R.foes) {
    if (e.gone || R.t - e.born < .25 || e.T.boss && e.air != null) continue; if (e.kind === 'ratking') { king(R, e, c); continue; } const ex = c.x - e.x, ez = c.z - e.z, d = flat2(ex, ez) || .001; if (d >= e.T.r + r) continue; const through = R.pow?.lv > 1 && !e.T.boss;
    if (!through) { c.x = e.x + ex / d * (e.T.r + r); c.z = e.z + ez / d * (e.T.r + r); bounce2(R, ex / d, ez / d, .85, HUNT.foeKick * kick); } if (e.cool <= 0) hitFoe(R, e, c);
  }
  for (const q of R.cats) if (q.box) { const b = q.box, ex = c.x - b.x, ez = c.z - b.z, d = flat2(ex, ez) || .001; if (d < .32 + r) { c.x = b.x + ex / d * (.32 + r); c.z = b.z + ez / d * (.32 + r); bounce2(R, ex / d, ez / d, .8, 3.6); if (b.cool <= 0) { b.cool = .16; boxHit(R, q); } } }
  if (R.wall > 0 && c.z > 4.05 && R.vz > 0) { c.z = 4.05; R.vz = -Math.max(7.5, R.vz); R.vx *= .8; say2(R, 'soft', c.x, c.z); }
  const last = R.path[0]; if (!last || flat2(c.x - last[0], c.z - last[1]) > .05) { R.path.unshift([c.x, c.z]); if (R.path.length > 60) R.path.pop(); }
}
function hitFoe(R, e, c, part) { e.cool = .16; ripple(R, e.x, e.z); act2(R, c, 'pounce', e); const dashing = R.dashLead > 0; R.dashLead = 0; strike(R, e, c, c.bounce * (dashing ? 1.3 : 1), dashing ? 'dash' : 'bounce', part); /* attack speed from gear: 20% is one more hit for every five times it touches an enemy */ if ((c.more += c.extra) >= 1) { c.more--; strike(R, e, c, c.bounce, 'bounce', part); } if (e.T.spike && c.skill !== 'slide') wound(R, c, e.T.spike * e.hitK); if (R.pow?.lv > 2 && !R.pow.wave) { R.pow.wave = 1; say2(R, 'ring', e.x, e.z, 1.5); for (const q of near(R, e.x, e.z, 1.5, e)) strike(R, q, c, c.bounce * .8, 'more'); } }
/* Rat King turns like a wheel: five rats to hit, and a knot in the middle once two of them are dizzy */
function king(R, e, c) { const r = BOARD.r; for (const p of e.rats) { const [x, z] = ratAt(e, p.i), ex = c.x - x, ez = c.z - z, d = flat2(ex, ez) || .001; if (d >= KING.r + r) continue; c.x = x + ex / d * (KING.r + r); c.z = z + ez / d * (KING.r + r); bounce2(R, ex / d, ez / d, .85, HUNT.foeKick); if (!(p.cool > 0)) { p.cool = .18; hitFoe(R, e, c, p); } return; } const ex = c.x - e.x, ez = c.z - e.z, d = flat2(ex, ez) || .001; if (d < e.T.r + r) { c.x = e.x + ex / d * (e.T.r + r); c.z = e.z + ez / d * (e.T.r + r); bounce2(R, ex / d, ez / d, .85, HUNT.foeKick + 1); if (e.cool <= 0) hitFoe(R, e, c); } }
function boxHit(R, q) { q.box.left--; say2(R, 'thump', q.box.x, q.box.z); if (q.box.left <= 0) outOfBox(R, q); }
const act2 = (R, c, kind, e) => { c.act = kind; c.actT = kind === 'pounce' ? .56 : .5; c.face = [e.x, e.z]; };

/* ---- a moment ---- */
function stepRun(R, dt) {
  R.t += dt; if (R.state === 'won' || R.state === 'lost') { R.endT += dt; return; }
  if (R.state === 'next') { R.endT += dt; if (R.endT > 1.2) { for (const c of R.cats) { if (rests(R)) { if (c.box) outOfBox(R, c); else c.hp = Math.min(c.max, Math.round(c.hp + c.max / 4)); } c.hide = 0; } nextBoard(R); } return; }
  const N = 8; for (let i = 0; i < N; i++) { physics(R, dt / N); if (R.state === 'play' && lead(R)?.z > BOARD.end) break; } const playing = R.state === 'play';
  if (playing) { R.secs += dt; R.boardT += dt; if ((R.idle = (R.idle || 0) + dt) > HUNT.breath) R.combo = 0; } for (const k in R.buff) if (R.buff[k] > 0) R.buff[k] -= dt; for (const k of ['flipT', 'pipeT', 'dashT', 'wall', 'dashLead']) if (R[k] > 0) R[k] -= dt; if (R.slingHit && (R.slingHit.t -= dt) < 0) R.slingHit = null; if (R.pow && (R.pow.t -= dt) <= 0) R.pow = null;
  if (R.zoom >= 100 && R.zoomT <= 0) { R.zoomT = HUNT.zoomies; say2(R, 'zoomies'); } if (R.zoomT > 0) { R.zoomT -= dt; R.zoom = Math.max(0, R.zoomT / HUNT.zoomies * 100); }
  if (R.later && (R.later.t -= dt) <= 0) { const f = R.later.f; R.later = null; f(); }
  if (R.pest && (R.pest.t -= dt) <= 0) { const P = R.pest, e = near(R, P.c.x, P.c.z, 9).find(e => !e.T.boss) || (P.n === 5 ? bossOf(R) : null); P.t = .22; if (!e || !P.n-- || P.c.box) R.pest = null; else { P.c.flash = { x: e.x, z: e.z + .2, t: .22 }; strike(R, e, P.c, 52 * P.c.sp * Math.sqrt(P.c.st[0] / 100), 'skill'); } }
  if (R.ride) { const P = R.ride; P.t -= dt; P.n -= dt; if (P.t <= 0 || !P.e || P.e.gone || P.c.box) R.ride = null; else { P.c.flash = { x: P.e.x, z: P.e.z + .1, t: .1, up: 1 }; P.c.hide = .2; if (P.n <= 0) { P.n = .28; strike(R, P.e, P.c, 11 * P.c.sp * Math.sqrt(P.c.st[0] / 100), 'skill'); } } }
  skillSteps(R, dt); trickSteps(R, dt);
  // the others walk the leader's path, one behind the other
  const live = awake(R); live.forEach((c, i) => {
    const ox = c.x, oz = c.z; if (!i) c.lunge = null; if (c.lunge) { const L = c.lunge, e = L.e, d = flat2(e.x - c.x, e.z - c.z) || .01; L.t += dt; if (e.gone || L.t > .7) c.lunge = null; else if (d < e.T.r + BOARD.r + .1) { strike(R, e, c, c.bounce * 1.3, 'dash'); act2(R, c, 'pounce', e); c.lunge = null; } else { c.x += (e.x - c.x) / d * 10 * dt; c.z += (e.z - c.z) / d * 10 * dt; } } else if (i) { const p = R.path[Math.min(R.path.length - 1, i * 7)]; if (p) { c.x += (p[0] - c.x) * Math.min(1, dt * 22); c.z += (p[1] - c.z) * Math.min(1, dt * 22); } }
    const vx = i ? (c.x - ox) / dt : R.vx, vz = i ? (c.z - oz) / dt : R.vz; c.v = flat2(vx, vz); c.hurt -= dt; if (c.hide > 0) c.hide -= dt; if (c.chainT > 0) c.chainT -= dt; if (c.flash && (c.flash.t -= dt) <= 0) c.flash = null; if (c.v > .6 && playing) c.yaw = turnTo(c.yaw, Math.atan2(vx, vz), dt * 16); if (R.state === 'aim') c.yaw = turnTo(c.yaw, Math.PI - R.ang, dt * 10); if (c.act) { c.actT += dt * (c.act === 'pounce' ? 2.2 : 1.9); if (c.actT > (c.act === 'pounce' ? 1.12 : 1)) c.act = null; }
  });
  if (playing) for (const c of live) { if ((c.cool -= dt) > 0 || c.act) continue; let best = null, bd = HUNT.near; for (const e of R.foes) if (!e.gone) { const [x, z] = e.kind === 'ratking' ? nearRat(e, c) : [e.x, e.z], d = flat2(x - c.x, z - c.z) - e.T.r; if (d < bd - BOARD.r) { bd = d + BOARD.r; best = e; } } if (best) { c.cool = c.every; act2(R, c, 'swipe', best); strike(R, best, c, c.swipe, 'swipe', best.kind === 'ratking' ? nearRat(best, c)[2] : null); } else { const q = R.cats.find(q => q.box && flat2(q.box.x - c.x, q.box.z - c.z) < .8); if (q) { c.cool = c.every; act2(R, c, 'swipe', q.box); boxHit(R, q); } } }
  boardStep(R, dt); for (const e of R.foes) if (!e.gone) foeStep(R, e, dt);
  for (const s of R.shots) { if (playing) { s.x += s.vx * dt; s.z += s.vz * dt; } const c = live.find(q => !q.box && flat2(q.x - s.x, q.z - s.z) < .24); if (c && playing) { wound(R, c, s.n); s.gone = 1; } if (Math.abs(s.x) > BOARD.half || s.z > 4.5 || s.z < BOARD.top) s.gone = 1; }
  R.shots = R.shots.filter(s => !s.gone); R.foes = R.foes.filter(e => !e.gone); const c = lead(R); if (R.state !== 'play' || !c) return;
  if (c.z > BOARD.end) { wound(R, c, c.max * HUNT.fall / 100, 1); say2(R, 'fall', c.x); R.combo = R.meter = 0; R.pow = null; R.line = [...R.line.filter(q => q !== c), c]; return toStart(R); }
  const v = flat2(R.vx, R.vz), P = R.still ||= { x: c.x, z: c.z, t: 0 }; if (flat2(c.x - P.x, c.z - P.z) > .45) { P.x = c.x; P.z = c.z; P.t = 0; } else if ((P.t += dt) > 2 && !(c.z > 3 && R.up)) { P.t = 0; R.vx = (R.rnd() - .5) * 6; R.vz = c.z > 3 ? 3 : -4.5; R.nudges = (R.nudges || 0) + 1; }
  const rest = R.foes.length; if (R.L.boss) { if (!rest) { R.state = 'won'; R.endT = 0; say2(R, 'won'); } } else if (rest <= 1 && moreGroups(R)) { if ((R.gapT += dt) > .5) { R.gapT = 0; addGroup(R); } } else if (!rest) { R.state = 'next'; R.endT = 0; say2(R, 'clear'); }
}
const turnTo = (a, b, k) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + d * Math.min(1, k); };
const nearRat = (e, c) => { let b = null, bd = 9; for (const p of e.rats) { const [x, z] = ratAt(e, p.i), d = flat2(x - c.x, z - c.z); if (d < bd) { bd = d; b = [x, z, p]; } } return b; };
function boardStep(R, dt) { const S = R.S; for (const p of S.pads) { if (p.hit > 0) p.hit -= dt; if (p.slide) p.x = p.x0 + Math.sin(R.t * p.w + (p.ph || 0)) * p.slide; if (p.sink != null) p.down = (R.boardT / 3.2 + p.sink) % 4 < 1.2; } if (S.wheel) { S.wheel.a += S.wheel.w * dt; if ((S.wheel.t -= dt) <= 0) { S.wheel.t = 7 + R.rnd() * 5; S.wheel.w *= -1; say2(R, 'turn'); } } for (const q of R.cats) if (q.box) { q.box.cool -= dt; q.box.t += dt; } }
function shoot(R, e, fan, k = 1) { for (const a of fan) R.shots.push({ x: e.x + Math.sin(a) * e.T.r, z: e.z + e.T.r * .8, vx: Math.sin(a) * (e.T.boss ? 2.3 : 2), vz: Math.cos(a) * (e.T.boss ? 2.3 : 2), n: e.T.hit * e.hitK * k, from: e.kind }); say2(R, 'shoot', e.x, e.z, e.kind); }
function foeStep(R, e, dt) {
  e.cool -= dt; e.hurt -= dt; if (e.rats) for (const p of e.rats) { p.cool = (p.cool || 0) - dt; if (p.dizzy > 0) p.dizzy -= dt; } if (e.stun > 0) { e.stun -= dt; return; } if (e.wool > 0) { e.wool -= dt; dt *= e.T.boss ? .6 : .35; } if (e.charm > 0) e.shootT = Math.max(e.shootT, .5); e.t += dt; const play = R.state === 'play', T = e.T;
  if (e.kind === 'beetle') { e.x = e.hx + Math.sin(e.t * .7) * .12; e.yaw = Math.cos(e.t * .7) * .5; } if (e.kind === 'moth') { e.x = Math.max(-2.1, Math.min(2.1, e.hx + Math.sin(e.t * .8) * .8)); e.z = e.hz + Math.sin(e.t * 1.7) * .2; } if (e.kind === 'burr') e.yaw = Math.sin(e.t * .9) * .35;
  if (T.run) { const v = T.run * (e.kind === 'roach' ? Math.max(0, Math.sin(e.t * 1.3)) * 1.6 : .7), x = e.x + e.dir * v * dt; if (clearNear(R, e, x)) e.x = x; else e.dir *= -1; e.yaw = e.dir * 1.35; if (T.bite && play && (e.biteT = (e.biteT || 0) - dt) <= 0) { const c = awake(R).find(c => flat2(c.x - e.x, c.z - e.z) < .5); if (c) { e.biteT = 2.2; wound(R, c, T.bite * e.hitK); say2(R, 'bite', e.x, e.z); } } }
  if (T.hop && (e.hopT -= dt) <= 0) { e.hopT = T.hop === 1 ? 4 + R.rnd() * 3 : 3 + R.rnd() * 2; const p = openSpot(R, T.r); e.from = [e.x, e.z]; e.to = p; e.air = 0; } if (e.to && !T.boss) { e.air += dt / .55; const k = Math.min(1, e.air); e.x = e.from[0] + (e.to[0] - e.from[0]) * k; e.z = e.from[1] + (e.to[1] - e.from[1]) * k; if (k >= 1) { e.hx = e.x; e.hz = e.z; e.to = null; } }
  if (e.kind === 'thief') { e.z -= dt * .42; e.x = e.hx + Math.sin(e.t * 2) * .35; e.yaw = Math.PI; if (e.z < BOARD.top + .3) { e.gone = 1; R.gold = Math.max(0, R.gold - 1); say2(R, 'away', e.x, e.z); return; } }
  if (e.kind === 'pigeon') { if (e.blind > 0) { e.blind -= dt; return; } e.x = Math.sin(e.t * .4) * .3; if (play && (e.callT -= dt) <= 0) { if (!e.calling) { e.calling = 1; e.callT = 1.3; say2(R, 'twig'); } else { e.calling = 0; e.callT = 13; for (const p of R.S.pads) p.birds = 1; if (R.foes.length < 6) for (let i = 0; i < 2; i++) R.foes.push(newFoe(R, 'sparrow', ...openSpot(R, .19, -2.6, 0))); say2(R, 'flock'); } } }
  if (e.kind === 'bandit') { const bins = R.S.pads.filter(p => p.on && p.hide); if (play && (e.moveT -= dt) <= 0) { e.moveT = 4.5 + R.rnd() * 2; const b = bins.length ? bins[Math.floor(R.rnd() * bins.length)] : null; e.to = b ? [b.x * .55, Math.min(-2.6, b.z - .85)] : [(R.rnd() - .5) * 1.6, -3.1]; } const d = flat2(e.to[0] - e.x, e.to[1] - e.z); if (d > .03) { e.x += (e.to[0] - e.x) * Math.min(1, dt * 3); e.z += (e.to[1] - e.z) * Math.min(1, dt * 3); } if (e.hp < e.max / 2 && !e.called) { e.called = 1; for (let i = 0; i < 2; i++) R.foes.push(newFoe(R, 'moth', ...openSpot(R, .19, -1.4, 0))); say2(R, 'whistle'); } }
  if (e.kind === 'ratking') { const free = e.rats.filter(p => !(p.dizzy > 0)).length; e.a += dt * (.22 + free * .13) * (Math.sin(e.t * .22) > -.4 ? 1 : -1); e.x = Math.sin(e.t * .5) * .22; if (play && (e.callT -= dt) <= 0) { e.callT = 15; const p = openSpot(R, .2, -.6, .6); R.foes.push(newFoe(R, 'thief', ...p)); say2(R, 'thief'); } }
  if (BOSS_STEP[e.kind]?.(R, e, dt, play)) return;
  if (T.shoot && play && (e.shootT -= dt) < 0) { e.shootT = T.shoot * (.85 + R.rnd() * .35) * (T.boss && e.hp < e.max / 2 ? .78 : 1); e.throwT = .5; if (e.kind === 'ratking') { const l = e.rats.filter(p => !(p.dizzy > 0)); if (l.length) shoot(R, { ...e, T: { ...T, r: KING.ring + .2 } }, T.fan.slice(0, Math.max(1, l.length - 1))); } else shoot(R, e, T.fan); } if (e.throwT > 0) e.throwT -= dt;
}
/* the bosses of the park. Each says beforehand what is coming. True: too busy to throw anything */
const BOSS_STEP = {
  /* leaps from one place to the next, and the landing splashes. When half beaten it leaps twice in a row */
  crazyfrog(R, e, dt, play) {
    if (e.air != null) { e.air += dt / .75; const k = Math.min(1, e.air); e.x = e.from[0] + (e.to[0] - e.from[0]) * k; e.z = e.from[1] + (e.to[1] - e.from[1]) * k; if (k < 1) return true; e.air = null; say2(R, 'splash', e.x, e.z, 1.15); for (const c of awake(R)) if (flat2(c.x - e.x, c.z - e.z) < 1.15) wound(R, c, 7 * e.hitK); shoot(R, e, [-1.35, -.7, 0, .7, 1.35]); if (e.again) { e.again = 0; e.leapT = .9; } else { e.leapT = 5 + R.rnd() * 2; e.stun = 1.1; } return true; }
    if (!play) return true; const was = e.leapT; e.leapT -= dt; if (was > .7 && e.leapT <= .7) { e.croak = .7; say2(R, 'croak', e.x, e.z); } if (e.croak > 0) e.croak -= dt;
    if (e.leapT <= 0) { const l = R.L.spots.filter(([x, z]) => flat2(x - e.x, z - e.z) > .5); e.from = [e.x, e.z]; e.to = l[Math.floor(R.rnd() * l.length)]; e.air = 0; e.croak = 0; if (e.again == null || e.hp < e.max / 2 && !e.twice) { e.again = e.hp < e.max / 2 ? 1 : 0; e.twice = e.again; } else e.twice = 0; } return e.leapT < 1;
  },
  /* throws three acorns, one after the other, straight at the first cat, and calls recruits. While they stand, they cover for him */
  sergeant(R, e, dt, play) {
    e.x = Math.sin(e.t * .55) * .75; if (!play) return true; if ((e.callT -= dt) <= 0) { e.callT = 13; if (R.foes.filter(q => q.kind === 'squirrel').length < 3) { for (let i = 0; i < 2; i++) R.foes.push(newFoe(R, 'squirrel', ...openSpot(R, .2, -2.2, 0))); say2(R, 'drill', e.x, e.z); } }
    if (e.burst > 0) { if ((e.burstT -= dt) <= 0) { const c = lead(R); e.burst--; e.burstT = .24; e.throwT = .22; if (c) shoot(R, e, [Math.max(-1.2, Math.min(1.2, Math.atan2(c.x - e.x, Math.max(.3, c.z - e.z - e.T.r * .8))))]); } } else if ((e.shootT -= dt) < 0) { e.shootT = 3.4 * (e.hp < e.max / 2 ? .75 : 1); e.burst = 3; e.burstT = .3; } if (e.throwT > 0) e.throwT -= dt; return true;
  },
  /* hisses, runs down the lawn, and is out of breath at the end of it: the best moment to hit. way: 0 waits, 1 hisses, 2 runs, 3 pants, 4 walks back */
  goose(R, e, dt, play) {
    const home = e.T.home; if (!play && e.way < 2) return true; if (e.honk > 0) e.honk -= dt;
    if (e.way === 0) { e.x = home[0] + Math.sin(e.t * .5) * .35; if ((e.callT -= dt) <= 0) { e.callT = 12; e.honk = .8; say2(R, 'honk', e.x, e.z); if (R.foes.length < 4) for (let i = 0; i < 3; i++) R.foes.push(newFoe(R, 'gosling', ...openSpot(R, .18, -2.2, 0))); const c = lead(R); if (c && c.z < 1.5) R.vz = Math.max(R.vz, 3); } if ((e.runT -= dt) <= 0) { const c = lead(R); e.way = 1; e.runT = 1.1; e.from = [e.x, e.z]; e.to = [Math.max(-.85, Math.min(.85, c ? c.x : 0)), .55]; e.hit = []; say2(R, 'charge', e.x, e.z); } return e.way > 0; }
    if (e.way === 1) { if ((e.runT -= dt) <= 0) e.way = 2; return true; }
    if (e.way === 3) { e.way = 4; e.to = home; } const d = flat2(e.to[0] - e.x, e.to[1] - e.z), v = (e.way === 2 ? 4.6 : 1.7) * dt; if (d > v) { e.x += (e.to[0] - e.x) / d * v; e.z += (e.to[1] - e.z) / d * v; } else if (e.way === 2) { e.way = 3; e.stun = 2.2; say2(R, 'pant', e.x, e.z); } else { e.way = 0; e.t = 0; e.runT = 6 + R.rnd() * 2; }
    if (e.way === 2) for (const c of awake(R)) if (!e.hit.includes(c.i) && flat2(c.x - e.x, c.z - e.z) < e.T.r + .3) { e.hit.push(c.i); wound(R, c, 9 * e.hitK); } return true;
  }
};
const clearNear = (R, e, x) => { const on = R.foes; R.foes = on.filter(q => q !== e); const ok = clearAt(R, x, e.z, e.T.r); R.foes = on; return ok; };

/* ---- the computer as a player: fairly good, not perfect. b keeps what it has in mind ---- */
function autoPlay(R, b, dt) {
  const c = lead(R); if (!c) return; b.hold = Math.max(0, (b.hold || 0) - dt); R.up = b.hold > 0;
  if (R.state === 'aim') { b.wait = (b.wait || 0) + dt; if (b.wait > .8) { b.wait = 0; const e = R.foes.filter(e => !e.gone)[Math.floor(R.rnd() * R.foes.length)]; launch(R, e ? Math.max(-1.1, Math.min(1.1, Math.atan2(e.x - c.x, c.z - e.z) + (R.rnd() - .5) * .25)) : 0); } return; }
  if (R.state !== 'play') return; if (c.z > 2.9 && c.z < 4 && Math.abs(c.x) < 1.75 && R.vz > 0 && b.hold <= 0 && !(b.miss > 0)) { b.at ??= 3.2 + R.rnd() * .42; if (c.z > b.at - Math.min(.3, R.vz * .03)) { b.hold = .2; b.at = null; b.miss = .25; } } if (b.miss > 0) b.miss -= dt;
  b.think = (b.think || 0) - dt; if (b.think > 0) return; b.think = .3; R.cats.forEach((q, i) => { if (q.charge >= 100 && !q.box && R.rnd() < .3) { if (q.skill === 'nine' && R.cats.reduce((a, c) => a + c.hp / c.max, 0) > 2.3) return; if (q.skill === 'rescue' && !R.cats.some(c => c.box) && R.cats.every(c => c.hp > c.max * .6)) return; skill(R, i); } }); if (c.z < 2.4 && R.rnd() < .3) dash(R);
}
