/* art.js: hand-drawn pixel icons. The first group comes from the game itself. */
const INK = { k: '#3a2430', r: '#e4576b', R: '#b83b54', w: '#fffaf0', b: '#4c80a0', B: '#9fdcf2', y: '#f0c25a', Y: '#c98a2c', o: '#a8683a', n: '#7a4a34', g: '#79ad6c', G: '#4f7d58', p: '#f7a8b4', v: '#8d74a8', t: '#5aa39b', s: '#cdbfb4', M: '#3d86cc', F: '#e8699b' };
const ART = {
  plushParfait: ['..rp...pr..','..rkkkkkr..','.kkykkkykk.','.wwwwwwwww.','.wrrrrrrrw.','kkryrrryrk.','kkwwwwwwwk.','kkrrryrrrk.','.kyyyyyyk..','..kkk.kkk..'],
  plushCookie: ['.yk...ky.', 'kyyyyyyyk', 'kykkkkkyk', 'kykykykyk', 'kokkkkkok', 'kyyownyyk', '.kywonyk.', '.koyyyok.', '..kk.kk..'],
  plushPop: ['.Fk...kF.', 'kBBBBBBBk', 'kyyyyyyyk', 'kFkkkkkFk', 'kkykkkykk', '.kFFpFFk.', '.kgtytgk.', '.kygtgyk.', '..kk.kk..'],
  plushMallow: ['..kk...kk..', '.kwwkkkwwk.', '.kwwwwwwwk.', '.kwkwwwkwk.', '.kpwkkkwpk.', '.kwwwwwwwk.', 'kwwpBypBwwk', 'kwpBypBywwk', 'kwwwwwwwwwk', 'kwkkwwwkkwk', '.k..kkk..k.'],
  plushFish: ['....kkk...', 'k..krrwk..', 'krkrrrwrk.', 'kyrryrwrkk', 'krkrrrwrk.', 'k..krrwk..', '....kkk...'],
  plushBear: ['.kk...kk.', 'koopppook', 'koooooook', 'kokoookok', 'koowkwwok', '.koowook.', 'kooyyyook', '.koyyyok.', '.kkk.kkk.'],
  plushBlue: ['...kbk...', '..kBBBk..', '..kBBkk..', '..kBBByyk', '.kbBBwk..', 'kbbbwwwk.', '.kBBwwk..', '..kyky...'],
  plushDuck: ['...kkk...', '..kyyyk..', '..kyykk..', '..kyyyYok', 'kkyyyykk.', 'kyYYyyyyk', '.kyyywwk.', '..kkkkk..'],
  food: ['....oo.oo....', '...oonoono...', '..onoooonoo..', '.kkkkkkkkkkk.', 'krrrrrrrrrrrk', 'krrwwrrrrrrrk', '.krrrrrrrrRk.', '.kRRRRRRRRRk.', '..kkkkkkkkk..'],
  water: ['.....k.....', '....kBk....', '...kBBBk...', '..kBwBBbk..', '.kBwBBBbbk.', '.kBwBBBbbk.', '.kBBBBbbbk.', '..kbbbbbk..', '...kkkkk...'],
  play: ['.......rr.y.', '......rrryy.', '.....brrryy.', '.....bbrry..', '....kbbrr...', '...k........', '..kn........', '.kn.........', 'kn..........'],
  brush: ['...........kk', '..........knk', '.........knk.', '.kkkkkkkknk..', 'kpppppppkk...', 'krrrrrrrk....', 'kkkkkkkkk....', '.b.b.b.b.....', '.b.b.b.b.....'],
  string: ['.kkkkk......', 'kwwwwwk.....', 'kwkkkwwk....', '.k...kwwk...', '...kkkwwk...', '..kwwwwk....', '.kwwkkk.....', '.kwk....kkk.', '.kwwkkkkwwwk', '..kwwwwwwkwk', '...kkkkkk.k.'],
  hand: ['...kk.....', '..kwwk....', '..kwwkkk..', '..kwwkwkk.', 'kkkwwkwkwk', 'kwkwwwwwwk', 'kwwwwwwwwk', '.kwwwwwwk.', '..kkkkkk..'],
  heart: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrR.', '..rrR..', '...R...'], z: ['wwww', '..w.', '.w..', 'wwww'], note: ['..kk', '..kwk', '..k.', 'kkk.', 'kkk.'], shine: ['..w..', '..w..', 'wwyww', '..w..', '..w..'], crumb: ['oo', 'oo'], drip: ['B', 'B'], puff: ['.ww.', 'wwww', '.ww.'], fur: ['.ww', 'ww.'], slash: ['.......w', '......ww', '.....ww.', '....ww..', '...ww...', '.www....', 'ww......'], hiss: ['r..r..r', 'r..r..r', 'r..r..r', '.......', 'r..r..r'],
  /* new for the mockup */
  coin: ['..kkkkk..', '.kyyyyyk.', 'kywyyyyYk', 'kwyYYyyYk', 'kyyYyyyYk', 'kyyYYyyYk', 'kyyyyyyYk', '.kyyyYYk.', '..kkkkk..'],
  moon: ['...kkkk...', '..kyyk....', '.kywk...w.', 'kyyyk.....', 'kyyyk...w.', 'kyyyyk....', '.kyyyykkk.', '..kyyyyyk.', '...kkkkk..'],
  town: ['....k........', '...krk.......', '..krrrk.kkkk.', '.krrrrrkbbbbk', 'krrrrrrrkbbbk', '.kwwwwwkkBwBk', '.kwBBwwkwwwwk', '.kwBBnwkwBwnk', '.kwwwnwkwwwnk', '.kkkkkkkkkkkk'],
  home: ['.....kk.....', '....krrk....', '...krrrrk...', '..krrrrrrk..', '.krrrrrrrrk.', 'kkwwwwwwwwkk', '.kwBBwwnnwk.', '.kwBBwwnnwk.', '.kwwwwwnnwk.', '.kkkkkkkkkk.'],
  menu: ['kkkkkkkkkk', '..........', '..........', 'kkkkkkkkkk', '..........', '..........', 'kkkkkkkkkk'],
  clock: ['..kkkkk..', '.kwwwwwk.', 'kwwwkwwwk', 'kwwwkwwwk', 'kwwwkkkwk', 'kwwwwwwwk', 'kwwwwwwwk', '.kwwwwwk.', '..kkkkk..'],
  key: ['.kkkk......', 'kyyyyk.....', 'kykkyykkkkk', 'kykkyyyyyyk', 'kyyyykkykyk', '.kkkk..k.k.'],
  vet: ['...kkkkk...', '...krrrk...', '...krwrk...', 'kkkkrrrkkkk', 'krrrrrrrrrk', 'krwrrrrrrRk', 'krrrrrrrRRk', 'kkkkrrrkkkk', '...krrRk...', '...krRRk...', '...kkkkk...'],
  adopt: ['.kkk...kkk.', 'krrrk.krrrk', 'krwrrkrrrrk', 'krwrrrrrrRk', 'krrrrrrrrRk', '.krrrrrrRk.', '..krrrrRk..', '...krrRk...', '....kRk....', '.....k.....'],
  shop: ['k...kkkkk...', 'kk.kyyyyyk..', 'kykyyyyywkk.', 'kyyyyyyyykyk', 'kyyYyyyyyyyk', 'kykyYYyyyyk.', 'kk.kYYYYYk..', 'k...kkkkk...'],
  groom: ['kkkkkkkkkkkkk', 'kvvvvvvvvvvvk', 'kvwvvvvvvvvvk', 'kvkvkvkvkvkvk', 'kvkvkvkvkvkvk', 'kvkvkvkvkvkvk', 'kvkvkvkvkvkvk', '.k.k.k.k.k.k.'],
  cafe: ['...w...w....', '..w...w.....', '...w...w....', 'kkkkkkkkkk..', 'kwwnnnnwwkkk', 'krrrrrrrrk.k', 'kwwwwwwwsk.k', 'kwwwwwwwskk.', '.kwwwwwsk...', '..kkkkkk....', 'kssssssssk..', '.kkkkkkkk...'],
  stray: ['kk.......kk', 'kok.....kok', 'kookkkkkook', 'kosssssssok', 'kskssssskss'.slice(0, 10) + 'k', 'kskssssskss'.slice(0, 10) + 'k', 'ksssspssssk', '.ksswkwssk.', '..kwwwwwk..', '...kkkkk...'],
  door: ['.kkkkkkkk.', 'kbbbbbbbbk', 'kbBBbbBBbk', 'kbBBbbBBbk', 'kbbbbbbbbk', 'kbkkbbkkbk', 'kbkbbbbkyk', 'kbkbbbbkbk', 'kbkkbbkkbk', 'kbbbbbbbbk', 'kkkkkkkkkk'],
  latte: ['..k.....k..', 'kkkkkkkkk..', 'kwnnnnnwkkk', 'kwwnwnwwk.k', 'kwwwnwwwk.k', 'kwwwwwwskk.', '.kwwwwsk...', '..kkkkk....'],
  tea: ['....kk.....', '...kggk....', 'kkkkkkkkk..', 'kGggggGGkkk', 'ktttttttk.k', 'ktwttttGk.k', 'kttttttGkk.', '.kttttGk...', '..kkkkk....'],
  cake: ['......rr...', '....kkrkk..', '..kkwwwwwk.', 'kkwwwwwwwwk', 'kppppppppRk', 'kwwwwwwwwsk', 'kppppppppRk', 'kkkkkkkkkkk'],
  bag: ['.kkkkkkkk.', '.kwkwkwkk.', 'krrrrrrrRk', 'krwwwwwwRk', 'krwoowowRk', 'krwooowwRk', 'krwwwwwwRk', 'krrrrrrrRk', 'krrrrrRRRk', 'kkkkkkkkkk'],
  tuna: ['..kkkkkkkk..', '.kswwwwwssk.', 'ksssssssssRk', 'kkkkkkkkkkkk', 'kbwbbbbyyybk', 'kbbbbbbyyybk', 'kbbbbbbbbbbk', '.kkkkkkkkkk.'],
  treat: ['.kk....kk.', 'koook.kook', 'kowookoook', '.kooooook.', '.koooooRk.', 'koookoooRk', 'kook.kooRk', '.kk...kkk.'],
  ball: ['...kkkkk...', '..kwwrrrk..', '.kwwrrrryk.', 'kwwrrrryyyk', 'kbbrrryyyyk', 'kbbbrryywwk', 'kbbbbrywwwk', '.kbbbrwwwk.', '..kbbwwwk..', '...kkkkk...'],
  mouse: ['.kk........', 'kppkkkk....', 'kpksssskk..', '.ksssssssk.', 'kkssssssskk', 'rsssssssk.k', '.kkkkkkk..k', '.......kkk.'],
  check: ['.......kk', '......kgk', 'kk...kgk.', 'kgk.kgk..', '.kgkgk...', '..kgk....', '...k.....'],
  left: ['...kk', '..kwk', '.kwwk', 'kwwwk', '.kwwk', '..kwk', '...kk'],
  male: ['.....MMMM', '.......MM', '..MMM.M.M', '.MM.MM..M', 'MM...MM..', 'M.....M..', 'MM...MM..', '.MM.MM...', '..MMM....'], female: ['..FFF..', '.FF.FF.', 'FF...FF', 'F.....F', 'FF...FF', '.FF.FF.', '..FFF..', '...F...', '.FFFFF.', '...F...'],
  dirt: ['.o..o', 'o.oo.', '..o.o']
};
const artWide = n => Math.max(...ART[n].map(r => r.length));
const paint = (c, name, x = 0, y = 0, tint) => ART[name].forEach((row, j) => [...row].forEach((q, i) => { if (q !== '.') { c.fillStyle = tint && q === 'w' ? tint : INK[q]; c.fillRect(x + i, y + j, 1, 1); } }));
const icon = (cv, name) => { cv.style.setProperty('--cols', artWide(name)); cv.width = artWide(name); cv.height = ART[name].length; paint(cv.getContext('2d'), name); };
const art = (n, cls = '') => `<canvas data-art="${n}" class="${cls}" aria-hidden="true"></canvas>`;
const dressArt = el => el.querySelectorAll('canvas[data-art]').forEach(c => icon(c, c.dataset.art));

