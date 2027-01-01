/* traits.js: the 25 traits, which ones clash, and how a cat gets its four */
const TRAIT_LIST = { // name, what the player reads, icon
  playful: ['Playful', 'Chases any toy that moves', 'yarn'], lazy: ['Lazy', 'Naps most of the day', 'lazy'], cuddly: ['Cuddly', 'Comes over to settle near you', 'heart'], independent: ['Independent', 'Sits apart and picks its own time', 'moon'],
  feisty: ['Feisty', 'Starts scuffles over nothing', 'slashy'], gentle: ['Gentle', 'Walks away from scuffles', 'gentle'], bold: ['Bold', 'Walks straight up to anything new', 'flag'], shy: ['Shy', 'Hides, and watches from there', 'eye'],
  mischievous: ['Mischievous', 'Knocks things over on purpose', 'mug'], calm: ['Calm', 'Leaves things where they are', 'leaf'], chatty: ['Chatty', 'Asks for food out loud', 'chatty'], quiet: ['Quiet', 'Sits by the bowl and waits', 'quiet'],
  greedy: ['Greedy', 'Comes back to see if any is left', 'food'], picky: ['Picky', 'Walks away from cheap food', 'fish'], curious: ['Curious', 'Climbs into every box', 'box'], clever: ['Clever', 'Works out how things open', 'key'], silly: ['Silly', 'Fights its own tail', 'silly'],
  clumsy: ['Clumsy', 'Misses jumps and bumps into things', 'plaster'], climber: ['Climber', 'Takes the highest free spot', 'post'], hunter: ['Hunter', 'Leaves “gifts” at your feet', 'mouse'], owl: ['Night owl', 'Runs about at 3 AM', 'owl'], jealous: ['Jealous', 'Pushes in when you pet another cat', 'mood'],
  territorial: ['Territorial', 'Guards one spot and hisses', 'bed'], vain: ['Vain', 'Sulks when its coat is dirty', 'vain'], motherly: ['Motherly', 'Grooms and sits by poorly cats', 'plus']
};
/* twelve of them help somewhere else, too: six at the cafe (a tiny cup) and six on a hunt (tiny claw marks) */
const PERKS = { calm: ['cafe', 'Ignores wild kids'], cuddly: ['cafe', 'Earns more petting'], playful: ['cafe', 'Bigger play tips'], gentle: ['cafe', 'Settles wild kids'], chatty: ['cafe', 'Guests wait longer'], motherly: ['cafe', 'Happier cafe cats'],
  hunter: ['hunt', 'Finds more gear'], bold: ['hunt', 'Hits bosses harder'], feisty: ['hunt', 'Fills Zoomies faster'], clever: ['hunt', 'Faster skill'], climber: ['hunt', 'Longer pounce'], owl: ['hunt', 'Stronger at night'] };
const PERK = { hunt: 1.1, petting: .25, playTip: 3, wait: 1.5, waitMax: 2, motherly: .8 }; // hunt: all six are worth a tenth. petting: a quarter more gold for that visitor. wait: seconds for each chatty cat, two at most
const hasPerk = (c, t) => !!c?.traits?.includes(t), perkTeam = (l, t, max = 9) => Math.min(max, l.filter(c => hasPerk(c, t)).length);
const perkLine = k => PERKS[k] ? `<em class="perk">${art(PERKS[k][0] === 'cafe' ? 'latte' : 'claws')}<span>${PERKS[k][1]}</span></em>` : '';
const traitTile = (k, own) => { const t = TRAIT_LIST[k]; return `<div class="trait${own ? ' own' : ''}">${art(t[2])}<b>${t[0]}</b><small>${t[1]}</small>${perkLine(k)}</div>`; };
const OPPOSITE = { playful: 'lazy', cuddly: 'independent', feisty: 'gentle', bold: 'shy', mischievous: 'calm', chatty: 'quiet', greedy: 'picky', clever: 'silly' };
for (const k of Object.keys(OPPOSITE)) OPPOSITE[OPPOSITE[k]] = k;
const CLASH = [...Object.entries(OPPOSITE), ['lazy', 'climber'], ['lazy', 'hunter'], ['lazy', 'owl'], ['feisty', 'calm'], ['feisty', 'shy'], ['feisty', 'motherly'], ['territorial', 'gentle'], ['curious', 'shy'], ['independent', 'jealous']];
const clashes = (a, b) => a === b || CLASH.some(([x, y]) => x === a && y === b || x === b && y === a);
const goesWith = (t, l) => !l.some(q => clashes(t, q));

