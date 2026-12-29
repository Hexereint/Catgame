/* plan.js: the rooms of the house as a floor plan, and how a cat finds its way across them.
   Places are counted in squares from the back left corner. Each room is drawn around its own middle. */
const ROOMSIZE = [
  { n: 'Living room', w: 8, d: 8 }, { n: 'Sun room', w: 8, d: 8, sun: 1 }, { n: 'Kitchen', w: 12, d: 11, tiles: 1 }, { n: 'Garden', w: 16, d: 16, garden: 1 }, { n: 'Attic', w: 24, d: 21, attic: 1 }
];
/* the front door is on the lower left edge of the living room. The two squares inside it stay empty */
const DOOR = { x: 2, squares: [[1, 7], [2, 7]] };
const wayOn = r => { const R = ROOMSIZE[r]; return [R.w - 1, Math.min(3, R.d - 2)]; }, wayBack = r => [0, ROOMSIZE[r].d - 2];
const keepFree = r => [...(r === 0 ? DOOR.squares : [wayBack(r), [1, ROOMSIZE[r].d - 2]]), ...(r + 1 < ROOMSIZE.length && r < G.house.size ? [wayOn(r), [ROOMSIZE[r].w - 2, wayOn(r)[1]]] : [])];
const toX = (r, x) => (x - ROOMSIZE[r].w / 2) * SQ, toZ = (r, z) => (z - ROOMSIZE[r].d / 2) * SQ, sqAt = (r, X, Z) => [Math.floor(X / SQ + ROOMSIZE[r].w / 2), Math.floor(Z / SQ + ROOMSIZE[r].d / 2)];
const itemsIn = r => G.house.items.filter(f => (f.room || 0) === r), insideRoom = (r, [i, j]) => i >= 0 && j >= 0 && i < ROOMSIZE[r].w && j < ROOMSIZE[r].d;
/* squares that are taken. flat things (rugs, mats) only get in each other's way */
function taken(r, skip, flat) { const s = new Set(); for (const f of itemsIn(r)) if (f !== skip && !!FURN[f.kind].flat === !!flat) for (const c of squares(f)) s.add(c[0] + ',' + c[1]); if (!flat) for (const c of keepFree(r)) s.add(c[0] + ',' + c[1]); return s; }
function fits(r, f) { const t = taken(r, f, FURN[f.kind].flat); return squares(f).map(c => [c, insideRoom(r, c) && !t.has(c[0] + ',' + c[1])]); }
const fitsWell = (r, f) => fits(r, f).every(c => c[1]);
/* the nearest free place for a new piece, or null when the room is full */
function findPlace(r, kind, x, z, turn = 0) { const R = ROOMSIZE[r], f = { kind, x, z, turn, room: r }, l = []; for (let i = 0; i <= R.w; i += .5) for (let j = 0; j <= R.d; j += .5) l.push([i, j]); l.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z)); for (const t of [turn, (turn + 2) % 8]) for (const [i, j] of l) { f.turn = t; f.x = i; f.z = j; settle(f); if (fitsWell(r, f)) return f; } return null; }

/* ---------- walking ---------- */
const WALK = {}; let walkV = 0;
const plansChanged = () => { walkV++; };
function grid(r) {
  const c = WALK[r]; if (c && c.v === walkV && c.size === G.house.size) return c; const R = ROOMSIZE[r], block = new Uint8Array(R.w * R.d);
  for (const f of itemsIn(r)) if (!FURN[f.kind].flat) for (const [i, j] of squares(f)) if (insideRoom(r, [i, j])) block[j * R.w + i] = 1;
  // squares that cannot be reached from the way in count as taken, so nobody sets off for them
  const seen = new Uint8Array(R.w * R.d), [sx, sz] = r ? wayBack(r) : [2, 7], q = [sz * R.w + sx]; block[q[0]] = 0; seen[q[0]] = 1; while (q.length) { const k = q.pop(), i = k % R.w, j = (k - i) / R.w; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b, n = z * R.w + x; if (x < 0 || z < 0 || x >= R.w || z >= R.d || seen[n] || block[n]) continue; seen[n] = 1; q.push(n); } }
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
  if (clear(a, b)) return [b]; const [si, sj] = cell(a), [ei, ej] = cell(b), S = sj * W + si, E = ej * W + ei, cost = new Float32Array(W * D).fill(1e9), from = new Int32Array(W * D).fill(-1), open = [S]; cost[S] = 0;
  while (open.length) { let m = 0; for (let k = 1; k < open.length; k++) if (cost[open[k]] + Math.hypot(open[k] % W - ei, (open[k] / W | 0) - ej) < cost[open[m]] + Math.hypot(open[m] % W - ei, (open[m] / W | 0) - ej)) m = k; const k = open.splice(m, 1)[0]; if (k === E) break; const i = k % W, j = k / W | 0; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { if (!a && !c) continue; const x = i + a, z = j + c; if (!openAt(r, x, z) || a && c && (!openAt(r, x, j) || !openAt(r, i, z))) continue; const n = z * W + x, q = cost[k] + (a && c ? 1.414 : 1); if (q < cost[n] - 1e-6) { cost[n] = q; from[n] = k; open.push(n); } } }
  if (from[E] < 0 && E !== S) return null; const pts = []; for (let k = E; k !== S && k >= 0; k = from[k]) pts.unshift({ x: toX(r, k % W + .5), z: toZ(r, (k / W | 0) + .5) }); if (openAt(r, ...sqAt(r, b.x, b.z))) { pts.pop(); pts.push(b); }
  const out = []; let at = a; for (let k = 0; k < pts.length;) { let n = k; while (n + 1 < pts.length && clear(at, pts[n + 1])) n++; out.push(pts[n]); at = pts[n]; k = n + 1; } return out;
}
