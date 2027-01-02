/* brain.js: what each cat decides to do, and how it moves through a plan of steps.
   A plan is a list of steps such as go, sit or roll. Traits decide how often each idea comes up (temper in data/traits.js). */
const pick = o => { let t = 0; for (const k in o) t += o[k]; let r = Math.random() * t; for (const k in o) if ((r -= o[k]) <= 0) return k; };
const angle = (a, b) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };
const NAPE = new THREE.Vector3(), YAW_TO_YOU = Math.PI / 4, some = l => l[Math.floor(Math.random() * l.length)];
const STILL = ['warn', 'nibble', 'watch', 'sit', 'loaf', 'sleep', 'groom', 'meow', 'stay', 'stretch', 'swat', 'peer', 'knead', 'purr', 'stare', 'sneeze', 'itch', 'yawn', 'watch2', 'face', 'sun', 'vibe'];
const BUSY = ['strike', 'trip', 'squat', 'jump', 'down', 'attack', 'pounce', 'startle', 'bonk', 'fall', 'pulled', 'carried', 'land', 'wash', 'timeout', 'blown'];
/* how many strokes it takes: a very dirty cat needs 14 under the shower, 4 in the first tub, 2 in the best one */
const scrubs = (dirt, tub) => [14, 4, 3.3, 2.6, 2][tub || 0] * (.3 + .7 * clamp(dirt / 6, 0, 1));
/* a place under the shower, if x, z is in its area. Without x: any. Two cats stand next to each other */
function showerSpot(a, x, z) {
  const S = a.r ? null : houseNow().shower; if (!S) return null; if (x != null) { const i = x / SQ + ROOMSIZE[0].w / 2, j = z / SQ + ROOMSIZE[0].d / 2; if (i < S[0] || i > S[0] + S[2] || j < S[1] || j > S[1] + S[3]) return null; }
  const mx = toX(0, S[0] + S[2] / 2), mz = toZ(0, S[1]) + .8, l = []; for (let i = S[0]; i < S[0] + S[2]; i++) for (let j = S[1] + 1; j < S[1] + S[3]; j++) if (openAt(0, i, j)) { const p = { x: toX(0, i + .5), z: toZ(0, j + .5) }; if (!a.world.cats.some(o => o !== a && !o.gone && o.step?.n === 'wash' && Math.hypot(o.x - p.x, o.z - p.z) < .7)) l.push([Math.hypot(p.x - mx, p.z - mz), p]); }
  l.sort((p, q) => p[0] - q[0]); return l[0] ? { ...l[0][1], y: 0, shower: 1 } : null;
}
/* a nip: the head goes down, then snaps up at the hand and holds on. A swipe from a seat, for cats that sit on something */
const NIP = [pose({ ...POSE.sit, pitch: -.7, neck: .45, head: .25 }), pose({ ...POSE.sit, hipY: .2, hipZ: -.06, pitch: -1.2, neck: -.25, head: -.45, fly: .62, fry: .56, flz: .34, frz: .3 })], PAW = [pose({ ...POSE.sit, frx: -.1, fry: .75, frz: .25, neck: -.1 }), pose({ ...POSE.sit, frx: .03, fry: .4, frz: .75, neck: .2, yaw: .2, tilt: .2 })];
/* a kitten trips: front paws fold, nose down, then flat on the belly with all four out */
const TRIP = pose({ hipY: .42, pitch: .62, spine: -.05, hock: .2, flz: -.02, frz: .04, fly: .02, fry: .1, hlz: -.42, hrz: -.34, hly: .06, neck: .35, head: .1, tail: 1.2, curl: .05, ear: .8, eye: .2 }), FLAT = pose({ hipY: .11, pitch: .06, hock: -.2, flx: .1, frx: -.1, flz: .46, frz: .42, hlx: .12, hrx: -.12, hlz: -.42, hrz: -.36, neck: .3, head: .12, tail: -.1, curl: .02, side: .3, ear: .9, eye: .1 });

/* time out cages: where a cat sits in one, and whether a place on the floor is over it */
const cageSpot = (f, i) => { const l = FURN[f.kind].seats, q = l[i] || l[0], p = useAt(f, q); return { x: p.x, y: p.y, z: p.z }; };
const overCage = (f, x, z) => { const p = placeOf3(f), a = f.turn * Math.PI / 4, X = x - p.x, Z = z - p.z, F = FURN[f.kind]; return Math.abs(X * Math.cos(a) - Z * Math.sin(a)) < F.w * SQ / 2 + .1 && Math.abs(X * Math.sin(a) + Z * Math.cos(a)) < F.d * SQ / 2 + .1; };

class Cat {
  constructor(save, world, r) {
    const p = freeSpot(r); Object.assign(this, { save, world, r, x: p.x, z: p.z, y: 0, yaw: YAW_TO_YOU + rnd(-.8, .8), rig: null }); this.reads();
    this.P = pose(POSE.sit); this.plan = []; this.step = null; this.t = 0; this.ph = 0; this.blink = rnd(1, 7); this.mouthT = 0; this.gaze = 0; this.phase = Math.random() * 6; this.vel = 0; this.spot = null; this.claw = rnd(0, 75); this.peace = rnd(45, 130); this.puff = 0; this.flinch = 0; this.slip = 0; this.wet = 0; this.goal = null;
    const f = outCage(save); if (f && r === (f.room || 0)) return void this.force(this.inside(f, 1), 'timeout');
    this.start([{ n: some(['sit', 'loaf', 'sleep', 'groom', 'sit']), d: rnd(3, 9) }]);
  }
  reads() { this.mood = edgyMood(this.save, temper(this.save)); const c = this.save, M = this.mood, L = M.like, m = (k, v) => { for (const q of k.split(' ')) L[q] *= v; }; if (nipSoft(c)) { M.picks *= .1; M.stands *= .4; m('purr knead belly follow', 2); } if (nipHigh(c)) m('roll flop belly purr', 4); if (c.hooked && !nipHigh(c)) { M.playful *= .4; m('hunt bat bunny toss zoom dash circles stalk joyhop roll tail crab', .35); L.crave = 6; } this.voice = BREEDS[this.save.breed].voice * (this.save.age < 1 ? 1.4 : this.save.age >= 20 ? .85 : 1); }
  get baby() { return isKitten(this.save); }
  get sad() { const c = this.save; return c.food <= 12 || c.water <= 12 || c.ill || c.hurt || c.gloom; }
  get busy() { return this.step && BUSY.includes(this.step.n); }
  get asleep() { return this.step?.n === 'sleep' || this.step?.n === 'napon'; }
  get wary() { return !this.save.open; } // new here: keeps away from the others and from hands until it settles in
  has(t) { return this.save.traits.includes(t) && !(t === 'feisty' && nipSoft(this.save)); } // catnip takes the edge off an angry cat for an hour
  start(steps, why = '') { if (this.spot && !STILL.includes(steps[0].n) && !BUSY.includes(steps[0].n)) steps = [{ n: 'down' }, ...steps]; this.plan = steps; this.why = why; if (!this.busy) this.next(); }
  next() { if (this.step?.done) this.step.done(); this.step = this.plan.shift() || null; this.t = 0; this.fired = 0; if (!this.step) { this.why = ''; this.step = this.decide(); } }
  free(key) { return !this.world.cats.some(c => c !== this && c.r === this.r && (c.spot === key || c.goal === key)); }
  /* a free place at a bowl: a trough has three of them */
  seatTaken(key) {
    return this.world.cats.some(o => o !== this && !o.gone && o.r === this.r &&
      o.step?.n === 'eat' && o.fired && o.step.seat === key);
  }
  seatAt(h) { const l = HOLDS[h.f.kind][h.i].seats || [0]; let best = null, bd = 1e9; l.forEach((_, i) => { const key = 'bowl' + h.f.id + h.i + (i ? '-' + i : ''); if (this.seatTaken(key)) return; const p = bowlAt(h, i), d = Math.hypot(p.x - this.x, p.z - this.z); if (d < bd) { bd = d; best = { key, p }; } }); return best; }
  others(d = 99) { return this.world.cats.filter(c => c !== this && c.r === this.r && !c.gone && Math.hypot(c.x - this.x, c.z - this.z) < d); }
  /* walk to a piece and get on it, then do the rest */
  onto(f, spot, then) { const p = useAt(f, spot), b = beside(this.r, p.x, p.z, this); if (!b || spot[1] > 1 && Math.hypot(b.x - p.x, b.z - p.z) > 1.7) return null; this.goal = f.id; if (this.spot === f.id) return then; if (spot[1] < .05 && USES[f.kind].nap && USES[f.kind].floor) return [{ n: 'go', x: p.x + rnd(-.5, .5), z: p.z + rnd(-.4, .4), r: .15 }, ...then]; return [{ n: 'go', x: b.x, z: b.z, r: .12, goal: f.id }, { n: 'jump', to: p, f: f.id }, ...then]; }
  /* stand next to a piece and look at it */
  upTo(f, then, off = .12) { const p = placeOf3(f), b = beside(this.r, p.x, p.z, this); if (!b) return null; this.goal = f.id; return [{ n: 'go', x: b.x, z: b.z, r: off, goal: f.id }, { n: 'face', at: p }, ...then]; }
  /* a stay on a nice piece makes a cat happier. Nothing tells the player how much */
  liked(f, k = 1) { if (this.world.time < (this.likedAt || 0)) return; const n = enjoy(this.save, f); if (n) { this.likedAt = this.world.time + 90; this.save.love = Math.max(0, this.save.love - n * (1 - k)); if (n > 3 && Math.random() < .6) this.world.fx?.('heart', this); } }
  uses(k) { return spotsIn(this.r).filter(f => USES[f.kind]?.[k] && this.free(f.id)); }

  /* does this kitten find the bowls by itself this time? It gives it a try every quarter of an hour */
  finds() { const w = this.world; if (w.easy) return false; if (w.time > (this.findT || 0)) { this.findT = w.time + 900; this.found = Math.random() < SELF_FEED(this.save); } return this.found; }

  /* needs first, then temperament */
  decide() {
    const w = this.world, c = this.save, L = this.mood.like, h = w.hour(); this.goal = null; let q = null;
    if (w.posing === c) return this.spot != null ? { n: 'loaf', d: rnd(5, 9) } : some([{ n: 'sit', d: 7, look: 1 }, { n: 'sit', d: 5, look: 1 }, { n: 'groom', d: 4 }, { n: 'yawn' }, { n: 'stretch', d: 3 }, { n: 'vibe', d: 4 }, ...(content(c) ? [{ n: 'joyhop', d: 3.2 }] : [])]);
    if (c.need && !this.hold && (q = IDEAS.potty(this, w))) { if (this.spot && q[0].n === 'go') q.unshift({ n: 'down' }); this.plan = q; return this.plan.shift(); }
    if (c.due && !this.hold && !w.easy && !w.replay && w.shown === this.r && HOME.mode === 'home' && (q = IDEAS[c.due.k === 'ball' ? 'furball' : 'shed'](this, w))) { if (this.spot && q[0].n === 'go') q.unshift({ n: 'down' }); this.plan = q; return this.plan.shift(); }
    const visit = k => {
      if (this.baby && !this.finds()) return Math.random() < .5 ? [{ n: 'face', yaw: YAW_TO_YOU }, { n: 'meow', d: 2.2 }, { n: 'sit', d: 4, look: 1 }] : null; // it calls for the player, and has to be carried, unless it knows the way
      const hs = holders(k), full = bestBowl(c, k, h => this.seatAt(h)); if (!full && bestBowl(c, k)) return null; const b = full || some(hs), at = b && this.seatAt(b); if (!at) return null; const r = this.r, { key, p } = at, s = beside(r, p.x, p.z, this); if (!s) return null; this.goal = key;
      if (full) return this.meal(b, p, s, { goal: key });
      if (Math.random() < .45) return [{ n: 'go', x: s.x, z: s.z, r: .12, goal: key }, { n: 'face', yaw: YAW_TO_YOU }, { n: 'meow', d: 2.4 }, { n: 'sit', d: 3 }]; return null;
    };
    if (c.water < 42 && c.water <= c.food + 5) q = visit('water') || (c.food < 42 ? visit('food') : null); else if (c.food < 42) q = visit('food') || (c.water < 42 ? visit('water') : null);
    if (!q) {
      const o = Object.assign({}, L), dusk = h > 5 && h < 9 || h > 17 && h < 22, night = h >= 23 || h < 5;
      if (night) { if (this.mood.owl) { o.dash = (o.dash || 0) * 8; o.zoom *= 2; } else for (const k of ['sleep', 'nap']) o[k] *= 3.5; } if (dusk) { o.zoom *= 2; o.hunt *= 1.5; o.dash *= 2; }
      if (this.sad) { for (const k of ['zoom', 'hunt', 'dash', 'circles', 'tail', 'roll', 'belly', 'stalk', 'gift', 'knock', 'bump', 'perch', 'flop', 'bat', 'joyhop', 'vibe', 'crab', 'bunny', 'toss', 'sun', 'yard']) delete o[k]; o.loaf = 6; o.meow = 3; o.sleep = 4; }
      if (coatOf(c) > 2) { o.groom *= 2.5; o.itch = 1.2; } if (c.love < 35 && !this.has('independent')) { o.beg *= 3; o.meow *= 1.6; o.follow *= 2; } if (litterOld()) o.ignore = (o.ignore || .2) * 2;
      o.itch = o.itch || .25; o.yawn = .5; o.shake = .15; o.window = 1; const day = h >= 7 && h < 19; o.sun = day ? 2.4 : .5; if (houseNow().yard) o.yard = day ? 1.8 : .7; if (!this.wary && !this.sad && this.others(4).length) o.scent = this.has('cuddly') ? 6 : 3; o.friend = c.mate && this.others().some(q => q.save.id === c.mate) ? 5 : 1.3; o.use = 1.6; { const fan = lovesWarm(this); if (itemsIn(this.r).some(f => USES[f.kind]?.warm && !f.off)) o.warm = fan ? 26 : 1.4; if (fan && day) o.sun = 9; if (inWarmth(this)) { o.warm = 0; if (fan) for (const k of ['sleep', 'loaf', 'purr']) o[k] = (o[k] || 1) * 6; } } if (this.wary) { o.friend = 0; o.follow *= .3; o.beg = 0; o.belly = 0; o.box *= 2; o.duck = 1.2; } if (this.spot) for (const k of ['sleep', 'loaf', 'groom']) o[k] *= 2.5; if (!w.toys(this).length) o.hunt = o.bat = o.bunny = o.toss = 0; if (!this.sad && !(this.wary && Math.random() < .6)) Object.assign(o, toyPull(this)); if (!this.sad && !this.wary) o.track = roboPull(this) * (c.hooked ? .4 : 1); if (w.shown !== this.r) o.beg = o.follow = 0;
      if (!this.sad && !this.wary && this.spot == null) {
        if (!(this.scootAfter > w.time)) o.scoot = 1.3;
        if (this.others(5).some(a => a.asleep)) o.pile = this.has('cuddly') ? 7 : 3;
      }
      if (!this.sad && !this.wary) Object.assign(o, funLikes(c, night)); if (this.claw > 100 && !this.sad && this.uses('scratch').length) o.scratch = 40;
      for (let n = 0; n < 6 && !q; n++) { const a = pick(o); q = (IDEAS[a] || IDEAS.sit)(this, w);
        if (q?.length && (a === 'sleep' || a === 'nap')) q = this.bedtime(q);
        if (!q || !q.length) { q = null; o[a] = 0; } }
      q ||= [{ n: 'sit', d: rnd(3, 6) }];
    }
    if (this.spot && !STILL.includes(q[0].n) && !BUSY.includes(q[0].n)) q.unshift({ n: 'down' }); this.plan = q; return this.plan.shift();
  }
  /* a meal shows what the cat thinks of it. A favourite: it runs, eats fast and purrs. Something it can't stand: it sniffs, looks away, and only eats because it has to */
  meal(h, p, s, o = {}) {
    const c = this.save, k = h.k, id = h.load?.id, like = id ? tasteOf(c, id) : 0, need = k === 'food' ? c.food : c.water, go = { n: 'go', x: s.x, z: s.z, r: .1, goal: o.goal, run: !this.sad && !o.hand && (o.run && like >= 0 || like > 0 || need < 20) }, look = { n: 'face', at: p }, eat = { n: 'eat', seat: o.goal, k, h, like, at: p, d: (k === 'food' ? 4.5 : 3.2) * (like < 0 ? 1.7 : like > 0 ? .85 : 1) * (h.slow ? 2 : 1) };
    if (like > 0) return [go, look, eat, ...(Math.random() < .6 ? [{ n: 'face', yaw: YAW_TO_YOU }, { n: 'joyhop', d: 2.6 }] : []), { n: 'groom', d: 2 }, { n: 'purr', d: 4, p: 'loaf' }];
    if (like < 0) { const off = { n: 'face', yaw: Math.atan2(p.x - s.x, p.z - s.z) + 2.3 }, no = [go, look, { n: 'peer', d: 1.8, nose: id }, off, { n: 'sit', d: 2.5, turned: 1 }]; return !o.hand && need > 28 && Math.random() < .45 ? [...no, ...this.away(p), { n: 'sit', d: 9 }] : [...no, look, ...(k === 'food' && Math.random() < .5 ? [{ n: 'dig', d: 1.6 }] : []), eat]; }
    return [go, look, eat, ...(Math.random() < .4 ? [{ n: 'groom', d: rnd(3, 5) }] : [])];
  }
  // Count separate play encounters, never frames or the number of paws in one swipe.
  playPlush(key) {
    const c = this.save, w = this.world;
    if (!TOYS[key]?.plush || c.favouritePlush || this.plushRest > w.time) return;
    this.plushRest = w.time + 6;
    const plays = c.plushPlays ||= {};
    plays[key] = (plays[key] || 0) + 1;
    if (plays[key] < 3 || Math.random() >= .5) return;
    c.favouritePlush = key;
    delete c.plushPlays;
    w.fx('heart', this);
    w.told(this.name + ' has a new favourite: ' + TOYS[key].n);
    saveGame();
  }
  bedtime(steps) {
    const key = this.save.favouritePlush, w = this.world;
    if (!TOYS[key]?.plush || this.r !== w.shown || !w.items || this.gift) return steps;
    const toy = w.items.list.find(b => b.kind === key && b.r === this.r);
    if (!toy || toy.held) {
      if (!(this.plushCall > w.time) && Math.random() < .4) {
        this.plushCall = w.time + 180;
        steps.unshift({ n: 'meow', d: 1.1, missing: key });
      }
      return steps;
    }
    // Stay on a perch if already settled. Never pull a toy out of another cat's nap.
    if (this.spot != null || !w.toys(this).includes(toy) || toy.v.length() > .45) return steps;
    const [go, face] = this.chase(toy);
    if (!route(this.r, this, go)) return steps;
    if (steps[0].n === 'loaf') steps.unshift({ n: 'go', x: this.x, z: this.z, r: .13 });
    // The token exists only on the original route to bed. Interrupting it releases the toy.
    for (const s of steps) {
      if (s.n === 'loaf' || s.n === 'sleep') break;
      s.carryPlush = toy;
    }
    return [go, face, { n: 'pickPlush', item: toy, d: .48 }, ...steps];
  }
  chase(item) { const b = item.p, a = Math.atan2(b.x - this.x, b.z - this.z); return [{ n: 'go', x: b.x - Math.sin(a) * .5, z: b.z - Math.cos(a) * .5, r: .14, run: 1 }, { n: 'face', at: b }, this.attack({ style: Math.random() < .4 ? 'pounce' : 'swipe', at: { x: b.x, z: b.z }, onHit: () => this.world.kick(this, item) })]; }
  attack({ style = 'swipe', at = null, onHit = null } = {}) { return { n: style === 'pounce' ? 'pounce' : 'attack', at, onHit }; }

