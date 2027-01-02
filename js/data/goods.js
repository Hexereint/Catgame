/* goods.js: everything that has a price. A new item is one more line. Prices are in gold (g). */
/* food: q = quality 1 to 6. Better food keeps a cat full for longer, and makes it happier than it lets on (JOY_FOOD). c = its colour in the bowl.
   ty = the type of food and v = its flavour: every cat has a favourite flavour of each type (tasteOf in core/sim.js) */
const FOODS = {
  basic: { n: 'Basic food', p: 10, q: 1, art: 'pack', c: 0xb08a5c },
  basicc: { n: 'Chicken kibble', p: 15, q: 2, art: 'pack_y', c: 0xa8683a, ty: 'kibble', v: 'chicken' }, basicf: { n: 'Fish kibble', p: 15, q: 2, art: 'pack_b', c: 0x8d7a6a, ty: 'kibble', v: 'fish' }, basicb: { n: 'Beef kibble', p: 15, q: 2, art: 'pack_r', c: 0x7a4030, ty: 'kibble', v: 'beef' },
  rich: { n: 'Rich chicken kibble', p: 20, q: 3, art: 'food_y', c: 0xb0713a, ty: 'kibble', v: 'chicken' }, richf: { n: 'Rich fish kibble', p: 20, q: 3, art: 'food_b', c: 0x94806a, ty: 'kibble', v: 'fish' }, richb: { n: 'Rich beef kibble', p: 20, q: 3, art: 'food', c: 0x8a4a34, ty: 'kibble', v: 'beef' },
  biscuit: { n: 'Fish biscuits', p: 25, q: 4, art: 'treat_b', c: 0xb9a88f, ty: 'biscuit', v: 'fish' }, biscuitc: { n: 'Chicken biscuits', p: 25, q: 4, art: 'treat', c: 0xd9a85f, ty: 'biscuit', v: 'chicken' }, biscuitk: { n: 'Cheese biscuits', p: 25, q: 4, art: 'treat_y', c: 0xf0c25a, ty: 'biscuit', v: 'cheese' },
  dried: { n: 'Freeze-dried salmon', p: 60, q: 5, art: 'dried_b', c: 0xf08a6a, ty: 'dried', v: 'fish' }, driedc: { n: 'Freeze-dried chicken', p: 60, q: 5, art: 'dried_y', c: 0xf3d9a0, ty: 'dried', v: 'chicken' }, driedb: { n: 'Freeze-dried beef', p: 60, q: 5, art: 'dried', c: 0xb05a48, ty: 'dried', v: 'beef' },
  tuna: { n: 'Tuna', p: 30, q: 4, art: 'tuna', c: 0xe0a08c, ty: 'can', v: 'fish' }, canc: { n: 'Chicken in jelly', p: 30, q: 4, art: 'tuna_y', c: 0xe8c890, ty: 'can', v: 'chicken' }, canb: { n: 'Beef in gravy', p: 30, q: 4, art: 'tuna_r', c: 0x9a5240, ty: 'can', v: 'beef' },
  fish: { n: 'Fresh fish', p: 50, q: 5, art: 'fish', c: 0x8fb4cc, ty: 'fresh', v: 'fish' }, roast: { n: 'Roast chicken', p: 50, q: 5, art: 'drumstick', c: 0xd99a56, ty: 'fresh', v: 'chicken' }, shrimp: { n: 'Fresh shrimp', p: 50, q: 5, art: 'shrimp', c: 0xf7a8b4, ty: 'fresh', v: 'shrimp' },
  feast: { n: 'Sea bream feast', p: 100, q: 6, art: 'feast_b', c: 0xf6b8a0, ty: 'feast', v: 'fish' }, feastc: { n: 'Roast duck feast', p: 100, q: 6, art: 'feast_y', c: 0xc9783a, ty: 'feast', v: 'duck' }, feastb: { n: 'Prime beef feast', p: 100, q: 6, art: 'feast', c: 0xb8483a, ty: 'feast', v: 'beef' }
};
const FOOD_TOP = 6, KEEPS = [1, 1, .95, .8, .75, .62, .5], JOY_FOOD = [0, 0, .3, .8, 1.2, 2.2, 3.5]; // by quality: how fast a cat gets hungry again, and how much it likes you for it
const DRINKS = {
  water: { n: 'Fresh water', p: 0, q: 1, art: 'water', c: 0x9fdcf2 }, milk: { n: 'Cat milk', p: 20, q: 2, art: 'milk', c: 0xf4efe6, ty: 'milk', v: 'plain' }, goat: { n: 'Goat’s milk', p: 25, q: 2, art: 'milk_g', c: 0xf2f0dc, ty: 'milk', v: 'goat' }, cream: { n: 'Creamy milk', p: 35, q: 2, art: 'milk_y', c: 0xfbeecb, ty: 'milk', v: 'cream' },
  soup: { n: 'Fish soup', p: 50, q: 3, art: 'soup_b', c: 0xe7a24e, ty: 'soup', v: 'fish' }, soupc: { n: 'Chicken soup', p: 50, q: 3, art: 'soup_y', c: 0xf0d28a, ty: 'soup', v: 'chicken' }, soupb: { n: 'Beef soup', p: 50, q: 3, art: 'soup', c: 0xa8603c, ty: 'soup', v: 'beef' }
};
/* treats are fed by hand, on a cat's own page */
const TREATS = { pureec: { n: 'Chicken puree', p: 15, art: 'puree_y', c: 0xf0c890, ty: 'puree', v: 'chicken' }, pureet: { n: 'Tuna puree', p: 15, art: 'puree_b', c: 0xe0a08c, ty: 'puree', v: 'tuna' }, purees: { n: 'Shrimp puree', p: 15, art: 'puree_p', c: 0xf7a8b4, ty: 'puree', v: 'shrimp' } };
const FLAVOURS = { kibble: ['chicken', 'fish', 'beef'], biscuit: ['fish', 'chicken', 'cheese'], can: ['fish', 'chicken', 'beef'], fresh: ['fish', 'chicken', 'shrimp'], dried: ['fish', 'chicken', 'beef'], feast: ['fish', 'duck', 'beef'], milk: ['plain', 'goat', 'cream'], soup: ['fish', 'chicken', 'beef'], puree: ['chicken', 'tuna', 'shrimp'] };
const FOOD_TYPES = { kibble: 'Dry food', biscuit: 'Dry food', dried: 'Dry food', can: 'Wet food', fresh: 'Wet food', feast: 'Wet food', milk: 'Wet food', soup: 'Wet food', puree: 'Wet food' };
const EXTRAS = { // supplements: one cat, one day, one at a time
  oil: { n: 'Coat oil', p: 40, art: 'oil', t: 'Gets dirty half as fast today.' }, calm: { n: 'Calming treat', p: 40, art: 'treat', t: 'Starts fewer fights today.' }, vita: { n: 'Vitamins', p: 40, art: 'medicine', t: 'A filthy cat can’t make it dirty today.' }
};
const PLUSHIES = {
  plushParfait: ['Parfait', 70], plushCookie: ['Cookie', 60],
  plushPop: ['Lollipop', 80], plushMallow: ['Marshmallow', 70],
  plushFish: ['Fish', 30], plushBear: ['Teddy bear', 50],
  plushBlue: ['Bluebird', 40], plushDuck: ['Duckling', 40]
};
const TOYS = { // move: how the cats take it
  ...Object.fromEntries(Object.entries(PLUSHIES).map(([art, [name, p]]) => [art, {
    n: name + ' plushie', art, p, plush: true,
    t: 'Soft enough to bat and toss. Play together often and it may become a bedtime favourite.'
  }])),
  string: { n: 'String', p: 0, art: 'string' }, ball: { n: 'Ball', p: 40, art: 'ball', t: 'Rolls. Cats chase it.' }, yarn: { n: 'Yarn', p: 40, art: 'yarn', t: 'Soft, and rolls for ages.' }, mouse: { n: 'Toy mouse', p: 60, art: 'mouse', t: 'For pouncing.' }, wand: { n: 'Feather wand', p: 80, art: 'play', t: 'Every cat wants it.' }, feather: { n: 'Feather', p: 30, art: 'feather', t: 'Floats and drops.' }, spring: { n: 'Spring', p: 40, art: 'spring', t: 'Hops away when hit.' }, laser: { n: 'Laser pointer', p: 300, art: 'laser', t: 'The dot stays where you point it. Cats chase it, and strike at whatever it is on.' }, robo: { n: 'Moving mouse', p: 180, art: 'robo', t: 'Drives in circles or patrols the house. Hunters can’t resist.' },
  cucumber: { n: 'Cucumber', p: 60, art: 'cucumber', t: 'Put it behind a cat, and see how high it jumps. It scares the same cat less and less.' }, paperbag: { n: 'Paper bag', p: 30, art: 'paperbag', t: 'Cats hide in it and pounce on whoever walks past.' }, kicker: { n: 'Kicker pillow', p: 90, art: 'kicker', t: 'To hug and kick. A grumpy cat or a new stray starts fewer fights after it.' }, bubbles: { n: 'Bubble blower', p: 120, art: 'bubbles', t: 'Bubbles drift through the room, and cats jump to pop them.' },
  treatball: { n: 'Treat ball', p: 150, art: 'treatball', t: 'Drops kibble while it rolls. Clever cats empty it fastest. Full again every day.' }, flopfish: { n: 'Floppy fish', p: 220, art: 'flopfish', t: 'Lies still until a cat touches it. Then it flops about.' }, balltower: { n: 'Ball tower', p: 350, art: 'balltower', t: 'Room for three cats at once. They also play with it while you are away.' }
};
const BRUSHES = { basic: { n: 'Basic brush', p: 0, art: 'brush' }, wide: { n: 'Wide comb', p: 150, art: 'comb', t: 'For long coats. The basic brush works half as well on them.' }, cloth: { n: 'Damp cloth', p: 0, art: 'cloth' } };
/* held over a wet cat, see DAMP in sim.js. The machines are furniture */
const BLOWER = { n: 'Hand dryer', p: 150, art: 'dryer', t: 'Hold it over a wet cat for about 20 seconds.' };
const CARE = { litter: { n: 'Bag of litter', p: 30, art: 'litter', t: 'Enough to fill a litter box eight times.', x: 8 }, spray: { n: 'Pee spray', p: 40, art: 'spray', t: 'Ten squirts, for potty training.', x: 10 }, nip: { n: 'Catnip', p: 50, art: 'nip', t: 'Five pinches to drop on the floor. Cats that like it share one.', x: 5 } };
/* bottles for the shower and the tub, five washes each. fits: the coat types it is for (see coatKinds). need: less scrubbing. keep: days the coat stays clean longer.
   less: days with less hair on the floor. slow: days in which the cat gets dirty half as fast. gleam: the coat sparkles. c: the colour of the suds. A wrong bottle washes like plain water */
