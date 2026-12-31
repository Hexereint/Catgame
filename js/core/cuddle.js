/* cuddle.js: the rules of a cuddle. Ten spots, and each cat has its own taste: some it loves, some it hates, and that never changes.
   Stomach, paws and tail are closed until the cat trusts you, and a few cats never open them. A cuddle only makes a cat love you more: it does nothing for the hunt.
   This file draws nothing. The picture is in home/cuddle.js, the finding out is saved in c.cud: seen (one bit for each spot) and full (how many cuddles ended in a full purr). */
const CUDDLE_SPOTS = ['Head', 'Ears', 'Chin', 'Cheeks', 'Neck', 'Back', 'Bum', 'Tail', 'Paws', 'Stomach'], SPOT = Object.fromEntries(CUDDLE_SPOTS.map((n, i) => [n.toLowerCase(), i]));
/* good days and full purrs both build trust. The stomach asks for the most */
const CUDDLE_TRUST = { [SPOT.tail]: 2, [SPOT.paws]: 3, [SPOT.stomach]: 5 }, trustOf = c => (c.heart || 0) + (c.cud?.full || 0);
/* 2 loves it, 1 likes it, 0 hates it, -1 never allows it. Two of the open spots are always loved and one or two hated, so a full purr can be reached with any cat */
function cuddleTaste(c) {
  const r = seeded(((c.coat?.seed || 0) * 31 + c.id * 7919 + 17) % 2147483647), open = CUDDLE_SPOTS.map((_, i) => i).filter(i => !CUDDLE_TRUST[i]), t = Array(10).fill(1), take = v => { t[open.splice(Math.floor(r() * open.length), 1)[0]] = v; }, T = c.traits || [], warm = T.includes('cuddly') || T.includes('gentle'), cool = T.includes('independent') || T.includes('feisty');
  take(2); take(2); take(0); if (r() < (cool ? .7 : warm ? .1 : .35)) take(0);
  for (const i in CUDDLE_TRUST) { const q = r(), never = cool ? .45 : warm ? .1 : .25; t[i] = q < never ? -1 : q < never + .2 ? 0 : q > .72 ? 2 : 1; } return t;
}
/* what the player may know about a spot: '' not tried, 'love', 'like', 'hate', 'never', or 'wait' while the cat does not trust you enough */
/* an hour of catnip counts as two more steps of trust, and the cat puts up with a wrong spot for three times as long */
const spotOpen = (c, i) => !CUDDLE_TRUST[i] || trustOf(c) + (nipSoft(c) ? 2 : 0) >= CUDDLE_TRUST[i], spotSeen = (c, i) => !!((c.cud?.seen || 0) >> i & 1);
const spotKnown = (c, i) => !spotOpen(c, i) ? 'wait' : !spotSeen(c, i) ? '' : { 2: 'love', 1: 'like', 0: 'hate', '-1': 'never' }[cuddleTaste(c)[i]];
/* v: how full the purr is. used: how much each spot gave already, because a cat has enough of one spot after a while. cross: how long it has been putting up with a bad spot */
const CUDDLE = { love: { rate: .11, most: .35, joy: 3 }, like: { rate: .045, most: .15, joy: 1.2 }, flick: .35, swat: 1.5, sour: .1, full: 10, swatCost: 1 };
const newCuddle = c => ({ c, v: 0, used: Array(10).fill(0), cross: 0, bad: -1, t: 0, marked: 0, end: 0, taste: cuddleTaste(c) });
/* i: the spot under the hand, or -1. move: 0 to 1, how much the hand rubs. A hand that only lies there does little.
   Says what happened: 'new' (a taste was found), 'flick', 'swat', 'enough' (the spot has given all it can), 'full' or '' */
function cuddleStep(S, dt, i, move, now) {
  const c = S.c; if (S.end) return ''; if (i < 0) { S.cross = Math.max(0, S.cross - dt); if (!S.cross) S.bad = -1; return ''; }
  const open = spotOpen(c, i), like = open ? S.taste[i] : 0;
  if (like < 1) {
    if (S.bad !== i) { S.bad = i; S.cross = 0; } const was = S.cross; S.cross += dt * (.5 + .5 * move); S.v = Math.max(0, S.v - CUDDLE.sour * dt);
    if (was < CUDDLE.flick && S.cross >= CUDDLE.flick) { const fresh = open && !spotSeen(c, i); if (open) seeSpot(c, i); return fresh ? 'new' : 'flick'; }
    if (S.cross >= CUDDLE.swat * (nipSoft(c) ? 3 : 1)) { S.cross = 0; S.bad = -1; S.v = Math.max(0, S.v - .15); c.love = Math.max(0, c.love - CUDDLE.swatCost); return 'swat'; } return '';
  }
  S.cross = 0; S.bad = -1; const K = CUDDLE[like > 1 ? 'love' : 'like'], add = Math.min(K.most - S.used[i], dt * K.rate * (.25 + .75 * move)); S.t += dt; let say = '';
  if (add > 0) { S.used[i] += add; S.v += add; c.love = Math.min(100, c.love + add / K.rate * K.joy); if (S.used[i] >= K.most - 1e-9) say = 'enough'; }
  if (!spotSeen(c, i) && S.used[i] > K.rate * .4) { seeSpot(c, i); say = 'new'; } if (!S.marked && S.t > 2) { S.marked = 1; mark(c, 'pet', now); } // counts as the attention of the day, as stroking does
  if (S.v >= 1 - 1e-9) { S.v = 1; S.end = 1; c.love = Math.min(100, c.love + CUDDLE.full); (c.cud ||= { seen: 0, full: 0 }).full++; G.stats.cuddles = (G.stats.cuddles || 0) + 1; return 'full'; } return say;
}
const seeSpot = (c, i) => { (c.cud ||= { seen: 0, full: 0 }).seen |= 1 << i; };
/* what a cat does at a full purr, by its nature */
const cuddleEnd = (c, r = Math.random) => { const T = c.traits, w = { flop: 1, knead: 1, sleep: 1 }; for (const t of T) { if (['lazy', 'calm', 'quiet', 'gentle'].includes(t)) w.sleep += 1.5; if (['cuddly', 'motherly', 'greedy', 'jealous'].includes(t)) w.knead += 1.5; if (['playful', 'bold', 'silly', 'chatty', 'curious'].includes(t)) w.flop += 1.5; } return weighted(Object.keys(w), k => w[k], r); };