  /* ---------- being touched, called and woken ---------- */
  /* a prod or a noise. Heavy sleepers sleep through anything, light ones jump at a whisker */
  rouse(loud, from) {
    if (!this.asleep) { if (from && loud > .4) this.gaze = clamp(angle(this.yaw, Math.atan2(from.x - this.x, from.z - this.z)), -.9, .9); return true; }
    const s = this.step; if (s.deep) { this.twitch = .5; return false; } if (this.mood.wake + loud * .5 < rnd(.3, .9)) { this.twitch = .5; return false; }
    if (s.n === 'napon') {
      this.force([{ n:'down' }, { n:'yawn', d:1.8 }], 'woken');
      return true;
    }
    const start = this.mood.wake > .8 && Math.random() < .7; if (start && !this.spot) { this.start([{ n: 'startle' }, { n: 'sit', d: rnd(2, 4) }, ...(Math.random() < .5 ? this.away(from) : [])], 'woken'); } else this.start([{ n: 'yawn', d: 1.8 }, { n: 'sit', d: rnd(2, 5) }], 'woken'); return true;
  }
  away(from, run) { const g = grid(this.r); let best = null, bd = -1; for (let i = 0; i < 9; i++) { const p = freeSpot(this.r), d = from ? Math.hypot(p.x - from.x, p.z - from.z) : Math.random(); if (d > bd) { bd = d; best = p; } } return [{ n: 'go', ...best, r: .2, run }, { n: 'sit', d: rnd(3, 6), turned: 1 }]; }
  /* the hand or a brush. What a cat makes of it depends on its traits and on how well it knows you */
  touched(kind) {
    const w = this.world; if (w.spats.stop(this)) return 'split'; if (this.why === 'cross') return this.pushed(); this.touchT = .7; if (this.busy || this.why === 'touch') return ''; if (this.why === 'gift') return '';
    if (this.asleep) return this.poke();
    const T = q => this.has(q), E = this.edge, low = this.spot ? 'loaf' : null; this.touches = (this.lastTouch > w.time - 60 ? this.touches || 0 : 0) + 1; this.lastTouch = w.time;
    if (kind === 'brush') { this.start([{ n: 'stay', p: low || (T('lazy') || T('calm') ? 'loaf' : 'sit'), touch: 1 }], 'touch'); return ''; }
    if (!w.easy && this.wary && Math.random() < .65 && !this.spot) { this.start(this.away(this, T('shy')), 'shy'); w.told(`${this.name} isn’t sure about you yet`); return 'shy'; }
    if (!w.easy && (T('independent') || T('ignore')) && Math.random() < .45 && !this.spot) { this.start([{ n: 'stay', p: 'sit', touch: 1, max: 1 }, ...this.away(this)], 'touch'); w.told(`${this.name} would rather not, thank you`); return 'no'; }
    if (!w.easy && T('shy') && Math.random() < .3 && !this.spot) { this.start([{ n: 'duck', d: 1 }, ...this.away(this, 1)], 'touch'); return 'shy'; }
    const S = T('cuddly') || nipSoft(this.save) || T('gentle') && this.save.bond > 2 ? [{ n: 'stay', p: low || some(['back', 'flop', 'flop']), touch: 1 }, { n: 'purr', d: 4 }] : T('feisty') ? [{ n: 'stay', p: low || 'sit', rub: 1, touch: 1 }, { n: 'sit', d: 2 }] : T('chatty') ? [{ n: 'stay', p: low || 'stand', rub: 1, touch: 1 }, { n: 'meow', d: 1.6 }] : T('lazy') || T('calm') ? [{ n: 'stay', p: 'loaf', touch: 1 }, { n: 'purr', d: 3 }] : [{ n: 'stay', p: low || some(['stand', 'sit', 'flop']), rub: 1, touch: 1 }, { n: 'purr', d: 2 }];
    if (E >= .5) { S[0].max = (T('feisty') ? rnd(3, 6) : rnd(9, 15)) * (this.save.love > 75 ? 1.6 : 1); S[0].cross = 1; } this.start(S, 'touch'); return '';
  }
  /* how easily a cat hits back once it has had enough: 0 is never, it walks off instead. Trust helps. In the tutorial nobody does */
  get edge() {
    const T = q => this.has(q), l = this.save.love; if (this.world.easy || !T('feisty') && ['lazy', 'calm', 'gentle'].some(T)) return 0;
    return (T('feisty') ? 1.3 : ['mischievous', 'bold', 'territorial'].some(T) ? .8 : ['independent', 'ignore', 'playful'].some(T) ? .6 : T('cuddly') || T('shy') || this.wary ? .25 : .45) * (l > 75 ? .6 : l < 35 ? 1.3 : 1) * (nipSoft(this.save) ? .3 : 1);
  }
  /* first a warning: ears back, a whipping tail, a hiss. Whoever stops now is fine. Whoever goes on gets the claws or the teeth, or sees the cat leave */
  warn(quiet) { if (!quiet) this.world.told(`${this.name} ${some(['lays its ears back', 'flicks its tail', 'hisses at your hand'])}. Better stop`); this.force([{ n: 'warn', d: 1.9 }, { n: 'sit', d: 3, turned: 1 }], 'cross'); return 'warn'; }
  pushed(tap) { return this.step?.n === 'warn' && this.t < (tap ? .3 : 1.1) ? 'warn' : this.strike(); }
  strike() { const l = this.lash(); this.force(l || this.away(null, 1), l ? 'strike' : 'prod'); if (!l) this.world.told(`${this.name} has had enough of that`); return l ? 'hurt' : 'no'; }
  lash(paid) { const E = this.edge, T = q => this.has(q); if (!E || Math.random() > E + .15) return null; return [{ n: 'strike', paid, bite: Math.random() < (T('feisty') ? .35 : T('playful') || T('hunter') ? .65 : .5) }, ...(this.spot != null || T('feisty') && Math.random() < .5 ? [{ n: 'sit', d: 4, turned: 1 }] : this.away(null, 1))]; }
  /* a touch on a sleeping cat */
  poke() { const w = this.world; if (!this.rouse(.35)) { if ((this.told || 0) < w.time) { this.told = w.time + 14; w.told(`${this.name} is fast asleep. Nothing wakes this cat`); } return 'asleep'; } if (Math.random() < this.edge * .6) return this.warn(); w.told(`${this.name} woke at the first touch`); return 'woke'; }
  /* one tap. Everybody notices, not everybody minds */
  prod() {
    const w = this.world, T = q => this.has(q); if (w.spats.stop(this)) return 'split'; if (this.busy || this.why === 'gift') return ''; if (this.why === 'cross') return this.pushed(1); if (this.asleep) return this.poke();
    this.prods = (this.lastProd > w.time - 12 ? this.prods : 0) + 1; this.lastProd = w.time; this.flinch = .18; w.sound('pat'); const up = this.spot != null, easy = T('lazy') || T('calm'), you = { n: 'face', yaw: YAW_TO_YOU }, E = this.edge;
    if (E > .3 && this.prods >= (T('feisty') ? 1 : E >= .5 ? 2 : 3) + (this.save.love > 75 ? 1 : 0)) return this.warn();
    if (up) { this.start(T('chatty') ? [{ n: 'meow', d: 1.6 }, { n: 'loaf', d: 5 }] : [{ n: 'loaf', d: rnd(4, 8) }], 'prod'); return ''; }
    if (this.prods > (easy ? 5 : 3)) { this.prods = 0; w.told(`${this.name} has had enough of that`); this.start(this.away(null, !easy), 'prod'); return 'no'; }
    this.start(this.wary || T('shy') ? [{ n: 'duck', d: 1 }, ...this.away()] : T('feisty') ? [you, { n: 'sit', d: 3, turned: 1 }] : easy ? [{ n: 'yawn', d: 1.8 }, { n: 'loaf', d: 5 }] : T('playful') || T('mischievous') ? [you, { n: 'swat', d: 1.8, at: { x: this.x + .4, z: this.z + .4 } }, { n: 'sit', d: 2, look: 1 }] : T('chatty') ? [you, { n: 'meow', d: 1.6 }, { n: 'sit', d: 2, look: 1 }] : T('cuddly') ? [you, { n: 'rub', d: 2.5 }] : [you, { n: 'sit', d: 3, look: 1 }], 'prod'); return '';
  }
  /* held by the player. A pull works like a rope: s.x, s.z is the finger and s.L how far the cat was from it. Deep sleepers sleep on */
  get limp() { return this.has('lazy') || this.has('calm') || this.has('cuddly'); }
  force(steps, why) { this.plan = steps; this.why = why; this.goal = null; this.next(); }
  grab(part, x, z) {
    if (this.why === 'cross' && part !== 'neck') return this.strike(); const w = this.world, s = this.step; if (this.gone || this.why === 'gift' || ['jump', 'down', 'fall', 'tunnel', 'startle', 'pounce', 'out', 'land', 'strike', 'vault', 'kickoff', 'spook', 'popjump'].includes(s?.n)) return false; const zz = this.asleep && !this.rouse(.35) ? s : null; w.spats.stop(this);
    const tail = part === 'tail', mean = this.has('feisty'), max = zz || (w.easy || this.baby) && !tail ? 1e9 : tail ? mean ? 1.1 : this.limp ? 5 : rnd(1.6, 2.6) : this.limp ? 1e9 : mean ? rnd(2.2, 3.5) : this.wary || this.has('shy') ? 3 : rnd(5, 8);
    this.force([{ n: 'pulled', part, zz, x, z, L: Math.max(.12, Math.hypot(this.x - x, this.z - z)), mad: 0, max, lag: 0, went: 0 }], 'held'); return true;
  }
  lift() { const s = this.step; if (s?.n !== 'pulled') return false; this.spot = null; this.force([{ n: 'carried', zz: s.zz, x: this.x, z: this.z, y: .95 }], 'held'); if (!s.zz) this.world.sound('trill', this.voice, BREEDS[this.save.breed].voice); return true; }
  /* the player lets go, or the cat has had enough */
  letGo(broke) {
    const s = this.step, w = this.world, T = q => this.has(q), mean = T('feisty'), hit = broke && this.lash(s.part === 'tail'); if (s?.n === 'carried') return this.put(s);
    if (s?.n !== 'pulled') return; const cage = outCage(this.save); if (cage) return this.force(this.inside(cage), 'timeout'); const tail = s.part === 'tail', then = hit ? hit : !s.went && !broke ? [{ n: 'sit', d: 3, look: 1 }] : tail ? mean ? this.away(null, 1) : this.limp ? [{ n: 'sit', d: 2, turned: 1 }, { n: 'groom', d: 5 }] : [...this.away(null, 1), { n: 'groom', d: 5 }] : this.limp ? [{ n: 'flop', d: 4 }] : broke ? this.away(null, 1) : [{ n: 'shake' }, { n: 'sit', d: 3, turned: 1 }];
    if (tail && !s.zz && (s.went > .05 || broke)) { this.save.love = Math.max(0, this.save.love - 3); if (mean) { this.mouthT = .7; w.sound('hiss'); w.fx('hiss', this); } else this.meow(); } if (broke) w.told(tail ? `${this.name} does not like that. The tail stays on the cat` : `${this.name} wriggled free`);
    if (this.spot == null && !openAt(this.r, ...sqAt(this.r, this.x, this.z))) { const p = beside(this.r, this.x, this.z); if (p) return this.force([{ n: 'land', x: p.x, z: p.z, y: 0 }, ...(s.zz ? [s.zz] : then)], 'let go'); }
    if (this.spot == null) this.y = 0; this.force(s.zz ? [{ ...s.zz, d: 25 }] : this.spot != null && !hit ? [{ n: 'loaf', d: 6 }] : then, 'let go');
  }
  /* where a carried cat would come down: a free bed or perch under it, or the nearest free floor */
  below(x, z) {
    for (const f of spotsIn(this.r)) if (kindIs(f.kind) === 'cage' && overCage(f, x, z)) return { ...cageSpot(f, 0), y: .05, cage: f };
    for (const f of spotsIn(this.r)) if (kindIs(f.kind) === 'dryer' && overCage(f, x, z)) { const i = this.drySeat(f); return { ...cageSpot(f, Math.max(0, i)), y: .05, dryer: f, i }; }
    for (const f of spotsIn(this.r)) if (kindIs(f.kind) === 'bath') { const p = placeOf3(f); if (Math.hypot(p.x - x, p.z - z) < .62) return { ...p, y: .5, bath: 1, lv: levelIs(f.kind) }; }
    const S = showerSpot(this, x, z); if (S) return S;
    for (const f of spotsIn(this.r)) { const u = USES[f.kind], at = u && (u.nap || u.perch || u.box); if (!at || !this.free(f.id)) continue; const p = useAt(f, at); if (Math.hypot(p.x - x, p.z - z) < .5) return { ...p, f }; }
    if (openAt(this.r, ...sqAt(this.r, x, z))) return { x, z, y: 0 }; return { ...(beside(this.r, x, z) || { x: this.x, z: this.z }), y: 0 };
  }
  /* a free seat in a dryer machine, or -1 */
  drySeat(f) { return FURN[f.kind].seats.findIndex((_, i) => !this.world.cats.some(o => o !== this && !o.gone && o.step?.n === 'blown' && o.step.f === f.id && o.step.i === i)); }
  /* a kitten set down by a bowl: it eats, drinks, or both, whatever it needs and finds there. An empty bowl only gets a meow */
  bowlsBy(s) { // near the spot below the kitten, or right behind it in the picture: both look like "at the bowl"
    const far = (p, x, z) => x == null ? 99 : Math.hypot(p.x - x, p.z - z); return holders().filter(h => (h.f.room || 0) === this.r).map(h => { const at = HOLDS[h.f.kind][h.i].at, q = useAt(h.f, [at[0], 0, at[2]]), b = bowlAt(h); return { h, p: b, d: Math.min(far(q, s.x, s.z), far(b, s.x, s.z), far(q, s.sx, s.sz), far(b, s.sx, s.sz)) }; }).filter(q => q.d < 1.05).sort((a, b) => a.d - b.d);
  }
  handFed(s) {
    const w = this.world, c = this.save, l = this.bowlsBy(s); if (!l.length) return null;
    const want = l.filter(q => (q.h.k === 'food' ? c.food : c.water) <= 80); if (!want.length) { w.told(`${this.name} is not hungry or thirsty right now`); return null; }
    const out = []; let first = null; for (const k of [want[0].h.k, want[0].h.k === 'food' ? 'water' : 'food']) { const q = want.find(q => q.h.k === k && q.h.load?.n > .08 && this.seatAt(q.h)); if (!q) continue; q.h.hand = 1; const e = this.seatAt(q.h), b = beside(this.r, e.p.x, e.p.z, this); if (!b) continue; first ||= { ...b, key: e.key }; out.push(...this.meal(q.h, e.p, b, { goal: e.key, hand: 1 }).filter(t => ['go', 'face', 'eat'].includes(t.n) && t.yaw == null)); }
    if (!first) { const k = want[0].h; w.told(k.load?.n > .08 ? 'Somebody else is eating there. Try again in a moment' : `The ${k.k === 'food' ? 'food' : 'water'} is all gone. Fill it first, then bring ${this.name} back`); const b = beside(this.r, want[0].p.x, want[0].p.z, this) || this; return [{ n: 'land', x: b.x, z: b.z, y: 0 }, { n: 'face', at: want[0].p }, { n: 'meow', d: 2 }, { n: 'sit', d: 4 }]; }
    this.goal = first.key; return [{ n: 'land', x: first.x, z: first.z, y: 0 }, ...out, { n: 'groom', d: 2.5 }, { n: 'purr', d: 4, p: 'loaf' }];
  }
  /* time out: in through the top, calm down step by step, and out at the front */
  inside(f, there) { return [{ n: 'timeout', f: f.id, there }, { n: 'shake' }, { n: 'stretch', d: 2 }, { n: 'sit', d: 5, look: 1 }]; }
  put(s) {
    const over = this.below(s.x, s.z), was = this.save.out; if (over.cage) { const no = cageNo(this.save, over.cage); if (!no) { this.lastLift = this.world.time; timeOut(this.save, over.cage, G.last); this.world.caged?.(this); return this.force(this.inside(over.cage), 'timeout'); } this.world.told(no); s = { ...s, ...beside(this.r, s.x, s.z, this) }; }
    if (over.dryer) { const no = !isDamp(this.save) ? `${this.name} is dry already` : over.i < 0 ? 'The dryer is full' : ''; if (!no) { this.lastLift = this.world.time; if (was) letOut(this.save, G.last); return this.force([{ n: 'blown', f: over.dryer.id, i: over.i }, { n: 'shake' }, { n: 'sit', d: 9, look: 1 }], 'dryer'); } this.world.told(no); s = { ...s, ...beside(this.r, s.x, s.z, this) }; }
    if (was) { const k = letOut(this.save, G.last); this.world.told(k > .66 ? `${this.name} is nearly calm` : `${this.name} is out early, and not quite calm yet`); }
    const fed = this.baby && this.handFed(s); if (fed) { this.lastLift = this.world.time; return this.force(fed, 'fed'); }
    const p = this.below(s.x, s.z), T = q => this.has(q), f = p.f && !(p.y < .05 && USES[p.f.kind].floor) ? p.f : null, nap = p.f && USES[p.f.kind].nap; this.lastLift = this.world.time; if (p.bath || p.shower) return this.force(this.bath(p), 'bath');
    this.force([{ n: 'land', x: p.x, z: p.z, y: f ? p.y : 0, f: f?.id }, ...(s.zz ? [{ ...s.zz, d: 25 }] : f ? [{ n: 'sit', d: 1.5, look: 1 }, { n: T('cuddly') ? 'purr' : 'loaf', d: 8 }, ...(nap && this.limp ? [sleepStep(this)] : [])] : this.wary || T('shy') ? this.away(null, 1) : T('feisty') ? [{ n: 'shake' }, { n: 'groom', d: 4 }] : T('cuddly') ? [{ n: 'rub', d: 2.5 }, { n: 'sit', d: 3, look: 1 }] : [{ n: 'shake' }, { n: 'sit', d: rnd(3, 5) }])], 'let go');
  }
  /* into the water, and out again, thin and wet. at.shower: under the shower, else in a tub of level at.lv */
  bath(at) { this.tub = at.shower ? 0 : at.lv || 1; return [{ n: 'wash', at: { x: at.x, z: at.z, y: at.shower ? 0 : .5 }, shower: at.shower }, { n: 'shake' }, { n: 'sit', d: 3, turned: 1 }, { n: 'groom', d: 7 }, { n: 'shake' }, { n: 'groom', d: 5 }]; }
  /* k: how many strokes the hand just made on the wet cat. Each one takes a bit of dirt off, so a cat that leaves early stays half clean */
  scrub(k) {
    const s = this.step, c = this.save; if (s?.n !== 'wash' || s.end != null || this.t < .4) return; s.need ||= scrubs(c.dirt, this.tub) * washNeed(c, s.soap); s.from ??= c.dirt; k = Math.min(k, 1, s.need - (s.did || 0)); s.did = (s.did || 0) + k; s.away = 0;
    if (s.from > 1) c.dirt = lerp(s.from, 1, Math.min(1, s.did / s.need)); if (s.did >= s.need - 1e-6) { s.end = this.t; this.world.washed(this); }
  }
  get name() { return catName(this.save); }

