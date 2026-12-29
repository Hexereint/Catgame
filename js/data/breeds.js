/* breeds.js: the 16 breeds, the two arcade breeds and the mixed strays.
   Only facts and numbers live here, no drawing, so the tests can read it without a browser.
   body: the soft shape (see cat-model.js). coat: what the breed allows. st: attack power, HP, skill power, attack speed (1 to 5). */
const FURS = { // name, base, darker marks, pale parts
  black: ['Black', 0x3d3848, 0x2c2836, 0x57505f], grey: ['Grey', 0x8593a8, 0x5e6a80, 0xb4bfcd], silver: ['Silver', 0xc6cad2, 0x5a5866, 0xf2f0ee], brown: ['Brown', 0xa87c50, 0x50382c, 0xe8d0ac],
  orange: ['Orange', 0xe89a4c, 0xc4622c, 0xfbe3c0], cream: ['Cream', 0xf0d3a4, 0xd9ab70, 0xfdf0da], white: ['White', 0xfaf5ec, 0xe9dfd6, 0xfaf5ec], golden: ['Golden', 0xdd9a4a, 0x4c2b1e, 0xf9e6c4],
  snow: ['Snow', 0xefe3d0, 0x9c7a62, 0xfaf5ec], cinnamon: ['Cinnamon', 0xc4783e, 0x8a4a2a, 0xeec294], ruddy: ['Warm brown', 0xb8743c, 0x5a3424, 0xe8b880], fawn: ['Fawn', 0xd8b698, 0xa8846c, 0xf2dfca],
  russian: ['Grey', 0x7f90ab, 0x6a7a95, 0x9db0c6], pink: ['Pink', 0xe9bda6, 0xcf957f, 0xf3cdb8], toyger: ['Orange', 0xee8a34, 0x33222a, 0xfff3e0]
};
const POINTS = { // ears, face, legs and tail; the half shade; the body
  seal: ['Seal point', 0x48312a, 0xc2a37c, 0xeadcc2], blue: ['Blue point', 0x5d5a75, 0xbdb7c2, 0xebe6e4], chocolate: ['Chocolate point', 0x7a4c38, 0xd0b094, 0xf3e8d8], lilac: ['Lilac point', 0xa08a96, 0xd6c8c8, 0xf4ecea], red: ['Red point', 0xd8824a, 0xeec090, 0xfbeedb]
};
const IRIS = { blue: 0x4a9cf4, ice: 0x86c6f6, aqua: 0x62c4c0, green: 0x8fcf5c, vivid: 0x57c878, gold: 0xe6b83c, copper: 0xe98a2c, amber: 0xf0a030 };
const PATTERNS = { solid: '', tabby: 'tabby', blotch: 'marbled', spot: 'spotted', rosette: 'spotted', tick: '', calico: 'calico', tortie: 'tortoiseshell', point: '', skin: '' };

