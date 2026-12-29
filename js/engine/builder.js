/* builder.js: boxes and cylinders merged by colour, taken unchanged from town.js in Cat game screens */
const SHARED = []; // colours the big scenes have in common
function builder(scene, blend = 0) {
  const bins = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  let ox = 0, oz = 0, id = ROOM_ID;
  /* the picture has 255 colours in all, so a big scene reuses one that is already close enough */
  const used = blend ? SHARED : [], known = new Map(), nearest = c => { if (known.has(c)) return known.get(c); let best = c, bd = blend; for (const u of used) { const d = Math.hypot((c >> 16) - (u >> 16), (c >> 8 & 255) - (u >> 8 & 255), (c & 255) - (u & 255)); if (d < bd) { bd = d; best = u; } } if (best === c) used.push(c); known.set(c, best); return best; };
  const self = {
    loose(n) { blend = n; }, // how far apart two colours may be and still share one
    warp: null, // bends finished points, for a view that runs away from the player
    at(x, z, i = ROOM_ID) { ox = x; oz = z; id = i; },
    /* c is a colour, or a material from flat() for things that glow */
    put(geo, c, x, y, z, o = {}) {
      if (blend && !c.isMaterial) c = nearest(c);
      const useId = o.id ?? id, key = c.isMaterial ? c.uuid + useId : c + '/' + useId;
      if (!bins.has(key)) bins.set(key, { mat: c.isMaterial ? c : toon(c, useId), pos: [], nor: [], cast: o.cast !== false });
      const g = geo.index ? geo.toNonIndexed() : geo, b = bins.get(key);
      M.compose(new THREE.Vector3(x + ox, y, z + oz), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0)), one); g.applyMatrix4(M); const A = g.attributes.position.array; if (self.warp) for (let i = 0; i < A.length; i += 3) { const q = self.warp(A[i], A[i + 1], A[i + 2]); A[i] = q[0]; A[i + 1] = q[1]; A[i + 2] = q[2]; }
      for (const v of A) b.pos.push(v); for (const v of g.attributes.normal.array) b.nor.push(v);
    },
    box: (w, h, d, c, x, y, z, o) => self.put(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o), // y is the bottom
    cyl: (a, b, h, c, x, y, z, o = {}) => self.put(new THREE.CylinderGeometry(a, b, h, o.seg || 14), c, x, y + h / 2, z, o),
    ball: (r, c, x, y, z, o) => self.put(new THREE.SphereGeometry(r, 12, 9), c, x, y, z, o),
    /* a flat shape with thickness, facing the lower left like the shop fronts */
    cut(pts, depth, c, x, y, z, o) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); self.put(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), c, x, y, z, o); },
    done() { for (const b of bins.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3)); const m = new THREE.Mesh(g, b.mat); m.castShadow = b.cast && !b.mat.isMeshBasicMaterial; m.receiveShadow = true; scene.add(m); } bins.clear(); }
  };
  return self;
}

const heart = (s, n = 22) => [...Array(n)].map((_, i) => { const t = i / n * 6.2832; return [s * .0625 * 16 * Math.sin(t) ** 3, s * .0625 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
const oval = (a, b, x = 0, y = 0, n = 16) => [...Array(n)].map((_, i) => [x + a * Math.cos(i / n * 6.2832), y + b * Math.sin(i / n * 6.2832)]);

