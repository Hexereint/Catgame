/* film.js: the cat camera's tape. While the house is on the screen it keeps the last half minute of what was really drawn: every pose and place of every cat, toys and mugs,
   dust and hearts, sounds, bowls and puddles. It is not a video, only the numbers behind the picture, so a clip is small and looks exactly as it did.
   When something goes into the cat log, the seconds before and after it are cut out and kept in the browser's database for as long as the log line lives. */
const POSE_KEYS = Object.keys(pose({})), KEEP_FILM = 26, CLIPS_MAX = 160;
/* seconds before and after the moment, for things that take longer than usual */
const FILM_CUT = { tankFall: [4, 4], dash: [15, 5.2], heap: [5, 6], fight: [9, 4], couple: [6, 5], gift: [6, 4], mess: [6, 4], poo: [7, 4], pee: [7, 4], self: [6, 4], steal: [4, 6], roll: [6, 4] };
/* what a player can watch: funny moments, fights, messes, presents and couples. Meals and the usual puddles are everyday things */
const filmed = q => q.k === 'fun' || ['fight', 'mess', 'gift', 'couple'].includes(q.k) || (q.k === 'pee' || q.k === 'poo') && !!q.odd;

/* one drawn picture of a cat. The house and the cat camera both draw with this, so a clip can't look different. m: what the rig remembers from the picture before */
function poseCat(rig, s, m, time, snap) {
  const g = rig.group; rig.fit(s.k); applyPose(rig, s.P); if (rig.live) live(rig, time); g.position.set(s.x, s.y, s.z); g.rotation.y = s.yaw;
  const w = rig.sway, o = m.was || g.position, a = Math.sin(s.yaw), k = Math.cos(s.yaw), dx = o.x - s.x, dz = o.z - s.z, lim = v => clamp(v, -.03, .03); w.lerp({ x: lim((dx * k - dz * a) * .6), y: lim((o.y - s.y) * .5), z: lim((dx * a + dz * k) * .6) }, .6); w.x += Math.sin(time * 1.7 + s.x * 3) > .8 ? .004 : 0; m.was = { x: s.x, y: s.y, z: s.z };
  const f = (1 + s.puff * .75) * (1 - rig.wet * .4); rig.bone.t1.scale.set(f, f, 1); snap(g);
}
/* the room as it is right now: furniture, bowls, litter, puddles and presents, and which toys lie around */
const roomState = () => ({ size: G.house.size, theme: G.house.theme, items: G.house.items, mess: G.mess, spots: G.spots, gifts: (G.gifts || []).filter(g => !g.mouth), toys: G.toys.filter(t => !G.toysAway.includes(t) && t !== H.inHand) });
const itemKey = b => b.kind + (b.on != null ? ':' + b.on : '');

