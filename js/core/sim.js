/* sim.js: the rules of the game without any drawing. Everything runs on real time, so any stretch of
   time away can be worked out in one go. G is the saved game. The tests run this file in Node. */
const HR = 3600e3, DAY = 24 * HR, BOWL = 3, SAVE_V = 1, HOLD_TIME = 1.2; // seconds until a held cat is lifted, unless the player chose something else
let G = null;
const cap = (v, a, b) => v < a ? a : v > b ? b : v;
const dayKey = t => { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const hourOf = t => { const d = new Date(t); return d.getHours() + d.getMinutes() / 60; };
const isNight = t => { const h = hourOf(t); return h < 8 || h >= 22; };

/* ---------- cats ---------- */
/* fur decides how fast a cat gets dirty: a Persian in 2 days, other long coats in 2.5, short ones in 3.5 */
const dirtRate = c => { const k = BREED_LIST[c.breed].body.coatLen; let days = k === 'very' ? 2 : k === 'long' ? 2.5 : 3.5; for (const t of c.traits) days += { playful: -.5, curious: -.5, lazy: .5, vain: .5 }[t] || 0; return 3 / Math.max(1.5, days) * (c.extra?.id === 'oil' ? .5 : 1); };
const isLong = c => !!BREED_LIST[c.breed].body.long;
/* the coat types of a cat, for the bottles. Every cat has at least one. A mixed cat goes by its own coat */
const COAT_SETS = { bare: 'sphynx lykoi', curly: 'devon cornish selkirk', white: 'khao angora van', thick: 'british russian siberian forest chartreux manx exotic american' }, COAT_WORDS = { bare: 'bare skin', curly: 'curly', white: 'white', thick: 'thick', long: 'long', sleek: 'sleek and short' };
const coatKinds = c => { const l = Object.keys(COAT_SETS).filter(k => COAT_SETS[k].split(' ').includes(c.breed)); if (c.coat.pat === 'skin' && !l.includes('bare')) l.push('bare'); if (c.coat.fur === 'white' && c.coat.pat !== 'skin' && !l.includes('white')) l.push('white'); if (isLong(c)) l.push('long'); if (!l.some(k => k !== 'white')) l.push('sleek'); return l; };
const washFits = (c, id) => !!WASHES[id] && (WASHES[id].fits === 'any' || coatKinds(c).includes(WASHES[id].fits)), washNeed = (c, id) => washFits(c, id) && WASHES[id].need || 1;
/* what a bottle does after the wash. days: how long the coat stays clean without it */
const faded = (c, t) => { if (c.beau && t >= c.beau) { c.dirt = Math.max(c.dirt, 1); delete c.beau; } if (c.damp && c.damp.d !== dayKey(t)) delete c.damp; };
function washDone(c, id, now, days = 0) { const W = washFits(c, id) ? WASHES[id] : {}, n = days + (W.keep || 0); if (n) c.shine = Math.max(c.shine || 0, now + n * DAY); if (W.less) c.less = now + W.less * DAY; if (W.slow) c.slow = now + W.slow * DAY; if (W.gleam) c.gleam = now + n * W.gleam * DAY; return n; }
/* coat care at home. c.damp = { d: the day, ok: washed with the bottle for its coat, keep: that bottle keeps it clean, to: when the air has dried it, k: how far the dryer is (0 to 1), dry: 1 once it was blown dry }.
   Right bottle, dry and brush on one day make the coat Beautiful until c.beau. Anything less stops at Clean */
const DAMP = 15 * 60e3, BEAUTY = 1, BEAUTY_LONG = 3, rightWash = (c, id) => washFits(c, id) && WASHES[id].fits !== 'any', isDamp = (c, now = G.last) => !!c.damp && !c.damp.dry && now < c.damp.to && c.damp.to - now <= DAMP;
const soaked = (c, id, now) => { c.damp = { d: dayKey(now), ok: rightWash(c, id) ? 1 : 0, keep: rightWash(c, id) && WASHES[id].keep ? 1 : 0, to: now + DAMP, k: 0 }; }, toBrush = (c, now = G.last) => !!(c.damp?.ok && c.damp.dry && c.damp.d === dayKey(now));
/* seconds with the hand dryer: 20 for a short coat, more for a long one. A machine takes 8, with any coat */
const dryTime = c => isLong(c) ? BREED_LIST[c.breed].body.coatLen === 'very' ? 32 : 28 : isKitten(c) ? 12 : 20, MACHINE_TIME = 8;
/* k: the share of the drying that was just done. True when the cat is dry */
const dries = (c, k, now = G.last) => { if (!isDamp(c, now)) return false; c.damp.k = Math.min(1, (c.damp.k || 0) + k); if (c.damp.k < .999) return false; c.damp.dry = 1; return true; };
/* the last step. Gives how many days it lasts, or 0. A week from the groomer is never cut short */
function beautify(c, now) { if (!toBrush(c, now)) return 0; const n = c.damp.keep ? BEAUTY_LONG : BEAUTY; delete c.damp; c.shine = Math.max(c.shine || 0, now + n * DAY); if (c.dirt < 1 && !c.beau) return n; c.dirt = .9; c.beau = Math.max(c.beau || 0, now + n * DAY); return n; }
/* the groomer does the scrubbing, so only bottles that last are of use there */
const groomWashes = c => Object.keys(WASHES).filter(k => WASHES[k].fits !== 'any' && !WASHES[k].need && washFits(c, k));
const COATS = ['Beautiful', 'Clean', 'Normal', 'Dirty', 'Filthy'], coatOf = c => c.dirt < 1 ? 0 : c.dirt < 2.05 ? 1 : c.dirt < 3 ? 2 : c.dirt < 5 ? 3 : 4;
/* the condition of the coat, 0 to 1: it follows the coat slowly, over about two days, so a bath on the day itself is not enough */
const coatGoal = c => [1, .85, .6, .25, 0][coatOf(c)], condOf = c => c.cond ?? coatGoal(c), condStep = (c, h) => { c.cond = condOf(c) + (coatGoal(c) - condOf(c)) * (1 - Math.exp(-h / 40)); };
/* what the save remembers about the grooming show, see show.js */
const newShow = () => ({ rank: 0, week: 0, used: [], won: 0, wins: [0, 0, 0, 0, 0], best: [], tools: [], day: 0, paid: 0, taught: {} });
const FED = ['Full', 'Normal', 'Hungry', 'Famished'], fedOf = c => c.food > 70 ? 0 : c.food > 40 ? 1 : c.food > 12 ? 2 : 3;
const WET = ['Quenched', 'Normal', 'Thirsty', 'Parched'], wetOf = c => c.water > 70 ? 0 : c.water > 40 ? 1 : c.water > 12 ? 2 : 3;
const mealOf = c => c.food <= 25 || c.traits.includes('greedy') ? 1 : c.traits.includes('picky') || c.traits.includes('lazy') ? .6 : .75; // in packs: a third, a fifth or a quarter of a bowl
const catName = c => c.name || lookName(c);

/* age: the first year takes three days and every later one a day and a half, so 20 comes after about a month. Nobody gets older than 25, and nobody dies */
/* ---------- hunger ----------
   From full to hungry takes four to eight hours. The cat sets the pace (size, traits, age and a bit of its own), better food slows it down, up to eight hours.
   Meals are small, so a day of food is as much as it always was, and a cat that finds nothing is starving no sooner than before (after about 17 hours). */
const PACE = { big: 4.4, round: 4.9, muscle: 5, slim: 5.1, light: 5.4 }, PACE_FOR = { greedy: -.6, playful: -.3, hunter: -.2, picky: .2, calm: .3, lazy: .5 }, STARVE = 17.6;
const paceOf = c => cap(PACE[BREED_LIST[c.breed].shape] + c.traits.reduce((n, t) => n + (PACE_FOR[t] || 0), 0) + (c.age < 1 ? -.4 : c.age >= 20 ? .3 : 0) + ((c.palate || 1) % 7 - 3) * .07, 4, 6);
const hungerHours = (c, q = c.keep || 1) => paceOf(c) + (8 - paceOf(c)) * (q - 1) / 5, eats = c => c.traits.includes('greedy') ? 1.05 : 1;
const shareOf = (c, q) => KEEPS[q] * eats(c) * hungerHours(c, q) / 12; // how much of a full meal one small meal is
function hungrier(c, h) { const q = c.keep || 1, H1 = hungerHours(c), fast = 60 / H1, slow = 28 / (STARVE / (KEEPS[q] * eats(c)) - H1), over = Math.max(0, c.food - 40), t1 = Math.min(h, over / fast); return c.food - t1 * fast - (h - t1) * slow; }
/* some kittens work out the bowls: clever breeds nearly always, curious, cheeky and greedy ones now and then, all others wait to be carried */
const SELF_FEED = c => { const T = BREED_LIST[c.breed].traits || c.traits; return T.includes('clever') ? .9 : T.some(t => ['curious', 'mischievous', 'greedy'].includes(t)) ? .4 : 0; };

const OLD = 20, AGE_TOP = 25, isKitten = c => c.age < 1, isSenior = c => c.age >= OLD;
const growUp = (c, d) => { if (c.age < 1) { const need = (1 - c.age) * 3; if (d < need) { c.age += d / 3; return; } c.age = 1; d -= need; } c.age = Math.min(AGE_TOP, c.age + d / 1.5); };
/* a kitten can't find its food yet: the player carries it to a bowl. While the player is away it only gets hungry, never famished, and that alone can't make it ill */
const BABY_LOW = 25, BABY_FLOOR = 14, babyNeed = c => c.food <= BABY_LOW && c.food <= c.water ? 'food' : c.water <= BABY_LOW ? 'water' : c.food <= BABY_LOW ? 'food' : '';
/* kittens that have been starving for ten minutes. Each is asked about again after 45 */
const babiesCalling = now => homeCats().filter(c => isKitten(c) && !c.stay && !onHunt(c) && c.low && now - c.low >= 10 * 60e3 && !(now - (c.calledAt || 0) < 45 * 60e3));
const kittenAge = r => (2 + Math.floor(r() * 4)) / 12;
/* nearly every calico and tortoiseshell is female */
const sexFor = (c, q) => ['calico', 'tortie'].includes(c.coat.pat) || q < .5 ? 'f' : 'm';

/* ---------- getting to know a cat ----------
   know goes from 0 to 1 in a day by itself. Thirty minutes with some care in them do it too, and they need not follow each other. The fourth trait shows at 1, and then the cat takes a name */
const CARE_MINUTES = 30;
const seeTraits = c => c.know >= 1 ? 4 : c.know >= .6 ? 3 : c.know >= .3 ? 2 : 1;
function learn(c, n) { if (c.know >= 1) return; const was = seeTraits(c); c.know = Math.min(1, c.know + n); if (c.know > .9999) { c.know = 1; c.open = true; } const now = seeTraits(c); if (now > was) { const t = TRAIT_LIST[c.traits[now - 1]]; if (t) note(`${catName(c)}: ${t[0]}. ${t[1]}.`, { cat: c.id }); } }

/* ---------- love ----------
   One good day (two meals, a drink, attention, and content at some point) is one step, and seven steps earn the smile.
   A missed day takes steps back. The smile goes below five: after one missed day for a needy breed, two for most, three for an easy one */
const LOVE_TOP = 7, LOVE_KEEP = 5, NEEDS = { cuddly: 2, chatty: 1, playful: 1, jealous: 1, vain: 1, greedy: 1, independent: -2, calm: -1, lazy: -1, quiet: -1 };
const needOf = c => { const n = (BREED_LIST[c.breed].traits || c.traits.slice(0, 3)).reduce((a, t) => a + (NEEDS[t] || 0), 0); return n > 1 ? 2 : n < -1 ? 0 : 1; };
function goodDay(c, when) { const d = dayKey(when); if (c.gladOn === d || c.where !== 'home' || c.day !== d || !c.today.done || !content(c)) return; c.gladOn = d; c.heart = Math.min(LOVE_TOP, c.heart + 1); getUsed(c, 1); if (c.heart >= LOVE_TOP && !c.glow) { c.glow = 1; note(c.name ? `${c.name} loves you with all its heart.` : `${catName(c)} would love a name from you.`, { cat: c.id }); } }
function loseLove(c, n) { c.heart = Math.max(0, c.heart - n); getUsed(c, -n); if (c.glow && c.heart < LOVE_KEEP) { c.glow = 0; note(`${catName(c)} feels forgotten. The smile is gone.`, { cat: c.id }); } }
/* the smile next to a name: full love, a name, and no secrets left. A cat in need does not smile */
const smiles = c => !!(c.glow && c.name && c.know >= 1 && !c.ill && !c.hurt && fedOf(c) < 3 && wetOf(c) < 3);

/* ---------- the log: who ate, who made a mess, who fought ---------- */
let onLog = null; // the cat camera listens (home/film.js)
function logIt(k, c, t, o = {}) {
  const L = G.log, q = { k, c: c ? c.id : 0, t, ...o }; L.push(q); onLog?.(q); if (L.length <= 600 && t - L[0].t <= 3 * DAY) return;
  let l = L.filter(q => t - q.t < 3 * DAY), over = l.length > 600 ? l.length - 500 : 0; if (over) l = l.filter(q => !(over > 0 && (q.k === 'ate' || q.k === 'drank') && over--)); G.log = l.slice(-550); // a full log forgets old meals first
}
/* a funny moment. The same cat does not do the same thing again for hours, and a day of watching never gives more than FUN_DAY of them. what: who else (o), with what (f), and at which piece (i) */
const FUN_DAY = 14, sortOf = f => kindIs(baseOf(f.kind)) || baseOf(f.kind);
function fun(m, c, t, what = {}, away = 0) {
  if (!c || G.log.some(q => q.k === 'fun' && q.m === m && (q.c === c.id && t - q.t < 4 * HR || t - q.t < HR / 2)) || !away && G.log.filter(q => q.k === 'fun' && t - q.t < DAY).length >= FUN_DAY) return false;
  logIt('fun', c, t, { m, ...what }); return true;
}
/* the toys with rules of their own (home/toybox.js). KIBBLE: what one bit from the treat ball fills, KIBBLES: how many are in it each day */
const VENT = 3 * HR, KIBBLE = 3, KIBBLES = 12, vented = c => c.vent > G.last, vent = (c, t) => { c.vent = t + VENT; };
/* ---------- time out ----------
   A cat the player put in a cage: c.out = { f: the piece, i: its place in there, from, to }. It ends by itself after some minutes, also while nobody plays, and then the cat looks for fewer fights for three hours */
const outMins = (c, f) => Math.max(1.5, (c.traits.includes('feisty') || edgeOf(c) > .5 ? 8 : c.traits.some(t => ['calm', 'lazy', 'cuddly'].includes(t)) ? 3 : 5) * (vented(c) ? .6 : 1) / CALMS[levelIs(baseOf(f.kind))]);
const outCage = c => c.out && c.where === 'home' && !c.stay && !onHunt(c) && G.house.items.find(f => f.id === c.out.f && CAGE_FOR[baseOf(f.kind)]) || null, inCage = f => G.cats.filter(c => c.out?.f === f.id && outCage(c));
const outShare = (c, t) => c.out ? Math.max(0, Math.min(1, (t - c.out.from) / Math.max(1, c.out.to - c.out.from))) : 0, outLeft = (c, t) => Math.max(1, Math.ceil((c.out.to - t) / 60e3)), sharp = c => c.traits.includes('feisty') || edgeOf(c) > .5;
/* why this cat can't go in there, or nothing. Two that would fight never share */
function cageNo(c, f) { const l = inCage(f).filter(q => q !== c), n = CAGE_FOR[baseOf(f.kind)]; if (l.length >= n) return n > 1 ? 'This pen is full' : 'Somebody is in there already'; const o = l.find(q => palOf(c, q) < -5 || sharp(c) && sharp(q) && palOf(c, q) < 20); return o ? `${catName(c)} and ${catName(o)} would fight in there. One at a time` : ''; }
/* what a cat has calmed down already counts when it goes from one cage to another */
function timeOut(c, f, t) { const been = outCage(c) ? outShare(c, t) : 0, n = outMins(c, f) * 60e3, took = inCage(f).filter(q => q !== c).map(q => q.out.i), i = c.out?.f === f.id ? c.out.i : [0, 1, 2].find(k => !took.includes(k)); c.out = { f: f.id, i, from: t - n * been, to: t + n * (1 - been) }; }
/* out again. Taken out early, it is calm for a shorter time */
function letOut(c, t) { const k = outShare(c, t); if (k > .1) c.vent = Math.max(c.vent || 0, t + VENT * k); if (k === 1) logIt('calm', c, t); delete c.out; return k; }
function timeOuts(t, away) { for (const c of G.cats) if (c.out) { const o = c.out; if (o.from > t + 1e3) { o.to = t + o.to - o.from; o.from = t; } if (t >= o.to || !outCage(c)) { const k = letOut(c, t); if (k === 1 && away) note(`${catName(c)} calmed down in time out, and came out again.`, { cat: c.id }); } } }
/* how likely a cucumber still scares this cat, 0 to 1. Each scare counts less than the one before, and a day without one takes half a step back */
const cukesOf = (c, t) => c.cuke ? Math.max(0, c.cuke.n - (t - c.cuke.t) / DAY * .5) : 0, cukeNerve = (c, t) => Math.max(.04, Math.min(1, (c.traits.includes('shy') ? 1.25 : ['bold', 'calm', 'lazy'].some(q => c.traits.includes(q)) ? .6 : .95) / (1 + .5 * cukesOf(c, t))));
function spooked(c, t) { c.cuke = { n: cukesOf(c, t) + 1, t }; c.love = Math.max(0, c.love - 2); logIt('cuke', c, t); }
/* a ball tower that stands in the house is played with while nobody looks: one to three cats, a few times a day */
function towerAway(t, h, home) {
  if (!G.toys.includes('balltower') || G.toysAway.includes('balltower') || Math.random() > h / 5) return; const l = home.filter(c => c.open && !c.out && !c.stay && !onHunt(c) && !c.ill && !c.hurt && !c.gloom).sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * 3)); if (!l.length) return;
  for (const c of l) { c.love = Math.min(100, c.love + 4); mark(c, 'toy', t); } for (let i = 1; i < l.length; i++) befriend(l[0], l[i], .5); logIt('tower', l[0], t - Math.random() * h * HR, l[1] ? { o: l[1].id, ...(l[2] ? { p: l[2].id } : {}) } : {});
}
const liking = (M, c, night) => c.traits.reduce((n, t) => n * (M.like?.[t] || 1), 1) * (night ? M.like?.night || 1 : 1);
/* what went on while nobody looked: a few moments a day, more in a full house, each by a cat that is like that */
const funRate = n => 1.6 + 1.5 * Math.sqrt(n);
function funnyAway(t, h, home) {
  const l = home.filter(c => c.open && !c.out && !c.stay && !onHunt(c) && !c.ill && !c.hurt); if (!l.length || Math.random() > funRate(l.length) * h / 24) return; const H0 = new Date(t).getHours(), night = H0 >= 23 || H0 < 6, a = oneOf(l), rest = l.filter(q => q !== a), toys = G.toys.filter(k => ['ball', 'yarn', 'mouse', 'feather', 'spring'].includes(k) && !G.toysAway.includes(k)), can = [];
  for (const m in MOMENTS) { const M = MOMENTS[m], o = M.two ? M.only ? rest.filter(q => M.only(a, q)) : rest : null, at = M.at && G.house.items.filter(f => M.at.includes(sortOf(f)) && f.on == null && !(ON_TOP[sortOf(f)] || M.at === TOPPED) || M.at === TOPPED && TOPPED.includes(sortOf(f)) && !G.house.items.some(q => q.on === f.id)); if (!M.w || o && !o.length || at && !at.length || M.toy && !toys.length || M.bowl && !holders('food').some(q => q.load?.n > .1)) continue; can.push({ m, M, o, at }); }
  const { m, M, o, at } = weighted(can, q => q.M.w * liking(q.M, a, night)), b = o && oneOf(o), f = at && oneOf(at), when = t - Math.random() * h * HR; if (!fun(m, a, when, { ...(b ? { o: b.id } : {}), ...(f ? { i: f.id, f: M.at === TOPPED ? ON_TOP[sortOf(f)] || 'mug' : baseOf(f.kind) } : M.toy ? { f: oneOf(toys) } : {}) }, 1)) return;
  if (b) befriend(a, b, { heap: 1.5, pounce: .5 }[m] || -.5);
}

