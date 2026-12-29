/* goods.js: everything that has a price. A new item is one more line. Prices are in gold (g). */
/* food: q = quality 1 to 3. Better food keeps a cat full for longer. c = its colour in the bowl.
   ty = the type of food and v = its flavour: every cat has a favourite flavour of each type (tasteOf in core/sim.js) */
const FOODS = {
  basic: { n: 'Chicken kibble', p: 10, q: 1, art: 'pack_y', c: 0xa8683a, ty: 'kibble', v: 'chicken' }, basicf: { n: 'Fish kibble', p: 10, q: 1, art: 'pack_b', c: 0x8d7a6a, ty: 'kibble', v: 'fish' }, basicb: { n: 'Beef kibble', p: 10, q: 1, art: 'pack_r', c: 0x7a4030, ty: 'kibble', v: 'beef' },
  rich: { n: 'Rich chicken kibble', p: 20, q: 2, art: 'food_y', c: 0xb0713a, ty: 'kibble', v: 'chicken' }, richf: { n: 'Rich fish kibble', p: 20, q: 2, art: 'food_b', c: 0x94806a, ty: 'kibble', v: 'fish' }, richb: { n: 'Rich beef kibble', p: 20, q: 2, art: 'food', c: 0x8a4a34, ty: 'kibble', v: 'beef' },
  biscuit: { n: 'Fish biscuits', p: 25, q: 2, art: 'treat_b', c: 0xb9a88f, ty: 'biscuit', v: 'fish' }, biscuitc: { n: 'Chicken biscuits', p: 25, q: 2, art: 'treat', c: 0xd9a85f, ty: 'biscuit', v: 'chicken' }, biscuitk: { n: 'Cheese biscuits', p: 25, q: 2, art: 'treat_y', c: 0xf0c25a, ty: 'biscuit', v: 'cheese' },
  tuna: { n: 'Tuna', p: 30, q: 2, art: 'tuna', c: 0xe0a08c, ty: 'can', v: 'fish' }, canc: { n: 'Chicken in jelly', p: 30, q: 2, art: 'tuna_y', c: 0xe8c890, ty: 'can', v: 'chicken' }, canb: { n: 'Beef in gravy', p: 30, q: 2, art: 'tuna_r', c: 0x9a5240, ty: 'can', v: 'beef' },
  fish: { n: 'Fresh fish', p: 50, q: 3, art: 'fish', c: 0x8fb4cc, ty: 'fresh', v: 'fish' }, roast: { n: 'Roast chicken', p: 50, q: 3, art: 'drumstick', c: 0xd99a56, ty: 'fresh', v: 'chicken' }, shrimp: { n: 'Fresh shrimp', p: 50, q: 3, art: 'shrimp', c: 0xf7a8b4, ty: 'fresh', v: 'shrimp' }
};
const DRINKS = {
  water: { n: 'Fresh water', p: 0, q: 1, art: 'water', c: 0x9fdcf2 }, milk: { n: 'Cat milk', p: 20, q: 2, art: 'milk', c: 0xf4efe6, ty: 'milk', v: 'plain' }, goat: { n: 'Goat’s milk', p: 25, q: 2, art: 'milk_g', c: 0xf2f0dc, ty: 'milk', v: 'goat' }, cream: { n: 'Creamy milk', p: 35, q: 2, art: 'milk_y', c: 0xfbeecb, ty: 'milk', v: 'cream' },
  soup: { n: 'Fish soup', p: 50, q: 3, art: 'soup_b', c: 0xe7a24e, ty: 'soup', v: 'fish' }, soupc: { n: 'Chicken soup', p: 50, q: 3, art: 'soup_y', c: 0xf0d28a, ty: 'soup', v: 'chicken' }, soupb: { n: 'Beef soup', p: 50, q: 3, art: 'soup', c: 0xa8603c, ty: 'soup', v: 'beef' }
};
/* treats are fed by hand, on a cat's own page */
const TREATS = { pureec: { n: 'Chicken puree', p: 15, art: 'puree_y', c: 0xf0c890, ty: 'puree', v: 'chicken' }, pureet: { n: 'Tuna puree', p: 15, art: 'puree_b', c: 0xe0a08c, ty: 'puree', v: 'tuna' }, purees: { n: 'Shrimp puree', p: 15, art: 'puree_p', c: 0xf7a8b4, ty: 'puree', v: 'shrimp' } };
const FLAVOURS = { kibble: ['chicken', 'fish', 'beef'], biscuit: ['fish', 'chicken', 'cheese'], can: ['fish', 'chicken', 'beef'], fresh: ['fish', 'chicken', 'shrimp'], milk: ['plain', 'goat', 'cream'], soup: ['fish', 'chicken', 'beef'], puree: ['chicken', 'tuna', 'shrimp'] };
const FOOD_TYPES = { kibble: 'Dry food', biscuit: 'Dry food', can: 'Wet food', fresh: 'Wet food', milk: 'Wet food', soup: 'Wet food', puree: 'Wet food' };
const EXTRAS = { // supplements: one cat, one day, one at a time
  oil: { n: 'Coat oil', p: 40, art: 'oil', t: 'Gets dirty half as fast today.' }, calm: { n: 'Calming treat', p: 40, art: 'treat', t: 'Starts fewer fights today.' }, vita: { n: 'Vitamins', p: 40, art: 'medicine', t: 'A filthy cat can’t make it dirty today.' }
};
const TOYS = { // move: how the cats take it
  string: { n: 'String', p: 0, art: 'string' }, ball: { n: 'Ball', p: 40, art: 'ball', t: 'Rolls. Cats chase it.' }, yarn: { n: 'Yarn', p: 40, art: 'yarn', t: 'Soft, and rolls for ages.' }, mouse: { n: 'Toy mouse', p: 60, art: 'mouse', t: 'For pouncing.' }, wand: { n: 'Feather wand', p: 80, art: 'play', t: 'Every cat wants it.' }, feather: { n: 'Feather', p: 30, art: 'feather', t: 'Floats and drops.' }, spring: { n: 'Spring', p: 40, art: 'spring', t: 'Hops away when hit.' }, laser: { n: 'Light dot', p: 150, art: 'laser', t: 'Never caught.' }
};
const BRUSHES = { basic: { n: 'Basic brush', p: 0, art: 'brush' }, wide: { n: 'Wide comb', p: 150, art: 'comb', t: 'For long coats. The basic brush works half as well on them.' }, cloth: { n: 'Damp cloth', p: 0, art: 'cloth' } };
const CARE = { litter: { n: 'Bag of litter', p: 30, art: 'litter', t: 'Fresh litter for one box.' }, spray: { n: 'Pee spray', p: 40, art: 'spray', t: 'Ten spots. A stray won’t go there again.', x: 10 } };

