/* node tools/bake.js : builds every cat shape once and packs it into assets/bodies.
   Run it again after changing a body in js/data/breeds.js or a shape in js/engine/cat-model.js. */
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
global.THREE = require(path.join(root, 'vendor/three-0.128.0.min.js'));
vm.runInThisContext(['js/data/breeds.js', 'js/engine/pixel-art.js', 'js/engine/cat-model.js', 'js/engine/cat-rig.js', 'js/hunt/raccoon.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n') + '\nglobalThis.K = { BREEDS, packBody, unpackBody };');
const dir = path.join(root, 'assets/bodies'); fs.mkdirSync(dir, { recursive: true }); let sum = 0;
for (const k in K.BREEDS) for (const key of K.BREEDS[k].long ? [k, k + '.rough'] : [k]) { const u = K.packBody(key), D = K.unpackBody(u); if (D.n > 65535) throw new Error(key + ' has too many points'); fs.writeFileSync(path.join(dir, key + '.bin'), u); sum += u.length; console.log(key.padEnd(18), D.n, 'points', (u.length / 1024).toFixed(0) + ' KB'); }
console.log((sum / 1048576).toFixed(2) + ' MB');