function makeCat(breed, o = {}, r = Math.random) {
  const c = { id: G ? G.nextCat++ : 1, breed, ...randomCoat(breed, r), name: '', open: false, care: 0, bond: 0, where: 'home', food: 82, water: 85, dirt: 1, love: 60, badH: 0, ill: 0, hurt: 0, today: {}, day: 0, xp: 0, lean: [Math.floor(r() * 4), 0], gear: [0, 0, 0, 0], wear: {}, born: 0, since: 0, know: 0, heart: 0, glow: 0, mate: 0, ...o };
  if (G) for (let i = 0; i < 12 && [...G.cats, ...(o.near || [])].some(q => alike(q, c)); i++) Object.assign(c, randomCoat(breed, r)); delete c.near;
  c.traits = rollTraits(c, r); c.sex = o.sex || sexFor(c, r()); c.age = o.age ?? (r() < .1 ? 14 + Math.floor(r() * 4) : 1 + Math.floor(r() * 11)); c.lean[1] = (c.lean[0] + 1 + Math.floor(r() * 3)) % 4; c.palate = 1 + Math.floor(r() * 1e6);
  if (o.moved == null && !BREED_LIST[breed].stray) c.moved = 1; return c;
}
/* every way a cat can become yours goes through here, so the Catalogue knows each breed the player ever had. 2: also as a Pedigree. It keeps each coat too, a pattern with a colour, also once the cat has moved away. White patches make no new coat */
function joins(c) { G.cats.push(c); logBreed(G, c); }
const coatKey = c => `${c.breed}:${c.coat.pat}:${c.coat.fur}`, hadCoat = c => !!G.coats[coatKey(c)];
const logBreed = (s, c) => { s.coats[coatKey(c)] = 1; s.dex[c.breed] = Math.max(s.dex[c.breed] || 0, c.ped ? 2 : 1); };
const homeCats = () => G.cats.filter(c => c.where === 'home'), cafeCats = () => G.cats.filter(c => c.where === 'cafe'), catBy = id => G.cats.find(c => c.id === id);
const onHunt = c => !!(G.run && G.run.party.includes(c.id));
const houseRoom = () => HOUSE[G.house.size].cats - homeCats().length, cafeRoom = () => CAFE[G.cafe.size].cats - cafeCats().length;
const anyRoom = () => houseRoom() > 0 || cafeRoom() > 0;

function newGame(now, starters) {
  G = { v: SAVE_V, made: now, last: now, gold: START_GOLD, nextCat: 1, nextItem: 1, cats: [], house: { size: 0, theme: 0, themes: [0], items: [], store: [], boxes: [], fresh: [] }, mess: [], spots: [], food: { basic: 5 }, drink: {}, wash: {}, extra: {}, treat: { pureec: 1 }, toys: [], toysAway: [], uses: 1, brushes: ['basic'], dryer: 0, litter: 4, box5: 1, box9: 1, spray: 0, nip: 0, kibbles: 12, kibbleDay: '', fluff: [], robo: 'circle',
    cafe: { size: 0, menu: 0, work: [], since: now, bank: 0, feeder: 0, debt: 0, rounds: 0, fair: now, seen: now, got: {}, stars: { shift: 0, pet: 0 }, pet: { rounds: 0, best: 0 } }, groom: [], stray: null, strayAt: now + 2.5 * DAY, alley: [], alleyNext: [], alleyLeft: [], lured: 0, moved: {}, given: [], tickets: [], draws: { a: 0, b: 0 }, turns: 0, calendar: { card: 0, round: 0, day: 0, last: 0, seen: 0, from: 0 }, gear: [], wears: [], pals: {}, hunt: { best: {}, cleared: [], miss: {}, bonusDay: 0, bonus: 3, trophies: {}, firsts: {}, speed: 1 }, run: null, show: newShow(), seen: {}, dex: {}, coats: {}, foods: 1, gear4: 1, tut: 0, guide: 0, accidentDay: 0, alerts: { on: false, from: 22, to: 8, day: 0, sent: 0 }, set: { sound: 1, calm: 0, awake: 0, hold: HOLD_TIME, edge: 100, music: 100, voice: 100, fx: 100, buzz: 1, text: 0, plain: 0, contrast: 0, caps: 0 }, news: [], log: [], sale: { day: 0, cats: [] }, stock: { hour: 0, cats: [] }, helpDay: 0, stats: { days: 1, fed: 0, brushed: 0, hunts: 0 } };
  const base = [['sheet', 4.5, 4, 0], ['boxes', 2, 1, 0], ['boxbed', 1, 4, 0], ['litter', 7, 1, 0], ['carton', 7, 4, 6], ['bowls', 7.5, 6, 2]];
  for (const [kind, x, z, turn] of base) addItem(kind, { x, z, turn });
  const b = findItem('bowls'); b.load = [{ id: 'basic', n: 0 }, { id: 'water', n: 0 }];
  for (const c of starters || []) { c.id = G.nextCat++; c.where = 'home'; c.since = now; joins(c); }
  if (G.cats.some(isLong)) G.brushes.push('wide'); if (G.cats.some(c => c.coat.pat === 'skin')) G.brushes.push('cloth');
  return G;
}
/* the parcel at the door: everything in it goes to Storage at once, in front of what was there. fresh: what is new in Storage, until it was placed or looked at. Gives back what came, and how many of each */
function bringIn() { const l = G.house.boxes.splice(0), n = {}; G.house.store.unshift(...l); G.house.fresh = [...l, ...(G.house.fresh || [])]; for (const k of l) n[k] = (n[k] || 0) + 1; return Object.entries(n); }
/* which places in Storage hold something new */
const freshAt = () => { const left = [...(G.house.fresh || [])]; return new Set(G.house.store.flatMap((k, i) => { const j = left.indexOf(k); if (j < 0) return []; left.splice(j, 1); return [i]; })); };
const unfresh = k => { const l = G.house.fresh || [], j = l.indexOf(k); if (j >= 0) l.splice(j, 1); };
const addItem = (kind, at) => { const f = { id: G.nextItem++, kind, x: 0, z: 0, turn: 0, room: 0, ...at }; if (/^litter/.test(kind)) f.use = 0; G.house.items.push(f); return f; };
const findItem = kind => G.house.items.find(f => f.kind === kind);
const note = (t, o = {}) => { G.news.push({ t, at: G.last, ...o }); if (G.news.length > 30) G.news.shift(); };

/* ---------- gold ---------- */
const canPay = n => G.gold >= n;
function pay(n) { if (G.gold < n) return false; G.gold -= n; return true; }
/* what the cafe earns first goes to a vet bill the player could not pay */
function earnCafe(n) { const back = Math.min(G.cafe.debt, n); G.cafe.debt -= back; G.gold += n - back; return n - back; }