  moveTo(x, z) { const [i, j] = sqAt(this.r, this.x, this.z), inside = openAt(this.r, i, j), tight = !onFloor(this.r, this.x, this.z, .15), ok = (a, b) => !inside || openAt(this.r, ...sqAt(this.r, a, b)) && (tight || onFloor(this.r, a, b, .15)), R = ROOMSIZE[this.r], X = R.w * SQ / 2 - .25, Z = R.d * SQ / 2 - .25; x = clamp(x, -X, X); z = clamp(z, -Z, Z); if (ok(x, z)) { this.x = x; this.z = z; } else if (ok(x, this.z)) this.x = x; else if (ok(this.x, z)) this.z = z; }
  walk(dt, s) {
    if (this.fingerT > this.world.time) { this.vel = 0; this.t -= dt; return false; } // a finger is on it: wait and see
    if (s.room != null && s.room !== this.r) { this.plan = []; return true; } if (!s.path || s.v !== walkV) { s.path = route(this.r, this, s); s.v = walkV; if (!s.path) { this.plan = []; return true; } }
    const p = s.path[0] || s, last = s.path.length < 2; let dx = p.x - this.x, dz = p.z - this.z; const D = Math.hypot(dx, dz) || 1e-4; if (D < (last ? s.r : .16)) { if (last) return true; s.path.shift(); return false; }
    if (this.t > 26) { this.plan = []; return true; } if (s.near == null || D < s.near - .05 || s.on !== p) { s.near = D; s.since = this.t; s.on = p; } else if (this.t - s.since > 1.4) { s.since = this.t; this.slip = 1.4; if (this.t > 12) { this.plan = []; return true; } for (const c of this.others(.7)) if (!c.spot && !c.busy && !c.why && STILL.includes(c.step?.n) && c.step.n !== 'sleep' && last) c.start([{ n: 'go', ...freeSpot(c.r, c, 2), r: .2 }]); }
    this.slip -= dt; dx /= D; dz /= D; if (!(this.slip > 0)) for (const c of this.others(.8)) if (!c.spot && c !== s.partner) { const ex = this.x - c.x, ez = this.z - c.z, d = Math.hypot(ex, ez) || .01, q = .8 - d, side = this.phase > c.phase ? 1 : -1; dx += (ex / d + side * ez / d * .8) * q * 3.2; dz += (ez / d - side * ex / d * .8) * q * 3.2; }
    const want = Math.atan2(dx, dz), off = angle(this.yaw, want); this.yaw += clamp(off, -dt * (s.run ? 9 : 5.5), dt * (s.run ? 9 : 5.5));
    const top = (s.low ? .3 : s.run ? this.mood.run : this.mood.speed) * (this.sad ? .6 : 1) * (Math.abs(off) > 1.2 ? .22 : 1) * (last ? clamp(D * 3 + .3, .3, 1) : 1); this.vel = lerp(this.vel, top, 1 - Math.exp(-dt * 6)); this.moveTo(this.x + Math.sin(this.yaw) * this.vel * dt, this.z + Math.cos(this.yaw) * this.vel * dt); this.ph += this.vel * dt / (s.run ? .85 : .31); return false;
  }

