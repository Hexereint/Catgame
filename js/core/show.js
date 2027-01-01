/* show.js: the rules of the cat grooming show. This file draws nothing, the picture is in town/show.js.
   The show is on Saturdays and Sundays in the square beside the cafe. At the groomer a player can practise any day.
   A round: two kinds of spots to rub away, each with its own tool, and four paws to clip. Rubbing raises the stress, petting brings it down. Then the judges give five times 20 points. */
const SHOW_RANKS = [
  { n: 'Local Show', time: 90, stress: .7, chaos: 0, rivals: 54, gold: [2000, 800, 400], c: 0x6fa8c8, tool: 'soft' },
  { n: 'Town Championship', time: 80, stress: .9, chaos: 1, rivals: 63, gold: [5000, 2000, 1000], c: 0x79ad6c, tool: 'silk', wear: 'showbow' },
  { n: 'Regional Championship', time: 75, stress: 1, chaos: 1, strict: 1, rivals: 72, gold: [10000, 4000, 2000], c: 0xe4576b, tool: 'quiet' },
  { n: 'Grand Championship', time: 60, stress: 1.05, chaos: 3, strict: 1, rivals: 88, gold: [25000, 10000, 5000], c: 0x8d74a8, tool: 'hush', wear: 'champcape' },
  { n: 'Grand Master', time: 60, stress: 1.1, chaos: 3, strict: 1, must: 1, rivals: 94, gold: [50000, 20000, 10000], c: 0xf0c25a, tool: 'golden', piece: 'showcup' }
], SHOW_HOWTO = ['The cats stay calm for longer.', 'Something may disturb your cat once.', 'The judges also see missed spots and stress.', 'Three things disturb your cat.', 'Three things disturb your cat, and its clothes must fit the theme.'];
/* better tools, one for the first win in each rank */
const SHOW_TOOLS = { soft: ['Soft brush', 'Brushing stresses a cat less.'], silk: ['Silk sponge', 'Sponge and cloth work faster.'], quiet: ['Quiet clippers', 'Clipping stresses a cat much less.'], hush: ['Whisper dryer', 'The dryer works faster.'], golden: ['Golden comb', 'Petting calms a cat faster.'] };
/* what each tool takes away, and the word for it */
const SHOW_KIT = { brush: { n: 'Brush', art: 'brush', spot: 'mat', t: 'mats' }, dryer: { n: 'Dryer', art: 'dryer', spot: 'wet', t: 'wet spots' }, sponge: { n: 'Sponge', art: 'sponge', spot: 'smudge', t: 'dirty spots' }, polish: { n: 'Cloth', art: 'polish', spot: 'dull', t: 'dull spots' }, clip: { n: 'Clippers', art: 'clipper', spot: 'claw', t: 'claws' } };
const bareCat = c => c.coat?.pat === 'skin', kitFor = c => bareCat(c) ? ['polish', 'sponge', 'clip'] : isLong(c) ? ['brush', 'dryer', 'clip'] : ['sponge', 'polish', 'clip'];

/* clothes have a style, and so has each breed. A piece that is not here goes with everything a little, and with nothing really */
const STYLE_OF = {};
for (const [s, l] of Object.entries({
  grand: 'gold bow tiara pearls royalcape monocle tuxedo kimono goldbell nightcape moonhalo crown general champcape moonbell moonbell2 moonbell3 fortunecat bracelets showbow moth angelwings wizard',
  sweet: 'pink heart beads garland heartglass petalpounce bee dairycow sunpaws lily sailor ghost balloons party flower bell straw',
  cool: 'shades headphones sneakers skates jetpack batwings witchhat eyepatch heromask cap bandana goggles boxing racer spring space alien bluelynx emberstripe stormmane detective startail firefly whistle helmet padded pilot dino tailflag',
  cosy: 'beanie snow satchel cloth knit round acorn leaf legwarmers tailwarmer jingle pawscarf pawscarf2 pawscarf3 barista barista2 barista3 raincoat rainhat rainboots pyjamas chef snack fish'
})) for (const k of l.split(' ')) STYLE_OF[k] = s;
const wearStyle = k => STYLE_OF[k] || ({ hat: 'cosy', glasses: 'cool', onesie: 'sweet', coat: 'cosy', cape: 'grand', mittens: 'cosy', anklet: 'sweet', ribbon: 'sweet', charm: 'sweet', backpack: 'cool', lantern: 'cosy' }[WEARS[k]?.k] || 'grand');
const BREED_STYLE = {}; for (const [s, l] of Object.entries({ grand: 'persian angora ragdoll khao birman van russian somali oriental selkirk', sweet: 'munchkin exotic singapura curl devon bobtail snowshoe', cool: 'bengal bombay toyger mau savannah lykoi cornish siamese abyssinian sphynx', cosy: 'coon forest siberian british american manx chartreux burmese mixed' })) for (const k of l.split(' ')) BREED_STYLE[k] = s;

