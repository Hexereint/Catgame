/* daylight.js: the light in the house. The sun and the moon come in through the windows by the real clock, and lamps push the dark away.
   Nothing here casts real light: pixel-art.js colours the finished picture with the few numbers from H.lit(), so it costs a phone next to nothing. */
const WINDOW = { y0: 1.25, y1: 2.8, w: .785 }; // the glass of a window: bottom, top and half its width
const SUN_UP = 6.5, SUN_DOWN = 19, LAMPS_SEEN = 12;
/* where the light comes from at an hour, which way it travels and how strong it is. Early light runs along the back wall, late light along the left one; low light makes long patches */
function skyLight(h) {
  const day = h >= SUN_UP && h < SUN_DOWN, k = day ? (h - SUN_UP) / (SUN_DOWN - SUN_UP) : ((h - SUN_DOWN + 24) % 24) / (24 - SUN_DOWN + SUN_UP), a = lerp(.22, 1.35, k), el = day ? .56 + .28 * Math.sin(k * Math.PI) : .82, c = Math.cos(el), soft = smooth(clamp(Math.min(k, 1 - k) * 9, 0, 1));
  return { day, k, el, dir: [c * Math.cos(a), -Math.sin(el), c * Math.sin(a)], power: soft };
}
/* the windows as the light sees them: on the left wall or at the back, and the place of the middle */
const openWins = () => { const P = houseNow(), X = -P.w * SQ / 2, Z = -P.d * SQ / 2; return P.wins.map((w, i) => ({ i, left: w.left, at: w.left ? X : Z, mid: w.left ? toZ(0, w.at) : toX(0, w.at) })); };
/* a place on the floor in the light of window w: u from -1 to 1 along the window, v from 0 to 1 up it */
function patchAt(w, S, u = 0, v = .5) { const y = lerp(WINDOW.y0, WINDOW.y1, v), t = y / -S.dir[1], m = w.mid + u * WINDOW.w; return w.left ? { x: w.at + S.dir[0] * t, z: m + S.dir[2] * t } : { x: m + S.dir[0] * t, z: w.at + S.dir[2] * t }; }
/* where cats can lie in the sun right now */
function sunSpots(r = 0) {
  const S = skyLight(H.hour()); if (!S.day || S.power < .5) return []; const l = [];
  for (const w of openWins()) for (const [u, v] of [[0, .5], [-.5, .3], [.5, .3], [-.5, .75], [.5, .75]]) { const p = patchAt(w, S, u, v); if (openAt(r, ...sqAt(r, p.x, p.z)) && onFloor(r, p.x, p.z, .2)) l.push({ ...p, w: w.i }); } return l;
}
const isLamp = f => !!FURN[f.kind]?.glow, lampsOn = () => itemsIn(H.shown).filter(f => isLamp(f) && !f.off);
Object.assign(H, {
  lum: { amb: [1, 1, 1], mean: 1, lamps: [] },
  /* the numbers for the picture. null when the house should look plain, as in a plan */
  lit() {
    if (H.shown || H.plan) { H.lum = { amb: [1, 1, 1], mean: 1, lamps: [] }; return null; } const h = H.hour(), L = lightAt(h), S = skyLight(h), off = G.house.dark && HOME.mode !== 'arrange' ? 1 : 0, N = L.night, mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
    const amb = off ? mix3([.9, .9, .94], [.3, .34, .56], N) : mix3([.95, .95, .955], [1, 1, 1], N), mean = (amb[0] + amb[1] + amb[2]) / 3, sun = S.day ? [L.key.r * .4, L.key.g * .31, L.key.b * .09].map(v => v * S.power * (1 - N * .7) * (off ? 1.15 : 1)) : (off ? [.1, .15, .3] : [.03, .05, .12]).map(v => v * S.power);
    const warm = lerp(.05, off ? .85 : .15, N), lamps = lampsOn().map(f => { const q = FURN[f.kind].glow, p = useAt(f, q.at), up = f.on != null ? FURN[f.kind].foot || 0 : 0; return { p: [p.x, q.at[1] - up + (f.on != null ? placeOf3(f).y || 0 : 0), p.z], r: q.r || 2.7, c: (q.c || [1, .82, .5]).map(v => v * warm), d: Math.hypot(p.x - HOME.pan.x, p.z - HOME.pan.z) }; }).sort((a, b) => a.d - b.d).slice(0, LAMPS_SEEN);
    H.lum = { amb, mean, lamps, N }; return { amb, sun, dir: S.dir, wins: openWins(), lamps };
  },
  /* how light it is at a place, 0 to 1 */
  lumAt(x, y, z) { let k = H.lum.mean; for (const l of H.lum.lamps) { const a = clamp(1 - Math.hypot(x - l.p[0], (y - l.p[1]) * .5, z - l.p[2]) / l.r, 0, 1); k += a * a * (l.c[0] + l.c[1] + l.c[2]) / 3; } return Math.min(1, k); },
  /* eyes shine where it is dark, most of all in cats that are up at night */
  eyeShine(a) { const k = H.lumAt(a.x, a.y + .3, a.z), up = a.mood.owl || a.save.traits?.includes('hunter') || ['bengal', 'savannah', 'abyssinian', 'ocicat', 'mau', 'bombay', 'toyger', 'lykoi'].includes(a.save.breed), g = smooth(clamp((.85 - k) / .45, 0, 1)) * (up ? 1 : .5); for (const e of a.rig.eyes) { e.lum = k; e.glow = g; } a.rig.nose.lum = k; },
  /* a lamp that is off shows dull glass instead of light */
  lampLooks(f, g = H.models.get(f.id)) { if (!g || !isLamp(f) || g.userData.off === !!f.off) return; g.userData.off = !!f.off; g.traverse(m => { if (!m.isMesh || !(m.userData.on || m.material).isMeshBasicMaterial) return; const on = m.userData.on ||= m.material; m.material = f.off ? dullOf(on) : on; }); },
  /* the switch: all lights of the house, or none */
  lights(on) { if (on) delete G.house.dark; else G.house.dark = 1; for (const f of itemsIn(0)) if (isLamp(f)) { if (on) delete f.off; else f.off = 1; H.lampLooks(f); } H.sound('switch'); saveGame(); },
  tapLamp(f) { if (f.off) delete f.off; else f.off = 1; H.lampLooks(f); H.sound('switch'); saveGame(); },
  /* parts that never stand still: the blobs of a lava lamp, the fish in a tank */
  swayTick() { if (calm) return; for (const f of itemsIn(H.shown)) { const s = FURN[f.kind].sway, e = s && H.models.get(f.id)?.userData.live; if (!e || f.off && s[3]) continue; e.position[s[0]] = Math.sin(H.time * s[2]) * s[1]; if (s[4]) e.rotation.y = Math.cos(H.time * s[2]) > 0 ? 0 : Math.PI; } }
});
const DULL = new Map(), dullOf = m => { if (!DULL.has(m)) DULL.set(m, flat(m === LAMP ? 0xb9ab94 : mixc(PALETTE.hex[m.userData.row] ?? 0xb9ab94, .5, 0x4a4458))); return DULL.get(m); };