/* furniture: shop = who sells it, use = what cats do there, mess = can get messy. Shapes are in home/furniture.js */
const PIECES_FOR_CATS = {
  post: [200, 'Cats scratch it.'], bed: [250, 'Cats sleep in it.'], tunnel: [400, 'Cats run through it.'], tree: [600, 'Cats climb it and nap on top.'], hammock: [450, 'Cats nap in it.'], tower: [1500, 'The highest spot in the room.'], litter2: [150, 'A second litter box, in wood.'], bath: [900, 'Drag a cat in. It comes out clean.'], feeder: [350, 'Holds food for the whole house for a day.']
};
const PIECES_FOR_HOME = {
  sofa: [900, 'Seats'], couchg: [900, 'Seats'], couchb: [1300, 'Seats'], chair: [520, 'Seats'], chairr: [520, 'Seats'], beanbag: [380, 'Seats'], beanr: [380, 'Seats'], beany: [420, 'Seats'], tub: [460, 'Seats'], ottor: [260, 'Seats'], ottos: [280, 'Seats'], rugo: [450, 'Rugs'], rugs: [400, 'Rugs'], rugr: [300, 'Rugs'], rugpaw: [500, 'Rugs'], tv: [1100, 'TV and music'], tvbig: [2000, 'TV and music'], player: [850, 'TV and music'], fishbowl: [300, 'Fish'], tank: [950, 'Fish'],
  table: [480, 'Tables'], coffee: [420, 'Tables'], tsquare: [460, 'Tables'], toval: [440, 'Tables'], tside: [240, 'Tables'], lampo: [340, 'Lights'], lamps: [360, 'Lights'], plant: [320, 'Plants'], cactus: [300, 'Plants'], books: [650, 'Storage'], dresser: [780, 'Storage']
};

