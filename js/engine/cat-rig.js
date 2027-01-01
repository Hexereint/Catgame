/* cat-rig.js: turns a cat from the save into something that stands in a room.
   The soft shapes are slow to build, so they are baked into assets/bodies by tools/bake.js.
   A cat then only needs its own coat painted on, which takes a moment, and its own skeleton. */

/* ---------- coats ---------- */
/* p = where on the body, q = where on the head (larger numbers), v = noise 0 to 1, far = seen from a distance.
   A coat is a few flat colours. The seed places every marking, so the same cat always looks the same. */
function coatPaint(c, breed) {
  const { pat, fur, white, seed } = c.coat, r = seeded(seed), F = FURS[fur] || FURS.brown, base = row(F[1]), dark = row(F[2]), pale = row(F[3]), W = row(0xfffaf0), pink = row(pat === 'skin' ? 0xe49a8c : PINK), ox = r() * 60, oy = r() * 60, wave = r() * 6.28, thick = r(), many = r(), wavy = BREED_LIST[breed]?.rules.wavy, gloves = BREED_LIST[breed]?.rules.gloves;
  const blaze = .01 + r() * .02, whiteTop = .3 + r() * .04, sock = .07 + r() * .08, sockL = r() < .5, split = (r() - .5) * .06;
  /* white fur grows from the belly, the paws and the face */
  const isWhite = (p, q, part) => {
    if (gloves) return part === 'foot' || part === 'legL' && p[1] < (p[2] < 0 ? .13 : .075) + Math.abs(p[0]) * .1; if (!white) return false; const wob = noise3(p[0] * 9 + ox, p[1] * 9, p[2] * 9 + oy) * .05;
    if (part === 'head') return white > 1 ? q[2] > .02 && Math.abs(q[0] + split) < blaze + Math.max(0, .03 - q[1]) * (white > 2 ? 1.6 : 1.1) : q[2] > .05 && q[1] < -.035 && Math.abs(q[0]) < .075;
    if (part === 'foot') return true; if (part === 'legL') return p[1] < sock + (white > 1 ? .08 : 0) + (sockL === p[0] > 0 ? .05 : 0); if (part === 'tail' || part === 'ear') return false; if (part === 'legU') return white > 2 && p[1] < .27 + wob;
    return p[1] < whiteTop + (white > 1 ? .03 : -.02) + wob || p[2] > (white > 1 ? .16 : .2) && p[1] < .47 + wob;
  };
  const stripeN = 34 + many * 12, cut = .12 + thick * .32, bend = 8 + r() * 12;
  const tabby = (p, q, part, v, far) => {
    if (part === 'ear') return q[1] > .2; if (part === 'tail') return p[2] < -.82 || Math.sin(p[2] * (46 + many * 8) + wave) > .15 + thick * .2;
    if (part === 'head') { if (q[2] > .1 && q[1] < .05) return false; if (!far && q[1] > .055) return Math.sin(q[0] * 88 + 1.57) > .3; return Math.abs(q[0]) > .088 && Math.sin(q[1] * 82 + q[2] * 28 + wave) > .45; }
    if (part === 'foot') return false; if (part === 'legL' || part === 'legU') return Math.sin(p[1] * (far ? 50 : 66) + wave) > .35;
    if (p[1] > .465 && Math.abs(p[0]) < .02) return true; if (p[1] < .315) return false; const gap = noise3(p[0] * 13 + ox, p[1] * 13, p[2] * 13 + oy) < .2 + many * .12; return !gap && Math.sin(p[2] * stripeN + p[1] * bend + (v - .5) * 2.4 + wave) > cut;
  };
  /* wavy: 1 a loose wave on the body, 2 tight waves all over, 3 round curls */
  const waves = (p, part, far) => wavy === 3 ? part !== 'foot' && !(part === 'head' && p[2] > .44) && (k => k < .2 ? 1 : k > .36 && k < .47 ? -1 : 0)(cell3(p[0] * 12 + ox, p[1] * 12 + oy, p[2] * 12)) : !far && (wavy === 2 ? /body|legU|tail/.test(part) && (s => s > .5 ? 1 : s < -.8 ? -1 : 0)(Math.sin(p[2] * 92 + Math.sin(p[1] * 84 + p[0] * 20) * 1.9)) : part === 'body' && Math.sin(p[2] * 70 + Math.sin(p[1] * 60) * 1.6) > .72 ? 1 : 0);
  const spotty = (p, far) => cell3(p[0] * 11 + ox, p[1] * 11 + oy, p[2] * 9.5) < .33 + many * .05, rest = row(mixHex(F[1], F[3], .4)), deep = row(mixHex(F[1], F[2], .45)), bare = row(0xa88a88), bareDark = row(0x7c6468), capW = .03 + r() * .02, rump = r() < .5 ? .2 + r() * .1 : 9;
  const paints = {
    spot: (p, q, part, n, v, far) => { if (part === 'ear' || part === 'head') return tabby(p, q, part, v, far) ? dark : part === 'head' && q[1] < -.035 && q[2] > .05 ? pale : base; if (part === 'tail') return p[2] < -.8 || Math.sin(p[2] * 52 + wave) > .4 ? dark : base; if (part === 'foot') return base; if (part === 'legL') return Math.sin(p[1] * 62 + wave) > .45 ? dark : base; if (part === 'body' && p[1] > .47 && Math.abs(p[0]) < .016) return dark; return spotty(p, far) ? dark : part === 'body' && p[1] < .315 ? pale : base; },
    van: (p, q, part) => { if (part === 'tail') return Math.sin(p[2] * 40 + wave) > .78 ? dark : base; if (part === 'ear') return W; if (part === 'head') return q[1] > .028 && Math.abs(q[0]) > capW * .6 && q[2] < .13 ? base : W; if (part === 'body' && Math.hypot(p[2] + rump, (p[1] - .44) * .9, p[0] - .05) < .06) return base; return W; },
    roan: (p, q, part, n, v, far) => { if (part === 'ear') return q[1] > .2 ? dark : bareDark; if (part === 'foot') return bareDark; if (part === 'head') { const x = Math.abs(q[0]), face = Math.hypot(x, (q[1] + .02) * .8, q[2] - .15); if (face < .1 || q[1] > -.03 && q[1] < .05 && x < .085 && q[2] > .06) return q[1] < -.02 && Math.abs(q[0]) < .03 ? bareDark : bare; return !far && v > .6 ? pale : base; } const s = noise3(p[0] * 42, p[1] * 16, p[2] * 30); return s > .66 ? pale : s > .56 && !far ? rest : s < .26 ? dark : base; },
    gloss: (p, q, part, n, v, far) => part === 'foot' || part === 'ear' || part === 'tail' && p[2] < -.6 || part === 'head' && Math.hypot(q[0], q[1] + .02, q[2] - .15) < .085 ? dark : (part === 'body' || part === 'legU') && n[1] > .62 && n[1] < .86 || part === 'tail' && n[1] > .8 ? pale : part === 'body' && p[1] < .33 ? rest : base,
    solid: (p, q, part, n, v, far) => wavy > 1 ? (k => k > 0 ? fur === 'white' ? dark : rest : k < 0 ? deep : base)(waves(p, part, far)) : part === 'tail' && p[2] < -.72 && F[1] !== F[2] && fur !== 'white' ? base : wavy && waves(p, part, far) ? (fur === 'white' ? dark : pale) : base,
    tabby: (p, q, part, n, v, far) => tabby(p, q, part, v, far) ? dark : part === 'head' && q[1] < -.035 && q[2] > .05 || part === 'body' && p[1] < .315 ? pale : base,
    blotch: (p, q, part, n, v, far) => { if (part !== 'body') return tabby(p, q, part, v, far) ? dark : part === 'head' && q[1] < -.035 && q[2] > .05 ? pale : base; if (p[1] < .315) return pale; const s = noise3(p[0] * 5 + ox, p[1] * 9, p[2] * 7 + oy), a = Math.sin(s * (17 + many * 6) + p[2] * 7); return a > .15 + thick * .2 ? dark : base; },
    rosette: (p, q, part, n, v, far) => { if (part !== 'body' && part !== 'legU') return tabby(p, q, part, v, far) ? dark : part === 'head' && q[1] < -.035 && q[2] > .05 ? pale : base; if (p[1] < .315) return pale; if (p[1] > .46 && Math.abs(p[0]) < .018) return dark; const k = cell3(p[0] * 11 + ox, p[1] * 11 + oy, p[2] * 9); return k < .2 + thick * .05 && !far ? (fur === 'golden' ? row(0xc27834) : row(mixHex(F[1], F[2], .35))) : k < .37 + many * .07 ? dark : base; },
    tick: (p, q, part, n, v, far) => part === 'ear' && q[1] > .2 || part === 'tail' && (p[2] < -.8 || n[1] > .75) ? dark : part === 'body' && p[1] < .33 || part === 'head' && q[1] < -.04 && q[2] > .05 ? pale : (part === 'body' || part === 'legU') && (p[1] > .47 || !far && v > .7 && p[1] > .38) ? row(mixHex(F[1], F[2], .4)) : part === 'head' && !far && q[1] > .06 && Math.sin(q[0] * 88 + 1.57) > .6 ? row(mixHex(F[1], F[2], .4)) : base,
    calico: (p, q, part, n, v) => { const o = noise3(p[0] * 6 + ox, p[1] * 7, p[2] * 6 + oy), b = noise3(p[0] * 6 + oy, p[1] * 7, p[2] * 6 + ox); if (part === 'head') return q[0] > split ? (q[1] > -.01 ? row(FURS.orange[1]) : W) : q[1] > .01 ? row(FURS.black[1]) : W; if (part === 'tail') return p[2] > -.6 ? row(FURS.black[1]) : row(FURS.orange[1]); if (part === 'ear') return q[0] > 0 ? row(FURS.orange[1]) : row(FURS.black[1]); if (p[1] < .33 || /leg|foot/.test(part)) return W; return o > .56 ? row(FURS.orange[1]) : b > .58 ? row(FURS.black[1]) : W; },
    tortie: (p, q, part, n, v) => { const o = noise3(p[0] * 9 + ox, p[1] * 9, p[2] * 9 + oy); if (part === 'head') return Math.abs(q[0]) < .1 && (q[0] > split) === (many > .5) && q[1] < .07 ? row(FURS.orange[1]) : row(FURS.black[1]); return o > .54 ? row(FURS.orange[1]) : o > .48 ? row(FURS.orange[2]) : row(FURS.black[1]); },
    point: (p, q, part, n, v, far) => { const [, a, b, d] = POINTS[fur] || POINTS.seal, pt = row(a), mid = row(b), body = row(d), k = .82 + thick * .3; if (part === 'ear') return pt; if (part === 'tail') return p[2] > -.42 ? mid : pt; if (part === 'head') { const e = Math.hypot(q[0], (q[1] + .012) * .95, q[2] - .135); return e < .138 * k ? pt : e < .168 * k ? mid : body; } if (part === 'foot') return pt; if (part === 'legL') return p[1] < .15 * k ? pt : mid; return p[1] > .455 + (v - .5) * .07 && p[2] < .16 ? mid : body; },
    skin: (p, q, part, n, v, far) => { if (part === 'foot' || part === 'tail') return row(mixHex(F[1], F[2], .3)); if (far) return base; if (part === 'head') return q[1] > .055 && q[2] > .03 && Math.abs(q[0]) < .07 && Math.sin(q[1] * 170) > .5 ? dark : base; if (part === 'body' && p[2] > .1 && p[1] < .47 && Math.sin((p[2] * 1.2 + p[1]) * 62 + wave) > .7) return dark; if (part === 'legU' && Math.sin(p[1] * 90 + p[2] * 40) > .8) return dark; if (fur !== 'pink' && noise3(p[0] * 7 + ox, p[1] * 7, p[2] * 7 + oy) > .6) return row(FURS.pink[1]); return base; },
    tiger: (p, q, part, n, v, far) => {
      if (part === 'ear') return n[2] < -.2 && q[1] < .17 ? W : dark; if (part === 'tail') return p[2] < -.83 || Math.sin(p[2] * 44) > .35 ? dark : base;
      if (part === 'head') { const x = Math.abs(q[0]); if (q[1] < -.03 && q[2] > .05 && x < .09 || Math.hypot(x - .068, q[1] - .055) < .024 && q[2] > .05) return W; if (far) return q[1] > .088 || x > .1 && Math.sin(q[1] * 60) > .6 ? dark : base; if (q[1] > .062 && (Math.abs(x - .03) < .011 || x < .007 || Math.sin(q[1] * 120 + x * 40) > .72)) return dark; if (x > .088) { if (Math.sin(q[1] * 78 + q[2] * 18) > .45) return dark; if (q[1] < -.02) return W; } return base; }
      if (part === 'foot') return W; if (part === 'legL' || part === 'legU') return Math.sin(p[1] * (far ? 48 : 66) + p[2] * 9 + wave) > .42 ? dark : part === 'legL' && p[1] < .1 ? W : base; if (far && p[2] > .17) return W;
      const s = Math.sin(p[2] * 47 + (p[1] - .4) * 9 + (v - .5) * 3.2 + wave) > .3 + Math.max(0, .36 - p[1]) * 5; if (p[1] < .31 || p[2] > .2 && p[1] < .42 && Math.abs(p[0]) < .05) return W; return s ? dark : base;
    }
  }, paint = paints[pat] || paints.solid;
  return (p, q, part, n, v, far) => { if (part === 'ear' && n[2] > .55 && q[1] < .18 && !far) return pink; if (isWhite(p, q, part)) return W; return paint(p, q, part, n, v, far); };
}
const MIXED = {}; const mixHex = (a, b, t) => MIXED[a + '/' + b + '/' + t] ||= new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