  update(dt) {
    const s = this.step, w = this.world, c = this.save; this.t += dt; this.hopY = 0; this.claw += dt * 100 / this.mood.claw; this.peace -= dt; let T = POSE.stand, rate = 8, done = !!(s.d && this.t > s.d);
    if (s.scent && (!s.scent() || (s.other && s.other.step?.scent !== s.scent))) {
      this.plan = [{ n:'sit', d:1 }]; this.why = ''; this.next(); return;
    }
    if (!this.busy && !this.spot && !(this.slip > 0) && !['eat', 'sleep', 'tunnel', 'bag', ...ZOOMING].includes(s.n)) for (const o of this.others(.62)) if (!o.spot && !ZOOMING.includes(o.step?.n) && !(o.slip > 0) && o.step?.n !== 'carried' && !(this.why === 'friend' || o.why === 'friend')) { const ex = this.x - o.x, ez = this.z - o.z, d = Math.hypot(ex, ez) || .01, m = Math.min(.62 - d, dt * (s.n !== 'go' && o.step?.n === 'go' ? .25 : 1)); this.moveTo(this.x + ex / d * m, this.z + ez / d * m); }
    const wave = f => Math.sin(w.time * f + this.phase), sitting = () => pose({ ...POSE.sit, ...(this.rig?.sit() || {}) }); if (s.n !== 'go') { this.vel = 0; if (s.n !== 'jump') this.slip -= dt * 2; } const here = w.shown === this.r;
    switch (s.n) {
      case 'go': done = this.walk(dt, s); T = gait(this.ph, s.run && this.vel > .8, this.sad);
        if (this.baby) { if (!calm) { T.roll += Math.sin(this.ph * 6.28) * .1; T.hipX += Math.sin(this.ph * 6.28) * .012; } /* small paws, big head: every few steps one of them is in the way */ if (!done && this.vel > .25 && this.spot == null && !this.hold && !['fed', 'spat', 'thief'].includes(this.why) && (this.tripT = (this.tripT ?? rnd(2, 7)) - dt * (s.run ? 2 : 1)) < 0) { this.tripT = rnd(10, 24); this.plan.unshift({ n: 'trip', side: Math.random() < .4 ? 1 : 0, v: this.vel }, { ...s, path: null, near: null, since: 0, on: null }); this.next(); return; } } if (s.low) { T.hipY -= .1; T.hock = -.3; T.neck = .45; T.tail = -.2; T.side = wave(4) * .2; T.ear = .3; } if (this.hold) { T.neck = -.05; T.head = .1; T.tail = .9; } rate = 22; break;
      case 'face': { const y = s.at ? Math.atan2(s.at.x - this.x, s.at.z - this.z) : s.yaw, o = angle(this.yaw, y); this.yaw += clamp(o, -dt * 5, dt * 5); if (this.spot) T = POSE.sit; else { this.ph += dt * 1.6; T = gait(this.ph, false, this.sad); T.flz = T.frz = .19; T.hlz = T.hrz = -.26; } done = Math.abs(o) < .06 || this.t > 2; break; }
      case 'sit': T = sitting(); T.side += wave(1.1) * .12; T.yaw = s.look ? 0 : this.gaze; if (s.turned) { T.ear = .4; T.side += wave(4) * .2; } rate = 6; break;
      case 'loaf': T = pose(POSE.loaf); T.yaw = this.gaze * .7; T.eye = wave(.35) > .1 ? .35 : 1; rate = 5; break;
      case 'purr': T = pose(POSE[s.p || 'loaf']); T.eye = .1; T.hipY += Math.sin(w.time * 14) * .002; if (!this.fired) { this.fired = 1; w.purring(this, s.d); } if (Math.random() < dt * .5) w.fx('note', this); rate = 5; break;
      case 'knead': T = pose({ ...POSE.sit, hipY: .2, pitch: -.35, neck: .3, head: .4, eye: .1 }); T.fly = .05 + Math.max(0, wave(5)) * .09; T.fry = .05 + Math.max(0, -wave(5)) * .09; rate = 14; if (!this.fired) { this.fired = 1; w.purring(this, s.d); } break;
      case 'sleep': {
        if (!w.replay && typeof this.spot === 'number') {
          const bed = G.house.items.find(f => f.id === this.spot);
          if (bed && USES[bed.kind]?.best && USES[bed.kind].nap) rememberBed(this,bed,dt);
        }
        const b = s.snuggle;
        if (b && !s.checkedToy) {
          s.checkedToy = true;
          if (!b.held && !b.snug && b.r === this.r && w.items.list.includes(b) &&
              Math.hypot(b.p.x-this.x,b.p.y-this.y,b.p.z-this.z) < .57) b.snug = this;
        }
        T = pose(POSE[s.p || 'sleep']);
        if (b?.snug === this) {
          T.bend = 1.32; T.side = -.64; T.flx = .16; T.flz = .13; T.hlx = .15;
        }
        T.hipY += wave(s.deep ? 1.1 : 1.6) * .005; if (this.twitch > 0) { this.twitch -= dt; T.ear = 1; T.side += Math.sin(w.time * 20) * .3; } else if (s.deep && wave(.23) > .93) { T.fly += Math.sin(w.time * 16) * .02; T.flz += Math.sin(w.time * 13) * .03; } rate = 3; if (Math.random() < dt * (s.deep ? 1 : .6)) w.fx('z', this); if (s.deep && here && Math.random() < dt * .12) w.sound('snore'); break;
      }
      case 'groom': T = pose(POSE.groom); { const q = Math.sin(this.t * 7); T.head += q * .16; T.fry += q * .015; } if (here && !w.easy && !w.replay) licked(c, dt); rate = 7; break;
      case 'scoot': {
        // The haunches slide on the floor. Only planted forepaws pull the body.
        const phase = this.t * 8, pull = Math.sin(phase), k = Math.min(1, this.t * 4, Math.max(0,s.d-this.t)*4);
        T = pose({ ...POSE.sit, hipY:.079, hipZ:-.18, pitch:-.57, hock:-1.2,
          hlx:.15, hrx:-.15, hlz:.085, hrz:.085, hly:.025, hry:.025,
          flz:.24+.095*pull, frz:.24-.095*pull, fly:.085*Math.max(0,Math.cos(phase)),
          fry:.085*Math.max(0,-Math.cos(phase)), neck:.06, head:.13, eye:.7,
          tail:-.25, side:1.28, bend:.09*pull, roll:.055*pull });
        const dx = Math.sin(this.yaw), dz = Math.cos(this.yaw), d = dt*k*(.24+.25*Math.abs(Math.cos(phase)));
        if (!onFloor(this.r,this.x+.45*dx,this.z+.45*dz,.15) ||
            this.others(.85).some(o => (o.x-this.x)*dx+(o.z-this.z)*dz > 0)) done = true;
        else this.moveTo(this.x+dx*d,this.z+dz*d);
        rate = 18; break;
      }
      case 'itch': T = pose(POSE.itch); { const q = Math.sin(this.t * 26); T.hrz += q * .06; T.hry += q * .04; T.head += q * .05; if (here && Math.random() < dt * 5) w.fx('fur', this); } rate = 24; break;
      case 'shake': T = pose(POSE.stand); { const q = Math.sin(this.t * 34) * Math.max(0, 1 - this.t); T.tilt = q * .6; T.hipX = q * .02; T.side = q * .6; T.ear = .8; T.eye = .1; if (this.wet && this.fired < this.t * 10) { this.fired++; w.fx('drip', this); w.fx('drip', this); } } rate = 30; done = this.t > 1.2; break;
      case 'yawn': T = pose({ ...(this.spot ? POSE.loaf : POSE.sit) }); { const q = Math.sin(clamp(this.t / 1.6, 0, 1) * Math.PI); T.head -= .45 * q; T.neck -= .2 * q; T.eye = q > .3 ? .05 : .5; if (q > .3) { this.mouthT = .1; this.wideT = 1; } } done = this.t > 1.8; break;
      case 'sneeze': T = sitting(); if (this.t < .5) { T.head = -.5; T.neck = -.3; T.eye = .1; } else if (this.t < .75) { T.head = .7; T.neck = .4; T.eye = 0; if (!this.fired) { this.fired = 1; w.sound('sneeze'); w.fx('puff', this); w.noise(this, .4); } } rate = 20; done = this.t > 1.6; break;
      case 'stretch': if (!this.fired) { this.fired = 1; this.claw += s.claw || 0; } T = this.t < s.d * .6 ? POSE.bow : pose({ hipZ: -.18, hlz: -.46, hrz: -.42, hly: .06, pitch: .05, neck: -.2, head: -.3, eye: .2, tail: .5 }); rate = 4; break;
      case 'flop': T = pose(POSE.flop); T.frz += wave(1.7) * .05; T.fry += wave(2.3) * .04; T.yaw += wave(.8) * .2; T.side += wave(1.3) * .1; rate = 5; break;
      case 'roll': { // onto one side, over the back, and onto the other
        const q = this.t / s.d, a = q < .15 ? 1.7 * q / .15 : q > .88 ? lerp(4.5, 6.2832, (q - .88) / .12) : 3.1 + Math.sin((q - .15) / .73 * 6.2832 * (s.k || 2) - 1.57) * 1.4; T = pose(q > .93 ? POSE.stand : POSE.back); T.roll = s.dir * a; T.hipY = q < .15 || q > .88 ? .16 : .13; T.fly += wave(5) * .05; T.frz += wave(6) * .06; T.hlz += wave(4) * .06; T.neck += wave(3) * .2; T.yaw = wave(2.3) * .5; T.eye = .5; rate = 14; if (q > .92) this.P.roll = T.roll = 0; break;
      }
      case 'belly': T = pose(POSE.back); T.fly += wave(2.1) * .03; T.frz += wave(1.7) * .04; T.yaw = wave(.7) * .3; T.side += wave(1.5) * .2; T.eye = wave(.5) > 0 ? 1 : .4; rate = 6; break;
      case 'meow':
        if (s.missing && !this.fired) {
          if (w.items.list.some(b => b.kind === s.missing && b.r === this.r && !b.held)) { done = true; break; }
          if (this.t > .3 && here) w.told(this.name + ' is looking for the ' + TOYS[s.missing].n);
        }
        T = this.spot || !this.has('chatty') ? sitting() : pose({ tail: 1.3 }); T.head = -.28; T.neck = -.15; if (this.t > .3 && !this.fired) { this.fired = 1; this.meow(); } if (this.t > 1.5 && this.fired === 1 && this.mood.talk > 1) { this.fired = 2; this.meow(); } rate = 8; break;
      case 'beg': T = pose(POSE.beg); T.fly += wave(7) * .05; T.fry -= wave(7) * .05; if (this.t > .8 && !this.fired) { this.fired = 1; this.meow(); } if (this.t > 2.6 && this.fired === 1) { this.fired = 2; this.meow(); } rate = 9; break;
      case 'scratch': T = pose(POSE.rear); { const q = Math.sin(this.t * 11); T.fly += q * .09; T.fry -= q * .09; T.neck += q * .05; if (Math.floor(this.t * 3.5) !== this.fired) { this.fired = Math.floor(this.t * 3.5); if (here) w.sound('scratch'); w.fx('rope', this); } } this.claw = 0; rate = 20; break;
      case 'rugscratch': T = pose(POSE.bow); { const q = Math.sin(this.t * 12); T.flz += q * .07; T.frz -= q * .07; if (Math.floor(this.t * 3.5) !== this.fired) { this.fired = Math.floor(this.t * 3.5); if (here) w.sound('scratch'); } } this.claw = Math.min(this.claw, 40); rate = 20; break;
      case 'dig': T = pose({ ...POSE.bow, pitch: .3, neck: .7, head: .5 }); { const q = Math.sin(this.t * 13); T.fly = .3 + q * .1; T.fry = .3 - q * .1; T.flz = .5; T.frz = .5; if (Math.floor(this.t * 5) !== this.fired) { this.fired = Math.floor(this.t * 5); w.fx('soil', this); if (here && this.fired % 2) w.sound('scratch'); } } rate = 22; break;
      case 'dip': T = pose(POSE.rear); T.neck = .1; T.head = .5; { const q = Math.max(0, Math.sin(this.t * 4)); T.fry = .72 - q * .12; T.frz = .34 + q * .14; if (Math.floor(this.t * 4 / 6.28 + .7) !== this.fired) { this.fired++; w.fx('drip', this); if (here) w.sound('lap'); } } rate = 12; break;
      case 'swat': { const b = s.item || { p: s.at }, a = Math.atan2(b.p.x - this.x, b.p.z - this.z), k = [.9, 1.6, 2.3], far = Math.hypot(b.p.x - this.x, b.p.z - this.z) > 1; T = pose(POSE.swat); if (this.t < .5) { T.fry = .05; T.frz = .2; } if (k.find(q => Math.abs(this.t - q) < .16)) { T.frz = .72; T.fry = .16; } if (!far) this.yaw += clamp(angle(this.yaw, a), -dt * 3, dt * 3); k.forEach((q, i) => { if (this.t >= q && this.fired <= i) { this.fired = i + 1; if (!far && !b.held) { s.onHit ? s.onHit(i) : w.kick(this, s.item, [.35, .6, 1.5][i]); w.sound('swish'); } } }); if (far && this.t > .6) done = true; rate = 18; break; }
      case 'peer': T = pose({ ...POSE.sit, neck: .55, head: .6 }); T.tilt = wave(1.2) * .2; rate = 6; if (s.nose && !this.fired && this.t > 1.2) { this.fired = 1; if (here) { seenEating(c, s.nose); w.fx('puff', this); w.told(`${this.name} sniffs at the ${(FOODS[s.nose] || DRINKS[s.nose]).n.toLowerCase()} and looks away`, 30); w.fed(this); } } break;
      case 'stare': T = sitting(); T.head = -.12; T.eye = 1; T.ear = Math.sin(this.t * 1.7) > .8 ? .5 : 0; rate = 5; break;
      case 'watch2': { T = this.spot ? pose(POSE.loaf) : sitting(); T.yaw = wave(.9) * .35; T.side += wave(5) * .22; T.eye = 1; if (s.chat && Math.random() < dt * .5) { this.mouthT = .12; w.sound('trill', this.voice * 1.3, BREEDS[this.save.breed].voice); } rate = 7; break; }
      case 'duck': T = pose(POSE.duck); T.yaw = wave(1.3) * .4; T.hipX = Math.sin(this.t * 28) * .004; rate = 10; break;
      case 'glare': { const o = angle(this.yaw, Math.atan2(s.at.x - this.x, s.at.z - this.z)); this.yaw += clamp(o, -dt * 6, dt * 6); T = pose(s.calm ? POSE.sit : POSE.hiss); if (!s.calm) { T.hipX = Math.sin(this.t * 31) * .008; T.side += wave(5) * .25; } rate = 9; break; }
      case 'eat': {
        // Several cats can approach. Only the first bite holds a seat.
        if (!this.fired && !s.fake && !w.replay && s.h) {
          s.seat ||= 'bowl' + s.h.f.id + s.h.i;
          s.h.load = s.h.f.load?.[s.h.i];
          if (!G.house.items.includes(s.h.f) || !(s.h.load?.n > .05) || this.seatTaken(s.seat)) {
            this.goal = null; this.plan = [{ n: 'sit', d: 1 }]; this.next(); return;
          }
        }
        const D = Math.atan2(s.at.x - this.x, s.at.z - this.z), e = 1 - Math.exp(-dt * 5), gap = .5; this.yaw += angle(this.yaw, D) * e; this.x += (s.at.x - Math.sin(D) * gap - this.x) * e; this.z += (s.at.z - Math.cos(D) * gap - this.z) * e; T = pose(POSE.eat); { const slow = s.like < 0, fast = s.like > 0; T.head += Math.sin(this.t * (s.k === 'food' ? 13 : 17) * (slow || s.h?.slow ? .4 : fast ? 1.3 : 1)) * .09; if (slow) { T.ear = .8; T.tail = -.5; if (this.t % 2.4 > 1.5) { T.neck -= .5; T.yaw = .5; } } if (fast) { T.tail = .9; T.side += wave(6) * .15; } } if (s.fake) { if (!this.fired) { this.fired = 1; if (here) w.sound(s.k === 'food' ? 'crunch' : 'lap'); } } else if (!this.fired) { this.fired = 1; const id = s.h?.load?.id; if (!(s.k === 'food' ? eatOnce(c, w.now(), s.h) : drinkOnce(c, w.now(), s.h))) { this.next(); return; } if (here) { w.sound(s.k === 'food' ? 'crunch' : 'lap'); if (id) seenEating(c, id); if (s.like > 0) { for (let i = 0; i < 3; i++) w.fx('heart', this); w.told(`${this.name} loves this. It is gone in no time`, 30); } } w.fed(this, s.k); } if (this.t % (s.like < 0 ? 1.2 : .5) < dt) w.fx(s.k === 'food' ? 'crumb' : 'drip', this); rate = 8; break; }
      case 'circles': case 'tail': { // round and round the rug, or round itself after its own tail
        const tail = s.n === 'tail', R = tail ? .16 : s.R || .72; if (!s.o) { s.o = [this.x - Math.cos(this.yaw) * R * s.dir, this.z + Math.sin(this.yaw) * R * s.dir]; s.a = this.yaw; } const v = tail ? 5.2 : 1.9 / R; s.a += dt * v * s.dir; this.yaw = s.a; const nx = s.o[0] + Math.cos(s.a) * R * s.dir, nz = s.o[1] - Math.sin(s.a) * R * s.dir; this.moveTo(nx, nz); if (Math.hypot(this.x - nx, this.z - nz) > .25 && !tail) done = true; this.ph += dt * (tail ? 2.4 : 2.2); T = gait(this.ph, true, false); if (tail) { T.bend = s.dir * 1.15; T.yaw = s.dir * .9; T.side = s.dir * .5; T.tail = .1; } rate = 24; break;
      }
      case 'bonk': { // straight into it. Then a shake of the head, and nobody saw that
        if (this.t < .12) T = gait(this.ph, false, false); else if (this.t < .5) { T = pose({ hipY: .38, hipZ: -.3, neck: -.35, head: -.4, ear: 1, eye: 0, tail: .9 }); if (!this.fired) { this.fired = 1; w.sound('thud'); w.fx('stars', this); w.noise(this, .5); if (s.hit) s.hit(); } } else { T = sitting(); T.tilt = Math.sin(this.t * 22) * .4 * Math.max(0, 1.4 - this.t); T.eye = .1; } rate = 24; done = this.t > 1.7; break;
      }
      case 'trip': { // over its own paws and flat on the floor. A look around, up again, and on
        const t = this.t, down = s.side ? { ...POSE.flop, eye: .3, ear: .6 } : FLAT, key = [[0, POSE.stand], [.16, TRIP], [.34, down], [1.15, down], [1.5, POSE.crouch], [1.95, POSE.stand]]; let i = 0; while (i < 4 && t >= key[i + 1][0]) i++;
        T = mixPose(key[i][1], key[i + 1][1], smooth(clamp((t - key[i][0]) / (key[i + 1][0] - key[i][0]), 0, 1))); if (t < .42 && !calm) { const v = s.v * (1 - t / .42) * 1.1; this.moveTo(this.x + Math.sin(this.yaw) * v * dt, this.z + Math.cos(this.yaw) * v * dt); }
        if (t > .3 && !this.fired) { this.fired = 1; s.hit?.(); w.sound('pat'); w.fx('puff', this); if (!calm) w.fx('puff', this); } if (t > .55 && t < 1.15 && !calm) { T.tilt = Math.sin(t * 24) * .25; T.eye = t < .85 ? .1 : 1; } if (t > .9 && this.fired === 1) { this.fired = 2; if (Math.random() < .35) this.meow(); } rate = 30; done = t > 1.95; break;
      }
      case 'startle': { const k = clamp(this.t / .5, 0, 1); T = pose(k < 1 ? POSE.hop : POSE.hiss); this.y = Math.sin(k * Math.PI) * .42; this.puff = 1; rate = 30; if (!this.fired) { this.fired = 1; w.fx('bang', this); w.sound('trill', this.voice * 1.4, BREEDS[this.save.breed].voice); } done = this.t > 1.3; if (done) this.y = 0; break; }
      case 'offer': T = pose({ ...POSE.sit }); if (!this.fired && this.t > .4) { this.fired = 1; w.dropGift(this); this.meow(); } T.head = -.2; T.tail = .3; done = this.t > 2.4; break;
      case 'grab': T = pose(POSE.eat); if (this.t > .6 && !this.fired) { this.fired = 1; w.pickGift(this); } done = this.t > 1; rate = 12; break;
      case 'out': { this.gone = this.t > .05; done = this.t > s.d; if (done) { this.gone = false; if (s.back) s.back(this); } break; }
      case 'crawl': { const q = s.s, k = clamp(this.t / 3.2, 0, 1), out = k > .55, e = out ? smooth((k - .55) / .45) : smooth(k / .35), A = out ? q.m : q.a, Z = out ? q.b : q.m; this.spot = q.key; this.y = 0; this.x = lerp(A.x, Z.x, e); this.z = lerp(A.z, Z.z, e); this.yaw = q.yaw + Math.PI * (1 - smooth((k - .35) / .2)); this.ph += dt * 1.1; T = gait(this.ph, false, true); T.hipY = .2; T.neck = .3; rate = 14; done = k === 1; break; }
      case 'tunnel': { const W = s.wait || 0, in2 = W && this.t > .8 && this.t < .8 + W, k = clamp((this.t < .8 ? this.t : Math.max(.8, this.t - W)) / 1.6, 0, 1); this.x = lerp(s.a.x, s.b.x, k); this.z = lerp(s.a.z, s.b.z, k); this.yaw = Math.atan2(s.b.x - s.a.x, s.b.z - s.a.z); this.ph += dt * 2; T = gait(this.ph, true, false); T.hipY = .27; T.neck = .4; rate = 22; if (in2) { T = pose(POSE.loaf); T.yaw = this.gaze * .7; rate = 7; } done = k === 1; break; }
      case 'lick': T = pose({ ...POSE.sit, neck: .35, head: .3, eye: .1 }); T.head += Math.sin(this.t * 7) * .12; rate = 8; if (Math.random() < dt * .4) w.fx('heart', this); break;
      case 'offerCheek': {
        const rubbing = s.other.step?.n === 'scentRub';
        this.yaw += clamp(angle(this.yaw,s.yaw),-dt*4,dt*4);
        T = pose({ tail:1.1, curl:.18, yaw:s.side*.55, tilt:rubbing ? s.side*.22 : 0, eye:rubbing ? .08 : .78 });
        break;
      }
      case 'scentRub': {
        if (Math.hypot(this.x-s.point.x,this.z-s.point.z) > .14) { done = true; break; }
        // Two cheek sweeps, settling back onto the paws between strokes.
        const u = clamp(this.t/s.d,0,1), lean = Math.sin(Math.PI*u), sweep = Math.sin(4*Math.PI*u);
        T = pose({ tail:1.42, curl:.16, side:.32*sweep, eye:1-.98*Math.min(1,lean*3),
          hipX:s.side*.05*lean, hipZ:-.25+.046*lean, roll:-s.side*.09*lean,
          neck:.13*lean, head:-.16*lean, yaw:s.side*lean*(.5+.32*sweep), tilt:s.side*lean*(.38-.22*sweep) });
        if (!this.fired && this.t >= .55) {
          this.fired = 1;
          w.purring(this,1.7); w.fx('heart',this);
          if (s.partner) {
            befriend(c,s.partner.save,1.5);
            s.partner.scentUntil = w.time + 45;
            w.fx('heart',s.partner);
          } else c.love = Math.min(100,c.love+1);
          this.scentUntil = w.time + (s.partner ? 45 : 15);
        }
        break;
      }
      case 'rub': { T = pose({ tail: 1.4, curl: .06, tilt: wave(4) * .4, yaw: wave(2.6) * .3, eye: .2 }); this.ph += dt * .8; const G2 = gait(this.ph, false, false); for (const k of ['flz', 'frz', 'hlz', 'hrz', 'fly', 'fry']) T[k] = G2[k]; rate = 9; break; }
      case 'squat': { /* the hind end comes down behind the cat, so the spot lies there too */
        T = pose({ ...POSE.crouch, hipY: .24, pitch: -.12, neck: .1, head: -.1, tail: .75, curl: -.1, ear: .15, eye: s.k === 'poo' ? .25 : .5 }); if (s.k === 'poo') T.hipX = wave(16) * .008; rate = 6;
        if (!this.fired && this.t > s.d * .6 && c.need) { this.fired = 1; const S = goPotty(c, c.need, G.last, s.f ? { f: s.f } : { spot: s.old && G.spots.includes(s.old) ? s.old : null, x: (this.x - Math.sin(this.yaw) * .24) / SQ + ROOMSIZE[this.r].w / 2, z: (this.z - Math.cos(this.yaw) * .24) / SQ + ROOMSIZE[this.r].d / 2 }); if (S) { w.messChanged(); w.told(`${this.name} ${s.k === 'poo' ? 'pooped' : 'peed'} on the floor`, 5); } else w.fed(this); }
        break; }
      /* under the shower or in a tub. It gets clean only while the player rubs it: scrub() below. s.away: how long nobody did */
      case 'wash': {
        const k = this.t, low = s.shower ? 0 : s.at.y - .14, hates = this.has('feisty') || this.has('shy') || this.has('independent'); s.a ||= [this.x, this.y, this.z]; if (!s.b) { const q = s.shower ? s.at : beside(this.r, s.at.x, s.at.z, this) || this; s.b = [q.x, q.z]; }
        if (k < .4) { const q = k / .4; this.x = lerp(s.a[0], s.at.x, q); this.z = lerp(s.a[2], s.at.z, q); this.y = lerp(s.a[1], low, q) + Math.sin(q * 3.14) * .2; T = POSE.leap; rate = 20; break; }
        if (s.end == null) {
          this.x = s.at.x; this.z = s.at.z; this.y = low; this.wet = 1.9; this.yaw += clamp(angle(this.yaw, YAW_TO_YOU), -dt * 5, dt * 5); s.away = (s.away || 0) + dt; const rubbed = s.away < .5; T = pose({ ...POSE.sit, ear: rubbed && !hates ? .5 : .95, eye: rubbed ? hates ? .8 : .35 : 1, neck: -.1, head: .05, yaw: wave(1.4) * (rubbed ? .2 : .5) }); T.hipX = Math.sin(k * 24) * (hates ? .014 : .006); if (hates) T.side += wave(9) * .4;
          if (!this.fired) { this.fired = 1; w.sound('splash'); if (!s.shower) for (let i = 0; i < 9; i++) w.fx('drip', this); } if (this.fired === 1 && k > 1.6) { this.fired = 2; this.meow(); } if (Math.random() < dt * (s.shower ? 7 : 4)) w.fx('drip', this); if (rubbed && Math.random() < dt * 9) w.fx('foam', this);
          if (s.away > (hates ? 7 : 12)) { s.end = k; if (!c.damp) soaked(c, '', G.last); if (c.dirt > 1.2) w.told(`${this.name} got bored and left. ${s.did ? 'It is a bit cleaner now' : 'Rub it with the Hand to get it clean'}`); }
        }
        if (s.end != null) { const o = k - s.end; if (s.shower) { T = POSE.stand; if (o > .3) done = true; } else { const q = clamp(o / .5, 0, 1); this.x = lerp(s.at.x, s.b[0], q); this.z = lerp(s.at.z, s.b[1], q); this.y = lerp(low, 0, q) + Math.sin(q * 3.14) * .3; if (q < 1) this.yaw = Math.atan2(s.b[0] - s.at.x, s.b[1] - s.at.z); T = q < 1 ? POSE.leap : POSE.crouch; if (o > .8) { this.y = 0; done = true; } } }
        rate = 20; break;
      }
      /* in a dryer machine: warm air for some seconds, then out at the front */
      case 'blown': {
        const f = G.house.items.find(q => q.id === s.f), k = this.t; s.a ||= [this.x, this.y, this.z]; if (s.end == null && (!f || !isDamp(c))) { s.end = k; s.a = [this.x, this.y, this.z]; const o = f ? useAt(f, [FURN[f.kind].seats[s.i][0], 0, FURN[f.kind].d * SQ / 2 + .3]) : this, b = beside(this.r, o.x, o.z) || this; s.b = [b.x, b.z]; }
        if (s.end != null) { const q = clamp((k - s.end) / .5, 0, 1); this.x = lerp(s.a[0], s.b[0], q); this.z = lerp(s.a[2], s.b[1], q); this.y = lerp(s.a[1], 0, q) + Math.sin(q * 3.14) * .15; if (q < 1) this.yaw = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[2]); T = q < 1 ? POSE.leap : POSE.crouch; rate = 20; if (k - s.end > .7) { this.y = 0; done = true; } break; }
        const at = cageSpot(f, s.i), h = clamp(k / .4, 0, 1); this.x = lerp(s.a[0], at.x, h); this.z = lerp(s.a[2], at.z, h); this.y = lerp(s.a[1], at.y, h); if (h < 1) { T = POSE.leap; rate = 20; break; }
        this.yaw += clamp(angle(this.yaw, YAW_TO_YOU), -dt * 5, dt * 5); T = sitting(); T.ear = .5 + wave(13) * .12; T.eye = .25; T.side += wave(11) * .25; T.neck -= .1; T.hipX = wave(17) * .003; if (Math.floor(k * 1.4) !== this.fired) { this.fired = Math.floor(k * 1.4); if (here) w.sound('blowDry'); } if (Math.random() < dt * 8) w.fx('foam', this);
        if (dries(c, dt / MACHINE_TIME)) w.driedOff?.(this); rate = 14; break;
      }
      case 'timeout': {
        const f = G.house.items.find(q => q.id === s.f), k = this.t; s.a ||= [this.x, this.y, this.z];
        if (s.end == null && (!f || !c.out)) { s.end = k; s.a = [this.x, this.y, this.z]; const o = f ? useAt(f, [0, 0, FURN[f.kind].d * SQ / 2 + .3]) : this, b = beside(this.r, o.x, o.z) || this; s.b = [b.x, b.z]; if (f) { w.told(`${this.name} is calm again`); w.sound('trill', this.voice, BREEDS[c.breed].voice); } }
        if (s.end != null) { const q = clamp((k - s.end) / .5, 0, 1); this.spot = null; this.x = lerp(s.a[0], s.b[0], q); this.z = lerp(s.a[2], s.b[1], q); this.y = lerp(s.a[1], 0, q) + Math.sin(q * 3.14) * .3; if (q < 1) this.yaw = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[2]); T = q < 1 ? POSE.leap : POSE.crouch; rate = 20; if (k - s.end > .8) { this.y = 0; done = true; } break; }
        const at = cageSpot(f, c.out.i), h = s.there ? 1 : clamp(k / .4, 0, 1); this.spot = f.id; this.x = lerp(s.a[0], at.x, h); this.z = lerp(s.a[2], at.z, h); this.y = lerp(s.a[1], at.y, h) + (s.there ? 0 : Math.sin(h * 3.14) * .15); if (h < 1) { T = POSE.leap; rate = 20; break; }
        if (!this.fired) { this.fired = 1; if (!s.there) { w.sound('pat'); w.fx('puff', this); } } const m = outShare(c, G.last), cross = sharp(c) && !vented(c); this.yaw += clamp(angle(this.yaw, YAW_TO_YOU + (m < .3 ? .9 : .15) * (c.out.i % 2 ? -1 : 1)), -dt * 3, dt * 3);
        if (m < .35) { T = pose(POSE.sit); T.side += wave(cross ? 7 : 3) * (cross ? .45 : .25); T.yaw = this.gaze; if (cross) { T.ear = .9; if (this.fired === 1 && k > 1.2) { this.fired = 2; this.mouthT = .7; w.sound('growl', this.voice); w.fx('hiss', this); } } else T.ear = .35; }
        else if (m < .6) { const g = this.t % 14; if (g < 7) { T = pose(POSE.groom); const q = Math.sin(this.t * 7); T.head += q * .16; T.fry += q * .015; } else { T = pose(POSE.sit); T.yaw = this.gaze; T.side += wave(1.1) * .12; } }
        else if (m < .82) { T = pose(POSE.loaf); T.yaw = this.gaze * .7; T.eye = wave(.35) > .1 ? .35 : 1; } else { T = pose(POSE.sleep); T.hipY += wave(1.6) * .005; if (Math.random() < dt * .5) w.fx('z', this); }
        rate = 5; break;
      }
      case 'sun': T = pose(POSE[s.d && this.t > s.d * .55 ? 'sun' : s.sit ? 'loaf' : 'sun']); T.hipY += wave(1.3) * .004; T.side += wave(.9) * .1; T.fry += wave(.6) * .03; if (Math.random() < dt * .5) w.fx('shine', this); if (Math.random() < dt * .16) w.fx('z', this); rate = 4; break;
      /* a toy between the paws, knocked from left to right and back. s.item is a loose toy, s.lure the one the player dropped */
      case 'pickPlush': {
        T = POSE.eat;
        const b = s.item;
        if (done && this.plan[0]?.carryPlush === b && w.toys(this).includes(b) &&
            b.r === this.r && b.p.y < .3 && Math.hypot(b.p.x - this.x, b.p.z - this.z) < .73) {
          w.items.grab(b);
          b.carrier = this;
          const sleep = this.plan.find(step => step.n === 'sleep');
          if (sleep) { sleep.snuggle = b; sleep.p = 'sleep'; }
        }
        break;
      }
      case 'bat': {
        const b = s.item, L = s.lure, gone = b ? b.held || !w.items.list.includes(b) : w.lure !== L || !L.off; if (gone) { done = true; break; } const f = 5.2, q = Math.sin(this.t * f), right = Math.cos(this.t * f) > 0, a = this.yaw, e = 1 - Math.exp(-dt * 14), x = this.x + Math.sin(a) * .47 + Math.cos(a) * q * .17, z = this.z + Math.cos(a) * .47 - Math.sin(a) * q * .17;
        if (b) { b.p.x += (x - b.p.x) * e; b.p.z += (z - b.p.z) * e; b.p.y = b.h.y; b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.asleep = true; b.q.setFromAxisAngle(this.up ||= V(0, 1, 0), a + 1.57 + q * .7); } else { L.x += (x - L.x) * e; L.z += (z - L.z) * e; L.hx = L.x; L.hz = L.z; }
        T = pose({ ...POSE.sit, hipY: .17, pitch: -.42, spine: .15, neck: .45, head: .55, tail: -.15 }); T.yaw = q * .45; T.side = wave(5) * .35; T.frx = right ? q * .2 - .08 : -.15; T.fry = right ? .07 : .2; T.frz = right ? .5 : .36; T.flx = right ? .15 : q * .2 + .08; T.fly = right ? .2 : .07; T.flz = right ? .36 : .5; T.eye = 1;
        if (right !== s.was) { s.was = right; if (here) w.sound('pat'); } rate = 26; if (done && b) w.kick(this, b); break;
      }
      /* upright on the hind legs, hopping, with the front paws thrown out wide, then in */
      case 'joyhop': {
        const u = this.t * 2.7, k = u % 1, air = Math.sin(k * Math.PI), side = Math.sin(u * Math.PI), o = smooth(clamp(this.t * 3.4, 0, 1)); /* the arms open once and stay open, like asking for a hug */ this.hopY = air * .15; this.yaw += clamp(angle(this.yaw, YAW_TO_YOU), -dt * 4, dt * 4); T = pose(POSE.joy); T.hly = T.hry = .035; T.hipY += air * .03; pointArms(T, CHEST.map((v, i) => lerp(v, HUG[i], o) + (i ? 0 : air * 7 * o))); T.paw = o; T.tilt = side * .1; T.eye = air > .45 ? .15 : 1; T.side = wave(7) * .3; if (o > .5) this.mouthT = .06;
        if (Math.floor(u) !== this.fired - 1) { this.fired = Math.floor(u) + 1; if (here) { if (!(this.fired % 2)) w.sound('pat'); if (this.fired % 3 === 1) w.fx('note', this); } } rate = 34; break;
      }
      case 'vibe': { const q = Math.abs(Math.sin(this.t * 5.4)); T = sitting(); T.head += q * .3 - .12; T.neck += q * .22 - .05; T.hipY += q * .008; T.tilt = Math.sin(this.t * 2.7) * .14; T.eye = .3; T.side += Math.sin(this.t * 5.4) * .2; if (Math.floor(this.t * 1.2) !== this.fired) { this.fired = Math.floor(this.t * 1.2); w.fx('note', this); } rate = 22; break; }
      /* sideways, on tiptoe, back up like a bridge */
      case 'crab': { const q = Math.abs(Math.sin(this.t * 9)); this.hopY = q * .09; if (!s.o) { s.o = this.yaw; } const v = dt * .75 * s.dir, x = this.x + Math.cos(s.o) * v, z = this.z - Math.sin(s.o) * v; if (!openAt(this.r, ...sqAt(this.r, x + Math.cos(s.o) * .3 * s.dir, z - Math.sin(s.o) * .3 * s.dir))) s.dir *= -1; else this.moveTo(x, z); T = pose({ ...POSE.hiss, ear: .5, tail: 1.3 }); T.yaw = s.dir * .7; T.fly += q * .08; T.hry += q * .08; T.side = wave(6) * .25; this.puff = 1; rate = 26; break; }
      /* the toy held tight, and kicked with both hind legs */
      case 'bunny': {
        const b = s.item; if (b.held || !w.items.list.includes(b)) { done = true; break; } const q = this.t * 19, a = this.yaw, kick = this.t % 2.2 < 1.4, e = 1 - Math.exp(-dt * 16), x = this.x + Math.sin(a) * .12 + Math.cos(a) * .3, z = this.z + Math.cos(a) * .12 - Math.sin(a) * .3; b.p.x += (x - b.p.x) * e; b.p.z += (z - b.p.z) * e; b.p.y = b.h.y + .03 + (kick ? Math.abs(Math.sin(q)) * .02 : 0); b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.asleep = true; b.q.setFromAxisAngle(this.up ||= V(0, 1, 0), a + (kick ? Math.sin(q) * .3 : 0));
        T = pose({ ...POSE.flop, neck: .6, head: .7, flz: .16, frz: .14, fly: -.16, fry: -.1, eye: .8, ear: .5 }); T.hlz = -.12 + (kick ? Math.sin(q) * .13 : 0); T.hrz = -.12 - (kick ? Math.sin(q) * .13 : 0); T.side = wave(6) * .4; if (kick && b.kind === 'kicker' && this.r === w.shown && Math.floor(this.t * 4) !== Math.floor((this.t - dt) * 4)) w.sound('toyKick');
        if (kick && Math.random() < dt * 4) w.fx('fur', this); rate = 32; if (done) { if (b.kind === 'kicker') hugged(this); w.kick(this, b); } break;
      }
      /* up in the air with it */
      case 'toss': { const b = s.item; if (b.held || !w.items.list.includes(b)) { done = true; break; } T = pose(this.t < .45 ? POSE.eat : { ...POSE.stand, neck: -.6, head: -.75, eye: 1, tail: .9 }); if (this.t > .45 && !this.fired) { this.fired = 1; this.playPlush(b.kind); w.items.push(b, V(b.p.x, b.p.y, b.p.z), V(Math.sin(this.yaw) * .35, 2.5, Math.cos(this.yaw) * .35).multiplyScalar(b.m)); if (here) w.sound('swish'); } rate = 22; done = this.t > 1.15; break; }
      case 'fall': { // into the fish tank, and out again
        if (!s.a) s.a = [this.x, this.z]; const k = this.t; if (k < .4) { this.y = lerp(0, s.at.y + .35, k / .4); this.x = lerp(s.a[0], s.at.x, k / .4); this.z = lerp(s.a[1], s.at.z, k / .4); T = POSE.leap; } else if (k < 1.7) { this.y = s.at.y - .18 + wave(9) * .03; T = pose({ ...POSE.hop, eye: 1 }); T.fly += Math.sin(k * 22) * .1; T.fry -= Math.sin(k * 22) * .1; if (!this.fired) { this.fired = 1; w.sound('splash'); for (let i = 0; i < 8; i++) w.fx('drip', this); if (s.hit) s.hit(); } if (Math.random() < dt * 12) w.fx('drip', this); } else { const q = clamp((k - 1.7) / .5, 0, 1); this.y = lerp(s.at.y, 0, q) + Math.sin(q * 3.14) * .2; this.x = lerp(s.at.x, s.a[0], q); this.z = lerp(s.at.z, s.a[1], q); T = POSE.leap; } rate = 24; if (k > 2.3) { this.y = 0; this.wet = 1; done = true; } break;
      }
      case 'jump': case 'down': {
        const up = s.n === 'jump'; if (!up && this.spot == null) { done = true; break; }
        if (!s.a) { if (up && (s.base && (!s.base.asleep || s.base.gone || s.base.r !== this.r || Math.hypot(s.to.x-s.base.x,s.to.z-s.base.z) > .4) || !this.free(s.f))) { this.plan = []; done = true; break; } s.a = [this.x, this.y, this.z]; if (up) { s.b = [s.to.x, s.to.y, s.to.z]; this.spot = s.f; } else { const q = beside(this.r, this.x, this.z) || this; s.b = [q.x, 0, q.z]; } s.yaw = Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]); s.h = .16 + Math.abs(s.b[1] - s.a[1]) * .12; if (up && !s.sure && (s.oops || this.mood.clumsy && s.to.y > .4 && Math.random() < .35)) s.miss = 1; }
        const t = this.t; if (t < .35) this.yaw += angle(this.yaw, s.yaw) * Math.min(1, dt * 12); const k = clamp((t - .35) / .42, 0, 1);
        if (s.miss && k > .55) { this.spot = null; this.goal = null; this.y = Math.max(0, this.y - dt * 4); T = POSE.hop; if (this.y <= 0) { const p = beside(this.r, this.x, this.z); if (p) { this.x = p.x; this.z = p.z; } this.plan = [{ n: 'bonk' }, { n: 'groom', d: 3 }]; w.told(`${this.name} missed the jump. Nobody saw that`, this.baby ? 120 : 0); { const f = itemsIn(this.r).find(q => q.id === s.f); if (f) w.fun('miss', this, { i: f.id, f: baseOf(f.kind) }); } done = true; } break; }
        this.x = lerp(s.a[0], s.b[0], k); this.z = lerp(s.a[2], s.b[2], k); this.y = lerp(s.a[1], s.b[1], k) + Math.sin(k * Math.PI) * s.h; T = k <= 0 ? POSE.crouch : k < 1 ? POSE.leap : POSE.crouch; rate = 18; if (k === 1 && up) this.yaw += angle(this.yaw, s.to.yaw) * Math.min(1, dt * 8); if (t > (up ? 1.2 : .95)) { done = true; if (!up) { this.spot = null; this.y = 0; } } break;
      }
      case 'attack': T = attackPose(this.t); rate = 40; ATTACK.hits.forEach((h, i) => { if (this.t >= h && this.fired <= i) { this.fired = i + 1; w.fx('slash', this, i); if (s.onHit) s.onHit(this, i); } }); done = this.t > ATTACK.len; break;
      case 'pounce': {
        T = pouncePose(this.t); rate = 40; if (!s.a) { const p = s.at || { x: this.x + Math.sin(this.yaw) * .85, z: this.z + Math.cos(this.yaw) * .85 }, a = Math.atan2(p.x - this.x, p.z - this.z), d = Math.min(1, Math.max(0, Math.hypot(p.x - this.x, p.z - this.z) - .4)); s.a = [this.x, this.z]; s.yaw = a; s.b = [this.x + Math.sin(a) * d, this.z + Math.cos(a) * d]; if (!openAt(this.r, ...sqAt(this.r, ...s.b))) s.b = s.a; }
        this.yaw += angle(this.yaw, s.yaw) * Math.min(1, dt * 10); const k = clamp((this.t - POUNCE.from) / (POUNCE.to - POUNCE.from), 0, 1); this.x = lerp(s.a[0], s.b[0], k); this.z = lerp(s.a[1], s.b[1], k); this.y = Math.sin(k * Math.PI) * .3; if (k === 1 && !this.fired) { this.fired = 1; w.fx('puff', this); if (s.onHit) s.onHit(this, 0); } done = this.t > POUNCE.len; if (done) this.y = 0; break;
      }
      case 'pulled': {
        const dx = this.x - s.x, dz = this.z - s.z, D = Math.hypot(dx, dz) || .01, over = D - s.L, tug = over > .015, tail = s.part === 'tail', slack = s.zz || this.limp && !tail;
        if (tug) { if (this.spot != null && over > .1) { this.spot = null; w.sound('thud'); } if (this.spot == null) { const m = Math.min(over, dt * (slack ? 2.8 : 2.1)), ox = this.x, oz = this.z; this.moveTo(ox - dx / D * m, oz - dz / D * m); const g = Math.hypot(this.x - ox, this.z - oz); s.went += g; if (Math.random() < g * 9) w.fx('puff', this); if (!slack && (s.scr = (s.scr || 0) + g) > .3) { s.scr = 0; w.sound('scratch'); } } }
        s.lag = over > .9 ? s.lag + dt : 0; if (tail || over > .05) { const y = s.part === 'neck' ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz); if (this.spot == null) this.yaw += clamp(angle(this.yaw, y), -dt * 7, dt * 7); } if (this.spot == null && openAt(this.r, ...sqAt(this.r, this.x, this.z))) this.y = Math.max(0, this.y - dt * 3);
        if (s.zz) T = pose(POSE[s.zz.p || 'sleep']); else if (slack) { T = pose(s.went > .05 ? POSE.flop : POSE.loaf); T.eye = .4; } else if (tail) { T = pose({ hipY: .42, pitch: .2, flz: .36, frz: .42, hlz: -.12, hrz: -.2, neck: .1, head: .1, ear: 1, tail: .25, curl: 0, side: 0 }); T.hipX = wave(17) * .012; } else { T = pose({ hipY: .24, pitch: .05, hock: -.4, flz: .46, frz: .4, hlz: .02, hrz: -.06, neck: s.went ? -.1 : .2, head: -.05, ear: .8, tail: -.1, curl: .02, side: wave(5) * .2 }); if (tug) T.hipX = wave(19) * .01; }
        s.mad += dt * (tug ? 1 : .3); rate = 14; if (!s.zz && !s.said && s.mad > s.max * .5 && this.edge > .3) { s.said = 1; this.mouthT = .6; w.sound('hiss', this.voice); w.fx('hiss', this); w.told(`${this.name} wants you to let go`); } if (s.mad > s.max || s.lag > .5) { if (s.lag > .5 && s.mad <= s.max) { this.letGo(); } else this.letGo(1); return; } break;
      }
      case 'carried': { // by the loose skin of the neck. Most cats hang still, like kittens do
        const k = 1 - Math.exp(-dt * 16), { x, z } = keepIn(this.r, s.x, s.z), vx = x - this.x; this.x += vx * k; this.z += (z - this.z) * k; s.sw = lerp(s.sw || 0, clamp((vx - (z - this.z)) * .9, -.5, .5), 1 - Math.exp(-dt * 9));
        const nape = this.rig ? this.rig.bone.neck.getWorldPosition(NAPE).y - this.rig.group.position.y : .5; this.y = Math.max(0, lerp(this.y, s.y - nape, 1 - Math.exp(-dt * 9))); this.yaw += clamp(angle(this.yaw, YAW_TO_YOU + .75), -dt * 6, dt * 6);
        T = pose(POSE.hang); T.roll = s.sw * .6 + wave(1.6) * .03; T.side = wave(1.3) * .15; if (s.zz) T.eye = 0; else if (this.has('feisty') || this.wary) { if ((this.t + this.phase) % 3 < .9) { T.hlz += wave(20) * .07; T.hrz -= wave(20) * .07; T.flz += wave(17) * .05; T.ear = 1; } } rate = 14; break;
      }
      case 'land': { if (!s.a) s.a = [this.x, this.y, this.z]; const k = clamp(this.t / .3, 0, 1); this.x = lerp(s.a[0], s.x, k); this.z = lerp(s.a[2], s.z, k); this.y = lerp(s.a[1], s.y, k * k); T = k < 1 ? POSE.hop : POSE.crouch; rate = 20; if (k === 1 && !this.fired) { this.fired = 1; if (s.f != null) this.spot = s.f; w.sound('pat'); w.fx('puff', this); } done = this.t > .55; break; }
      case 'stay': T = pose(POSE[s.p]); if (s.p === 'stand') { T.tail = 1.3; T.curl = .1; } if (s.touch) { this.touchT -= dt; T.eye = .2; if (s.rub) { T.tilt = wave(3) * .35; T.yaw = wave(2.1) * .4; } if (s.p === 'flop' || s.p === 'back') { T.fry += wave(4) * .05; T.frz += wave(3) * .05; } done = this.touchT < 0 || s.max && this.t > s.max; if (s.cross && this.t > s.max && this.touchT > 0) { this.warn(); return; } } rate = 6; break;
      case 'warn': { this.yaw += clamp(angle(this.yaw, YAW_TO_YOU), -dt * 5, dt * 5); const up = this.t > .45, arch = up && this.has('feisty') && this.spot == null; T = pose(arch ? POSE.hiss : POSE.sit); T.ear = 1; T.side += wave(9) * .55; if (!arch) { T.neck += up ? .3 : .1; T.head += up ? .1 : .2; T.tilt = -.2; } if (up && !this.fired) { this.fired = 1; this.mouthT = .8; w.sound(this.has('feisty') || Math.random() < .5 ? 'hiss' : 'growl', this.voice); w.fx('hiss', this); } rate = 12; break; }
      case 'strike': { // one quick swipe at the hand, or a nip. The hand jerks back (home.js)
        this.yaw += clamp(angle(this.yaw, YAW_TO_YOU), -dt * 12, dt * 12); const t = this.t, seat = this.spot != null, key = s.bite ? [[0, POSE.sit], [.14, NIP[0]], [.22, NIP[1]], [.56, NIP[1]], [.85, POSE.sit]] : seat ? [[0, POSE.sit], [.14, PAW[0]], [.24, PAW[1]], [.38, PAW[1]], [.8, POSE.sit]] : [[0, POSE.crouch], [.14, POSE.strikeUp], [.24, POSE.strikeR], [.38, POSE.strikeR], [.8, POSE.hiss]]; let i = 0; while (i < 3 && t >= key[i + 1][0]) i++;
        T = mixPose(key[i][1], key[i + 1][1], smooth(clamp((t - key[i][0]) / (key[i + 1][0] - key[i][0]), 0, 1))); T.ear = 1; if (s.bite) { this.mouthT = t > .1 && t < .56 ? .1 : 0; if (t > .24 && t < .56) T.yaw += Math.sin(t * 45) * .3; } if (t > .22 && !this.fired) { this.fired = 1; if (!s.paid) c.love = Math.max(0, c.love - 3); if (!s.bite) w.fx('slash', this, 0); w.hurt(this, s.bite); } rate = 45; done = t > .95; break; }
      case 'watch': { const p = w.lure || w.dot, a = p ? Math.atan2(p.x - this.x, p.z - this.z) : this.yaw, o = angle(this.yaw, a); if (this.spot == null) this.yaw += clamp(o, -dt * 2, dt * 2); T = pose(this.spot != null || this.has('lazy') ? POSE.loaf : POSE.crouch); T.yaw = clamp(o, -1, 1); if (p) { const u = clamp((p.y || 0) - this.y - .1, -.5, 1) * .55; T.head -= u; T.neck -= u * .5; } T.side += wave(6) * .3; T.ear = 0; T.eye = 1; if (!p) done = true; rate = 9; break; }
      case 'crouch': T = pose(POSE.crouch); T.side += wave(12) * .3; T.hipX = Math.sin(this.t * 22) * .012; rate = 14; break;
      case 'nibble': { // a treat held up by the player: s.lick is set while the tongue reaches it (home.js)
        const p = w.treat; if (!p) { done = true; break; } const h = p.y - this.y, o = angle(this.yaw, Math.atan2(p.x - this.x, p.z - this.z)); if (this.spot == null) this.yaw += clamp(o, -dt * 3, dt * 3); T = pose(h > .72 && this.spot == null ? POSE.beg : POSE.sit); T.yaw = clamp(angle(this.yaw, Math.atan2(p.x - this.x, p.z - this.z)), -.8, .8);
        if (h > .72) { T.head = -.25; if (!s.lick) { T.fly += wave(8) * .06; T.fry -= wave(8) * .06; } } else { const u = clamp((.55 - h) * 1.5, -.5, .9); T.neck += u * .6; T.head += u * .5; } if (s.nope) { T.yaw = T.yaw > 0 ? -.9 : .9; T.ear = .9; T.eye = .4; T.tail = -.4; } else { T.eye = s.lick ? .35 : 1; T.side += wave(s.lick ? 3 : 7) * .2; if (s.lick) { T.head += Math.sin(this.t * 15) * .13; this.mouthT = Math.sin(this.t * 15) > 0 ? .05 : 0; } } rate = 11; break; }
      case 'chasemore': { const b = s.item; this.plan = b.r === this.r && !b.held ? this.chase(b) : [{ n: 'sit', d: 3 }]; done = true; break; }
      default: { const f = STEPS[s.n]; if (f) [T, rate, done] = f(this, s, dt); else done = true; }
    }
    /* washed and not dried yet: it stays wet for some minutes */ if (isDamp(c)) { if (!w.replay) this.wet = Math.max(this.wet, .56); } else if (c.damp?.dry && this.wet > .1) this.wet = .1;
    if (this.loot) haul(this); this.puff = lerp(this.puff, s.n === 'glare' && !s.calm || s.n === 'warn' && this.has('feisty') || s.n === 'startle' || s.n === 'spook' || this.why === 'spat' && s.n === 'attack' ? 1 : 0, 1 - Math.exp(-dt * 5)); if (this.wet) { this.wet -= dt / 40; if (this.wet < 0) this.wet = 0; }
    if (this.flinch > 0) { this.flinch -= dt; T = pose(T); T.neck -= .4; T.head -= .3; T.ear = 1; T.eye = .1; T.hipZ -= .06; rate = 26; }
    if (this.sad && ['sit', 'loaf'].includes(s.n)) { T = pose(T); T.neck += .4; T.head += .3; T.ear = .8; T.eye = Math.min(T.eye, .55); } if (c.hurt && s.n === 'go') { T = pose(T); T.fry += .08; T.frz = .2; }
    if (Math.random() < dt * .4) this.gaze = rnd(-.7, .7); if (Math.abs(this.P.roll - T.roll) > 3.6) this.P.roll = T.roll; this.P = mixPose(this.P, T, 1 - Math.exp(-dt * rate)); this.mouthT -= dt;
    if (here && this.rig && !this.gone) this.look(dt, s, T); if (done && this.step === s) this.next();
  }
  /* eyes follow mood: wide pupils when hunting or in the dark, half shut when settled, slow blinks when calm */
  look(dt, s) {
    const w = this.world, c = this.save, hunting = ['attack', 'pounce', 'watch', 'watch2', 'swat', 'glare', 'warn', 'strike', 'startle', 'spook', 'popjump', 'bag', 'spin', 'tail', 'dip', 'bat', 'crab', 'toss', 'zoom', 'vault', 'kickoff'].includes(s.n) || s.n === 'go' && (s.run || s.low), calmNow = ['sit', 'loaf', 'stay'].includes(s.n), slow = calmNow ? 1.1 : .16, sleepy = this.has('lazy') || this.has('calm');
    this.blink -= dt; if (this.blink < 0) { this.blink = sleepy ? rnd(2.5, 5) : rnd(4, 10); this.drowsy = calmNow && Math.random() < (sleepy ? .6 : .15); } let lids = calmNow && this.drowsy ? .5 : 1; if (this.blink < slow) lids = Math.abs(this.blink / slow - .5) < .22 || !calmNow ? 0 : .5;
    this.shown = Object.assign({}, this.P, { eye: hunting ? 1 : Math.min(this.P.eye, lids), wide: hunting || w.dark() }); const open = this.mouthT > 0, jaw = this.maw || 0; if (open) this.maw = Math.min(this.wideT || .8, jaw + dt * 9); else { this.maw = Math.max(0, jaw - dt * 7); if (!this.maw) this.wideT = 0; } if (open !== jaw > 0) this.holdT = 0; if (this.maw !== jaw) this.rig.gape?.(this.maw); this.holdT = (this.holdT || 0) - dt; if (!(this.holdT > 0)) { this.holdT = s.n === 'carried' || s.n === 'pulled' || s.n === 'land' || s.n === 'strike' || s.n === 'trip' || ZOOMING.includes(s.n) ? 1 / 30 : ['joyhop', 'crab', 'bat', 'bunny'].includes(s.n) ? 1 / 16 : STILL.includes(s.n) || s.n === 'flop' ? 1 / 7 : 1 / 12; this.frame(); }
    const k = coatOf(c); this.rig.setDirt(clamp((c.dirt - 1.9) / 3.4 * .85, 0, .85)); this.rig.setRough(k >= 3 ? 1 : 0); this.rig.setWet(clamp(this.wet * 1.7, 0, 1)); if (k === 0 && Math.random() < dt * .7) w.fx('shine', this); if (k === 4 && Math.random() < dt * 1.4) w.fx('fly', this); if (this.wet && Math.random() < dt * 3) w.fx('drip', this); if (c.ill && Math.random() < dt * .4) w.fx('sick', this);
  }
  /* one sprite frame: pose and place held until the next, turned in 16 directions, standing on whole pixels */
  frame() {
    const turn = Math.PI / 8, w = this.world; if (this.dirYaw == null || Math.abs(angle(this.dirYaw, this.yaw)) > turn * .62) this.dirYaw = Math.round(this.yaw / turn) * turn; w.tape?.cat(this);
    if (!this.rig.stub) poseCat(this.rig, { P: this.shown, x: this.x, y: this.y + (this.hopY || 0), z: this.z, yaw: this.dirYaw, puff: this.puff }, this, w.time, g => w.snap(g));
  }
  meow() { this.mouthT = .55; this.wideT = .55; this.world.fx('note', this); if (this.world.shown === this.r) this.world.sound('meow', this.voice * rnd(.94, 1.08), BREEDS[this.save.breed].voice); this.world.noise(this, .3); }
}