/* ---------- food, water, litter ---------- */
const holders = k => G.house.items.flatMap(f => BOWLS[f.kind] ? [{ f, i: 0, ...BOWLS[f.kind] }] : f.kind === 'bowls' ? [{ f, i: 0, k: 'food', max: BOWL }, { f, i: 1, k: 'water', max: BOWLS.waterbowl.max }] : kindIs(f.kind) === 'feeder' ? [{ f, i: 0, k: 'food', max: FEEDER_FOR[levelIs(f.kind)], feeder: 1, many: 1, steady: 1 }] : []).filter(h => !k || h.k === k).map(h => { h.load = (h.f.load ||= [])[h.i] || null; return h; });
/* puts packs in. Returns how many went in, or a reason */
function pourIn(h, id) {
  const water = h.k === 'water', bag = water ? G.drink : G.food, free = water && id === 'water', L = h.f.load[h.i], left = L ? L.n : 0;
  if (left > .05 && L.id !== id) return 'other'; if (left > h.max - (water || h.many ? .5 : .95) && left > .05) return 'full'; if (!free && !(bag[id] > 0)) return 'none';
  let n = water ? h.max : 1; if (h.many) n = Math.min(Math.ceil(h.max - left), bag[id]); if (!free) bag[id] -= water ? 1 : n; h.f.load[h.i] = { id, n: Math.min(h.max, left + n) }; return n;
}
/* a piece with food or water in it may only go to Storage while the cats have another one */
const spare = f => holders().filter(h => h.f === f).every(h => holders(h.k).some(q => q.f !== f));
/* whole packs go back into the bag, and so does a drink that is mostly there */
function emptied(f) { for (const h of holders()) if (h.f === f && h.load) { const L = h.load; if (h.k === 'food') G.food[L.id] = (G.food[L.id] || 0) + Math.floor(L.n + .05); else if (L.id !== 'water' && L.n > h.max * .8) G.drink[L.id] = (G.drink[L.id] || 0) + 1; } }
/* throws away what is in one bowl or feeder. It does not go back to the stock. Returns what it was, or null when it was empty */
function emptyOut(h) { const L = h.f.load?.[h.i]; if (!L || L.n < .05) return null; h.f.load[h.i] = { id: L.id, n: 0 }; return L; }
/* taste: a cat loves one flavour of each type of food, and often can't stand another. It is born with that, whatever its breed */
function tasteOf(c, id) {
  const o = FOODS[id] || DRINKS[id] || TREATS[id], l = o && FLAVOURS[o.ty]; if (!l) return 0; let h = c.palate || 1; for (const q of o.ty) h = Math.imul(h ^ q.charCodeAt(0), 0x5bd1e995) ^ (h >>> 13); h = (h ^ (h >>> 15)) >>> 0;
  const love = h % 3, hate = (h >>> 8) % 10 < 7 ? (love + 1 + ((h >>> 16) & 1)) % 3 : -1, i = l.indexOf(o.v); return i === love ? 1 : i === hate ? -1 : 0;
}
/* the player saw this cat eat it, so the cat's page can remember */
const seenEating = (c, id) => { if (FOODS[id]?.ty || DRINKS[id]?.ty || TREATS[id]) (c.ate ||= {})[FOODS[id]?.ty === 'kibble' ? { chicken: 'basicc', fish: 'basicf', beef: 'basicb' }[FOODS[id].v] : id] = 1; };
/* the bowl a cat goes to: its favourite food first, then the nicer bowl, though every cat has its own idea of nice. A picky cat leaves cheap food until it is hungry */
const bowlScore = (c, h) => tasteOf(c, h.load.id) * 20 + (BOWLS[h.f.kind] ? levelIs(h.f.kind) : 0) + ((Math.imul(c.palate || 1, h.f.id * 2 + 1) >>> 8) % 100) / 45;
function bestBowl(c, k, ok = () => 1) { const picky = k === 'food' && c.traits.includes('picky') && c.food > 20; return holders(k).filter(h => h.load && h.load.n > (k === 'food' ? .08 : .05) && !(picky && FOODS[h.load.id].q < 3) && ok(h)).sort((a, b) => bowlScore(c, b) - bowlScore(c, a))[0] || null; }
const relish = (c, id, k = 1) => { const t = tasteOf(c, id); c.love = Math.max(0, Math.min(100, c.love + k * ((t > 0 ? 3 : t < 0 ? -1 : 0) + (JOY_FOOD[FOODS[id]?.q] || 0)))); }; // k: small meals, small joys
const BOWL_JOY = [0, .2, .5, .9, 1.4], nicer = (c, h, k = 1) => { if (BOWLS[h.f.kind]) c.love = Math.min(100, c.love + k * BOWL_JOY[levelIs(h.f.kind)]); }; // never shown either
function eatOnce(c, when, at) { // one meal from any bowl that has enough. Hungry cats are not picky
  const h = at?.load?.n > .05 ? at : bestBowl(c, 'food'); if (!h) return false; const id = h.load.id, kid = isKitten(c) && !at?.hand; relish(c, id, shareOf(c, FOODS[id].q)); nicer(c, h, shareOf(c, FOODS[id].q));
  const q = FOODS[h.load.id].q, share = shareOf(c, q), big = mealOf(c) * share, m = Math.min(h.slow ? Math.min(.75 * share, big) : big, h.load.n); h.load.n = Math.max(0, h.load.n - m); if (h.load.n < .05) h.load.n = 0;
  c.food = Math.min(100, c.food + 60 * Math.min(1, m / Math.min(big, .75 * share))); c.keep = q; c.badF = 0; logIt('ate', c, when, { f: id }); if (kid && !c.self) { c.self = 1; fun('self', c, when, { i: h.f.id }); } mark(c, 'meals', when, 1); return true;
}
function drinkOnce(c, when, at) { const h = at?.load?.n > .05 ? at : bestBowl(c, 'water'); if (!h) return false; relish(c, h.load.id); nicer(c, h); const q = Math.max(DRINKS[h.load.id].q, h.runs ? 2 : 1); h.load.n = Math.max(0, h.load.n - 1); c.water = 100; c.sip = q; c.badW = 0; logIt('drank', c, when, { f: h.load.id }); mark(c, 'drinks', when, 1); return true; }
/* what the cat got today. Two meals, a drink and one kind of attention make a day of care */
function mark(c, k, when, n = 1) {
  const d = dayKey(when); if (c.day !== d) { c.day = d; c.today = {}; } c.today[k] = (c.today[k] || 0) + n; const t = c.today; if (k === 'meals' || k === 'drinks') learn(c, .02); else if (['pet', 'play', 'brush', 'toy'].includes(k) && !(when - (c.knowT || 0) < 55e3)) { c.knowT = when; learn(c, 1 / CARE_MINUTES); }
  if (!t.done && (t.meals || 0) >= 2 && t.drinks && (t.brush || t.pet || t.play) && c.where === 'home') { t.done = 1; c.care++; c.bond++; } goodDay(c, when);
  return t;
}
/* the box: every grown cat pees at least three times a real day and poops once. A kitten goes far more often: it pees about five times and poops at least twice. A simple box needs fresh litter after five visits, better ones later (LITTER_FOR). A bag fills a box eight times, so a day of litter costs what it always did */
const LITTER_MAX = 5, PEE_EVERY = 7, POO_EVERY = 24, KIT_PEE = 4.8, KIT_POO = 10, LEARNT = 5, SPOTS_MAX = 8, trays = () => G.house.items.filter(f => f.use != null);
/* strays and most adopted cats come untrained. Half the time they go on the floor, until five of those places were wiped and sprayed */
const trained = c => (c.potty ?? LEARNT) >= LEARNT, dirtySpots = () => G.spots.filter(s => !s.dry);
/* a trained cat puts up with a full box while the player is away, and for an hour of play after that. Then some of them go next to it */
const OLD_OK = 1;
function needToGo(c, k) { const out = !trays().length || Math.random() < (trained(c) ? litterOld() && (G.oldFor || 0) > OLD_OK ? .2 : 0 : .5); return { k, out: out && dirtySpots().length < SPOTS_MAX, at: 0 }; }
/* at: where the cat stands, in squares. While nobody looks, any free place will do, and places that were only wiped come first */
function goPotty(c, n, t, at) {
  c.need = null; if (!n.out) { const l = trays(); if (l.length) { const f = at?.f || l.reduce((a, b) => a.use / litterMax(a) < b.use / litterMax(b) ? a : b); f.use = Math.min(litterMax(f) + 3, f.use + 1); } return null; }
  const again = at?.spot || !at && G.spots.find(s => s.dry), s = again || {}; if (!again) { Object.assign(s, at ? { x: at.x, z: at.z } : floorSquare(), { room: 0 }); G.spots.push(s); }
  Object.assign(s, { dry: 0, rub: 0, k: n.k, by: c.id, learn: trained(c) ? 0 : 1 }); logIt(n.k, c, t, trained(c) ? { odd: 1 } : {}); return s;
}
/* somebody goes to the box soon after the player comes in. It is a trip that was coming up anyway, so nobody goes more often for it. Gives back the cat */
const BOX_AGAIN = HR / 2;
function boxVisit(l, now) {
  if (!trays().length || now - (G.boxAt || 0) < BOX_AGAIN) return null; const near = c => Math.max(c.pee || 0, c.poo || 0), c = l.filter(c => trained(c) && !c.need && !c.ill && !c.hurt && near(c) > .25).sort((a, b) => near(b) - near(a))[0]; if (!c) return null;
  G.boxAt = now; const k = (c.poo || 0) >= (c.pee || 0) ? 'poo' : 'pee'; c[k]--; c.need = { k, out: false, at: 0 }; return c;
}
function floorSquare() { const M = HOUSE[G.house.size]; let p; for (let i = 0; i < 30; i++) { p = { x: .8 + Math.random() * (M.w - 2), z: .8 + Math.random() * (M.d - 2) }; if (typeof openAt !== 'function' || openAt(0, Math.floor(p.x), Math.floor(p.z)) && !G.spots.some(s => Math.hypot(s.x - p.x, s.z - p.z) < 1.2)) break; } return p; }
/* spraying a wiped place: nobody goes there again, and the cat that did it learns. Gives back the cat if it learnt something */
function sprayed(s) { G.spray--; G.spots.splice(G.spots.indexOf(s), 1); const c = s.learn && catBy(s.by); if (!c || trained(c)) return null; c.potty = (c.potty || 0) + 1; return c; }
const litterOld = () => { const t = trays(); return !t.length || t.every(f => f.use >= litterMax(f)); };

/* ---------- nice furniture ----------
   Beds, trees and the like get covered in fur, better ones much later. A piece full of fur is no treat for a cat until the player wipes it */
const sheds = f => SHEDS.includes(kindIs(f.kind)), furry = f => (f.fur || 0) >= 1;
const treat = f => furry(f) ? 0 : JOY[levelIs(f.kind)]; // the hidden number
function enjoy(c, f) { const n = treat(f); if (n) c.love = Math.min(100, c.love + n); return n; }
const picked = f => PICKED[levelIs(f.kind)] * (furry(f) ? .4 : 1); // how often cats choose it over another one

/* ---------- brushing ---------- */
const bestBrush = c => c.coat.pat === 'skin' ? 'cloth' : isLong(c) ? 'wide' : 'basic';
function brushCat(c, brush, when) {
  const first = !(c.day === dayKey(when) && c.today.brush); mark(c, 'brush', when); G.stats.brushed++; c.love = Math.min(100, c.love + 8); if (!first) return 0;
  const b = brush === bestBrush(c) ? 1.5 : brush === 'cloth' || c.coat.pat === 'skin' ? .4 : .75, old = c.dirt; if (c.dirt > 1) c.dirt = Math.max(1, c.dirt - b); c.flies = 0; for (const k of ['shed', 'balls']) c[k] = Math.max(0, (c[k] || 0) - .4); /* what is in the brush does not end up on the floor, or in the cat */ return old - c.dirt;
}

/* ---------- mood ---------- */
/* a cat at its happiest: nothing is wrong, and it got what its traits ask for today */
function content(c) {
  if (c.where !== 'home' || c.ill || c.hurt || c.hooked && !nipHigh(c) || fedOf(c) > 1 || wetOf(c) > 1 || coatOf(c) > 2) return false; const t = c.day === dayKey(G.last) ? c.today : {}, T = c.traits;
  if (litterOld()) return false; if (T.includes('playful') && !t.play) return false; if (T.includes('cuddly') && !t.pet) return false; if (T.includes('vain') && coatOf(c) > 1) return false; if (T.includes('independent')) return true; return !!(t.play || t.pet || t.brush);
}
/* the one thing a cat wants most, for its portrait */
const wantOf = c => c.ill || c.hurt ? 'vet' : fedOf(c) > 1 ? 'food' : wetOf(c) > 1 ? 'water' : coatOf(c) > 2 ? 'brush' : c.gloom ? 'gloom' : c.hooked ? 'vet' : c.love < 25 ? 'hand' : '';

/* ---------- friendships ---------- */
const palKey = (a, b) => a < b ? a + '-' + b : b + '-' + a, palOf = (a, b) => G.pals[palKey(a.id, b.id)] ?? 0;
const befriend = (a, b, n) => { const T = [...a.traits, ...b.traits]; if (n > 0) n *= 1 + .5 * T.filter(t => t === 'cuddly' || t === 'motherly').length - .25 * T.filter(t => t === 'independent').length; const p = G.pals[palKey(a.id, b.id)] = cap(palOf(a, b) + n, -50, 100);
  if (p >= 40 && !a.mate && !b.mate && a.sex !== b.sex && !isKitten(a) && !isKitten(b)) { a.mate = b.id; b.mate = a.id; logIt('couple', a, G.last, { o: b.id }); note(`${catName(a)} and ${catName(b)} are a couple now.`, { cat: a.id }); } else if (a.mate === b.id && p < 10) a.mate = b.mate = 0; };

/* ---------- strays that move in ----------
   Out there it had to fight for its place, and it goes on with that in the house. It gets used to the house as it warms up to the player, only a little slower: one step for each good day (goodDay),
   and a missed day takes steps back (loseLove). Its smile takes seven steps, this takes eight to eleven: c.warm counts them. Easy traits need fewer, wary ones more, and those that come with its breed count one and a half times.
   c.edgy is 1 on the day it moves in and 0 once it is at home. The traits also say how much of it shows */
const SETTLE = { least: LOVE_TOP + 1, mid: LOVE_TOP + 2, most: LOVE_TOP + 4 }, EASY = { cuddly: 1, gentle: .5, calm: .5, playful: .5, curious: .5, chatty: .5, motherly: .5, greedy: .5, lazy: .5, shy: -1, territorial: -1, feisty: -1, independent: -1, jealous: -.5, quiet: -.5, picky: -.5 };
const EDGE = { feisty: 1.6, territorial: 1.3, jealous: 1.2, bold: 1.1, calm: .5, cuddly: .8, motherly: .7, gentle: .12, shy: .12 };
const settleSteps = c => { const own = BREED_LIST[c.breed].traits || []; return cap(Math.round((SETTLE.mid - c.traits.reduce((n, t) => n + (EASY[t] || 0) * (own.includes(t) ? 1.5 : 1), 0)) * 2) / 2, SETTLE.least, SETTLE.most); };
const edgeOf = c => c.edgy ? c.edgy * c.traits.reduce((n, t) => n * (EDGE[t] || 1), 1) * (isKitten(c) ? .4 : 1) : 0;
function getUsed(c, n) { if (!c.edgy) return; c.warm = Math.max(0, (c.warm || 0) + n); c.edgy = Math.max(0, 1 - c.warm / settleSteps(c)); if (!c.edgy) { delete c.warm; logIt('settled', c, G.last); note(`${catName(c)} feels at home now, and no longer looks for fights.`, { cat: c.id }); } }
/* a stray that is new here fights more often and hits back more: picks and stands of temper() */
const edgyMood = (c, M) => { const e = edgeOf(c); if (e) { M.picks = Math.max(M.picks, Math.min(1.6, M.picks + e * 1.1)); M.stands = Math.min(1, M.stands + e * .35); } return M; };

