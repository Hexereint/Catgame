/* close-face.js: eyes and noses for when the camera is right in front of a cat. The small stamps of pixel-art.js are 5 pixels wide at most, and here an eye has 9 to 17.
   Each breed is a few measures instead of a drawing for every size. From them the eye is drawn pixel by pixel in the size that is on the screen now,
   open, wide, half shut and shut, from the front and turned away, with the light on the same side of both eyes. */
const CLOSE_EYES = { // w, h: size in world units. up: how much the outer corner is lifted. in, top, low: roundness of the inner side, the upper and the lower lid (2 is a circle, less is a pointed almond). slit: width of the pupil. line: dark line below as well (1) or only above (0). nose: width and height
  coon: { w: .043, h: .036, up: .3, top: 1.7, low: 1.9, slit: .3, line: 0, nose: [.021, .014] },
  ragdoll: { w: .043, h: .039, up: .14, top: 1.9, low: 2, slit: .42, line: 0, nose: [.018, .013] },
  forest: { w: .045, h: .034, up: .42, top: 1.6, low: 1.7, slit: .28, line: 1, nose: [.018, .015] },
  siberian: { w: .043, h: .039, up: .2, top: 1.9, low: 2.2, slit: .36, line: 0, nose: [.02, .013] },
  british: { w: .045, h: .045, up: 0, top: 2.2, low: 2.3, slit: .4, line: 0, nose: [.019, .012] },
  persian: { w: .05, h: .049, up: -.06, top: 2.3, low: 2.3, slit: .5, line: 0, nose: [.02, .01] },
  angora: { w: .043, h: .035, up: .36, top: 1.6, low: 1.8, slit: .3, line: 0, nose: [.014, .012] },
  exotic: { w: .05, h: .048, up: 0, top: 2.2, low: 2.4, slit: .46, line: 0, nose: [.02, .01] },
  american: { w: .042, h: .039, up: .12, top: 1.9, low: 2.2, slit: .34, line: 0, nose: [.018, .012] },
  bengal: { w: .042, h: .036, up: .2, top: 1.8, low: 1.8, slit: .22, line: 1, nose: [.02, .014] },
  russian: { w: .044, h: .036, up: .26, top: 1.7, low: 1.9, slit: .3, line: 0, nose: [.015, .012] },
  abyssinian: { w: .044, h: .035, up: .26, top: 1.6, low: 1.7, slit: .24, line: 1, nose: [.015, .012] },
  sphynx: { w: .048, h: .04, up: .3, top: 1.6, low: 1.8, slit: .3, line: 0, nose: [.017, .012] },
  devon: { w: .049, h: .044, up: .2, top: 1.8, low: 2.1, slit: .36, line: 0, nose: [.016, .011] },
  siamese: { w: .043, h: .03, up: .5, top: 1.5, low: 1.6, slit: .28, line: 1, nose: [.015, .014] },
  munchkin: { w: .043, h: .041, up: .1, top: 2, low: 2, slit: .4, line: 0, nose: [.017, .012] },
  bombay: { w: .042, h: .041, up: .06, top: 2, low: 2.2, slit: .32, line: 0, nose: [.018, .012] },
  singapura: { w: .048, h: .042, up: .18, top: 1.8, low: 1.9, slit: .4, line: 1, nose: [.015, .011] },
  khao: { w: .043, h: .035, up: .32, top: 1.7, low: 1.8, slit: .3, line: 0, nose: [.016, .013] },
  toyger: { w: .038, h: .033, up: .16, top: 1.8, low: 1.9, slit: .26, line: 1, nose: [.021, .014] },
  mixed: { w: .042, h: .038, up: .14, top: 1.9, low: 2, slit: .32, line: 0, nose: [.018, .012] }
};
const CLOSE = { cell: 32, from: 130, scales: [150, 190, 230, 270, 310, 350, 400, 470], turns: [1, .74, .5], states: ['open', 'relaxed', 'shut', 'wide'], codes: '.kiedlpsnmtqh' }; CLOSE.cols = CLOSE.states.length * CLOSE.turns.length * 2 + CLOSE.turns.length;
/* one eye as rows of letters. right: the one on the right of the picture, its outer corner to the right */
function closeEye(B, s, state, turn, right) {
  const W = Math.max(4, Math.round(B.w * s * turn)), H = Math.max(5, Math.round(B.h * s)), N = CLOSE.cell, C = N / 2, g = Array.from({ length: N }, () => Array(N).fill('.')), side = right ? 1 : -1, put = (x, y, c) => { if (g[y]?.[x]) g[y][x] = c; }, thick = Math.max(1, Math.round(s / 210));
  const lean = u => -Math.round(u * side * B.up * H * .34), col = x => (x + .5 - W / 2) / (W / 2), x0 = Math.round(C - W / 2), arch = (u, p) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), p)), 1 / p);
  if (state === 'shut') { // a soft bow, with the lashes at the outer corner
    for (let x = 0; x < W; x++) { const u = col(x), y = C + lean(u) + Math.round(arch(u, 2) * H * .2); for (let j = 0; j < thick + 1; j++) put(x0 + x, y + j, 'k'); put(x0 + x, y - 1 - Math.round(H * .16), Math.abs(u) < .75 ? 'h' : '.'); } const e = right ? x0 + W : x0 - 1; put(e, C + lean(side) - 1, 'k'); put(e + side, C + lean(side) - 2, 'k'); return g;
  }
  const half = state === 'relaxed', wide = state === 'wide', pw = Math.max(half ? .5 : 1, W * (wide ? .72 : half ? B.slit * 1.35 : B.slit) / 2), ph = H * (wide ? .43 : .4), tops = [], lows = [];
  for (let x = 0; x < W; x++) { const u = col(x), o = C + lean(u), t = half ? Math.min(arch(u, B.top) * .46, .06 + arch(u, 2) * .06) : arch(u, B.top) * .5, a = Math.round(o - t * H), b = Math.max(a, Math.round(o + arch(u, B.low) * .46 * H) - 1); tops.push(a); lows.push(b);
    for (let y = a; y <= b; y++) { const X = x + .5 - W / 2, Y = y + .5 - C, edge = y === b || x === 0 || x === W - 1; put(x0 + x, y, (X / pw) ** 2 + (Y / ph) ** 2 < 1 ? 'p' : y - a < Math.max(1, H * .16) ? 'd' : edge ? 'e' : Y > H * .16 && Math.abs(X) < W * .36 ? 'l' : 'i'); }
    for (let j = 1; j <= thick; j++) put(x0 + x, a - j, 'k'); if (B.line) put(x0 + x, b + 1, 'k'); else if (Math.abs(u) < .8) put(x0 + x, b + 1, 'h'); if (half) put(x0 + x, a - thick - Math.max(1, Math.round(arch(u, 2) * H * .2)), Math.abs(u) < .8 ? 'h' : '.');
  }
  const e = right ? x0 + W : x0 - 1, i = right ? x0 - 1 : x0 + W, ey = tops[right ? W - 1 : 0]; put(e, ey, 'k'); put(e, ey - 1, 'k'); if (thick > 1 || B.line) put(e + side, ey - 1, 'k'); if (B.line) { put(i, lows[right ? 0 : W - 1], 'k'); put(i, lows[right ? 0 : W - 1] + 1, 'k'); } // the corners
  const n = Math.max(1, Math.round(W * .2)), sx = Math.round(C - W * .22), sy = half ? Math.round(C + H * .02) : Math.round(C - H * .3); for (let x = 0; x < n; x++) for (let y = 0; y < (half ? 1 : n); y++) if (g[sy + y]?.[sx + x] && !'.kh'.includes(g[sy + y][sx + x])) put(sx + x, sy + y, 's'); if (!half && W > 7) { const x = Math.round(C + W * .16), y = Math.round(C + H * .16); if (!'.kh'.includes(g[y][x])) put(x, y, 's'); } // the light
  return g;
}
/* the nose, the line below it and the mouth */
function closeNose(B, s, turn) {
  const N = CLOSE.cell, C = N / 2, g = Array.from({ length: N }, () => Array(N).fill('.')), put = (x, y, c) => { if (g[y]?.[x]) g[y][x] = c; }, W = Math.max(3, Math.round(B.nose[0] * s * turn) | 1), H = Math.max(3, Math.round(B.nose[1] * s)), m = W >> 1, y0 = C - Math.round(H * .6);
  for (let y = 0; y < H; y++) { const f = y / (H - 1), r = Math.round(m * (f < .35 ? .82 + f * .5 : 1 - Math.pow((f - .35) / .65, 1.5) * .86)); for (let x = -r; x <= r; x++) put(C + x, y0 + y, f < .3 && Math.abs(x) < r ? 't' : 'n'); }
  const a = Math.max(1, Math.round(m * .5)), b = y0 + Math.round(H * .5); for (const q of [-1, 1]) { put(C + q * a, b, 'm'); if (m > 2) put(C + q * (a + 1), b - 1, 'm'); } // nostrils
  const L = Math.max(1, Math.round(s / 90)), R = Math.max(2, Math.round(s * .017 * turn)); let y = y0 + H; for (let i = 0; i < L; i++) put(C, y++, 'q'); for (const q of [-1, 1]) for (let x = 1; x <= R; x++) put(C + q * x, y + Math.round(Math.sin(x / R * Math.PI * .8) * Math.max(1, s / 130)) - (x === R ? 1 : 0), 'q'); put(C, y, 'q'); return g;
}
const closeSheet = (() => { // one texture for each breed: a row of cells for every size
  const known = {}; return breed => known[breed] ||= (() => {
    const B = CLOSE_EYES[breed] || CLOSE_EYES.mixed, N = CLOSE.cell, W = CLOSE.cols * N, H = CLOSE.scales.length * N, d = new Uint8Array(W * H * 4), lay = (g, c, r) => g.forEach((l, y) => l.forEach((ch, x) => { d[((r * N + N - 1 - y) * W + c * N + x) * 4] = CLOSE.codes.indexOf(ch) * 16; }));
    CLOSE.scales.forEach((s, r) => { let c = 0; for (const st of CLOSE.states) for (const t of CLOSE.turns) for (const right of [true, false]) lay(closeEye(B, s, st, t, right), c++, r); for (const t of CLOSE.turns) lay(closeNose(B, s, t), c++, r); });
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
  })();
})();
/* the cell for a face: face is 1 when it looks straight at you and 0 from the side */
const closeCell = (f, face, scale) => { const S = CLOSE.scales, r = S.reduce((b, s, i) => Math.abs(s - scale) < Math.abs(S[b] - scale) ? i : b, 0), t = face > .78 ? 0 : face > .5 ? 1 : 2, T = CLOSE.turns.length; return [f.nose ? CLOSE.states.length * T * 2 + t : (Math.max(0, CLOSE.states.indexOf(f.state || 'open')) * T + t) * 2 + (f.left ? 1 : 0), r]; };
const closeMaterial = (uniforms, vertexShader) => new THREE.ShaderMaterial({ uniforms: { ...uniforms, st: { value: null } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: vertexShader.replace('gl_PointSize=8.', `gl_PointSize=${CLOSE.cell}.`), fragmentShader: `precision highp float;uniform highp sampler2D d;uniform sampler2D st;uniform highp vec2 r;uniform highp float span;uniform float see;uniform vec3 tint;varying vec3 vC,vI,vL,vP;
  void main(){
    vec2 p=floor(gl_FragCoord.xy)-floor(vP.xy+.5)+${CLOSE.cell / 2}.;if(p.x<0.||p.y<0.||p.x>${CLOSE.cell - 1}.||p.y>${CLOSE.cell - 1}.)discard;
    if(abs(texture2D(d,gl_FragCoord.xy/r).x*span-vP.z)>.09)discard;
    float v=floor(texture2D(st,vec2((floor(vC.x+.5)*${CLOSE.cell}.+p.x+.5)/${CLOSE.cols * CLOSE.cell}.,(floor(vC.y+.5)*${CLOSE.cell}.+p.y+.5)/${CLOSE.scales.length * CLOSE.cell}.)).r*255./16.+.5);if(v<.5)discard;
    vec3 c=v<1.5?vL:v<2.5?vI:v<3.5?vI*vec3(.72,.66,.66):v<4.5?vI*vec3(.5,.46,.52):v<5.5?mix(vI,vec3(1.,.96,.78),.34):v<6.5?vL*.5:v<7.5?vec3(1.,.98,.94):v<8.5?vI:v<9.5?vI*.42:v<10.5?mix(vI,vec3(1.,.93,.88),.3):v<11.5?vec3(.24,.13,.16):vL.g<.16?vec3(.62,.56,.6):vL;
    gl_FragColor=vec4(c*mix(vec3(1.),tint,.6),see*(v>11.5?.32:v>10.5?.6:1.));}` });
