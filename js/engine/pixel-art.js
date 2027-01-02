/* pixel-art.js: turns the 3D scene into pixel art instead of small 3D.
   1. The scene is drawn into a tiny buffer that holds no colours, only: palette row, light level, object id, depth.
   2. "Ink" pass: light is smoothed, cut into flat steps, and one-pixel outlines are placed.
   3. "Clean" pass: stray single pixels are removed, faces are stamped from hand-drawn patterns,
      and each palette row + step becomes a colour. */

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- palette: one row per material, columns = outline, shadow, mid, light, highlight ---------- */
/* A row number is kept in the small buffer as red + 256 * the low seven bits of blue. The top bit of blue says "flat, no light on it".
   ROWS must be a lot more than all colours in the game: when it was 256, a long visit used them all up, and late things got the wrong colour */
const ROWS = 1024, ROW_OF = 'float rowOf(vec4 v){return floor(v.r*255.+.5)+256.*mod(floor(v.b*255.+.5),128.);}\n', asRow = (i, flat) => [`mod(${i}, 256.) / 255.`, `(floor(${i} / 256.) + ${flat ? '128.' : '0.'}) / 255.`];
const PALETTE = { data: new Uint8Array(8 * ROWS * 4), rows: new Map(), hex: {}, n: 1, tex: null };
PALETTE.tex = new THREE.DataTexture(PALETTE.data, 8, ROWS, THREE.RGBAFormat);
PALETTE.tex.minFilter = PALETTE.tex.magFilter = THREE.NearestFilter;
function shades(hexc) { // shadows lean violet, lights lean warm, as a pixel artist would pick them
  const c = new THREE.Color(hexc), mix = (k, toward, t) => c.clone().multiplyScalar(k).lerp(new THREE.Color(toward), t);
  return [mix(.34, 0x2a1830, .4), mix(.74, 0x5b4c86, .2), c, mix(1.1, 0xfff0cc, .15), mix(1.16, 0xfff6dc, .4)];
}
function setRow(i, cols) { cols.forEach((c, k) => PALETTE.data.set([...['r', 'g', 'b'].map(q => clamp(c[q], 0, 1) * 255), 255], (i * 8 + k) * 4)); PALETTE.tex.needsUpdate = true; }
function row(hexc) { // same colour, same row
  if (PALETTE.rows.has(hexc)) return PALETTE.rows.get(hexc);
  if (PALETTE.n > ROWS - 40) { // nearly full: borrow the closest colour there is
    let best = 1, bd = 1e9; const R = v => [v >> 16, v >> 8 & 255, v & 255], a = R(new THREE.Color(hexc).getHex()); for (const [h, i] of PALETTE.rows) { const b = R(new THREE.Color(h).getHex()), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < bd) { bd = d; best = i; } } return best;
  }
  const i = PALETTE.n++; PALETTE.rows.set(hexc, i); PALETTE.hex[i] = hexc; setRow(i, shades(hexc)); return i;
}
const EVEN = new Map(), evenRow = c => { if (!EVEN.has(c)) { const i = ownRow(c), o = shades(c); PALETTE.hex[i] = c; setRow(i, [o[0], o[2].clone().multiplyScalar(.77), o[2], o[2], o[2]]); EVEN.set(c, i); } return EVEN.get(c); }; // one colour with a darker shade of itself as shadow, but no lighter patches
const ownRow = c => { const i = PALETTE.n < ROWS - 1 ? PALETTE.n++ : ROWS - 2; setRow(i, Array(5).fill(new THREE.Color(c))); return i; }; // one flat colour that can change later