/* ---------- time ---------- */
const STEP = HR / 2;
function advanceTo(now) {
  if (now <= G.last) { if (now < G.last - 2 * HR) G.last = now; return; } // a clock set back never undoes anything
  const away = now - G.last > 10 * 60e3; let left = 60 * DAY; if (now - G.last > left) G.last = now - left;
  while (G.last < now) { const to = Math.min(now, G.last + STEP); stepTime(to - G.last, to, away); G.last = to; }
}
function stepTime(ms, t, away) {
  timeOuts(t, away);
  const h = ms / HR, d = ms / DAY, home = homeCats(), soft = G.house.items.filter(sheds), cosy = 1 - .08 * Math.max(0, ...soft.filter(f => !furry(f)).map(f => levelIs(f.kind))); for (const f of soft) f.fur = Math.min(1, (f.fur || 0) + d * home.length / soft.length / FUR_AFTER[levelIs(f.kind)]); for (const c of G.cats) { growUp(c, d); learn(c, d); if (c.hook && !c.hooked) c.hook = Math.max(0, c.hook - d); }
  for (const c of home) {
    const sip = [1, 1, .8, .65][c.sip || 1];
    const baby = isKitten(c), low = n => baby && away ? Math.min(n, BABY_FLOOR) : 0; c.food = Math.max(low(c.food), hungrier(c, h)); c.water = Math.max(low(c.water), c.water - 6 * sip * h); c.low = baby && babyNeed(c) ? c.low || t : 0; c.love = Math.max(0, c.love - (c.traits.includes('independent') ? 1 : c.traits.includes('cuddly') ? 3 : 2) * cosy * h - (c.hooked && !nipHigh(c) ? h : 0)); if (!c.stay && !onHunt(c)) hairs(c, h, t, away);
    const until = c.shine || 0; c.dirt = t < until ? c.dirt : Math.min(6, c.dirt + dirtRate(c) * d * (t < (c.slow || 0) ? .5 : 1)); faded(c, t); condStep(c, h);
    if (baby && away && Math.random() < SELF_FEED(c) * h * .8) { if (c.food < 42) eatOnce(c, t); if (c.water < 45) drinkOnce(c, t); }
    if (!baby && (away || c.quietEat)) { if (c.food < 42) eatOnce(c, t); if (c.water < 45) drinkOnce(c, t); }
    if (!(baby && away) && (fedOf(c) === 3 || wetOf(c) === 3) || coatOf(c) === 4) { c.badH += h * (c.food <= 12 || c.water <= 12 ? 1 : 1); if (c.badH >= 48 && !c.ill) { c.ill = t; loseLove(c, 1.5); note(`${catName(c)} is ill.`, { cat: c.id }); } } else c.badH = Math.max(0, c.badH - h * 2);
    unwind(c, h); goodDay(c, t); if (c.extra && t > c.extra.to) c.extra = null;
    if (c.stay && t >= c.stay.to) { const k = c.stay.at, w = c.stay.wash; c.stay = null; if (k === 'vet') { healed(c); c.badH = 0; c.food = Math.max(c.food, 60); c.water = Math.max(c.water, 60); c.dirt = Math.min(c.dirt, 2.9); note(`${catName(c)} is back from the vet, all well.`, { cat: c.id }); } if (k === 'groom') { c.dirt = 0; delete c.beau; washDone(c, w, t, 7); note(`${catName(c)} is back from the groomer.`, { cat: c.id }); } }
  }
  // litter
  G.oldFor = away || !litterOld() ? 0 : (G.oldFor || 0) + h;
  for (const c of home) {
    const kit = isKitten(c); c.pee = (c.pee ?? Math.random()) + h / (kit ? KIT_PEE : PEE_EVERY); c.poo = (c.poo ?? Math.random()) + h / (kit ? KIT_POO : POO_EVERY); if (c.need) { if (away || (c.need.at += h) > .4) goPotty(c, c.need, t); else continue; }
    for (const [q, k] of [['pee', 'pee'], ['poo', 'poo']]) if (c[q] >= 1 && !c.need) { c[q]--; c.need = needToGo(c, k); if (away) goPotty(c, c.need, t); }
  }
  // once a day: a filthy cat spreads its dirt one step, never past dirty
  const day = dayKey(t); if (G.dayNow !== day) { const was = G.dayNow; G.dayNow = day; if (was) for (const c of home) if (!c.stay && c.gladOn !== was && c.gladOn !== day && dayKey(c.since) !== was && dayKey(c.since) !== day) loseLove(c, [.8, 1.5, 2.5][needOf(c)]); G.stats.days++; for (const c of home) if (coatOf(c) === 4) { const o = home.filter(q => q !== c && coatOf(q) < 3 && q.extra?.id !== 'vita' && !(q.shine > t)); if (o.length) { const q = o[Math.floor(Math.random() * o.length)]; q.dirt = Math.min(3.4, Math.max(q.dirt + 1, [1, 2.05, 3][coatOf(q)])); } } }
  if (away && home.length) { funnyAway(t, h, home); towerAway(t, h, home); }
  if (away && !G.awayMess && home.length && Math.random() < d * .5) { G.awayMess = 1; makeMess(null, home[Math.floor(Math.random() * home.length)], t); }
  // the cafe earns until the till is full, then waits for a visit. What is in the till stays there, also when fewer cats work
  const here = cafeWorkers(); if (here.length) { G.cafe.bank = Math.max(G.cafe.bank, Math.min(cafeCap(), G.cafe.bank + cafeRate() * h)); const eat = cafeCats().length * 1.5 * d; G.cafe.feeder = Math.max(0, G.cafe.feeder - eat); }
  for (const c of cafeCats()) { if (!(t < (c.shine || 0))) c.dirt = Math.min(c.dirt + d * (t < (c.slow || 0) ? .15 : .3), 2.5); faded(c, t); condStep(c, h); c.food = Math.min(100, c.food + (G.cafe.feeder > 0 ? 8 : -2) * h); c.food = Math.max(20, c.food); c.water = Math.max(c.water, 70); c.tired = Math.max(0, (c.tired || 0) - h * .2); if (c.stay && t >= c.stay.to) c.stay = null; }
  if (t > (G.cafe.fair || 0)) cafeMoods(h, t, here);
  // the groomer comes for cats with a subscription
  for (const s of G.groom) { if (!s.next) s.next = nextVisit(s, t); if (t >= s.next) { const c = catBy(s.cat); s.next = nextVisit(s, t + HR); if (c && !c.stay && !onHunt(c) && G.gold >= GROOM_SUB) { G.gold -= GROOM_SUB; if (c.where === 'cafe') { c.dirt = 0; delete c.beau; c.shine = t + 7 * DAY; } else c.stay = { at: 'groom', to: t + 2 * HR }; note(`${catName(c)} went to the groomer.`, { cat: c.id }); } else if (c) note(`The groomer’s visit for ${catName(c)} was skipped.`); } }
  // a new stray about once a week: at the door, or as a new face in the alley
  if (!G.stray && t > G.strayAt) { const tidy = home.length && home.every(c => coatOf(c) < 3 && !c.ill), door = Math.random() < (tidy ? .65 : .35), cat = makeCat(Math.random() < .08 ? oneOf(SHOP_BREEDS, Math.random) : 'mixed', { moved: 0, potty: 0 }); if (door) G.stray = { cat, days: 0, last: 0, place: 'door', since: t }; else { newFace(cat, t); G.strayAt = t + (6 + Math.random() * 3) * DAY; } }
  if (G.stray && !G.stray.friend && t - G.stray.since > 9 * DAY && t - (G.stray.last || 0) > 4 * DAY) { G.stray = null; G.strayAt = t + (4 + Math.random() * 6) * DAY; }
  // a friend from the alley comes to the door. A stray that was never fed makes way, any other cat is waited for
  if (!G.stray || !G.stray.friend && !G.stray.days) { const a = G.alley.find(q => q.at && t >= q.at); if (a) { G.alley = G.alley.filter(q => q !== a); G.stray = { cat: a.cat, days: FEEDS, last: 0, place: 'door', since: t, friend: 1 }; note(`${lookName(a.cat)} from the alley is at your door.`); } }
  G.given = G.given.filter(g => t - g.at < 30 * DAY);
}
const nextVisit = (s, t) => { const d = new Date(t); d.setHours(s.hour, 0, 0, 0); while (d.getDay() !== s.dow || d <= t) d.setDate(d.getDate() + 1); return +d; };

/* ---------- messes: never more than three, and nothing is ever broken ---------- */
const MESSY = ['plant', 'cactus', 'fishbowl', 'tank'];
function makeMess(item, by, t = G.last) { if (G.mess.length >= 3) return null; const l = G.house.items.filter(f => MESSY.includes(f.kind) && f.on == null && !G.mess.some(m => m.item === f.id)), f = item || l[Math.floor(Math.random() * l.length)]; if (!f || G.mess.some(m => m.item === f.id)) return null; const m = { item: f.id, wet: /fish|tank/.test(f.kind), x: f.x + 1, z: f.z + 1, room: f.room || 0, left: 3, by: by?.id }; G.mess.push(m); logIt('mess', by, t, { f: f.kind, i: f.id }); return m; }
function spillFood(h, by) { if (G.mess.length >= 3) return null; const m = { item: 0, food: h.k === 'food', wet: h.k === 'water', x: h.f.x - .9, z: h.f.z + .4, room: h.f.room || 0, left: 3, by: by?.id }; G.mess.push(m); logIt('mess', by, G.last, { f: h.k, i: h.f.id }); if (h.load) h.load.n = Math.max(0, h.load.n - (h.k === 'food' ? .1 : 1)); return m; }

/* ---------- hair and furballs ----------
   Long coats leave tufts of hair on the floor. Every cat that washes itself swallows hair, and now and then a furball comes back up. A brushed cat does both less.
   c.shed and c.balls count up to 1, and then c.due says what is coming. The cat does it where the player can see it (home/brain.js), or by itself after half an hour. Never more than FLUFF lie around, and fewer after a time away */
const FLUFF = { hair: [4, 3], ball: [2, 1] }, SHED_HOURS = { very: 9, long: 13 }, BALL_HOURS = 120, LICKS = 3600;
const brushedToday = (c, t = G.last) => !!(c.day === dayKey(t) && c.today.brush), hairOn = c => c.coat.pat === 'skin' || isKitten(c) ? 0 : { very: 3, long: 2.5 }[BREED_LIST[c.breed].body.coatLen] || 1;
const furHex = c => FURS[c.coat.fur]?.[1] ?? POINTS[c.coat.fur]?.[3] ?? 0xeadcc2;
function dropFluff(c, k, t, at, away = 0) {
  if (G.fluff.filter(q => q.k === k).length >= FLUFF[k][away ? 1 : 0]) return null; const p = at || floorSquare(), q = { k, x: p.x, z: p.z, by: c.id, left: k === 'hair' ? 2 : 1, c: furHex(c), turn: Math.floor(Math.random() * 6) }; G.fluff.push(q); if (k === 'ball') logIt('ball', c, t); return q;
}
/* seconds of washing that the player could watch */
const licked = (c, s) => { c.balls = Math.min(1.2, (c.balls || 0) + s / LICKS * hairOn(c) * (brushedToday(c) ? .5 : 1)); };
function hairs(c, h, t, away) {
  const n = hairOn(c), less = (brushedToday(c, t) ? .4 : 1) * (t < (c.less || 0) ? .3 : 1); if (!n) { c.due = null; return; } if (isLong(c)) c.shed = (c.shed ?? Math.random() * .6) + h / (SHED_HOURS[BREED_LIST[c.breed].body.coatLen] || 13) * less; c.balls = (c.balls ?? Math.random() * .6) + h / BALL_HOURS * n * less * (c.traits.includes('vain') ? 1.5 : 1) * (coatOf(c) > 2 ? 1.5 : 1);
  if (c.due) { if ((c.due.at += h) > .5 || away) { dropFluff(c, c.due.k, t, null, away); c.due = null; } return; }
  for (const [q, k] of [['shed', 'hair'], ['balls', 'ball']]) if (c[q] >= 1) { c[q] = Math.random() * .2; if (away) dropFluff(c, k, t, null, 1); else if (!c.due) c.due = { k, at: 0 }; }
}

/* ---------- catnip ----------
   As with real cats: three of ten feel nothing, and kittens don't either. The others roll, rub and race for a few minutes, are blissful for ten, and then it does nothing for two hours.
   An angry cat stays soft for an hour. c.hook counts what a cat had lately, one off for each day. Too much in a few days, and the cat is hooked: only the vet ends that. It never makes a cat ill */
const CATNIP = { wild: 3 * 60e3, high: 10 * 60e3, soft: HR, rest: 2 * HR, hooked: 4.5, top: 6 };
const nipFeels = c => (Math.imul((c.coat?.seed || 0) + (c.palate || 1) * 31, 0x5bd1e995) >>> 9) % 10 < 7, nipAgo = c => c.nip ? G.last - c.nip : Infinity, nipWild = c => nipAgo(c) < CATNIP.wild, nipHigh = c => nipAgo(c) < CATNIP.high, nipSoft = c => nipAgo(c) < CATNIP.soft;
/* may this cat have some now? '' is yes */
const nipAsk = c => isKitten(c) ? 'kitten' : c.ill || c.hurt ? 'ill' : c.nipNo ? 'never' : nipAgo(c) < CATNIP.rest ? 'rest' : '';
/* a pinch lies on the floor, and up to three cats share it. Only those that like it come, and the hooked ones come first */
const NIP_SHARE = 3, nipWants = c => !nipAsk(c) && nipFeels(c);
/* what one share does. It counts like a pinch of its own. The pinch is paid for when it is dropped */
function giveNip(c, when) {
  if (nipAsk(c)) return ''; if (!nipFeels(c)) { c.nipNo = 1; return 'no'; }
  c.nip = when; c.hook = Math.min(CATNIP.top, (c.hook || 0) + 1); c.love = Math.min(100, c.love + 6); mark(c, 'play', when); if (c.hooked || c.hook < CATNIP.hooked) return 'yes'; c.hooked = when; note(`${catName(c)} is hooked on catnip. The vet can help.`, { cat: c.id }); return 'hooked';
}

/* ---------- accidents: only while the game is open, checked once a day, never in the first week ---------- */
function accidentToday(now) {
  const d = dayKey(now); if (G.accidentDay === d) return null; G.accidentDay = d; if (now - G.made < 7 * DAY) return null; const l = homeCats().filter(c => !c.hurt && !c.ill && !c.stay); if (!l.length) return null;
  const k = l.map(c => c.extra?.id === 'calm' ? 1 : risk(c)), mean = k.reduce((a, b) => a + b, 0) / l.length, p = cap(mean, .5, 2) / 7; if (Math.random() > p) return null; return weighted(l, c => k[l.indexOf(c)]);
}

/* ---------- the cafe ---------- */
const poorly = c => !!(c.ill || c.gloom), cafeWorkers = () => { const n = CAFE[G.cafe.size].work, l = G.cafe.work.map(catBy).filter(c => c && !c.stay && !onHunt(c) && !poorly(c)); return l.slice(0, n); };
/* the bad days at the cafe. Every cat that lives there falls ill on one day in ten, and only the vet helps.
   Work makes a cat gloomy, after three days to a week: traits say how long it lasts, and a breed brings its own traits. c.toil counts the hours at work, c.duty the same without what makes them feel longer:
   a wild kid that nobody stopped, and every hour once the player has not been to the cafe for a day. Those bring the gloom sooner, but never before the third day.
   A cat that rests at the cafe keeps its count. At home it is gone within six hours, and the gloom with it */
