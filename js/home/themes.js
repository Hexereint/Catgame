/* themes.js: how the house looks. A theme says its colours and which walls, floors, bathroom and yard it has. All themes use the same few
   colour rows, painted again for each theme, so a new theme costs no colours. Everything here is only for show: it stands in or on a wall, or on squares
   that are built in anyway, so it never takes floor from the player */
/* f floor, g gaps, w walls, v panel, q panel inset, t trim, k curtains, d door. r floor of the separate room. b floor of the bathroom, h its low walls.
   y ground of the yard, s its edge, e fence, u plants, o flowers and dots. x four more colours for decorations. l two colours that glow.
   pat, rp, bp, yp: the floor of the main room, the separate room, the bathroom and the yard. ws walls, cu windows, de what hangs between them, sh shower, rug: thick rugs that lie there from the start */
const SILL = 1.15, LOWALL = .95; // how high a windowsill and a low wall are
const THEMES = [
  { n: 'Cozy home', p: 0, pat: 'tile', f: [0x8e97a6, 0x98a1af, 0x858e9e], g: 0x747d8d, w: [0xcf8c7a, 0xd99a87], v: 0xefe3d2, q: 0xe2d2bd, t: 0xfbf2e4, k: [0x3f6f8c, 0x4c80a0], d: 0x4c80a0,
    rp: 'plank', r: [0xc79f70, 0xcfa97b, 0xbf9665], bp: 'quad', b: [0xb9d9de, 0xe9f3f2], h: 0xd3e8ea, yp: 'grass', y: [0x86b863, 0x7fb15e, 0x8dbe69], s: 0x8a6a4a, e: 0xfbf6ec, u: 0x5c9a4c, o: 0xf7a8b4, x: [0xe58fa0, 0xf3b4be, 0xe6ddcc, 0xb7b2a4], l: [0xffe9a8, 0xffffff] },
  { n: 'Moonlight', p: 2000, pat: 'plank', f: [0x7a5a5c, 0x866466, 0x705254], g: 0x503c48, w: [0x474a80, 0x50548e], v: 0x34365f, q: 0x2b2d52, t: 0xd8b56a, k: [0x8a5a94, 0x9c6ca6], d: 0x7a4f86, cl: 1,
    rp: 'tile', r: [0x7a5a5c, 0x866466, 0x705254], bp: 'quad', b: [0x8a84b8, 0xbdb6dc], h: 0x5d5f9a, yp: 'planks', y: [0x5b4a63, 0x64526c, 0x54445c], s: 0x3f3450, e: 0x7f739c, u: 0x4a6a7c, o: 0xcdbcf0, x: [0x7a4f86, 0x9c6ca6, 0xd8b56a, 0x3f3450], l: [0xffe9a8, 0xffffff] },
  { n: 'Seaside', p: 2000, pat: 'plank', f: [0xdcc7a0, 0xe6d3b0, 0xd2bb92], g: 0xae956c, w: [0x8cc3cf, 0xe8f3f0], v: 0xf4f7f4, q: 0xd9e6e6, t: 0xffffff, k: [0xe07a64, 0xec907a], d: 0xe07a64, cl: 1,
    rp: 'tile', r: [0xdcc7a0, 0xe6d3b0, 0xd2bb92], bp: 'quad', b: [0x7fbccb, 0xf2ead2], h: 0xf2ead2, yp: 'planks', y: [0xd9b583, 0xe2c092, 0xcfa974], s: 0xb08a5a, e: 0xf4f7f4, u: 0x7fae6a, o: 0xffffff, x: [0xe07a64, 0xf4f7f4, 0xc9a56a, 0xb7b2a4], l: [0xffe9a8, 0xffffff] },
  { n: 'Tea house', p: 2000, pat: 'tatami', f: [0xcfc791, 0xd7d09e, 0xc9c18b], g: 0x8a9064, w: [0xe9dcbc, 0xf6eed9], v: 0x8a6244, q: 0x7a5439, t: 0x54382a, k: [0x34507a, 0x3f5f8c], d: 0x8a5a3c, cl: 1, ws: 'shoji', cu: 'noren', de: 'scroll',
    rp: 'tatami', r: [0xcfc791, 0xd7d09e, 0xc9c18b], bp: 'slat', b: [0xb98a58, 0xc79a66], h: 0x6b4a34, sh: 'bamboo', yp: 'zen', y: [0x8fa368, 0x86995f, 0x98ac70], s: 0x6f6a58, e: 0xb89a58, u: 0x587f4a, o: 0xe4576b, x: [0x3f5a3c, 0xa07850, 0xe0dac8, 0x8d8a80], l: [0xffdf9a, 0xfff2cf] },
  { n: 'Forest cabin', p: 2000, pat: 'plank', f: [0xb98a5c, 0xc49567, 0xae8053], g: 0x7a5636, w: [0x9a6a42, 0xa8764b], v: 0x8a5c38, q: 0x7c5130, t: 0x5e3d26, k: [0xb0483c, 0xc4584a], d: 0x5f7f4a, ws: 'log', de: 'cabin',
    rp: 'plank', r: [0xa5764a, 0xb08154, 0x9a6c42], bp: 'slat', b: [0xc79f70, 0xd2ab7c], h: 0x9a6a42, sh: 'bucket', yp: 'forest', y: [0x5f8f4e, 0x578548, 0x689a55], s: 0x6b4a30, e: 0x8a5c38, u: 0x2f6146, o: 0xf0ead8, x: [0x7a4a2c, 0xd9b98a, 0xc4584a, 0x8d9a94], l: [0xffd27a, 0xff9a3c] },
  { n: 'Candy pastel', p: 2000, pat: 'heart', f: [0xf6dfe4, 0xfbe9ec, 0xf0d5dc], g: 0xd9aebb, w: [0xf4b6c6, 0xbfe6d8], v: 0xfff6f2, q: 0xfbdde4, t: 0xffffff, k: [0x9fd8c8, 0xb4e4d6], d: 0xec86a2, de: 'candy',
    rp: 'heart', r: [0xd3efe4, 0xdff5ec, 0xc6e8db], bp: 'quad', b: [0xf6b9c9, 0xfff6f2], h: 0xbfe6d8, sh: 'candy', yp: 'flowers', y: [0x9fd48a, 0x96cc82, 0xaadd94], s: 0xd9a3b2, e: 0xffffff, u: 0x74b97a, o: 0xf07f9c, x: [0xf07f9c, 0xf6d36a, 0xb79be0, 0xffffff], l: [0xfff2b8, 0xffd0e0] },
  { n: 'Retro arcade', p: 2000, pat: 'check', f: [0x565292, 0x8f88bf, 0x565292], g: 0x35315e, w: [0x342f5c, 0x3d3769], v: 0x2b274d, q: 0x3a3468, t: 0x6a5fb0, k: [0x8a3f8c, 0x9d4fa0], d: 0xd0478e, ws: 'neon', de: 'neon',
    rp: 'check', r: [0x4f6c96, 0x84a3bd, 0x4f6c96], bp: 'quad', b: [0x4b7f92, 0x68a6b2], h: 0x3d3769, sh: 'neon', yp: 'grid', y: [0x4a4684, 0x534f90, 0x423f78], s: 0x2b274d, e: 0x4b4488, u: 0x3f8f8a, o: 0xf06ab0, x: [0x2b274d, 0x6a5fb0, 0xf0c25a, 0x3ea6b0], l: [0xff5fae, 0x5ff0f0] },
  { n: 'Greenhouse', p: 2000, pat: 'stone', f: [0xb9b6a6, 0xc4c1b2, 0xadab9b], g: 0x7f9166, w: [0xbfe0dc, 0xcfeae6], v: 0xa8a493, q: 0x97937f, t: 0xf2f5ee, k: [0x5f9a55, 0x74ad66], d: 0x5f9a55, ws: 'glass', cu: 'none', de: 'plants',
    rp: 'plank', r: [0xc79f70, 0xcfa97b, 0xbf9665], bp: 'slab', b: [0x9fb3a4, 0xb0c2b3], h: 0xcfe2d4, sh: 'bucket', yp: 'paths', y: [0x7db35c, 0x74aa55, 0x87bd66], s: 0x7a6a50, e: 0xf2f5ee, u: 0x4d8a45, o: 0xf6a05a, x: [0xc9724e, 0x4d8a45, 0x79b862, 0xf08fa6], l: [0xfff2c4, 0xffffff] },
  { n: 'Haunted manor', p: 2000, pat: 'plank', f: [0x77697f, 0x827389, 0x6d6076], g: 0x453b50, w: [0x5b4a74, 0x6f8076], v: 0x4a3a44, q: 0x3e3039, t: 0x8d7a5a, k: [0x6d2f48, 0x7f3b56], d: 0x5b4a74, ws: 'wide', de: 'manor',
    rp: 'check', r: [0x6f6880, 0xa9a2b4, 0x6f6880], bp: 'old', b: [0x8fa39c, 0xc9cfc2], h: 0x6f7f7a, sh: 'old', yp: 'graves', y: [0x6f7f66, 0x67775f, 0x78886e], s: 0x4a4350, e: 0x4d4658, u: 0x4c5f52, o: 0xb79be0, x: [0xc9a24e, 0x9a97a6, 0x3e3039, 0x6b5a4c], l: [0xffd27a, 0xb6f0a0] },
  { n: 'Winter lodge', p: 2000, pat: 'plank', f: [0x9c7252, 0xa77c5b, 0x91694a], g: 0x5f432f, w: [0xc9a57c, 0xd3b088], v: 0x8f959f, q: 0xa3a9b2, t: 0x6b4a34, k: [0x9c3c40, 0xb04a4c], d: 0x3f6f8c, ws: 'lodge', de: 'lodge', rug: 1,
    rp: 'plank', r: [0xb98a63, 0xc4956d, 0xae8059], bp: 'slab', b: [0x9aa7b4, 0xaebac5], h: 0xc9a57c, sh: 'bucket', yp: 'snow', y: [0xe9f1f7, 0xdfe9f2, 0xf3f8fb], s: 0xb4c6d6, e: 0x8a6244, u: 0x3f6f5a, o: 0xffffff, x: [0x8f959f, 0x3a3038, 0xb04a4c, 0xf3ead8], l: [0xffc45a, 0xff8a3c] }
];
const TM = {}; let SKY, HILL, LINE, GOOD, BAD, SOFT;
function firstColours() { for (const k of ['f0', 'f1', 'f2', 'g', 'w0', 'w1', 'v', 'q', 't', 'k0', 'k1', 'd', 'r0', 'r1', 'r2', 'b0', 'b1', 'h', 'y0', 'y1', 'y2', 's', 'e', 'u', 'o', 'x0', 'x1', 'x2', 'x3']) { const i = ownRow(0); TM[k] = dataMaterial(i, ROOM_ID); TM[k].userData.i = i; } for (const k of ['l0', 'l1']) TM[k] = flat(0xffffff, ROOM_ID, 1); SKY = flat(0x9fd0f0, ROOM_ID, 1); HILL = flat(0x77ab6c, ROOM_ID, 1); LAMP = flat(0xf7dfae, ROOM_ID, 1); LINE = flat(0xdfe9f4); GOOD = flat(0x7fd06c); BAD = flat(0xe4576b); SOFT = flat(0xb7c6dc); }
const paintTheme = n => { const t = THEMES[n]; for (const k in TM) { const v = t[k[0]], c = Array.isArray(v) ? v[+k[1]] : v; if (k[0] === 'l') repaint(TM[k], c); else setRow(TM[k].userData.i, shades(c)); } };

