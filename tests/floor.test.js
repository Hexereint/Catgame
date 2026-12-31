/* node tests/floor.test.js : no elbow, paw or tail goes into the floor when a cat lies down, and a look at a bigger house changes nothing in the real one */
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert'), at = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let n = 0; const test = (name, f) => { try { f(); n++; console.log('ok   ' + name); } catch (e) { console.log('FAIL ' + name + '\n     ' + e.message.split('\n')[0]); process.exitCode = 1; } };
const c = vm.createContext({ console, Math }); vm.runInContext('var self = this, window = this;' + at('vendor/three-0.128.0.min.js'), c);
const model = at('js/engine/cat-model.js'), cud = at('js/home/cuddle.js');
vm.runInContext('const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);\n' + model.match(/const LEG = .*\n/)[0] + model.match(/const BONES = \{[\s\S]*?\n\};\nconst BONE_NAMES.*/)[0] + '\n' + at('js/engine/cat-rig.js').match(/const LEG_TOP = .*/)[0] + '\n' + at('js/engine/cat-moves.js') + '\n' + cud.match(/const UP = pose[\s\S]*?\n  \}/)[0] + ';\n' + cud.match(/const BELLY = .*?;/)[0] + `
  function rigOf(k) { const bone = {}; for (const m of BONE_NAMES) { const [x, y0, z, par] = BONES[m], y = k === 1 || m === 'pivot' ? y0 : legY(y0, k), o = bone[m] = new THREE.Bone(); if (par) { const q = BONES[par], qy = k === 1 || par === 'pivot' ? q[1] : legY(q[1], k); o.position.set(x - q[0], y - qy, z - q[2]); bone[par].add(o); } if (/^t\\d|head|neck/.test(m)) o.rotation.order = 'YXZ'; } return { bone, eyes: [], legs: k }; }
  this.X = { applyPose, mixPose, pose, POSE, RESTS, BELLY, rigOf, BONE_NAMES, V: THREE.Vector3 };`, c); const X = c.X;
/* how high each joint is, and the tip of the tail */
const heights = (P, k, rug) => { const r = X.rigOf(k), o = {}; if (rug) r.rug = { tail: .03 }; /* as in Cuddle */ X.applyPose(r, P); r.bone.pivot.updateMatrixWorld(true); for (const m of X.BONE_NAMES) o[m] = r.bone[m].getWorldPosition(new X.V()).y; o.tip = r.bone.t5.localToWorld(new X.V(0, 0, -.1)).y; return o; };
const clear = (P, k, name) => { const h = heights(P, k); for (const m of ['flL', 'frL', 'flF', 'frF', 'hips', 'chest', 'neck', 'head', 't1', 't2', 't3', 't4', 't5', 'tip']) assert(h[m] > (/F$/.test(m) ? .01 : .026), `${name}: ${m} at ${h[m].toFixed(3)}`); };
const all = { ...Object.fromEntries(Object.entries(X.RESTS).map(([k, r]) => [k, r.P])), belly: X.BELLY, sleep: X.POSE.sleep };

test('no elbow, paw or tail is in the floor in any resting pose, with long and with short legs', () => { for (const k of [1, .55]) for (const m in all) clear(all[m], k, m); });
test('nor on the way from one pose to the next', () => { for (const a in all) for (const b in all) if (Math.abs(all[a].roll - all[b].roll) < 1) for (let t = 0; t <= 1; t += .1) { const h = heights(X.mixPose(all[a], all[b], t), 1, true); for (const m of ['flL', 'frL', 't3', 'tip']) assert(h[m] > .02, `${a} to ${b} at ${t.toFixed(1)}: ${m} at ${h[m].toFixed(3)}`); } });
test('paws stretched too far for a low chest come back instead of pushing the elbows down', () => { const h = heights(X.pose({ ...X.POSE.loaf, flz: .4, frz: .37 }), 1); assert(h.flL > .035 && h.frL > .035); assert(Math.abs(h.flF - h.frF) < .02 && h.flF > .02); });
test('a standing cat is not changed by this', () => { const h = heights(X.POSE.stand, 1); assert(h.flL > .15 && h.frL > .15); });

test('a look at a bigger house changes nothing in the save, and Done brings the real house back', () => {
  const p = vm.createContext({ Math, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rnd: () => 0 }), src = at('js/home/scene.js'), code = src.match(/\n  preview\(n\) \{[\s\S]*?\n  \},/)[0];
  vm.runInContext(at('js/data/goods.js') + '\nconst SQ = .55, F1 = (w, d, h) => ({ w, d, h }), FURN = { sofa: F1(4, 2, .8), plant: F1(1, 1, 1), sill: F1(.84, 3.5, 1.15) }; let G = null; const reachOf = () => [0, 0];' + at('js/home/furniture.js').match(/function settle[\s\S]*?function squares[\s\S]*?\n}/)[0] + '\n' + at('js/home/plan.js') + '\n' + src.match(/function placeOf3.*\nconst useAt.*/)[0] + `
    const spot = () => { const o = { x: 0, y: 0, z: 0, set(x, y, z) { o.x = x; o.y = y; o.z = z; } }; return { position: o }; }, H = { plan: null, shell: spot(), cal: spot(), grid: spot(), step: spot(), models: new Map(), cats: [], calAt: null, drawn: [], ${code}
      room(r, t, shell) { H.drawn.push([houseNow().w, shell]); for (const g of [H.shell, H.cal, H.grid]) g.position.set(0, 0, 0); H.plan = null; H.step.position.set(toX(0, DOOR.x), 0, toZ(0, mainNow().d)); }, place(f) { if (!H.models.has(f.id)) H.models.set(f.id, spot()); const q = placeOf3(f); H.models.get(f.id).position.set(q.x, q.y || 0, q.z); } };
    this.P = { H, HOUSE, LAYOUT, SQ, standSpots, putUp, set(g) { G = g; plansChanged(); }, as: () => planAs };`, p);
  const { H, LAYOUT, SQ, ...P } = p.P;
  for (let s = 0; s < 4; s++) {
    const plant = { id: 2, kind: 'plant', x: 3, z: 3, turn: 0 }, G = { gold: 99, house: { size: s, theme: 0, items: [{ id: 1, kind: 'sofa', x: 4, z: 4, turn: 0 }, plant], store: [] }, mess: [{ x: 1, z: 1 }] }; P.set(G); P.putUp(plant, P.standSpots(plant).find(q => q.L.kind === 'sill')); P.set(G);
    const g = { position: { x: 1, y: 0, z: 1 } }; H.cats = [{ x: 1, z: 1, r: 0, rig: { group: g }, spot: null }]; H.models.clear(); G.house.items.forEach(f => H.place(f)); H.room(0, 0); const see = () => JSON.stringify([H.shell.position, H.step.position, [...H.models].map(([k, m]) => [k, m.position]), g.position]), save = JSON.stringify(G), real = see();
    for (let k = s + 1; k < 5; k++) { H.preview(k); assert.equal(H.plan.n, k); assert.equal(JSON.stringify(G), save); assert.equal(P.as(), null); assert.deepEqual([...H.drawn.at(-1)], [LAYOUT[k].w, true]); assert(Math.abs(H.shell.position.x - LAYOUT[k].w * SQ / 2 + LAYOUT[s].w * SQ / 2) < 1e-9, 'the back corner stays where it is'); assert.equal(JSON.stringify(H.models.get(1).position), JSON.stringify(JSON.parse(real)[2][0][1])); }
    H.preview(null); assert.equal(H.plan, null); assert.equal(JSON.stringify(G), save); assert.equal(see(), real);
  }
});
console.log(n + ' checks passed');