/* ---------- baked shapes ---------- */
const BODY = {}, LOADING = {};
/* short legs: everything under the hips is squeezed and the rest comes down with it */
const LEG_TOP = .36, legDrop = k => (LEG_TOP + .06) * (1 - k), legY = (y, k) => (y > LEG_TOP ? y : LEG_TOP - (LEG_TOP - y) * k) - legDrop(k), legBack = (y, k) => { y += legDrop(k); return y > LEG_TOP ? y : LEG_TOP - (LEG_TOP - y) / k; };
function packBody(key) {
  const D = sculpt(bodyOf(key)), n = D.n, k = bodyOf(key).legs || 1, buf = [], head = JSON.stringify({ n, m: D.idx.length, spots: D.spots, legs: k }), push = a => buf.push(new Uint8Array(a.buffer, a.byteOffset, a.byteLength));
  const h = new TextEncoder().encode(head.padEnd(Math.ceil(head.length / 4) * 4)); push(new Uint32Array([h.length])); push(h);
  push(Int16Array.from(D.pos, (v, i) => Math.round((i % 3 === 1 ? legY(v, k) : v) * 24000))); if (n * 6 % 4) push(new Uint8Array(2)); push(D.idx.length && Uint16Array.from(D.idx)); if (D.idx.length * 2 % 4) push(new Uint8Array(2));
  push(Int8Array.from(D.nor, v => Math.round(v * 127))); push(Uint8Array.from(D.si)); push(Uint8Array.from(D.sw, v => Math.round(v * 255))); push(D.part); push(D.kind); push(Uint8Array.from(D.dirt, v => v * 255)); push(Uint8Array.from(D.tip, v => v * 255));
  const out = new Uint8Array(buf.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of buf) { out.set(b, o); o += b.length; } return out;
}
function unpackBody(u8) {
  const u = u8.byteOffset % 4 ? u8.slice() : u8, B = u.buffer; let o = u.byteOffset; const hl = new Uint32Array(B, o, 1)[0]; o += 4; const H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); o += hl; const { n, m } = H;
  const P = new Int16Array(B, o, n * 3); o += Math.ceil(n * 6 / 4) * 4; const I = new Uint16Array(B, o, m); o += Math.ceil(m * 2 / 4) * 4; const take = (K, c) => { const a = new K(B, o, c); o += c; return a; };
  const N = take(Int8Array, n * 3), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4), part = take(Uint8Array, n), kind = take(Uint8Array, n), dirt = take(Uint8Array, n), tip = take(Uint8Array, n);
  giveJaw(P, si, sw, part, n, H.legs || 1); const at = (a, s, norm) => new THREE.BufferAttribute(a, s, norm), S = { position: at(Float32Array.from(P, v => v / 24000), 3), normal: at(N, 3, true), aDirt: at(dirt, 1, true), aTip: at(tip, 1, true), skinIndex: at(si, 4), skinWeight: at(sw, 4, true) };
  return { ...H, S, index: at(I, 1), part, kind };
}
/* the lower jaw: what lies under the lips hangs on its own bone. The closer to the lips, the more it stays with the head, so the skin between them opens like a mouth */
function giveJaw(P, si, sw, part, n, k) {
  const J = BONE_NAMES.indexOf('jaw'), H = BONE_NAMES.indexOf('head'), hp = PARTS.indexOf('head');
  for (let v = 0; v < n; v++) { if (part[v] !== hp) continue; const x = Math.abs(P[v * 3] / 24000), y = legBack(P[v * 3 + 1] / 24000, k) - HEAD[1], z = P[v * 3 + 2] / 24000 - HEAD[2], w = smooth((-.045 - y) / .011) * smooth((z - .012) / .03) * smooth((.056 - x) / .024); if (w < .02) continue;
    let h = -1, free = 0; for (let a = 0; a < 4; a++) { if (si[v * 4 + a] === H && sw[v * 4 + a]) h = a; if (sw[v * 4 + a] < sw[v * 4 + free]) free = a; } if (h < 0 || free === h) continue; const all = sw[v * 4 + h] + sw[v * 4 + free], j = Math.round(all * w); si[v * 4 + free] = J; sw[v * 4 + free] = j; sw[v * 4 + h] = all - j; }
}
const bodyNow = key => BODY[key] || (BODY[key] = unpackBody(packBody(key))); // the slow way, for when a file could not be fetched
const needBody = key => BODY[key] ? Promise.resolve(BODY[key]) : LOADING[key] ||= fetch(`assets/bodies/${key}.bin`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => BODY[key] = unpackBody(new Uint8Array(b))).catch(() => { delete LOADING[key]; return null; });
const bodiesFor = c => typeof c === 'string' ? [c] : BREED_LIST[c.breed].body.long ? [c.breed, c.breed + '.rough'] : [c.breed];
const needCats = l => Promise.all([...new Set(l.flatMap(bodiesFor))].map(needBody));