/* a small picture made of squares on a wall. Each letter is a colour of C */
const PIX = {
  heart: ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], cat: ['a.....a', 'aa...aa', 'aaaaaaa', 'a.aaa.a', 'aaaaaaa', '.aa.aa.', '..aaa..'], ghost: ['..aaaa..', '.aaaaaa.', 'aa.aa.aa', 'aa.aa.aa', 'aaaaaaaa', 'aaaaaaaa', 'aaaaaaaa', 'a.aa.aa.'],
  bug: ['..a...a..', '...a.a...', '..aaaaa..', '.aa.a.aa.', 'aaaaaaaaa', 'a.aaaaa.a', 'a.a...a.a', '...a.a...'], star: ['...a...', '..aaa..', 'aaaaaaa', '.aaaaa.', '.aa.aa.', '.a...a.'], bat: ['a.......a', 'aa.a.a.aa', 'aaaaaaaaa', '.aaaaaaa.', '..a.a.a..'], flake: ['..a.a..', 'a..a..a', '.a.a.a.', '..aaa..', '.a.a.a.', 'a..a..a', '..a.a..'],
  face: ['.b...b.', '.bb.bb.', '.bbbbb.', '.bcbcb.', '.bbbbb.', '..bbb..', '.bbbbb.', 'bbbbbbb'], tree: ['...a...', '..aaa..', '..aaa..', '.aaaaa.', '.aaaaa.', 'aaaaaaa', '...b...', '...b...']
};
function pixels(at, rows, u, y, s, C, out = .07) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i]; if (c === '.') continue; let n = 1; while (r[i + n] === c) n++; at(u + (i + n / 2 - r.length / 2) * s, y + (rows.length - 1 - j) * s, n * s, s, .03, C[c], out); i += n - 1; } }); }