/* ---------- ideas: each returns a list of steps, or nothing when it can't be done right now ---------- */
/* who loves warmth: bare and thin coats, and cats that are lazy or cuddly */
const WARM_BREEDS = ['sphynx', 'lykoi', 'siamese', 'devon', 'cornish', 'selkirk'], lovesWarm = c => WARM_BREEDS.includes(c.save.breed) || c.has('lazy') || c.has('cuddly');
/* the four sides of a kotatsu: a cat crawls in there, turns round inside and lies with its head out */
const warmSides = (f, r) => [0, 1, 2, 3].map(i => { const a = f.turn * Math.PI / 4 + i * Math.PI / 2, p = placeOf3(f), at = d => ({ x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }); return { key: f.id + 'k' + i, a: at(1.12), m: at(.12), b: at(.52), yaw: a, f }; }).filter(s => openAt(r, ...sqAt(r, s.a.x, s.a.z)));
const inWarmth = c => c.spot != null && (String(c.spot).includes('k') || itemsIn(c.r).some(f => f.id === c.spot && USES[f.kind]?.warm && !f.off));
const warmRest = c => lovesWarm(c) ? [{ n: 'loaf', d: rnd(6, 10) }, sleepStep(c), { n: 'yawn', d: 1.8 }, { n: 'purr', d: 5, p: 'loaf' }, sleepStep(c)] : [{ n: 'loaf', d: rnd(6, 10) }, sleepStep(c)];
const sleepStep = c => { const deep = Math.random() > c.mood.wake; return { n: 'sleep', d: rnd(18, 38) * (deep ? 1.6 : 1), deep, p: Math.random() < (deep ? .45 : .12) ? 'splat' : 'sleep' }; };
// Approach with a cheek slightly off centre. The partner turns side-on to offer a shoulder.
function scentReady(a) {
  return !a.gone && !a.wary && !a.sad && !a.busy && !a.asleep && !a.why && !a.hold &&
    !a.save.need && !a.loot && a.spot == null && a.goal == null && !(a.fingerT > a.world.time) &&
    !(a.scentUntil > a.world.time) && ['sit','loaf','go','stretch','groom','yawn','meow','purr','face','peer'].includes(a.step?.n);
}
function scentPlan(a, target, partner, offered) {
  const w = a.world, room = a.r, end = w.time + 11;
  const angleTo = Math.atan2(target.x - a.x, target.z - a.z);
  const size = a.rig?.group?.scale.x || 1;
  const reach = .41 * size + (partner ? .19 * (partner.rig?.group?.scale.x || 1) : 0);
  const point = { x: target.x - Math.sin(angleTo)*reach, z: target.z - Math.cos(angleTo)*reach };
  if (!openAt(room,...sqAt(room,point.x,point.z)) || !route(room,a,point) || route(room,point,target)?.length !== 1) return null;
  const side = Math.random() < .5 ? -1 : 1;
  const live = () => w.time < end && a.r === room && !a.gone && !a.sad && !a.save.need &&
    (partner ? partner.r === room && !partner.gone && !partner.sad && !partner.save.need &&
      partner.step?.scent === live && Math.hypot(partner.x-target.x,partner.z-target.z)<.14 : offered());
  if (partner) {
    partner.start([{ n:'offerCheek', scent:live, other:a, yaw:angleTo + side*Math.PI/2, side }], 'friend');
    a.why = 'friend';
  }
  return [
    { n:'go', ...point, room, r:.055, scent:live, partner },
    { n:'face', at:target, scent:live },
    { n:'scentRub', scent:live, partner, side, point, d:2.35 }
  ];
}
function scentFriend(a) {
  if (a.wary || a.sad || a.spot != null || a.save.need || a.hold || a.loot || a.scentUntil > a.world.time) return null;
  const friends = a.others(4).filter(o => scentReady(o) && palOf(a.save,o.save) >= 0);
  if (!friends.length) return null;
  const o = weighted(friends, b => 1 + palOf(a.save,b.save)/5 + (b.save.id === a.save.mate ? 8 : 0));
  return scentPlan(a, {x:o.x,z:o.z}, o);
}
// Track actual sleeping time by furniture instance, including interrupted naps.
function rememberBed(a, bed, dt) {
  const c = a.save, times = c.bedSeconds ||= {}, id = bed.id;
  times[id] = (times[id] || 0) + dt;
  if (times[id] < 60 || c.favouriteBed === id) return;
  if (G.house.items.some(f => f.id === c.favouriteBed) && times[id] < (times[c.favouriteBed] || 0) + 30) return;
  c.favouriteBed = id;
  a.world.fx('heart',a);
  a.world.told(`${a.name} has claimed the ${FURN[bed.kind].n.toLowerCase()} as a favourite bed.`);
}
const IDEAS = {
  scoot(c,w) {
    const turn = [0,1.57,-1.57,Math.PI].find(t => {
      const yaw = c.yaw+t, clear = d => {
        const x = c.x + Math.sin(yaw)*d, z = c.z + Math.cos(yaw)*d;
        return openAt(c.r,...sqAt(c.r,x,z)) && onFloor(c.r,x,z,.17);
      };
      return clear(.45) && clear(.9) && clear(1.35);
    });
    if (turn == null) return null;
    c.scootAfter = w.time + 150;
    return [{ n:'face', yaw:c.yaw+turn }, { n:'sit', d:.6 }, { n:'scoot', d:2.6 }, { n:'groom', d:3 }];
  },
  pile(c,w) {
    const options = c.others(5).filter(o => o.asleep && !o.wary && !o.sad && o.y < .75 &&
      (o.step.depth || 1) < 3 && o.step.d-o.t > 7 && palOf(c.save,o.save) >= 0 && c.free('cat'+o.save.id));
    if (!options.length || c.spot != null) return null;
    const o = some(options.filter(o => o.step.n === 'napon')) || some(options);
    return SCENES.heap.act(c,w,o);
  },
  scent: scentFriend,
  sit: () => [{ n: 'sit', d: rnd(4, 9) }], loaf: () => [{ n: 'loaf', d: rnd(7, 15) }], groom: () => [{ n: 'groom', d: rnd(4, 8) }], stretch: () => [{ n: 'stretch', d: 3 }], itch: () => [{ n: 'itch', d: rnd(1.4, 2.6) }, { n: 'sit', d: 2 }], yawn: () => [{ n: 'yawn', d: 1.8 }, { n: 'loaf', d: rnd(4, 8) }], shake: c => c.spot != null ? null : [{ n: 'shake' }],
  sleep: c => [{ n: 'loaf', d: 2.5 }, sleepStep(c), { n: 'yawn', d: 1.8 }, { n: 'stretch', d: 2.6, claw: 40 }], purr: () => [{ n: 'purr', d: rnd(5, 9) }], flop: c => c.spot != null ? null : [{ n: 'flop', d: rnd(5, 9) }], duck: c => c.spot != null ? null : [{ n: 'duck', d: rnd(2, 4) }],
  roll: c => c.spot != null ? null : [{ n: 'flop', d: 1 }, { n: 'roll', d: rnd(3.4, 5.5), dir: Math.random() < .5 ? 1 : -1, k: 1 + Math.floor(Math.random() * 2) }, { n: some(['flop', 'sit', 'groom']), d: rnd(2, 5) }],
  belly: (c, w) => c.spot != null || w.shown !== c.r ? null : [{ n: 'go', ...w.front(c), r: .25 }, { n: 'face', yaw: YAW_TO_YOU - 1.2 }, { n: 'belly', d: rnd(5, 9) }],
  meow: () => [{ n: 'face', yaw: YAW_TO_YOU }, { n: 'meow', d: rnd(1.6, 3) }, { n: 'sit', d: 2 }], wander: c => [{ n: 'go', ...freeSpot(c.r), r: .2 }, { n: 'sit', d: rnd(2, 5) }],
  follow: (c, w) => [{ n: 'go', ...w.front(c), r: .25 }, { n: 'face', yaw: YAW_TO_YOU }, { n: 'sit', d: rnd(4, 8), look: 1 }],
  beg: (c, w) => { w.told(`${c.name} wants your attention`, 40); return [{ n: 'go', ...w.front(c), r: .25, run: Math.random() < .4 }, { n: 'face', yaw: YAW_TO_YOU }, { n: 'beg', d: rnd(3.5, 5) }, { n: 'sit', d: 2, look: 1 }, ...(c.has('chatty') || Math.random() < .3 ? [{ n: 'meow', d: 2 }] : [])]; },
  ignore: c => [{ n: 'go', ...freeSpot(c.r), r: .2 }, { n: 'face', yaw: YAW_TO_YOU + Math.PI + rnd(-.3, .3) }, { n: 'sit', d: rnd(6, 11), turned: 1 }],
  /* zoom and dash: zoomies.js */
  circles: c => c.spot != null ? null : [{ n: 'go', ...roomy(c), r: .2 }, { n: 'circles', d: rnd(3, 6), R: rnd(.6, .85), dir: Math.random() < .5 ? 1 : -1 }, { n: 'flop', d: rnd(2, 4) }],
  tail: c => c.spot != null ? null : [{ n: 'go', ...roomy(c), r: .2 }, { n: 'tail', d: rnd(2.4, 4), dir: Math.random() < .5 ? 1 : -1 }, { n: 'sit', d: 1.5 }, ...(c.mood.silly ? [{ n: 'tail', d: 2, dir: -1 }, { n: 'bonk' }] : [])],
  bump: (c, w, f1) => { const f = f1 || some(itemsIn(c.r).filter(q => !FURN[q.kind].flat)); if (!f) return null; const q = c.upTo(f, []); return q && [{ ...q[0], run: 1 }, q[1], { n: 'bonk', hit: () => { w.jolt(f); w.told(`${c.name} walked into the ${FURN[f.kind].n.toLowerCase()}`, 50); w.fun('bump', c, { i: f.id, f: baseOf(f.kind) }); } }, { n: 'groom', d: rnd(3, 5) }]; },
  spill: (c, w) => { if (G.mess.length > 2 || w.time < (w.spillAt || 60)) return null; const h = some(holders().filter(q => q.load?.n > .3 && !q.steady && (q.f.room || 0) === c.r)); if (!h) return null; const p = bowlAt(h), b = beside(c.r, p.x, p.z, c); return b && [{ n: 'go', ...b, r: .1 }, { n: 'face', at: p }, { n: 'swat', at: p, d: 3.2, onHit: i => { if (i === 2 && spillFood(h, c.save)) { w.spillAt = w.time + 400; w.messChanged(); w.sound(h.k === 'food' ? 'crunch' : 'splash'); w.noise(c, .6); w.told(`${c.name} tipped the ${h.k === 'food' ? 'food' : 'water'} over`); } } }, { n: 'peer', d: 2 }, { n: 'go', ...freeSpot(c.r), r: .3, run: 1 }]; },
  sneeze: () => [{ n: 'sneeze' }, { n: 'groom', d: 2 }], stare: (c, w) => { w.told(`${c.name} is staring at a wall`, 60); const [x, z] = Math.random() < .5 ? [toX(c.r, .5), rnd(-1, 1)] : [rnd(-1, 1), toZ(c.r, .5)], b = beside(c.r, x, z); return b && [{ n: 'go', ...b, r: .2 }, { n: 'face', at: { x: x - .5, z: z - .5 } }, { n: 'stare', d: rnd(6, 11), done: () => w.fun('stare', c) }]; },
  knead: c => { const f = some(c.uses('nap').filter(q => q.kind !== 'sheet')); return f ? c.onto(f, USES[f.kind].nap, [{ n: 'knead', d: rnd(5, 8) }, { n: 'purr', d: 4 }]) : [{ n: 'knead', d: rnd(4, 6) }]; },
  nap: c => { const l = c.uses('nap'), f = l.length && weighted(l, q => (USES[q.kind].best ? 3 : 1) * picked(q) * (c.save.favouriteBed === q.id ? 8 : 1)); return f && c.onto(f, USES[f.kind].nap, [{ n: 'loaf', d: 3, done: () => c.liked(f) }, sleepStep(c), { n: 'yawn', d: 1.8 }]); },
  perch: c => { const l = c.uses('perch'), f = l.length && weighted(l, picked); return f && c.onto(f, USES[f.kind].perch, [{ n: 'loaf', d: rnd(6, 12), done: () => c.liked(f) }, ...(Math.random() < .5 ? [sleepStep(c)] : [{ n: 'watch2', d: 6 }])]); },
  /* nature calls: into the box and dig, or, for a cat that has not learnt it yet, somewhere on the floor */
  potty: (c, w) => {
    const n = c.save.need, dig = { n: 'dig', d: 1.5 }, squat = { n: 'squat', k: n.k, d: n.k === 'poo' ? 4 : 2.8 }; if (!n.out) { const f = c.uses('wc').sort((a, b) => a.use / litterMax(a) - b.use / litterMax(b) || levelIs(b.kind) - levelIs(a.kind))[0]; return f && c.onto(f, USES[f.kind].wc, [dig, { ...squat, f }, dig, { n: 'down' }, ...(n.k === 'poo' && Math.random() < .4 ? [{ n: 'go', ...freeSpot(c.r), r: .3, run: 1 }] : []), { n: 'sit', d: 2 }]); }
    const old = G.spots.find(s => s.dry && openAt(c.r, Math.floor(s.x), Math.floor(s.z))), p = old ? { x: toX(c.r, old.x), z: toZ(c.r, old.z) } : freeSpot(c.r, keepIn(c.r, c.x + rnd(-2, 2), c.z + rnd(-2, 2)), .6); return [{ n: 'go', ...p, r: .15 }, { n: 'peer', d: 1.4 }, { ...squat, old }, ...c.away(p), { n: 'groom', d: 4 }];
  },
  box: c => { const f = some(c.uses('box')); return f && c.onto(f, USES[f.kind].box, [{ n: 'sit', d: rnd(3, 6) }, { n: 'loaf', d: rnd(8, 16) }]); },
  scratch: (c, w) => { const l = c.uses('scratch'), f = l.length && weighted(l, picked); if (f) return c.upTo(f, [{ n: 'scratch', d: rnd(3.4, 5), done: () => c.liked(f, .5) }, { n: 'stretch', d: 2.4 }], .08); const r = some(itemsIn(c.r).filter(q => USES[q.kind]?.rug || q.kind === 'sheet')); if (!r) return [{ n: 'rugscratch', d: 3 }]; const p = placeOf3(r); return [{ n: 'go', x: p.x + rnd(-.6, .6), z: p.z + rnd(-.4, .4), r: .2 }, { n: 'rugscratch', d: rnd(3, 5) }]; },
  hunt: (c, w) => { const t = some(w.toys(c)); return t && c.chase(t).concat(Math.random() < .5 ? [{ n: 'chasemore', item: t }] : []); },
  knock: (c, w, b1) => { const b = b1 || some(w.loose(c)); if (!b) return null; const s = beside(c.r, b.p.x, b.p.z, c); if (!s) return null; if (b.p.y < .3) return [{ n: 'go', ...s, r: .1 }, { n: 'face', at: b.p }, { n: 'swat', item: b, d: 3.2 }, { n: 'sit', d: 2 }]; return [{ n: 'go', ...s, r: .1 }, { n: 'jump', to: { x: lerp(s.x, b.p.x, .45), y: b.p.y - b.h.y, z: lerp(s.z, b.p.z, .45), yaw: Math.atan2(b.p.x - s.x, b.p.z - s.z) }, f: 'top' + b.name }, { n: 'swat', item: b, d: 3.2 }, { n: 'peer', d: 2.2 }, { n: 'sit', d: rnd(3, 6), look: 1 }]; },
  gift: (c, w) => { if (c.wary || c.r !== 0 || G.gifts?.length > 1 || w.time < (w.giftAt || 90) || w.shown !== 0 || HOME.mode !== 'home' || w.easy) return null; w.giftAt = w.time + 900; const door = { x: toX(0, DOOR.x), z: toZ(0, mainNow().d - .5) }; return [{ n: 'go', ...door, r: .2 }, { n: 'face', yaw: 0 }, { n: 'out', d: rnd(9, 15), back: a => { a.x = door.x; a.z = door.z; a.yaw = Math.PI; w.takeGift(a); } }, { n: 'go', ...w.front(c), r: .15, gift: 1 }, { n: 'face', yaw: YAW_TO_YOU }, { n: 'offer' }, { n: 'sit', d: 5, look: 1 }]; },
  stalk: (c, w) => { const o = some(c.others(4).filter(q => q.spot == null && !q.busy && !q.asleep && !q.wary)); if (!o || c.spot != null || c.wary) return null; const a = Math.atan2(o.x - c.x, o.z - c.z), d = Math.hypot(o.x - c.x, o.z - c.z); return [{ n: 'go', x: o.x - Math.sin(a) * Math.min(d, 1.1), z: o.z - Math.cos(a) * Math.min(d, 1.1), r: .15, low: 1 }, { n: 'face', at: o }, c.attack({ style: 'pounce', at: { x: o.x, z: o.z }, onHit: () => { if (Math.hypot(o.x - c.x, o.z - c.z) < .8) w.ambush(c, o); } }), { n: 'sit', d: 2 }]; },
  /* warm pieces. A cat that loves warmth pushes another one off when all are taken */
  warm: (c, w) => {
    const all = itemsIn(c.r).filter(f => USES[f.kind]?.warm && !f.off), go = f => c.onto(f, USES[f.kind].nap, [{ n: 'loaf', d: 3, done: () => c.liked(f) }, ...warmRest(c)]), l = all.filter(f => USES[f.kind].nap && c.free(f.id)), K = all.filter(f => USES[f.kind].under).flatMap(f => warmSides(f, c.r)).filter(s => c.free(s.key)), pickd1 = some([...l, ...K]);
    if (pickd1) { if (!pickd1.key) return go(pickd1); const s = pickd1; c.goal = s.key; return [{ n: 'go', ...s.a, r: .1 }, { n: 'face', yaw: s.yaw + Math.PI }, { n: 'crawl', s }, ...warmRest(c)]; }
    if (!lovesWarm(c) || c.spot != null) return null; const f = some(all.filter(f => USES[f.kind].nap)), o = f && w.cats.find(q => q !== c && q.spot === f.id && !q.busy && !lovesWarm(q) && q.why !== 'held'); if (!o) return null; const b = beside(c.r, o.x, o.z, c); if (!b) return null;
    return [{ n: 'go', ...b, r: .12 }, { n: 'face', at: o }, { n: 'swat', at: { x: o.x, z: o.z }, d: 1.2, done: () => { if (o.spot === f.id && !o.busy) { o.goal = null; o.start([{ n: 'down' }, ...o.away(c)], 'pushed'); befriend(c.save, o.save, -1); w.told(`${c.name} pushed ${o.name} off the ${FURN[f.kind].n.toLowerCase()}`, 60); } } }, { n: 'sit', d: 1.8 }, ...(c.onto(f, USES[f.kind].nap, warmRest(c)) || [])];
  },
  /* the sun on the floor: cats lie right in it */
  patch: (c, w) => { const l = sunSpots(c.r).filter(p => !w.cats.some(o => o !== c && (Math.hypot(o.x - p.x, o.z - p.z) < .55 || o.sunAt && o.why === c.why && Math.hypot(o.sunAt.x - p.x, o.sunAt.z - p.z) < .5))), p = some(l); if (!p) return null; c.sunAt = p; return [{ n: 'go', x: p.x, z: p.z, r: .1 }, { n: 'face', yaw: YAW_TO_YOU + rnd(-1.2, 1.2) }, { n: 'loaf', d: rnd(2, 4), done: () => w.told(`${c.name} lies in the sun`, 150) }, { n: 'sun', d: lovesWarm(c) ? rnd(40, 70) : rnd(18, 34) }, { n: 'yawn', d: 1.8 }]; },
  /* the windowsill: warm by day, and a good lookout at night */
  sun: (c, w) => { if (c.spot == null && Math.random() < .65) { const q = IDEAS.patch(c, w); if (q) return q; }  const f = some(c.uses('sun')), h = w.hour(); if (!f) return null; if (h < 7 || h >= 19) return c.onto(f, USES.sill.perch, [{ n: 'watch2', d: rnd(8, 14), chat: Math.random() < .3 }, { n: 'loaf', d: rnd(6, 10) }]); return c.onto(f, USES.sill.perch, [{ n: 'loaf', d: 2, done: () => w.told(`${c.name} is sunbathing on the windowsill`, 120) }, { n: 'sun', sit: 1, d: rnd(16, 30) }, { n: 'yawn', d: 1.8 }]); },
  yard: (c, w) => { const Y = houseNow().yard; if (!Y || c.spot != null) return null; const p = { x: toX(c.r, Y[0] + 1 + Math.random() * (Y[2] - 2)), z: toZ(c.r, Y[1] + .7 + Math.random() * (Y[3] - 1.4)) }; if (!openAt(c.r, ...sqAt(c.r, p.x, p.z))) return null; const day = w.hour() > 6 && w.hour() < 19; return [{ n: 'go', ...p, r: .2 }, ...some([[{ n: 'face', yaw: rnd(-.6, .6) }, { n: 'watch2', d: rnd(6, 12), chat: 1 }], [{ n: 'roll', d: 4, dir: 1, k: 1 }, { n: 'flop', d: rnd(5, 9) }], [{ n: day ? 'sun' : 'loaf', d: rnd(12, 22) }]])]; },
  bat: (c, w) => { if (c.spot != null) return null; const l = w.toys(c), t = l.find(b => b.kind === c.save.favouritePlush && Math.random() < .7) || l.find(b => b.kind === 'mouse' && Math.random() < .7) || some(l.filter(b => !['feather', 'kicker'].includes(b.kind))); if (!t) return null; const [a, , ] = c.chase(t); return [{ ...a, run: 0 }, { n: 'face', at: t.p }, { n: 'bat', item: t, d: rnd(3.5, 6.5) }, ...(Math.random() < .5 ? [{ n: 'chasemore', item: t }] : [{ n: 'sit', d: 2 }])]; },
  bunny: (c, w) => { if (c.spot != null) return null; const t = some(w.toys(c).filter(b => b.kind !== 'treatball')); if (!t) return null; const [a] = c.chase(t); return [a, { n: 'face', at: t.p }, { n: 'swat', at: t.p, d: .7 }, { n: 'bunny', item: t, d: rnd(4, 7) }, { n: 'flop', d: 3 }]; },
  toss: (c, w) => { if (c.spot != null) return null; const t = some(w.toys(c).filter(b => TOYS[b.kind]?.plush || ['mouse', 'feather', 'yarn'].includes(b.kind))); if (!t) return null; const [a] = c.chase(t); return [a, { n: 'face', at: t.p }, { n: 'toss', item: t }, { n: 'chasemore', item: t }]; },
  joyhop: (c, w) => { if (c.spot != null || c.sad || c.save.love < 45) return null; w.told(`${c.name} is having the best day`, 90); return [{ n: 'face', yaw: YAW_TO_YOU }, { n: 'joyhop', d: rnd(3, 4.6) }, { n: 'sit', d: 2, look: 1 }]; },
  vibe: c => c.sad ? null : [{ n: 'face', yaw: YAW_TO_YOU }, { n: 'vibe', d: rnd(4, 8) }],
  crab: (c, w) => { if (c.spot != null) return null; const o = some(c.others(3)); return [{ n: 'go', ...roomy(c), r: .2 }, ...(o ? [{ n: 'face', at: o }] : []), { n: 'crab', d: rnd(1.6, 2.8), dir: Math.random() < .5 ? 1 : -1 }, { n: 'go', ...freeSpot(c.r), r: .3, run: 1 }]; },
  window: c => { const W = some(houseNow().wins), b = W.left ? beside(c.r, toX(c.r, .4), toZ(c.r, W.at) + rnd(-.4, .4), c) : beside(c.r, toX(c.r, W.at) + rnd(-.4, .4), toZ(c.r, .4), c); return b && [{ n: 'go', ...b, r: .15 }, { n: 'face', yaw: W.left ? -Math.PI / 2 : Math.PI }, { n: 'watch2', d: rnd(6, 12), chat: Math.random() < .4 }]; },
  watch: (c, w) => { const f = some([...c.uses('watch'), ...c.uses('dip')]); if (!f) return IDEAS.window(c, w); const p = placeOf3(f), t = f.turn * Math.PI / 4, far = f.kind.startsWith('tv') ? 1.4 : .8, b = beside(c.r, p.x + Math.sin(t) * far, p.z + Math.cos(t) * far); return b && [{ n: 'go', x: b.x + rnd(-.2, .2), z: b.z + rnd(-.2, .2), r: .25 }, { n: 'face', at: p }, { n: 'watch2', d: rnd(8, 16) }]; },
  use: (c, w) => {
    const f = some(itemsIn(c.r).filter(q => { const u = USES[q.kind]; return u && ((u.dip || u.dig) && q.on == null || u.bask || u.tunnel) && c.free(q.id); }).flatMap(q => Array(Math.round(picked(q))).fill(q))); if (!f) return null; const u = USES[f.kind], p = placeOf3(f), naughty = c.has('mischievous') || c.has('curious'), mess = () => { if (G.mess.length < 3 && Math.random() < (naughty ? .5 : .15) && w.time > (w.messAt || 45)) { w.messAt = w.time + 200; if (makeMess(f, c.save)) { w.messChanged(); w.told(`${c.name} made a mess of the ${FURN[f.kind].n.toLowerCase()}`); } } };
    if (u.dig) return c.upTo(f, [{ n: 'dig', d: rnd(2, 4), done: mess }, { n: 'sit', d: 3 }]); if (u.dip) { if (u.fall && Math.random() < (c.has('clumsy') || c.has('curious') ? .3 : .08)) return c.upTo(f, [{ n: 'peer', d: 2 }, { n: 'fall', at: { ...p, y: .85 }, hit: () => { if (!w.replay) logIt('fun', c.save, G.last, { m:'tankFall', i:f.id, f:f.kind });
      w.told(`${c.name} fell into the fish tank. The fish are fine`); mess(); w.noise(c, .7); } }, { n: 'shake' }, { n: 'groom', d: 9 }]); return c.upTo(f, [{ n: 'watch2', d: 3 }, { n: 'dip', d: rnd(3, 5), done: mess }, { n: 'groom', d: 3 }]); }
    if (u.bask) return c.upTo(f, [{ n: 'loaf', d: rnd(6, 10) }, sleepStep(c)], .2); if (u.tunnel) { const t = f.turn * Math.PI / 4, a = { x: p.x - Math.cos(t) * 1.05, z: p.z + Math.sin(t) * 1.05 }, b = { x: p.x + Math.cos(t) * 1.05, z: p.z - Math.sin(t) * 1.05 }; if (!openAt(c.r, ...sqAt(c.r, a.x, a.z)) || !openAt(c.r, ...sqAt(c.r, b.x, b.z))) return null; c.goal = f.id; return [{ n: 'go', ...a, r: .1, run: 1 }, { n: 'tunnel', a, b, ...(u.see && Math.random() < .7 ? { wait: rnd(4, 9) } : {}) }, { n: 'startle', done: () => c.liked(f) }, { n: 'go', ...freeSpot(c.r), r: .3, run: 1 }]; }
  },
  /* friends sleep in a heap, wash each other and play. Two cats that don't get on keep out of each other's way */
  friend: (c, w) => {
    const l = c.others(9).filter(o => o.spot == null && !o.busy && !o.why && !o.wary && palOf(c.save, o.save) > -5); if (!l.length || c.spot != null) return null; const o = weighted(l, q => (1 + Math.max(0, palOf(c.save, q.save)) / 10) * (q.save.id === c.save.mate ? 12 : 1)), pal = palOf(c.save, o.save), a = Math.atan2(c.x - o.x, c.z - o.z), by = d => ({ x: o.x + Math.sin(a) * d, z: o.z + Math.cos(a) * d }); const like = n => () => { befriend(c.save, o.save, n); };
    if (o.asleep || o.step?.n === 'loaf') return pal > 8 || c.has('cuddly') || c.has('motherly') ? [{ n: 'go', ...by(.42), r: .1 }, { n: 'face', at: o }, ...(Math.random() < .6 ? [{ n: 'lick', d: 3, done: like(1.5) }] : []), { n: 'loaf', d: 2 }, sleepStep(c)].map(s => s) : null;
    if (c.has('motherly') || Math.random() < .4) { o.start([{ n: 'sit', d: 6 }], 'friend'); c.why = 'friend'; return [{ n: 'go', ...by(.5), r: .1 }, { n: 'face', at: o }, { n: 'lick', d: rnd(3, 5), done: like(2) }, { n: 'sit', d: 2 }]; }
    if (Math.random() < .5) return scentFriend(c); // or a chase, each taking a turn to run
    const run = Array.from({ length: 3 }, () => freeSpot(c.r)); o.start([{ n: 'startle' }, ...run.map(p => ({ n: 'go', ...p, r: .35, run: 1 })), { n: 'flop', d: 3 }], 'play'); w.told(`${c.name} is chasing ${o.name}`, 60); return [{ n: 'go', ...by(.6), r: .2, run: 1 }, ...run.map(p => ({ n: 'go', x: p.x, z: p.z, r: .8, run: 1, done: like(1) })), { n: 'sit', d: 3 }];
  }
};
const roomy = c => { const g = grid(c.r); for (let n = 0; n < 20; n++) { const p = freeSpot(c.r), [i, j] = sqAt(c.r, p.x, p.z); let ok = 1; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!openAt(c.r, i + a, j + b)) ok = 0; if (ok) return p; } return freeSpot(c.r); };

