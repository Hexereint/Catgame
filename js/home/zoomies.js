/* zoomies.js: a cat races through the whole house for no reason at all.
   It scrambles on the spot, shoots off, drifts through the corners, clears other cats with a leap, uses the sofa as a springboard and kicks off from walls, and ends in a slide.
   A run is one smooth line around the furniture, worked out when it starts, so even at full speed nobody goes through anything. */
const DASH = { up: 20, brake: 24, grip: 30, slow: 1.7, bit: .06 };
/* full speed, about three times a normal run. Breeds with good speed are faster (what a cat learned for the hunt does not count), kittens have short legs, and old cats take it easier */
const zoomSpeed = c => (4.7 + .42 * clamp((c.save.ped || BREED_LIST[c.save.breed].st || [])[3] ?? 3, 1, 5)) * (c.baby ? .85 : c.save.age >= 20 ? .75 : 1) * (c.has('lazy') ? .88 : 1);
/* the speed a cat brings along from the step before */
const carried = c => c.world.time - (c.zAt ?? -9) < .2 ? c.zv || 0 : 0, keepUp = (c, v) => { c.zv = v; c.zAt = c.world.time; };
const heightAt = (c, x, z) => c.world.tallAt().get(sqAt(c.r, x, z) + '') || 0;

/* one line through all the places, with round corners where there is room for them. Each point knows how fast the cat can be there */
function dashLine(c, via, v0, v1) {
  const pts = [{ x: c.x, z: c.z }]; for (const p of via) { const l = route(c.r, pts[pts.length - 1], p); if (!l) break; for (const q of l) if (Math.hypot(q.x - pts[pts.length - 1].x, q.z - pts[pts.length - 1].z) > .05) pts.push({ x: q.x, z: q.z }); } if (pts.length < 2) return null;
  const L = [], add = (x, z) => { const o = L[L.length - 1]; if (!o || Math.hypot(o.x - x, o.z - z) > .004) L.push({ x, z }); }, line = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / DASH.bit) || 1; for (let i = 0; i <= n; i++) add(lerp(a.x, b.x, i / n), lerp(a.z, b.z, i / n)); };
  let at = pts[0]; for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1], b = pts[i + 1], A = Math.hypot(p.x - a.x, p.z - a.z), B = Math.hypot(b.x - p.x, b.z - p.z); let done = 0;
    for (const cut of [.9, .6, .38, .2]) { const u = Math.min(cut, A * .48), w = Math.min(cut, B * .48), s = { x: p.x + (a.x - p.x) / A * u, z: p.z + (a.z - p.z) / A * u }, e = { x: p.x + (b.x - p.x) / B * w, z: p.z + (b.z - p.z) / B * w }, arc = []; for (let k = 0; k <= 12; k++) { const t = k / 12, q = 1 - t; arc.push({ x: q * q * s.x + 2 * q * t * p.x + t * t * e.x, z: q * q * s.z + 2 * q * t * p.z + t * t * e.z }); } if (!arc.every(q => onFloor(c.r, q.x, q.z, .12) && openAt(c.r, ...sqAt(c.r, q.x, q.z)))) continue; line(at, s); for (const q of arc) add(q.x, q.z); at = e; done = 1; break; }
    if (!done) { line(at, p); at = p; }
  }
  line(at, pts[pts.length - 1]); const n = L.length, top = zoomSpeed(c); L[0].d = 0; for (let i = 1; i < n; i++) L[i].d = L[i - 1].d + Math.hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z);
  /* how much the line bends around each point, measured over a stretch of about half a cat */
  const w = 3; for (let i = 0; i < n; i++) { const a = L[Math.max(0, i - w)], p = L[i], b = L[Math.min(n - 1, i + w)], t = p === a || p === b ? 0 : angle(Math.atan2(p.x - a.x, p.z - a.z), Math.atan2(b.x - p.x, b.z - p.z)), len = (b.d - a.d) / 2 || 1; p.k = t / len; p.v = clamp(Math.sqrt(DASH.grip / Math.max(.01, Math.abs(p.k))), DASH.slow, top); }
  L[0].v = Math.min(L[0].v, Math.max(v0, 1.4)); L[n - 1].v = Math.min(L[n - 1].v, v1); for (let i = n - 2; i >= 0; i--) L[i].v = Math.min(L[i].v, Math.sqrt(L[i + 1].v ** 2 + 2 * DASH.brake * (L[i + 1].d - L[i].d))); for (let i = 1; i < n; i++) L[i].v = Math.min(L[i].v, Math.sqrt(L[i - 1].v ** 2 + 2 * DASH.up * (L[i].d - L[i - 1].d)));
  return L;
}
const pointOn = (L, d, s) => { let i = s?.i || 0; while (i < L.length - 2 && L[i + 1].d < d) i++; if (s) s.i = i; const a = L[i], b = L[i + 1], t = clamp((d - a.d) / (b.d - a.d || 1), 0, 1); return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), v: lerp(a.v, b.v, t), k: lerp(a.k, b.k, t), yaw: Math.atan2(b.x - a.x, b.z - a.z) }; };