/* ---------- materials write data, not colour ---------- */
const RAMP = (() => { // plain light level, 0 to 1
  const d = new Uint8Array(64 * 4); for (let i = 0; i < 64; i++) { const v = clamp((i - 31.5) / 31.5, 0, 1) * 255; d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, 64, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const FAR_VIEW = { value: 0 }; // 1 when cats are small: use the simpler coat
function dataMaterial(index, id, lit = true) {
  const m = lit ? new THREE.MeshToonMaterial({ gradientMap: RAMP, opacity: id }) : new THREE.MeshBasicMaterial({ opacity: id });
  m.userData.row = index; const u = { value: index }, [r, b] = asRow('uRow', !lit);
  m.onBeforeCompile = s => {
    s.uniforms.uRow = u;
    s.fragmentShader = 'uniform float uRow;\n' + s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `gl_FragColor = vec4(${r}, ${lit ? 'outgoingLight.g' : '1.'}, ${b}, opacity);`);
  };
  m.customProgramCacheKey = () => 'data' + lit; return m;
}
function coatMaterial(id, uDirt, uSway, uWet = { value: 0 }) { // uWet: 0 dry to 1 soaked. A wet coat lies flat, so the cat turns out to be very thin, and it goes dark in streaks
  const m = new THREE.MeshToonMaterial({ gradientMap: RAMP, skinning: true, opacity: id }), mud = row(0x86684c), [r, b] = asRow('own', false);
  m.onBeforeCompile = s => {
    s.uniforms.uWet = uWet; s.uniforms.uDirt = uDirt; s.uniforms.uSway = uSway; s.uniforms.uFar = FAR_VIEW; s.uniforms.uMud = { value: mud };
    s.vertexShader = 'attribute vec2 aRow; attribute float aDirt, aTip; uniform vec3 uSway; uniform float uFar, uWet; flat varying float vRow; varying float vDirt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += uSway * aTip - objectNormal * uWet * (.022 + .05 * aTip); vDirt = aDirt; vRow = uFar > .5 ? aRow.y : aRow.x;');
    s.fragmentShader = 'uniform float uDirt, uMud, uWet; flat varying float vRow; varying float vDirt;\n' + s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `float own = floor((vDirt < uDirt ? uMud : vRow) + .5); gl_FragColor = vec4(${r}, outgoingLight.g * (1. - uWet * (fract(vDirt * 5.) < .4 ? .75 : .3)), ${b}, opacity);`);
  };
  m.customProgramCacheKey = () => 'coat'; return m;
}

/* ---------- face stamps ----------
   Each breed has its own eyes, drawn as the eye on the right of the screen (outer corner to the right) and mirrored for the other.
   k lid line, h lighter lid rim, i iris, d and e darker iris, p pupil, n nose. The highlight stays on the same side of both eyes:
   w / v = highlight on the right / left eye, otherwise iris; x / y = the same over a wide pupil.
   There is never a full ring: only an upper lid, so the look stays soft. */