/* the theme of the week. fit: how well this cat suits it, 0 to 1. R is the finished round */
const has = (c, ...l) => l.filter(t => (c.traits || []).includes(t)).length, sizeIs = c => (BREED_LIST[c.breed].body.size || 1) * (c.age < 1 ? .6 : 1);
const SHOW_THEMES = [
  { n: 'Fluffiest', t: 'Long, thick coats in perfect order.', style: 'cosy', fit: (c, R) => (isLong(c) ? .75 : bareCat(c) ? .1 : .4) + .25 * R.work[0] },
  { n: 'Most dignified', t: 'Calm, grown-up cats that stay relaxed.', style: 'grand', fit: (c, R) => .25 + .2 * Math.min(2, has(c, 'calm', 'quiet', 'gentle', 'independent', 'picky', 'vain')) + (c.age >= 3 ? .1 : 0) + .25 * (1 - R.top) - .15 * has(c, 'silly', 'clumsy') },
  { n: 'Shiniest', t: 'Short coats that gleam, and clean skin.', style: 'grand', fit: (c, R) => (isLong(c) ? .35 : .65) + .35 * R.work[isLong(c) ? 0 : 1] },
  { n: 'Cutest', t: 'Kittens, and cats that love people.', style: 'sweet', fit: c => .35 + (c.age < 1 ? .4 : 0) + .2 * Math.min(2, has(c, 'cuddly', 'playful', 'silly', 'clumsy', 'gentle')) + (c.love > 70 ? .15 : 0) },
  { n: 'Boldest', t: 'Brave cats with a strong will.', style: 'cool', fit: (c, R) => .4 + .25 * Math.min(2, has(c, 'bold', 'feisty', 'territorial', 'hunter', 'climber', 'mischievous')) + (R.acts ? 0 : .1) - .15 * has(c, 'shy') },
  { n: 'Most colourful', t: 'Coats with many colours, and bright clothes.', style: 'sweet', fit: c => ({ calico: .8, tortie: .7, point: .55 }[c.coat?.pat] || (['solid', 'skin'].includes(c.coat?.pat) ? .3 : .5)) + .1 * Math.min(2, wornKeys(c).length) },
  { n: 'Cosiest', t: 'The cat you most want to nap with.', style: 'cosy', fit: (c, R) => .35 + .22 * Math.min(2, has(c, 'lazy', 'cuddly', 'calm', 'motherly', 'quiet', 'gentle')) + .2 * (1 - R.stress) },
  { n: 'Best dressed', t: 'The clothes count most.', style: 'cool', fit: c => .2 + .25 * Math.min(3, wornKeys(c).length) + (has(c, 'vain') ? .1 : 0) }
];
/* every theme comes once in eight weeks, in a mixed order that is the same for everybody */
const themeIn = w => { const r = seeded(Math.floor(w / 8) * 97 + 5), l = SHOW_THEMES.map((_, i) => i); for (let i = l.length; i-- > 1;) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return SHOW_THEMES[l[(w % 8 + 8) % 8]]; }, showTheme = now => themeIn(weekOf(now));
const showDay = now => [0, 6].includes(new Date(now).getDay()), SHOW_TRIES = 3, showUsed = now => G.show.week === weekOf(now) ? G.show.used : [], showLeft = now => showDay(now) ? SHOW_TRIES - showUsed(now).length : 0;
/* why a cat can't take part now, or '' */
const showNot = (c, now, practice) => onHunt(c) ? 'On a hunt' : c.stay ? 'Away' : c.ill || c.hurt ? 'Not well' : !practice && showUsed(now).includes(c.id) ? 'Was on stage' : '';

const condWord = c => { const v = condOf(c); return v > .88 ? 'Superb' : v > .68 ? 'Good' : v > .42 ? 'So-so' : 'Neglected'; };