/* long strides: gathered under the belly, then stretched out flat */
function gallop(ph, k) { const T = gait(ph, true, false), O = pose({}), s = Math.sin(ph * 6.2832); for (const n of ['flz', 'frz', 'hlz', 'hrz']) T[n] = O[n] + (T[n] - O[n]) * (1 + .55 * k); T.pitch *= 1 + .5 * k; T.spine *= 1 + .9 * k; T.hipY -= .03 * k; T.neck = .3; T.head = -.1; T.tail = .2 - s * .25; T.ear = .75; return T; }
/* in the air: lift off, stretch out, front paws down first */
const leaping = k => k < .25 ? POSE.hop : k < .75 ? POSE.leap : pose({ ...POSE.leap, pitch: .3, fly: 0, fry: .02, flz: .3, frz: .24, neck: -.2 });

Object.assign(STEPS, {
  /* the run itself. via: the places to pass, end: the speed at the last one */
  zoom(c, s, dt) {
    const w = c.world, here = w.shown === c.r; if (s.L && s.v !== walkV) { c.plan = []; return [POSE.stand, 12, true]; } // somebody moved the furniture
    if (!s.L) { s.v = walkV; const v0 = carried(c); s.L = dashLine(c, s.via, v0, s.end ?? 2.5); if (!s.L) return [POSE.stand, 12, true]; s.at = 0; s.go = v0 > 1 ? 0 : .34; s.pos = { i: 0 }; s.lead = { i: 0 }; }
    const L = s.L, len = L[L.length - 1].d; if (s.go > 0) { /* the paws are faster than the cat */
      s.go -= dt; c.ph += dt * 5.5; c.yaw += clamp(angle(c.yaw, pointOn(L, .3).yaw), -dt * 16, dt * 16); const T = gallop(c.ph, .6); T.hipY -= .07; T.pitch = .12; if (Math.floor(s.go * 14) !== c.fired) { c.fired = Math.floor(s.go * 14); w.fx('dust', c); if (here && c.fired % 2) w.sound('skitter'); } return [T, 34, false];
    }
    const top = zoomSpeed(c), P = pointOn(L, s.at, s.pos), v = Math.max(P.v, s.hop ? Math.min(top, 3.6) : 1.2); s.at = Math.min(len, s.at + v * dt); const Q = pointOn(L, s.at, s.pos); c.x = Q.x; c.z = Q.z; keepUp(c, v);
    /* the body turns before the line does, so it drifts around a corner */
    const F = pointOn(L, Math.min(len, s.at + .34), s.lead), off = angle(c.yaw, F.yaw); c.yaw += clamp(off, -dt * 15, dt * 15); const slip = Math.abs(angle(c.yaw, Q.yaw)), fast = clamp(v / 5, 0, 1); c.ph += Math.max(v, 3.4) * dt / 1.55;
    if (s.hop) { const k = (s.at - s.hop.d) / s.hop.l; if (k >= 1 || s.at >= len) { s.hop = null; w.fx('puff', c); if (here) w.sound('pat'); } else { c.hopY = Math.sin(k * Math.PI) * s.hop.h; return [leaping(k), 34, false]; } }
    /* somebody is in the way: over the top, and down where the floor is free */
    const inWay = c.others(2.2).filter(o => !o.spot && o.step?.n !== 'carried'), hit = (d, r) => { const p = pointOn(L, d); return inWay.find(o => Math.hypot(o.x - p.x, o.z - p.z) < r); }; let o = null; for (let d = .1; d < .75 && !o; d += .1) if (s.at + d < len) o = hit(s.at + d, .42);
    if (o) { let l = 1.35; while (l < 3.4 && hit(s.at + l, .5)) l += .3; if (s.at + l > len - .1) return [POSE.crouch, 26, true]; s.hop = { d: s.at, l, h: .74 + l * .06 }; o.flinch = .2; if (idle(o) && Math.random() < .3) o.start([{ n: 'startle' }, { n: 'sit', d: 3, look: 1 }]); if (here) w.sound('swish'); }
    const T = gallop(c.ph, fast); c.hopY = Math.max(0, Math.sin(c.ph * 6.2832 * 2 - .6)) * .05 * fast; T.roll = clamp(-Q.k * v * v / 60, -.36, .36); T.bend = clamp(Q.k * .16, -.4, .4); T.side = clamp(-Q.k * .3, -.9, .9);
    if (slip > .35 && v > 1.6 && Math.random() < dt * 26) { w.fx('dust', c); if (here && w.time > (c.skidT || 0)) { c.skidT = w.time + .28; w.sound('scratch'); } } else if (fast > .8 && Math.random() < dt * 5) w.fx('dust', c);
    return [T, 34, s.at >= len - .001];
  },
  /* onto a piece and off again without stopping. s.to is the seat, s.off the floor on the other side */
  vault(c, s) {
    const w = c.world, up = s.up, touch = .1, down = s.down; if (!s.a) { if (!c.free(s.f.id) || Math.hypot(c.x - s.to.x, c.z - s.to.z) > 2) return [POSE.crouch, 26, true]; s.a = [c.x, c.z]; c.spot = s.f.id; w.sound('swish'); } const t = c.t, T3 = up + touch + down;
    if (t < up) { const k = t / up; c.x = lerp(s.a[0], s.to.x, k); c.z = lerp(s.a[1], s.to.z, k); c.y = lerp(0, s.to.y, k) + Math.sin(k * Math.PI) * .26; c.yaw += clamp(angle(c.yaw, Math.atan2(s.to.x - s.a[0], s.to.z - s.a[1])), -.4, .4); keepUp(c, 3.5); return [leaping(k), 34, false]; }
    if (!c.fired) { c.fired = 1; w.sound('thud'); w.jolt(s.f); w.fx('puff', c); } const a = Math.atan2(s.off.x - s.to.x, s.off.z - s.to.z); c.yaw += clamp(angle(c.yaw, a), -.35, .35);
    if (t < up + touch) { c.x = s.to.x; c.z = s.to.z; c.y = s.to.y; return [POSE.crouch, 34, false]; }
    const k = clamp((t - up - touch) / down, 0, 1); c.x = lerp(s.to.x, s.off.x, k); c.z = lerp(s.to.z, s.off.z, k); c.y = lerp(s.to.y, 0, k * k) + Math.sin(k * Math.PI) * .2; keepUp(c, 4); if (k === 1) { c.y = 0; c.spot = null; c.goal = null; w.fx('puff', c); w.sound('pat'); } return [leaping(k), 34, t >= T3];
  },
  /* up a wall or the side of a cupboard with the front paws, round in the air, and back the way it came */
  kickoff(c, s) {
    const w = c.world, t = c.t, a = Math.atan2(s.dir[0], s.dir[1]); if (!s.a) { s.a = [c.x, c.z]; s.yaw = c.yaw; s.turn = Math.random() < .5 ? 1 : -1; } const p = .16, h = .3, e = .62, out = s.back;
    if (t < h) { const k = clamp(t / p, 0, 1); c.x = s.a[0] + s.dir[0] * .1 * k; c.z = s.a[1] + s.dir[1] * .1 * k; c.yaw = s.yaw + angle(s.yaw, a) * k; c.hopY = .36 * Math.sin(k * 1.57); if (k === 1 && !c.fired) { c.fired = 1; w.sound('thud'); w.sound('scratch'); w.fx('puff', c); if (s.f) w.jolt(s.f); } keepUp(c, 3); return [pose({ ...POSE.leap, pitch: -.95, fly: .34, fry: .3, flz: .3, frz: .26, hlz: -.12, hrz: -.16, neck: .1, tail: -.3 }), 36, false]; }
    const k = clamp((t - h) / (e - h), 0, 1); c.x = lerp(s.a[0] + s.dir[0] * .1, out.x, k); c.z = lerp(s.a[1] + s.dir[1] * .1, out.z, k); c.yaw = a + s.turn * Math.PI * smooth(Math.min(1, k * 1.5)); c.hopY = lerp(.36, 0, k) + Math.sin(k * Math.PI) * .22; keepUp(c, 4.2); if (k === 1) { c.hopY = 0; w.fx('puff', c); w.sound('pat'); } return [leaping(k), 34, k === 1];
  },
  /* all four paws brake, and the cat arrives on its side a little later than planned */
  slide(c, s, dt) { const w = c.world; if (s.v == null) { s.v = carried(c); if (w.shown === c.r) w.sound('scratch'); } s.v = Math.max(0, s.v - dt * 6.5); if (!c.others(.6).some(o => Math.abs(angle(c.yaw, Math.atan2(o.x - c.x, o.z - c.z))) < 1)) c.moveTo(c.x + Math.sin(c.yaw) * s.v * dt, c.z + Math.cos(c.yaw) * s.v * dt); if (s.v > .5 && Math.random() < dt * 22) w.fx('dust', c); return [c.t < .22 ? pose({ ...POSE.bow, pitch: -.12, flz: .42, frz: .38, ear: .8 }) : POSE.flop, c.t < .22 ? 26 : 11, s.v <= 0 && c.t > .5]; }
});
/* big enough steps to be seen smoothly, and nothing to interrupt in mid-air */
const ZOOMING = ['zoom', 'vault', 'kickoff', 'slide']; BUSY.push('vault', 'kickoff');