const EYE_STATES = ['open', 'side', 'relaxed', 'shut', 'wide'];
const EYES = { // far, middle, close; each in the order of EYE_STATES
  ragdoll: [ // tall soft ovals; the mask is as dark as a lid, so a lighter rim (h) sets them apart from it
    ['i', 'i', 'k', 'k', 'i'],
    [['.i.', 'xpy', '.i.'], ['i.', 'pi', 'i.'], ['hhh', 'ipi'], ['h.h', '.h.'], ['.i.', 'xpy', 'ppp']],
    [['.hhh.', '.eee.', 'ixpyi', 'ipppi', '.eee.'], ['hh.', 'ee.', 'xpi', 'ppi', 'ee.'], ['.hhh.', 'ipppi', '.iii.'], ['h...h', '.hhh.'], ['.hhh.', '.ppp.', 'ixpyi', 'ipppi', '.ppp.']]],
  siamese: [ // almonds lifted at the outer corner; the inner corner is left open, so it is never a frown
    ['i', 'i', 'k', 'k', 'i'],
    [['.kk', 'ipi', 'i..'], ['.k', 'pi', 'i.'], ['.kk', 'ii.'], ['..k', 'kk.'], ['.kk', 'ppi', 'i..']],
    [['..kkk', '.ixyi', 'iippi', '.ii..'], ['.kk', 'xpi', 'pi.', 'i..'], ['..kkk', '.kppi', '.ii..'], ['....k', 'k..k.', '.kk..'], ['..kkk', '.xpyi', 'ipppi', '.ip..']]],
  bengal: [ // small almonds held in dark liner, with a clear upright pupil
    [['k', 'i'], ['k', 'i'], 'k', 'k', ['k', 'i']],
    [['kkk', 'ipk'], ['kk', 'pk'], ['kkk', '.i.'], ['k.k', '.k.'], ['kkk', 'ppk']],
    [['.kkk.', 'kwpvk', '.ipi.'], ['kk.', 'wpk', 'pi.'], ['.kkk.', 'kipik'], ['k...k', '.kkk.'], ['.kkk.', 'kxpyk', '.ppp.']]],
  persian: [ // the largest: full round discs, wide apart
    [['k', 'i'], ['k', 'i'], 'k', 'k', ['k', 'i']],
    [['kkk', 'xpy', 'iii', '.i.'], ['kk', 'pi', 'ii'], ['kkk', 'ipi'], ['k.k', '.k.'], ['kkk', 'xpy', 'ppp', '.i.']],
    [['.kkk.', 'ixpyi', 'ipppi', 'iiiii', '.ddd.'], ['kk.', 'xpi', 'ppi', 'iii', '.d.'], ['.kkk.', 'kipik', 'iiiii', '.ddd.'], ['k...k', '.kkk.'], ['.kkk.', 'pxpyp', 'ppppp', 'ipppi', '.ddd.']]],
  coon: [ // large and a little slanted, open underneath
    [['k', 'i'], ['k', 'i'], 'k', 'k', ['k', 'i']],
    [['.kk', 'ipi', '.i.'], ['kk', 'pi', 'i.'], ['.kk', 'ipi'], ['k.k', '.k.'], ['.kk', 'ppi', '.p.']],
    [['..kkk', 'kwpvi', '.ipii', '..ii.'], ['kk.', 'wpi', 'ppi', 'ii.'], ['..kkk', 'kkpii', '..ii.'], ['....k', 'kkkk.'], ['..kkk', 'kxpyi', '.ppp.', '..i..']]],
  sturdy: [ // rounded almonds with a level lid, calm rather than fierce
    [['k', 'i'], ['k', 'i'], 'k', 'k', ['k', 'i']],
    [['kkk', 'xpy', '.i.'], ['kk', 'pi', 'i.'], ['kkk', 'ipi'], ['k.k', '.k.'], ['kkk', 'xpy', '.p.']],
    [['.kkk.', 'ixpyi', 'iippi', '.iii.'], ['kk.', 'xpi', 'ppi', 'ii.'], ['.kkk.', 'kippk', '.iii.'], ['k...k', '.kkk.'], ['.kkk.', 'ixpyi', 'ipppi', '.ppi.']]],
  elf: [ // lemon shaped, wide open, set well apart
    ['i', 'i', 'k', 'k', 'i'],
    [['.k.', 'ipi', 'iii'], ['k.', 'pi', 'ii'], ['kkk', 'ipi'], ['k.k', '.k.'], ['.k.', 'xpy', 'ipi']],
    [['..kk.', '.wpvk', 'iipii', '.iii.'], ['.k.', 'wpk', 'pii', 'ii.'], ['..kk.', 'kipik', '.iii.'], ['k...k', '.kkk.'], ['..kk.', '.xpyk', 'ipppi', '.iii.']]]
};
const NOSES = [['.'], [['n']], [['nnn', '.n.'], ['nn', 'n.']]];
const FACE_ROWS = {}, STAMPS = [];
for (const b in EYES) { FACE_ROWS[b] = STAMPS.length; STAMPS.push(...EYES[b]); }
FACE_ROWS.nose = STAMPS.length; STAMPS.push(...NOSES);
const STAMP_TEX = (() => { // 8x8 cells
  const W = EYE_STATES.length * 8, H = STAMPS.length * 8, d = new Uint8Array(W * H * 4);
  STAMPS.forEach((set, r) => set.forEach((s, c) => [].concat(s).forEach((line, y, all) => [...line].forEach((ch, x) => {
    const X = c * 8 + 4 - Math.floor(line.length / 2) + x, Y = r * 8 + 4 + Math.ceil(all.length / 2) - 1 - y; d[(Y * W + X) * 4] = '.kipndwvxyhe'.indexOf(ch) * 20;
  }))));
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const MAX_STAMPS = 120; // eyes and noses, so 40 cats at once

// Reserve a room-shaded object id for the Hand preview (alpha byte 130).
const HAND_EDGE_ID = 130 / 255;
function pixelRenderer(canvas) {
  const [inkR, inkB] = asRow(ownRow(0x39ff70) + '.', false);
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  gl.setPixelRatio(1); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.BasicShadowMap; gl.setClearColor(0, 0);
  const near = 1, far = 110, N = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const A = new THREE.WebGLRenderTarget(8, 8, N), B = new THREE.WebGLRenderTarget(8, 8, Object.assign({ depthBuffer: false }, N));
  A.depthTexture = new THREE.DepthTexture(8, 8, THREE.UnsignedIntType);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, near, far), res = { value: new THREE.Vector2(8, 8) }, span = { value: far - near }, crease = { value: .2 }, keep = { value: 0 };
  const vert = 'void main(){gl_Position=vec4(position.xy,0.,1.);}', pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader, depthTest: false, depthWrite: false });
  const ink = pass({ a: { value: A.texture }, d: { value: A.depthTexture }, r: res, span, crease }, `
    precision highp float;uniform sampler2D a;uniform highp sampler2D d;uniform highp vec2 r;uniform highp float span,crease;
    ${ROW_OF}    vec4 T(vec2 o){return texture2D(a,(gl_FragCoord.xy+o)/r);}
    float Z(vec2 o){return texture2D(d,(gl_FragCoord.xy+o)/r).x*span;}
    bool same(float x,float y){return abs(x-y)<.02;}
    bool handEdge(vec4 p){return abs(p.a-130./255.)<.5/255.;}
    void main(){
      vec4 t=T(vec2(0.));float z=Z(vec2(0.));bool room=same(t.a,.5);
      vec2 o[4];o[0]=vec2(0.,-1.);o[1]=vec2(1.,0.);o[2]=vec2(-1.,0.);o[3]=vec2(0.,1.);
      // outline sits just outside cats and toys, so thin legs keep their colour
      for(int i=0;i<4;i++){vec4 q=T(o[i]);
        // Trace the outside of the visible silhouette, including flat puddles.
        if(handEdge(q)&&!handEdge(t)&&room&&Z(o[i])<z+.09){
          gl_FragColor=vec4(${inkR},0.,${inkB},q.a);return;
        }
        if(q.a>.02&&!same(q.a,.5)&&!same(q.a,t.a)&&q.b<.5&&Z(o[i])<z-.03){gl_FragColor=vec4(q.r,0.,q.b,q.a);return;}}
      if(t.a<.02){gl_FragColor=vec4(0.);return;}
      if(t.b>.5){gl_FragColor=vec4(t.r,2./8.,t.b,t.a);return;}
      // average the light over the neighbourhood, then cut it into flat steps
      float L=0.,W=0.;
      for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 p=vec2(float(x),float(y));vec4 q=T(p);if(same(q.a,t.a)&&abs(Z(p)-z)<.12&&(!room||rowOf(q)==rowOf(t))){float w=(x==0?2.:1.)*(y==0?2.:1.);L+=q.g*w;W+=w;}}
      L/=max(W,1.);
      float s=room?(L<.05?1.:L<.6?2.:3.):(L<.2?1.:L<.74?2.:3.);
      // a phone may count depth in coarse steps, so a light edge also needs a change of light or colour beside it: a flat floor or wall can never get stripes
      float fold=0.,ridge=0.,turn=0.;
      for(int i=0;i<4;i++){vec4 c=T(o[i]);float q=Z(o[i])-z;bool obj=same(c.a,t.a);if(abs(c.g-t.g)>.02||rowOf(c)!=rowOf(t))turn=1.;if(obj&&q>(room?crease:max(.085,crease-.12)))fold=1.;if(T(o[i]).a<.02)fold=1.;ridge+=clamp(q,-.06,.06);}
      if(fold>.5)s=room?max(1.,s-1.):1.;
      else if(room&&turn>.5&&ridge>.05&&s>1.5)s=min(4.,s+1.);
      gl_FragColor=vec4(t.r,s/8.,t.b,t.a);}`);
  const see = { value: 1 }, tint = { value: new THREE.Color(1, 1, 1) }, back = { value: new THREE.Color() };
  const LU = { inHouse: { value: 0 }, uPx: { value: 1 }, O: { value: new THREE.Vector3() }, Rt: { value: new THREE.Vector3() }, Up: { value: new THREE.Vector3() }, Dr: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3(1, 1, 1) }, uSun: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(1, -1, 1) }, uWin: { value: Array.from({ length: 8 }, () => new THREE.Vector3(-1, 0, 0)) }, uLamp: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }, uGlow: { value: Array.from({ length: 12 }, () => new THREE.Vector3()) } };
  const clean = pass({ a: { value: B.texture }, d: { value: A.depthTexture }, pal: { value: PALETTE.tex }, st: { value: STAMP_TEX }, keep, r: res, span, tint, back, see, ...LU }, `
    precision highp float;uniform sampler2D a,pal,st;uniform highp sampler2D d;uniform highp vec2 r;uniform highp float span;uniform float keep,see;uniform vec3 tint,back;
    uniform float inHouse;uniform highp float uPx;uniform highp vec3 O,Rt,Up,Dr;uniform vec3 uAmb,uSun;uniform highp vec3 uDir;uniform highp vec3 uWin[8];uniform highp vec4 uLamp[12];uniform vec3 uGlow[12];
    highp vec3 W(vec2 o){highp vec2 q=gl_FragCoord.xy+o;highp float z=texture2D(d,q/r).x*span+1.;q=(q-r*.5)*uPx;return O+Rt*q.x+Up*q.y-Dr*z;}
    bool pane(float u,float y){return abs(u)<.785&&y>1.25&&y<2.8;}
    // the light at this pixel: what comes through the windows lies on everything flat, in the shape of the panes. Lamps fade out in steps
    vec3 light(){highp vec3 p=W(vec2(0.));vec3 k=uAmb;float top=min(abs(W(vec2(0.,1.)).y-p.y),abs(W(vec2(0.,-1.)).y-p.y))<uPx*.5?1.:0.;
      for(int i=0;i<8;i++){if(uWin[i].x<-.5)continue;bool l=uWin[i].x<.5;highp float a=(l?p.x:p.z)-uWin[i].y,m=(l?p.z:p.x)-uWin[i].z;if(a<.14&&a>-.2&&pane(m,p.y))return vec3(1.);
        if(top>.5&&a>.3){highp float t=a/(l?uDir.x:uDir.z);highp float u=m-(l?uDir.z:uDir.x)*t,y=p.y-uDir.y*t;if(pane(u,y)&&abs(u)>.045&&abs(y-2.07)>.045)k+=uSun;}}
      for(int i=0;i<12;i++){if(uLamp[i].w<=0.)continue;highp vec3 q=p-uLamp[i].xyz;q.y*=.5;float g=1.-length(q)/uLamp[i].w;if(g>0.){g=floor(g*6.+.5)/6.;k+=uGlow[i]*min(1.,g*g*1.7);}}
      return min(k,vec3(1.32));}
    ${ROW_OF}    vec4 T(vec2 o){return texture2D(a,(gl_FragCoord.xy+o)/r);}
    bool eq(vec4 x,vec4 y){return rowOf(x)==rowOf(y)&&abs(x.g-y.g)<.02;}
    void main(){
      vec4 t=T(vec2(0.)),n[4];n[0]=T(vec2(1.,0.));n[1]=T(vec2(-1.,0.));n[2]=T(vec2(0.,1.));n[3]=T(vec2(0.,-1.));
      // a pixel that matches nothing around it joins its neighbours
      if((t.g>.06||t.a<.02)&&!(keep>.5&&t.b>.5)){float c=0.;for(int i=0;i<4;i++)if(eq(n[i],t))c++;
        if(c<.5){float best=0.;vec4 pick=t;for(int i=0;i<4;i++){if(n[i].g<.06||abs(n[i].a-t.a)>.02)continue;float m=1.;for(int j=0;j<4;j++)if(i!=j&&eq(n[i],n[j]))m++;if(m>best){best=m;pick=n[i];}}t=pick;}}
      if(t.a<.02){gl_FragColor=vec4(back,see);return;}
      vec3 k=texture2D(pal,vec2((floor(t.g*8.+.5)+.5)/8.,(rowOf(t)+.5)/${ROWS}.)).rgb;
      if(t.b<.5)k*=tint;if(inHouse>.5)k*=light();
      gl_FragColor=vec4(k,see);}`); clean.transparent = true;
  /* faces are drawn last, as 8 by 8 squares, so any number of cats can have one */
  const SG = new THREE.BufferGeometry(), SA = {}; for (const [n, k] of [['position', 3], ['cell', 3], ['col', 3], ['lid', 3]]) SG.setAttribute(n, SA[n] = new THREE.BufferAttribute(new Float32Array(MAX_STAMPS * k), k).setUsage(THREE.DynamicDrawUsage));
  const face = new THREE.ShaderMaterial({ uniforms: { d: { value: A.depthTexture }, st: { value: STAMP_TEX }, r: res, span, tint, see }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec3 cell,col,lid;uniform vec2 r;varying vec3 vC,vI,vL;varying vec3 vP;void main(){vC=cell;vI=col;vL=lid;vP=position;gl_Position=vec4(position.xy/r*2.-1.,0.,1.);gl_PointSize=8.;}',
    fragmentShader: `precision highp float;uniform highp sampler2D d;uniform sampler2D st;uniform highp vec2 r;uniform highp float span;uniform float see;uniform vec3 tint;varying vec3 vC,vI,vL,vP;
    void main(){
      vec2 p=floor(gl_FragCoord.xy)-floor(vP.xy+.5)+4.;if(p.x<0.||p.y<0.||p.x>7.||p.y>7.)discard;
      if(abs(texture2D(d,gl_FragCoord.xy/r).x*span-vP.z)>.12)discard;
      bool flip=vC.z>.5;if(flip)p.x=8.-p.x;if(p.x>7.)discard;
      float v=floor(texture2D(st,vec2((floor(vC.x+.5)*8.+p.x+.5)/${EYE_STATES.length * 8}.,(floor(vC.y+.5)*8.+p.y+.5)/${STAMPS.length * 8}.)).r*255./20.+.5);if(v<.5)discard;
      vec3 iris=vI,pupil=vL*.6,shine=vec3(1.,.98,.94);
      vec3 e=v<1.5?vL:v<2.5?iris:v<3.5?pupil:v<4.5?iris:v<5.5?iris*vec3(.8,.72,.7):v<6.5?(flip?iris:shine):v<7.5?(flip?shine:iris):v<8.5?(flip?pupil:shine):v<9.5?(flip?shine:pupil):v<10.5?mix(vL,vec3(.86,.68,.52),.5):iris*vec3(.6,.62,.72);
      float lum=(vC.x-floor(vC.x+.5))*2.5,glow=(vC.z-(flip?1.:0.))*2.5;vec3 o=e*mix(vec3(1.),tint,.6)*lum; // lum: how light it is there. glow: eyes that shine in the dark
      if(glow>.02&&v>1.5&&v<2.5||glow>.02&&v>3.5&&v<5.5||glow>.02&&v>10.5)o=mix(o,min(iris*1.5+vec3(.12,.2,.06),vec3(1.)),glow);else if(glow>.02&&v>5.5&&v<9.5)o=mix(o,vec3(1.,1.,.86),glow);
      gl_FragColor=vec4(o,see);}` });
  let near2 = null; // the same squares, larger, for a camera right in front of a cat (close-face.js)
  const points = new THREE.Points(SG, face), ps = new THREE.Scene(); points.frustumCulled = false; ps.add(points); let shown = 0;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), clean), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  // 30 degrees up and 45 round: floor and wall edges run exactly two pixels across for one down
  const dir = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion();
  const self = {
    gl, cam, catScale: 1, close: '', w: 8, h: 8, ppu: 40, back: back.value, tint: tint.value, right, up, dir, keep, // keep: leave one-pixel lettering and wires alone
    size(w, h) { self.w = w; self.h = h; gl.setSize(w, h, false); A.setSize(w, h); B.setSize(w, h); res.value.set(w, h); },
    /* look down from el radians above the floor, az radians round from the front */
    turn(el, az) { dir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)); right.set(Math.cos(az), 0, -Math.sin(az)); up.crossVectors(dir, right); },
    /* centre on p with ppu pixels per world unit; the camera only ever stands on whole pixels */
    aim(p, ppu, shift) {
      self.ppu = ppu; crease.value = Math.max(.2, dir.y < .4 && dir.y > .1 ? 1.5 / ppu / Math.tan(Math.asin(dir.y)) : 0); const px = 1 / ppu, hw = self.w * px / 2, hh = self.h * px / 2, sn = (v, odd) => (Math.round(v * ppu) + (odd ? .5 : 0)) * px;
      cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
      cam.position.set(0, 0, 0).addScaledVector(right, sn(p.dot(right), self.w % 2)).addScaledVector(up, sn(p.dot(up) - shift * 2 * hh, self.h % 2) + px * .25).addScaledVector(dir, 50);
      cam.up.set(0, 1, 0); cam.lookAt(v3.copy(cam.position).sub(dir)); cam.updateMatrixWorld();
    },
    /* move an object by less than a pixel so that it stands on the grid */
    snap(o) { const px = 1 / self.ppu, a = o.position.dot(right), b = o.position.dot(up); o.position.addScaledVector(right, Math.round(a / px) * px - a).addScaledVector(up, Math.round(b / px) * px - b); },
    /* faces: list of {node, breed, left, state, color, lid} */
    faces(list) { self.last = list; list = list.filter(f => !f.off);
      const close = self.close && self.ppu > CLOSE.from; if (close) { near2 ||= closeMaterial(face.uniforms, face.vertexShader); near2.uniforms.st.value = closeSheet.tex; } points.material = close ? near2 : face;
      const seen = self.ppu * self.catScale, size = seen < 60 ? 0 : seen < 88 ? 1 : 2;
      shown = 0;
      for (const f of list) {
        if (shown >= MAX_STAMPS) break; if (!f) continue;
        f.node.updateWorldMatrix(true, false); v3.set(0, 0, 1).applyQuaternion(f.node.getWorldQuaternion(q4)); const face = v3.dot(dir), side = v3.dot(right);
        if (face < .18) continue; f.node.getWorldPosition(v3); const z = -v3.clone().applyMatrix4(cam.matrixWorldInverse).z - near, p = v3.project(cam); if (Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) continue; const i = shown; if (close && (i >= CLOSE.parts || !closePart(f, i, self.close, right, up, self.ppu))) continue; shown++;
        SA.position.setXYZ(i, Math.floor((p.x + 1) / 2 * self.w), Math.floor((p.y + 1) / 2 * self.h), z);
        const st = f.nose ? +(face < .62) : face < .6 ? (f.state === 'shut' || f.state === 'relaxed' ? 3 : 1) : EYE_STATES.indexOf(f.state || 'open');
        if (close) SA.cell.setXYZ(i, i, 0, 0); else SA.cell.setXYZ(i, st + (self.room ? clamp(f.lum ?? 1, 0, 1) : 1) * .4, FACE_ROWS[f.nose ? 'nose' : f.breed] + (f.size ?? size), ((f.nose ? side < 0 : f.left) ? 1 : 0) + (self.room ? f.glow || 0 : 0) * .4); SA.col.setXYZ(i, f.color.r, f.color.g, f.color.b); const lid = close && f.near || f.lid; if (lid) SA.lid.setXYZ(i, lid.r, lid.g, lid.b);
      }
      for (const n in SA) SA[n].needsUpdate = true; SG.setDrawRange(0, shown);
    },
    /* the light of a house: its dark, its windows and its lamps (daylight.js). null for every other picture */
    room: null,
    light() {
      const R = self.room; LU.inHouse.value = R ? 1 : 0; if (!R) return; LU.uPx.value = 1 / self.ppu; LU.O.value.copy(cam.position); LU.Rt.value = right; LU.Up.value = up; LU.Dr.value = dir; LU.uAmb.value.set(...R.amb); LU.uSun.value.set(...R.sun); LU.uDir.value.set(...R.dir);
      LU.uWin.value.forEach((v, i) => { const w = R.wins[i]; if (w) v.set(w.left ? 0 : 1, w.at, w.mid); else v.x = -1; }); LU.uLamp.value.forEach((v, i) => { const l = R.lamps[i]; if (l) { v.set(...l.p, l.r); LU.uGlow.value[i].set(...l.c); } else v.w = 0; });
    },
    /* ghosts: things to see through. The picture is drawn without them, and then once more with them, half over it */
    draw(scene, ghosts) {
      if (ghosts?.length) { const all = self.last; ghosts.forEach(g => g.visible = false); self.faces(all.filter(f => { for (let o = f.node; o; o = o.parent) if (ghosts.includes(o)) return false; return true; })); self.draw(scene); ghosts.forEach(g => g.visible = true); self.faces(all); see.value = .45; gl.autoClear = false; self.paint(scene); gl.autoClear = true; see.value = 1; return; }
      self.paint(scene);
    },
    paint(scene) {
      self.light();      FAR_VIEW.value = self.ppu * self.catScale < 60 ? 1 : 0;
      gl.setRenderTarget(A); gl.clear(); gl.render(scene, cam);
      quad.material = ink; gl.setRenderTarget(B); gl.clear(); gl.render(qs, cam);
      quad.material = clean; gl.setRenderTarget(null); gl.render(qs, cam); if (shown) { const c = gl.autoClear; gl.autoClear = false; gl.render(ps, cam); gl.autoClear = c; }
    },
    project(v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * self.w, (1 - p.y) / 2 * self.h]; },
    ray(x, y) { return [new THREE.Vector3(x / self.w * 2 - 1, 1 - y / self.h * 2, -1).unproject(cam), dir.clone().negate()]; },
    floorAt(nx, ny, y = 0) { const a = new THREE.Vector3(nx, ny, -1).unproject(cam); const t = (a.y - y) / dir.y; return a.addScaledVector(dir, -t); }
  };
  self.turn(Math.PI / 6, Math.PI / 4); return self;
}