/* ---------- a cat's own colours on a shared shape ---------- */
function dressBody(key, c) {
  const D = bodyNow(key), n = D.n, rows = new Float32Array(n * 2), P = D.S.position.array, N = D.S.normal.array, b = BREEDS[key.split('.')[0]], k = D.legs || 1, rough = key.includes('.'), paint = typeof c === 'string' ? b.coat() : coatPaint(c, c.breed), clump = rough && row(0x5e4a3b), dull = {};
  for (let v = 0; v < n; v++) {
    const p = [P[v * 3], k === 1 ? P[v * 3 + 1] : legBack(P[v * 3 + 1], k), P[v * 3 + 2]], q = [p[0] * HEAD_SCALE, (p[1] - HEAD[1]) * HEAD_SCALE, (p[2] - HEAD[2]) * HEAD_SCALE], g = [N[v * 3] / 127, N[v * 3 + 1] / 127, N[v * 3 + 2] / 127], w = noise3(p[0] * 22, p[1] * 14, p[2] * 18), part = PARTS[D.part[v]];
    for (const j of [0, 1]) { let i = paint(p, q, part, g, w, !!j); if (rough) { if (D.kind[v] === 2) i = clump; else if (D.kind[v] === 1 && w > .42) i = dull[i] ||= row(mixHex(PALETTE.hex[i], 0x6a5446, .32)); } rows[v * 2 + j] = i; }
  }
  const G = new THREE.BufferGeometry(); for (const a in D.S) G.setAttribute(a, D.S[a]); G.setIndex(D.index); G.setAttribute('aRow', new THREE.BufferAttribute(rows, 2)); return G;
}