const CAFE_ILL = .1, GLOOM = { least: 3, most: 7, mid: 5, kid: 12, alone: 24, lonely: 1.5, home: 6 }, STAMINA = { calm: 1, gentle: 1, bold: 1, cuddly: .5, chatty: .5, playful: .5, motherly: .5, curious: .5, silly: .5, greedy: .5, lazy: .5, quiet: -.5, vain: -.5, picky: -.5, hunter: -.5, climber: -.5, owl: -.5, clumsy: -.5, mischievous: -.5, jealous: -1, territorial: -1, feisty: -1, independent: -1, shy: -1.5 };
const gloomDays = c => cap(GLOOM.mid + c.traits.reduce((n, t) => n + (STAMINA[t] || 0), 0), GLOOM.least, GLOOM.most), gloomNear = c => (c.toil || 0) / (gloomDays(c) * 24), gloomLeft = c => Math.min(1, gloomNear(c)) * GLOOM.home;
const healed = c => { c.ill = c.hurt = c.hooked = c.hook = 0; delete c.caught; }, cafeSeen = t => { G.cafe.seen = Math.max(G.cafe.seen || 0, t); };
/* alone: how long the cats at the cafe have been without the player. Independent ones don't mind */
const cafeAlone = t => (t - Math.max(G.cafe.seen || 0, G.cafe.fair || 0)) / HR > GLOOM.alone;
function cafeMoods(h, t, here) {
  const alone = cafeAlone(t), kind = here.some(c => hasPerk(c, 'motherly')) ? PERK.motherly : 1; for (const c of here) { c.duty = (c.duty || 0) + h; c.toil = (c.toil || 0) + h * kind * (alone && !c.traits.includes('independent') ? GLOOM.lonely : 1); if (c.duty >= GLOOM.least * 24 && gloomNear(c) >= 1) { c.gloom = t; logIt('gloom', c, t); note(`${catName(c)} is gloomy.`, { cat: c.id }); } }
  for (const c of cafeCats()) if (!c.ill && !c.stay && !onHunt(c) && Math.random() < 1 - Math.pow(1 - CAFE_ILL, h / 24)) { c.ill = t; c.caught = 1; logIt('ill', c, t); note(`${catName(c)} is ill.`, { cat: c.id }); }
}
const kidPulled = c => { c.toil = (c.toil || 0) + GLOOM.kid; };
function unwind(c, h) { if (!c.toil && !c.duty && !c.gloom) return; const k = h / GLOOM.home, full = gloomDays(c) * 24; c.toil = Math.min(c.toil || 0, full) - full * k; c.duty = Math.max(0, (c.duty || 0) - full * k); if (c.toil <= 0) { c.toil = c.duty = 0; if (c.gloom) { c.gloom = 0; note(`${catName(c)} is cheerful again.`, { cat: c.id }); } } }
/* the vet for everybody at the cafe at once. What the player can't pay now, the cafe pays back over time */
const cafeIll = () => cafeCats().filter(c => c.ill && !c.stay), cafeGloomy = () => cafeCats().filter(c => c.gloom && !c.ill && !c.stay && !onHunt(c));
/* who could take a free place at work, the freshest first */
const cafeSpare = () => cafeCats().filter(c => !poorly(c) && !c.stay && !onHunt(c) && !cafeWorkers().includes(c)).sort((a, b) => gloomNear(a) - gloomNear(b));
/* a full house and a full cafe: two cats trade places */
function tradeCats(c, d) { if (c.where !== 'cafe' || d.where !== 'home' || [c, d].some(q => q.stay || onHunt(q))) return false; const at = G.cafe.work.indexOf(c.id); c.where = 'home'; d.where = 'cafe'; if (at >= 0) G.cafe.work.splice(at, 1); putToWork(d); return true; }
const cafeHas = k => !!G.cafe.got[k];
/* shifts and petting rounds each have a level. The stars of every round fill the bar to the next one, and each level adds to what the cafe earns by itself, for good */
const LEVEL_TOP = 10, LEVEL_GOLD = 3, starsFor = lv => { let n = 0; for (let i = 1; i < lv; i++) n += 3 + 3 * i; return n; }; // 6 stars for level 2, 9 more for level 3, and so on
function cafeLevel(kind, stars = G.cafe.stars[kind]) { let lv = 1; while (lv < LEVEL_TOP && stars >= starsFor(lv + 1)) lv++; const top = lv === LEVEL_TOP, from = starsFor(lv); return { lv, top, have: stars - from, need: top ? 0 : starsFor(lv + 1) - from, gold: (lv - 1) * LEVEL_GOLD }; }
function addStars(kind, n) { const a = cafeLevel(kind); G.cafe.stars[kind] += n; return cafeLevel(kind).lv - a.lv; }
/* the first cafe gives 100g an hour with nobody special in it. Good company, full bowls, a better menu, the sign and both levels add to that */
const cafeBase = () => CAFE[G.cafe.size].g + MENU_UP[G.cafe.menu].g + (cafeHas('sign') ? 8 : 0) + cafeLevel('shift').gold + cafeLevel('pet').gold;
function cafeRate() { const w = cafeWorkers(); if (!w.length) return 0; const nice = w.filter(c => c.traits.some(t => ['cuddly', 'gentle', 'calm'].includes(t))).length / w.length, fed = cafeCats().length ? G.cafe.feeder > 0 : true; return cafeBase() * (1 + .1 * nice) * (fed ? 1 : .8); }
const cafeHours = () => cafeHas('till') ? 24 : 8, cafeCap = () => cafeHours() * cafeRate(), tireAt = () => cafeHas('climb') ? .06 : .12; // how much a minute of a shift tires a cat
/* k: 'size', 'menu' or a key of CAFE_UPS. why not: a word for what is missing, or nothing */
const cafePrice = k => k === 'size' ? CAFE[G.cafe.size + 1]?.p : k === 'menu' ? MENU_UP[G.cafe.menu + 1]?.p : cafeHas(k) ? undefined : CAFE_UPS[k].p;
const cafeLock = k => { const u = CAFE_UPS[k]; return !u || cafeHas(k) ? '' : u.size > G.cafe.size ? `Needs the ${CAFE[u.size].cats}-cat cafe` : u.after && !cafeHas(u.after) ? CAFE_UPS[u.after].n : ''; };
function buyCafe(k) { const p = cafePrice(k); if (p == null || cafeLock(k) || !pay(p)) return false; if (k === 'size') { G.cafe.size++; for (const c of cafeCats()) putToWork(c); } else if (k === 'menu') G.cafe.menu++; else G.cafe.got[k] = 1; return true; }

/* ---------- petting rounds: five visitors, one minute ----------
   each asks for a kind of cat. Then hold the hand on a spot: the purr grows, fastest on the favourite spot, and it has to stop in the green before the tail flicks */
const PET_TIME = 60, PET_VISITORS = 5, PET_SPOTS = ['Cheeks', 'Back', 'Tummy'], PET_STARS = [40, 65, 85], petStars = n => PET_STARS.filter(q => n >= q).length;
const NATURE = { calm: 'calm', lazy: 'calm', quiet: 'calm', gentle: 'calm', playful: 'playful', silly: 'playful', mischievous: 'playful', hunter: 'playful', clumsy: 'playful', cuddly: 'cuddly', motherly: 'cuddly', jealous: 'cuddly', chatty: 'cuddly', bold: 'bold', feisty: 'bold', territorial: 'bold', greedy: 'bold', curious: 'curious', clever: 'curious', climber: 'curious' };
/* what a cat is like, in two words: its nature comes from its first trait that says something */
const petWords = c => [NATURE[c.traits.find(t => NATURE[t])] || 'shy', c.coat.pat === 'skin' ? 'bald' : isLong(c) ? 'fluffy' : 'short-haired'];
const petFits = (c, wish) => petWords(c).every((w, i) => w === wish[i]);
/* cheeks, back, tummy: 2 loves it, 1 likes it, 0 not there. The same for good for each cat, so it pays to know them */
const petTaste = c => { const n = ((c.coat.seed || 0) * 13 + c.id * 97) % 100; return n < 45 ? [2, 1, 0] : n < 85 ? [1, 2, 0] : [1, 0, 2]; };
/* three cats to choose from. The wish fits at least one of them */
function newVisitor(cats, last, r = Math.random) { const l = cats.filter(c => c !== last || cats.length < 4), out = []; while (l.length && out.length < 3) out.push(l.splice(Math.floor(r() * l.length), 1)[0]); return { cats: out, wish: petWords(out[Math.floor(r() * out.length)]) }; }
/* v: how far the purr is, z to z + w: the green. n: how many visitors came before, which makes the green smaller */
function newStroke(c, n, r = Math.random) { const w = .19 - n * .015; return { v: 0, w, z: .92 - w, k: .85 + r() * .3, cross: 0, end: '', taste: petTaste(c), words: petWords(c), treat: 0 }; }
const petPace = (S, tool) => tool === 'brush' ? S.words[1] === 'fluffy' ? 1.3 : .85 : tool === 'feather' ? ['playful', 'curious', 'bold'].includes(S.words[0]) ? 1.3 : .85 : 1;
function petTreat(S) { if (S.treat || S.end) return false; S.treat = 1; S.w += .07; S.z -= .07; return true; } // one each: the cat is in a better mood, so the green is wider
/* spot: which one is stroked now, or -1 */
function strokeStep(S, dt, spot, tool) {
  if (S.end) return S; if (spot < 0) { S.v = Math.max(0, S.v - .05 * dt); return S; } const like = S.taste[spot];
  if (!like) { S.cross += dt; S.v = Math.max(0, S.v - .12 * dt); if (S.cross > 1.1) S.end = 'flick'; return S; }
  S.v += dt * (like > 1 ? .155 : .1) * S.k * petPace(S, tool); if (S.v >= 1) { S.v = 1; S.end = 'flick'; } S.spot = spot; return S;
}
/* the hand lifts: in the green is best, in the red just in time, and before that nothing happens yet */
function strokeStop(S) { if (!S.end && S.v >= S.z) S.end = S.v <= S.z + S.w ? 'great' : 'late'; return S.end; }
const petPoints = (S, fits) => (fits ? 4 : 1) + (S.end === 'flick' ? 1 : (S.end === 'great' ? 12 : 6) + (S.taste[S.spot] > 1 ? 4 : 2));
/* full marks (100) pay 60g in the corner and 120g in the garden, and each tool adds its tip */
const petTips = () => Object.keys(CAFE_UPS).reduce((n, k) => n + (CAFE_UPS[k].tip && cafeHas(k) ? CAFE_UPS[k].tip : 0), 0), petGold = n => Math.round(((G.cafe.size > 3 ? 120 : 60) + petTips()) * n / 100);
function petDone(score, more = 0) { const g = petGold(score + more), /* more: what the cuddly cats bring on top */ st = petStars(score), P = G.cafe.pet, best = P.best; earnCafe(g); P.rounds++; P.best = Math.max(P.best, g); G.stats.petting = (G.stats.petting || 0) + 1; return { gold: g, stars: st, best, up: addStars('pet', st) }; }
function collectCafe() { const n = Math.floor(G.cafe.bank); G.cafe.bank -= n; return n ? earnCafe(n) : 0; }

/* ---------- vet, groomer ---------- */
const vetPrice = c => (c.ill ? VET_ILL : c.hurt ? VET_HURT : 0) + (c.hooked ? VET_NIP : 0), vetHours = c => c.ill ? 3 : c.hooked ? 2 : 1.5;
/* what is wrong with a cat, in a word or two */
const ailing = c => [c.ill ? 'Ill' : c.hurt ? 'Hurt' : '', c.hooked ? (c.ill || c.hurt ? 'hooked on catnip' : 'Hooked on catnip') : ''].filter(Boolean).join(' and ');
function toVet(c, now) { const p = vetPrice(c); if (!p || c.stay) return false; if (!pay(p)) { const got = G.gold; G.gold = 0; G.cafe.debt += p - got; } if (c.where === 'cafe') healed(c); else c.stay = { at: 'vet', to: now + vetHours(c) * HR }; return true; }
/* wash: a bottle the groomer adds for a small fee */
function groomNow(c, now, wash) { if (c.stay || !pay(GROOM + (wash ? WASH_FEE : 0))) return false; if (c.where === 'cafe') { c.dirt = 0; delete c.beau; washDone(c, wash, now, 7); return true; } c.stay = { at: 'groom', to: now + 1.5 * HR }; if (wash) c.stay.wash = wash; return true; }

/* ---------- help for a player with nothing left ---------- */
function freeHelp(now) { if (G.gold >= 10 || Object.values(G.food).some(n => n > 0) || G.helpDay === dayKey(now)) return 0; G.helpDay = dayKey(now); const n = Math.max(1, G.cats.length); G.food.basic = (G.food.basic || 0) + n; if (litterOld() && G.litter < 1) G.litter += 4; return n; }

/* ---------- strays ---------- */
function feedStray(now) { const s = G.stray; if (!s || dayKey(s.last || 0) === dayKey(now) || !(G.food.basic > 0 || Object.values(G.food).some(n => n > 0))) return false; const k = G.food.basic > 0 ? 'basic' : Object.keys(G.food).find(q => G.food[q] > 0); G.food[k]--; s.last = now; s.days++; return true; }
const strayReady = () => G.stray && G.stray.days >= 3;
function takeStray(now, where) { const s = G.stray; if (!strayReady()) return null; const c = s.cat; c.moved = c.since = now; c.edgy = 1; learn(c, .3); c.where = where; c.food = 60; c.water = 60; c.dirt = 3; joins(c); if (c.breed !== 'mixed' && isLong(c) && !G.brushes.includes('wide')) G.brushes.push('wide'); G.strayAt = s.friend ? Math.max(G.strayAt, now + 2 * DAY) : now + (6 + Math.random() * 3) * DAY; G.stray = null; if (where === 'cafe') putToWork(c); return c; }

/* ---------- the cat alley: two regulars, two new strays, and food held out on a hand ----------
   a regular (reg) has its own round to make: it is never friendly from the start, the bar is harder, and it takes one meal more */
const mealsFor = a => FEEDS + (a.reg ? 1 : 0);
const FEEDS = 3, FULL = HR, ALLEY_CATS = 4, REGULARS = 2, WARY = [ // how hard a cat is to feed: how wide the zone is, how fast it moves, how fast trust runs out
  { n: 'Friendly', w: .31, v: .2, drain: .11, odds: 5 }, { n: 'Careful', w: .275, v: .26, drain: .125, odds: 4 }, { n: 'Very shy', w: .265, v: .3, drain: .13, odds: 2 }];