const WASHES = {
  oat: { n: 'Oat shampoo', p: 40, art: 'botoat', t: 'For every cat. A little less scrubbing.', fits: 'any', need: .75, c: '#e8cf9a' }, tangle: { n: 'Detangling shampoo', p: 70, art: 'bottangle', t: 'For long coats. Half the scrubbing.', fits: 'long', need: .5, c: '#b9a0d8' },
  fluffy: { n: 'Fluff conditioner', p: 100, art: 'botfluffy', t: 'For long coats. Clean for two more days.', fits: 'long', keep: 2, c: '#f7a8b4' }, gloss: { n: 'Gloss shampoo', p: 90, art: 'botgloss', t: 'For sleek short coats. Shiny and clean for two more days.', fits: 'sleek', keep: 2, gleam: 1, c: '#f0c25a' },
  rinse: { n: 'Shedding rinse', p: 80, art: 'botrinse', t: 'For thick coats. Much less hair for four days.', fits: 'thick', less: 4, c: '#8fbf7a' }, curls: { n: 'Curl cream', p: 110, art: 'botcurls', t: 'For curly coats. Shiny and clean for two more days.', fits: 'curly', keep: 2, gleam: 1, c: '#e08a5a' },
  balm: { n: 'Skin balm', p: 120, art: 'botbalm', t: 'For bare skin and thin coats. Gets dirty half as fast for five days.', fits: 'bare', slow: 5, c: '#7cc4b8' }, bright: { n: 'Bright white shampoo', p: 120, art: 'botbright', t: 'For white coats. Sparkles for four days, two of them spotless.', fits: 'white', keep: 2, gleam: 2, c: '#cfe4f4' }
}, WASH_FEE = 40;