/* returns {group, bone, eyes, nose, mouth, setDirt, setRough, sway}. c is a cat from the save, or the name of a built-in shape */
function buildCat(c, id) {
  const str = typeof c === 'string', key = str ? c : c.breed, b = BREEDS[key], D = bodyNow(key), k = D.legs || 1, uDirt = { value: 0 }, uWet = { value: 0 }, uSway = { value: new THREE.Vector3() }, mat = coatMaterial(id, uDirt, uSway, uWet), bone = {}, list = [], G = dressBody(key, c);
  for (const n of BONE_NAMES) {
    const [x, y0, z, par] = BONES[n], y = k === 1 || n === 'pivot' ? y0 : legY(y0, k), o = bone[n] = new THREE.Bone(); list.push(o);
    if (par) { const q = BONES[par], qy = k === 1 || par === 'pivot' ? q[1] : legY(q[1], k); o.position.set(x - q[0], y - qy, (z - q[2]) * (b.bob != null && /^t[1-5]$/.test(n) ? .1 : 1)); /* without a tail, what hangs on one hangs at the rump */ bone[par].add(o); } else o.position.set(x, y, z);
    if (/^t\d|head|neck/.test(n)) o.rotation.order = 'YXZ';
  }
  const mesh = new THREE.SkinnedMesh(G, mat); mesh.add(bone.pivot); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  // eyes and nose are only marked here; pixel-art.js stamps them on
  const hb = BONES.head, spot = ([x, y, z], turn, extra) => { const o = new THREE.Object3D(); o.position.set(x - hb[0], y - hb[1], z - hb[2]); o.rotation.y = turn; bone.head.add(o); return Object.assign({ node: o }, extra); };
  const col = h => new THREE.Color(h), lid = col(b.lid), dark = !str && ['black', 'tortie'].includes(c.coat.fur) ? col(0x15121c) : lid, eyes = [0, 1].map(i => spot(D.spots[i], i ? -.45 : .45, { color: col(str ? b.eye : IRIS[i && c.eye2 || c.eye]), lid: dark, breed: b.face || key, left: !!i, state: 'open' }));
  const nose = spot(D.spots[2], 0, { color: col(!str && (c.coat.fur === 'black' || c.coat.fur === 'blue' || c.coat.fur === 'seal') ? 0x4a3a44 : b.nose), nose: true });
  // the mouth from afar: a dark hole with a tongue. Up close it is drawn by close-face.js, from the same lips
  const PP = D.S.position.array, jb = BONES.jaw, zAt = (x, y) => { let z = 0; for (let i = 0; i < D.n; i++) if (D.part[i] === PARTS.indexOf('head') && Math.abs(PP[i * 3] - x) < .011 && Math.abs((k === 1 ? PP[i * 3 + 1] : legBack(PP[i * 3 + 1], k)) - HEAD[1] - y) < .009) z = Math.max(z, PP[i * 3 + 2]); return z || D.spots[3][2] - .01; };
  const LIP = b.smile ? [[-.031, -.033], [-.026, -.0415], [-.016, -.0485], [-.005, -.0485], [0, -.045], [.005, -.0485], [.016, -.0485], [.026, -.0415], [.031, -.033]] : [[-.025, -.0415], [-.021, -.0465], [-.0125, -.049], [-.005, -.0475], [0, -.044], [.005, -.0475], [.0125, -.049], [.021, -.0465], [.025, -.0415]], lz = LIP.map(([x, y]) => zAt(x, y)); lz.forEach((z, i) => lz[i] = (z + lz[LIP.length - 1 - i]) / 2);
  nose.lips = { head: bone.head, jaw: bone.jaw, up: LIP.map(([x, y], i) => [x, HEAD[1] + y - hb[1], lz[i] - hb[2]]), low: LIP.map(([x], i) => [x * .82, HEAD[1] - .036 - .009 * (1 - (x / .025) ** 2) - jb[1], lz[i] - jb[2]]) };
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), dataMaterial(row(0x7a2c38), id)), tongue = new THREE.Mesh(mouth.geometry, dataMaterial(row(0xe08488), id)); tongue.position.set(0, -.45, .35); tongue.scale.set(.62, .4, .8); mouth.add(tongue); bone.head.add(mouth); mouth.visible = false;
  const group = new THREE.Group(); group.add(mesh); 
  const furDark = () => { const A = mesh.geometry.attributes.aRow.array; for (const e of [...eyes, nose]) { const s = D.spots[e.nose ? 2 : e.left ? 1 : 0]; let b = 0, bd = 9; for (let i = 0; i < D.n; i++) { const d = Math.hypot(PP[i * 3] - s[0], (k === 1 ? PP[i * 3 + 1] : legBack(PP[i * 3 + 1], k)) - s[1] + (e.nose ? .012 : .01), PP[i * 3 + 2] - s[2]); if (d < bd) { bd = d; b = i; } } const q = col(PALETTE.hex[A[b * 2]] ?? 0x888888); e.dark = q.r * .3 + q.g * .6 + q.b * .1 < .36; /* up close the lid takes after the fur around it */ if (!e.nose) e.near = q.clone().multiplyScalar(.34).lerp(e.lid, .3); } };
  const rig = { group, bone, eyes, nose, mouth, mesh, b, legs: k, furDark,
    /* open the mouth: 0 shut, .55 a meow, 1 a yawn. near: the close-up draws the inside */
    gape(v, near) { nose.open = v; bone.jaw.rotation.x = v * .5; mouth.visible = v > .05 && !near; mouth.position.set(0, HEAD[1] - .053 - v * .014 - hb[1], D.spots[3][2] - .005 - hb[2]); mouth.scale.set(.015, .005 + v * .015, .011); },
    /* kittens: small all over, with a big head. They reach full size at one year */
    get size() { return b.size * (str ? 1 : c.age < 1 ? .56 + .44 * c.age : c.age >= 20 ? .97 : 1); }, get headK() { return !str && c.age < 1 ? 1.26 - .26 * c.age : 1; }, fit(k = 1) { group.scale.setScalar(rig.size * k); bone.head.scale.setScalar(rig.headK); }, sway: uSway.value, setDirt: v => { uDirt.value = v; }, setWet: v => { uWet.value = v; }, get wet() { return uWet.value; }, rough: 0, sit: () => b.long ? PROPER_SIT : null,
    setRough(on) { if (str || !b.long || on === rig.rough) return; rig.rough = on; const old = rig.other; rig.other = mesh.geometry; mesh.geometry = old || dressBody(on ? key + '.rough' : key, c); if (rig.suitKey) hideSkin(rig); },
    repaint(n) { c = n; mesh.geometry = dressBody(key, c); rig.other = null; rig.rough = 0; if (rig.suitKey) hideSkin(rig); },
    free() { mat.dispose(); mesh.skeleton.dispose?.(); group.parent?.remove(group); } };
  rig.fit(); return rig;
}
