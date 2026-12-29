/* light.js: ids, plain materials and the light through the day */
const ROOM_ID = .5, TOY_ID = .3;
const toon = (c, id = ROOM_ID) => dataMaterial(row(c), id);
const repaint = (m, c) => setRow(m.userData.row, Array(5).fill(new THREE.Color(c)));

/* light through the day, keyed by local hour */
const HOURS = [
  // hour, light, strength, ambient, strength, backdrop, sky, hill, sun or moon, its height, night
  [0, 0x8fa4e8, .42, 0x8b8fd0, .62, 0x2b3356, 0x1d2550, 0x24344e, 0xf4f1dc, 1.95, 1],
  [5, 0x9aa4e0, .42, 0x9490cc, .62, 0x343a5e, 0x33386a, 0x2f4054, 0xf4f1dc, 1.6, 1],
  [7, 0xffd2ae, .56, 0xbfb0c8, .62, 0x8d8fae, 0xf6b99a, 0x7d8a74, 0xffe08a, 1.5, .3],
  [10, 0xfff3e0, .60, 0xc4cbe0, .60, 0x7f9cc0, 0x9fd0f0, 0x77ab6c, 0xfff2b0, 1.95, 0],
  [16.5, 0xfff0dc, .60, 0xc4cbe0, .60, 0x7f9cc0, 0x9ccdf0, 0x77ab6c, 0xfff2b0, 1.95, 0],
  [18, 0xffc49a, .56, 0xb9a8c4, .62, 0x8a80a4, 0xf2a07c, 0x74735e, 0xffd06a, 1.5, .3],
  [20, 0xa9a2de, .46, 0x9a90c8, .62, 0x3d4168, 0x4a4680, 0x344258, 0xf4f1dc, 1.6, .9],
  [24, 0x8fa4e8, .42, 0x8b8fd0, .62, 0x2b3356, 0x1d2550, 0x24344e, 0xf4f1dc, 1.95, 1]
];
function lightAt(h) {
  let i = 0; while (h > HOURS[i + 1][0]) i++;
  const a = HOURS[i], b = HOURS[i + 1], t = (h - a[0]) / (b[0] - a[0]), C = k => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t), N = k => lerp(a[k], b[k], t);
  return { key: C(1), keyI: N(2), amb: C(3), ambI: N(4), back: C(5), sky: C(6), hill: C(7), orb: C(8), orbY: N(9), night: N(10) };
}

