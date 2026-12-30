/* check.js: `node tools/check.js` reads the scripts in the order index.html loads them, and reports syntax errors
   and names that two files both declare (they share one global scope). */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), seen = {}; let bad = 0;
for (const [, f] of html.matchAll(/<script src="(js\/[^"]+)"/g)) {
  const s = fs.readFileSync(path.join(root, f), 'utf8'); try { new vm.Script(s, { filename: f }); } catch (e) { bad++; console.log(f, e.message, (e.stack || '').split('\n')[0]); continue; }
  let d = 0; for (const line of s.split('\n')) { if (/^(const|let|function|class|async function) /.test(line)) { const names = []; const m = /^(?:async )?(?:function|class) (\w+)/.exec(line); if (m) names.push(m[1]); else { let depth = 0, t = line.replace(/^(const|let) /, ''), q = null, cur = '', out = []; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; } if ('\'"`'.includes(c)) { q = c; continue; } if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--; if (depth === 0 && c === ',') { out.push(cur); cur = ''; } else if (depth === 0 && c === ';') break; else cur += depth === 0 ? c : ''; } out.push(cur); for (const o of out) { const n = /^\s*(\w+)\s*(=|$)/.exec(o); if (n) names.push(n[1]); } } for (const n of names) { if (seen[n]) { bad++; console.log(`${n}: ${seen[n]} and ${f}`); } seen[n] = f; } } }
}
/* the browser is stricter than the look at single lines above: all scripts together must read as one */
if (!bad) try { new vm.Script([...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(q => fs.readFileSync(path.join(root, q[1]), 'utf8')).join('\n')); } catch (e) { bad++; console.log(e.message); }
console.log(bad ? bad + ' problems' : 'All scripts read fine, and no name is declared twice.'); process.exit(bad ? 1 : 0);