/* wearables: 12 plain, 8 cuter, 3 onesies, 3 rare, and two that only the arcade has. place = where on the cat */
const PLACES = { hat: 'Head', glasses: 'Face', collar: 'Neck', charm: 'Neck', backpack: 'Back', cape: 'Back', mittens: 'Paws', anklet: 'Paws', ribbon: 'Tail', lantern: 'Tail', onesie: 'Body' };
const PLACE_ART = { Head: 'hat', Face: 'glasses', Neck: 'collar', Back: 'pack2', Paws: 'mitten', Tail: 'bowtie', Body: 'onesie' };
const WEARS = {
  cloth: { n: 'Plain collar', k: 'collar', p: 100, tier: 1 }, beads: { n: 'Bead anklet', k: 'anklet', p: 120, tier: 1 }, pink: { n: 'Pink ribbon', k: 'ribbon', p: 150, tier: 1 }, bow: { n: 'Bow tie', k: 'collar', p: 200, tier: 1 }, bell: { n: 'Brass bell', k: 'charm', p: 200, tier: 1 }, knit: { n: 'Knit mittens', k: 'mittens', p: 250, tier: 1 },
  beanie: { n: 'Knitted hat', k: 'hat', p: 300, tier: 1 }, snow: { n: 'Snow mittens', k: 'mittens', p: 300, tier: 1 }, satchel: { n: 'School pack', k: 'backpack', p: 400, tier: 1 }, round: { n: 'Round glasses', k: 'glasses', p: 400, tier: 1 }, straw: { n: 'Straw hat', k: 'hat', p: 450, tier: 1 }, party: { n: 'Party hat', k: 'hat', p: 500, tier: 1 },
  heart: { n: 'Heart charm', k: 'charm', p: 1000, tier: 2 }, gold: { n: 'Gold ribbon', k: 'ribbon', p: 1200, tier: 2 }, shades: { n: 'Sunglasses', k: 'glasses', p: 1400, tier: 2 }, acorn: { n: 'Acorn cap', k: 'hat', p: 1500, tier: 2 }, flower: { n: 'Flower hat', k: 'hat', p: 1800, tier: 2 }, pilot: { n: 'Pilot glasses', k: 'glasses', p: 2000, tier: 2 }, leaf: { n: 'Turtle pack', k: 'backpack', p: 2200, tier: 2 }, wizard: { n: 'Star hat', k: 'hat', p: 2500, tier: 2 },
  bee: { n: 'Bee onesie', k: 'onesie', p: 3000, tier: 3 }, pumpkin: { n: 'Pumpkin onesie', k: 'onesie', p: 4000, tier: 3 }, dino: { n: 'Dinosaur onesie', k: 'onesie', p: 5000, tier: 3 },
  goldbell: { n: 'Golden bell collar', k: 'collar', p: 10000, tier: 4 }, moth: { n: 'Moth wings', k: 'backpack', p: 15000, tier: 4 }, space: { n: 'Space suit', k: 'onesie', p: 20000, tier: 4 },
  nightcape: { n: 'Night sky cape', k: 'cape', p: 0, tier: 5 }, firefly: { n: 'Firefly lantern', k: 'lantern', p: 0, tier: 5 }
};
/* hunt gear: two slots of different kinds. Plain pieces roll stats, boss pieces also have an effect */
const GEARS = {
  helmet: { n: 'Pot helmet', k: 'hat' }, goggles: { n: 'Night goggles', k: 'glasses' }, padded: { n: 'Padded collar', k: 'collar' }, fish: { n: 'Fish charm', k: 'charm' }, boxing: { n: 'Boxing mittens', k: 'mittens' }, snack: { n: 'Snack pack', k: 'backpack' }, spring: { n: 'Spring anklet', k: 'anklet' }, racer: { n: 'Racing ribbon', k: 'ribbon' },
  cap: { n: 'Delinquent cap', k: 'hat', boss: 'pigeon', fx: 'The first hit on each enemy is stronger.', t: 'Worn by a bird who never once went to school.' },
  bandana: { n: 'Bandit’s bandana', k: 'collar', boss: 'bandit', fx: 'Dashes hit harder.', t: 'Smells of fish, bins and freedom.' },
  crown: { n: 'Bottle cap crown', k: 'hat', boss: 'ratking', fx: 'A hit also hurts the enemy closest to it.', t: 'Five rats fought over it. A cat won.' }
};
const GEAR_PRICE = 200, SELL_PRICE = 10, STATS = ['Attack power', 'HP', 'Skill power', 'Attack speed'];
const rollGear = (key, r = Math.random) => { const boss = GEARS[key].boss, n = boss ? 2 : r() < .5 ? 1 : 2, left = [0, 1, 2, 3], rolls = []; for (let i = 0; i < n; i++) { const s = left.splice(Math.floor(r() * left.length), 1)[0], [a, b] = boss ? [6, 8] : n === 1 ? [6, 10] : [3, 5]; rolls.push([s, a + Math.floor(r() * (b - a + 1))]); } return { key, rolls, stars: boss ? 1 : 0 }; };

/* the house and the cafe */
/* the house is one room. Each size is about twice as big as the one before; w and d count squares */
const HOUSE = [ { cats: 3, p: 0, n: 'Starting house', w: 8, d: 8 }, { cats: 6, p: 500, n: 'Small house', w: 12, d: 11, feeder: 12 }, { cats: 10, p: 5000, n: 'Family house', w: 16, d: 16, feeder: 20 }, { cats: 16, p: 15000, n: 'Large house', w: 24, d: 21, feeder: 32 }, { cats: 21, p: 35000, n: 'Huge house', w: 32, d: 32, feeder: 42 } ];
const CAFE = [{ cats: 5, work: 3, p: 0, g: 100 }, { cats: 10, work: 4, p: 2000, g: 115 }, { cats: 15, work: 5, p: 5000, g: 130 }, { cats: 20, work: 6, p: 10000, g: 145 }, { cats: 25, work: 7, p: 20000, g: 160 }];
const MENU_UP = [{ n: 'Coffee and tea', p: 0, g: 0 }, { n: 'Cakes', p: 1500, g: 5 }, { n: 'Lunches', p: 4000, g: 10 }, { n: 'Chef’s menu', p: 9000, g: 15 }];
const START_GOLD = 1000, GROOM = 450, GROOM_SUB = 540, VET_ILL = 300, VET_HURT = 100, DRAW = 300, DRAW5 = 1500, SURE = 50;
const MACHINES = [{ id: 'a', n: 'Moonlit machine', cat: 'khao', wear: 'nightcape', c: 0x5a4f9a }, { id: 'b', n: 'Sunset machine', cat: 'toyger', wear: 'firefly', c: 0xe08a3c }];