const waryFor = cat => cat.breed !== 'mixed' || cat.traits.includes('shy') ? 2 : cat.traits.includes('bold') || cat.traits.includes('greedy') ? 0 : weighted([0, 1, 2], i => WARY[i].odds, Math.random);
const alleyCat = (cat, t, reg = 0) => ({ cat, reg, fed: 0, last: 0, at: 0, scared: 0, since: t, from: t, wary: Math.max(reg, waryFor(cat)) });
/* how many days a cat waits for food before it looks for another place: a new one, a regular, one that ate from your hand, and one that needs only one more meal */
const STRAY_DAYS = { new: 2, reg: 4, fed: 5, near: 7 }, leavesAt = a => a.at ? Infinity : a.from + STRAY_DAYS[a.fed ? mealsFor(a) - a.fed < 2 ? 'near' : 'fed' : a.reg ? 'reg' : 'new'] * DAY;
/* a stray that knows you is hungry again. Going to the alley clears it until the next meal. be: the player lets this one be */
const alleyCalls = t => G.alley.some(a => a.fed && !a.be && a.told !== a.last && hungry(a, t) && t < leavesAt(a)), alleySeen = t => G.alley.forEach(a => { if (hungry(a, t)) a.told = a.last; });
/* a new stray takes the place of the new one that was here longest and never ate from your hand */
function newFace(cat, t) { const old = G.alley.filter(a => !a.fed && !a.reg).sort((a, b) => a.since - b.since)[0]; if (G.alley.length >= ALLEY_CATS) { if (!old) return; G.alley = G.alley.filter(a => a !== old); } G.alley.push(alleyCat(cat, t)); }
function fillAlley(t) {
  /* who got too hungry has left. The next one comes a few hours after that */
  G.alley = G.alley.filter(a => { const l = leavesAt(a); if (t < l) return true; G.alleyLeft = [...G.alleyLeft, lookName(a.cat)].slice(-ALLEY_CATS); G.alleyNext.push(l + (2 + Math.random() * 4) * HR); return false; }); G.alleyNext = G.alleyNext.filter(q => q > t).sort((a, b) => a - b).slice(0, ALLEY_CATS - 2);
  /* an older save can have more cats. Those that ate from your hand all stay until they are won over, the others make room */
  const n = [0, 1].map(r => G.alley.filter(a => a.fed && !a.reg === !r).length); G.alley = G.alley.filter(a => { if (a.fed) return true; const r = a.reg ? 1 : 0; if (n[0] + n[1] >= ALLEY_CATS || n[r] >= (r ? REGULARS : ALLEY_CATS - REGULARS)) return false; n[r]++; return true; });
  while (G.alley.length + G.alleyNext.length < ALLEY_CATS) { let c, n = 0; do c = makeCat('mixed', { moved: 0, potty: 0, age: Math.random() < .2 ? .5 : 1 + Math.floor(Math.random() * 12) }); while (G.alley.some(a => alike(a.cat, c)) && n++ < 20); G.alley.push(alleyCat(c, t, G.alley.filter(a => a.reg).length < REGULARS ? 1 : 0)); }
  if (!G.alley.some(a => a.wary === 0)) { const a = G.alley.find(a => !a.reg && !a.fed && a.cat.breed === 'mixed'); if (a) a.wary = 0; } return G.alley;
}
const cheapest = () => [...Object.keys(FOODS).sort((a, b) => FOODS[a].p - FOODS[b].p), ...Object.keys(G.food)].find(k => G.food[k] > 0);
const hungry = (a, t) => !a.at && t - (a.last || 0) >= FULL && t >= (a.scared || 0);
/* who walks up: cats that know your hand come more often, shy ones less. Now and then nobody does. seen: cats that still hide don't come */
function whoComes(t, r = Math.random, seen = () => true) { const l = G.alley.filter(a => hungry(a, t) && !a.be && seen(a)); return l.length && r() > .1 ? weighted(l, a => (3 - a.wary) * (a.fed ? 3 : 1), r) : null; }
/* while one walks up, another hungry one may push in front of it, a bold one sooner than a shy one. The meal is for the cat that gets to the hand */
function whoCutsIn(first, t, r = Math.random, seen = () => true) { const l = G.alley.filter(a => a !== first && !a.be && hungry(a, t) && seen(a)); return l.length && r() < .2 ? weighted(l, a => 3 - a.wary, r) : null; }
function ateFromHand(a, t) { const k = cheapest(); if (!k || !hungry(a, t)) return false; G.food[k]--; a.fed++; a.last = a.from = t; if (a.fed >= mealsFor(a)) a.at = t + (1 + Math.random() * 2) * HR; return true; }
const ranOff = (a, t) => { a.scared = t + 5 * 60e3; };
/* what makes a cat a challenge: a nervous one loses trust faster, a picky one wants a smaller zone, and the shyest regulars are both. It is part of the cat and never changes. Friendly cats stay easy */
const LURE_KIND = { '': { n: '', drain: 1, w: 1 }, nervous: { n: 'nervous', drain: 1.5, w: 1, t: 'It is nervous: its trust drains fast.' }, picky: { n: 'picky', drain: 1, w: .87, t: 'It is picky: the green zone is small.' }, both: { n: 'nervous and picky', drain: 1.25, w: .92, t: 'It is nervous and picky. That makes it hard to win over.' } };
const lureKind = a => !a.wary ? '' : a.reg && a.wary > 1 ? 'both' : ['nervous', 'picky', a.wary > 1 ? 'nervous' : ''][((a.cat.coat?.seed || 0) + a.cat.id) % 3 | 0] || '';
/* who can be seen right away when the player comes into the alley: one or two cats, a hungry one first, and one that knows your hand before others. The others hide */
function inTheOpen(t, r = Math.random) { const s = a => (hungry(a, t) && !a.be ? 4 : 0) + (a.fed ? 1 : 0) + (G.lured ? r() * 2 : 3 - a.wary - a.reg * 3); return G.alley.map(a => [s(a), a]).sort((a, b) => b[0] - a[0]).slice(0, r() < .5 ? 1 : 2).map(q => q[1]); }
/* the bar. The hand drifts to the left and every tap pushes it to the right. The zone wanders at changing speeds. Trust starts at nothing, grows inside the zone and runs out beside it.
   Once it began to grow (LURE_GO) it must not run out again, and a cat does not wait for ever for it to begin (LURE_WAIT seconds) */
const LURE_GO = .1, LURE_WAIT = 9, LURE_FILL = 7;
const newLure = (wary, reg = 0, kind = '') => ({ wary, reg, kind, w: WARY[wary].w * (reg ? .96 : 1) * LURE_KIND[kind].w, x: .4, v: 0, z: .4, zv: 0, zg: 0, turn: 1, trust: 0, begun: 0, t: 0, calm: 1.2, on: true, end: '' });
const lureTap = L => { if (!L.end) L.v = .42; };
function lureStep(L, dt, r = Math.random) {
  const K = WARY[L.wary], v = K.v * (L.reg ? 1.05 : 1), drain = K.drain * (L.reg ? 1.05 : 1) * LURE_KIND[L.kind || ''].drain; for (let left = Math.min(dt, .25); left > 1e-6 && !L.end; left -= 1 / 120) {
    const h = Math.min(left, 1 / 120); L.t += h; L.v = Math.max(-.5, L.v - 1.05 * h); L.x += L.v * h; if (L.x < 0) { L.x = 0; L.v = Math.max(0, L.v); } if (L.x > 1) { L.x = 1; L.v = Math.min(0, L.v); }
    const lo = L.w / 2, hi = 1 - L.w / 2; if (L.t > L.calm) { if ((L.turn -= h) < 0) { L.turn = .7 + r() * 1.5; const s = L.z < lo + .08 ? 1 : L.z > hi - .08 ? -1 : r() < .5 ? -1 : 1; L.zg = s * v * (.25 + r() * 1.05); } L.zv += (L.zg - L.zv) * Math.min(1, h * 4); L.z += L.zv * h; if (L.z < lo || L.z > hi) { L.z = Math.max(lo, Math.min(hi, L.z)); L.zv = 0; L.zg *= -1; } }
    L.on = Math.abs(L.x - L.z) <= L.w / 2; if (L.on) L.trust += h / LURE_FILL; else if (L.t > L.calm) L.trust = Math.max(0, L.trust - drain * h); if (L.trust >= LURE_GO) L.begun = 1; if (L.trust >= 1) L.end = 'fed'; else if (L.trust <= 0 && L.begun) L.end = 'ran'; else if (!L.begun && L.t > L.calm + LURE_WAIT) L.end = 'late';
  } return L;
}
/* a cat that can't work makes way for one that can */
const putToWork = c => { if (G.cafe.work.includes(c.id)) return; if (G.cafe.work.length >= CAFE[G.cafe.size].work) { const i = G.cafe.work.findIndex(q => { const o = catBy(q); return !o || poorly(o); }); if (i < 0 || poorly(c)) return; G.cafe.work.splice(i, 1); } G.cafe.work.push(c.id); };
function moveCat(c, where) { if (c.where === where || onHunt(c) || c.stay) return false; if (where === 'home' ? houseRoom() < 1 : cafeRoom() < 1) return false; c.where = where; G.cafe.work = G.cafe.work.filter(i => i !== c.id); if (where === 'cafe') putToWork(c); return true; }

/* ---------- the adoption center: three cats, new ones every hour ---------- */
const adoptPrice = c => ADOPT_PRICE[Math.min(3, BREED_LIST[c.breed].rare + (c.eye2 || c.coat.pat === 'point' && BREED_LIST[c.breed].rules.kinds.length > 1 ? 1 : 0))];
/* about one in three cats at the center already has a name. Somebody looked after those: half of the grown ones are potty trained. That is told on the card, and costs nothing more */
const CAT_NAMES = 'Biscuit Pepper Miso Olive Pickle Mochi Ziggy Clover Noodle Waffle Juniper Bean Tofu Maple Pebble Figgy Sesame Dumpling Poppy Button Cricket Nutmeg Pumpkin Toast Sprout Marble Hazel Domino Acorn Peanut Truffle Willow Ginger Basil Muffin Cocoa Kiwi Pixel Taco Moss'.split(' ');
/* every other hour the center has nothing but kittens: the even hours on the player's own clock. The rest of the time a kitten is a matter of luck */
const kittenHour = now => new Date(Math.floor(now / HR) * HR).getHours() % 2 === 0;
function adoptStock(now) {
  const h = Math.floor(now / HR); if (G.stock.hour === h) return G.stock.cats; G.stock.hour = h; const r = seeded(h * 7919 + G.made % 100000), out = [], kits = kittenHour(now);
  while (out.length < 3) { const b = weighted(SHOP_BREEDS, k => [6, 4, 1.6][BREED_LIST[k].rare], r); if (out.some(c => c.breed === b)) continue; const c = makeCat(b, { near: out, food: 80, know: .3, potty: 0, ...(r() < .12 || kits ? { age: kittenAge(r) } : {}) }, r); c.price = adoptPrice(c); if (r() < .35) { const n = oneOf(CAT_NAMES, r); if (![...G.cats, ...out].some(q => q.name === n)) { c.name = n; if (r() < .5 && !isKitten(c)) c.potty = LEARNT; } } out.push(c); }
  return G.stock.cats = out;
}
/* the pet shop: ten cats a day, new at midnight, for three to five times what the center asks. Two of a breed never have the same known traits.
   The shopkeeper knows three traits, the cat's own one among them. One stays a secret.
   Two of the ten are kittens. One of the ten is a Pedigree: a cat with papers and more points than its breed has. Singapuras have papers more often than others */
const PED_PRICE = 1.8;
function saleCats(now) {
  const d = dayKey(now); if (G.sale.day === d) return G.sale.cats; G.sale.day = d; const r = seeded(d * 31 + G.made % 99991), out = [], key = c => c.breed + [...c.traits.slice(0, 3)].sort(), star = Math.floor(r() * 10), one = Math.floor(r() * 10), two = (one + 1 + Math.floor(r() * 9)) % 10;
  while (out.length < 10) { const kit = out.length === one || out.length === two, ped = out.length === star, c = makeCat(ped ? weighted(SHOP_BREEDS, k => k === 'singapura' ? 8 : 1, r) : oneOf(SHOP_BREEDS, r), { near: out, food: 85, know: .6, ...(kit ? { age: kittenAge(r) } : {}) }, r), [a, b, e, own] = c.traits; c.traits = [a, own, b, e]; if (out.some(q => key(q) === key(c))) continue; if (ped) c.ped = papers(c.breed, r); c.price = Math.round(adoptPrice(c) * (kit ? 4 + r() : 3 + r() * 2) * (ped ? PED_PRICE : 1) / 50) * 50; out.push(c); }
  return G.sale.cats = out;
}
function adopt(c, where, now) { if (![...G.stock.cats, ...G.sale.cats].includes(c)) return false; if (where === 'home' ? houseRoom() < 1 : cafeRoom() < 1) return false; if (!pay(c.price)) return false; G.stock.cats = G.stock.cats.filter(q => q !== c); G.sale.cats = G.sale.cats.filter(q => q !== c); delete c.price; if (c.name && G.cats.some(q => q.name.toLowerCase() === c.name.toLowerCase())) c.name = ''; c.since = now; c.where = where; c.moved = 1; joins(c); if (isLong(c) && !G.brushes.includes('wide') && G.cats.length <= 3) G.brushes.push('wide'); if (c.coat.pat === 'skin' && !G.brushes.includes('cloth')) G.brushes.push('cloth'); if (where === 'cafe') putToWork(c); return true; }
const canGive = c => G.cats.length < 2 ? 'This is your last cat.' : onHunt(c) ? 'Out on a hunt.' : c.stay ? 'Not at home right now.' : c.ill || c.hurt ? 'The vet has to see it first.' : '';
function giveAway(c, now) { if (canGive(c)) return false; bareGear(c); for (const k in c.wear) { const w = G.wears.find(q => q.id === c.wear[k]); if (w) w.on = 0; } c.wear = {}; const m = catBy(c.mate); if (m) m.mate = 0; c.mate = 0; G.cats = G.cats.filter(q => q !== c); G.cafe.work = G.cafe.work.filter(i => i !== c.id); G.groom = G.groom.filter(s => s.cat !== c.id); G.given.push({ cat: c, at: now }); return true; }
const canReturn = (g, now) => now - g.at < 7 * DAY;
function takeBack(g, where, now) { if (!canReturn(g, now) || (where === 'home' ? houseRoom() < 1 : cafeRoom() < 1)) return false; G.given = G.given.filter(q => q !== g); g.cat.where = where; g.cat.food = g.cat.water = 80; joins(g.cat); if (where === 'cafe') putToWork(g.cat); return true; }

