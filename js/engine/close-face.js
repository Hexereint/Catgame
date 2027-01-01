/* close-face.js: eyes, nose and mouth for when the camera is right in front of a cat. The small stamps of pixel-art.js are 5 pixels wide at most, and here an eye has 9 to 25.
   Each breed is a few measures instead of a drawing. The face is drawn anew, pixel by pixel, whenever the head moves: every part goes through the place, the tilt and the turn of the head
   on the screen, so eyes, nose and mouth always belong to the same head. Lines stay whole pixels, and the light stays on the same side of both eyes. */
const CLOSE_EYES = { // w, h: size in world units. up: how much the outer corner is lifted. in, top, low: roundness of the inner side, the upper and the lower lid (2 is a circle, less is a pointed almond). slit: width of the pupil. nose: width and height
  coon: { w: .043, h: .036, up: .3, top: 1.7, low: 1.9, slit: .3, nose: [.021, .014] },
  ragdoll: { w: .043, h: .039, up: .14, top: 1.9, low: 2, slit: .42, nose: [.018, .013] },
  forest: { w: .045, h: .034, up: .42, top: 1.6, low: 1.7, slit: .28, nose: [.018, .015] },
  siberian: { w: .043, h: .039, up: .2, top: 1.9, low: 2.2, slit: .36, nose: [.02, .013] },
  british: { w: .045, h: .045, up: 0, top: 2.2, low: 2.3, slit: .4, nose: [.019, .012] },
  persian: { w: .05, h: .049, up: -.06, top: 2.3, low: 2.3, slit: .5, nose: [.02, .01] },
  angora: { w: .043, h: .035, up: .36, top: 1.6, low: 1.8, slit: .3, nose: [.014, .012] },
  exotic: { w: .05, h: .048, up: 0, top: 2.2, low: 2.4, slit: .46, nose: [.02, .01] },
  american: { w: .042, h: .039, up: .12, top: 1.9, low: 2.2, slit: .34, nose: [.018, .012] },
  bengal: { w: .042, h: .036, up: .2, top: 1.8, low: 1.8, slit: .22, nose: [.02, .014] },
  russian: { w: .044, h: .036, up: .26, top: 1.7, low: 1.9, slit: .3, nose: [.015, .012] },
  abyssinian: { w: .044, h: .035, up: .26, top: 1.6, low: 1.7, slit: .24, nose: [.015, .012] },
  sphynx: { w: .048, h: .04, up: .3, top: 1.6, low: 1.8, slit: .3, nose: [.017, .012] },
  devon: { w: .049, h: .044, up: .2, top: 1.8, low: 2.1, slit: .36, nose: [.016, .011] },
  siamese: { w: .043, h: .03, up: .5, top: 1.5, low: 1.6, slit: .28, nose: [.015, .014] },
  munchkin: { w: .043, h: .041, up: .1, top: 2, low: 2, slit: .4, nose: [.017, .012] },
  bombay: { w: .042, h: .041, up: .06, top: 2, low: 2.2, slit: .32, nose: [.018, .012] },
  singapura: { w: .048, h: .042, up: .18, top: 1.8, low: 1.9, slit: .4, nose: [.015, .011] },
  khao: { w: .043, h: .035, up: .32, top: 1.7, low: 1.8, slit: .3, nose: [.016, .013] },
  toyger: { w: .038, h: .033, up: .16, top: 1.8, low: 1.9, slit: .26, nose: [.021, .014] },
  mau: { w: .046, h: .039, up: .24, top: 1.8, low: 2, slit: .3, nose: [.016, .012] },
  bobtail: { w: .044, h: .034, up: .4, top: 1.6, low: 1.7, slit: .3, nose: [.016, .013] },
  manx: { w: .044, h: .042, up: .12, top: 2, low: 2.2, slit: .38, nose: [.018, .012] },
  curl: { w: .045, h: .039, up: .24, top: 1.9, low: 1.9, slit: .36, nose: [.016, .012] },
  cornish: { w: .044, h: .036, up: .34, top: 1.7, low: 1.8, slit: .3, nose: [.014, .012] },
  selkirk: { w: .047, h: .045, up: 0, top: 2.2, low: 2.3, slit: .44, nose: [.02, .012] },
  van: { w: .044, h: .038, up: .2, top: 1.8, low: 2, slit: .34, nose: [.018, .012] },
  chartreux: { w: .045, h: .041, up: .08, top: 2, low: 2.2, slit: .36, nose: [.019, .012] },
  birman: { w: .044, h: .041, up: .1, top: 2, low: 2.1, slit: .42, nose: [.018, .012] },
  burmese: { w: .046, h: .042, up: .06, top: 1.9, low: 2.3, slit: .4, nose: [.018, .011] },
  oriental: { w: .042, h: .03, up: .5, top: 1.5, low: 1.6, slit: .28, nose: [.014, .014] },
  somali: { w: .045, h: .036, up: .3, top: 1.7, low: 1.7, slit: .28, nose: [.015, .012] },
  snowshoe: { w: .044, h: .036, up: .24, top: 1.8, low: 1.9, slit: .34, nose: [.017, .012] },
  savannah: { w: .04, h: .034, up: .28, top: 1.8, low: 1.7, slit: .24, nose: [.021, .015] },
  lykoi: { w: .046, h: .04, up: .2, top: 1.9, low: 1.9, slit: .2, nose: [.02, .014] },
  mixed: { w: .042, h: .038, up: .14, top: 1.9, low: 2, slit: .32, nose: [.018, .012] }
};
const CLOSE = { cell: 80, parts: 3, from: 130, eyeTurn: .2, states: ['open', 'relaxed', 'shut', 'wide'], codes: '.kiedlpsnmtqhrog' }, MID = CLOSE.cell / 2;
/* a part is a square of letters, y upwards, with its middle at (MID + .5, MID + .5). M: how far one unit of the head to its left (our right) and one unit up go on the screen, in pixels: [ux, uy, vx, vy] */
function closeGrid() {
  const N = CLOSE.cell, g = Array.from({ length: N }, () => Array(N).fill('.')), put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (g[y]?.[x]) g[y][x] = c; };
  const line = (P, c, t = 1) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [x, y] = P[i], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) * 2)); for (let k = 0; k <= n; k++) for (let p = 0; p < t; p++) for (let q = 0; q < t; q++) put(a + (x - a) * k / n + p - (t - 1) / 2, b + (y - b) * k / n + q - (t - 1) / 2, c); } };
  const fill = (P, c) => { const Y = P.map(p => p[1]), X = P.map(p => p[0]), lo = l => Math.max(0, Math.floor(Math.min(...l))), hi = l => Math.min(N - 1, Math.ceil(Math.max(...l))); for (let y = lo(Y); y <= hi(Y); y++) for (let x = lo(X); x <= hi(X); x++) { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y + .5 !== P[j][1] > y + .5 && x + .5 < (P[j][0] - P[i][0]) * (y + .5 - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; if (on) g[y][x] = c; } };
  return { g, N, put, line, fill };
}
const through = M => (u, v) => [MID + .5 + u * M[0] + v * M[2], MID + .5 + u * M[1] + v * M[3]], backThrough = M => { const d = M[0] * M[3] - M[2] * M[1] || 1e-6; return (x, y) => { x -= MID; y -= MID; return [(x * M[3] - y * M[2]) / d, (y * M[0] - x * M[1]) / d]; }; };
/* one eye: a rounded shape with a thin dark rim all the way round and no lashes, an iris that is shaded by the lid and lit from below, an oval pupil and a clear shine on its upper side.
   left: the one with its outer corner to our left. dark: the fur around it is as dark as a lid, so a closed eye gets a lighter line */
