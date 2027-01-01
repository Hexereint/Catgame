/* plan.js: the floor plan of the house, and how a cat finds its way across it.
   Places are counted in squares from the back left corner, and the room is drawn around its own middle.
   A bigger house is the same main room with more floor in front and to the right, so nothing the player placed moves. From the family house on
   there are areas next to it: a wash area, then a yard, then a separate room. All of them share one grid. Squares that belong to nothing are empty. */
let planAs = null; // draws a sample room of another size, for the theme pictures
/* w, d: everything together. An area is [x, z, w, d]. doors: [x, z, how many squares] in the low wall left of an area */
const LAYOUT = [{ w: 8, d: 8 }, { w: 12, d: 11 }, { w: 22, d: 16, wash: [17, 10, 5, 6], doors: [[16, 12, 3]] }, { w: 32, d: 26, wash: [25, 13, 7, 8], yard: [8, 21, 14, 5], doors: [[24, 16, 3]] }, { w: 44, d: 40, wash: [33, 22, 9, 10], yard: [7, 32, 24, 8], den: [33, 0, 11, 14], doors: [[32, 25, 4], [32, 7, 4]] }];
LAYOUT.forEach((L, n) => { // the map: m main, w wash area, y yard, r separate room, D doorway, # low wall, b something built in (the corners of the yard), and a dot for nothing
  const [W, D] = [HOUSE[n].w, HOUSE[n].d], M = L.map = Array.from({ length: L.d }, (_, j) => Array.from({ length: L.w }, (_, i) => i < W && j < D ? 'm' : '.')), put = ([x, z, w, d], c) => { for (let j = z; j < z + d; j++) for (let i = x; i < x + w; i++) M[j][i] = c; };
  L.main = [0, 0, W, D]; L.areas = [L.main]; for (const [k, c] of [['wash', 'w'], ['yard', 'y'], ['den', 'r']]) if (L[k]) { const a = L[k]; put(a, c); L.areas.push(a); if (k !== 'yard') put([a[0] - 1, a[1], 1, a[3]], '#'); }
  for (const [x, z, n] of L.doors || []) put([x, z, 1, n], 'D'); if (L.wash) { const [x, z, w, d] = L.wash; L.shower = [x + w - Math.min(5, Math.ceil(w * .6)), z, Math.min(5, Math.ceil(w * .6)), Math.min(5, Math.ceil(d / 2))]; } if (L.yard) { const [x, z, w, d] = L.yard; L.bushes = [[x, z + d - 2, 2, 2], [x + w - 2, z + d - 2, 2, 2]]; for (const b of L.bushes) put(b, 'b'); }
  L.empty = []; const seen = M.map(r => r.map(c => c !== '.')); for (let j = 0; j < L.d; j++) for (let i = 0; i < L.w; i++) if (!seen[j][i]) { let w = 1, d = 1; while (i + w < L.w && !seen[j][i + w]) w++; while (j + d < L.d && seen[j + d].slice(i, i + w).every(q => !q)) d++; for (let a = 0; a < d; a++) for (let b = 0; b < w; b++) seen[j + a][i + b] = true; L.empty.push([i, j, w, d]); }
  /* windows: at = place along the wall in squares. Only a few, so that big walls stay calm */
  const few = l => Math.max(1, Math.round(l * .55 / 6)), row = (from, l, left, k = few(l)) => Array.from({ length: k }, (_, i) => ({ left, at: from + l / k * (i + .5) })); L.wins0 = n ? [...row(0, D, true), ...row(0, W, false), ...(L.den ? row(L.den[0], L.den[2], false) : [])] : [{ left: true, at: 4.18 }];
  /* the player can slide them along their wall. Only the place is kept in the save, and always read so that none stand in each other */
  Object.defineProperty(L, 'wins', { get: () => { const s = typeof G !== 'undefined' && G?.house?.wins?.[n]; if (!s) return L.wins0; return L.wins0.map((w, i) => Number.isFinite(s[i]) ? { ...w, at: s[i] } : w); } });
});
/* how far window i can slide: to the ends of its wall, or to the next window */
const WIN_GAP = 3.7;
function winRoom(i, n = G.house.size) {
  const L = LAYOUT[n], w = L.wins[i], M = HOUSE[n], den = !w.left && L.den && L.wins0[i].at >= L.den[0], from = den ? L.den[0] : 0, to = den ? L.den[0] + L.den[2] : w.left ? M.d : M.w; let lo = from + 1.9, hi = to - 1.9;
  L.wins.forEach((q, j) => { if (j === i || q.left !== w.left || !!(!q.left && L.den && L.wins0[j].at >= L.den[0]) !== !!den) return; if (q.at < w.at) lo = Math.max(lo, q.at + WIN_GAP); else hi = Math.min(hi, q.at - WIN_GAP); }); return [lo, hi];
}
/* puts window i at a place along its wall. What stands on its sill goes along. Tells how far it really went */
function slideWin(i, at) { const n = G.house.size, L = LAYOUT[n], [lo, hi] = winRoom(i, n), was = L.wins[i].at, to = lo > hi ? was : clamp(Math.round(at * 4) / 4, lo, hi); if (to === was) return 0; const all = G.house.wins ||= {}; all[n] = L.wins.map(w => w.at); all[n][i] = to; FIXED.v = -1; for (const f of G.house.items) if (f.on === 'sill' + i) { const q = lowerOf(f); putUp(f, { on: f.on, slot: f.slot, ...useAt(q, LEDGES.sill[f.slot]) }); } return to - was; }
const houseNow = () => LAYOUT[planAs ?? G?.house.size ?? 0], mainNow = () => HOUSE[planAs ?? G?.house.size ?? 0], ROOMSIZE = [{ get w() { return houseNow().w; }, get d() { return houseNow().d; } }];
/* the front door is on the lower left edge. The two squares inside it stay empty */
const DOOR = { x: 2, get squares() { const z = mainNow().d - 1; return [[1, z], [2, z]]; } }, keepFree = () => [...DOOR.squares, ...(houseNow().doors || []).flatMap(([x, z, n]) => Array.from({ length: n * 3 }, (_, i) => [x - 1 + i % 3, z + Math.floor(i / 3)]))];
const toX = (r, x) => (x - ROOMSIZE[r].w / 2) * SQ, toZ = (r, z) => (z - ROOMSIZE[r].d / 2) * SQ, sqAt = (r, X, Z) => [Math.floor(X / SQ + ROOMSIZE[r].w / 2), Math.floor(Z / SQ + ROOMSIZE[r].d / 2)];
const itemsIn = r => G.house.items.filter(f => (f.room || 0) === r), squareIs = (i, j) => houseNow().map[j]?.[i] || '.', insideRoom = (r, [i, j]) => 'mwyrD'.includes(squareIs(i, j));
const onFloor = (r, x, z, m) => [[m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => insideRoom(r, sqAt(r, x + a, z + b)));
/* the nearest place on a floor, at least m away from the edge. Areas reach a little into the main room, so there is no gap at a doorway */
function keepIn(r, x, z, m = .25) { let best = null, bd = 1e9; const L = houseNow(); for (const a of L.areas) { const y = a === L.yard, s = a !== L.main && !y, X = clamp(x, toX(r, a[0] - (s ? 2 : 0)) + m, toX(r, a[0] + a[2]) - m), Z = clamp(z, toZ(r, a[1] - (y ? 2 : 0)) + m, toZ(r, a[1] + a[3]) - m), d = Math.hypot(X - x, Z - z); if (d < bd) { bd = d; best = { x: X, z: Z }; } } return best; }
/* things that belong to the house and never move: windowsills. Cats and toys use them like furniture. A sill behind something tall is out of reach */
const sills = () => houseNow().wins.map((w, i) => ({ id: 'sill' + i, kind: 'sill', room: 0, x: w.left ? .4 : w.at, z: w.left ? w.at : .4, turn: w.left ? 0 : 2 }));
const FIXED = { v: -1, size: -1, l: [] };
function fixed() {
  if (planAs != null) return []; if (FIXED.v === walkV && FIXED.size === G.house.size) return FIXED.l; const L = houseNow(), tall = new Set(itemsIn(0).filter(f => FURN[f.kind].h > 1 && f.on == null).flatMap(f => squares(f).map(String)));
  const l = sills().filter(f => ![-1, 0, 1].some(k => tall.has(String(f.turn ? [Math.floor(f.x) + k, 0] : [0, Math.floor(f.z) + k])))); return Object.assign(FIXED, { v: walkV, size: G.house.size, l }).l;
}
/* small things can stand on flat, sturdy tops. LEDGES: the places on each, from its middle. A thing up there has on (the piece or windowsill) and slot, and goes wherever that goes.
   The middle of a windowsill and the lower one of the stacked boxes stay free for cats. A tall cactus only goes on low tops */
const LEDGES = { table: [[0, .62, 0]], tsquare: [[-.25, .628, 0], [.25, .628, 0]], toval: [[-.34, .44, 0], [.34, .44, 0]], tside: [[0, .55, 0]], coffee: [[-.38, .41, 0], [.38, .41, 0]], dresser: [[.04, .96, 0], [.53, .96, 0]], books: [[-.26, 1.59, 0], [.26, 1.59, 0]], boxes: [[-.54, 1.08, -.04]], sill: [[0, 1.15, -.73], [0, 1.15, .73]] };
const SMALL = ['plant', 'cactus', 'lamps', 'lampmush', 'lamplava', 'lampmoon', 'fishbowl', 'statue1', 'statue2', 'statue3', 'statue4', 'statue5', 'statue6', 'showcup'];
const lowerOf = f => (typeof f.on === 'string' ? sills() : G.house.items).find(q => q.id === f.on), standing = f => G.house.items.filter(q => q.on === f.id);
const goesOn = (f, L, i) => { const s = LEDGES[L.kind]?.[i]; return !!s && L.on == null && SMALL.includes(f.kind) && !(f.kind === 'cactus' && s[1] > 1) && !G.house.items.some(q => q !== f && q.on === L.id && q.slot === i); };
/* every place up on something that is free for this thing */
const standSpots = f => SMALL.includes(f.kind) ? [...G.house.items.filter(q => LEDGES[q.kind] && !q.room), ...fixed()].flatMap(L => (LEDGES[L.kind] || []).flatMap((s, i) => goesOn(f, L, i) ? [{ on: L.id, slot: i, L, ...useAt(L, s) }] : [])) : [];
const putUp = (f, s) => { f.on = s.on; f.slot = s.slot; f.x = s.x / SQ + ROOMSIZE[0].w / 2; f.z = s.z / SQ + ROOMSIZE[0].d / 2; return f; };
/* where a thing from the shop or Storage starts: on the floor, or up on something when the floor is full */
function startPlace(r, name, x, z) { const f = findPlace(r, name, x, z); if (f) return f; const g = { kind: baseOf(name), ...(skinOf(name) ? { skin: skinOf(name) } : {}), turn: 0, room: r }, s = standSpots(g)[0]; return s ? putUp(g, s) : null; }
/* keeps the squares of things that stand on something up to date, and finds a new place for what lost its own */
function tidyTops() {
  for (const f of G.house.items.filter(f => f.on != null)) { const L = lowerOf(f); if (L && goesOn(f, L, f.slot)) { putUp(f, { on: f.on, slot: f.slot, ...useAt(L, LEDGES[L.kind][f.slot]) }); continue; }
    G.house.items.splice(G.house.items.indexOf(f), 1); delete f.on; delete f.slot; const p = startPlace(0, f.kind, Number.isFinite(f.x) ? f.x : 4, Number.isFinite(f.z) ? f.z : 4); if (p) { Object.assign(f, { x: p.x, z: p.z, turn: p.turn, ...(p.on != null ? { on: p.on, slot: p.slot } : {}) }); G.house.items.push(f); plansChanged(); } else G.house.store.push(dyed(f.kind, f.skin)); }
}
/* a bigger house has its windows in other places: what stood on a windowsill goes to the nearest one on the same wall */
function moveSills(old) { for (const [f] of old) { delete f.on; delete f.slot; } for (const [f, L] of old) { const l = standSpots(f).filter(s => s.L.kind === 'sill').sort((a, b) => (a.L.turn !== L.turn) - (b.L.turn !== L.turn) || Math.hypot(a.L.x - L.x, a.L.z - L.z) - Math.hypot(b.L.x - L.x, b.L.z - L.z)); if (l[0]) putUp(f, l[0]); else { f.on = 'gone'; f.slot = 0; } } tidyTops(); }
const spotsIn = r => [...itemsIn(r), ...fixed()];
/* squares that are taken. flat things (rugs, mats) only get in each other's way */
function taken(r, skip, flat) { const s = new Set(); for (const f of itemsIn(r)) if (f !== skip && f.on == null && !!FURN[f.kind].flat === !!flat) for (const c of squares(f)) s.add(c[0] + ',' + c[1]); if (!flat) for (const c of keepFree(r)) s.add(c[0] + ',' + c[1]); return s; }
function fits(r, f, t = taken(r, f, FURN[f.kind].flat)) { return squares(f).map(c => [c, insideRoom(r, c) && !t.has(c[0] + ',' + c[1])]); }
const fitsWell = (r, f, t) => f.on != null ? !!lowerOf(f) && goesOn(f, lowerOf(f), f.slot) : fits(r, f, t).every(c => c[1]);
/* the nearest free place for a new piece, or null when the room is full */
function findPlace(r, name, x, z, turn = 0) { const kind = baseOf(name), n = skinOf(name), R = ROOMSIZE[r], f = { kind, ...(n ? { skin: n } : {}), x, z, turn, room: r }, l = [], full = taken(r, null, FURN[kind].flat); for (let i = 0; i <= R.w; i += .5) for (let j = 0; j <= R.d; j += .5) l.push([i, j]); l.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z)); for (const t of [turn, (turn + 2) % 8]) for (const [i, j] of l) { f.turn = t; f.x = i; f.z = j; settle(f); if (fitsWell(r, f, full)) return f; } return null; }