class Tape {
  constructor(w) { this.w = w; this.clear(); }
  clear() { this.ev = []; this.base = new Map(); this.cats = []; this.idx = new Map(); this.seen = {}; this.at = {}; this.room = ''; this.roomT = -9; this.stale = 1; this.cuts = []; this.start = this.w.time; this.trimT = 0; }
  /* y: what kind of thing. k: whose, for things that stay as they are until the next one. 0 for things that are over at once, like a sound */
  add(y, k, d) { this.ev.push({ t: this.w.time, y, k, d }); }
  catNo(c) { let i = this.idx.get(c.id); if (i == null) { i = this.cats.length; this.idx.set(c.id, i); this.cats.push({ id: c.id, look: lookKey(c), worn: wornKeys(c), c }); } return i; }
  cat(a) {
    const P = a.shown, d = new Int16Array(8 + POSE_KEYS.length), c = a.save; d[0] = Math.round(a.x * 1000); d[1] = Math.round((a.y + (a.hopY || 0)) * 1000); d[2] = Math.round(a.z * 1000); d[3] = Math.round(angle(0, a.dirYaw) * 1000); d[4] = (a.mouthT > 0 ? 1 : 0) + (P.wide ? 2 : 0) + (coatOf(c) >= 3 ? 4 : 0); d[5] = Math.round(a.puff * 200); d[6] = Math.round(clamp(a.wet * 1.7, 0, 1) * 200); d[7] = Math.round(clamp((c.dirt - 1.9) / 3.4 * .85, 0, .85) * 200); POSE_KEYS.forEach((k, i) => { d[8 + i] = Math.round(P[k] * 250); }); this.add('c', this.catNo(c), d);
  }
  /* once for every picture: who is there, what moved, what changed in the room */
  tick() {
    const w = this.w, S = this.seen; this.wall = performance.now(); const here = new Set(); for (const a of w.cats) { if (a.r !== w.shown || a.gone || !a.shown || !a.rig) continue; const i = this.catNo(a.save); here.add(i); const h = a.hold && a.gift || ''; if ((S['h' + i] || '') !== h) { S['h' + i] = h; this.add('h', i, h); } }
    this.cats.forEach((_, i) => { const v = here.has(i) ? 1 : 0; if (S['v' + i] !== v) { S['v' + i] = v; this.add('v', i, v); } });
    const all = new Set(); for (const b of H.items.list) { if (b.r !== w.shown) continue; const k = itemKey(b), o = this.at[k]; all.add(k); if (o && o.p.distanceToSquared(b.p) < 1e-6 && Math.abs(o.q.dot(b.q)) > .99999) continue; if (o && w.time - o.t < .02 && !b.asleep) continue; this.at[k] = { p: b.p.clone(), q: b.q.clone(), t: w.time }; this.add('i', k, [b.p.x, b.p.y, b.p.z, b.q.x, b.q.y, b.q.z, b.q.w].map(v => Math.round(v * 1000))); }
    for (const k in this.at) if (!all.has(k)) { delete this.at[k]; this.add('i', k, 0); }
    if (this.stale || w.time - this.roomT > 2) { this.stale = 0; this.roomT = w.time; const s = JSON.stringify(roomState()); if (s !== this.room) { this.room = s; this.add('s', 'room', s); } }
    for (const c of this.cuts.filter(c => w.time >= c.to)) this.finish(c); if (w.time > this.trimT) { this.trimT = w.time + 2; let n = 0; const old = w.time - KEEP_FILM; while (n < this.ev.length && this.ev[n].t < old) { const e = this.ev[n++]; if (e.k !== 0 || e.y === 'c' || e.y === 'v' || e.y === 'h') this.base.set(e.y + e.k, e); } if (n) this.ev.splice(0, n); }
  }
  lure(k, g) { const n = v => Math.round(v * 1000), d = k ? [k, n(g.position.x), n(g.position.y), n(g.position.z), n(g.rotation.y % 6.2832), ...(k === 'string' ? g.children.flatMap(m => [m.position.x, m.position.y, m.position.z, m.rotation.x, m.rotation.y].map(n)) : [])] : 0; if (d || this.lured) this.add('l', 'lure', d); this.lured = !!d; }
  /* from the first second to the last one, with everything in its place at the start */
  cut(from, to, o) {
    from = Math.max(from, this.start); const first = new Map(this.base), rest = [], keep = 'cvhisl'; for (const e of this.ev) if (e.t <= from) { if (keep.includes(e.y)) first.set(e.y + e.k, e); } else if (e.t <= to) rest.push(e);
    const last = {}, out = [...[...first.values()].sort((a, b) => (b.y === 's') - (a.y === 's')).map(e => ({ ...e, t: from })), ...rest].map(e => { let d = e.d; if (e.y === 'c') { const l = last[e.k]; d = Array.from(e.d, (v, i) => v - (l ? l[i] : 0)); last[e.k] = e.d; } else if (e.y === 's') d = JSON.parse(e.d); return [Math.round((e.t - from) * 1000), e.y, e.k, d]; });
    return { v: 1, w: from, dur: Math.round((to - from) * 1000), hit: Math.round((o.at - from) * 1000), m: o.m, who: o.who.map(id => this.idx.get(id)).filter(i => i != null), hour: o.t - (o.at - from) * 1000, cats: this.cats.map(q => ({ id: q.id, look: q.look, worn: q.worn, c: { breed: q.c.breed, coat: q.c.coat, eye: q.c.eye, eye2: q.c.eye2, age: q.c.age } })), ev: out };
  }
  /* something was logged: remember where to cut, and wait for the seconds after it */
  want(q) { const m = q.k === 'fun' ? q.m : q.k, [a, b] = FILM_CUT[m] || [5, 4.2], w = this.w; q.v = FILM.key(q.t); this.cuts.push({ q, from: w.time - a, to: w.time + b, at: w.time, t: q.t, m, who: [q.c, q.o].filter(Boolean) }); }
  finish(c, to = c.to) { this.cuts.splice(this.cuts.indexOf(c), 1); FILM.save(c.q.v, this.cut(c.from, to, c)); }
  /* the player goes somewhere else: what is there so far is the clip */
  end() { for (const c of [...this.cuts]) this.finish(c, Math.min(c.to, this.w.time)); this.clear(); }
}