/* ---------- floors: one square each. F gives one of three colours, X the edge or the pattern ---------- */
const GROUNDS = {
  tile(B, i, j, x, z, F, h) { B.box(SQ - .05, .06, SQ - .05, F(h(3)), x, -.06, z, NC); },
  plank(B, i, j, x, z, F, h, r) { for (const q of [-1, 1]) B.box(SQ - (i % 3 === (j + (q > 0)) % 3 ? .04 : 0), .06, SQ / 2 - .025, F(Math.floor(hash3(Math.floor((i + j + (q > 0)) / 3), j * 2 + q + 20, 5 + r) * 3)), x, -.06, z + q * SQ / 4, NC); },
  /* straw mats of six by three squares, two one way and then two the other way. Each has a soft cloth edge along both long sides and faint lines of straw */
  tatami(B, i, j, x, z, F) {
    const lies = (Math.floor(i / 6) + Math.floor(j / 6)) % 2 === 0, v = (lies ? j : i) % 6, e = v === 0 || v === 3 ? -1 : v === 2 || v === 5 ? 1 : 0, w = v % 5 ? .06 : .11, put = (w, m, b, y) => lies ? B.box(SQ, .003, w, m, x, y, z + b, NC) : B.box(w, .003, SQ, m, x + b, y, z, NC);
    B.box(SQ, .06, SQ, F(+!lies), x, -.06, z, NC); for (const q of [-.14, .14]) put(.035, F(2), q, 0); if (e) put(w, TM.g, e * (SQ - w) / 2, .002); // where two edges meet, each is half as wide
  },
  check(B, i, j, x, z, F) { B.box(SQ - .02, .06, SQ - .02, F((i + j) % 2), x, -.06, z, NC); },
  heart(B, i, j, x, z, F, h) { B.box(SQ - .04, .06, SQ - .04, F(h(3)), x, -.06, z, NC); if ((i + j * 2) % 5 === 0) for (const [a, b] of [[-1, 1], [1, 1], [-1, 0], [0, 0], [1, 0], [0, -1]]) { const u = a * .078, v = b * .125; B.box(.082, .004, .13, TM.o, x + (u - v) * .707, 0, z - (u + v) * .707, { ry: Math.PI / 4, ...NC }); } },
  stone(B, i, j, x, z, F, h) { const k = h(5); if (k === 0) for (const q of [-1, 1]) B.box(SQ - .08, .06, SQ / 2 - .06, F(h(3) + q + 1), x, -.06, z + q * SQ / 4, NC); else if (k === 1) for (const q of [-1, 1]) B.box(SQ / 2 - .06, .06, SQ - .08, F(h(4) + q + 1), x + q * SQ / 4, -.06, z, NC); else B.box(SQ - .07, .06, SQ - .07, F(h(3)), x, -.06, z, NC); if (h(8) === 0 && h(9) === 0) B.box(.09, .02, .07, TM.u, x + SQ / 2 - .03, -.01, z + (h(6) - 1) * .15, NC); },
  /* bathrooms */
  quad(B, i, j, x, z) { for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(SQ / 2, .06, SQ / 2, a * b > 0 ? TM.b1 : TM.b0, x + a * SQ / 4, -.06, z + b * SQ / 4, NC); },
  slat(B, i, j, x, z) { for (let q = 0; q < 4; q++) B.box(SQ / 4 - .03, .06, SQ, (i * 4 + q) % 3 ? TM.b0 : TM.b1, x + (q - 1.5) * SQ / 4, -.06, z, NC); },
  slab(B, i, j, x, z, F, h) { B.box(SQ - .04, .06, SQ - .04, h(3) ? TM.b0 : TM.b1, x, -.06, z, NC); },
  old(B, i, j, x, z, F, h) { for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(SQ / 2 - (h(3 + a + b) ? 0 : .04), .06, SQ / 2, a * b > 0 ? TM.b1 : TM.b0, x + a * SQ / 4, -.06, z + b * SQ / 4, NC); if (h(8) === 0) B.box(.2, .003, .025, TM.x2, x + .06, 0, z, { ry: h(6) + .5, ...NC }); }
};