/* furniture: shop = who sells it, use = what cats do there, mess = can get messy. Shapes are in home/furniture.js */
/* for cats: price, what cats do with it, the kind of piece, and its level: 1 basic, 2 good, 3 premium, 4 luxury.
   A higher level works better: it stays clean for longer, cats choose it more often, and they are happier after it. The player never sees that last number */
const LEVELS = ['', 'Basic', 'Good', 'Premium', 'Luxury'];
const PIECES_FOR_CATS = {
  litterpan: [90, 'A simple plastic tray.', 'litter', 1], litterrim: [130, 'High sides, so less lands on the floor.', 'litter', 1], litter2: [150, 'Solid wood, easy to scoop.', 'litter', 2], litterround: [240, 'Round, with no corners to scrub.', 'litter', 2], litterhood: [320, 'A lid keeps the smell in.', 'litter', 2], litterplant: [420, 'Looks like a plant pot. Nobody will know.', 'litter', 2],
  litterhouse: [750, 'A little house with a front door.', 'litter', 3], litterchest: [850, 'A side table with a secret.', 'litter', 3], litteregg: [980, 'A smooth pod that is quick to clean.', 'litter', 3], litterrake: [1700, 'Rakes the poop away. Just top up the litter.', 'litter', 4], litterglobe: [2600, 'Turns to clean itself. Just top up the litter.', 'litter', 4],
  bedmat: [150, 'A quilted mat to curl up on.', 'bed', 1], bed: [250, 'Cats sleep in it.', 'bed', 1], bedbasket: [320, 'A wicker basket with a cushion.', 'bed', 1], beddonut: [480, 'A soft ring to rest a chin on.', 'bed', 2], bedpaw: [560, 'A cushion shaped like a paw.', 'bed', 2], bedsofa: [720, 'A sofa, but for the cat.', 'bed', 2],
  bedcave: [1000, 'A felt cave. Dark, warm and quiet.', 'bed', 3], bedtent: [1150, 'A little tent with a flag.', 'bed', 3], bedshell: [1350, 'An open shell. The pearl is the cat.', 'bed', 3], bedmoon: [2400, 'A crescent moon that cradles a cat.', 'bed', 4], bedcanopy: [3200, 'Four posts and a canopy, for royalty.', 'bed', 4],
  treestump: [450, 'Two stumps to hop on.', 'tree', 1], tree: [600, 'Cats climb it and nap on top.', 'tree', 1], treestep: [780, 'Three steps, one higher than the other.', 'tree', 2], treearch: [860, 'An arch to scratch and sit on.', 'tree', 2], treecactus: [950, 'A cactus without the prickles.', 'tree', 2],
  treemush: [1300, 'A big mushroom with a soft cap.', 'tree', 3], treeflower: [1400, 'A flower that holds one cat.', 'tree', 3], treepalm: [1550, 'A palm with a seat under the leaves.', 'tree', 3], treebonsai: [1750, 'A bent old pine with flat pads.', 'tree', 3], treeblossom: [2900, 'A cherry tree, always in bloom.', 'tree', 4], treespiral: [3300, 'Steps that wind all the way up.', 'tree', 4],
  towerladder: [1200, 'A plain tower with a ladder.', 'tower', 1], tower: [1500, 'A high spot with a den below.', 'tower', 1], towerbowl: [2100, 'Clear bowls. You see the paws from below.', 'tower', 2], towerflat: [2300, 'Three rooms, one above the other.', 'tower', 2], towerhouse: [2500, 'A narrow town house with a flat roof.', 'tower', 2],
  towerbamboo: [3300, 'Tall bamboo with woven seats.', 'tower', 3], toweroak: [3600, 'A hollow oak with branches to sit on.', 'tower', 3], towerlight: [3900, 'A lighthouse. The light is on.', 'tower', 3], towercastle: [4300, 'A castle keep with a flag.', 'tower', 3], towerpagoda: [6500, 'Three roofs, each with its own lookout.', 'tower', 4], towerdome: [7500, 'A crystal dome above everything else.', 'tower', 4],
  post: [200, 'Cats scratch it.', 'post', 1], post2: [450, 'Two posts and a soft top.', 'post', 2], post3: [1000, 'A wide wave, to scratch from all sides.', 'post', 3], post4: [2200, 'Real driftwood, wrapped by hand.', 'post', 4],
  tunnel: [400, 'Cats run through it.', 'tunnel', 1], tunnel2: [800, 'It crackles with every step.', 'tunnel', 2], tunnel3: [1500, 'A caterpillar with a cat inside.', 'tunnel', 3], tunnelclear: [1800, 'You see the cat all the way.', 'tunnel', 3], tunnel4: [2700, 'A steam train that goes nowhere.', 'tunnel', 4],
  hammock: [450, 'Cats nap in it.', 'hammock', 1], hammock2: [900, 'Hangs on ropes and sways.', 'hammock', 2], hammock3: [1700, 'A clear half dome on oak legs.', 'hammock', 3], hammock4: [3000, 'A hanging egg, lined with wool.', 'hammock', 4],
  bowlplain: [60, 'A bowl for food. Holds 3 packs. A second one means less waiting.', 'bowl', 1], bowlraised: [130, 'A bowl on a wooden stand, easy on the neck. Holds 3 packs.', 'bowl', 2], bowlslow: [210, 'Ridges between the food make cats eat slowly. Nobody can tip it over, and a greedy cat eats less from it. Holds 3 packs.', 'bowl', 3], bowltrough: [320, 'Three cats eat side by side. Holds 9 packs, and cannot be tipped over.', 'bowl', 4],
  waterbowl: [50, 'A bowl for water. Holds 18 drinks, about a day for 7 cats.', 'water', 1], waterwide: [160, 'A wide bowl for two cats at a time. Holds 27 drinks, about a day for 11 cats.', 'water', 2], waterbottle: [420, 'A bottle that keeps the bowl full. Holds 54 drinks, about a day for 21 cats. It cannot be tipped over.', 'water', 3], waterfount: [980, 'Running water, what cats like best. They stay satisfied for longer, and two can drink at a time. Holds 36 drinks, about a day for 15 cats.', 'water', 4],
  feeder: [350, 'Holds 12 packs, about a day for 8 cats.', 'feeder', 1], feeder2: [800, 'Holds 24 packs, about a day for 16 cats.', 'feeder', 2], feeder3: [1600, 'Holds 48 packs, about three days for 10 cats.', 'feeder', 3], feeder4: [3200, 'Holds 96 packs, about three days for 21 cats.', 'feeder', 4],
  bath: [900, 'Carry a cat in and rub it. A few strokes and it is clean.', 'bath', 1], bath2: [1600, 'A cedar tub. Less scrubbing, and the coat stays clean for a day.', 'bath', 2], bath3: [2800, 'Claw feet. Even less scrubbing. The coat stays clean for two days.', 'bath', 3], bath4: [4800, 'Warm bubbles. Two strokes will do. The coat stays clean for three days.', 'bath', 4],
  warmmat: [320, 'Warm all day and night.', 'warm', 1], warmbed: [850, 'A warm floor and a soft edge.', 'warm', 2], warmlamp: [1300, 'Like lying in the sun, at any hour.', 'warm', 3],
  drybox: [1200, 'Carry a wet cat in. Dry in 8 seconds.', 'dryer', 3], dryduo: [2000, 'Dries two wet cats at once.', 'dryer', 4],
  /* the two for cats from each theme, see THEME_PIECES */
  bedcloud: [1300, 'As soft as it looks.', 'bed', 3], towerrocket: [6800, 'Three, two, one, nap.', 'tower', 4], bedboat: [1400, 'It has never been near water.', 'bed', 3], postanchor: [1100, 'Heavy enough for every claw.', 'post', 3], bedzabu: [1050, 'Two thick cushions on a straw mat.', 'bed', 3], treetorii: [3100, 'A gate with a view.', 'tree', 4],
  towertree: [6900, 'A tree with its own little house.', 'tower', 4], posthive: [1150, 'The bees do not mind.', 'post', 3], bedcup: [1250, 'A cat is the best topping.', 'bed', 3], postlolly: [1050, 'Not for licking.', 'post', 3], postjoy: [1200, 'For players with claws.', 'post', 3], tunnelpix: [2800, 'In on one side, next level on the other.', 'tunnel', 4],
  bedpot: [1150, 'Water the flowers, not the cat.', 'bed', 3], tunnelcan: [2900, 'A watering can as big as a cat.', 'tunnel', 4], towerclock: [7000, 'Always time for a nap.', 'tower', 4], hammockweb: [3100, 'The spider made it on purpose.', 'hammock', 4], bedigloo: [1350, 'Snow outside, warm inside.', 'bed', 3], treesnow: [3000, 'He never melts.', 'tree', 4],
  cagewire: [150, 'For one cat. A roomy cage with a soft mat.', 'cage', 1], cagesoft: [400, 'For one cat. A thick cushion, so it calms down faster.', 'cage', 2], cagepen: [700, 'For two cats that get along. Wide and open at the top.', 'cage', 3], cagewood: [1500, 'For three cats that get along. The fastest way to calm down.', 'cage', 4]
};
const CAT_KINDS = { litter: 'Litter boxes', bed: 'Beds', warm: 'Warm places', tree: 'Cat trees', tower: 'Cat towers', post: 'Scratching posts', tunnel: 'Tunnels', hammock: 'Hammocks', bowl: 'Food bowls', water: 'Water', feeder: 'Feeders', bath: 'Baths', dryer: 'Dryers', cage: 'Time out cages' };
const kindIs = k => PIECES_FOR_CATS[k]?.[2] || (/^litter/.test(k) ? 'litter' : ''), levelIs = k => PIECES_FOR_CATS[k]?.[3] || (k === 'litter' ? 1 : 0);
/* by level: how many visits a litter box is good for, how many packs a feeder holds (whatever the size of the house), how often a cat picks it, how much love a stay is worth, and how many days it takes one cat to cover it in fur */
const LITTER_FOR = [5, 5, 7, 9, 12], FEEDER_FOR = [12, 12, 24, 48, 96], PICKED = [1, 1.4, 2.4, 4, 7], JOY = [0, 1, 2.2, 3.6, 5.5], FUR_AFTER = [0, 6, 12, 21, 40], SHEDS = ['bed', 'tree', 'tower', 'hammock', 'tunnel'];
/* what each bowl holds: food in packs, water in drinks. many: one go fills it up. steady: no cat tips it over */
const BOWLS = { bowlplain: { k: 'food', max: 3 }, bowlraised: { k: 'food', max: 3 }, bowlslow: { k: 'food', max: 3, steady: 1, slow: 1 }, bowltrough: { k: 'food', max: 9, many: 1, steady: 1 }, waterbowl: { k: 'water', max: 18 }, waterwide: { k: 'water', max: 27 }, waterbottle: { k: 'water', max: 54, steady: 1 }, waterfount: { k: 'water', max: 36, steady: 1, runs: 1 } };
const holdText = k => BOWLS[k] ? `${BOWLS[k].max} ${BOWLS[k].k === 'food' ? 'packs' : 'drinks'}` : kindIs(k) === 'feeder' ? `${FEEDER_FOR[levelIs(k)]} packs` : ''; // for the shop
/* time out: how many cats fit in, and how much faster each level calms them */
const CAGE_FOR = { cagewire: 1, cagesoft: 1, cagepen: 2, cagewood: 3 }, CALMS = [1, 1, 1.35, 1.75, 2.25];
/* the two that clean themselves: the litter goes down a little with each visit instead of getting dirty */
const selfCleans = f => ['litterrake', 'litterglobe'].includes(baseOf(f.kind)), litterMax = f => LITTER_FOR[levelIs(f.kind)];
/* a colour is a number after the name, such as bed#3. Without a number a piece has its first colour, as in every old save */
const SKINS_N = 11, baseOf = s => String(s).split('#')[0], skinOf = s => +(String(s).split('#')[1] || 0), dyed = (k, n) => n ? k + '#' + n : k;
const PIECES_FOR_HOME = {
  sofa: [900, 'Seats'], couchg: [900, 'Seats'], couchb: [1300, 'Seats'], chair: [520, 'Seats'], chairr: [520, 'Seats'], beanbag: [380, 'Seats'], beanr: [380, 'Seats'], beany: [420, 'Seats'], tub: [460, 'Seats'], ottor: [260, 'Seats'], ottos: [280, 'Seats'], rugo: [450, 'Rugs'], rugs: [400, 'Rugs'], rugr: [300, 'Rugs'], rugpaw: [500, 'Rugs'], tv: [1100, 'TV and music'], tvbig: [2000, 'TV and music'], player: [850, 'TV and music'], fishbowl: [300, 'Fish'], tank: [950, 'Fish'],
  table: [480, 'Tables'], coffee: [420, 'Tables'], tsquare: [460, 'Tables'], toval: [440, 'Tables'], tside: [240, 'Tables'], lampo: [340, 'Lights'], lamps: [360, 'Lights'], plant: [320, 'Plants'], cactus: [300, 'Plants'], books: [650, 'Storage'], dresser: [780, 'Storage'],
  rugmoon: [520, 'Rugs'], sofamoon: [1500, 'Seats'], lampstar: [420, 'Lights'], palmpot: [380, 'Plants'], shelfsurf: [800, 'Storage'], tankcoral: [1400, 'Fish'], kotatsu: [900, 'Tables'], lampaper: [380, 'Lights'], tubkoi: [1300, 'Fish'], benchlog: [850, 'Seats'], tabletoad: [520, 'Tables'], lampcamp: [340, 'Lights'], tablemac: [520, 'Tables'], rugheart: [480, 'Rugs'], shelfjar: [900, 'Storage'],
  lampmush: [360, 'Lights'], lamplava: [420, 'Lights'], lampstring: [480, 'Lights'], lamparch: [560, 'Lights'], lampmoon: [520, 'Lights'], lamptank: [780, 'Lights'],
  lampneon: [450, 'Lights'], arcadecab: [1600, 'TV and music'], jukebox: [1500, 'TV and music'], tablepot: [620, 'Tables'], fernhang: [360, 'Plants'], pondlily: [1450, 'Fish'], sofacoffin: [1700, 'Seats'], candela: [460, 'Lights'], organ: [2200, 'TV and music'], rugflake: [520, 'Rugs'], pinesnow: [520, 'Plants'], rackwood: [600, 'Storage']
};
/* what goes with each theme that costs gold, in the order of THEMES: three for people, two for cats. Any of them looks fine in any theme */
const THEME_PIECES = [[], ['rugmoon', 'sofamoon', 'lampstar', 'bedcloud', 'towerrocket'], ['palmpot', 'shelfsurf', 'tankcoral', 'bedboat', 'postanchor'], ['kotatsu', 'lampaper', 'tubkoi', 'bedzabu', 'treetorii'], ['benchlog', 'tabletoad', 'lampcamp', 'towertree', 'posthive'], ['tablemac', 'rugheart', 'shelfjar', 'bedcup', 'postlolly'],
  ['lampneon', 'arcadecab', 'jukebox', 'postjoy', 'tunnelpix'], ['tablepot', 'fernhang', 'pondlily', 'bedpot', 'tunnelcan'], ['sofacoffin', 'candela', 'organ', 'towerclock', 'hammockweb'], ['rugflake', 'pinesnow', 'rackwood', 'bedigloo', 'treesnow']], MATCHES = 'Matches your theme', themeOf = id => THEME_PIECES.findIndex(l => l.includes(id));