/* ---------- one round ---------- */
const SHOW_MARKS = 10, SHOW_RUB = { work: 1.9, tire: 2.9, rough: 5.2 }, SHOW_ACT = { swat: 3, bolt: 4, bottle: 3 };
const nervesOf = c => { let k = 1; for (const [t, v] of Object.entries({ calm: .75, gentle: .8, lazy: .9, feisty: 1.35, shy: 1.15, independent: 1.1, territorial: 1.1, motherly: .95 })) if ((c.traits || []).includes(t)) k *= v; return k; };
function newGroom(c, rank, o = {}) {
  const r = o.r || Math.random, Q = SHOW_RANKS[rank], cond = condOf(c), kit = kitFor(c), zones = [...Array(SHOW_MARKS).keys()].sort(() => r() - .5), nA = 5 + Math.round((1 - cond) * 3) + (rank > 2 ? 1 : 0), nB = 4 + (rank > 1 ? 1 : 0), m = [];
  for (let i = 0; i < nA; i++) m.push({ job: 0, z: zones[i], left: 1 }); for (let i = 0; i < nB; i++) m.push({ job: 1, z: zones[(nA + i) % SHOW_MARKS], left: 1 }); for (let i = 0; i < 4; i++) m.push({ job: 2, z: i, left: 1 });
  const kinds = o.practice ? ['dryer', 'flop', 'dryer'] : ['hiss', 'dryer', 'flop'].sort(() => r() - .5), n = Q.chaos, times = [...Array(n)].map((_, i) => Q.time * (1 - (i + .55 + r() * .4) / (n + .6)));
  return { c, rank, kit, marks: m, left: Q.time, stress: .08, top: .08, K: Q.stress * nervesOf(c), taste: cuddleTaste(c), on: -1, onT: 0, last: -1, treat: 1, busy: 0, acts: 0, cond, E: null, plan: times.map((t, i) => [t, kinds[i % 3]]), tools: o.tools || [], r, practice: !!o.practice, end: 0 };
}
const markFor = (R, tool) => R.marks.filter(m => R.kit[m.job] === tool && m.left > 0), groomDone = R => R.marks.every(m => m.left <= 0), owns = (R, k) => R.tools.includes(k);
const stressUp = (R, v) => { R.stress = clamp(R.stress + v, 0, 1); R.top = Math.max(R.top, R.stress); };
/* how much a second of work with this tool stresses this cat. A vain cat enjoys being brushed and polished */
const workStress = (R, tool) => ((R.c.traits || []).includes('vain') && (tool === 'brush' || tool === 'polish') ? -.03 : .06 * R.K * (tool === 'brush' && owns(R, 'soft') ? .6 : 1));
/* h: what the hand does now. { tool: '' is the bare hand, mark: the spot under it or null, spot: the part of the cat (CUDDLE_SPOTS), speed: how fast it rubs }. Gives back what happened */
function groomStep(R, dt, h) {
  const out = []; if (R.end) return out; if (!R.still) R.left -= dt; if (R.left <= 0) { R.left = 0; R.end = 1; return ['time']; } if (R.busy > 0) { R.busy -= dt; return out; }
  if (!R.E && R.plan.length && R.left < R.plan[0][0]) { R.E = { k: R.plan.shift()[1], t: 0, calm: 0 }; if (R.E.k === 'hiss') stressUp(R, .14 * R.K); out.push(R.E.k); }
  const E = R.E; if (E) { E.t += dt; if (E.k !== 'flop') stressUp(R, dt * .05 * R.K); if (h && !h.tool && h.spot >= 0 && h.speed > .1) E.calm += dt; if (E.calm > 1.2 || E.t > (E.k === 'dryer' ? 4.5 : 7)) { R.E = null; out.push('calm'); } }
  const blocked = E && E.k !== 'dryer'; if (!h || h.speed < .1) { R.onT = Math.max(0, R.onT - dt * 2); return out; }
  if (!h.tool) { if (h.spot < 0) return out; const like = spotOpen(R.c, h.spot) ? R.taste[h.spot] : 0; stressUp(R, like > 0 ? -dt * (like > 1 ? .2 : .13) * (owns(R, 'golden') ? 1.35 : 1) : dt * .07); R.onT = 0; if (like < 1 && R.sour !== h.spot) { R.sour = h.spot; out.push('sour'); } }
  else if (h.tool !== 'clip' && !blocked) {
    const m = h.mark, rough = h.speed > SHOW_RUB.rough, at = m ? m.z : h.spot + 50; if (at === R.on) R.onT += dt; else { R.on = at; R.onT = 0; }
    if (rough) { stressUp(R, dt * .3 * R.K); if (!R.warned) { R.warned = 1; out.push('rough'); } } else R.warned = 0; if (R.onT > SHOW_RUB.tire) { stressUp(R, dt * .1 * R.K); if (R.tired !== at) { R.tired = at; out.push('same'); } } else if (R.tired !== at) R.tired = -1;
    if (m) { const fast = owns(R, 'silk') && (h.tool === 'sponge' || h.tool === 'polish') || owns(R, 'hush') && h.tool === 'dryer' ? 1.3 : 1; stressUp(R, dt * workStress(R, h.tool)); m.left = Math.max(0, m.left - dt * Math.min(1, .35 + h.speed / 2) * fast / SHOW_RUB.work); if (!m.left) { out.push('done'); R.did = m; } } else if (h.spot >= 0) stressUp(R, dt * .05 * R.K);
  }
  return blow(R, out);
}
/* too much: the cat swats, bolts, or sweeps the bottles off the table. It costs time, and the cat feels better for it */
function blow(R, out) { if (R.stress < 1 || R.still) { if (R.still) R.stress = Math.min(R.stress, .9); return out; } const k = Object.keys(SHOW_ACT)[R.acts ? Math.floor(R.r() * 3) : (R.c.traits || []).includes('feisty') ? 0 : (R.c.traits || []).includes('shy') ? 1 : Math.floor(R.r() * 3)]; R.acts++; R.busy = SHOW_ACT[k]; R.stress = .5; out.push(k); return out; }
/* a tap with the clippers on a paw. Two in a hurry scare the cat */
function clipPaw(R, i, t) { if (R.end || R.busy > 0 || R.E && R.E.k !== 'dryer') return []; const m = R.marks.find(q => q.job === 2 && q.z === i && q.left > 0), fast = t - (R.clipT ?? -9) < .55; R.clipT = t; if (!m) { stressUp(R, .04 * R.K); return blow(R, []); } m.left = 0; R.did = m; stressUp(R, (.05 + (fast ? .09 : 0)) * R.K * (owns(R, 'quiet') ? .4 : 1)); return blow(R, fast ? ['done', 'rough'] : ['done']); }
function giveTreat(R) { if (!R.treat || R.busy > 0 || R.end) return false; R.treat = 0; R.busy = 2.2; R.stress = Math.max(0, R.stress - .35); return true; }

