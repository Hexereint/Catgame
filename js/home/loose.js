/* loose.js: things that roll, tip and fall, and how paws and the player's hand move them.
   Small rigid bodies against the room's furniture; an item at rest sleeps until something disturbs it. */
const PHYS = { g: 7, bounce: .28, grip: .5, steps: 4, lift: .16, throwCap: 3.4 };
const PTOYS = ['ball', 'yarn', 'mouse', 'feather', 'spring', 'robo', 'kicker', 'flopfish', 'treatball', 'paperbag', 'balltower', 'cucumber', ...Object.keys(PLUSHIES)]; // toys that lie on the floor and roll. robo drives by itself (playthings.js), and toybox.js handles special toys
let solids = [], RX = 2.2, RZ = 2.2; // the furniture and walls of the room on show, as boxes: [x0, y0, z0, x1, y1, z1]
const TOPS = { table: .625, coffee: .415, tsquare: .625, toval: .45, tside: .555, dresser: .965, books: 1.62, boxes: 1.08, lamps: .53, tabletoad: .575, tablemac: .565, kotatsu: .395, tablepot: .68 };
function solidsOf(r) {
  RX = ROOMSIZE[r].w * SQ / 2; RZ = ROOMSIZE[r].d * SQ / 2; solids = spotsIn(r).filter(f => !FURN[f.kind].flat && !USES[f.kind]?.tunnel).map(f => { const p = placeOf3(f), F = FURN[f.kind], a = f.turn * Math.PI / 4, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), k = f.turn % 2 ? .75 : 1, w = (F.w * SQ / 2 - .05) * k, d = (F.d * SQ / 2 - .05) * k, x = w * c + d * s, z = w * s + d * c; if (f.on != null) return [p.x - .2, p.y, p.z - .2, p.x + .2, p.y + Math.min(F.h, 1.1) - (F.foot || 0), p.z + .2]; return [p.x - x, -.1, p.z - z, p.x + x, f.kind === 'sill' ? F.h : TOPS[f.kind] || Math.min(F.h, 1.1), p.z + z]; }); const L = houseNow(), box = ([x, z, w, d], y) => [toX(r, x), -.1, toZ(r, z), toX(r, x + w), y, toZ(r, z + d)];
  for (const s of solids) if (s[4] === FURN.sill.h && s[1] < 0) s[1] = 1.08; for (const b of L.bushes || []) solids.push(box(b, .6)); L.map.forEach((l, j) => l.forEach((c, i) => { if (c !== '#' || L.map[j - 1]?.[i] === '#') return; let n = 1; while (L.map[j + n]?.[i] === '#') n++; const s = box([i, j, 1, n], .95); s[0] += .17; s[3] -= .17; solids.push(s); }));
  for (const e of L.empty) solids.push(Object.assign(box(e, 9), { none: 1 })); // outside: nothing can roll there, but a finger may pass over it
}
function buildItems(scene) {
  const root = new THREE.Group(); scene.add(root);
  const list = [], v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const part = (g, geo, c, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, toon(c, TOY_ID)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 12), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = r => new THREE.SphereGeometry(r, 12, 10);
  /* h: half size of a box or upright cylinder; r: radius of a ball. On the finished thing the radius is rad, because r is the room it is in */
  function item(name, o, home, build) {
    const g = new THREE.Group(); root.add(g); build(g); const h = o.r ? v(o.r, o.r, o.r) : v(...o.h), m = o.m || 1, pts = [];
    if (!o.r && !o.tube) for (const x of [-1, 0, 1]) for (const y of [-1, -.5, 0, .5, 1]) for (const z of [-1, 0, 1]) { if (x || Math.abs(y) === 1 || z) pts.push(v(x * h.x, y * h.y, z * h.z)); } // edges and faces too, so nothing hangs on a corner of the furniture
    if (o.tube) { for (let i = 0; i < 8; i += 2) pts.push(v(Math.cos(i * .785) * h.x, 0, Math.sin(i * .785) * h.z)); for (const y of [-1, 1]) { for (let i = 0; i < 8; i++) pts.push(v(Math.cos(i * .785) * h.x, y * h.y, Math.sin(i * .785) * h.z)); pts.push(v(0, y * h.y, 0)); } }
    const I = o.r ? v(1, 1, 1).multiplyScalar(.4 * o.r * o.r * m) : v(h.y * h.y + h.z * h.z, h.x * h.x + h.z * h.z, h.x * h.x + h.y * h.y).multiplyScalar(m / 3);
    const b = { name, g, rad: o.r || 0, h, m, pts, size: h.length(), thin: Math.min(h.x, h.z), im: 1 / m, ii: v(.7 / I.x, .7 / I.y, .7 / I.z), p: v(...home), q: new THREE.Quaternion(), v: v(), w: v(), home: v(...home), turn: o.turn || 0, still: 9, asleep: true, held: false, toy: !!o.toy, fixed: !!o.fixed, soft: !!o.soft, sound: o.sound || 'thud', spill: o.spill, fall: 0 };
    b.q.setFromAxisAngle(v(0, 1, 0), b.turn); list.push(b); return b;
  }
  /* the toys a player can own, and the small things that stand on tables until a cat has a look at them */
  // Soft stuffed toys. The origin is the centre of the stuffing, +Z faces the player.
  function plush(kind, home) {
    const fish = kind === 'plushFish', bird = kind === 'plushBlue' || kind === 'plushDuck';
    const h = fish ? [.05,.059,.113] : bird ? [.076,.078,.09] : [.079,.103,.071];
    return item(kind, { h, toy: 1, m: .4, soft: 1 }, home, g => {
      const ink = 0x302537, cream = 0xfff4d9, pink = 0xff98ac, gold = 0xffce49;
      const puff = (c,x,y,z,w,t=w,d=w) => {
        const m = part(g, ball(.001), c, x/1000,y/1000,z/1000);
        m.scale.set(w,t,d); return m;
      };
      const pair = f => { f(-1); f(1); };
      if (kind === 'plushMallow') {
        // A single soft sheet, with flared folds and a scalloped lower edge.
        const milk = 0xfff8ee, sheet = new THREE.SphereGeometry(1, 36, 16);
        const P = sheet.attributes.position;
        for (let i = 0; i < P.count; i++) {
          const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), t = Math.max(0, -y);
          const fold = Math.cos(a*6), flare = 1 + t*t*(.27 + .11*fold);
          const r = y > 0 ? Math.sqrt(Math.max(0, 1-y*y)) : Math.min(1, (1-t)*15)*flare;
          P.setXYZ(i, .072*r*Math.cos(a), .033 + (y>0 ? .067*y : -.129*t - .009*t*t*fold), .061*r*Math.sin(a));
        }
        sheet.computeVertexNormals();
        part(g, sheet, milk);
        pair(s => {
          puff(ink,s*26,46,56,7,9,6);
          puff(pink,s*42,29,49,10,5,5);
          puff(milk,s*60,-10,51,22,28,21).rotation.z = s*.45;
          puff(milk,s*44,85,1,18,21,18);
        });
        const smile = [-2,-1,0,1,2].map(i => v(i*.009, i%2 ? .022 : .028, .062));
        part(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smile),12,.0038,6),ink);
        // Three interleaved ropes of marshmallow, cradled in the blanket sleeves.
        [0xff9fbd,0xffecae,0x82e3df].forEach((colour,j) => {
          const path = [];
          for (let i=0;i<=24;i++) {
            const a = i*.36 + j*2*Math.PI/3;
            path.push(v((i-12)*.004, -.019 + (i-12)*.0007 + .011*Math.sin(a), .077+.011*Math.cos(a)));
          }
          part(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),24,.014,7),colour);
          for (const p of [path[0],path[24]]) part(g,ball(.014),colour,p.x,p.y,p.z);
        });
        for (const [x,y,col] of [[-32,-62,pink],[20,-51,0x89dedb],[42,-74,gold],[-7,-78,0xc7a3ef]])
          puff(col,x,y,64,4,8,4).rotation.z=x*.03;
        return;
      }
      if (fish) {
        puff(0xf57846,0,0,14,49,56,89);
        puff(cream,0,0,22,50,57,24);
        pair(s => {
          puff(0xf57846,0,s*24,-84,16,36,22).rotation.x = -s*.55;
          puff(ink,s*31,10,73,8);
          puff(gold,s*42,-8,-6,11,18,27);
        });
        return;
      }
      if (bird) {
        const duck = kind === 'plushDuck', coat = duck ? gold : 0x64bdee;
        puff(coat,0,-19,-12,65,58,77);
        puff(cream,0,-26,23,56,47,46);
        puff(coat,0,25,23,54);
        puff(0xff8b37,0,14,76,duck ? 31 : 16,10,20);
        pair(s => {
          puff(ink,s*26,33,69,7);
          puff(duck ? 0xffe483 : 0x4676af,s*57,-10,-19,19,33,54).rotation.x = .38;
        });
        if (!duck) puff(0x4676af,0,74,13,11,20,12).rotation.x = -.65;
        return;
      }
      if (kind === 'plushParfait') {
        const fur = 0x211b29, berry = 0xbf193a, vanilla = 0xfff5e9;
        // Two berry layers in a tapered cup. Each star sits tangent to the cup wall.
        const radius = y => 64 + (y + 79) * .14;
        function layer(low, high, color) {
          const band = new THREE.CylinderGeometry(radius(high)/1000,radius(low)/1000,(high-low)/1000,24);
          const pos = band.attributes.position;
          for (let i=0; i<pos.count; i++) {
            const y = pos.getY(i)>0 ? high : low;
            if (y === -26 || y === -46) {
              const a = Math.atan2(pos.getX(i),pos.getZ(i));
              pos.setY(i,pos.getY(i)+.0035*Math.sin(3*a-.4));
            }
          }
          part(g,band,color,0,(high+low)/2000,0);
        }
        layer(-79,-71,0xf1b766);
        layer(-71,-46,berry);
        layer(-46,-26,vanilla);
        layer(-26,8,berry);
        layer(8,17,vanilla);
        part(g,new THREE.TorusGeometry(.077,.006,6,24),0xffdfd8,0,.017,0,Math.PI/2);
        const star = new THREE.Shape();
        for (let i=0;i<10;i++) {
          const a=i*Math.PI/5, r=i%2 ? .0055 : .0118;
          star[i ? 'lineTo' : 'moveTo'](r*Math.sin(a),r*Math.cos(a));
        }
        const patch = new THREE.ShapeGeometry(star);
        for (const [y,offset] of [[-10,.05],[-58,.48]]) {
          for (let i=0;i<7;i++) {
            const a=offset+i*2*Math.PI/7, r=(radius(y)+1)/1000;
            part(g,patch,gold,r*Math.sin(a),y/1000,r*Math.cos(a)).rotation.set(.139,a,0,'YXZ');
          }
        }
        // A dark kitten peeks over the piped cream.
        puff(fur,0,31,0,69,53,63);
        for (let i=0;i<15;i++) {
          const a=i*2*Math.PI/15;
          puff(i%2 ? vanilla : 0xffe5db,62*Math.sin(a),22,62*Math.cos(a),16,15,16);
        }
        pair(s => {
          const ear = puff(berry,s*44,76,7,17,27,15);
          ear.rotation.z=-s*.28;
          puff(0xff8291,s*44,78,15,14,22,10).rotation.z=-s*.28;
          puff(0xffc0b9,s*44,77,24,5,13,3).rotation.z=-s*.28;
          puff(0xffdf6b,s*29,53,50,18,18,12);
          puff(0x241944,s*29,54,55,14,14,10);
          puff(vanilla,s*29-4,61,63,3.5);
          puff(fur,s*67,-36,34,16,44,16).rotation.z=s*.12;
          puff(fur,s*28,-88,53,20,16,30);
        });
        const tail = new THREE.CatmullRomCurve3([v(-.03,-.06,-.038),v(-.08,-.075,-.046),
          v(-.119,-.05,-.047),v(-.128,-.01,-.047)]);
        part(g,new THREE.TubeGeometry(tail,12,.021,8),fur);
        puff(fur,-128,-10,-47,22,26,22);
        return;
      }
      const bear = kind === 'plushBear', cookie = kind === 'plushCookie', pop = kind === 'plushPop';
      const coat = bear ? 0xae643d : cookie ? 0xf5bc60 : 0x8ed644;
      const face = bear ? coat : ink;
      puff(coat,0,-43,0,61,57,52);
      puff(coat,0,34,0,76,61,64);
      puff(face,0,33,24,64,48,47);
      pair(s => {
        if (bear) {
          puff(coat,s*53,79,0,26); puff(0xe69c73,s*53,79,17,15);
        } else {
          part(g,cyl(0,.028,.052),coat,s*.046,.084,0,0,-s*.24);
          puff(pop ? 0xf86a9b : cream,s*46,86,14,11,14,6);
        }
        puff(coat,s*57,-35,6,22,35,27).rotation.z = s*.36;
        puff(face,s*32,-85,21,25,21,29);
        puff(face === ink ? gold : ink,s*28,38,67,10);
        if (face === ink) puff(ink,s*28,38,73,6);
      });
      if (bear) puff(0xffdfad,0,18,64,29,19,10);
      puff(face === ink ? pink : ink,0,23,74,8,5,4);
      if (cookie) {
        pair(s => {
          puff(0xd08b42,s*67,17,21,21,47,23).rotation.z=s*.2;
          for(const y of [2,27]) puff(0x784428,s*68,y,43,6);
        });
        for(let i=0;i<4;i++) puff(i===1||i===2 ? cream : 0x81412c,i%2?11:-11,i<2?-22:-43,53,15);
      } else if (pop) {
        for(const [y,c] of [[61,0x34ccde],[74,pink],[84,gold]]) part(g,cyl(.061,.072,.013),c,0,y/1000,.01);
        pair(s=>puff(pink,s*21,-26,53,21,13,9).rotation.z=s*.45);
        puff(0xf54589,0,-26,60,10);
        puff(0x45cbe2,76,1,48,35,35,11);
        for(let i=0;i<20;i++) puff(i<10?pink:gold,76+i*1.35*Math.cos(i*.52),1+i*1.35*Math.sin(i*.52),59,6);
      }
    });
  }
  const MAKE = {
    ...Object.fromEntries(Object.keys(PLUSHIES).map(k => [k, h => plush(k, h)])),
    ball: h => item('ball', { r: .068, toy: 1, m: .5 }, h, g => { part(g, ball(.068), 0xf0c25a); part(g, new THREE.TorusGeometry(.062, .016, 6, 14), 0xe4576b); }),
    yarn: h => item('yarn', { r: .085, toy: 1, m: .5, soft: 1 }, h, g => { part(g, ball(.08), 0xe4576b); for (const [a, b] of [[0, 0], [1.2, .5], [.5, 1.3]]) part(g, new THREE.TorusGeometry(.078, .009, 5, 16), 0xb83b54, 0, 0, 0, a, b); }),
    mouse: h => item('mouse', { h: [.05, .036, .09], toy: 1, m: .4, soft: 1 }, h, g => { part(g, ball(.05), 0x9a94a4).scale.set(.95, .75, 1.75); for (const q of [-1, 1]) part(g, ball(.024), 0xf0a9b0, q * .036, .036, .035); part(g, box(.014, .014, .15), 0xf0a9b0, 0, -.015, -.14); }),
    feather: h => item('feather', { h: [.03, .02, .12], toy: 1, m: .2, soft: 1 }, h, g => { for (let i = -2; i < 3; i++) part(g, box(.07 - Math.abs(i) * .012, .016, .05), i % 2 ? 0xcdbfb4 : 0xfbf2e4, 0, 0, i * .05); part(g, box(.01, .02, .3), 0xa87c4a); }),
    spring: h => item('spring', { h: [.05, .07, .05], tube: 1, toy: 1, m: .4 }, h, g => { for (let i = 0; i < 5; i++) part(g, new THREE.TorusGeometry(.05, .011, 6, 12), 0x5aa39b, 0, -.055 + i * .027, 0, Math.PI / 2); }),
    robo: h => item('robo', { h: [.062, .05, .11], toy: 1, m: .6 }, h, g => { part(g, ball(.062), 0x4c80a0, 0, 0, 0).scale.set(1, .8, 1.7); part(g, box(.1, .02, .16), 0x3a2430, 0, -.036, 0); for (const q of [-1, 1]) { part(g, ball(.03), 0xf0a9b0, q * .042, .045, .045); part(g, ball(.011), 0x3a2430, q * .028, .018, .096); } part(g, ball(.013), 0xe4576b, 0, .002, .108); part(g, box(.014, .014, .16), 0xf0a9b0, 0, -.01, -.16); const key = new THREE.Group(); part(key, cyl(.008, .008, .05), 0xc98a2c, 0, .02, 0); for (const q of [-1, 1]) part(key, new THREE.TorusGeometry(.022, .009, 6, 10), 0xf0c25a, q * .024, .056, 0); key.position.set(0, .04, -.02); g.add(key); (g.userData ||= {}).key = key; }),
    kicker: h => item('kicker', { h: [.065, .055, .19], toy: 1, m: .5, soft: 1 }, h, g => { part(g, ball(.062), 0x5aa39b).scale.set(1.05, .9, 3); for (const z of [-.1, 0, .1]) part(g, cyl(.064, .064, .026), 0xfbf2e4, 0, 0, z, Math.PI / 2).scale.set(1.06, 1, .92); for (const q of [-1, 1]) { part(g, box(.09, .012, .05), 0xe4576b, 0, 0, q * .2); part(g, ball(.012), 0x3a2430, q * .034, .042, .15); } }),
    flopfish: h => item('flopfish', { h: [.05, .045, .15], toy: 1, m: .4, soft: 1 }, h, g => { part(g, ball(.055), 0x7fb4d6).scale.set(.85, .8, 2.3); part(g, ball(.05), 0xf6f0e4, 0, -.012, .01).scale.set(.8, .72, 2.2); for (const q of [-1, 1]) { part(g, ball(.013), 0xfffaf0, q * .036, .016, .082); part(g, ball(.008), 0x3a2430, q * .043, .018, .086); part(g, box(.05, .008, .035), 0x4c80a0, q * .055, -.006, .01, 0, q * -.4); } part(g, box(.01, .05, .07), 0x4c80a0, 0, .05, -.01); const t = new THREE.Group(); t.position.set(0, 0, -.115); for (const q of [-1, 1]) part(t, box(.014, .075, .06), 0x4c80a0, 0, q * .028, -.03, q * .5); g.add(t); (g.userData ||= {}).tail = t; }),
    treatball: h => item('treatball', { r: .1, toy: 1, m: .5 }, h, g => { part(g, ball(.1), 0xf0c25a); part(g, new THREE.SphereGeometry(.102, 14, 8, 0, 6.3, 0, 1.45), 0x79ad6c); part(g, new THREE.TorusGeometry(.1, .011, 6, 18), 0xfbf2e4, 0, .008, 0, Math.PI / 2); for (const [x, y, z] of [[.06, .06, .055], [-.075, .045, .05], [.02, -.06, .078], [-.03, .05, -.082], [.08, -.04, -.045], [-.07, -.055, -.05]]) part(g, ball(.018), 0x3a2430, x, y, z); }),
    /* a paper bag on its side, open at the front. The bag and the tower stay put when a cat walks into them */
    paperbag: h => item('paperbag', { h: [.27, .23, .36], toy: 1, fixed: 1, m: 3, turn: Math.PI / 4 }, h, g => { const p = 0xc99a63, q = 0xb08150; part(g, box(.54, .014, .72), q, 0, -.222); part(g, box(.52, .014, .7), p, 0, .222); for (const s of [-1, 1]) { part(g, box(.014, .45, .72), p, s * .263, 0); part(g, box(.02, .02, .7), q, s * .262, .02); part(g, box(.02, .43, .03), 0xdcb27c, s * .262, 0, .35); } part(g, box(.52, .45, .014), q, 0, 0, -.352); part(g, box(.54, .02, .03), 0xdcb27c, 0, .222, .35); for (let i = 0; i < 7; i++) { part(g, box(.05, .016, .05), 0xdcb27c, (i - 3) * .08, .22, .37, 0, 0).rotation.y = .785; if (i < 6) for (const s of [-1, 1]) part(g, box(.016, .05, .05), 0xdcb27c, s * .263, (i - 2.5) * .075, .365).rotation.x = .785; } for (const s of [-1, 1]) part(g, box(.012, .008, .66), q, s * .12, .231, -.01).rotation.y = s * .06; part(g, ball(.055), 0xe4576b, 0, .226, -.02).scale.set(1.5, .2, .85); part(g, box(.05, .012, .09), 0xe4576b, .1, .228, -.02); part(g, ball(.012), 0xfffaf0, -.045, .238, -.02); }),
    balltower: h => item('balltower', { h: [.2, .19, .2], tube: 1, toy: 1, fixed: 1, m: 4 }, h, g => { const L = (g.userData ||= {}).balls = []; [[.2, -.165, 0x5aa39b, 0xe4576b], [.165, -.045, 0xf0c25a, 0x4c80a0], [.13, .075, 0xf7a8b4, 0x79ad6c]].forEach(([r, y, c, d], i) => { part(g, cyl(r, r, .035), c, 0, y); part(g, new THREE.TorusGeometry(r - .012, .016, 6, 22), c, 0, y + .085, 0, Math.PI / 2); for (let k = 0; k < 4; k++) { const a = k * 1.571 + .4; part(g, box(.016, .085, .016), c, Math.sin(a) * (r - .012), y + .05, Math.cos(a) * (r - .012)); } part(g, cyl(r - .075, r - .07, .1), 0xfbf2e4, 0, y + .06); const m = part(g, ball(.029), d, 0, y + .047, r - .042); L.push({ m, r: r - .042, y: y + .047, a: i * 2, v: 0 }); }); part(g, ball(.045), 0xe4576b, 0, .2); }),
    cucumber: h => item('cucumber', { h: [.042, .042, .17], toy: 1, m: .5 }, h, g => { part(g, ball(.045), 0x4f8f45).scale.set(1, 1, 3.7); for (let i = 0; i < 6; i++) { const a = i * 1.047; part(g, box(.008, .008, .22), 0x79ad6c, Math.sin(a) * .042, Math.cos(a) * .042); } for (let i = 0; i < 9; i++) { const a = i * 2.4; part(g, ball(.007), 0x9cc98a, Math.sin(a) * .043, Math.cos(a) * .043, (i - 4) * .032); } part(g, cyl(.008, .012, .03), 0x79ad6c, 0, 0, -.175, Math.PI / 2); }),
    mug: h => item('mug', { h: [.058, .068, .058], tube: 1, m: .8, sound: 'clink' }, h, g => { part(g, cyl(.058, .05, .136), 0xf6f0e4); part(g, cyl(.048, .048, .006), 0x7a4a34, 0, .067); part(g, cyl(.06, .06, .03), 0xe4576b, 0, .01); }),
    book: h => item('book', { h: [.085, .03, .12], m: .8 }, h, g => { part(g, box(.17, .06, .24), 0x4c80a0); part(g, box(.164, .04, .22), 0xf6ead2, .008, 0, 0); })
  };
  /* put one back where it belongs */
  const reset = b => { b.p.copy(b.home); b.q.setFromAxisAngle(v(0, 1, 0), b.turn); b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.asleep = true; b.fall = 0; b.g.position.copy(b.p); b.g.quaternion.copy(b.q); };
  const n = v(), rel = v(), vr = v(), t = v(), tmp = v(), qi = new THREE.Quaternion(), wp = v();
  const spin = (b, a, out) => out.copy(a).applyQuaternion(qi.copy(b.q).invert()).multiply(b.ii).applyQuaternion(b.q); // turn a twist into spin
  const wake = b => { b.asleep = false; b.still = 0; };
  function push(b, at, imp) { wake(b); b.v.addScaledVector(imp, b.im); rel.copy(at).sub(b.p).cross(imp); b.w.add(spin(b, rel, tmp)); }
  let events = null;
  const c1 = v(), c2 = v(), sp = v(), J = v(), ra = v(), rb = v();
  /* one touch point: a is pushed along n, away from b (or from the room when b is null) */
  function touch(a, b, at, n, few) {
    ra.copy(at).sub(a.p); vr.copy(a.w).cross(ra).add(a.v); if (b) { rb.copy(at).sub(b.p); vr.sub(c1.copy(b.w).cross(rb).add(b.v)); }
    const vn = vr.dot(n); if (vn > 0) return;
    const mass = d => { let k = a.im + spin(a, c1.copy(ra).cross(d), sp).cross(ra).dot(d); if (b) k += b.im + spin(b, c2.copy(rb).cross(d), sp).cross(rb).dot(d); return k; };
    const hit = -vn, e = hit > .5 ? (a.soft ? .1 : a.rad ? .5 : PHYS.bounce) : 0, j = (1 + e) * hit / mass(n) * few;
    J.copy(n).multiplyScalar(j); t.copy(vr).addScaledVector(n, -vn); const s = t.length();
    if (s > 1e-4) { t.divideScalar(s); J.addScaledVector(t, -Math.min(PHYS.grip * j, s / mass(t) * few)); }
    a.v.addScaledVector(J, a.im); a.w.add(spin(a, c1.copy(ra).cross(J), sp)); if (b) { b.v.addScaledVector(J, -b.im); b.w.sub(spin(b, c1.copy(rb).cross(J), sp)); }
    if (hit > .9 && events && !a.quiet && (a.rang || 0) <= 0) { a.rang = .16; events(a, hit); }
  }
  /* deepest way out of a box: returns depth and sets n */
  function out(x, y, z, s, pad) {
    if (x < s[0] - pad || x > s[3] + pad || y < s[1] - pad || y > s[4] + pad || z < s[2] - pad || z > s[5] + pad) return 0;
    if (pad) { // ball: nearest point of the box
      tmp.set(x - clamp(x, s[0], s[3]), y - clamp(y, s[1], s[4]), z - clamp(z, s[2], s[5])); const d = tmp.length(); if (d > pad) return 0; if (d > 1e-5) { n.copy(tmp).divideScalar(d); return pad - d; }
    }
    let best = 9, k = 0; const d = [x - s[0], s[3] - x, y < s[1] + .04 && s[1] > 0 ? y - s[1] : 9, (s[4] - y) * .6, z - s[2], s[5] - z]; for (let i = 0; i < 6; i++) if (d[i] < best) { best = d[i]; k = i; }
    n.set(0, 0, 0).setComponent(k >> 1, k % 2 ? 1 : -1); return best + pad;
  }
  const planes = (x, y, z, pad) => [[y - pad - 0, 0, 1, 0], [x - pad + RX, 1, 0, 0], [z - pad + RZ, 0, 0, 1], [RX - x - pad, -1, 0, 0], [RZ - z - pad, 0, 0, -1]]; // the open sides stop things too, so nothing leaves the room
  function solve(b) {
    let deep = 0; const fix = c2.clone().set(0, 0, 0), found = [];
    const at = (x, y, z, pad) => {
      for (const [d, a, e, f] of planes(x, y, z, pad)) if (d < 0) found.push([-d, v(a, e, f), v(x - a * pad, y - e * pad, z - f * pad)]);
      for (const s of solids) { const d = out(x, y, z, s, pad); if (d > 0) found.push([d, n.clone(), v(x - n.x * pad, y - n.y * pad, z - n.z * pad)]); }
    };
    if (b.rad) at(b.p.x, b.p.y, b.p.z, b.rad); else for (const q of b.pts) { wp.copy(q).applyQuaternion(b.q).add(b.p); at(wp.x, wp.y, wp.z, 0); }
    const few = found.length > 2 ? .55 : 1;
    for (const [d, m, p] of found) { touch(b, null, p, m, few); for (const k of 'xyz') if (Math.abs(m[k] * d) > Math.abs(fix[k])) fix[k] = m[k] * d; deep = Math.max(deep, d); }
    b.p.addScaledVector(fix, deep > .004 ? .5 : .1); return found.length;
  }
  function pair(a, b) {
    if (a.snug || b.snug || a.carrier || b.carrier || a.asleep && b.asleep || a.held && b.held || a.p.distanceTo(b.p) > a.size + b.size) return;
    const hits = [];
    if (a.rad && b.rad) { const d = a.p.distanceTo(b.p), k = a.rad + b.rad - d; if (k > 0 && d > 1e-4) hits.push([a, b, k, a.p.clone().sub(b.p).divideScalar(d), b.p.clone().lerp(a.p, b.rad / (a.rad + b.rad))]); }
    else for (const [s, o] of [[a, b], [b, a]]) { if (o.rad) continue;
      const inv = o.q.clone().invert(), H = [-o.h.x, -o.h.y, -o.h.z, o.h.x, o.h.y, o.h.z];
      for (const q of s.rad ? [null] : s.pts) { wp.copy(q || tmp.set(0, 0, 0)).applyQuaternion(s.q).add(s.p).sub(o.p).applyQuaternion(inv); const d = out(wp.x, wp.y, wp.z, H, s.rad); if (d > .0015) { const m = n.clone(); hits.push([s, o, d, m.clone().applyQuaternion(o.q), wp.clone().addScaledVector(m, -s.rad).applyQuaternion(o.q).add(o.p)]); } }
    }
    if (!hits.length) return; const live = c => !c.asleep && c.v.length() > .12;
    if (a.asleep || b.asleep) { if (!live(a) && !live(b)) return; wake(a); wake(b); }
    const deep = hits.sort((x, y) => y[2] - x[2])[0];
    for (const [s, o, , m, p] of hits) touch(s, o, p, m, hits.length > 2 ? .5 : 1);
    deep[0].p.addScaledVector(deep[3], deep[2] * .3); deep[1].p.addScaledVector(deep[3], -deep[2] * .3);
  }

  /* how high the ground is at a place: the floor, or the top of a piece of furniture */
  const topAt = (x, z) => { let y = 0; for (const f of spotsIn(H.shown)) { const F = FURN[f.kind]; if (F.flat || USES[f.kind]?.tunnel || f.on != null) continue; const p = placeOf3(f), a = f.turn * Math.PI / 4, dx = x - p.x, dz = z - p.z, lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a); if (Math.abs(lx) > F.w * SQ / 2 || Math.abs(lz) > F.d * SQ / 2) continue; const U = USES[f.kind] || {}, seat = U.nap || U.perch || U.box; y = Math.max(y, f.kind === 'boxes' ? (lx > .3 ? .56 : 1.08) : seat ? seat[1] : TOPS[f.kind] || Math.min(F.h, 1.1)); } return y; };
  /* a hand can only carry things to where they can stay: not past the open edges, and not where there is no room */
  function within(p, pad) { p.y = Math.min(p.y, 2.4); p.x = clamp(p.x, pad - RX, RX - pad); p.z = clamp(p.z, pad - RZ, RZ - pad); for (const s of solids) if (s.none && p.x > s[0] - pad && p.x < s[3] + pad && p.z > s[2] - pad && p.z < s[5] + pad) { const l = [[s[0] - pad, p.z], [s[3] + pad, p.z], [p.x, s[2] - pad], [p.x, s[5] + pad]].filter(([x, z]) => Math.abs(x) <= RX - pad + .001 && Math.abs(z) <= RZ - pad + .001).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0]; if (l) { p.x = l[0]; p.z = l[1]; } } return p; }
  // Follow the cat's turn and size as it folds around the toy. The player can still take it.
  function nestle(b, dt) {
    const c = b.snug;
    if (c.gone || c.r !== b.r || !H.cats.includes(c) || !c.asleep || c.step.snuggle !== b || b.held) {
      b.snug = null;
      wake(b);
      return;
    }
    const yaw = c.dirYaw ?? c.yaw, size = c.rig?.size || 1;
    const x = .105*size, z = -.098*size, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const target = v(c.x + cos*x + sin*z, c.y + b.h.y + .017, c.z - sin*x + cos*z);
    const blend = 1 - Math.exp(-7*dt);
    b.p.lerp(target, blend);
    b.q.slerp(qi.setFromEuler(new THREE.Euler(-.62, yaw + 1.1, 0, 'YXZ')), blend);
    b.asleep = true;
    b.v.set(0,0,0);
    b.w.set(0,0,0);
  }
  function carryPlush(b) {
    const c = b.carrier, head = c.rig?.bone?.head;
    if (!c.gone && c.r === b.r && c.step?.carryPlush === b && head && H.cats.includes(c)) {
      head.updateWorldMatrix(true, false);
      b.p.set(0, HEAD[1] - .117 - BONES.head[1], HEAD[2] + .147 - BONES.head[2]).applyMatrix4(head.matrixWorld);
      b.q.setFromAxisAngle(v(0,1,0), c.yaw);
      return;
    }
    if (!c.gone && c.r === b.r && (c.step?.n === 'loaf' || c.asleep)) {
      const a = c.yaw + .68, { x, z } = keepIn(c.r, c.x + .36 * Math.sin(a), c.z + .36 * Math.cos(a), b.size);
      b.p.set(x, c.y + b.h.y + .025, z);
    }
    b.carrier = null;
    b.v.set(0,0,0);
    b.w.set(0,0,0);
    api.drop(b);
  }
  const api = {
    topAt,
    root, list, wake, push, reset, /* the thing alone, standing on 0: for the player's hand */ model(kind) { const b = MAKE[kind]([0, 0, 0]), g = new THREE.Group(); api.remove(b); b.g.position.set(0, b.h.y, 0); b.g.quaternion.copy(b.q); g.add(b.g); return g; }, add(kind, home, o) { const b = MAKE[kind](home); b.kind = kind; Object.assign(b, o); return b; }, remove(b) { b.snug = b.carrier = null; root.remove(b.g); list.splice(list.indexOf(b), 1); }, get: name => list.find(b => b.name === name),
    onHit(f) { events = f; },
    moving: () => list.some(b => !b.asleep || b.held),
    away: () => list.filter(b => !b.toy && !b.held && b.p.distanceTo(b.home) > .3), tidy() { list.forEach(b => { b.snug = b.carrier = null; b.held = false; reset(b); }); },
    /* cats shoulder things aside: bodies = [{x, y, z, r, vx, vz}] */
    step(dt, bodies) {
      for (const b of list) if (b.carrier) carryPlush(b); else if (b.snug) nestle(b, dt);
      for (const b of list) for (const c of bodies) { if (b.snug || b.held || b.fixed) continue;
        const dx = b.p.x - c.x, dz = b.p.z - c.z, d = Math.hypot(dx, dz) || .01, k = c.r + (b.rad || b.thin) - d; if (k <= .01 || Math.abs(b.p.y - c.y) > .2 + b.h.y) continue;
        const go = Math.hypot(c.vx, c.vz); if (b.asleep && go < .15 && k < .05) continue; wake(b);
        const s = Math.min(1.1, go * .7 + k * 2.5), now = (b.v.x * dx + b.v.z * dz) / d; if (now < s) push(b, wp.set(b.p.x, b.p.y + b.h.y * .5, b.p.z).clone(), v(dx / d, 0, dz / d).multiplyScalar((s - now) * b.m * .5)); }
      const h = dt / PHYS.steps;
      for (let k = 0; k < PHYS.steps; k++) {
        for (const b of list) { if (b.snug || b.carrier) continue; if (b.held) { b.v.copy(within(b.to, b.size + .02)).sub(b.p).multiplyScalar(14).clampLength(0, 7); within(b.p.addScaledVector(b.v, h), b.size); b.q.slerp(b.level, 1 - Math.exp(-h * 9)); b.w.set(0, 0, 0); continue; }
          if (b.asleep) continue; if (b.fixed) { b.w.set(0, 0, 0); b.v.x *= .8; b.v.z *= .8; b.v.y = Math.min(b.v.y, .8); if (b.level) b.q.slerp(b.level, .2); } b.v.y -= PHYS.g * h; const roll = b.rad ? .7 : .9, a0 = b.w.length(); b.w.multiplyScalar(Math.exp(-h * (b.touching ? roll * 2 : .3))).clampLength(0, 22); b.v.clampLength(0, 6); if (b.touching > 2 && b.v.length() < .35 && a0 < 1.6) b.w.multiplyScalar(Math.exp(-h * 10)); if (b.touching) { b.v.x *= Math.exp(-h * roll); b.v.z *= Math.exp(-h * roll); }
          b.p.addScaledVector(b.v, h); const a = b.w.length(); if (a > 1e-4) b.q.premultiply(qi.setFromAxisAngle(tmp.copy(b.w).divideScalar(a), a * h)).normalize(); }
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) pair(list[i], list[j]);
        for (const b of list) if (!b.asleep && !b.held) b.touching = solve(b);
      }
      for (const b of list) {
        if (b.rang > 0) b.rang -= dt;
        if (!isFinite(b.p.x + b.p.y + b.p.z + b.q.x) || b.p.y < -.6 || b.p.y > 6) reset(b);
        if (!b.asleep && !b.held) { const calmNow = b.touching && b.v.length() < .1 && b.w.length() < (b.rad ? 1 : .9); b.still = calmNow ? b.still + dt : 0; b.up = b.v.length() < .35 ? (b.up || 0) + dt : 0; if (b.still > .45 || b.up > 2.5) { b.up = 0; b.asleep = true; if (b.toy) b.home.copy(b.p); /* if it ever gets lost, it comes back to where it last lay */ b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.quiet = 0; } }
        b.g.position.copy(b.p); b.g.quaternion.copy(b.q);
      }
    },
    grab(b) { b.snug = b.carrier = null; wake(b); b.held = true; b.to = b.p.clone(); const f = v(0, 0, 1).applyQuaternion(b.q); b.level = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.atan2(f.x, f.z)); },
    drop(b) { b.held = false; wake(b); b.v.clampLength(0, PHYS.throwCap); if (b.v.length() < .5) b.v.set(0, 0, 0); else b.w.set(b.v.z, 0, -b.v.x).multiplyScalar(b.toy ? 3 : 1); }, // a flick throws, a slow release sets it down
    /* the nearest visible place under a point on the screen; a, d = a ray */
    under(a, d) {
      let best = 99, y = 0; const hit = (t, up) => { if (t > 0 && t < best) { best = t; y = up; } };
      hit(-a.y / d.y, 1); for (const k of ['x', 'z']) hit((-(k === 'x' ? RX : RZ) - a[k]) / d[k], 0);
      for (const s of solids) { if (s.none) continue; let lo = -99, hi = 99, ax = 0; ['x', 'y', 'z'].forEach((k, i) => { let p = (s[i] - a[k]) / d[k], q = (s[i + 3] - a[k]) / d[k]; if (p > q) [p, q] = [q, p]; if (p > lo) { lo = p; ax = i; } hi = Math.min(hi, q); }); if (lo < hi) hit(lo, ax === 1); }
      const p = a.clone().addScaledVector(d, best); return { p, top: !!y };
    }
  };
  return api;
}