const BASIC = { fat: .95, leg: 1, head: .082, cheek: .95, muzzle: .004, ear: .064, earW: .036, earOut: .012, neck: 1.02, tail: .031, plume: false, fluff: 0, size: 1.04, lid: 0x3a2028, eyeGap: .038, nose: 0xb87064, voice: 600 };
const PLUME = [.036, .06, .08, .086, .074, .05, .024];
const long = o => Object.assign({}, BASIC, { plume: true, fluff: 1, smoothBody: .12, margin: .0825, tailShape: PLUME, neck: 1.25, coatLen: 'long', long: true }, o);
const short = o => Object.assign({}, BASIC, { coatLen: 'short' }, o);
const ANY = ['black', 'grey', 'silver', 'brown', 'orange', 'cream', 'white'], TABBY = ['silver', 'brown', 'orange', 'grey', 'cream'];
/* rules: kinds = [pattern, colours, weight]; white = chance of white patches; eye = colours; pt = point colours */
const BREED_LIST = {
  coon: { n: 'Maine Coon', shape: 'big', rare: 2, traits: ['gentle', 'hunter', 'independent'], st: [5, 4, 2, 1], skill: 'fetch', body: long({ fat: 1.12, leg: 1.16, head: .09, cheek: 1, muzzle: .016, ear: .07, earW: .037, earOut: .012, size: 1.18, face: 'coon', tufts: 1, voice: 620, nose: 0xb5675a }), rules: { kinds: [['tabby', TABBY, 6], ['solid', ANY, 3], ['tortie', ['black'], 1]], white: .4, eye: ['green', 'gold', 'copper'] } },
  ragdoll: { n: 'Ragdoll', shape: 'big', rare: 2, traits: ['gentle', 'cuddly', 'lazy'], st: [4, 4, 3, 1], skill: 'flop', body: long({ fat: 1.1, leg: 1.08, head: .088, cheek: 1.05, muzzle: 0, ear: .045, earW: .034, earOut: .008, size: 1.12, face: 'ragdoll', lid: 0x2c1d1c, nose: 0xc77f7f, voice: 560 }), rules: { kinds: [['point', ['seal', 'blue', 'chocolate', 'lilac'], 1]], white: .6, eye: ['ice'] } },
  forest: { n: 'Norwegian Forest Cat', shape: 'big', rare: 2, traits: ['climber', 'independent', 'motherly'], st: [5, 2, 4, 1], skill: 'treetop', body: long({ fat: 1.06, leg: 1.14, head: .086, cheek: .82, muzzle: .012, ear: .058, earW: .036, earOut: .024, size: 1.14, face: 'coon', tufts: 1, voice: 600 }), rules: { kinds: [['tabby', TABBY, 5], ['solid', ANY, 3], ['tortie', ['black'], 1]], white: .6, eye: ['green', 'gold', 'copper'] } },
  siberian: { n: 'Siberian', shape: 'big', rare: 2, traits: ['clever', 'calm', 'playful'], st: [4, 3, 3, 2], skill: 'coat', body: long({ fat: 1.24, leg: 1.12, head: .092, cheek: 1.2, muzzle: 0, ear: .056, earW: .037, earOut: .014, size: 1.1, face: 'sturdy', voice: 580 }), rules: { kinds: [['tabby', TABBY, 5], ['solid', ANY, 2], ['point', ['seal', 'blue', 'red'], 1]], white: .35, eye: ['green', 'gold', 'copper'] } },
  british: { n: 'British Shorthair', shape: 'round', rare: 1, traits: ['greedy', 'calm', 'quiet'], st: [3, 5, 2, 2], skill: 'wall', body: short({ fat: 1.2, leg: 1.22, head: .096, cheek: 1.3, muzzle: -.012, ear: .05, earW: .035, earOut: .014, neck: 1.3, tail: .042, fluff: .3, size: 1.02, face: 'persian', eyeGap: .046, lid: 0x39404f, voice: 470 }), rules: { kinds: [['solid', ['grey', 'grey', 'grey', 'black', 'cream', 'white'], 6], ['tabby', ['silver', 'brown', 'orange'], 2]], white: .2, eye: ['gold', 'copper'], silverEye: 'green' } },
  persian: { n: 'Persian', shape: 'round', rare: 2, traits: ['gentle', 'quiet', 'lazy'], st: [2, 4, 5, 1], skill: 'calm', body: long({ fat: 1.22, leg: 1.2, head: .096, cheek: 1.25, muzzle: -.024, ear: .024, earW: .03, earOut: .014, neck: 1.35, tail: .054, tailShape: null, smoothBody: 0, margin: 0, fluff: 1.2, noFur: 1, size: .98, face: 'persian', eyeGap: .05, lid: 0x7a3d1e, nose: 0xc9706a, voice: 450, coatLen: 'very' }), rules: { kinds: [['solid', ANY, 4], ['tabby', ['orange', 'silver', 'cream', 'brown'], 4], ['point', ['seal', 'blue', 'red'], 1]], white: .25, eye: ['copper'], silverEye: 'green' } },
  angora: { n: 'Turkish Angora', shape: 'slim', rare: 2, traits: ['clever', 'climber', 'bold'], st: [1, 3, 4, 4], skill: 'charge', body: long({ fat: .86, leg: .88, head: .078, cheek: .72, muzzle: .012, ear: .066, earW: .036, earOut: .014, neck: .95, fluff: .5, tailShape: [.03, .05, .068, .074, .066, .046, .022], size: 1.0, face: 'elf', noFur: 1, voice: 700 }), rules: { kinds: [['solid', ['white', 'white', 'white', 'white', 'black', 'grey', 'cream', 'orange'], 5], ['tabby', ['silver', 'orange'], 1]], white: .2, eye: ['blue', 'green', 'gold', 'amber'], odd: .2 } },
  exotic: { n: 'Exotic Shorthair', shape: 'round', rare: 1, traits: ['gentle', 'quiet', 'playful'], st: [3, 4, 2, 3], skill: 'pillow', body: short({ fat: 1.18, leg: 1.2, head: .097, cheek: 1.28, muzzle: -.024, ear: .036, earW: .032, earOut: .014, neck: 1.25, tail: .045, fluff: .35, size: .96, face: 'persian', eyeGap: .05, voice: 480 }), rules: { kinds: [['solid', ANY, 3], ['tabby', ['orange', 'silver', 'cream', 'brown'], 5], ['point', ['seal', 'blue', 'red'], 1]], white: .4, eye: ['copper'], silverEye: 'green' } },
  american: { n: 'American Shorthair', shape: 'muscle', rare: 0, traits: ['calm', 'quiet', 'hunter'], st: [4, 3, 2, 3], skill: 'pest', body: short({ fat: 1.06, leg: 1.1, head: .088, cheek: 1.12, muzzle: .002, ear: .06, size: 1.06, face: 'sturdy', voice: 540 }), rules: { kinds: [['blotch', TABBY, 4], ['tabby', TABBY, 4], ['solid', ANY, 2], ['calico', ['orange'], 1]], white: .35, eye: ['gold'], silverEye: 'green' } },
  bengal: { n: 'Bengal', shape: 'muscle', rare: 2, traits: ['playful', 'bold', 'mischievous'], st: [4, 2, 1, 5], skill: 'dash', body: short({ fat: .95, leg: 1, head: .08, cheek: .92, muzzle: .01, ear: .038, earW: .031, earOut: .008, size: 1.08, face: 'bengal', lid: 0x3a2018, nose: 0xb0605a, voice: 640 }), rules: { kinds: [['rosette', ['golden', 'silver', 'snow'], 5], ['blotch', ['golden', 'silver', 'snow'], 2]], white: 0, eye: ['green', 'gold'], snowEye: ['ice', 'aqua'] } },
  russian: { n: 'Russian Blue', shape: 'muscle', rare: 1, traits: ['shy', 'quiet', 'clever'], st: [2, 2, 5, 3], skill: 'shadow', body: short({ fat: .86, leg: .9, head: .08, cheek: .86, muzzle: .006, ear: .054, earW: .036, earOut: .018, neck: .96, tail: .029, size: 1.0, face: 'elf', lid: 0x343c4e, nose: 0x5f6678, voice: 610 }), rules: { kinds: [['solid', ['russian'], 1]], white: 0, eye: ['vivid'], one: 1 } },
  abyssinian: { n: 'Abyssinian', shape: 'muscle', rare: 1, traits: ['curious', 'climber', 'playful'], st: [3, 2, 3, 4], skill: 'look', body: short({ fat: .86, leg: .88, head: .078, cheek: .82, muzzle: .01, ear: .064, earW: .038, earOut: .016, neck: .92, tail: .028, size: 1.0, face: 'sturdy', lid: 0x3a2018, voice: 660 }), rules: { kinds: [['tick', ['ruddy', 'cinnamon', 'grey', 'fawn'], 1]], white: 0, eye: ['gold', 'green'] } },
  sphynx: { n: 'Sphynx', shape: 'light', rare: 2, traits: ['cuddly', 'chatty', 'greedy'], st: [2, 3, 5, 2], skill: 'huddle', body: short({ fat: .94, leg: .82, head: .08, cheek: .84, muzzle: .004, ear: .082, earW: .046, earOut: .036, neck: .72, tail: .019, size: .98, face: 'elf', lid: 0x8a5048, nose: 0xcf8078, voice: 720, coatLen: 'none' }), rules: { kinds: [['skin', ['pink', 'pink', 'grey', 'black', 'cream'], 1]], white: 0, eye: ['aqua', 'blue', 'green', 'gold'] } },
  devon: { n: 'Devon Rex', shape: 'light', rare: 1, traits: ['mischievous', 'cuddly', 'climber'], st: [3, 1, 4, 4], skill: 'ride', body: short({ fat: .84, leg: .84, head: .08, cheek: .96, muzzle: -.006, ear: .07, earW: .048, earOut: .042, neck: .76, tail: .022, size: .95, face: 'elf', voice: 740 }), rules: { kinds: [['solid', ANY, 4], ['tabby', TABBY, 2], ['calico', ['orange'], 1]], white: .3, eye: ['green', 'gold', 'blue', 'copper'], wavy: 1 } },
  siamese: { n: 'Siamese', shape: 'slim', rare: 1, traits: ['chatty', 'cuddly', 'playful'], st: [2, 2, 3, 5], skill: 'call', body: short({ fat: .84, leg: .84, head: .076, cheek: .75, muzzle: .02, ear: .072, earW: .037, earOut: .022, neck: .85, tail: .023, size: 1.02, face: 'siamese', lid: 0x2d2a42, eyeGap: .037, nose: 0x57506a, voice: 760 }), rules: { kinds: [['point', ['seal', 'chocolate', 'blue', 'lilac'], 1]], white: 0, eye: ['blue'] } },
  munchkin: { n: 'Munchkin', shape: 'muscle', rare: 1, traits: ['curious', 'bold', 'playful'], st: [3, 3, 2, 4], skill: 'slide', body: short({ fat: 1, leg: 1.06, head: .086, cheek: 1.02, muzzle: 0, ear: .062, size: .98, legs: .62, face: 'sturdy', voice: 690 }), rules: { kinds: [['solid', ANY, 4], ['tabby', TABBY, 4], ['calico', ['orange'], 1]], white: .55, eye: ['gold', 'green', 'copper', 'blue'] } },
  khao: { n: 'Khao Manee', shape: 'muscle', rare: 3, arcade: 1, traits: ['clever', 'chatty', 'shy'], st: [2, 3, 4, 3], skill: 'gems', body: short({ fat: .9, leg: .92, head: .078, cheek: .85, muzzle: .012, ear: .058, earW: .036, earOut: .016, neck: .92, tail: .027, size: 1.02, face: 'siamese', lid: 0x5a4a52, nose: 0xe59a98, voice: 700 }), rules: { kinds: [['solid', ['white'], 1]], white: 0, eye: ['blue'], odd: 1 } },
  toyger: { n: 'Toyger', shape: 'muscle', rare: 3, arcade: 1, traits: ['cuddly', 'calm', 'playful'], st: [3, 4, 3, 2], skill: 'tiger', body: short({ fat: 1, leg: 1.06, head: .083, cheek: 1.02, muzzle: .008, ear: .046, earW: .034, tail: .033, size: 1.08, face: 'bengal', lid: 0x33201c, nose: 0xc46a5c, voice: 600 }), rules: { kinds: [['tiger', ['toyger'], 1]], white: 0, eye: ['gold'], one: 1 } },
  mixed: { n: 'Mixed cat', shape: 'muscle', rare: 0, stray: 1, traits: null, st: [3, 3, 3, 3], skill: 'nine', body: short({ fat: .98, leg: 1.02, head: .084, face: 'sturdy' }), rules: { kinds: [['tabby', TABBY, 5], ['solid', ANY, 4], ['calico', ['orange'], 1], ['tortie', ['black'], 1], ['blotch', TABBY, 2]], white: .55, eye: ['gold', 'green', 'copper'] } }
};
const PEDIGREE = Object.keys(BREED_LIST).filter(k => !BREED_LIST[k].arcade && !BREED_LIST[k].stray);
const ADOPT_PRICE = [500, 900, 1600, 2500];