/* a ball with few corners, for leaves: there are hundreds of them */
const tuftOf = (B, r, c, x, y, z) => B.put(new THREE.SphereGeometry(r, 6, 4), c, x, y, z);
/* ---------- walls. at(u, y, w, h, d, c, out): a box on the wall, u along it from its middle ---------- */
const PANEL = (at, len) => { at(0, 0, len, .75, .1, TM.v, 0); const m = Math.round(len / .49); for (let i = 0; i < m; i++) at(-len / 2 + len / m * (i + .5), .19, .36, .42, .03, TM.q, .055); at(0, .74, len, .06, .05, TM.t, .07); };
const STRIPES = (at, len, HH, den, size) => { const n = Math.round(len / size), w = len / n; for (let i = 0; i < n; i++) at(-len / 2 + w * (i + .5), .75, w, HH - .75, .1, den ? TM.w1 : i % 2 ? TM.w0 : TM.w1, 0); };
const WALLS = {
  stripe(at, len, HH, den) { STRIPES(at, len, HH, den, .275); PANEL(at, len); },
  wide(at, len, HH) { STRIPES(at, len, HH, 0, .55); PANEL(at, len); at(0, 2.95, len, .05, .04, TM.t, .06); },
  /* paper screens in dark wood */
  shoji(at, len, HH) { at(0, .75, len, HH - .75, .1, TM.w1, 0); at(0, 0, len, .75, .1, TM.v, 0); const m = Math.max(1, Math.round(len / 2.2)); for (let i = 0; i <= m; i++) at(-len / 2 + len / m * i, 0, .13, HH, .05, TM.t, .05); for (let i = 0; i < m * 4; i++) if (i % 4) at(-len / 2 + len / m / 4 * i, .75, .025, 2.1, .02, TM.x1, .055); for (const y of [1.2, 1.7, 2.2]) at(0, y, len, .025, .02, TM.x1, .055); at(0, .72, len, .07, .05, TM.t, .06); at(0, 2.85, len, .1, .06, TM.t, .06); at(0, .35, len, .03, .03, TM.q, .055); },
  /* round logs, one on the other */
  log(at, len, HH) { const n = 12, h = HH / n; for (let i = 0; i < n; i++) { at(0, h * i, len, h, .1, TM.q, 0); at(0, h * i + .03, len, h - .06, .05, i % 2 ? TM.w0 : TM.w1, .045); } for (const q of [-1, 1]) at(q * (len / 2 - .12), 0, .22, HH, .06, TM.t, .06); },
  neon(at, len, HH) { STRIPES(at, len, HH, 0, 1.1); PANEL(at, len); at(0, .83, len, .05, .05, TM.l0, .08); at(0, 3.2, len, .05, .05, TM.l1, .07); at(0, .1, len, .03, .03, TM.l1, .09); },
  /* the sky and the hills show through the panes */
  glass(at, len, HH) { at(0, .75, len, HH - .75, .1, SKY, 0); at(0, .75, len, .42, .11, HILL, 0); at(0, 0, len, .75, .1, TM.v, 0); const k = Math.round(len / .6); for (let i = 0; i < k; i++) for (const q of [0, 1]) at(-len / 2 + len / k * (i + .5 + q * .5 - .25), .04 + q * .34, len / k - .05, .3, .03, (i + q) % 2 ? TM.q : TM.v, .055); at(0, .74, len, .08, .08, TM.t, .07); const m = Math.round(len / .92); for (let i = 0; i <= m; i++) at(-len / 2 + len / m * i, .75, .06, HH - .75, .05, TM.t, .06); for (const y of [1.75, 2.7]) at(0, y, len, .05, .05, TM.t, .06); for (let i = 0; i < Math.round(len / .55); i++) { const u = -len / 2 + .55 * (i + .5), l = hash3(i, 7, 3); if (l > .3) { at.ball(u, HH - .1, .1 + l * .06, i % 2 ? TM.x1 : TM.x2, .1); if (l > .62) for (let q = 1; q < 2 + l * 4; q++) at.ball(u + (q % 2 ? .04 : -.03), HH - .1 - q * .15, .055, q % 2 ? TM.x2 : TM.x1, .09); } } },
  /* wood above, field stones below */
  lodge(at, len, HH) { const n = 9, h = (HH - .75) / n; for (let i = 0; i < n; i++) at(0, .75 + h * i, len, h - .025, .1, i % 2 ? TM.w0 : TM.w1, .004); at(0, .75, len, HH - .75, .1, TM.t, -.004); at(0, 0, len, .75, .1, TM.x1, 0); for (let j = 0; j < 3; j++) { const k = Math.round(len / .42); for (let i = 0; i < k; i++) at(-len / 2 + len / k * (i + .5) + (j % 2 ? .08 : -.05), .03 + j * .24, len / k - .06 - hash3(i, j, 2) * .08, .2, .03, hash3(i, j, 4) > .5 ? TM.v : TM.q, .055); } at(0, .74, len, .07, .06, TM.t, .07); }
};
/* what frames a window at u, y */
const CURTAINS = {
  cloth(at, u, y) { for (const q of [-1, 1]) for (let i = 0; i < 3; i++) at(u + q * .95 + (i - 1) * .1, y - .1, .07, 1.95, .1, i % 2 ? TM.k0 : TM.k1, .1); at(u, y + 1.86, 2.4, .045, .045, 0x7a4a34, .12); },
  noren(at, u, y) { for (const q of [-1, 0, 1]) at(u + q * .56, y + 1.22, .53, .46, .03, q ? TM.k0 : TM.k1, .11); at(u, y + 1.66, 1.9, .05, .05, TM.t, .12); for (const q of [-.4, .4]) at(u + q, y, .035, 1.5, .06, TM.t, .08); for (const v of [.4, 1.15]) at(u, y + v, 1.57, .03, .06, TM.t, .08); }, none() { }
};
function framed(at, u, k) { const c = [0x8fb4cc, 0xe0a878, 0x9cc08a, 0xd98a9a][k % 4]; at(u, 1.62, .92, .72, .05, 0x7a4a34, .06); at(u, 1.68, .8, .6, .055, 0xfbf2e4, .065); at(u, 1.74, .66, .48, .06, c, .068); at(u, 1.8, .26, .2, .065, 0x4a3a44, .07); at(u - .09, 1.98, .07, .08, .065, 0x4a3a44, .07); at(u + .09, 1.98, .07, .08, .065, 0x4a3a44, .07); }
/* what hangs between two windows. k counts them. In the first house there is one small one, at height y */
const HANGS = {
  frame: framed,
  scroll(at, u, k) { at(u, 1.05, .62, 1.62, .03, k % 2 ? TM.k0 : TM.x0, .075); at(u, 1.22, .46, 1.28, .03, TM.w1, .08); at(u, 1.03, .74, .05, .05, TM.t, .09); at(u, 2.66, .74, .04, .04, TM.t, .09); if (k % 2) { at(u - .08, 1.4, .04, .8, .03, TM.t, .09); at(u + .02, 1.75, .2, .035, .03, TM.t, .09); at(u - .13, 2.05, .14, .035, .03, TM.t, .09); for (const [a, b] of [[.1, 1.8], [.05, 2.1], [-.18, 2.12], [-.02, 2.25], [.13, 1.68]]) at(u + a, b, .07, .07, .03, TM.o, .1); } else { at(u, 1.95, .24, .24, .03, TM.o, .09); at(u, 1.45, .3, .1, .03, TM.x3, .09); at(u - .04, 1.55, .17, .1, .03, TM.x3, .09); } },
  cabin(at, u, k) { if (k % 2) { for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) at(u + q * .3, 1.45 + i * .28, .34 - Math.abs(i - 1.5) * .06, .035, .03, TM.x1, .09); for (const e of [-1, 1]) at(u + q * .3 + e * .16, 1.42, .04, .95, .03, TM.x1, .09); at(u + q * .3, 1.1, .05, .34, .03, TM.x1, .09); } } else { at(u, 1.45, 1, .95, .04, TM.t, .08); at(u, 1.51, .88, .83, .045, TM.x3, .085); pixels(at, PIX.tree, u - .16, 1.52, .085, { a: TM.u, b: TM.t }, .115); pixels(at, PIX.tree, u + .24, 1.52, .055, { a: TM.u, b: TM.t }, .115); } },
  candy(at, u, k) { pixels(at, k % 2 ? PIX.star : PIX.heart, u, 1.5, .13, { a: k % 2 ? TM.x1 : TM.x0 }, .08); for (const q of [-1, 1]) pixels(at, PIX.heart, u + q * .68, 1.95, .045, { a: TM.x2 }, .08); },
  neon(at, u, k) { pixels(at, [PIX.cat, PIX.bug, PIX.ghost, PIX.star][k % 4], u, 1.45, .11, { a: k % 2 ? TM.l1 : TM.l0 }, .08); },
  plants(at, u, k) { for (const [q, y] of [[-.4, 1.9], [.35, 1.45]]) { at(u + q, y, .3, .24, .2, TM.x0, .16); at(u + q, y + .24, .02, 3.4 - y - .24, .02, TM.t, .16); for (const [a, b, s] of [[0, .32, .17], [-.15, .24, .12], [.16, .25, .12], [-.19, .06, .08], [.2, .03, .08], [.17, -.1, .06]]) at.ball(u + q + a, y + b, s, s > .13 ? TM.x1 : TM.x2, .2); if (k % 2) for (const a of [-.1, .08]) at.ball(u + q + a, y + .42, .05, TM.x3, .28); } },
  manor(at, u, k) { if (k % 2) for (const q of [-.35, .35]) { at(u + q, 1.65, .1, .3, .06, TM.x0, .08); at(u + q, 1.75, .26, .05, .16, TM.x0, .14); at(u + q, 1.8, .09, .24, .09, TM.w1, .16); at(u + q, 2.04, .06, .12, .06, TM.l0, .16); } else { at(u, 1.35, .98, 1.14, .05, TM.x0, .07); at(u, 1.43, .82, .98, .055, TM.x2, .075); pixels(at, PIX.face, u, 1.46, .1, { b: TM.x1, c: TM.l1 }, .105); } },
  lodge(at, u, k) { if (k % 2) { for (const q of [-1, 1]) { at(u + q * .16, 1, .1, 1.75, .03, q > 0 ? TM.x2 : TM.k0, .09); at(u + q * .16, 1.72, .14, .16, .05, TM.x1, .1); } pixels(at, PIX.flake, u + .62, 1.75, .06, { a: TM.x3 }, .08); return; }
    at(u, 0, 1.55, 1.12, .14, TM.x0, .09); for (let i = 0; i < 9; i++) at(u + (i % 2 ? 1 : -1) * (.58 + (i % 3) * .03), .05 + (i >> 1) * .25, .3, .2, .03, i % 3 ? TM.q : TM.x0, .17); at(u, .06, .84, .74, .03, TM.x1, .16); for (const [a, h, w, m] of [[-.2, .26, .15, TM.l1], [0, .44, .2, TM.l1], [.2, .3, .15, TM.l1], [0, .24, .1, TM.l0], [-.19, .14, .07, TM.l0], [.2, .16, .07, TM.l0]]) at(u + a, .15, w, h, .02, m, m === TM.l0 ? .185 : .175); at(u, .07, .62, .1, .04, TM.t, .18); at(u, 1.12, 1.8, .1, .24, TM.t, .13); at(u, 1.22, 1.05, 2.25, .08, TM.x0, .07); for (let i = 0; i < 12; i++) at(u + ((i % 2) - .5) * .5 + (i % 4 > 1 ? .06 : -.04), 1.27 + (i >> 1) * .36, .4, .28, .03, i % 3 ? TM.q : TM.v, .115); }
};
/* the first house has one small thing on the wall */
const HANG1 = { frame: 0, cabin: ['tree', 'u'], candy: ['heart', 'x0'], neon: ['cat', 'l0'], plants: ['heart', 'x2'], manor: ['bat', 'x0'], lodge: ['flake', 'x3'], scroll: ['heart', 'o'] };