/* the kinds in Storage: the same names as in the shops, but shelves for what the shop calls storage, and two for what no shop sells */
const HOME_KIND = k => ({ Storage: 'Shelves' })[k] || k, STORE_KINDS = [...Object.values(CAT_KINDS), ...new Set(Object.values(PIECES_FOR_HOME).map(q => HOME_KIND(q[1]))), 'Boxes', 'Statues'];
const groupOf = k => CAT_KINDS[kindIs(k = baseOf(k))] || HOME_KIND(PIECES_FOR_HOME[k]?.[1]) || (/^statue|^showcup/.test(k) ? 'Statues' : { bowls: 'Food bowls', lamp: 'Lights', rug: 'Rugs' }[k] || 'Boxes');

/* wearables: prices are in gold. place = where on the cat */
const PLACES = { hat: 'Head', glasses: 'Face', collar: 'Neck', charm: 'Neck', backpack: 'Back', cape: 'Back', coat: 'Body', mittens: 'Paws', anklet: 'Paws', ribbon: 'Tail', lantern: 'Tail', onesie: 'Body', apron: 'Body' };
const PLACE_ART = { Head: 'hat', Face: 'glasses', Neck: 'collar', Back: 'pack2', Paws: 'mitten', Tail: 'bowtie', Body: 'onesie' };
const WEARS = {
  cloth: { n: 'Plain collar', k: 'collar', p: 100, tier: 1 }, beads: { n: 'Bead anklet', k: 'anklet', p: 120, tier: 1 }, pink: { n: 'Pink ribbon', k: 'ribbon', p: 150, tier: 1 }, bow: { n: 'Bow tie', k: 'collar', p: 200, tier: 1 }, bell: { n: 'Brass bell', k: 'charm', p: 200, tier: 1 }, knit: { n: 'Knit mittens', k: 'mittens', p: 250, tier: 1 },
  beanie: { n: 'Knitted hat', k: 'hat', p: 300, tier: 1 }, snow: { n: 'Snow mittens', k: 'mittens', p: 300, tier: 1 }, satchel: { n: 'School pack', k: 'backpack', p: 400, tier: 1 }, round: { n: 'Round glasses', k: 'glasses', p: 400, tier: 1 }, straw: { n: 'Straw hat', k: 'hat', p: 450, tier: 1 }, party: { n: 'Party hat', k: 'hat', p: 500, tier: 1 },
  heart: { n: 'Heart charm', k: 'charm', p: 1000, tier: 2 }, gold: { n: 'Gold ribbon', k: 'ribbon', p: 1200, tier: 2 }, shades: { n: 'Sunglasses', k: 'glasses', p: 1400, tier: 2 }, acorn: { n: 'Acorn cap', k: 'hat', p: 1500, tier: 2 }, flower: { n: 'Flower hat', k: 'hat', p: 1800, tier: 2 }, pilot: { n: 'Pilot glasses', k: 'glasses', p: 2000, tier: 2 }, leaf: { n: 'Turtle pack', k: 'backpack', p: 2200, tier: 2 }, wizard: { n: 'Star hat', k: 'hat', p: 2500, tier: 2 },
  alien: { n: 'Alien cat onesie', k: 'onesie', p: 1000, tier: 3 }, bluelynx: { n: 'Blue Lynx', k: 'onesie', p: 1500, tier: 3 }, bee: { n: 'Bee onesie', k: 'onesie', p: 3000, tier: 3 }, pumpkin: { n: 'Pumpkin onesie', k: 'onesie', p: 4000, tier: 3 }, dino: { n: 'Dinosaur onesie', k: 'onesie', p: 5000, tier: 3 },
  duskwhisper: { n: 'Duskwhisper onesie', k: 'onesie', p: 2500, tier: 3 },
  dawnwing: { n: 'Dawnwing onesie', k: 'onesie', p: 2500, tier: 3 },
  berrycup: { n: 'Parfait onesie', k: 'onesie', p: 1500, tier: 3 },
  cookiepup: { n: 'Cookie onesie', k: 'onesie', p: 1750, tier: 3 },
  candywrap: { n: 'Lollipop onesie', k: 'onesie', p: 2500, tier: 3 },
  mallowcat: { n: 'Marshmallow onesie', k: 'onesie', p: 2250, tier: 3 },
  dairycow: { n: 'Cow onesie', k: 'onesie', p: 1000, tier: 3 },
  fortunecat: { n: 'Fortune Cat onesie', k: 'onesie', p: 2500, tier: 3 },
  petalpounce: { n: 'Petal Pounce onesie', k: 'onesie', p: 3500, tier: 3 },
  emberstripe: { n: 'Ember Stripe onesie', k: 'onesie', p: 5000, tier: 3 },
  stormmane: { n: 'Storm Mane onesie', k: 'onesie', p: 7000, tier: 3 },
  startail: { n: 'Star Tail', k: 'ribbon', p: 1200, tier: 2 },
  /* four sets, sold by the piece. Tier 9 is only for sale in the cat boutique */
  raincoat: { n: 'Yellow raincoat', k: 'coat', p: 1500, tier: 9, set: 'Rainy day' }, rainhat: { n: 'Rain hat', k: 'hat', p: 900, tier: 9, set: 'Rainy day' }, rainboots: { n: 'Rubber boots', k: 'mittens', p: 600, tier: 9, set: 'Rainy day' },
  headphones: { n: 'Headphones', k: 'hat', p: 1800, tier: 9, set: 'Pop star' }, heartglass: { n: 'Heart glasses', k: 'glasses', p: 1000, tier: 9, set: 'Pop star' }, legwarmers: { n: 'Leg warmers', k: 'mittens', p: 800, tier: 9, set: 'Pop star' },
  tiara: { n: 'Tiara', k: 'hat', p: 4000, tier: 9, set: 'Royal' }, pearls: { n: 'Pearl necklace', k: 'collar', p: 2000, tier: 9, set: 'Royal' }, royalcape: { n: 'Red velvet cape', k: 'cape', p: 6000, tier: 9, set: 'Royal' },
  batwings: { n: 'Bat wings', k: 'backpack', p: 2200, tier: 9, set: 'Spooky' }, witchhat: { n: 'Witch hat', k: 'hat', p: 1000, tier: 9, set: 'Spooky' }, ghost: { n: 'Ghost onesie', k: 'onesie', p: 3000, tier: 9, set: 'Spooky' },
  /* one for every place on the cat, also only from the boutique */
  chef: { n: 'Chef’s hat', k: 'hat', p: 1200, tier: 9 }, detective: { n: 'Detective hat', k: 'hat', p: 1600, tier: 9 }, monocle: { n: 'Monocle', k: 'glasses', p: 900, tier: 9 }, eyepatch: { n: 'Eye patch', k: 'glasses', p: 600, tier: 9 }, heromask: { n: 'Superhero mask', k: 'glasses', p: 1400, tier: 9 },
  sailor: { n: 'Sailor collar', k: 'collar', p: 1300, tier: 9 }, garland: { n: 'Flower garland', k: 'collar', p: 1100, tier: 9 }, jetpack: { n: 'Jetpack', k: 'backpack', p: 5000, tier: 9 }, angelwings: { n: 'Angel wings', k: 'backpack', p: 4500, tier: 9 }, balloons: { n: 'Bunch of balloons', k: 'backpack', p: 2400, tier: 9 },
  sneakers: { n: 'Sneakers', k: 'mittens', p: 900, tier: 9 }, skates: { n: 'Roller skates', k: 'mittens', p: 1800, tier: 9 }, bracelets: { n: 'Sparkle bracelets', k: 'anklet', p: 1500, tier: 9 }, tailwarmer: { n: 'Striped tail warmer', k: 'ribbon', p: 500, tier: 9 }, jingle: { n: 'Jingle bells', k: 'ribbon', p: 700, tier: 9 }, tailflag: { n: 'Little flag', k: 'ribbon', p: 800, tier: 9 },
  tuxedo: { n: 'Tuxedo', k: 'coat', p: 3500, tier: 9 }, kimono: { n: 'Kimono', k: 'coat', p: 4500, tier: 9 }, pyjamas: { n: 'Pyjamas', k: 'coat', p: 2000, tier: 9 },
  goldbell: { n: 'Golden bell collar', k: 'collar', p: 10000, tier: 4 }, moth: { n: 'Moth wings', k: 'backpack', p: 15000, tier: 4 }, space: { n: 'Space suit', k: 'onesie', p: 20000, tier: 4 },
  nightcape: { n: 'Night sky cape', k: 'cape', p: 0, tier: 5 }, firefly: { n: 'Firefly lantern', k: 'lantern', p: 0, tier: 5 }, moonhalo: { n: 'Full moon halo', k: 'hat', p: 0, tier: 5 }, sunpaws: { n: 'Sunset paw cuffs', k: 'mittens', p: 0, tier: 5 },
  /* only for winners of the grooming show */
  showbow: { n: 'Show ribbon', k: 'ribbon', p: 0, tier: 10 }, champcape: { n: 'Champion’s cape', k: 'cape', p: 0, tier: 10 },
  /* only from the calendar, in another colour each time round */
  pawscarf: { n: 'Paw print scarf', k: 'collar', p: 0, tier: 6 }, pawscarf2: { n: 'Blue paw print scarf', k: 'collar', p: 0, tier: 6 }, pawscarf3: { n: 'Green paw print scarf', k: 'collar', p: 0, tier: 6 },
  barista: { n: 'Barista apron', k: 'apron', p: 0, tier: 6 }, barista2: { n: 'Berry barista apron', k: 'apron', p: 0, tier: 6 }, barista3: { n: 'Midnight barista apron', k: 'apron', p: 0, tier: 6 },
  moonbell: { n: 'Moon bell collar', k: 'collar', p: 0, tier: 6 }, moonbell2: { n: 'Rose moon bell collar', k: 'collar', p: 0, tier: 6 }, moonbell3: { n: 'Silver moon bell collar', k: 'collar', p: 0, tier: 6 }
};
/* what bosses and old hunts left behind. These were hunt gear once and are only worn for looks now. Tier 7 and 8 are never drawn or dropped at random */
Object.assign(WEARS, {
  helmet: { n: 'Pot helmet', k: 'hat', p: 400, tier: 7 }, goggles: { n: 'Night goggles', k: 'glasses', p: 400, tier: 7 }, padded: { n: 'Padded collar', k: 'collar', p: 300, tier: 7 }, fish: { n: 'Fish charm', k: 'charm', p: 300, tier: 7 }, boxing: { n: 'Boxing mittens', k: 'mittens', p: 350, tier: 7 }, snack: { n: 'Snack pack', k: 'backpack', p: 450, tier: 7 }, spring: { n: 'Spring anklet', k: 'anklet', p: 300, tier: 7 }, racer: { n: 'Racing ribbon', k: 'ribbon', p: 300, tier: 7 },
  cap: { n: 'Delinquent cap', k: 'hat', p: 0, tier: 8, boss: 'pigeon', t: 'Worn by a bird who never once went to school.' },
  bandana: { n: 'Bandit’s bandana', k: 'collar', p: 0, tier: 8, boss: 'bandit', t: 'Smells of fish, bins and freedom.' },
  crown: { n: 'Bottle cap crown', k: 'hat', p: 0, tier: 8, boss: 'ratking', t: 'Five rats fought over it. A cat won.' },
  lily: { n: 'Lily pad hat', k: 'hat', p: 0, tier: 8, boss: 'crazyfrog', t: 'Still a bit wet. It croaks when you squeeze it.' },
  whistle: { n: 'Sergeant’s whistle', k: 'charm', p: 0, tier: 8, boss: 'sergeant', t: 'One blow, and every squirrel in the park stands up straight.' },
  general: { n: 'General’s hat', k: 'hat', p: 0, tier: 8, boss: 'goose', t: 'Won in the great battle for the bread crusts.' }
});