/* ---------- the capsule arcade ---------- */
const JUNK = [{ n: 'Three food packs and a bottle of milk', art: 'pack', give() { G.food.basic = (G.food.basic || 0) + 3; G.drink.milk = (G.drink.milk || 0) + 1; } }, { n: 'Two packs of rich chicken kibble', art: 'food', give() { G.food.rich = (G.food.rich || 0) + 2; } }, { n: 'Tuna', art: 'tuna', give() { G.food.tuna = (G.food.tuna || 0) + 2; } }, { n: 'Two bottles of cat milk', art: 'milk', give() { G.drink.milk = (G.drink.milk || 0) + 2; } }, { n: 'Two bags of litter', art: 'litter', give() { G.litter += 2 * CARE.litter.x; } }, { n: 'Five pinches of catnip', art: 'nip', give() { G.nip = (G.nip || 0) + CARE.nip.x; } }, { n: 'Three tubes of puree', art: 'puree_y', give() { for (const k in TREATS) if (TREATS[k].ty === 'puree') G.treat[k] = (G.treat[k] || 0) + 1; } }];
const wearIds = t => Object.keys(WEARS).filter(k => WEARS[k].tier === t);
/* the machines swap their cats every Monday. What counts toward the sure prize belongs to the machine, so it carries over */
const weekOf = now => { const d = new Date(now); return Math.floor((Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) + 3) / 7); }, weekEnds = now => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 7 - (d.getDay() + 6) % 7); return +d; };
const machinesNow = now => MACHINES.map(m => { const [cat, wear] = m.sets[(weekOf(now) + 1) % m.sets.length]; return { ...m, cat, wear }; });
/* a machine as it was when a prize was won: the two things to choose from stay the same, also when the week is over */
const machineFor = p => { const m = MACHINES.find(m => m.id === p.m) || MACHINES[0], [cat, wear] = p.of || m.sets.find(s => s.includes(p.id)) || m.sets[0]; return { ...m, cat, wear }; };
const daysLeft = (now, end) => Math.max(1, Math.round((end - now) / DAY + .49));
/* one draw. After 50 without a big prize, the next one is a ticket to choose with */
function draw(m, r = Math.random) {
  if (G.draws[m.id] >= SURE) { G.draws[m.id] = 0; return { star: 3, choose: 1, m: m.id, of: [m.cat, m.wear] }; }
  const q = r(); if (q < .03) { G.draws[m.id] = 0; return { star: 3, m: m.id, of: [m.cat, m.wear], id: r() < .5 ? m.cat : m.wear }; }
  G.draws[m.id]++; if (q < .2) { const id = oneOf(wearIds(r() < .2 ? 2 : 1), r); addWear(id); return { star: 2, id }; }
  // One fifth of the common tier goes to unowned plushies. Grant now so a five-draw can't repeat one.
  if (q < .36) {
    const available = Object.keys(PLUSHIES).filter(k => !G.toys.includes(k));
    if (available.length) {
      const toy = oneOf(available, r);
      G.toys.push(toy);
      return { star: 1, toy, n: TOYS[toy].n, art: TOYS[toy].art };
    }
  }
  const j = oneOf(JUNK, r); j.give(); return { star: 1, n: j.n, art: j.art };
}
const addWear = (key, on = 0) => { const w = { id: G.nextItem++, key, on }; G.wears.push(w); return w; };
const addGear = g => { g.id = G.nextItem++; g.on = 0; G.gear.push(g); return g; };
const hasPrize = id => WEARS[id] ? G.wears.some(w => w.key === id) : G.cats.some(c => c.breed === id) || G.tickets.includes(id);
function takePrize(id) { if (WEARS[id]) addWear(id); else G.tickets.push(id); }
function redeem(breed, where, now) { const i = G.tickets.indexOf(breed); if (i < 0 || (where === 'home' ? houseRoom() < 1 : cafeRoom() < 1)) return null; G.tickets.splice(i, 1); const c = makeCat(breed, { where, since: now, ped: papers(breed) }); joins(c); if (where === 'cafe') putToWork(c); return c; }

/* ---------- what cats wear ---------- */
const COVERS = { onesie: ['Neck', 'Back', 'Paws'], apron: ['Neck', 'Back', 'Paws'], coat: ['Neck', 'Back'] }; // what goes on the body covers other places. Under a coat the paws stay free, for boots
const placeOf = key => WEARS[key].k, clash = (a, b) => a === b || PLACES[a] === PLACES[b] && PLACES[a] !== 'Neck' || !!COVERS[a]?.includes(PLACES[b]) || !!COVERS[b]?.includes(PLACES[a]); // two kinds that can’t be worn together
const tryKeys = (l, key) => [...l.filter(q => !clash(placeOf(q), placeOf(key))), key]; // what a cat has on after it tries on one more piece in the shop
function putOn(c, w) { // one piece dresses one cat, and each place holds one piece
  if (w.on) { const o = catBy(w.on); if (o) for (const k in o.wear) if (o.wear[k] === w.id) delete o.wear[k]; } const k = placeOf(w.key), drop = q => { const o = G.wears.find(x => x.id === c.wear[q]); if (o) o.on = 0; delete c.wear[q]; };
  drop(k); for (const q of Object.keys(c.wear)) if (clash(k, q)) drop(q); c.wear[k] = w.id; w.on = c.id;
}
function takeOff(c, k) { const w = G.wears.find(q => q.id === c.wear[k]); if (w) w.on = 0; delete c.wear[k]; }
/* the hunt gear of a cat: one piece for each slot, and a piece fits only its own slot */
const gearOf = (c, slot) => c.gear[slot] ? G?.gear.find(g => g.id === c.gear[slot]) : undefined, gearsOf = c => GEAR_SLOTS.map((_, i) => gearOf(c, i)).filter(Boolean);
function setGear(c, slot, g) { if (g && g.slot !== slot) return false; const o = gearOf(c, slot); if (o) o.on = 0; c.gear[slot] = 0; if (!g) return true; if (g.on) { const q = catBy(g.on); if (q) q.gear = q.gear.map(i => i === g.id ? 0 : i); } g.on = c.id; delete g.trash; c.gear[slot] = g.id; return true; }
function bareGear(c) { GEAR_SLOTS.forEach((_, i) => setGear(c, i, null)); }
/* all lines a cat wears, added up for each stat */
const gearSum = c => { const o = { atk: 0, hp: 0, skill: 0, hit: 0, charge: 0 }; for (const g of gearsOf(c)) for (const [k, n] of g.rolls) o[k] += n; return o; };
/* a mark on a piece: 'lock' keeps it from being sold, 'trash' puts it with what is sold in one go, nothing takes the mark off. A piece has one mark at most. What is locked has to be unlocked before it can be trash, and what a cat wears is no trash */
function markGear(l, m) { let n = 0; for (const g of l) { if (m === 'trash' && (g.lock || g.on)) continue; delete g.lock; delete g.trash; if (m) g[m] = 1; n++; } return n; }
const canSell = g => !g.on && !g.lock, trashGear = () => G.gear.filter(g => g.trash && canSell(g));
/* sells spare pieces. What a cat wears and what is locked stays */
function sellGear(l) { const s = l.filter(g => canSell(g) && G.gear.includes(g)), n = s.reduce((a, g) => a + sellPrice(g), 0); G.gear = G.gear.filter(g => !s.includes(g)); G.gold += n; return n; }
const wornKeys = c => c.tryOn || Object.values(c.wear).map(i => G.wears.find(w => w.id === i)?.key).filter(Boolean);

/* ---------- hunts: levels, stats, score, pay ---------- */
/* runs needed for each level: 5 at level 5, 13 at 10, 24 at 15 and 90 at 30 */
const RUNS = (() => { const k = [[1, 0], [5, 5], [10, 13], [15, 24], [30, 90]], out = [0, 0]; for (let l = 2; l <= 30; l++) { const j = k.findIndex(q => q[0] >= l), [a, x] = k[j - 1], [b, y] = k[j], t = (l - a) / (b - a); out[l] = x + (y - x) * (l > 15 ? (t + t * t) / 2 : t); } return out; })();
const levelOf = c => { let l = 1; while (l < 30 && c.xp >= RUNS[l + 1] - 1e-9) l++; return l; }, levelPart = c => { const l = levelOf(c); return l >= 30 ? 1 : (c.xp - RUNS[l]) / (RUNS[l + 1] - RUNS[l]); };
/* gear counts in percent of what the cat has by itself, so a cat with much HP and little attack gains much from HP lines and little from attack lines */
function statsOf(c) {
  const st = pointsOf(c), l = levelOf(c), more = gearSum(c); return st.map((r, i) => { let v = 70 + 10 * r + (l - 1) * (1.25 + .75 * r) * (i === 3 ? .2 : 1); if (c.lean[0] === i) v *= 1.05; if (c.lean[1] === i) v *= .95; return v * (1 + more[OLD_STATS[i]] / 100); });
}
const RANKS = [['S', 50000], ['A', 35000], ['B', 20000], ['C', 10000], ['D', 0]], rankOf = n => RANKS.find(r => n >= r[1])[0], RANK_GOLD = { S: 160, A: 120, B: 80, C: 50, D: 30 }, RANK_GOLD1 = { S: 180, A: 135, B: 90, C: 60, D: 35 }, RANK_GOLD2 = { S: 200, A: 150, B: 100, C: 70, D: 40 };
/* the score of a hunt starts at 0 and only goes up. While it runs it grows with every hit and every beaten enemy, up to HUNT_POINTS, and with the best combo. A win then adds what the clear time and the health that is left are worth.
   What a fast and clean hunt is worth in all is speed and health together, and HUNT_POINTS are a part of that, so the ranks are as hard to get as when it was counted down */
const HUNT_POINTS = 15000, liveScore = (part, combo) => Math.round(HUNT_POINTS * Math.max(0, Math.min(1, part))) + combo * 100;
const scoreOf = (secs, target, lost, combo) => { const a = Math.max(0, 20000 + (target - secs) * 150), b = Math.max(0, 20000 - lost * 200), more = Math.max(0, Math.round(a + b) - HUNT_POINTS), speed = a + b ? Math.round(more * a / (a + b)) : 0; return { hunt: HUNT_POINTS, speed, damage: more - speed, combo: combo * 100, total: HUNT_POINTS + more + combo * 100 }; };
const bonusLeft = now => { if (G.hunt.bonusDay !== dayKey(now)) { G.hunt.bonusDay = dayKey(now); G.hunt.bonus = 3; } return G.hunt.bonus; };
/* lv: cats above the second number learn less there. to: the level the stage is made for, where that is lower. gold: what each rank pays, where it is not as in the street. pay: how much of the gold from the sewers on */
const HUNT_STAGES = { street: { n: 'Street', boss: 'pigeon', bossN: 'Delinquent Pigeon', lv: [1, 5], waves: [1, 2, 4], bossLv: 5, target: 285, piece: 'cap', next: 'alley' }, alley: { n: 'Street alley', boss: 'bandit', bossN: 'Old Bandit', lv: [6, 10], waves: [6, 7, 9], bossLv: 10, target: 260, piece: 'bandana', next: 'sewers', gold: RANK_GOLD1 }, sewers: { n: 'Sewers', boss: 'ratking', bossN: 'Rat King', lv: [10, 30], to: 15, waves: [10, 11, 12, 14], bossLv: 15, target: 365, piece: 'crown', next: 'pond', pay: 1 },
  pond: { n: 'Park pond', boss: 'crazyfrog', bossN: 'Crazy Frog', lv: [16, 30], to: 18, waves: [16, 17, 17], bossLv: 18, target: 300, piece: 'lily', next: 'woods', pay: 1.1 }, woods: { n: 'Park woods', boss: 'sergeant', bossN: 'Sergeant Squirrel', lv: [19, 30], to: 22, waves: [19, 20, 21], bossLv: 22, target: 315, piece: 'whistle', next: 'lawn', pay: 1.2 },
  lawn: { n: 'Park lawn', boss: 'goose', bossN: 'General Goose', lv: [23, 30], to: 25, waves: [23, 23, 24, 24, 25], bossLv: 25, target: 420, piece: 'general', pay: 1.3 } };
const BOSS_STATUE = { pigeon: 'statue1', bandit: 'statue2', ratking: 'statue3', crazyfrog: 'statue4', sergeant: 'statue5', goose: 'statue6' };
const stageOpen = k => k === 'street' || G.hunt.cleared.some(q => HUNT_STAGES[q]?.next === k);
const GEAR_DROPS = { second: .5, rare: .6, epic: .35, unique: .2, sure: 6, legendary: .2, high: ['pond', 'woods', 'lawn'] };
/* the end of a run. o = {stage, won, secs, lost, combo, waves, called, left, downed}. Auto or by hand is all the same here. Who leaves before any cat was knocked out gets everybody home safe */
function finishRun(party, o, now, r = Math.random) {
  const S = HUNT_STAGES[o.stage], H = G.hunt, cats = party.map(catBy).filter(Boolean), out = { ...o, gold: 0, drops: [], xp: 0, score: { hunt: 0, speed: 0, damage: 0, combo: 0, total: 0 }, rank: 'F' }; G.stats.hunts++;
  for (const c of cats) { const d = dayKey(now); if (c.huntDay !== d) { c.huntDay = d; c.huntDirt = 0; } if (c.huntDirt < 1) { const add = Math.min(1 / 6, 1 - c.huntDirt); c.huntDirt += add; c.dirt = Math.min(6, c.dirt + add); } }
  const all = S.waves.length + 1, part = o.won ? 1 : (o.waves || 0) / all, top = Math.max(...cats.map(levelOf));
  for (const c of cats) { const l = levelOf(c), over = Math.max(0, l - S.lv[1]), x = part * (over ? Math.max(.1, 1 - over * .2) : 1) * (l < 10 && top >= l + 5 ? 2 : 1), old = l; c.xp = Math.min(RUNS[30], c.xp + x); if (levelOf(c) > old) (out.ups ||= []).push([c.id, levelOf(c)]); }
  if (!o.won) { if (!o.called && !(o.left && !o.downed) && r() < 1 / 3) { const l = cats.filter(c => !c.hurt); if (l.length) { const c = oneOf(l, r); c.hurt = now; out.hurt = c.id; } } return out; }
  out.score = scoreOf(o.secs, S.target, o.lost, o.combo); out.rank = rankOf(out.score.total); let g = S.pay ? Math.round(RANK_GOLD2[out.rank] * S.pay) : (S.gold || RANK_GOLD)[out.rank]; if (o.extraGold) g += o.extraGold; if (bonusLeft(now) > 0) { H.bonus--; g *= 2; out.bonus = 1; } /* everything the hunt brought counts twice, by hand or not */ G.gold += g; out.gold = g;
  if (!H.cleared.includes(o.stage)) { H.cleared.push(o.stage); out.first = 1; out.opens = S.next; G.house.store.push(BOSS_STATUE[S.boss]); }
  { const b = H.best[o.stage]; if (!b || out.score.total > b.score) { out.best = true; H.best[o.stage] = { score: out.score.total, rank: out.rank }; } /* a hunt on Auto counts just the same, gold frame included */ if (out.rank === 'S') H.trophies[S.piece] = { ...(H.trophies[S.piece] || {}), gold: 1 }; }
  /* gear: a common piece for certain, better ones with luck. The boss gives its own Unique, by the sixth win at the latest, and with it the thing it wore */
  const drop = grade => out.drops.push({ gear: addGear(rollGear(grade, Math.floor(r() * 4), r)) }), D = { ...GEAR_DROPS }, keen = 1 + (PERK.hunt - 1) * perkTeam(cats, 'hunter'); for (const k of ['second', 'rare', 'epic', 'unique', 'legendary']) D[k] *= keen;
  H.miss[S.boss] = (H.miss[S.boss] || 0) + 1; if (H.miss[S.boss] >= D.sure || r() < D.unique) { H.miss[S.boss] = 0; out.drops.push({ gear: addGear(rollBoss(S.boss, r)) }, { wear: addWear(S.piece) }); H.trophies[S.piece] = { ...(H.trophies[S.piece] || {}), got: 1 }; }
  if (D.high.includes(o.stage) && r() < D.legendary) drop(GR.legendary); if (r() < D.epic) drop(GR.epic); if (r() < D.rare) drop(GR.rare); if (r() < D.second) drop(GR.common); drop(GR.common);
  if (r() < .1) out.drops.push({ wear: addWear(oneOf(wearIds(1), r)) });
  if (r() < .12) { const l = ['feather', 'ball', 'yarn', 'spring', 'mouse'].filter(t => !G.toys.includes(t)); if (l.length) { const t = oneOf(l, r); G.toys.push(t); out.drops.push({ toy: t }); } }
  return out;
}
/* the sale in the cat boutique: six accessories, each for another place on the cat, 20 to 50% off. New at midnight and at noon.
   It is drawn from the date, so it is the same after a reload, and the second half of a day never repeats the first */