function closeEye(B, M, state, left, dark) {
  const { g, N, put, line } = closeGrid(), side = left ? -1 : 1, at = through(M), back = backThrough(M), px = 1 / Math.hypot(M[2], M[3]), w = B.w * .405, h = Math.max(B.h * .96, 5 * px), arch = (u, p) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), p)), 1 / p), soft = state === 'relaxed' ? .3 : 1; // half shut the slant goes, or the cat would look cross
  /* where the middle of the eye runs: the outer corner is a little higher, the inner one dips */
  const lean = u => (u * side * B.up * .22 * soft - Math.pow(Math.max(0, -u * side - .4), 2) * .22) * h;
  if (state === 'shut') { const P = []; for (let i = -10; i <= 10; i++) { const u = i / 10 * 1.08; P.push(at(u * w, lean(u) * .7 + (.1 - arch(u / 1.08, 2) * .22) * h)); } line(P, dark ? 'r' : 'k', dark || h / px > 9 ? 2 : 1); return g; } // one quiet line
  const half = state === 'relaxed', wide = state === 'wide', sx = 1 / Math.hypot(M[0], M[1]), pw = (Math.round(w / sx * (wide ? .72 : Math.min(.54, B.slit * 1.2 + .08 + half * .04)) - .4) + .4) * sx /* whole pixels, or a narrow pupil gets a bump in the middle */, ph = h * (wide ? .43 : .41), inside = Array.from({ length: N }, () => Array(N).fill(0)), top = u => lean(u) + (half ? arch(u, 2) * .2 : arch(u, Math.max(1.9, B.top)) * .48) * h, low = u => lean(u) - arch(u, Math.max(2, B.low)) * .46 * h;
  const y0 = Math.max(0, MID - Math.ceil(w * Math.hypot(M[0], M[1]) + h / px * .8) - 4); // nothing of the eye lies farther out
  for (let y = y0; y < N - y0; y++) for (let x = y0; x < N - y0; x++) { const [a, v] = back(x, y), u = a / w; inside[y][x] = +(Math.abs(u) < 1 && v <= top(u) && v >= low(u)); }
  const is = (x, y) => inside[y]?.[x] || 0, big = h / px > 11.5;
  for (let y = y0; y < N - y0; y++) for (let x = y0; x < N - y0; x++) {
    const [a, v] = back(x, y), u = a / w;
    if (is(x, y)) { g[y][x] = (a / pw) ** 2 + (v / ph) ** 2 < 1 ? 'p' : top(u) - v < Math.max(px, h * (half ? .12 : .2)) ? 'd' : big && v - low(u) < h * .24 ? 'l' : 'i'; continue; } // darker below the lid, lighter at the bottom
    if (is(x - 1, y) || is(x + 1, y) || is(x, y - 1) || is(x, y + 1)) g[y][x] = 'k';
  }
  line([at(-side * w * .97, lean(-side)), at(-side * w * 1.1, lean(-side) - h * .07)], 'k'); // the inner corner
  /* the shine, on the same side of both eyes: half on the pupil, so it stands out on a light iris too */
  const X = B.w * Math.hypot(M[0], M[1]), H = h / px, n = Math.max(1, Math.round(X * .17)), m = half ? Math.max(1, n - 1) : n, gx = Math.round(MID - pw * .55 * X / B.w - n / 2), gy = Math.round(MID + (half ? H * .08 : H * .27)); for (let x = 0; x < n; x++) for (let y = 0; y < m; y++) if (is(gx + x, gy - y)) put(gx + x, gy - y, 's');
  return g;
}
/* the nose, the line below it and the mouth. L: points on the screen, seen from the middle of the nose: up is the upper lip from one corner to the other, low the edge of the lower jaw. open: 0 to 1 */
function closeMouth(B, M, L, open, dark) {
  const { g, N, put, line, fill } = closeGrid(), at = through(M), back = backThrough(M), sx = Math.hypot(M[0], M[1]), sy = Math.hypot(M[2], M[3]), W = Math.max(B.nose[0], 3 / sx) / 2, H = Math.max(B.nose[1], 3 / sy), q = P => P.map(p => [p[0] + MID + .5, p[1] + MID + .5]), up = q(L.up), low = q(L.low), mid = up.length >> 1, ink = dark ? 'r' : 'q', t = sy > 330 ? 2 : 1;
  if (open > .06) {
    fill([...up, ...low.slice().reverse()], 'o'); const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    if (open > .2) { const c = low[mid], T = low.slice(1, -1).map(p => mix(c, p, .8)), R = up.slice(1, -1).map((p, i) => mix(mix(low[i + 1], p, .5), mix(c, up[mid], .45), .35)); fill([...T, ...R.reverse()], 'g'); }
    if (open > .45) for (const i of [2, up.length - 3]) for (let k = 0; k < Math.max(2, sy * .008); k++) { const p = mix(up[i], low[i], (k + 1) / Math.max(6, sy * .035)); put(p[0], p[1], 's'); if (!k && t > 1) put(p[0] + 1, p[1], 's'); } // the two long teeth
    line(low, ink);
  }
  line([at(0, -H * .4), up[mid]], ink); line(up, ink);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [u, v] = back(x, y), f = (H * .6 - v) / H; if (f < 0 || f > 1) continue; const r = f < .35 ? .82 + f * .5 : 1 - Math.pow((f - .35) / .65, 1.5) * .86; if (Math.abs(u) <= W * r) g[y][x] = f < .3 && Math.abs(u) < W * .7 ? 't' : 'n'; }
  for (const s of [-1, 1]) line([at(s * W * .42, H * .02), at(s * W * .72, H * .14)], 'm'); return g;
}
/* the picture that holds the parts of the face that is on the screen now */
const closeSheet = (() => {
  let t = null; const N = CLOSE.cell, K = CLOSE.parts, was = Array(K).fill(''); return { get tex() { if (!t) { t = new THREE.DataTexture(new Uint8Array(N * K * N * 4), N * K, N, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; } return t; },
    lay(i, key, make) { if (was[i] === key) return; was[i] = key; const g = make(), d = this.tex.image.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[(y * N * K + i * N + x) * 4] = CLOSE.codes.indexOf(g[y][x]) * 16; t.needsUpdate = true; } };
})();
/* put part i of a face on the sheet. */
const closePart = (f, i, breed, right, up, ppu) => {
  const B = CLOSE_EYES[breed] || CLOSE_EYES.mixed, E = f.node.parent.matrixWorld.elements, a = f.nose ? 0 : (f.left ? -1 : 1) * CLOSE.eyeTurn, c = Math.cos(a), s = Math.sin(a), px = (x, y, z) => [(x * right.x + y * right.y + z * right.z) * ppu, (x * up.x + y * up.y + z * up.z) * ppu], U = px(E[0] * c - E[8] * s, E[1] * c - E[9] * s, E[2] * c - E[10] * s), V = px(E[4], E[5], E[6]);
  /* seen almost from the side a part would shrink to nothing: it keeps half its width */
  const k = Math.hypot(...U), full = Math.hypot(E[0], E[1], E[2]) * ppu; if (k < full * .5) { U[0] *= full * .5 / Math.max(k, .01); U[1] *= full * .5 / Math.max(k, .01); }
  const M = [...U, ...V].map(v => Math.round(v * 2) / 2), dark = !!f.dark; if (Math.abs(M[0] * M[3] - M[2] * M[1]) < full * full * .12) return false;
  if (!f.nose) { closeSheet.lay(i, [breed, M, f.state, f.left, dark].join(), () => closeEye(B, M, f.state || 'open', f.left, dark)); return true; }
  const o = f.node.getWorldPosition(new THREE.Vector3()), at = (bone, l) => l.map(p => { const w = bone.localToWorld(new THREE.Vector3(...p)).sub(o); return px(w.x, w.y, w.z).map(v => Math.round(v * 2) / 2); }), L = { up: at(f.lips.head, f.lips.up), low: at(f.lips.jaw, f.lips.low) }; L.low[0] = L.up[0]; L.low[L.low.length - 1] = L.up[L.up.length - 1];
  closeSheet.lay(i, [breed, M, L.up, L.low, f.open, dark].join(), () => closeMouth(B, M, L, f.open || 0, dark)); return true;
};
const closeMaterial = (uniforms, vertexShader) => new THREE.ShaderMaterial({ uniforms: { ...uniforms, st: { value: null } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: vertexShader.replace('gl_PointSize=8.', `gl_PointSize=${CLOSE.cell}.`), fragmentShader: `precision highp float;uniform highp sampler2D d;uniform sampler2D st;uniform highp vec2 r;uniform highp float span;uniform float see;uniform vec3 tint;varying vec3 vC,vI,vL,vP;
  void main(){
    vec2 p=floor(gl_FragCoord.xy)-floor(vP.xy+.5)+${CLOSE.cell / 2}.;if(p.x<0.||p.y<0.||p.x>${CLOSE.cell - 1}.||p.y>${CLOSE.cell - 1}.)discard;
    if(abs(texture2D(d,gl_FragCoord.xy/r).x*span-vP.z)>.09)discard;
    float v=floor(texture2D(st,vec2((floor(vC.x+.5)*${CLOSE.cell}.+p.x+.5)/${CLOSE.parts * CLOSE.cell}.,(p.y+.5)/${CLOSE.cell}.)).r*255./16.+.5);if(v<.5)discard;
    vec3 I=mix(vec3(dot(vI,vec3(.3,.59,.11))),vI,.92);/* the iris is a little less bright than in the small stamps, where it has 3 pixels to be seen */vec3 c=v<1.5?vL:v<2.5?I:v<3.5?I*vec3(.72,.66,.66):v<4.5?I*vec3(.6,.55,.6):v<5.5?mix(I,vec3(1.,.96,.78),.34):v<6.5?vL*.5:v<7.5?vec3(1.,.98,.94):v<8.5?vI:v<9.5?vI*.42:v<10.5?mix(vI,vec3(1.,.93,.88),.3):v<11.5?vec3(.24,.13,.16):v<12.5?(vL.g<.16?vec3(.62,.56,.6):vL):v<13.5?mix(vL,vec3(1.,.86,.8),.6):v<14.5?vec3(.33,.1,.14):vec3(.9,.5,.52);
    gl_FragColor=vec4(c*mix(vec3(1.),tint,.6),see*(v>12.5?1.:v>11.5?.32:v>10.5?.7:1.));}` });