/* hunt gear. Each cat has four slots, and none of it is drawn on the cat. A piece is { id, slot, grade, rolls: [[stat, percent]], boss, on }.
   odds: how likely each stat is in that slot. A stat is never there twice on one piece */
const GEAR_SLOTS = [
  { n: 'Claws', one: 'claws', art: 'gclaws', odds: { atk: 40, hit: 28, skill: 18, charge: 11, hp: 3 } }, { n: 'Vest', one: 'vest', art: 'gvest', odds: { hp: 45, charge: 22, skill: 18, hit: 12, atk: 3 } },
  { n: 'Charm', one: 'charm', art: 'gcharm', odds: { skill: 36, charge: 34, hp: 14, atk: 8, hit: 8 } }, { n: 'Boots', one: 'boots', art: 'gboots', odds: { hit: 38, charge: 20, atk: 18, hp: 18, skill: 6 } }
];
const GEAR_STATS = { atk: 'Attack', hp: 'HP', skill: 'Skill damage', hit: 'Attack speed', charge: 'Charge speed' };
/* from and to: the percent of one line. sell: what the shop gives for a spare one */
const GRADES = [{ n: 'Common', from: 2, to: 3, sell: 1 }, { n: 'Rare', from: 4, to: 5, sell: 4 }, { n: 'Epic', from: 6, to: 7, sell: 10 }, { n: 'Unique', from: 8, to: 9, sell: 25 }, { n: 'Legendary', from: 10, to: 12, sell: 60 }];
const GR = { common: 0, rare: 1, epic: 2, unique: 3, legendary: 4 };
const BOSS_GEAR = {
  pigeon: { n: 'Pigeon Claws', slot: 0, art: 'bpigeon', bossN: 'Delinquent Pigeon', fx: 'The first hit on each enemy is 60% stronger.' }, bandit: { n: 'Bandit Boots', slot: 3, art: 'bbandit', bossN: 'Old Bandit', fx: 'Dashes hit 40% harder.' }, ratking: { n: 'Rat King Claws', slot: 0, art: 'bratking', bossN: 'Rat King', fx: 'A hit also hurts the nearest enemy.' },
  crazyfrog: { n: 'Crazy Frog Charm', slot: 2, art: 'bcrazyfrog', bossN: 'Crazy Frog', fx: 'The skill gauge fills 20% faster.' }, sergeant: { n: 'Sergeant Boots', slot: 3, art: 'bsergeant', bossN: 'Sergeant Squirrel', fx: 'Swipes hit 30% harder.' }, goose: { n: 'General Vest', slot: 1, art: 'bgoose', bossN: 'General Goose', fx: 'Enemies hurt this cat 15% less.' }
};
/* n lines for a slot. have: lines that are there already */
function rollLines(slot, grade, n, r = Math.random, have = []) { const { odds } = GEAR_SLOTS[slot], { from, to } = GRADES[grade], rolls = have.map(q => [...q]); while (rolls.length < n) { const left = Object.keys(odds).filter(k => !rolls.some(q => q[0] === k)); let at = r() * left.reduce((a, k) => a + odds[k], 0), k = left[left.length - 1]; for (const q of left) if ((at -= odds[q]) < 0) { k = q; break; } rolls.push([k, from + Math.floor(r() * (to - from + 1))]); } return rolls; }
const rollGear = (grade, slot, r = Math.random) => ({ slot, grade, rolls: rollLines(slot, grade, 3, r) }), rollBoss = (boss, r = Math.random) => ({ slot: BOSS_GEAR[boss].slot, grade: GR.unique, boss, rolls: rollLines(BOSS_GEAR[boss].slot, GR.unique, 2, r) });
const gearName = g => g.boss ? BOSS_GEAR[g.boss].n : `${GRADES[g.grade].n} ${GEAR_SLOTS[g.slot].one}`, gearWorth = g => g.rolls.reduce((a, q) => a + q[1], 0), sellPrice = g => GRADES[g.grade].sell;
/* best first: the colour, then all lines together */
const byBest = (a, b) => b.grade - a.grade || gearWorth(b) - gearWorth(a) || b.id - a.id;
/* what the 14 pieces from before became: in which slot, and which stat was which */
const OLD_GEAR = { helmet: 1, goggles: 0, padded: 1, fish: 2, boxing: 0, snack: 2, spring: 3, racer: 3, cap: 'pigeon', bandana: 'bandit', crown: 'ratking', lily: 'crazyfrog', whistle: 'sergeant', general: 'goose' }, OLD_STATS = ['atk', 'hp', 'skill', 'hit'];
const STATS = ['Attack power', 'HP', 'Skill power', 'Attack speed'];