/* ---------- the bathroom: a shower anybody can be washed under, a basin, and what fits the theme. x, z: its back left corner. S: the shower floor ---------- */
function washThings(B, t, x, z, w, d, S) {
  const T = THEMES[t], k = T.sh || 'plain', metal = 0xc9ccd0, wood = k === 'bamboo' || k === 'bucket', [x0, z0, sw, sd] = S, cx = x0 + sw / 2;
  /* the shower floor: a tray with a rim that is only painted on, and a drain */
  B.box(sw - .1, .008, sd - .1, k === 'neon' ? TM.l1 : TM.h, cx, 0, z0 + sd / 2, NC); const stone = T.yp === 'zen' || T.yp === 'forest'; B.box(sw - .22, .011, sd - .22, stone ? TM.x3 : TM.b1, cx, 0, z0 + sd / 2, NC); for (let i = 1; i < 5; i++) B.box(sw - .22, .013, .02, stone ? TM.s : TM.b0, cx, 0, z0 + sd * i / 5, NC); B.cyl(.09, .09, .016, k === 'old' ? TM.x2 : metal, cx, 0, z0 + sd / 2, { ...NC, seg: 12 });
  /* the pipe on the wall, and the head over the middle */
  const pipe = k === 'bamboo' ? TM.e : k === 'old' ? TM.x0 : k === 'candy' ? TM.x0 : k === 'neon' ? TM.x1 : metal; B.cyl(.035, .035, 1.95, pipe, cx, 0, z0 + .06); B.box(.055, .055, .62, pipe, cx, 1.9, z0 + .36);
  if (k === 'bamboo') { B.cyl(.05, .05, .1, pipe, cx, 1.8, z0 + .66); for (const y of [.6, 1.2, 1.7]) B.cyl(.045, .045, .03, TM.x1, cx, y, z0 + .06, NC); } else B.cyl(.2, .1, .09, pipe, cx, 1.8, z0 + .66, { seg: 16 });
  for (const [q, c] of [[-1, 0xe4576b], [1, 0x4c93c4]]) B.ball(.055, c, cx + q * .14, .95, z0 + .1, NC); B.box(.36, .05, .05, pipe, cx, .93, z0 + .06, NC); if (k === 'neon') B.box(sw - .2, .05, .05, TM.l0, cx, LOWALL, z - .06, NC);
  /* the basin */
  const s = x + .36; if (k === 'bamboo') { B.box(.5, .42, .36, TM.v, s, 0, z + .2); B.cyl(.21, .15, .13, TM.x3, s, .42, z + .22); B.cyl(.16, .16, .01, 0x9fdcf2, s, .545, z + .22, NC); B.cyl(.03, .03, .34, TM.e, s, .42, z + .04); B.box(.04, .04, .2, TM.e, s, .74, z + .12); } else { B.box(.5, .5, .36, wood ? TM.v : k === 'neon' ? TM.x1 : k === 'old' ? TM.x3 : 0xf6f0e4, s, 0, z + .2); B.box(.58, .07, .42, k === 'neon' ? TM.t : 0xfffaf0, s, .5, z + .22); B.cyl(.15, .12, .05, 0xb9d9de, s, .53, z + .24, NC); B.cyl(.02, .02, .16, metal, s, .57, z + .08); }
  if (wood) { /* a stool and a bucket against the wall */ const u = x0 - .28; B.box(.3, .05, .22, TM.b1, u, .2, z + .2); for (const q of [-1, 1]) B.box(.05, .2, .2, TM.b0, u + q * .11, 0, z + .2); B.cyl(.13, .11, .17, TM.b1, u, .25, z + .2, { seg: 12 }); B.cyl(.135, .135, .025, TM.t, u, .33, z + .2, { ...NC, seg: 12 }); B.cyl(.1, .1, .01, 0x9fdcf2, u, .415, z + .2, NC); }
  if (k === 'bamboo') { /* cloth over the way in, on two poles in the low wall */ for (let i = 0; i < 3; i++) B.box(.03, .42, .4, i % 2 ? TM.k1 : TM.k0, x - .28, 1.35, z + d * .5 + (i - 1) * .44); B.box(.05, .05, 1.5, TM.t, x - .28, 1.77, z + d * .5); for (const q of [-1, 1]) B.box(.06, 1.8, .06, TM.t, x - .28, 0, z + d * .5 + q * .78); }
  [0xe4576b, 0x5aa39b, 0xf0c25a].forEach((c, i) => { B.cyl(.045, .045, .14, c, x + .8 + i * .14, LOWALL, z - .06); B.cyl(.02, .02, .04, 0xfbf2e4, x + .8 + i * .14, LOWALL + .14, z - .06); }); if (!wood) for (const [i, c] of [[0, TM.x0], [1, TM.x1]]) B.box(.3, .42, .05, c, x0 - .5 + i * .32, .42, z + .03); // bottles and towels
  if (k === 'old') for (const [a, y] of [[0, .75], [.12, .82], [.02, .86]]) B.box(.3 - a, .012, .012, TM.b1, x + w - .16 - a / 2, y, z + .04, { rz: .5, ...NC }); // a cobweb
}