/* ---------- walking ---------- */
const WALK = {}; let walkV = 0;
const plansChanged = () => { walkV++; };
function grid(r) {
  const c = WALK[r]; if (c && c.v === walkV && c.size === G.house.size) return c; const R = { w: ROOMSIZE[r].w, d: ROOMSIZE[r].d }, block = new Uint8Array(R.w * R.d); for (let j = 0; j < R.d; j++) for (let i = 0; i < R.w; i++) if (!insideRoom(r, [i, j])) block[j * R.w + i] = 1;
  for (const f of itemsIn(r)) if (!FURN[f.kind].flat && f.on == null) for (const [i, j] of squares(f)) if (insideRoom(r, [i, j])) block[j * R.w + i] = 1;
  // squares that cannot be reached from the way in count as taken, so nobody sets off for them
  const seen = new Uint8Array(R.w * R.d), [sx, sz] = DOOR.squares[1], q = [sz * R.w + sx]; block[q[0]] = 0; seen[q[0]] = 1; while (q.length) { const k = q.pop(), i = k % R.w, j = (k - i) / R.w; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b, n = z * R.w + x; if (x < 0 || z < 0 || x >= R.w || z >= R.d || seen[n] || block[n]) continue; seen[n] = 1; q.push(n); } }
  const free = []; for (let k = 0; k < block.length; k++) if (seen[k]) free.push(k); return WALK[r] = { v: walkV, size: G.house.size, R, block, seen, free };
}
const openAt = (r, i, j) => { const g = grid(r); return i >= 0 && j >= 0 && i < g.R.w && j < g.R.d && !!g.seen[j * g.R.w + i]; };
/* any free spot, or one near a place */
function freeSpot(r, near, far = 99) { const g = grid(r); let best = null, bd = 1e9; for (let n = 0; n < 24 && g.free.length; n++) { const k = g.free[Math.floor(Math.random() * g.free.length)], i = k % g.R.w, j = (k - i) / g.R.w, p = { x: toX(r, i + .5) + rnd(-.1, .1), z: toZ(r, j + .5) + rnd(-.1, .1) }; if (!near) return p; const d = Math.hypot(p.x - near.x, p.z - near.z); if (d < bd) { bd = d; best = p; } if (d < far && n > 6) break; } return best || { x: 0, z: 0 }; }
/* the free square closest to a point: where a cat stands to use something */
function beside(r, x, z, from) { const g = grid(r); let best = null, bd = 1e9; for (const k of g.free) { const i = k % g.R.w, j = (k - i) / g.R.w, X = toX(r, i + .5), Z = toZ(r, j + .5), d = Math.hypot(X - x, Z - z) * 3 + (from ? Math.hypot(X - from.x, Z - from.z) * .25 : 0); if (d < bd) { bd = d; best = { x: X, z: Z }; } } return best; }
/* the shortest way around the furniture, as a few corners to walk to */
function route(r, a, b) {
  const g = grid(r), W = g.R.w, D = g.R.d, cell = p => { let [i, j] = sqAt(r, p.x, p.z); i = clamp(i, 0, W - 1); j = clamp(j, 0, D - 1); if (g.seen[j * W + i]) return [i, j]; const n = beside(r, p.x, p.z); return n ? sqAt(r, n.x, n.z) : [i, j]; };
  const clear = (p, q) => { const L = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(L / .12), nx = -(q.z - p.z) / (L || 1) * .17, nz = (q.x - p.x) / (L || 1) * .17; for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { const [i, j] = sqAt(r, p.x + (q.x - p.x) * k / n + nx * s, p.z + (q.z - p.z) * k / n + nz * s); if (!openAt(r, clamp(i, 0, W - 1), clamp(j, 0, D - 1))) return false; } return true; };
  if (clear(a, b)) return [b]; const [si, sj] = cell(a), [ei, ej] = cell(b), S = sj * W + si, E = ej * W + ei, cost = new Float64Array(W * D).fill(1e9), shut = new Uint8Array(W * D) /* each square once: rounding must never send it round again */, from = new Int32Array(W * D).fill(-1), open = [S]; cost[S] = 0;
  while (open.length) { let m = 0; for (let k = 1; k < open.length; k++) if (cost[open[k]] + Math.hypot(open[k] % W - ei, (open[k] / W | 0) - ej) < cost[open[m]] + Math.hypot(open[m] % W - ei, (open[m] / W | 0) - ej)) m = k; const k = open.splice(m, 1)[0]; if (k === E) break; if (shut[k]) continue; shut[k] = 1; const i = k % W, j = k / W | 0; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { if (!a && !c) continue; const x = i + a, z = j + c; if (!openAt(r, x, z) || a && c && (!openAt(r, x, j) || !openAt(r, i, z))) continue; const n = z * W + x, q = cost[k] + (a && c ? 1.414 : 1); if (q < cost[n] - 1e-6) { cost[n] = q; from[n] = k; open.push(n); } } }
  if (from[E] < 0 && E !== S) return null; const pts = []; for (let k = E; k !== S && k >= 0; k = from[k]) pts.unshift({ x: toX(r, k % W + .5), z: toZ(r, (k / W | 0) + .5) }); if (openAt(r, ...sqAt(r, b.x, b.z))) { pts.pop(); pts.push(b); }
  const out = []; let at = a; for (let k = 0; k < pts.length;) { let n = k; while (n + 1 < pts.length && clear(at, pts[n + 1])) n++; out.push(pts[n]); at = pts[n]; k = n + 1; } return out;
}