/* the house and the cafe */
/* the house is one room. Each size is about twice as big as the one before; w and d count squares */
const HOUSE = [ { cats: 3, p: 0, n: 'Starting house', w: 8, d: 8 }, { cats: 6, p: 500, n: 'Small house', w: 12, d: 11 }, { cats: 10, p: 5000, n: 'Family house', w: 16, d: 16 }, { cats: 16, p: 15000, n: 'Large house', w: 24, d: 21 }, { cats: 21, p: 35000, n: 'Huge house', w: 32, d: 32 } ];
const CAFE = [{ cats: 5, work: 3, p: 0, g: 100, tables: 5 }, { cats: 10, work: 4, p: 1000, g: 120, tables: 6 }, { cats: 15, work: 6, p: 2500, g: 145, tables: 7 }, { cats: 20, work: 8, p: 5000, g: 175, tables: 8 }, { cats: 25, work: 10, p: 10000, g: 210, tables: 9 }];
const MENU_UP = [{ n: 'Coffee and tea', p: 0, g: 0 }, { n: 'Cakes', p: 800, g: 10, art: 'cake' }, { n: 'Lunches', p: 2000, g: 25, art: 'sandwich' }, { n: 'Chef’s menu', p: 4500, g: 45, art: 'soup' }]; // g counts everything on the menu so far
/* what else the cafe can have, each bought once. tip: gold more for a petting round with full marks */
const CAFE_UPS = {
  seats: { tab: 'comfort', n: 'Comfy seats', t: 'Visitors wait 3 s longer', p: 250, art: 'sofa' }, tray: { tab: 'comfort', n: 'Serving tray', t: 'Carry two dishes at once', p: 450, art: 'lid' }, kids: { tab: 'comfort', n: 'Kids’ corner', t: 'Wild kids calm in 3 taps, not 5', p: 300, art: 'ball' },
  sign: { tab: 'away', n: 'Street sign', t: '8g more an hour', p: 500, art: 'flag' }, climb: { tab: 'away', n: 'Climbing spots', t: 'Cats at work tire half as fast', p: 600, art: 'post' }, till: { tab: 'away', n: 'Bigger till', t: 'Holds 24 hours of gold, not 8', p: 800, art: 'coin' },
  corner: { tab: 'pet', n: 'Petting corner', t: 'One-minute petting rounds', p: 1500, art: 'palm', size: 1 }, brush: { tab: 'tools', n: 'Soft brushes', t: '10g more a round', p: 300, tip: 10, art: 'brush', after: 'corner' }, treat: { tab: 'tools', n: 'Treat cups', t: '15g more a round', p: 450, tip: 15, art: 'treat', after: 'corner' }, feather: { tab: 'tools', n: 'Feather wands', t: '20g more a round', p: 600, tip: 20, art: 'feather', after: 'corner' }
};
const START_GOLD = 1000, GROOM = 450, GROOM_SUB = 540, VET_ILL = 300, VET_HURT = 100, VET_NIP = 200, DRAW = 300, DRAW5 = 1500, SURE = 50;
const MACHINES = [{ id: 'a', n: 'Moonlit machine', c: 0x5a4f9a, sets: [['khao', 'nightcape'], ['lykoi', 'moonhalo']] }, { id: 'b', n: 'Sunset machine', c: 0xe08a3c, sets: [['toyger', 'firefly'], ['savannah', 'sunpaws']] }];