/* what a run can use along the way */
const floorNear = (c, x, z, from, to) => grid(c.r).free.map(k => { const i = k % grid(c.r).R.w; return { x: toX(c.r, i + .5), z: toZ(c.r, (k - i) / grid(c.r).R.w + .5) }; }).filter(p => { const d = Math.hypot(p.x - x, p.z - z); return d >= from && d <= to; });
/* the way through the air has to be free: nothing on it stands higher than the cat flies */
const overIt = (c, a, b, y) => { const n = 8; for (let i = 0; i <= n; i++) if (heightAt(c, lerp(a.x, b.x, i / n), lerp(a.z, b.z, i / n)) > y || !insideRoom(c.r, sqAt(c.r, lerp(a.x, b.x, i / n), lerp(a.z, b.z, i / n)))) return false; return true; };
function springboards(c) {
  return spotsIn(c.r).filter(f => { const u = seatOf(f), k = sortOf(f); return u && !USES[f.kind].floor && c.free(f.id) && k !== 'litter' && k !== 'bath'; }).map(f => { const to = useAt(f, seatOf(f)); if (to.y < .2 || to.y > 1.05) return null; const y = Math.max(to.y + .2, FURN[f.kind]?.h || 0), l = floorNear(c, to.x, to.z, .4, 1.5).filter(p => overIt(c, p, to, y)); if (l.length < 2) return null; let best = null, bd = -9; for (let i = 0; i < 24; i++) { const a = some(l), b = some(l), d = Math.hypot(a.x - b.x, a.z - b.z) + Math.random() * .4; if (d > bd) { bd = d; best = [a, b]; } } return Math.hypot(best[0].x - best[1].x, best[0].z - best[1].z) < .7 ? null : { f, to, in: best[0], off: best[1] }; }).filter(Boolean);
}
function kickWalls(c) {
  const g = grid(c.r), W = g.R.w, out = []; for (const k of g.free) { const i = k % W, j = (k - i) / W; for (const [a, b] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { const x = i + a, z = j + b, wall = x < 0 || z < 0, f = !wall && insideRoom(c.r, [x, z]) && !openAt(c.r, x, z) && (c.world.tallAt().get([x, z] + '') || 0) > .5; if (!wall && !f || ![1, 2, 3].every(n => openAt(c.r, i - a * n, j - b * n))) continue; const p = n => ({ x: toX(c.r, i - a * n + .5), z: toZ(c.r, j - b * n + .5) }); out.push({ at: p(0), from: p(3), back: p(2), dir: [a, b], f: f && itemsIn(c.r).find(q => q.on == null && !FURN[q.kind].flat && squares(q).some(s => s[0] === x && s[1] === z)) }); } } return out;
}
/* the plan: four or five long lines with a stunt between them, and a slide into a nap. near keeps it around one place, for a camera that stands still */
function zoomies(c, w, { lines = 4, near = null, done = null } = {}) {
  const ok = p => !near || Math.hypot(p.x - near.x, p.z - near.z) < near.d, seen = [{ x: c.x, z: c.z }], last = () => seen[seen.length - 1];
  /* far from where it is, and somewhere it hasn't been yet, but not a trip around the world */
  const far = () => { let best = null, bd = -1e9; for (let i = 0; i < 26; i++) { const p = freeSpot(c.r); if (!ok(p)) continue; const d = Math.hypot(p.x - last().x, p.z - last().z), v = Math.min(d, 9) - Math.max(0, d - 12) + Math.min(3, ...seen.map(q => Math.hypot(q.x - p.x, q.z - p.z))) * .6 + Math.random() * 2; if (v > bd) { bd = v; best = p; } } best ||= freeSpot(c.r, near || c, 2); seen.push(best); return best; };
  const closest = l => { l = l.filter(q => ok(q.at || q.to)); return l.sort((a, b) => Math.hypot((a.at || a.to).x - last().x, (a.at || a.to).z - last().z) - Math.hypot((b.at || b.to).x - last().x, (b.at || b.to).z - last().z))[Math.floor(Math.random() * Math.min(4, l.length))]; };
  const plan = [{ n: 'crouch', d: .5 }], used = new Set(); let boards = springboards(c), walls = kickWalls(c), first = Math.random() < .5;
  for (let i = 0; i < lines; i++) {
    const via = [far()]; if (i === lines - 1) { const p = near ? far() : roomy(c); plan.push({ n: 'zoom', via: [via[0], p], end: 3.4 }); break; }
    boards = boards.filter(b => !used.has(b.f.id)); const b = (i % 2 === (first ? 0 : 1) || !walls.length) && closest(boards), k = !b && closest(walls);
    if (b) { used.add(b.f.id); plan.push({ n: 'zoom', via: [...via, b.in], end: 4 }, { n: 'vault', f: b.f, to: b.to, off: b.off, up: .2 + Math.hypot(b.in.x - b.to.x, b.in.z - b.to.z) * .07, down: .22 + Math.hypot(b.off.x - b.to.x, b.off.z - b.to.z) * .07 }); seen.push(b.off); }
    else if (k) { plan.push({ n: 'zoom', via: [...via, k.from, k.at], end: 4 }, { n: 'kickoff', at: k.at, dir: k.dir, back: k.back, f: k.f }); seen.push(k.back); } else plan.push({ n: 'zoom', via: [...via, far()], end: 3 });
  }
  const l = plan.filter(s => s.n === 'zoom'); if (done && l.length) l[l.length - 1].done = done; return [...plan, { n: 'slide' }];
}
IDEAS.dash = (c, w) => { w.told(`${c.name} has the zoomies`, 60); return [...zoomies(c, w, { lines: w.replay || c.has('lazy') || c.save.age >= 20 ? 3 : 4, near: w.stay, done: () => w.fun('dash', c) }), { n: 'flop', d: 5 }]; };
/* the small kind: one or two lines, and nobody writes it down */
IDEAS.zoom = (c, w) => [...zoomies(c, w, { lines: 2 }), { n: 'sit', d: 2 }];