const saleHalf = now => new Date(now).getHours() >= 12 ? 1 : 0;
function saleNow(now) {
  const half = saleHalf(now), r = seeded(dayKey(now) * 13 + (G.made || 0) % 99989), mix = l => { l = [...l]; for (let i = l.length; i-- > 1;) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, by = {}; for (const k in WEARS) if (WEARS[k].p) (by[PLACES[WEARS[k].k]] ||= []).push(k);
  const days = [0, 1].map(h => mix(Object.keys(by)).slice(0, 6).map(p => ({ p, off: 20 + 10 * Math.floor(r() * 4), h }))), bags = {}; for (const p in by) bags[p] = mix(by[p]); const off = {}; for (const q of days[half]) off[bags[q.p][half]] = q.off; return { l: Object.keys(off), off };
}
const priceNow = (key, now) => { const p = WEARS[key].p, off = saleNow(now).off[key]; return off ? Math.round(p * (100 - off) / 1000) * 10 : p; };
const saleLeft = now => { const n = new Date(now), m = new Date(now); m.setHours(saleHalf(now) ? 24 : 12, 0, 0, 0); const t = Math.max(1, Math.ceil((m - n) / 60e3)); return t < 60 ? `${t} min` : `${Math.floor(t / 60)} h ${t % 60} min`; };
/* a very satisfied cat learns a little on its own, once a day */
function dailyXp(now) { for (const c of homeCats()) if (content(c) && c.gladDay !== dayKey(now)) { c.gladDay = dayKey(now); c.xp = Math.min(RUNS[30], c.xp + .1); } }

/* ---------- saves ---------- */
/* every new version adds what an old save does not have yet, so no cat is ever lost */
/* from before hunt gear had colours. Each old piece is a thing to wear now, and beside it comes a new piece in the same place on the same cat: Rare for a plain one, the Unique of its boss for the others, with what it did before. More than one star gives the best rolls.
   A cat keeps the look it had: with its gear shown it still wears that, and with nothing shown it wears nothing. What it takes off is in the wardrobe. This runs once */
function newGear(s) {
  const cats = [...s.cats, ...(s.given || []).map(g => g?.cat)].filter(Boolean), old = (Array.isArray(s.gear) ? s.gear : []).filter(g => g && OLD_GEAR[g.key] !== undefined); s.wears ||= []; s.gear = []; s.nextItem = Math.max(s.nextItem || 1, ...old.map(g => g.id + 1), ...s.wears.map(w => w.id + 1));
  for (const c of cats) { const had = Array.isArray(c.gear) ? c.gear : []; c.gear = [0, 0, 0, 0]; c.wear ||= {}; if (s.cats.includes(c) && (c.show === 'none' || c.show === 'gear' && had.some(i => old.some(g => g.id === i)))) { for (const w of s.wears) if (w.on === c.id) w.on = 0; c.wear = {}; } }
  for (const o of old) {
    const to = OLD_GEAR[o.key], boss = typeof to === 'string' && to, slot = boss ? BOSS_GEAR[boss].slot : to, grade = boss ? GR.unique : GR.rare, { from, to: top } = GRADES[grade], best = o.stars > 1, r = seeded(o.id * 7919 + 13), n = boss ? 2 : 3;
    const lines = (o.rolls || []).filter(q => OLD_STATS[q[0]]).slice(0, n).map(([k]) => [OLD_STATS[k], from + Math.floor(r() * (top - from + 1))]), rolls = rollLines(slot, grade, n, r, lines).map(([k, v]) => [k, best ? top : v]), g = { id: o.id, slot, grade, rolls, on: 0, ...(boss ? { boss } : {}) }, w = { id: s.nextItem++, key: o.key, on: 0 }, c = o.on && s.cats.find(q => q.id === o.on);
    s.gear.push(g); s.wears.push(w); if (!c) continue; { const q = c.gear[slot] && s.gear.find(q => q.id === c.gear[slot]); if (!q || !q.boss && boss) { if (q) q.on = 0; c.gear[slot] = g.id; g.on = c.id; } } /* two in one slot: the one of a boss stays on */ if (c.show === 'gear' && !c.wear[WEARS[o.key].k]) { c.wear[WEARS[o.key].k] = w.id; w.on = c.id; }
  }
  for (const c of cats) delete c.show; s.gear4 = 1; s.gearNews = old.length;
}
function fixSave(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.cats) || !s.house) return null; const old = G; newGame(s.made || Date.now(), []); const base = G; G = old;
  const fill = (a, b) => { for (const k in b) { if (a[k] === undefined) a[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) fill(a[k], b[k]); } return a; };
  /* from when a box was good for 40 visits and a bag for one filling: the litter is as old as it was, and the bags are worth as much */
  /* windows that were moved: a place for each, or the usual ones */
  if (s.house.wins) { const w = s.house.wins; if (typeof w !== 'object' || Array.isArray(w)) delete s.house.wins; else for (const k in w) if (!Array.isArray(w[k]) || !w[k].every(Number.isFinite)) delete w[k]; }
  if (s.box5 && !s.box9) { const was = [5, 5, 8, 12, 18]; for (const f of [...(s.house.items || []), ...(s.house.store || [])]) if (f?.use > 0 && levelIs(f.kind)) f.use = f.use / was[levelIs(f.kind)] * litterMax(f); } s.box9 = 1;
  if (!s.box5) { const was = [40, 40, 60, 90, 140]; if (s.uses) for (const f of s.house.items || []) if (f.use != null) f.use = Math.min(1, f.use / was[levelIs(f.kind)]) * litterMax(f); s.litter = (s.litter || 0) * CARE.litter.x; s.box5 = 1; }
  /* from before cats went several times a day: the litter counts in times now, and everybody who lives here for a while knows the box */
  if (!s.uses) { for (const f of s.house.items || []) if (f.use != null) f.use = f.use / 9 * LITTER_MAX; const now = s.last || Date.now(); for (const c of s.cats) if (c && c.potty == null) c.potty = c.moved > 1 && now - c.moved < 7 * DAY ? 0 : LEARNT; for (const c of [...(s.stock?.cats || []), ...(s.stray ? [s.stray.cat] : [])]) c.potty = 0; }
  /* from before Basic food came back: what was called basic is the chicken kibble of today, and there are more steps of quality */
  if (!s.foods) { const same = o => { if (o?.basic != null) { o.basicc = (o.basicc || 0) + o.basic; o.basic = 0; } }; same(s.food); for (const f of s.house.items || []) if (Array.isArray(f.load)) for (const l of f.load) if (l?.id === 'basic') l.id = 'basicc'; for (const q of Array.isArray(s.log) ? s.log : []) if (q.f === 'basic') q.f = 'basicc'; for (const c of [...s.cats, ...(s.given || []).map(g => g.cat)]) if (c) { if (c.ate?.basic) { c.ate.basicc = 1; delete c.ate.basic; } if (c.keep) c.keep = [0, 2, 3, 5][c.keep] || 2; } s.foods = 1; }
  for (const k in s.hunt.best) if (s.hunt.best[k].rank === 'S' && HUNT_STAGES[k]) s.hunt.trophies[HUNT_STAGES[k].piece] = { ...(s.hunt.trophies[HUNT_STAGES[k].piece] || {}), gold: 1 }; // an S rank from before, when Auto did not count for the gold frame
  if (!s.gear4) newGear(s);
  /* from before the calendar had tickets: a card that was begun remembers how far it was, see dayPrize() */
  if (s.calendar && s.calendar.from === undefined) s.calendar.from = s.calendar.day || 0;
  if (s.set && s.set.buzz === undefined) s.set.buzz = s.set.calm ? 0 : 1; // vibration used to follow the movement setting
  /* from before the cafe had levels: every shift worked so far counts for one star, and the new places at work are filled if the old ones were */
  /* from before new strays picked fights: one that moved in less than two weeks ago is as far as its love for the player is, all others are at home. Only strays know when they moved in */
  for (const c of s.cats) if (c && BREED_LIST[c.breed] && Array.isArray(c.traits) && c.edgy === undefined) { const far = Number.isFinite(c.heart) ? c.heart : 0; c.edgy = c.moved > 1 && (s.last || Date.now()) - c.moved < 14 * DAY && far < LOVE_TOP && !c.glow ? 1 - far / settleSteps(c) : 0; if (c.edgy) c.warm = far; }
  /* from before cats at the cafe could fall ill or get gloomy: it starts now, and not with the days the player was away */
  if (s.cafe && s.cafe.fair === undefined) s.cafe.fair = s.cafe.seen = Math.max(s.last || 0, Date.now());
  if (s.cafe && !s.cafe.got) { const c = s.cafe; c.stars = { shift: c.rounds || 0, pet: 0 }; c.got = {}; if (Array.isArray(c.work) && c.work.length >= [3, 4, 5, 6, 7][c.size]) for (const q of s.cats) if (q?.where === 'cafe' && c.work.length < CAFE[c.size].work && !c.work.includes(q.id)) c.work.push(q.id); }
  s.guide ??= s.tut >= 5 ? -1 : -2; if (s.house && !Array.isArray(s.house.fresh)) s.house.fresh = []; fill(s, base); s.fluff = Array.isArray(s.fluff) ? s.fluff.filter(q => q && FLUFF[q.k] && Number.isFinite(q.x) && Number.isFinite(q.z)) : []; if (!Number.isFinite(s.nip)) s.nip = 0; if (!['circle', 'patrol'].includes(s.robo)) s.robo = 'circle'; if (!Array.isArray(s.alley)) s.alley = []; s.alley = s.alley.filter(a => a?.cat && BREED_LIST[a.cat.breed] && a.cat.coat); for (const a of s.alley) a.from ??= Math.max(s.last || 0, Date.now()); /* nobody leaves at once in an older save */
  /* alley cats from before regulars were told apart: whoever ate already is a new stray, the ones who are here longest are the regulars */
  { const l = s.alley.filter(a => a.reg === undefined), n = REGULARS - s.alley.filter(a => a.reg).length; l.filter(a => !a.fed).sort((a, b) => a.since - b.since).slice(0, Math.max(0, n)).forEach(a => { a.reg = 1; a.wary = Math.max(1, a.wary); }); for (const a of l) a.reg ||= 0; }
  /* a stray that hid in the alley, from before food was held out on a hand, is one of the alley cats now and keeps its meals */
  if (s.stray && s.stray.place !== 'door') { const o = s.stray, t = s.last || Date.now(); s.alley.push({ ...alleyCat(o.cat, t), fed: Math.min(FEEDS, o.days || 0), at: o.days >= FEEDS ? t : 0 }); s.stray = null; s.strayAt = Math.max(s.strayAt || 0, t + 4 * DAY); }
  s.cats = s.cats.filter(c => c && BREED_LIST[c.breed] && c.coat && Array.isArray(c.traits)); for (const c of s.cats) { fill(c, { name: '', where: 'home', food: 60, water: 60, dirt: 1.5, love: 50, badH: 0, today: {}, xp: 0, lean: [0, 1], gear: [0, 0, 0, 0], wear: {}, care: 0, bond: 0 }); for (const k of ['food', 'water', 'dirt', 'love', 'xp']) if (!Number.isFinite(c[k])) c[k] = 50 * (k !== 'dirt' && k !== 'xp'); }
  /* cats from before gender, ages that move and slow love. The coat decides the gender, so it is the same every time */
  for (const c of [...s.cats, ...(s.stock.cats || []), ...(s.sale.cats || []), ...(s.stray ? [s.stray.cat] : []), ...s.alley.map(a => a.cat), ...(s.given || []).map(g => g.cat)]) { c.sex ||= sexFor(c, (c.coat.seed % 1000) / 1000); if (!Number.isFinite(c.age)) c.age = 3; c.since ||= s.made || s.last || Date.now(); c.know ??= c.open ? 1 : Math.min(.9, .3 * (c.care || 0)); if (c.know >= 1) c.open = true; c.heart ??= Math.min(6, Math.floor(c.care || 0)); c.glow ||= 0; c.mate ||= 0; c.palate ||= 1 + ((c.coat.seed || 0) * 31 + c.id * 7919) % 1e6; }
  /* cats from the arcade always have papers, and the Catalogue knows every breed that ever lived here */
  for (const c of [...s.cats, ...s.given.map(g => g.cat)]) { if (BREED_LIST[c.breed]?.arcade && !Array.isArray(c.ped)) c.ped = papers(c.breed); logBreed(s, c); } s.set.hold = cap(+s.set.hold || HOLD_TIME, .5, 2); s.set.edge = cap(+s.set.edge || 100, 50, 200); for (const k of ['music', 'voice', 'fx']) s.set[k] = cap(+(s.set[k] ?? 100), 0, 100) || 0; s.set.text = [0, 1, 2].includes(s.set.text) ? s.set.text : 0;
  for (const c of s.cats) { if (c.mate && !s.cats.some(q => q.id === c.mate && q.mate === c.id)) c.mate = 0; if (c.damp && !(Number.isFinite(c.damp.to) && c.damp.d)) delete c.damp; } if (!Array.isArray(s.log)) s.log = [];
  for (const c of s.cats) if (c.out && !['f', 'i', 'from', 'to'].every(k => Number.isFinite(c.out[k]))) delete c.out;
  delete s.gearDay; delete s.gearStock; // no shop sells hunt gear any more
  if (!Number.isFinite(s.gold) || s.gold < 0) s.gold = 0; s.v = SAVE_V; return s;
}