/* ---------- the judges ---------- */
function judge(R, theme) {
  const c = R.c, Q = SHOW_RANKS[R.rank], share = j => { const l = R.marks.filter(m => m.job === j); return l.reduce((a, m) => a + 1 - m.left, 0) / l.length; }; R.work = [0, 1, 2].map(share);
  const worn = wornKeys(c), fits = worn.filter(k => wearStyle(k) === BREED_STYLE[c.breed]).length, onTheme = worn.some(k => wearStyle(k) === theme.style), set = Object.values(worn.reduce((o, k) => { const s = WEARS[k].set; if (s) o[s] = (o[s] || 0) + 1; return o; }, {})).some(n => n > 2), missed = R.marks.filter(m => m.left > .5).length, must = Q.must && !onTheme;
  const s = { coat: 20 * (.5 * R.cond + .5 * R.work[0]), clean: 20 * (.2 * coatGoal(c) + .45 * R.work[1] + .35 * R.work[2]), outfit: Math.min(20, 3 + 3.5 * Math.min(3, worn.length) + (fits ? 4.5 : 0) + (fits > 1 || set ? 2 : 0)), mood: 20 * clamp(.5 * (1 - R.stress) + .25 * (1 - R.top) + .25 * Math.min(1, (c.love ?? 60) / 80) - .12 * R.acts, 0, 1), theme: 14 * clamp(theme.fit(c, R), 0, 1) + (onTheme ? 6 : 0) };
  if (must) { s.outfit *= .5; s.theme *= .5; } const off = Q.strict ? missed * 1.5 + (R.stress > .5 ? 4 : 0) : 0; for (const k in s) s[k] = Math.round(s[k]);
  return { s, off: Math.round(off), total: Math.max(0, Object.values(s).reduce((a, b) => a + b, 0) - Math.round(off)), fits, onTheme, must: !!must, missed, style: BREED_STYLE[c.breed] };
}
/* three rivals. They are the same for the whole weekend, whatever the player does, so starting again changes nothing */
const RIVAL_NAMES = ['Duchess', 'Sir Fluff', 'Pearl', 'Bruno', 'Lady Mew', 'Figaro', 'Coco', 'Baron', 'Juno', 'Truffle', 'Opal', 'Caesar', 'Velvet', 'Pip', 'Marquise', 'Rocco', 'Dahlia', 'Noodle'];
function showRivals(rank, week, n) { const r = seeded(week * 131 + rank * 17 + n * 7 + 3), names = [...RIVAL_NAMES].sort((a, b) => a < b ? -1 : 1), top = SHOW_RANKS[rank].rivals, L = Object.keys(BREED_LIST).filter(k => !BREED_LIST[k].arcade); let s = top - Math.floor(r() * 5); return [0, 1, 2].map(i => { const breed = L[Math.floor(r() * L.length)], q = { id: 'r' + i, breed, ...randomCoat(breed, r), age: 3, traits: [], dirt: 0, wear: {}, gear: [], show: 'none', rival: 1, name: names.splice(Math.floor(r() * names.length), 1)[0], open: true, score: s }; s -= 3 + Math.floor(r() * 7); return q; }); }
/* an entry counts from the moment the round starts */
function enterShow(c, now) { if (showLeft(now) < 1 || showNot(c, now)) return null; const w = weekOf(now), S = G.show; if (S.week !== w) { S.week = w; S.used = []; S.won = 0; } const n = S.used.length, rank = S.rank; S.used.push(c.id); return { R: newGroom(c, rank, { tools: S.tools }), rivals: showRivals(rank, w, n), theme: themeIn(w), rank }; }
/* the end of a contest: place 1 to 4 (a tie goes to the player), gold (once a weekend, for the best result: a better cat later gets only the difference), and for a first win in a rank the ribbon, a tool and sometimes more */
function endShow(R, rivals, theme) {
  const S = G.show, J = judge(R, theme), Q = SHOW_RANKS[R.rank], place = 1 + rivals.filter(q => q.score > J.total).length, prize = Q.gold[place - 1] || 0, gold = Math.max(0, prize - (S.won || 0)), o = { ...J, place, prize, gold, topUp: gold > 0 && S.won > 0, prizes: [], rank: R.rank }; G.gold += gold; S.won = Math.max(S.won || 0, prize); S.best[R.rank] = Math.max(S.best[R.rank] || 0, J.total);
  if (place === 1) { if (!S.wins[R.rank]) { o.first = 1; if (!S.tools.includes(Q.tool)) { S.tools.push(Q.tool); o.prizes.push({ n: SHOW_TOOLS[Q.tool][0], t: SHOW_TOOLS[Q.tool][1] }); } if (Q.wear) { addWear(Q.wear); o.prizes.push({ n: WEARS[Q.wear].n, t: 'Your cats can wear it.', wear: Q.wear }); } if (Q.piece) { G.house.boxes.push(Q.piece); o.prizes.push({ n: 'Grand Master trophy', t: 'It waits in a box at the door.', piece: Q.piece }); } if (S.rank === R.rank && SHOW_RANKS[R.rank + 1]) { S.rank++; o.up = SHOW_RANKS[S.rank].n; } } S.wins[R.rank]++; }
  cared(R.c); return o;
}
/* practice at the groomer: same cat, same screen, a little gold for the first three rounds of a day */
const PRACTICE = { rounds: 3, gold: 60 }, practiceLeft = now => PRACTICE.rounds - (G.show.day === dayKey(now) ? G.show.paid : 0), newPractice = c => ({ R: newGroom(c, G.show.rank, { tools: G.show.tools, practice: 1 }), rank: G.show.rank });
function endPractice(R, now) { const J = judge(R, showTheme(now)), k = practiceLeft(now) > 0, gold = k ? Math.max(10, Math.round(PRACTICE.gold * J.total / 100 / 5) * 5) : 0; if (k) { if (G.show.day !== dayKey(now)) { G.show.day = dayKey(now); G.show.paid = 0; } G.show.paid++; G.gold += gold; } cared(R.c); return { ...J, gold, practice: 1, prizes: [] }; }
/* the work in a round counts like a good brush */
const cared = c => { if (c.dirt > 1) c.dirt = Math.max(1, c.dirt - 1); };