/* ---------- making one cat ---------- */
/* a small random number maker: the same seed always gives the same run of numbers, so a coat never changes */
const seeded = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const oneOf = (l, r = Math.random) => l[Math.floor(r() * l.length)];
const weighted = (l, w, r = Math.random) => { let t = l.reduce((a, q) => a + w(q), 0) * r(); for (const q of l) if ((t -= w(q)) <= 0) return q; return l[l.length - 1]; };

/* coat: {pat, fur, white 0-3, seed}. eye: one or two colour names */
function randomCoat(breed, r = Math.random) {
  const R = BREED_LIST[breed].rules, [pat, furs] = weighted(R.kinds, k => k[2], r), fur = oneOf(furs, r);
  let white = r() < R.white ? 1 + Math.floor(r() * 2) : 0; if (pat === 'calico') white = 3; if (fur === 'white' || pat === 'skin') white = 0;
  const coat = { pat, fur, white, seed: Math.floor(r() * 1e9) };
  let eye = oneOf(R.eye, r); if (pat === 'point') eye = breed === 'ragdoll' ? 'ice' : 'blue'; else if (fur === 'silver' && R.silverEye) eye = R.silverEye; else if (fur === 'snow' && R.snowEye) eye = oneOf(R.snowEye, r);
  if (pat !== 'point' && white > 1 && R.white && r() < .06 && !R.silverEye) eye = 'blue';
  let eye2 = ''; if (R.odd && fur === 'white' && r() < R.odd) { eye = 'blue'; eye2 = breed === 'khao' && r() < .3 ? 'green' : 'amber'; }
  return { coat, eye, eye2 };
}
/* what a cat is called before it has a name, such as "Grey tabby stray" */
function lookName(c) {
  const B = BREED_LIST[c.breed], { pat, fur, white } = c.coat; let s;
  if (B.rules.one) s = ''; else if (pat === 'point') s = POINTS[fur][0]; else if (pat === 'calico') s = 'Calico'; else if (pat === 'tortie') s = 'Tortoiseshell';
  else s = [FURS[fur][0], PATTERNS[pat], white && !PATTERNS[pat] ? 'and white' : ''].filter(Boolean).join(' ');
  if (B.stray) return `${s} ${c.moved ? 'cat' : 'stray'}`; return s ? `${s} ${B.n}` : B.n;
}
const isOrange = c => c.coat.fur === 'orange' && ['solid', 'tabby', 'blotch'].includes(c.coat.pat);
/* coats that are too alike: used to draw again when the player already has one like it */
const alike = (a, b) => a.breed === b.breed && a.coat.pat === b.coat.pat && a.coat.fur === b.coat.fur && a.coat.white === b.coat.white && a.eye === b.eye;