/* ---------- where the clips are kept: IndexedDB, or only until the page is closed where a browser has none ---------- */
const FILM = (() => {
  const mem = new Map(); let db = null, keys = new Set(), ready = null, n = 0; const name = 'catgame-film';
  const ask1 = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), store = mode => db.transaction('film', mode).objectStore('film');
  const open = () => ready ||= (async () => { try { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('film'); db = await ask1(r); for (const k of await ask1(store('readonly').getAllKeys())) keys.add(k); } catch { db = null; } prune(); })();
  const through = async (data, S) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(S)).arrayBuffer());
  const pack = async o => { const s = JSON.stringify(o); return typeof CompressionStream === 'function' ? through(s, new CompressionStream('gzip')) : new TextEncoder().encode(s); }, unpack = async b => JSON.parse(new TextDecoder().decode(b[0] === 31 && b[1] === 139 ? await through(b, new DecompressionStream('gzip')) : b));
  const when = k => parseInt(k.slice(1), 36) || 0; // a key begins with its time
  /* the log keeps three days, so nothing older is needed. Too many: the oldest go first */
  function prune() { const l = [...keys].sort((a, b) => when(a) - when(b)), old = l.filter((k, i) => Date.now() - when(k) > 3.2 * DAY || i < l.length - CLIPS_MAX); for (const k of old) { keys.delete(k); mem.delete(k); } if (db && old.length) try { const s = store('readwrite'); for (const k of old) s.delete(k); } catch { } }
  return {
    open, key: (t, y = 'c') => y + Math.round(t).toString(36) + '_' + (n++ % 1296).toString(36) + Math.floor(Math.random() * 1e6).toString(36), has: k => keys.has(k), size: async () => { await open(); let sum = 0; const l = {}; for (const k of keys) { const b = mem.get(k) || await ask1(store('readonly').get(k)); l[k] = b.length; sum += b.length; } return { n: keys.size, sum, l }; },
    async save(k, o) { keys.add(k); mem.set(k, o); await open(); let b; try { b = await pack(o); if (db) await ask1(store('readwrite').put(b, k)); mem.delete(k); if (!db) mem.set(k, b); } catch { if (b) mem.set(k, b); } prune(); },
    async load(k) { await open(); try { const b = mem.get(k) || db && await ask1(store('readonly').get(k)); return !b ? null : b instanceof Uint8Array ? await unpack(b) : JSON.parse(JSON.stringify(b)); } catch { return null; } },
    /* the player was away, so nobody filmed. The room is kept as they left it, and the scene is played into the camera the first time somebody asks for it */
    stamp() { const l = G.log.filter(q => filmed(q) && !q.v && !q.s && REPLAY.cast(q)); if (!l.length) return; const k = FILM.key(Date.now(), 'r'), loose = H.items ? H.items.list.map(b => [itemKey(b), ...b.p.toArray(), ...b.q.toArray()]) : []; for (const q of l) q.s = k; FILM.save(k, JSON.parse(JSON.stringify({ ...roomState(), loose, cats: homeCats().filter(c => !onHunt(c) && !c.stay) }))); return l; }
  };
})();
/* the camera only runs while the house is on the screen */
onLog = q => { const T = typeof H === 'object' && H.tape; if (T && !H.replay && APP.name === 'home' && filmed(q) && (q.m === 'tankFall' || performance.now() - (T.wall || -1e4) < 1500)) T.want(q); };
document.addEventListener('visibilitychange', () => { if (document.hidden && !H.replay) H.tape?.end(); });