function rollTraits(cat, r = Math.random) {
  const all = Object.keys(TRAIT_LIST), orange = isOrange(cat); let own = BREED_LIST[cat.breed].traits;
  if (own) {
    own = [...own];
    if (orange && own.includes('clever') && r() < .25) { own[own.indexOf('clever')] = 'silly'; if (!own.every((t, i) => goesWith(t, own.filter((_, j) => j !== i)))) own = [...BREED_LIST[cat.breed].traits]; }
    if (r() < .05) { // 1 in 20 is not like its breed
      const i = Math.floor(r() * 3), rest = own.filter((_, j) => j !== i), flip = OPPOSITE[own[i]];
      const next = flip && goesWith(flip, rest) ? flip : oneOf(all.filter(t => t !== own[i] && goesWith(t, rest)), r); own[i] = next;
    }
  } else { own = []; while (own.length < 3) own.push(oneOf(all.filter(t => goesWith(t, own)), r)); } // mixed cats have no breed to follow
  const w = t => orange ? t === 'silly' ? 6 : t === 'clever' ? .5 : 1 : 1;
  return [...own, weighted(all.filter(t => goesWith(t, own)), w, r)];
}
/* how much each cat raises the chance of an accident */
const risk = cat => { let k = 1; for (const t of cat.traits) k *= { feisty: 3, territorial: 2, jealous: 2, mischievous: 2, clumsy: 2, silly: 2, calm: .5, gentle: .5 }[t] || 1; return k; };

/* what a cat likes to do, built from its traits. Every number is a weight: how often it picks that */
function temper(cat) {
  const T = cat.traits, has = t => T.includes(t), senior = cat.age >= 20, kitten = cat.age < 1;
  const like = { sit: 2.5, loaf: 2.5, sleep: 2, groom: 1.6, wander: 2.4, stretch: 1, flop: .8, roll: .9, perch: 2, nap: 2, meow: .8, follow: 1.2, zoom: .8, hunt: 1.6, knock: .5, box: 1, scratch: 1, circles: .35, tail: .3, purr: .8, beg: .6, ignore: .25, bump: .2, spill: .12, gift: .1, stalk: .6, belly: .5, watch: .8, stare: .3, sneeze: .15, knead: .8, dash: .4, bat: 1.4, bunny: .5, toss: .5, joyhop: .35, vibe: .3, crab: .25 };
  const o = { like, speed: .55, run: 1.9, playful: .6, talk: .8, claw: 260, picks: .05, stands: .5, wake: .5 }, m = (k, v) => { for (const q of k.split(' ')) like[q] = (like[q] || 0) * v; };
  if (has('playful')) { m('hunt zoom dash circles stalk roll bat bunny toss crab joyhop', 2.2); o.playful = 1; } if (has('lazy')) { m('sleep nap loaf flop', 2.3); m('hunt zoom dash circles stalk wander toss crab joyhop', .35); o.speed = .4; o.run = 1.1; o.playful = .25; o.wake = .1; }
  if (has('cuddly')) { m('follow purr beg knead belly', 3); } if (has('independent')) { m('follow beg purr', .25); m('ignore perch', 3); }
  if (has('feisty')) { o.picks = 1; o.stands = 1; } if (has('gentle')) { o.picks = 0; o.stands = 0; m('flop belly', 1.6); }
  if (has('bold')) { o.stands = 1; m('wander watch', 1.4); } if (has('shy')) { o.stands = 0; o.picks = 0; m('follow beg', .4); m('box ignore', 2); o.wake = .95; }
  if (has('mischievous')) { m('knock spill', 5); m('scratch', 1.7); o.picks = Math.max(o.picks, .2); } if (has('calm')) { m('knock spill zoom dash', .2); m('loaf sit', 1.6); o.picks *= .3; o.wake = .2; }
  if (has('chatty')) { m('meow', 6); o.talk = 3; } if (has('quiet')) { m('meow', .1); o.talk = .3; }
  if (has('curious')) { m('box watch', 3); m('spill', 2); } if (has('clever')) { m('watch', 2); } if (has('silly')) { m('tail stare bump sneeze', 9); m('joyhop vibe crab', 3); m('roll circles', 1.7); o.silly = 1; }
  if (has('clumsy')) { m('bump', 9); m('spill', 2); o.clumsy = 1; } if (has('climber')) m('perch', 4); if (has('hunter')) { m('stalk hunt bat toss', 2); m('gift', 9); } if (has('owl')) o.owl = 1;
  if (has('jealous')) { o.jealous = 1; m('beg', 2); o.picks = Math.max(o.picks, .15); } if (has('territorial')) { o.territorial = 1; o.picks = Math.max(o.picks, .35); o.stands = 1; } if (has('vain')) m('groom', 3); if (has('motherly')) o.motherly = 1;
  if (kitten) { o.clumsy = 1; m('bump', 5); m('spill', 1.5); m('zoom dash roll circles stalk hunt tail belly bat bunny crab joyhop', 1.8); m('sleep nap', 1.4); o.playful = Math.max(o.playful, .8); }
  if (senior) { m('sleep nap', 1.5); m('zoom dash circles crab joyhop', .4); } o.gentle = has('gentle'); return o;
}