/* ---------- the yard ---------- */
function yardFloor(B, t, i, j, x, z, P) {
  const p = THEMES[t].yp, h = n => hash3(i, j + 40, n), Y = n => TM['y' + n % 3], [ax, az, aw, ad] = P.yard, u = i - ax, v = j - az, tuft = (n = 2, c = 0x6da24f) => { for (let k = 0; k < n; k++) if (h(3 + k) < .55) B.box(.03, .07, .03, c, x + (h(5 + k) - .5) * .4, 0, z + (h(7 + k) - .5) * .4, NC); }, dot = (c = TM.o, w = .05) => { B.box(w, .05, w, c, x, .05, z, NC); B.box(.02, .05, .02, TM.u, x, 0, z, NC); };
  if (p === 'planks') { for (const q of [-1, 1]) B.box(SQ / 2 - .03, .06, SQ, Y((i * 2 + (q > 0)) % 3), x + q * SQ / 4, -.06, z, NC); return; }
  if (p === 'grid') { B.box(SQ - .03, .06, SQ - .03, Y(Math.floor(h(1) * 3)), x, -.06, z, NC); if (u % 3 === 0) B.box(.03, .006, SQ, TM.l1, x - SQ / 2, 0, z, NC); if (v % 3 === 0) B.box(SQ, .006, .03, TM.l0, x, 0, z - SQ / 2, NC); return; }
  if (p === 'zen') { const sand = u >= aw - 9 && u < aw - 2 && v > 0; if (sand) { B.box(SQ, .05, SQ, TM.x2, x, -.06, z, NC); for (const q of [-1, 0, 1]) B.box(SQ, .012, .035, TM.x3, x, -.011, z + q * SQ / 3, NC); if (u === aw - 6 && v === 3 || u === aw - 4 && v === ad - 3) { B.ball(.2, TM.x3, x, -.02, z); B.ball(.12, TM.x3, x + .2, -.02, z + .1); } return; } }
  B.box(SQ, .06, SQ, Y(Math.floor(h(1) * 3)), x, -.06, z, NC);
  if (p === 'zen') { if (v === 1 + (u % 2) && u < aw - 9) B.cyl(.2, .22, .025, TM.x3, x, 0, z, { ...NC, seg: 9 }); else if (h(2) < .3) B.box(.12, .02, .1, TM.u, x + (h(5) - .5) * .3, 0, z, NC); return; }
  if (p === 'paths') { if (v === 1 || v === ad - 3 && u > 2 && u < aw - 3 || u % 7 === 3 && v > 1 && v < ad - 3) { B.box(SQ - .08, .02, SQ - .08, h(4) > .5 ? TM.f0 : TM.f1, x, 0, z, NC); return; } if (h(2) < .55) { tuftOf(B, .09 + h(4) * .05, h(6) > .5 ? TM.x1 : TM.x2, x + (h(5) - .5) * .2, .04, z); if (h(9) < .5) B.box(.05, .05, .05, h(8) > .5 ? TM.o : TM.x3, x + (h(5) - .5) * .2, .15, z, NC); } return; }
  if (p === 'snow') { if (h(2) < .16) B.cyl(.13, .17, .03, TM.y2, x, 0, z, { ...NC, seg: 9 }); if (h(9) < .05) B.box(.03, .1, .03, TM.u, x, 0, z, NC); return; }
  if (p === 'graves') { tuft(2, TM.u); if (h(9) < .06) dot(); return; } if (p === 'forest') { tuft(2, TM.u); if (h(9) < .06) { B.box(.03, .06, .03, TM.o, x, 0, z, NC); B.box(.09, .04, .09, TM.x2, x, .06, z, NC); } return; }
  tuft(); if (p === 'flowers' ? h(9) < .45 : h(9) < .1) dot(p === 'flowers' ? [TM.o, TM.x1, TM.x2, TM.x3][Math.floor(h(8) * 4)] : TM.o, p === 'flowers' ? .18 : .05);
}
/* a fence is cut from posts. put(u, y, w, h, d, c): a box u along it */
const FENCES = {
  grass(put, len, FH) { const n = Math.round(len / .19); for (let i = 0; i <= n; i++) put(len * i / n, 0, .12, FH, .04, TM.e); for (const y of [.12, .32]) put(len / 2, y, len, .05, .06, TM.x2); },
  planks(put, len, FH, t) { if (t === 1) { const n = Math.round(len / .16); for (let i = 0; i <= n; i++) put(len * i / n, 0, .05, FH - .06, .04, TM.e); put(len / 2, FH - .06, len, .06, .1, TM.e); return; } const m = Math.max(1, Math.round(len / 1.1)); for (let i = 0; i <= m; i++) put(len * i / m, 0, .1, FH + .06, .1, TM.e); for (const y of [.2, .38]) put(len / 2, y, len, .035, .035, TM.x2); },
  zen(put, len, FH) { const n = Math.round(len / .13); for (let i = 0; i <= n; i++) put(len * i / n, 0, .07, FH - (i % 2) * .05, .06, i % 3 ? TM.e : TM.x1); for (const y of [.12, .33]) put(len / 2, y, len, .03, .09, TM.t); },
  forest(put, len, FH) { const m = Math.max(1, Math.round(len / 1.1)); for (let i = 0; i <= m; i++) put(len * i / m, 0, .14, FH + .06, .14, TM.t); for (const y of [.12, .32]) put(len / 2, y, len, .09, .08, TM.e); },
  flowers(put, len, FH) { const n = Math.round(len / .22); for (let i = 0; i <= n; i++) { put(len * i / n, 0, .13, FH - .08, .04, i % 2 ? TM.e : TM.x0); put(len * i / n, FH - .08, .07, .07, .04, i % 2 ? TM.e : TM.x0); } put(len / 2, .16, len, .05, .06, TM.e); },
  grid(put, len, FH) { const m = Math.max(1, Math.round(len / 1.1)); for (let i = 0; i <= m; i++) { put(len * i / m, 0, .1, FH, .1, TM.e); put(len * i / m, FH, .1, .05, .1, TM.l1); } put(len / 2, .14, len, .035, .035, TM.l1); put(len / 2, .32, len, .035, .035, TM.l0); },
  paths(put, len, FH) { const m = Math.max(1, Math.round(len / .8)); put(len / 2, 0, len, .14, .1, TM.v); for (let i = 0; i <= m; i++) put(len * i / m, .14, .05, FH - .14, .05, TM.e); put(len / 2, FH - .04, len, .05, .07, TM.e); put(len / 2, .28, len, .03, .04, TM.e); },
  graves(put, len, FH) { const n = Math.round(len / .2); for (let i = 0; i <= n; i++) { put(len * i / n, 0, .035, FH + (i % 5 ? 0 : .1), .035, TM.e); put(len * i / n, FH + (i % 5 ? 0 : .1), .06, .06, .06, i % 5 ? TM.e : TM.x0); } for (const y of [.08, .34]) put(len / 2, y, len, .035, .045, TM.e); },
  snow(put, len, FH) { const m = Math.max(1, Math.round(len / 1.1)); for (let i = 0; i <= m; i++) { put(len * i / m, 0, .13, FH, .13, TM.e); put(len * i / m, FH, .18, .07, .18, TM.o); } for (const y of [.12, .32]) { put(len / 2, y, len, .06, .06, TM.e); } put(len / 2, .38, len, .035, .08, TM.o); }
};
/* what grows or stands on the two built-in corners */
const PINE = (B, x, z, k, c, snow) => { B.cyl(.09 * k, .11 * k, .4 * k, TM.t, x, 0, z); for (const [y, r, h] of [[.3, .52, .6], [.68, .4, .55], [1.02, .27, .5]]) { B.put(new THREE.ConeGeometry(r * k, h * k, 9), c, x, (y + h / 2) * k, z); if (snow) B.put(new THREE.ConeGeometry(r * k * .62, h * k * .62, 9), TM.o, x, (y + h * .72) * k, z); } };
const CORNERS = {
  bush(B, x, z) { for (const [q, w, y, s] of [[-.2, .12, .26, .32], [.2, .15, .28, .33], [0, -.18, .34, .36], [.05, .05, .5, .26]]) B.ball(s, TM.u, x + q, y, z + w); for (let i = 0; i < 6; i++) B.ball(.045, TM.o, x + Math.cos(i * 2.1) * .33, .4 + (i % 3) * .13, z + Math.sin(i * 2.1) * .3 + .06, NC); },
  zen(B, x, z, n) { if (n) { /* a stone lantern */ B.box(.5, .12, .5, TM.x3, x, 0, z); B.cyl(.12, .16, .5, TM.x3, x, .12, z, { seg: 8 }); B.box(.42, .09, .42, TM.x3, x, .6, z); B.box(.3, .26, .3, LAMP, x, .69, z); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(.07, .26, .07, TM.x3, x + a * .14, .69, z + b * .14); B.put(new THREE.ConeGeometry(.46, .26, 4), TM.x3, x, 1.08, z, { ry: Math.PI / 4 }); B.ball(.08, TM.x3, x, 1.22, z); return; } B.cyl(.07, .1, .62, TM.t, x, 0, z, { rz: .16 }); B.ball(.36, TM.u, x - .12, .68, z); B.ball(.26, TM.u, x + .22, .84, z + .06); B.ball(.2, TM.u, x - .04, 1.04, z - .04); for (let i = 0; i < 7; i++) B.ball(.05, TM.o, x + Math.cos(i * 2.1) * .36, .62 + (i % 3) * .16, z + Math.sin(i * 2.1) * .3 + .06, NC); },
  forest(B, x, z, n) { PINE(B, x - .1, z - .1, n ? 1.05 : 1.25, TM.u); PINE(B, x + .3, z + .28, .6, TM.u); },
  snow(B, x, z, n) { if (!n) { PINE(B, x, z, 1.2, TM.u, 1); return; } for (const [y, r] of [[.27, .32], [.68, .23], [1, .17]]) B.ball(r, TM.o, x, y, z); B.box(.34, .04, .34, TM.x1, x, 1.13, z); B.box(.22, .2, .22, TM.x1, x, 1.15, z); B.put(new THREE.ConeGeometry(.04, .2, 6), 0xe4803c, x + .1, 1, z + .19, { rx: 1.57, ry: .5 }); for (const [a, y] of [[-.03, 1.06], [.11, 1.06]]) B.ball(.025, TM.x1, x + a + .02, y, z + .15, NC); B.box(.36, .07, .36, TM.x2, x, .83, z); },
  graves(B, x, z, n) { if (n) { B.cyl(.09, .15, .9, TM.x3, x, 0, z, { rz: .08 }); for (const [a, y, l, r, b] of [[-.22, .85, .6, .9, .1], [.2, .95, .55, -.8, -.1], [.02, 1.15, .5, .1, .05], [.3, 1.2, .3, -.3, 0]]) B.box(.055, l, .055, TM.x3, x + a, y - l / 4, z + b, { rz: r }); return; } for (const [a, b, h] of [[-.25, -.1, .5], [.28, .14, .4]]) { B.box(.34, h, .12, TM.x1, x + a, 0, z + b, { ry: .5 }); B.cyl(.17, .17, .12, TM.x1, x + a, h - .06, z + b, { rx: 1.57, rz: -.5, seg: 14 }); B.box(.16, .035, .13, TM.x2, x + a, h - .1, z + b, { ry: .5, ...NC }); } },
  grid(B, x, z, n) { B.box(.72, 1.05, .6, TM.x0, x, 0, z); B.box(.74, .22, .62, n ? TM.o : TM.x3, x, 1.05, z); B.box(.56, .4, .04, TM.l1, x, .56, z + .3, NC); B.box(.04, .4, .44, TM.l1, x + .36, .56, z, NC); B.box(.74, .09, .82, TM.x1, x, .4, z + .06); B.ball(.045, TM.l0, x - .16, .54, z + .38, NC); B.ball(.035, TM.x2, x + .1, .51, z + .4, NC); },
  paths(B, x, z, n) { B.cyl(.3, .22, .36, TM.x0, x, 0, z); for (let i = 0; i < 9; i++) { const a = i * 2.4; tuftOf(B, .2, i % 2 ? TM.x1 : TM.x2, x + Math.cos(a) * .28, .55 + (i % 4) * .17, z + Math.sin(a) * .28); } for (let i = 0; i < 7; i++) tuftOf(B, .055, n ? TM.o : TM.x3, x + Math.cos(i * 2.1) * .4, .55 + (i % 4) * .19, z + Math.sin(i * 2.1) * .4 + .06, NC); }
};
function yardThings(B, t, P, r) {
  const p = THEMES[t].yp, [ax, az, aw, ad] = P.yard, x0 = toX(r, ax) + .06, x1 = toX(r, ax + aw) - .06, z0 = toZ(r, az), z1 = toZ(r, az + ad) - .06, FH = .46;
  const run = (xa, za, xb, zb) => { const len = Math.hypot(xb - xa, zb - za), al = Math.abs(xb - xa) > .1; FENCES[p]((u, y, w, h, d, c) => { const k = u / len, x = lerp(xa, xb, k), z = lerp(za, zb, k); al ? B.box(w, h, d, c, x, y, z) : B.box(d, h, w, c, x, y, z); }, len, FH, t); };
  run(x0, z0 + .1, x0, z1); run(x1, z0 + .1, x1, z1); run(x0, z1, x1, z1); P.bushes.forEach(([bx, bz], n) => (CORNERS[p] || CORNERS.bush)(B, toX(r, bx + 1), toZ(r, bz + 1), n));
  if (t === 1) for (const x of [x0, x1]) { B.box(.14, .2, .14, LAMP, x, FH, z1, NC); B.box(.2, .04, .2, TM.x3, x, FH + .2, z1); B.box(.18, .03, .18, TM.x3, x, FH - .02, z1); }
}
/* snow and fog over the yard, drawn on top of the picture. dx, dz: where the house is while a bigger one is only shown */
function yardAir(T, L, own, ppu) {
  const p = THEMES[H.seen].yp, Y = L.yard; if (!Y || p !== 'snow' && p !== 'graves') return; const at = (i, y, j) => view.project(V((i - own.w / 2) * SQ, y, (j - own.d / 2) * SQ)), t = T; let n = Math.round(Y[2] * Y[3] / 4);
  if (p === 'snow') { fx2.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const a = hash3(i, 3, 1), b = hash3(i, 5, 2), v = .25 + hash3(i, 7, 3) * .2, y = 2.2 * (1 - (t * v + hash3(i, 9, 4)) % 1), [q, w] = at(Y[0] + a * Y[2] + Math.sin(t * .7 + i) * .3, y, Y[1] + b * Y[3]); fx2.fillRect(Math.round(q), Math.round(w), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } return; }
  fx2.fillStyle = '#c9cfd8'; n = Math.min(12, Math.ceil(Y[2] / 2)); for (let i = 0; i < n; i++) { const u = (i / n + t * .006 * (1 + i % 3)) % 1, [q, w] = at(Y[0] + 1 + u * (Y[2] - 2), .12, Y[1] + .6 + hash3(i, 5, 2) * (Y[3] - 1.4)), r = (1 + hash3(i, 7, 3) * .8) * ppu; fx2.globalAlpha = .2 * Math.sin(u * Math.PI); for (const [a, b, l] of [[0, 0, 1], [-.35, -.16, .7], [.3, .15, .75]]) fx2.fillRect(Math.round(q + a * r - l * r / 2), Math.round(w + b * r), Math.round(l * r), Math.max(1, Math.round(r * .14))); } fx2.globalAlpha = 1;
}
