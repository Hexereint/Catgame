/* moments.js: the funny things cats do, for the log and its replays. A new moment is one more line here and one scene in home/moments.js.
   say: what the log tells. i: its icon. w: how often it comes up. like: which traits do it more or less often, and which hours (night).
   two: another cat takes part (o). at: the pieces of furniture it needs. toy: a toy on the floor. only: a test for the cat, or for both */
const SEATS = ['sofa', 'couchg', 'couchb', 'chair', 'chairr', 'beanbag', 'beanr', 'beany', 'tub', 'ottor', 'ottos', 'hammock'], PERCHES = ['tree', 'tower', 'boxes'], TOPPED = ['table', 'coffee', 'tsquare', 'toval', 'dresser'], ON_TOP = { dresser: 'book' };
const MOMENTS = {
  tankFall: { i: 'fish', w: 0, at: ['tank'], say: a => `${a} fell into the fish tank` },
  dash: { i: 'slashy', w: 3, say: a => `${a} had the zoomies`, like: { playful: 2.2, owl: 2, lazy: .2, calm: .2, night: 2 } },
  knock: { i: 'mug', w: 2, at: TOPPED, say: (a, b, f) => `${a} knocked ${f === 'book' ? 'a book' : 'a mug'} off, on purpose`, like: { mischievous: 5, curious: 1.5, calm: .15, gentle: .5 } },
  steal: { i: 'yarn', w: 1.6, two: 1, toy: 1, say: (a, b, f) => `${a} stole the ${TOYS[f]?.n.toLowerCase() || 'toy'} from ${b}`, like: { mischievous: 3, playful: 2, jealous: 2, gentle: .3, lazy: .3 } },
  wake: { i: 'chatty', w: 1.5, two: 1, say: (a, b) => `${a} woke ${b} up for no reason`, like: { playful: 2, chatty: 2, mischievous: 2, jealous: 1.5, calm: .3, quiet: .3, night: 2 } },
  bop: { i: 'palm', w: 1.6, two: 1, say: (a, b) => `${a} bopped ${b} on the head out of nowhere`, like: { feisty: 3, mischievous: 2.5, silly: 2, gentle: .2, shy: .3 } },
  heap: { i: 'bed', w: 1.3, two: 1, only: (a, b) => palOf(a, b) > -10, say: (a, b) => `${a} took a nap on top of ${b}`, like: { cuddly: 3, lazy: 2, motherly: 1.5, independent: .15 } },
  stuck: { i: 'sofa', w: 1, at: ['sofa', 'couchg', 'couchb', 'chair', 'chairr', 'dresser', 'boxes', 'carton'], say: (a, b, f) => `${a} got stuck behind the ${FURN_NAME(f)}`, like: { curious: 3, clumsy: 2.5, silly: 2, clever: .3 } },
  miss: { i: 'plaster', w: 1.1, at: [...SEATS, ...PERCHES], say: (a, b, f) => `${a} jumped for the ${FURN_NAME(f)} and missed`, like: { clumsy: 5, silly: 2, climber: .3 } },
  roll: { i: 'lazy', w: 1, at: SEATS, say: (a, b, f) => `${a} fell off the ${FURN_NAME(f)}, fast asleep`, like: { lazy: 3, clumsy: 2.5, silly: 1.5 } },
  tail: { i: 'silly', w: 1.1, say: a => `${a} chased its own tail and fell over`, like: { silly: 6, playful: 1.5, calm: .3 } },
  stare: { i: 'owl', w: .8, say: a => `${a} stared at an empty wall. For a long time`, like: { silly: 3, owl: 2, curious: 1.5, night: 4 } },
  snatch: { i: 'food', w: 1.2, two: 1, bowl: 1, say: (a, b) => `${a} pushed ${b} away from the food`, like: { greedy: 4, feisty: 2, bold: 1.5, gentle: .2, picky: .3 } },
  sneeze: { i: 'bang', w: .8, say: a => `${a} was scared by its own sneeze`, like: { silly: 3, shy: 3, bold: .2 } },
  bump: { i: 'plaster', w: .7, at: [...SEATS, ...TOPPED, ...PERCHES], say: (a, b, f) => `${a} ran straight into the ${FURN_NAME(f)}`, like: { clumsy: 5, silly: 4, clever: .3 } },
  pounce: { i: 'eye', w: 1, two: 1, say: (a, b) => `${a} jumped out at ${b}`, like: { hunter: 3, playful: 2, mischievous: 1.5, shy: .4, gentle: .4 } },
  self: { i: 'food', w: 0, say: a => `${a} found the food bowl all by itself` }
};
const FURN_NAME = f => (typeof FURN === 'object' && FURN[f]?.n || 'furniture').toLowerCase();