/* ---------- scuffles ----------
   One cat walks up, both arch and hiss, then either somebody backs down or paws and fur fly for a few seconds. No harm done, and a touch on either cat ends it. */
function scuffles(world) {
  let now = null, wait = 14; const calmly = c => c.r === world.shown && c.spot == null && !c.busy && !c.sad && !c.why && !c.gone && ['sit', 'loaf', 'groom', 'go', 'stretch', 'meow'].includes(c.step?.n) && !String(c.goal || '').startsWith('bowl');
  const temperOf = c => c.mood.picks * (c.save.extra?.id === 'calm' ? .2 : 1) * (vented(c.save) ? .25 : 1) * (coatOf(c.save) > 2 ? 1.4 : 1);
  function finish(how) {
    const { a, b, phase } = now, mine = [a, b].filter(c => c.why === 'spat'); now = null; if (how === 'broken' && phase !== 'walk') logIt('fight', a.save, G.last, { o: b.save.id, how }); for (const c of [a, b]) c.peace = rnd(170, 330) / Math.max(.6, c.mood.picks || .6); if (how === 'broken') { mine.forEach(c => c.start(c.away(c === a ? b : a))); return; }
    const w = how === 'yield' ? a : Math.random() < a.mood.stands / (a.mood.stands + b.mood.stands + .01) ? a : b, l = w === a ? b : a; logIt('fight', w.save, G.last, { o: l.save.id, how }); befriend(a.save, b.save, (how === 'yield' ? -3 : -7) * (a.save.edgy || b.save.edgy ? .4 : 1)); /* nobody holds much of a grudge against a new cat */ if (mine.includes(l)) l.start(l.away(w, !l.has('lazy'))); if (mine.includes(w)) w.start([{ n: 'sit', d: 2 }, { n: 'groom', d: rnd(3, 6) }]); world.told(how === 'yield' ? `${l.name} backed down` : `${w.name} won that one. No harm done`);
  }
  const hiss = c => { c.mouthT = .7; world.sound('hiss'); world.fx('hiss', c); };
  const api = {
    get now() { return now; }, stop(c) { if (!now || c !== now.a && c !== now.b || now.phase === 'walk') return false; world.told(`You split up ${now.a.name} and ${now.b.name}`); finish('broken'); return true; },
    begin(a, b, wait = 0) { now = { a, b, t: 0, phase: 'walk', k: 0, wait }; a.goal = b.goal = null; const q = Math.atan2(a.x - b.x, a.z - b.z); a.start([{ n: 'go', x: b.x + Math.sin(q) * .85, z: b.z + Math.cos(q) * .85, r: .1 }, { n: 'glare', at: b, d: 99 }], 'spat'); },
    tick(dt) {
      if (!now) { if ((wait -= dt) > 0 || world.tool === 'play') return; wait = rnd(4, 9); const here = world.cats.filter(calmly), a = here.find(c => c.peace < 0 && temperOf(c) > 0 && Math.random() < temperOf(c) * .7); if (!a) return; const pool = here.filter(c => c !== a && c.peace < 60 && palOf(a.save, c.save) < 30 && a.save.mate !== c.save.id && Math.random() < .15 + c.mood.stands + (palOf(a.save, c.save) < -10 ? .4 : 0)); if (!pool.length) return; wait = 40 + world.cats.length * 2; return api.begin(a, some(pool)); }
      const { a, b } = now; now.t += dt; if (a.why !== 'spat' || now.phase !== 'walk' && b.why !== 'spat' || a.r !== b.r || b.spot != null || world.tool === 'play' && !world.dot) { finish('broken'); return; } const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (now.phase === 'walk') { if (now.t > 10 || b.busy && now.t > now.wait) { a.start([{ n: 'sit', d: 3 }]); now = null; return; } if (d < 1.15 && a.step.n !== 'go') { now.phase = 'warn'; now.t = 0; const meek = b.mood.stands === 0; b.start([{ n: 'glare', at: a, d: 99, calm: meek }], 'spat'); world.told(`${a.name} and ${b.name} are squaring up. Touch one to split them up`); } }
      else if (now.phase === 'warn') { if (now.k === 0 && now.t > .5) { now.k = 1; hiss(a); } if (now.k === 1 && now.t > 1.5) { now.k = 2; if (b.mood.stands) hiss(b); else world.sound('growl'); } if (now.t > 2.8) { if (Math.random() > b.mood.stands) return finish('yield'); now.phase = 'fight'; now.t = 0; now.k = 0; now.rounds = 3 + Math.floor(Math.random() * 3); } }
      else { const c = now.k % 2 ? b : a, o = c === a ? b : a; if (Math.random() < dt * 5) { world.fx('puff', a); world.fx('fur', b); }
        if (now.k < now.rounds) { if (now.t > now.k * .85) { now.k++; c.start([c.attack({ onHit: () => { if (!now) return; o.flinch = .22; world.sound('swish'); world.fx('fur', o); world.fx('fur', o); if (Math.random() < .35) world.sound('meow', c.voice * .7, BREEDS[c.save.breed].voice); } }), { n: 'glare', at: o, d: 99 }], 'spat'); } } else if (now.t > now.rounds * .85 + 1.1) finish('fought'); }
    }
  }; return api;
}
