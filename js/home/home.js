/* home.js: the house screen. Buttons, trays, dragging, the hand, visitors at the door and rearranging. */
const HOME = (() => {
let mode = 'home', tool = '', pickd = {}, held = null, from = null, hintT = 0, zoom = 1, one = null, tab = 'home', fold = true, lesson = '', dirty = false, saidT = 0, houseFrom = null, seenTheme = 0, seenSize = 0;
const pan = V(0, 0, 0), eye = V(0, 0, 0), aim = { ppu: 30, shift: 0 }; let wasCat = false, snapCam = true, ptr = null, toyG = {}, tagged = null, tagT = 0, leftAt = 0;
const UI = () => $('ui'), say = t => { const e = $('hint'); if (!e) return toast(t); e.textContent = t; e.hidden = false; hintT = 2 + t.length * .055; };
const actor = c => H.cats.find(a => a.save === c), here = () => H.cats.filter(a => a.r === H.shown && a.rig && !a.gone);
const TOOLN = { food: 'Food', water: 'Water', treat: 'Treat', play: 'Play', brush: 'Care', hand: 'Hand' }, ONPAGE = ['treat', 'play', 'brush', 'hand'];

/* ---------- coming in ---------- */
async function enter(arg) {
  advanceTo(Date.now()); syncCats(); mode = 'home'; tool = ''; held = null; one = null; snapCam = true; H.oneRoom(); H.room(0); toCats(); H.lure = null; H.tool = ''; if (arg?.tryOn) return tryAtHome(arg); if (arg?.cat) openCat(arg.cat); else ui(); camera(1); events(); comeIn(); seenAway(); const shutOff = ['wash', 'yard', 'den'].find(k => { const a = houseNow()[k]; return a && !grid(0).free.some(n => { const i = n % ROOMSIZE[0].w, j = (n - i) / ROOMSIZE[0].w; return i >= a[0] && i < a[0] + a[2] && j >= a[1] && j < a[1] + a[3]; }); }); if (shutOff) say(`Furniture blocks the way to the ${{ wash: 'wash area', yard: 'yard', den: 'separate room' }[shutOff]}. House, then Rearrange moves it.`); const h = !(!arg?.tryOn && !arg?.cat && GUIDE.hello()) && freeHelp(G.last); if (h) ask({ title: 'A basket at the door', text: `Somebody left ${h} food ${h === 1 ? 'pack' : 'packs'} and some litter for your cats. Nobody here goes hungry.` });
}
/* actors follow the save: cats that moved out leave, new ones come in */
function syncCats() {
  const l = homeCats().filter(c => !onHunt(c) && !c.stay); for (const a of [...H.cats]) if (!l.includes(a.save)) { a.rig?.group.parent?.remove(a.rig.group); H.cats.splice(H.cats.indexOf(a), 1); }
  for (const c of G.cats) if (c.out && !outCage(c)) letOut(c, G.last); for (const c of l) if (!H.cats.some(a => a.save === c)) { H.cats.push(new Cat(c, H, 0)); } for (const a of H.cats) a.reads();
}
/* one new body at a time, so the picture never stops */
function bodies() { for (const a of H.cats) { if (a.r !== H.shown) { if (a.rig?.group.parent === H.scene) H.scene.remove(a.rig.group); continue; } if (!a.rig) { if (bodiesFor(a.save).some(k => !BODY[k])) { needCats([a.save]); continue; } a.rig = rigFor(a.save); if (a.gift) H.hold(a); return; } if (a.rig.group.parent !== H.scene) { H.scene.add(a.rig.group); a.was = null; } a.rig.group.visible = !a.gone; wearNow(a.rig, a.save); } }

/* ---------- pieces of the screen ---------- */
/* something funny that nobody has read about yet: a dot on the clock */
const funNews = () => G.log.filter(q => q.k === 'fun' && q.t > (G.logSeen || 0)).length;
const topRow = () => `<div class="row1"><div class="pill box" id="goldPill">${art('coin')}<span>${money(G.gold)}</span></div><button type="button" class="pill box square" data-act="dex" aria-label="Catalogue of cats">${art('notebook')}</button><span></span><button type="button" class="pill box" data-act="log" aria-label="Cat log">${art('clock')}<span id="clock">${clockText(Date.now())}</span>${funNews() ? '<em></em>' : ''}</button><button class="pill box" type="button" data-act="menu" aria-label="Menu">${art('menu')}</button></div>`;
const mainRow = () => `<nav class="main" aria-label="Main menus"><button type="button" class="box town" data-act="town">${art('town')}Town${cafeIll().length || cafeGloomy().length ? '<em></em>' : ''}</button><button type="button" class="box night" data-act="hunt">${art('moon')}Hunt${HUNTS.done ? '<em></em>' : ''}</button><button type="button" class="box" data-act="house" aria-expanded="${mode === 'house'}">${art('home')}${mode === 'house' ? 'Close' : 'House'}</button></nav>`;
const roster = () => homeCats().map((c, i) => [c, i]).sort((a, b) => !!wantOf(b[0]) - !!wantOf(a[0]) || (onHunt(a[0]) || a[0].stay ? 1 : 0) - (onHunt(b[0]) || b[0].stay ? 1 : 0) || a[1] - b[1]).map(q => q[0]);
const numbered = c => { const n = catName(c); if (c.name) return n; const l = G.cats.filter(q => !q.name && lookName(q) === n); return l.length > 1 ? `${n} ${l.indexOf(c) + 1}` : n; };
const catCol = () => { const l = roster(); return `<nav class="col" id="col" aria-label="Your cats"><button type="button" class="chip box all" data-act="all"><b>All ${l.length}</b></button><div class="colroll">${l.map(c => { const w = wantOf(c), off = onHunt(c) || c.stay; return `<div class="snap"><button type="button" class="chip box${off ? ' away' : ''}" data-cat="${c.id}" aria-label="${esc(numbered(c))}">${pic('cat', c.id)}<span>${off ? (c.stay ? { vet: 'Vet', groom: 'Groomer' }[c.stay.at] : 'Hunting') : esc(c.name || BREED_LIST[c.breed].n.split(' ')[0].replace('Mixed', 'No name').replace('Norwegian', 'Forest'))}</span>${!off && w ? `<i>${art(w === 'vet' ? 'plaster' : w, 'sm')}</i>` : ''}</button></div>`; }).join('')}</div><button type="button" class="box morecats" id="more" data-act="more"></button></nav>`; };
const card = (o, on, act) => `<button type="button" class="card" data-${act}="${o.id}" aria-pressed="${!!on}">${o.pic}<span>${o.n}${o.s ? `<small class="stars" aria-label="Quality ${o.s} of ${FOOD_TOP}">${'<i></i>'.repeat(o.s)}</small>` : ''}</span>${o.q !== '' && o.q != null ? `<b>${o.q}</b>` : ''}</button>`;
/* what each tool offers. All use one row, so a new toy or food only needs a line in goods.js */
function offers() {
  const have = (o, bag) => Object.keys(o).filter(k => bag[k] > 0).map(k => ({ id: k, n: o[k].n, q: 'x' + bag[k], s: o[k].q, pic: art(o[k].art, 'big'), a: o[k].art }));
  const out = GUIDE.on() ? [] : [{ id: 'out', n: 'Take out', pic: art('takeout', 'big'), a: 'takeout' }];
  if (tool === 'food') return [...out, ...have(FOODS, G.food), ...have(EXTRAS, G.extra).map(q => ({ ...q, extra: 1 }))]; if (tool === 'water') return [...out, { id: 'water', n: 'Fresh water', q: '', pic: art('water', 'big'), a: 'water' }, ...have(DRINKS, G.drink)];
  if (tool === 'treat') return [...have(TREATS, G.treat), ...have(Object.fromEntries(Object.entries(FOODS).filter(q => q[1].ty === 'biscuit')), G.food)];
  if (tool === 'play') return ['string', ...G.toys].filter(k => k !== 'robo' || mode !== 'cat').map(k => ({ id: k, n: k === 'laser' && H.dot ? 'Laser, on' : TOYS[k].n, ...(k === 'robo' ? { q: isAway(k) ? 'Off' : 'On' } : {}), pic: art(TOYS[k].art, 'big'), a: TOYS[k].art }));
  if (tool === 'brush') return [...G.brushes.map(k => ({ id: k, n: BRUSHES[k].n, pic: art(BRUSHES[k].art, 'big'), a: BRUSHES[k].art, stroke: 1 })), ...(G.dryer ? [{ id: 'dryer', n: BLOWER.n, pic: art('dryer', 'big'), a: 'dryer', stroke: 1 }] : []), ...(G.nip > 0 ? [{ id: 'nip', n: CARE.nip.n, q: 'x' + G.nip, pic: art('nip', 'big'), a: 'nip' }] : []), ...(mode === 'cat' ? [] : [...(G.litter ? [{ id: 'litter', n: 'Fresh litter', q: 'x' + G.litter, pic: art('litter', 'big'), a: 'litter' }] : []), ...(G.spray ? [{ id: 'spray', n: 'Pee spray', q: 'x' + G.spray, pic: art('spray', 'big'), a: 'spray' }] : [])])];
  return [];
}
const tray = () => { if (!tool || tool === 'hand') return ''; const l = offers(); if (!l.some(o => o.id === pickd[tool])) pickd[tool] = l.find(o => o.id !== 'out')?.id; return `<div class="tray box"><div class="roll">${l.some(o => o.id !== 'out') ? '' : `<p class="none">${tool === 'food' ? 'No food left.' : tool === 'treat' ? 'No treats left. The pet shop has puree and biscuits.' : 'Nothing here yet.'}</p>`}${l.map(o => card(o, pickd[tool] === o.id, 'item')).join('')}</div></div>`; };
// The dock dot, the camera and the highlights share the same cleanup list.
// Expanded houses use one continuous floor, with room names on the layout map.
function handJobs() {
  const jobs = [];
  const add = (name, x, z, y = .04) => {
    const tile = squareIs(...sqAt(0, x, z));
    const room = ({ w: 'wash area', y: 'yard', b: 'yard', r: 'separate room', D: 'doorway' })[tile] || 'main room';
    jobs.push({ name, room, x, y, z });
  };
  for (const m of G.mess) add(m.wet ? 'Spilled water' : m.food ? 'Spilled food' : 'Spilled soil',
    m.set ? m.px : toX(0,m.x), m.set ? m.pz : toZ(0,m.z), .03);
  for (const f of G.fluff) add(f.k === 'ball' ? 'Furball' : 'Loose fur', toX(0,f.x), toZ(0,f.z));
  for (const g of G.gifts || []) if (!g.mouth) add('Gift (' + GIFTS[g.kind].n + ')', g.x, g.z);
  for (const s of G.spots) if (!s.dry) add(s.k === 'poo' ? 'Poop' : 'Pee puddle', toX(0,s.x), toZ(0,s.z));
  for (const f of G.house.items) if (furry(f)) {
    const u = USES[f.kind], [x,y,z] = u?.nap || u?.perch || [0,.52,0];
    const model = H.models.get(f.id);
    const p = model ? model.localToWorld(V(x,y,z)) : { ...placeOf3(f), y };
    add('Fur on ' + FURN[f.kind].n.toLowerCase(), p.x, p.z, p.y + .03);
  }
  return jobs;
}
function handLine(jobs) {
  let closest, best = Infinity;
  for (const j of jobs) {
    const [x,y] = view.project(V(j.x,j.y,j.z));
    const dist = Math.hypot(x-view.w/2,y-view.h/2);
    if (dist < best) { best = dist; closest = j; }
  }
  return closest ? closest.name + ' in the ' + closest.room + (jobs.length > 1 ? ' (+' + (jobs.length-1) + ' more)' : '') : '';
}
// Use the actual meshes so the highlight follows their silhouettes and respects depth.
let handGreen;
function drawHome(scene, hidden) {
  if (!previewCleanup()) return view.draw(scene, hidden);
  if (!handGreen) {
    const row = ownRow(0x58ff84);
    setRow(row, [0x087634,0x18cd58,0x56ff81,0x9bffab,0xcaffcb].map(c => new THREE.Color(c)));
    handGreen = dataMaterial(row, TOY_ID);
  }
  const saved = [];
  const highlight = mesh => {
    if (!mesh.isMesh) return;
    saved.push([mesh, mesh.material]);
    mesh.material = handGreen;
  };
  H.cleanup?.traverse(highlight);
  for (const model of H.models.values()) model.userData.fur?.traverse(highlight);
  // The pixel renderer uses opacity as an object id. Keep the original palette.
  const edges = H.handEdges?.children || [];
  for (const mesh of edges) mesh.material.opacity = HAND_EDGE_ID;
  try { view.draw(scene, hidden); }
  finally {
    for (const mesh of edges) mesh.material.opacity = ROOM_ID;
    for (const [mesh, material] of saved) mesh.material = material;
  }
}
const dock = () => `<nav class="dock box${mode === 'cat' ? ' four' : ''}" aria-label="Care">${Object.entries(TOOLN).filter(([k]) => mode === 'cat' ? ONPAGE.includes(k) : k !== 'treat').map(([k, n]) => `<button type="button" data-tool="${k}" aria-pressed="${tool === k}">${art(k === 'treat' ? 'puree' : k)}${n}${k === 'hand' && mode !== 'cat' && handJobs().length ? '<em></em>' : ''}</button>`).join('')}</nav>`;
/* who or what is at the front door: one card at a time */
function caller() {
  if (tool || mode !== 'home') return ''; const s = G.stray, n = G.house.boxes.length; if (atDoor(s)) { const ready = strayReady(); APP.catOf = () => s.cat; return `<div class="call box">${pic('cat', 'stray')}<span>${s.days ? lookName(s.cat) : 'A stray is at the door'}<small>${ready ? 'It trusts you now.' : s.days ? 'It came back. Leave some food?' : 'Shy, and hungry.'}</small></span>${ready ? '<button type="button" class="btn rose" data-act="strayIn">Take in</button>' : `<button type="button" class="btn rose" data-act="strayFeed">Feed ${art('pack', 'sm')}</button>`}</div>`; }
  if (n) return `<div class="call box">${art('chest', 'big')}<span>A parcel is here<small>${n === 1 ? 'One thing is' : n + ' things are'} in it.</small></span><button type="button" class="btn rose" data-act="box">Bring in</button></div>`; if (G.tickets.length) return `<div class="call box">${art('ticket', 'big')}<span>${BREED_LIST[G.tickets[0]].n} ticket<small>Swap it for the cat at the pet shop.</small></span></div>`; return '';
}
const aims = () => targets().map(t => `<button type="button" class="aim ${t.ok ? 'yes' : 'no'}" data-aim="${t.id}" aria-label="${esc(t.n)}"><span>${esc(t.n)}</span></button>`).join('');
/* what the thing being dragged can land on */
function targets() {
  const o = offers().find(q => q.id === pickd[tool]); if (mode !== 'home' || !tool || tool === 'hand' || tool === 'play') return [];
  if (o?.extra) return here().map(a => ({ id: 'cat' + a.save.id, n: numbered(a.save), ok: 1, at: () => V(a.x, a.y + .35, a.z), cat: a, go: () => giveExtra(a, o.id) }));
  if (tool === 'food' || tool === 'water') return holders().filter(h => (h.f.room || 0) === H.shown && (o?.id !== 'out' || h.k === tool)).map(h => { const q = HOLDS[h.f.kind][h.i]; return { id: h.f.id + '-' + h.i, n: q.n + (h.many ? ` ${Math.ceil(h.load?.n || 0)}/${h.max}` : h.k === 'food' ? ` ${['empty', '1/3', '2/3', 'full'][h.load?.n > .06 ? clamp(Math.ceil(h.load.n - .12), 1, 3) : 0]}` : h.load?.n > 1 ? '' : ' empty'), ok: h.k === tool && (o?.id !== 'out' || h.load?.n >= .05), no: o?.id === 'out' && 'There is nothing to take out.', at: () => H.models.get(h.f.id).localToWorld(V(...q.at)), shape: q.shape, f: h.f, go: () => pour(h) }; });
  if (o?.id === 'litter') return trays().filter(f => (f.room || 0) === H.shown).map(f => ({ id: 'tray' + f.id, n: selfCleans(f) ? f.use > litterMax(f) * .75 ? 'Nearly empty' : 'Litter box' : f.use >= litterMax(f) ? 'Full litter box' : f.use > litterMax(f) * .55 ? 'Old litter' : 'Litter box', ok: 1, at: () => { const p = placeOf3(f); return V(p.x, .2, p.z); }, shape: [boxPts(1.02, 0, .36, .86, 0)], f, go: () => { if (f.use < 1) return say('This litter is still fresh.'); G.litter--; f.use = 0; H.looks(); H.sound('pour'); say('Fresh litter. Everybody approves.'); ui(); } }));
  if (o?.id === 'spray') return G.spots.filter(s => (s.room || 0) === H.shown).map((s, i) => ({ id: 'spot' + i, n: s.dry ? 'Spray here' : 'Wipe it first', ok: s.dry ? 1 : 0, no: 'Wipe it up with the Hand first, then spray.', at: () => V(toX(H.shown, s.x), 0, toZ(H.shown, s.z)), shape: null, go: () => { const c = sprayed(s), a = c && actor(c); H.dirtChanged(); H.sound('spray'); if (c && trained(c)) { sound('happy'); if (a) for (let i = 0; i < 4; i++) H.fx('heart', a); say(`${numbered(c)} is potty trained! It uses the litter box from now on.`); } else say(c ? `Sprayed. ${numbered(c)} learnt something: ${c.potty} of ${LEARNT}.` : 'Sprayed. Nobody will go there again.'); ui(); } })); return [];
}
/* the Take out card: throws away what is in a bowl or a feeder. A lot of food at once is asked about first. A cat that was on its way there does something else */
function scoop(h, sure) {
  const L = h.f.load?.[h.i], n = Math.ceil(L?.n || 0), w = h.feeder ? 'feeder' : HOLDS[h.f.kind][h.i].n.toLowerCase(); if (h.many && n > 3 && !sure) return ask({ title: `Empty the ${w}?`, text: `The ${n} packs in it are thrown away. They don’t go back to your stock.`, buttons: [['Keep them', null, 'alt'], ['Throw away', () => scoop(h, 1), 'rose']] });
  if (!emptyOut(h)) return say('There is nothing to take out.'); for (const a of H.cats) if ([a.step, ...a.plan].some(s => s?.n === 'eat' && s.h?.f === h.f && s.h.i === h.i)) { a.goal = null; a.start([{ n: 'sit', d: 3, look: 1 }]); }
  H.sound('pour'); H.looks(); saveGame(); ui(); say(h.k === 'food' ? `You throw the food away. The ${w} is empty.` : `You pour it away. The ${w} is empty.`);
}
function pour(h) {
  if (pickd[tool] === 'out') return scoop(h);
  const id = pickd[tool], O = tool === 'food' ? FOODS[id] : DRINKS[id], q = HOLDS[h.f.kind][h.i]; if (!O) return say('Pick something from the row first.'); if (h.k !== tool) return say(`${O.n} does not go in the ${q.n.toLowerCase()}.`); const r = pourIn(h, id);
  if (r === 'other') return say(`The ${q.n.toLowerCase()} still has ${(tool === 'food' ? FOODS : DRINKS)[h.f.load[h.i].id].n.toLowerCase()} in it.`); if (r === 'full') GUIDE.hit(tool); if (r === 'full') return say(`The ${q.n.toLowerCase()} is full.`); if (r === 'none') return say(`No ${O.n.toLowerCase()} left.`);
  H.sound('pour'); H.looks(); const c = H.cats.filter(a => a.save[tool === 'food' ? 'food' : 'water'] < 70 && !a.baby && !a.busy && !a.why).sort((a, b) => a.save.food - b.save.food)[0]; if (c && (c.asleep ? c.rouse(.8) : true)) c.start(eatPlan(c, h) || [{ n: 'sit', d: 1 }], 'fed'); GUIDE.hit(tool); ui(); say(h.many ? `The ${h.feeder ? 'feeder' : q.n.toLowerCase()} has ${Math.ceil(h.f.load[h.i].n)} of ${h.max} packs.` : tool === 'food' ? ['', 'One pack in. The bowl is a third full.', 'Two packs in. The bowl is two thirds full.', 'The bowl is full.'][clamp(Math.ceil(h.f.load[h.i].n - .12), 1, 3)] : c ? `${numbered(c.save)} is coming over.` : `The ${q.n.toLowerCase()} is full.`);
}
const eatPlan = (a, h) => { const at = a.seatAt(h); if (!at) return null; const p = at.p, r = h.f.room || 0, s = beside(r, p.x, p.z, a.r === r ? a : null); return s && a.meal(h, p, s, { run: 1, goal: at?.key }); };
function giveExtra(a, id) { const c = a.save; if (c.extra) return say(`${numbered(c)} already had something today.`); G.extra[id]--; c.extra = { id, to: G.last + DAY }; for (let i = 0; i < 4; i++) H.fx('shine', a); sound('happy'); say(EXTRAS[id].t); ui(); }
/* the bottles the player owns, in a row while a cat is in the water. Picking one uses it up. A paw marks the ones that suit its coat */
let soapFor = 0; const soapCat = () => mode !== 'home' || !Object.values(G.wash).some(n => n > 0) ? null : here().find(a => washing(a) && !a.step.soap);
const soapRow = () => { const a = soapCat(); if (!a) return ''; const c = a.save, good = k => WASHES[k].fits !== 'any' && washFits(c, k), l = Object.keys(WASHES).filter(k => G.wash[k] > 0).sort((p, q) => good(q) - good(p)); return `<div class="tray box soaps"><div class="roll">${card({ id: 'none', n: 'Just water', pic: art('water', 'big') }, 0, 'soap')}${l.map(k => card({ id: k, n: WASHES[k].n, q: 'x' + G.wash[k], pic: art(WASHES[k].art, 'big') + (good(k) ? `<em class="fit">${art('paw', 'sm')}</em>` : '') }, 0, 'soap').replace('class="card"', `class="card${good(k) ? ' fits' : ''}"`)).join('')}</div></div>`; };
function useSoap(k) { const a = soapCat(); if (!a) return refresh(); const s = a.step, c = a.save; s.soap = k; if (k !== 'none') { G.wash[k]--; if (s.need) s.need = (s.did || 0) + (s.need - (s.did || 0)) * washNeed(c, k); for (let i = 0; i < 4; i++) H.fx('foam', a); H.sound('shampoo'); say(washFits(c, k) ? `${WASHES[k].n}: just right for ${numbered(c)}. Now rub.` : `${WASHES[k].n} is not for this coat. It washes like water.`); saveGame(); } refresh(); }
const washing = a => a?.step?.n === 'wash' && a.step.end == null && a.t >= .4;
/* a cat in time out: how calm it is by now */
function calmMarks() { for (const a of here()) { if (a.step?.n !== 'timeout' || !a.save.out) continue; const [bx, by] = view.project(V(a.x, a.y + (a.baby ? .75 : 1.05), a.z)), W = 22, x = Math.round(bx - W / 2), y = Math.round(by), k = outShare(a.save, Date.now()); fx2.fillStyle = INK.k; fx2.fillRect(x - 1, y - 1, W + 2, 5); fx2.fillStyle = '#5b4a63'; fx2.fillRect(x, y, W, 3); fx2.fillStyle = k < .35 ? '#f0913c' : k < .7 ? '#f0c25a' : '#7fd66a'; fx2.fillRect(x, y, Math.max(1, Math.round(W * k)), 3); } }
H.caged = a => { say(`Time out for ${numbered(a.save)}. Calm in about ${outLeft(a.save, G.last)} minutes. Hold it to lift it out.`); saveGame(); refresh(); };
/* water from the shower, suds that grow with every stroke, and how clean the cat is */
function washMarks() {
  const w = soapCat(); if ((w?.save.id || 0) !== soapFor) { soapFor = w?.save.id || 0; refresh(); }
  for (const a of here()) if (a.save.gleam > G.last && !a.gone && a.rig && Math.random() < .004) H.fx('shine', a);
  for (const a of here()) {
    if (!washing(a)) continue; const s = a.step, k = s.need ? Math.min(1, s.did / s.need) : 0, u = aim.ppu, P = (x, y, z) => view.project(V(a.x + x, y, a.z + z)), T = APP.T;
    if (s.shower) for (let i = 0; i < 26; i++) { const h = hash3(i, 3, 1), q = (T * 2.6 + h) % 1, r = .06 + q * .34, w = i * 2.4, p = P(Math.cos(w) * r, 1.8 * (1 - q) + .1, Math.sin(w) * r - .1 * (1 - q)); fx2.fillStyle = i % 3 ? '#5fb8e6' : '#e8f8ff'; fx2.fillRect(Math.round(p[0]), Math.round(p[1]), 1, Math.max(2, Math.round(u * .1))); }
    const n = Math.round(k * 7), bones = ['neck', 'chest', 'hips', 'head', 'chest', 'hips']; for (let i = 0; i < n; i++) { a.rig.bone[bones[i % 6]].getWorldPosition(spotV); const p = view.project(spotV), r = Math.max(2, u * (.045 + hash3(i, 5, 2) * .035)) * (1 + Math.sin(T * 3 + i) * .12), x = p[0] + (hash3(i, 7, 3) - .5) * u * .32, y = p[1] + (hash3(i, 9, 4) - .6) * u * .26; for (const [c, o, f] of [[WASHES[s.soap]?.c || '#c3dcec', 1, 0], ['#ffffff', 0, 0]]) { fx2.fillStyle = c; fx2.beginPath(); fx2.arc(Math.round(x) + f, Math.round(y) + o, r, 0, 7); fx2.fill(); } }
    const [bx, by] = P(0, a.y + (a.baby ? .8 : 1.05), 0), W = 26, x = Math.round(bx - W / 2), y = Math.round(by); fx2.fillStyle = INK.k; fx2.fillRect(x - 1, y - 1, W + 2, 6); fx2.fillStyle = '#5b4a63'; fx2.fillRect(x, y, W, 4); fx2.fillStyle = '#7fd6f0'; fx2.fillRect(x, y, Math.round(W * k), 4);
    if (!s.did && (T * 1.4 + a.phase) % 1 < .75) paint(fx2, 'hand', Math.round(bx - 5 + Math.sin(T * 5) * 7), Math.round(by + u * .5));
  }
}
H.washed = a => {
  const c = a.save, soap = a.step?.soap, right = rightWash(c, soap), days = (a.tub || 1) - 1, W = washFits(c, soap) ? WASHES[soap] : {}; c.dirt = Math.min(c.dirt, 1); mark(c, 'brush', G.last); const n = washDone(c, soap, G.last, days); soaked(c, soap, G.last); if (days) c.love = Math.min(100, c.love + JOY[a.tub]);
  say(right ? `${numbered(c)} is clean. Now dry it, then brush it for a beautiful coat.` : n ? `${numbered(c)} is clean, and stays clean for ${n === 1 ? 'a day' : n + ' days'}.` : W.less ? `${numbered(c)} is clean, and loses much less hair for ${W.less} days.` : W.slow ? `${numbered(c)} is clean, and gets dirty half as fast for ${W.slow} days.` : `${numbered(c)} is clean, and not speaking to you.`); saveGame(); refresh();
};
H.driedOff = a => { const c = a.save; H.sound('happy'); for (let i = 0; i < 4; i++) H.fx('puff', a); say(c.damp?.ok ? `${numbered(c)} is dry. Brush it now.` : `${numbered(c)} is dry and fluffy.`); saveGame(); refresh(); };
/* the hand dryer: held over a wet cat. Nervous cats may walk off; what is dry already stays dry */
let blowT = 0;
function blowTick(dt) {
  const p = ptr, a = p?.blow; if (!a) return; if (tool !== 'brush' || pickd.brush !== 'dryer' || !H.cats.includes(a)) { p.blow = null; return; }
  const c = a.save, over = catAt(APP.low(p.e)); if (over !== a) { if (over) p.blow = over; return; } if (!isDamp(c)) { if (!p.blown) { p.blown = 1; say(c.damp?.dry ? `${numbered(c)} is dry${toBrush(c) ? '. Brush it now.' : '.'}` : `${numbered(c)} is not wet.`); } return; }
  if (a.why === 'scared' || a.busy) return; if (tagged === a) tagT = 0; if (a.why !== 'touch') a.touched('brush'); a.touchT = .7; if (a.step?.n === 'go' || a.why !== 'touch') return;
  if ((blowT -= dt) < 0) { blowT = .6; H.sound('blowDry'); const shy = a.has('shy') || a.wary ? .09 : a.has('feisty') || a.has('independent') ? .05 : a.has('lazy') || a.has('calm') ? 0 : .012; if (!calm) H.fx('foam', a); if (Math.random() < shy && !a.spot) { a.start(a.away(null, 1), 'scared'); say(`${numbered(c)} does not like the noise. Try again.`); return; } }
  if (Math.random() < dt * 9) H.fx('foam', a); if (dries(c, dt / dryTime(c))) { p.blown = 1; H.driedOff(a); }
}
/* how dry each wet cat is */
function dryMarks() { for (const a of here()) { const c = a.save; if (!isDamp(c) || washing(a) || !(c.damp.k > 0 || a.step?.n === 'blown')) continue; const [bx, by] = view.project(V(a.x, a.y + (a.baby ? .8 : 1.1), a.z)), W = 26, x = Math.round(bx - W / 2), y = Math.round(by); fx2.fillStyle = INK.k; fx2.fillRect(x - 1, y - 1, W + 2, 6); fx2.fillStyle = '#5b4a63'; fx2.fillRect(x, y, W, 4); fx2.fillStyle = '#f0c25a'; fx2.fillRect(x, y, Math.round(W * (c.damp.k || 0)), 4); } }

/* ---------- toys on the floor ----------
   A toy that rolls is either on the floor, put away, or in the player's hand while playing. After a game it stays where it was left */
let inHand = null, lastAt = null;
const floorToys = () => PTOYS.filter(k => G.toys.includes(k)), isAway = k => G.toysAway.includes(k);
function layDown(k, p) { G.toysAway = G.toysAway.filter(q => q !== k); if (H.items.list.some(b => b.kind === k)) return; const q = keepIn(0, p.x, p.z, k === 'paperbag' ? .4 : .22), b = H.items.add(k, [q.x, 0, q.z], { r: 0 }); b.p.y = b.home.y = (p.y || 0) + Math.max(.12, b.h.y + .03); H.items.wake(b); }
function putAway(k) { const b = H.items.list.find(q => q.kind === k); if (!isAway(k)) G.toysAway.push(k); if (b) { for (let i = 0; i < 4; i++) H.spark('puff', b.p.clone(), { life: .45, vy: .15, vx: (i - 1.5) * .5 }); H.items.remove(b); } }
function toyTick() {
  const L = H.lure, k = tool === 'play' && L && PTOYS.includes(L.k) ? L.k : null;
  if (k !== inHand) {
    if (inHand) { const p = lastAt, q = inHand; H.inHand = inHand = null; if (p && G.toys.includes(q)) { layDown(q, p); saveGame(); } }
    if (k) { const b = H.items.list.find(q => q.kind === k); if (b) H.items.remove(b); H.inHand = inHand = k; }
  }
  if (k) lastAt = { x: L.x, y: L.y || 0, z: L.z };
}
function toyCard() {
  setPlayOff(); const l = floorToys(), out = l.filter(k => !isAway(k)), b = ask({ title: 'Toys', html: l.length ? `<div class="gearlist">${l.map(k => `<div class="gl"><span class="toypic">${art(TOYS[k].art, 'big')}</span><span>${TOYS[k].n}<small>${isAway(k) ? 'Put away' : k === 'robo' ? { circle: 'Drives in circles', patrol: 'Patrols the house' }[G.robo] : 'On the floor'}</small></span><span class="glb">${k === 'robo' && !isAway(k) ? `<button type="button" class="btn alt" data-robo="1">${G.robo === 'circle' ? 'Patrol' : 'Circle'}</button>` : ''}<button type="button" class="btn alt" data-toy="${k}">${isAway(k) ? 'Put out' : 'Put away'}</button></span></div>`).join('')}</div>` : '<p class="soft">Nothing is lying around. The pet shop sells balls, yarn and toy mice that stay on the floor for your cats.</p>', buttons: [...(l.length ? [[out.length ? 'Clean up all toys' : 'Put all toys out', () => { if (out.length) { out.forEach(putAway); sound('happy'); say('All toys are put away.'); } else { l.forEach(k => layDown(k, freeSpot(0, pan, 2))); say('The toys are on the floor again.'); } saveGame(); ui(); }, 'rose']] : []), ['Close', null, 'alt']] });
  b.addEventListener('click', e => { if (e.target.closest('[data-robo]')) { G.robo = G.robo === 'circle' ? 'patrol' : 'circle'; H.sound('tap'); saveGame(); return void toyCard(); } const k = e.target.closest('[data-toy]')?.dataset.toy; if (!k) return; isAway(k) ? layDown(k, freeSpot(0, pan, 1.5)) : putAway(k); H.sound('pat'); saveGame(); toyCard(); });
}
/* the moving mouse has no string to hold: its card asks what it should do */
function roboCard() {
  const set = m => { G.robo = m; const p = isAway('robo'); if (p) layDown('robo', freeSpot(0, pan, 1.5)); H.sound('pat'); saveGame(); ui(); say(m === 'circle' ? 'The mouse drives in circles.' : 'The mouse patrols the house.'); }, on = !isAway('robo');
  ask({ title: 'Moving mouse', html: `<div class="how">${art('robo', 'big')}<p>${on ? G.robo === 'circle' ? 'It drives in circles.' : 'It patrols the house.' : 'It is put away.'} Cats that like to hunt go after it the most.</p></div>`, buttons: [['Drive in circles', () => set('circle'), on && G.robo === 'circle' ? 'alt' : 'rose'], ['Patrol the house', () => set('patrol'), on && G.robo === 'patrol' ? 'alt' : 'rose'], on ? ['Put away', () => { putAway('robo'); saveGame(); ui(); say('The moving mouse is put away.'); }, 'alt'] : ['Close', null, 'alt']] });
}
const laserOff = () => { H.dot = null; for (const a of H.cats) if (a.why === 'laser' && !a.busy) a.start([{ n: 'peer', d: 1.6 }, { n: 'sit', d: 3 }]); H.sound('tap'); ui(); say('The laser is off.'); };
/* the laser shines on whatever is under the finger: a cat, a loose thing, the side or the top of a piece, or the floor */
function laserPoint(e) {
  const q = APP.low(e), c = touchAt(q)?.a, b = itemAt(q); if (c) return { x: c.x, z: c.z, y: c.y, cat: c }; if (b) return { x: b.p.x, z: b.p.z, y: b.p.y, b };
  const [o, d] = view.ray(...q), u = H.items.under(o, d); if (!u.top && u.p.y > .1) { const k = .08 / Math.hypot(d.x, d.z), p = { x: u.p.x + d.x * k, z: u.p.z + d.z * k, y: u.p.y }; if (dotPiece(p)) return p; } if (u.top && u.p.y >= .1) return { x: u.p.x, z: u.p.z, y: u.p.y }; const p = APP.floor(e); return { x: p.x, z: p.z, y: 0 };
}
const setPlayOff = () => { if (tool === 'play') { H.lure = null; toyTick(); setTool(mode === 'cat' ? '' : 'play'); } };
// A short tap selects Hand. A sustained press previews cleanup without changing tools.
let handPress = null, skipHandTap = false;
const previewCleanup = () => mode === 'home' && handPress?.active;
function endHandPress() {
  clearTimeout(handPress?.timer);
  handPress = null;
}
document.addEventListener('pointerdown', e => {
  if (e.button !== 0 || !e.isPrimary) return;
  skipHandTap = false;
  endHandPress();
  if (APP.name !== 'home' || mode !== 'home' || !e.target.closest?.('#ui [data-tool="hand"]')) return;
  const press = handPress = { id: e.pointerId };
  press.timer = setTimeout(() => {
    if (APP.name !== 'home' || mode !== 'home') return;
    press.active = true;
    const jobs = handJobs();
    if (jobs.length) { hintT = 0; toTarget(jobs); }
  }, 350);
});
for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, e => {
  if (handPress?.id !== e.pointerId) return;
  skipHandTap = n === 'pointerup' && handPress.active;
  endHandPress();
}, true);
window.addEventListener('blur', endHandPress);
document.addEventListener('visibilitychange', endHandPress);
document.addEventListener('click', e => {
  if (skipHandTap && e.detail && e.target.closest?.('#ui [data-tool="hand"]')) {
    skipHandTap = false;
    e.stopPropagation();
    e.preventDefault();
  }
}, true);
/* holding the Play button opens the list. The click that follows the hold is not a tap */
let holdPlay = 0, heldPlay = false;
document.addEventListener('pointerdown', e => { heldPlay = false; clearTimeout(holdPlay); if (APP.name === 'home' && e.target.closest?.('#ui [data-tool="play"]')) holdPlay = setTimeout(() => { heldPlay = true; sound('tap'); toyCard(); }, 450); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { clearTimeout(holdPlay); if (heldPlay) setTimeout(() => heldPlay = false, 80); });
document.addEventListener('click', e => { if (heldPlay) { heldPlay = false; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('contextmenu', e => { if (APP.name === 'home' && e.target.closest?.('#ui [data-tool="play"], #ui [data-tool="hand"], #ask')) e.preventDefault(); });
const overPlay = e => { const r = UI().querySelector('[data-tool="play"]')?.getBoundingClientRect(); return !!r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 6 && e.clientY < r.bottom + 6; };

/* ---------- a cat's own page. Needs are told as what the cat is doing, never as a number or a bar ---------- */
const NOWS = {
  food: [['Walked past the bowl without a look', 'Full, and very pleased about it'], ['Ate a while ago', 'Had a few bites earlier'], ['Keeps looking at the bowl', 'Sits next to the bowl and sighs'], ['Hasn’t eaten in far too long', 'Too hungry to play']],
  water: [['Just had a drink', 'Won’t need water for a while'], ['Had a drink a while ago', 'Licked its lips just now'], ['Sniffs at the water bowl', 'Checks every glass in the house'], ['Its mouth is dry', 'Looks for water everywhere']],
  coat: [['Shines from nose to tail', 'Hasn’t a hair out of place'], ['Neat and tidy', 'Fresh and brushed'], ['A little ruffled', 'Could do with a brush soon'], ['Has knots and dust in its fur', 'Leaves paw prints everywhere'], ['Flies are following it around', 'Hides its own coat from you']]
};
const line = (l, c) => l[c.id % l.length];
const moodLine = c => { const t = c.day === dayKey(G.last) ? c.today : {}, T = c.traits; if (c.ill) return 'Feels ill, and lies very still'; if (c.hurt) return 'Limps a little. The vet can help'; if (c.gloom) return c.where === 'cafe' ? 'Gloomy from work. It needs time at home' : `Gloomy from work. Better in ${until(G.last + gloomLeft(c) * HR)} at home`; if (c.where === 'cafe' && gloomNear(c) > .75) return 'Had nearly enough of work. A few hours at home would help'; if (nipHigh(c)) return 'On catnip, and very happy'; if (c.hooked) return 'Hooked on catnip. Begs for more, and hardly plays. The vet can help'; if (nipSoft(c)) return 'Soft and easy after its catnip'; if (c.where === 'cafe' && (c.tired || 0) > .6) return 'Worn out from work. A rest would do it good'; if (content(c)) return line(['Purring, and wants you close', 'Slow blinks at you. That is love', 'Couldn’t be happier today'], c); if (fedOf(c) > 2 || wetOf(c) > 2) return 'Feels let down'; if (c.where === 'home' && litterOld()) return 'Refuses to look at the litter box'; if (!c.open) return 'Still working out who you are'; if (T.includes('cuddly') && !t.pet) return 'Waiting to be petted'; if (T.includes('playful') && !t.play) return 'Wants to play, and soon'; if (T.includes('vain') && coatOf(c) > 1) return 'Sulking about its coat'; if (c.love < 25 && !T.includes('independent')) return 'Alone too long. Won’t come over'; return line(['Calm, and minding its own business', 'In a decent mood', 'Fine, thank you'], c); };
const ageText = (c, low) => { const n = Math.floor(c.age), m = Math.max(1, Math.floor(c.age * 12 + .01)), t = c.age < 1 ? `kitten, ${m} ${m === 1 ? 'month' : 'months'} old` : `${n} ${n === 1 ? 'year' : 'years'} old${isSenior(c) ? ', senior' : ''}`; return low ? t : t[0].toUpperCase() + t.slice(1); };
const sexIcon = c => `<span class="sex" role="img" aria-label="${c.sex === 'f' ? 'Female' : 'Male'}">${art(c.sex === 'f' ? 'female' : 'male')}</span>`;
/* what the player has seen this cat make of its food. The rest stays for them to find out */
const PLAINLY = { milk: { plain: 'cat milk', goat: 'goat’s milk', cream: 'creamy milk' }, can: { fish: 'tuna', chicken: 'chicken in jelly', beef: 'beef in gravy' }, fresh: { fish: 'fresh fish', chicken: 'roast chicken', shrimp: 'fresh shrimp' }, biscuit: { fish: 'fish biscuits', chicken: 'chicken biscuits', cheese: 'cheese biscuits' } };
const foodName = id => { const o = FOODS[id] || DRINKS[id] || TREATS[id]; return PLAINLY[o.ty]?.[o.v] || `${o.v} ${o.ty}`; }, listed = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
const foodNotes = c => { const l = Object.keys(c.ate || {}).filter(id => FOODS[id] || DRINKS[id] || TREATS[id]), a = l.filter(id => tasteOf(c, id) > 0).map(foodName), b = l.filter(id => tasteOf(c, id) < 0).map(foodName); return `${a.length ? `Loves ${listed(a)}. ` : ''}${b.length ? `Turns up its nose at ${listed(b)}. ` : ''}`; };
const needLines = c => `<ul class="now">${[['food', line(NOWS.food[fedOf(c)], c)], ['water', line(NOWS.water[wetOf(c)], c)], ['brush', line(NOWS.coat[coatOf(c)], c)], ['mood', (c.edgy ? c.where !== 'home' ? 'Settles in only at home. ' : c.edgy > .34 ? 'Settling in. ' : 'Nearly settled in. ' : '') + (c.out && outCage(c) ? `Time out. Calm in about ${outLeft(c, G.last)} min` : moodLine(c))], ...(isDamp(c) ? [['dryer', c.damp.ok ? 'Wet. Dry it, then brush it' : 'Wet from the bath']] : toBrush(c) ? [['brush', 'Dry. Brush it for a beautiful coat']] : []), ...(trained(c) ? [] : [['litter', `Potty training: ${c.potty || 0} of ${LEARNT}`]])].map(([i, t]) => `<li>${art(i)}<span>${t}</span></li>`).join('')}</ul>`;
function catPage(c, o = {}) {
  const favouriteBed = c.favouriteBed && G.house.items.find(f => f.id === c.favouriteBed);
  const B = BREED_LIST[c.breed], T = c.traits, l = levelOf(c), st = statsOf(c), pals = G.cats.filter(q => q !== c && q.id !== c.mate && q.where === c.where && palOf(c, q) > 25).sort((a, b) => palOf(c, b) - palOf(c, a)).slice(0, 3), foes = G.cats.filter(q => q !== c && q.where === c.where && palOf(c, q) < -12).slice(0, 2), own = seeTraits(c), mate = catBy(c.mate);
  return `<section class="panel box one${fold ? ' folded' : ''}"><div class="who"><h2><button type="button" class="callme${lesson === 'tap' && c.open && !c.name ? ' lit' : ''}" data-act="callme">${esc(numbered(c))}</button> ${sexIcon(c)}</h2><span>${c.ped ? `Pedigree${c.name ? ' ' : ', '}` : ''}${c.name ? B.n + ', ' : ''}${ageText(c, c.name || c.ped)}</span>${smiles(c) ? `<span class="glad" role="img" aria-label="Loves you completely">${art('smile', 'sm')}</span>` : ''}<button type="button" class="fold" data-act="fold" aria-expanded="${!fold}" aria-label="${fold ? 'Show' : 'Hide'} stats">${art(fold ? 'up' : 'down')}</button></div>${fold ? '' : `<div class="tabs3" role="tablist">${[['home', 'At home'], ['hunt', 'Hunting'], ['look', 'Wardrobe']].map(([k, n]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${tab === k}">${n}</button>`).join('')}</div><div class="in">${tab === 'home' ? `${needLines(c)}<div class="traits">${T.map((t, i) => own > i ? traitTile(t, i === 3) : `<div class="trait hid">${art('eye')}<b>?</b><small>You don’t know this yet</small></div>`).join('')}</div><p class="soft pals">${favouriteBed ? 'Favourite bed: ' + esc(FURN[favouriteBed.kind].n) + '. ' : ''}${TOYS[c.favouritePlush]?.plush ? 'Favourite toy: ' + TOYS[c.favouritePlush].n + '. ' : ''}${['An independent breed. ', '', 'A needy breed. '][needOf(c)]}${isKitten(c) ? 'Too small to reach the bowls alone: hold it, carry it to the food or the water, and let go. ' : ''}${mate ? `Part of a couple with ${esc(numbered(mate))}. ` : ''}${pals.length ? `Friends with ${pals.map(q => esc(numbered(q))).join(', ')}. ` : ''}${foodNotes(c)}${foes.length ? `Keeps away from ${foes.map(q => esc(numbered(q))).join(', ')}.` : ''}</p><div class="two"><button type="button" class="btn alt" data-act="cuddle">${art('heart', 'sm')}Cuddle</button>${o.extra || ''}</div>`
  : tab === 'hunt' ? `<div class="lvl"><b>Lv.${l}</b><span class="bar gold"><i style="width:${levelPart(c) * 100}%"></i></span><span class="soft">${l < 30 ? 'Next: ' + (l + 1) : 'Top'}</span></div>${st.map((v, i) => `<div class="st"><span>${STATS[i]}</span><span class="bar"><i style="width:${Math.min(100, v / 3)}%"></i></span><span>${Math.round(v)}</span></div>`).join('')}<div class="skill"><b>${SKILLS[B.skill][0]}</b><small>${SKILLS[B.skill][1]}</small></div><div class="gear">${GEAR_SLOTS.map((S, i) => { const g = gearOf(c, i); return g ? `<button type="button" class="g${g.grade}" data-gear="${i}">${GEARUI.pieceArt(g)}<span>${gearName(g)}<small>${GEARUI.text(g)}</small></span></button>` : `<button type="button" class="no" data-gear="${i}">${art(S.art, 'big')}<span>${S.n}<small>Empty</small></span></button>`; }).join('')}</div>`
  : ''}</div>`}</section>`;
}
function openCat(c, keep) { one = c; H.posing = c; mode = 'cat'; tool = H.tool = 'hand'; H.lure = null; if (!keep) { tab = 'home'; fold = true; } const a = actor(c); if (a) { if (!a.spot && !a.busy && !a.asleep && !a.wary) a.start([{ n: 'face', yaw: YAW }, { n: 'sit', d: 9, look: 1 }]); } snapCam = false; ui(); }

/* ---------- drawing the buttons ---------- */
function ui() {
  if (mode === 'expand') H.preview(seenSize); else if (H.plan) H.preview(null);
  dirty = false; if (mode !== 'cat') { H.posing = null; if (wasCat) { tool = H.tool = ''; H.lure = null; } } wasCat = mode === 'cat'; const told = hintT > 0 && $('hint') && $('hint').textContent, keep = [...UI().querySelectorAll('.roll,.colroll,.in,.shelf')].map(e => [e.className, e.scrollLeft, e.scrollTop]); let h = '';
  if (mode === 'home' || mode === 'house') h = `<div class="up">${topRow()}${mainRow()}</div>${catCol()}${mode === 'house' ? `<div class="side under">${[['arrange', 'sofa', 'Rearrange'], ['expand', 'expand', 'Expand'], ['themes', 'roller', 'Themes'], ['lights', 'bulb', G.house.dark ? 'Lights on' : 'Lights off'], ['store', 'chest', 'Storage']].map(([k, i, n]) => `<button type="button" class="wide box" data-act="${k}">${art(i)}<span>${n}</span></button>`).join('')}</div>` : ''}<div class="down"><p class="hint" id="hint" hidden></p>${mode === 'home' ? GUIDE.html() : ''}${soapRow() || caller()}${tray()}${dock()}</div>${aims()}`;
  if (mode === 'cat') h = `<div class="up"><div class="row1"><button class="pill box" type="button" data-act="home">${art('left')}House</button><span></span>${roster().length > 1 ? `<button class="pill box" type="button" data-act="nextcat">Next cat${art('right')}</button>` : ''}</div></div><p class="hint midhint" id="hint" hidden></p>${GUIDE.html().replace('class="guide', 'class="top guide')}<div class="down">${catPage(one, { extra: vetPrice(one) ? `<button type="button" class="btn rose" data-act="vet">To the vet ${gold(vetPrice(one))}</button>` : '' })}${tray()}${dock()}</div>`;
  if (mode === 'expand') h = expandUi(); if (mode === 'themes') h = themesUi(); if (mode === 'arrange') h = arrangeUi();
  UI().innerHTML = h; drawPics(UI()); dressArt(UI()); if (told && $('hint')) { $('hint').textContent = told; $('hint').hidden = false; } column(); for (const [c, x, y] of keep) { const e = [...UI().querySelectorAll('.' + c.split(' ')[0])].find(q => q.className === c); if (e) { e.scrollLeft = x; e.scrollTop = y; } } moreLeft(); H.grid.visible = mode === 'arrange'; H.marks.visible = mode === 'arrange';
}
const refresh = () => { dirty = true; };
const ADDS = { 2: ['New: a wash area with a shower.', 'The wash area has a shower: carry a cat there, let go and scrub it.'], 3: ['New: a yard with a fence. The wash area grows too.', 'There is a yard in front now, open to the house.'], 4: ['New: a separate room. The wash area and the yard grow too.', 'There is a separate room on the right.'] };
const SIZE_AS = ['First', 'Small', 'Family', 'Large', 'Huge'], AREA_AS = { wash: 'wash area', yard: 'yard', den: 'separate room' };
/* the row of sizes: a tap shows the house in that size. Only the next one can be bought */
function expandUi() {
  const now = G.house.size, n = seenSize, U = HOUSE[n], M = HOUSE[now], own = n === now, next = n === now + 1;
  return `<div class="tags plan">${own ? '' : `<span data-k="now">Your house now</span>${['wash', 'yard', 'den'].filter(k => LAYOUT[n][k] && !LAYOUT[now][k]).map(k => `<span class="new" data-k="${k}">New ${AREA_AS[k]}</span>`).join('')}`}</div><div class="up"><div class="row1"><div class="pill box">${art('coin')}${money(G.gold)}</div><span></span><button class="pill box" type="button" data-act="home">Done</button></div></div><div class="down"><div class="panel box expand"><div class="head"><h2>${U.n}</h2><span>${own ? 'yours' : 'preview'}</span></div><div class="pickrow sizes">${HOUSE.map((q, i) => `<button type="button" data-size="${i}" aria-pressed="${i === n}" ${i < now ? 'disabled' : ''}>${SIZE_AS[i]}<small>${q.cats} cats</small></button>`).join('')}</div>${own ? `<p>${HOUSE[n + 1] ? 'Your house now. Tap a size to see it.' : 'The house is as big as it gets.'}</p>` : `<p>${next && ADDS[n] ? ADDS[n][0] : ''} The room grows from ${M.w} by ${M.d} to ${U.w} by ${U.d} squares. Your furniture stays where it is.${now ? '' : ' There is room for a feeder.'}</p>${next ? `<button class="btn rose" type="button" data-act="build" ${G.gold < U.p ? 'disabled' : ''}>${G.gold < U.p ? `${money(U.p - G.gold)}g short` : `Build it ${gold(U.p)}`}</button>` : `<button class="btn" type="button" disabled>After the ${HOUSE[n - 1].n.toLowerCase()} ${gold(U.p)}</button>`}`}</div></div>`;
}
/* a dotted line around the floor the player has now, and a name on each part that is new */
function planMarks() {
  const P = H.plan, box = UI().querySelector('.plan'); if (!P || !box) return; const M = HOUSE[G.house.size], L = LAYOUT[P.n], c = [[0, 0], [M.w, 0], [M.w, M.d], [0, M.d]].map(([x, z]) => view.project(V(toX(0, x), .02, toZ(0, z)))); fx2.fillStyle = '#fff'; c.forEach((a, i) => { const b = c[(i + 1) % 4], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 0; k < n; k++) for (let q = 0; q < 3; q++) { const t = (k + q / 6) / n; fx2.fillRect(Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), 2, 1); } });
  box.querySelectorAll('span').forEach(e => { const k = e.dataset.k, a = k === 'now' ? [M.w / 2, M.d, 0, 0] : L[k], [x, y] = APP.px(V((a[0] + a[2] / 2 - LAYOUT[G.house.size].w / 2) * SQ, .1, (a[1] + a[3] / 2 - LAYOUT[G.house.size].d / 2) * SQ)), w = e.offsetWidth / 2 + 6; e.style.transform = `translate(${Math.round(clamp(x, w, stage.clientWidth - w) - w + 6)}px,${Math.round(y - e.offsetHeight / 2)}px)`; });
}
function themesUi() { const t = THEMES[seenTheme], own = G.house.themes.includes(seenTheme), on = G.house.theme === seenTheme; return `<div class="up"><div class="row1"><div class="pill box">${art('coin')}${money(G.gold)}</div><span></span><button class="pill box" type="button" data-act="home">Done</button></div></div><div class="down"><div class="panel box"><div class="head"><h2>${t.n}</h2><span>${on ? 'on your house now' : own ? 'yours' : 'preview'}</span></div><div class="roll themes">${THEMES.map((q, i) => `<button type="button" class="card" data-theme="${i}" aria-pressed="${i === seenTheme}">${pic('theme', i)}<span>${q.n}</span><small>${i === G.house.theme ? 'In use' : G.house.themes.includes(i) ? 'Yours' : gold(q.p)}</small></button>`).join('')}</div><button class="btn ${own ? '' : 'rose'}" type="button" data-act="wearTheme" ${on || !own && G.gold < t.p ? 'disabled' : ''}>${on ? 'In use' : own ? 'Use this theme' : G.gold < t.p ? `${money(t.p - G.gold)}g short` : `Buy and use ${gold(t.p)}`}</button></div></div>`; }
/* what waits in Storage, sorted like the shops. Only kinds that the player has get a button. The chosen kind stays until the player picks another */
let shelf = 'All';
function storeUi() {
  const fresh = freshAt(), l = G.house.store.map((k, i) => ({ k, i, g: groupOf(k) })).sort((a, b) => fresh.has(b.i) - fresh.has(a.i) || STORE_KINDS.indexOf(a.g) - STORE_KINDS.indexOf(b.g) || a.i - b.i), have = STORE_KINDS.filter(g => l.some(q => q.g === g)), now = have.includes(shelf) ? shelf : 'All', tab = (g, n) => `<button type="button" data-shelf="${g}" aria-pressed="${g === now}">${g} <small>${n}</small></button>`;
  return `<div class="head low"><span>In storage</span></div>${have.length > 1 ? `<div class="tabs shelf" role="group" aria-label="Kinds of furniture">${tab('All', l.length)}${have.map(g => tab(g, l.filter(q => q.g === g).length)).join('')}</div>` : ''}<div class="roll">${l.filter(q => now === 'All' || q.g === now).map(({ k, i }) => card({ id: i, n: FURN[baseOf(k)].n + (usedByCats(k) ? ` ${art('paw', 'sm')}` : ''), q: `${FURN[baseOf(k)].w}x${FURN[baseOf(k)].d}`, pic: pic('thing', k) + (fresh.has(i) ? '<em class="new">New</em>' : '') }, false, 'stored')).join('') || '<p class="none">Storage is empty.</p>'}</div>`;
}
function arrangeUi() { const ok = marksNow(); return `<div class="up"><div class="row1"><div class="pill box">Rearrange</div><span></span><button class="pill box rosy" type="button" data-act="home" ${held ? 'disabled' : ''}>Done</button></div></div><div class="down"><p class="hint" id="hint" hidden></p><div class="panel box arr">${held ? `<div class="head"><h2>${FURN[held.kind].n}</h2><span>${FURN[held.kind].w} by ${FURN[held.kind].d}, ${ok ? held.on != null ? `on the ${FURN[lowerOf(held).kind].n.toLowerCase()}` : 'fits here' : '<em>blocked</em>'}</span></div><div class="ctl"><button type="button" data-turn="1" aria-label="Turn left">${art('turnl')}Turn</button><button type="button" data-turn="-1" aria-label="Turn right"><canvas data-art="turnl" style="transform:scaleX(-1)"></canvas>Turn</button>${trying ? `<button type="button" data-act="tryoff">${art('left')}To shop</button></div><button type="button" class="btn rose trybuy" data-act="trybuy" ${ok && G.gold >= trying.price ? '' : 'disabled'}>${G.gold < trying.price ? `${money(trying.price - G.gold)}g short` : `Buy it ${gold(trying.price)}`}</button>` : `<button type="button" data-act="stash">${art('chest')}Store</button><button type="button" data-act="undo">${art('left')}Undo</button><button type="button" class="ok" data-act="drop" ${ok ? '' : 'disabled'}>${art('check')}Place</button></div>`}` : `<div class="head"><h2>Move a piece or slide a window</h2></div>`}${held ? `<div class="head low"><span>Colour: ${SKINS[held.skin || 0].n}</span></div>${skinRow(held.kind, held.skin || 0)}<div hidden>` : '<div>'}${storeUi()}</div></div></div>`; }
function marksNow() { wipeGroup(H.marks); if (mode !== 'arrange') return true; const B = builder(H.marks), r = H.shown; let ok = true; const sq = ([i, j], m, y, k = .08) => B.box(SQ - k, .012, SQ - k, m, toX(r, i + .5), y, toZ(r, j + .5), NC); for (const c of keepFree(r)) sq(c, SOFT, .02); for (const f of itemsIn(r)) if (f !== held && f.on == null && !FURN[f.kind].flat) for (const c of squares(f)) sq(c, SOFT, .012); const plate = (p, m, k) => B.box(k, .012, k, m, p.x, p.y + .006, p.z, NC); if (held) for (const s of standSpots(held)) if (s.on !== held.on || s.slot !== held.slot) plate(s, SOFT, .26); if (held?.on != null) { ok = fitsWell(r, held); plate(placeOf3(held), ok ? GOOD : BAD, .5); } else if (held) for (const [c, y] of fits(r, held)) { ok = ok && y; sq(c, y ? GOOD : BAD, .034, .05); } B.done(); return ok; }
/* the cat column fills the left side. It is sized so that only whole cards ever show */
function column() { const c = $('col'); if (!c) return; const up = UI().querySelector('.up'), dn = UI().querySelector('.down'), first = [...dn.children].find(e => e.id !== 'hint' && e.id !== 'guide'), roll = c.querySelector('.colroll'), top = up.offsetTop + (up.querySelector('.main').offsetTop + up.querySelector('.main').offsetHeight) + 10, HH = dn.offsetTop + first.offsetTop - 12 - top, N = roll.children.length, k = 78; if (HH === c.H && N === c.N) return; c.H = HH; c.N = N; c.style.top = top + 'px'; c.style.height = HH + 'px'; const all = 51, fitsAll = N * k <= HH - all, room = HH - all - (fitsAll ? 0 : 41), n = Math.max(1, Math.min(N, Math.floor(room / k))), slot = Math.min(92, Math.floor(room / n)); roll.style.height = n * slot + 'px'; roll.style.gridAutoRows = slot + 'px'; c.n = n; c.slot = slot; $('more').hidden = fitsAll; roll.onscroll = moreLeft; moreLeft(); }
function moreLeft() { const c = $('col'), m = $('more'); if (!c || !m) return; const y = Math.round(c.querySelector('.colroll').scrollTop / c.slot), n = c.N - y - c.n; m.className = 'box morecats' + (n > 0 ? '' : ' totop'); m.innerHTML = `<i></i>${n > 0 ? n + ' more' : 'Top'}`; }

/* ---------- what the buttons do ---------- */
function setTool(t) { if (pickd[t] === 'out') delete pickd[t]; if (mode === 'cat') { tool = t; fold = true; } else { tool = tool === t ? '' : t; mode = 'home'; } H.tool = tool; H.lure = null; ui(); if (mode !== 'cat' && tool !== 'hand') toTarget(); if (tool === 'play') lureOn(); if (tool === 'hand' && mode === 'home' && handJobs().length) { hintT = 0; return; } if (tool && !GUIDE.on()) say({ food: Object.values(G.food).some(n => n > 0) ? 'Drag a pack onto a food bowl.' : 'No food left. The pet shop sells it.', water: 'Drag a drink onto a water bowl.', play: H.dot && pickd.play === 'laser' ? 'Touch the spot where the dot should stay. Tap Laser to turn it off.' : floorToys().length ? 'Drag the toy over the floor. Hold Play to tidy up toys.' : 'Drag the toy over the floor.', treat: offers().length ? 'Hold your finger on the picture to hold the treat up.' : 'No treats left. The pet shop has puree and biscuits.', brush: pickd.brush === 'dryer' ? 'Hold the dryer over a wet cat.' : 'Rub a cat to brush it.', hand: 'Hold still on open floor to offer your palm. Rub a cat to stroke it or hold its neck to lift.' }[tool]); }
function lureOn() { if (PTOYS.includes(pickd.play)) { H.lure = null; return; } if (pickd.play === 'laser' && G.toys.includes('laser')) { H.lure = null; if (!H.dot) { const a = mode === 'cat' && actor(one); aimDot({ ...(a ? { x: a.x + .6, z: a.z + .6 } : freeSpot(H.shown, { x: pan.x + .3, z: pan.z + .5 }, .5)), y: 0 }); ui(); } return; } const a = mode === 'cat' && actor(one), p = a ? { x: a.x + .45, z: a.z + .45, y: a.y > .12 ? a.y : 0 } : freeSpot(H.shown, { x: pan.x + .3, z: pan.z + .5 }, .5); H.lure = null; aimLure(p); }
/* in a big house: start where most cats are, and slide to the bowl or tray that a tool is for */
let unit = 0; // how big the room is drawn at zoom 1. The closest zoom is as near as a cat's own page
const closest = () => Math.max(2, unit ? view.phone / 1.75 / unit : 2);
const smallest = () => Math.min(.62, Math.max(.16, .9 * 8 / Math.max(ROOMSIZE[0].w, ROOMSIZE[0].d)));
function toCats() { let best = null, n = 0; if (G.house.size) for (const a of H.cats) { const k = H.cats.filter(b => Math.hypot(a.x - b.x, a.z - b.z) < 2.4).length; if (k > n) { n = k; best = a; } } if (APP.wide) best = null; pan.set(best?.x || 0, 0, best?.z || 0); hold(); } // a wide screen shows the whole house, so it starts in the middle
const reach = n => Math.max(0, (n * SQ - 3.2 / Math.max(1, zoom)) / 2) + .5; // how far the middle of the picture may move
function hold() { const R = ROOMSIZE[0], X = reach(R.w), Z = reach(R.d); pan.x = clamp(pan.x, -X, X); pan.z = clamp(pan.z, -Z, Z); }
function toTarget(jobs) { if (!G.house.size) return; const l = jobs || targets().filter(t => t.ok && !t.cat).map(t => t.at()), d = p => Math.hypot(p.x - pan.x, p.z - pan.z); if (!l.length) return; if (zoom < .8) zoom = .8; const p = l.sort((a, b) => d(a) - d(b))[0]; if (d(p) > 1.5) { pan.set(p.x, 0, p.z); hold(); } }
function act(a) {
  if (a === 'trybuy') return endTry(true); if (a === 'tryoff') return endTry(false);
  if (a === 'town') return APP.go('town'); if (a === 'hunt') return APP.go('huntmenu'); if (a === 'menu') return gameMenu(); if (a === 'log') { catLog(); return ui(); } if (a === 'dex') return dexBook(); if (a === 'all') return allCats();
  if (a === 'guideSkip') return GUIDE.skip(); if (a === 'guideNext') return GUIDE.next();
  if (a === 'lights') { const on = !!G.house.dark; H.lights(on); ui(); return say(on ? 'All lights are on.' : 'Lights off. Tap a lamp to light just that one.'); }
  if (a === 'house') { mode = mode === 'house' ? 'home' : 'house'; tool = H.tool = ''; H.lure = null; return ui(); }
  if (a === 'home') { if (mode === 'arrange' && held) return; if (mode === 'arrange' && G.house.fresh?.length) { G.house.fresh = []; saveGame(); } if (H.seen !== G.house.theme) H.room(H.shown); mode = 'home'; one = null; lesson = ''; ui(); events(); return; }
  if (a === 'arrange' || a === 'store') { mode = 'arrange'; tool = H.tool = ''; return ui(); } if (a === 'expand') { seenSize = Math.min(G.house.size + 1, HOUSE.length - 1); mode = 'expand'; return ui(); } if (a === 'themes') { seenTheme = G.house.theme; mode = 'themes'; ui(); return UI().querySelector('.themes [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (a === 'more') { const c = $('col'), e = c.querySelector('.colroll'), end = $('more').classList.contains('totop'); e.scrollTo({ top: end ? 0 : e.scrollTop + c.n * c.slot, behavior: calm ? 'auto' : 'smooth' }); return; }
  if (a === 'build') { const n = G.house.size + 1, U = HOUSE[n]; if (!U || !pay(U.p)) return; H.preview(null); H.grow(n); sound('win'); saveGame(); const A = houseNow()[{ 2: 'wash', 3: 'yard', 4: 'den' }[n]] || houseNow().main; pan.set(toX(0, A[0] + A[2] / 2), 0, toZ(0, A[1] + A[3] / 2)); hold(); zoom = Math.max(smallest(), 8 / ROOMSIZE[0].w); mode = 'home'; ui(); for (let i = 0; i < 24; i++) FX.add('shine', V(rnd(-2, 2), rnd(.2, 2.4), rnd(-2, 2)), { d: rnd(0, 1.2), life: .8 }); return ask({ title: 'Your house is bigger', text: `${U.cats} cats can live here now. ${ADDS[n] ? ADDS[n][1] + ' ' : ''}The new floor is empty: open House, then Rearrange to fill it.` }); }
  if (a === 'wearTheme') { const t = THEMES[seenTheme]; if (!G.house.themes.includes(seenTheme)) { if (!pay(t.p)) return; G.house.themes.push(seenTheme); sound('coin'); } G.house.theme = seenTheme; H.room(H.shown); return ui(); }
  if (a === 'fold') { fold = !fold; return ui(); } if (a === 'nextcat') { const l = roster().filter(c => actor(c)), i = l.indexOf(one); if (l.length) openCat(l[(i + 1) % l.length], 1); return; }
  if (a === 'cuddle') return onHunt(one) || one.stay ? say(`${numbered(one)} is not here now.`) : APP.go('cuddle', { cat: one }); if (a === 'callme') return one.open ? nameCat(one) : ask({ title: esc(numbered(one)), text: 'You may give it a name when the cat takes a liking to you!' }); if (a === 'vet') return sendVet(one);
  if (a === 'strayFeed') {
    if (!feedStray(G.last)) return say('No food to give. The pet shop sells it.');
    if (!strayReady()) departure = { cat: G.stray.cat, start: APP.T };
    saveGame(); H.sound('pour'); ui();
    return say(strayReady() ? 'It rubs against your hand. It wants to stay.' : 'It ate. It will be back tomorrow.');
  }
  if (a === 'strayIn') return strayIn();
  /* one tap brings everything in. It is all in Storage by now, whatever the player taps next */
  if (a === 'box') { const l = bringIn(), n = l.reduce((t, q) => t + q[1], 0); if (!n) return ui(); H.sound('pat'); shelf = 'All'; saveGame(); ui(); return ask({ title: n === 1 ? FURN[baseOf(l[0][0])].n : `${n} new things`, html: n === 1 ? `<div class="bigthing">${pic('thing', l[0][0])}</div><p>${usedByCats(l[0][0]) ? art('paw', 'sm') + ' ' + usedByCats(l[0][0]) : 'Cats leave this alone.'}</p>` : `<div class="gearlist came">${l.map(([k, m]) => `<div class="gl">${pic('thing', k)}<span>${FURN[baseOf(k)].n}</span>${m > 1 ? `<b>x${m}</b>` : ''}</div>`).join('')}</div>`, text: n === 1 ? 'It is in Storage now.' : 'They are in Storage now.', buttons: [['Done', null, 'alt'], ['Place now', () => { mode = 'arrange'; tool = H.tool = ''; ui(); if (n === 1) takeOut(0); }, 'rose']] }); }
  if (a === 'drop' && held) { if (fitsWell(H.shown, held)) { const f = held; held = from = null; delete f.mid; H.place(f); settled(f); } } if (a === 'stash' && held) { if (!spare(held)) return say(held.kind === 'bowls' ? 'These bowls stay out until the cats have other food and water bowls.' : 'This one stays out. The cats have no other.'); if (held.use != null && trays().length < 2) return say('One litter box has to stay out.'); emptied(held); const l = standing(held); G.house.store.unshift(dyed(held.kind, held.skin), ...l.map(q => dyed(q.kind, q.skin))); G.house.items = G.house.items.filter(f => f !== held && !l.includes(f)); held = from = null; settled(); if (l.length) say(`What stood on it is in Storage too: ${l.map(q => FURN[q.kind].n.toLowerCase()).join(' and ')}.`); }
  if (a === 'undo' && held) { const f = held; held = null; delete f.mid; if (from) { paintOver(f, from.skin); Object.assign(f, from); if (f.on == null) { delete f.on; delete f.slot; } } else { G.house.store.unshift(dyed(f.kind, f.skin)); G.house.items = G.house.items.filter(q => q !== f); } from = null; settled(); } ui();
}
function settled(f) { G.mess = G.mess.filter(m => !m.item || G.house.items.some(q => q.id === m.item)); for (const m of G.mess) if (f && m.item === f.id) m.set = 0; plansChanged(); H.furnish(); H.dirtChanged(); for (const a of H.cats) if (a.r === H.shown) { if (a.spot != null) { a.spot = null; a.y = 0; } const [i, j] = sqAt(a.r, a.x, a.z); if (!openAt(a.r, i, j)) { const p = freeSpot(a.r); a.x = p.x; a.z = p.z; } a.busy ? 0 : a.start([{ n: 'sit', d: rnd(1, 4) }]); } saveGame(); }
function takeOut(i) { const k = G.house.store[i]; if (!k) return; const g = eyeSquare(), f = startPlace(H.shown, k, ...g); if (!f) return say('There is no free spot for it.'); G.house.store.splice(i, 1); unfresh(k); f.id = G.nextItem++; if (/^litter/.test(k)) f.use = 0; G.house.items.push(f); held = f; from = null; H.place(f, 1); upHint(f); ui(); }
/* small things can go up on other pieces. Said once, when the first one is picked up */
let toldUp = false; function upHint(f) { if (toldUp || !SMALL.includes(f.kind) || !standSpots(f).length) return; toldUp = true; say('Small things can also stand on tables, dressers, bookcases, closed boxes and windowsills.'); }
/* a look at something from the furniture shop in the player's own room, before paying */
let trying = null;
function tryAtHome({ tryOn: k, price, back }) { const f = startPlace(0, k, ...eyeSquare()); if (!f) { ui(); camera(1); return ask({ title: 'No free spot', text: 'The house is too full to show it. Store something first.', buttons: [['OK']] }); } f.id = G.nextItem++; trying = { price, id: f.id, back }; G.house.items.push(f); held = f; from = null; mode = 'arrange'; H.place(f, 1); ui(); camera(1); say('Drag it around to see where it fits.'); }
function endTry(buy) { const T = trying, f = held; if (!T) return; if (buy) { if (!pay(T.price)) return say('Not enough gold.'); trying = null; sound('coin'); if (fitsWell(H.shown, f)) { held = null; delete f.mid; H.place(f); mode = 'home'; settled(f); ui(); return say('It is yours.'); } G.house.store.unshift(dyed(f.kind, f.skin)); say('It is yours, and waits in Storage.'); } trying = null; held = from = null; G.house.items = G.house.items.filter(q => q !== f); settled(); mode = 'home'; ui(); if (!buy) APP.go('room', T.back || { id: 'furn' }); }
/* another colour for a piece: the old model goes, and a new one is built */
function paintOver(f, n) { if ((f.skin || 0) === (n || 0) && H.models.has(f.id)) return; if (n) f.skin = n; else delete f.skin; const g = H.models.get(f.id); if (g) { H.things.remove(g); g.traverse(m => m.geometry?.dispose()); H.models.delete(f.id); } H.place(f, f === held); H.looks(); }
const eyeSquare = () => [pan.x / SQ + ROOMSIZE[H.shown].w / 2, pan.z / SQ + ROOMSIZE[H.shown].d / 2];
function lift(f) { if (held === f || trying) return; if (held) act(fitsWell(H.shown, held) ? 'drop' : 'undo'); held = f; from = { x: f.x, z: f.z, turn: f.turn, skin: f.skin, on: f.on, slot: f.slot }; H.place(f, 1); upHint(f); ui(); }
function strayIn() { const s = G.stray, h = houseRoom() > 0, c = cafeRoom() > 0, go = w => { const q = takeStray(G.last, w); syncCats(); ui(); sound('happy'); needCats([q]); ask({ title: `${lookName(q)} moves in`, text: w === 'home' ? 'It is not potty trained yet. When it goes on the floor, wipe it up with the Hand, then use Pee spray on the spot. It is also used to the street, and may pick fights until it has settled in.' : 'It moved to the cat cafe.', html: `<div class="bigcat">${pic('big', q.id)}</div>` }); }; if (!h && !c) return ask({ title: 'No room', text: 'The house and the cafe are full. The stray keeps coming by while you make room.' }); ask({ title: 'Take the stray in?', html: `<div class="bigcat">${(APP.catOf = () => s.cat, pic('big', 'stray'))}</div>`, buttons: [...(h ? [['To the house', () => go('home'), 'rose']] : []), ...(c ? [['To the cafe', () => go('cafe'), h ? 'alt' : 'rose']] : []), ['Not yet', null, 'alt']] }); }
function sendVet(c) { const p = vetPrice(c), short = G.gold < p; ask({ title: 'To the vet?', text: `${c.hooked && !c.ill && !c.hurt ? 'The vet helps it get over the catnip. ' : ''}${esc(numbered(c))} will be back in ${c.ill ? 'about three hours' : c.hooked ? 'about two hours' : 'an hour and a half'}, all well. It costs ${money(p)}g.${short ? ' You don’t have enough, so the cafe will pay the rest back over time.' : ''}`, buttons: [['Not now', null, 'alt'], ['Go', () => { toVet(c, G.last); mode = 'home'; one = null; syncCats(); ui(); say('Off to the vet.'); }, 'rose']] }); }

/* ---------- moving pieces ---------- */
document.addEventListener('click', e => {
  if (APP.name !== 'home') return; const b = e.target.closest('#ui button, #ask button'), d = b?.dataset; if (!d || b.disabled || dragged && d.item) return;
  if (d.soap) return dragged ? undefined : useSoap(d.soap); if (d.act) return act(d.act); if (d.tool) return setTool(d.tool);
  if (d.cat) { const c = catBy(+d.cat); closeAsk(); if (c.stay) return say(`${numbered(c)} is at the ${c.stay.at === 'vet' ? 'vet' : 'groomer'}. Back at ${clockText(c.stay.to)}.`); if (onHunt(c)) return say(`${numbered(c)} is out hunting.`); return openCat(c); }
  if (d.aim) { const t = targets().find(q => q.id === d.aim); if (t) t.ok ? t.go() : say(t.no || 'That doesn’t go there.'); return; } if (d.item === 'robo') return roboCard(); if (d.item === 'nip' && mode === 'cat') { const a = actor(one); return a ? dropNip({ x: a.x + Math.sin(a.yaw) * .6, z: a.z + Math.cos(a.yaw) * .6 }, ui) : undefined; } if (d.item === 'laser' && H.dot && pickd.play === 'laser') return laserOff(); if (PTOYS.includes(d.item) && tool === 'play') { pickd.play = d.item; H.lure = null; toyTick(); if (isAway(d.item)) {
    const near = mode === 'cat' ? actor(one) : pan;
    layDown(d.item, freeSpot(H.shown, near || pan, 1.5));
    saveGame();
  } ui(); return say(d.item === 'cucumber' ? 'Drag it behind a cat and let go.' : 'Drag it to where you want it, and let go.'); } if (d.item) { pickd[tool] = d.item; if (d.item === 'laser') { lureOn(); ui(); return say('Touch the spot where the dot should stay.'); } ui(); if (tool === 'treat') return say('Hold a finger on the cat and lift the treat up.'); if (tool === 'play') { if (H.lure) H.lure = { x: H.lure.x, y: H.lure.y, z: H.lure.z, k: d.item, live: APP.T }; else lureOn(); return say(d.item === 'bubbles' ? 'Drag it around, and bubbles come out.' : 'Drag it over the floor.'); } const o = offers().find(q => q.id === d.item); return say(o?.id === 'out' ? tool === 'food' ? 'Tap the food bowl you want to empty.' : 'Tap the water bowl you want to empty.' : d.item === 'dryer' ? 'Hold it over a wet cat.' : o?.stroke ? 'Rub a cat to brush it.' : o?.extra ? 'Drag it onto a cat.' : d.item === 'nip' ? 'Drop it on the floor: drag it there, or tap the spot.' : `Drag it onto ${tool === 'food' ? 'a food bowl' : tool === 'water' ? 'a water bowl' : d.item === 'litter' ? 'a litter box' : 'the spot'}.`); }
  if (d.size != null) { seenSize = +d.size; sound('tap'); return ui(); }
  if (d.tab === 'look') return APP.go('wardrobe', { cat: one }); if (d.tab) { tab = d.tab; return ui(); } if (d.theme != null) { seenTheme = +d.theme; H.room(H.shown, seenTheme); return ui(); } if (d.shelf) { shelf = d.shelf; sound('tap'); UI().querySelector('.arr .roll').scrollLeft = 0; return ui(); } if (d.stored != null) { if (held) act(fitsWell(H.shown, held) ? 'drop' : 'undo'); return takeOut(+d.stored); }
  if (d.skin != null && held) { paintOver(held, +d.skin); H.sound('pat'); return ui(); } if (d.turn && held) { const f = held; if (f.on != null) { f.turn = (f.turn + +d.turn + 8) % 8; H.place(f, 1); return ui(); } f.mid = f.mid || [f.x, f.z]; f.turn = (f.turn + +d.turn + 8) % 8; [f.x, f.z] = f.mid; settle(f); H.place(f, 1); return ui(); }
  if (d.gear) return APP.go('wardrobe', { cat: one, gear: +d.gear });
});
/* dragging from the row: up lifts an item out, sideways still scrolls the row */
let grab = null, dragged = false; const ghost = $('ghost');
document.addEventListener('pointerdown', e => { dragged = false; if (APP.name !== 'home') return; const b = e.target.closest?.('.tray [data-item]'); if (!b || tool === 'play' || tool === 'treat') return; const o = offers().find(q => q.id === b.dataset.item); if (!o || o.stroke) return; grab = { id: e.pointerId, x: e.clientX, y: e.clientY, o, b, on: false }; });
const nearest = e => { let best = null, bd = 1e9; for (const a of document.querySelectorAll('.aim')) { const r = a.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) + (a.classList.contains('yes') ? 0 : 8); if (d < bd) { bd = d; best = a; } } return bd < 62 ? best : null; };
document.addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (!grab.on) { if (Math.hypot(dx, dy) < 8 || -dy < Math.abs(dx) * .6) return; grab.on = dragged = true; if (pickd[tool] !== grab.o.id) { pickd[tool] = grab.o.id; ui(); } ghost.innerHTML = art(grab.o.a, 'big'); dressArt(ghost); ghost.hidden = false; UI().classList.add('aiming'); $('hint').hidden = true; try { stage.setPointerCapture(e.pointerId); } catch { } } const r = stage.getBoundingClientRect(); ghost.style.left = (e.clientX - r.left) / APP.zoom + 'px'; ghost.style.top = (e.clientY - r.top) / APP.zoom - 40 + 'px'; const n = nearest(e); document.querySelectorAll('.aim').forEach(a => a.classList.toggle('over', a === n)); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; if (!g.on) return; const a = n === 'pointerup' ? nearest(e) : null, t = a && targets().find(q => q.id === a.dataset.aim); ghost.hidden = true; UI().classList.remove('aiming'); if (g.o.id === 'nip') { if (n === 'pointerup') onFloorAt(e) ? dropNip(APP.floor(e), ui) : say('Let go of it over the floor.'); } else if (t) t.ok ? t.go() : say(t.no || 'That doesn’t go there.'); else say('Let go over the place it belongs.'); setTimeout(() => dragged = false, 60); });

/* is the finger over the floor of the house, and not over a button? */
const onFloorAt = e => { const p = APP.floor(e); return !document.elementFromPoint(e.clientX, e.clientY)?.closest('#ui .box, #ui button') && insideRoom(H.shown, sqAt(H.shown, p.x, p.z)); };

/* ---------- the finger on the room ---------- */
const ZONES = { head: 'neck', neck: 'neck', chest: 'body', hips: 'body', t2: 'tail', t3: 'tail', t4: 'tail', t5: 'tail' }, spotV = V(0, 0, 0);
/* which cat is under the finger, and where on it: neck (head and neck, a finger is wide), body or tail */
function touchAt([x, y]) { let best = null, bd = Math.max(9, aim.ppu * .17); for (const a of here()) { if (!a.rig.group.visible) continue; for (const n in ZONES) { a.rig.bone[n].getWorldPosition(spotV); const p = view.project(spotV), d = Math.hypot(p[0] - x, p[1] - y) + (ZONES[n] === 'tail' ? 1.5 : 0) + (mode === 'cat' && a.save !== one && a.why !== 'thief' ? 7 : 0) - (GUIDE.near === ZONES[n] ? 6 : 0) - (washing(a) ? 9 : 0); if (d < bd) { bd = d; best = { a, part: a.step?.n === 'timeout' || a.baby && ZONES[n] === 'body' && GUIDE.near !== 'body' ? 'neck' : ZONES[n], y: spotV.y }; } } } return best; } // a kitten is small: a hold anywhere but the tail lifts it
const catAt = q => touchAt(q)?.a || null;
const itemAt = ([x, y]) => { let best = null, bd = 10; for (const b of H.items.list) if (b.r === H.shown) { const p = view.project(b.p), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = b; } } return best; };
/* a free place up on something, close to the finger */
function upUnder([a, b]) { let best = null, bd = Math.max(8, aim.ppu * .3); for (const s of standSpots(held)) { const [x, y] = view.project(V(s.x, s.y + .15, s.z)), d = Math.hypot(x - a, y - b); if (d < bd) { bd = d; best = s; } } return best; }
function down(e) {
  const q = APP.low(e), p = APP.floor(e); ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, q, px: pan.x, pz: pan.z, moved: false, t: APP.T, e: { clientX: e.clientX, clientY: e.clientY }, eye: eye.clone() }; const free = mode === 'home' || mode === 'cat';
  if (tool === 'play' && free && pickd.play === 'laser') { ptr.dot = 1; const was = H.dot; aimDot(laserPoint(e)); if (!was) { H.sound('laserDot'); ui(); } }
  else if (tool === 'play' && free) { const L = H.lure; if (L?.off && !toyNear(q)) { ptr.lost = mode === 'cat' ? 1 : 0; say('Tap the toy to pick it up.'); } else { if (L?.off) { L.off = 0; L.got = APP.T; L.by = null; H.sound('pat'); say('You have it back.'); } ptr.lure = 1; aimLure(toyPoint(e)); toyTick(); } }
  if (free && tool !== 'hand' && tool !== 'treat' && washing(catAt(q))) { ptr.scrub = 1; ptr.lure = ptr.dot = 0; ptr.moved = true; return; }
  if (free && tool === 'brush' && pickd.brush === 'dryer' && G.dryer) { const a = catAt(q); if (a) { ptr.blow = a; ptr.moved = true; return; } }
  if (tool === 'treat' && mode === 'cat') { ptr.treat = 1; return holdTreat(e); }
  if (tool === 'hand' && free) { const c = touchAt(q), b = mode === 'home' && itemAt(q); if (giftAt(q)) ptr.gift = 1; else if (b) ptr.item = b; else if (c && !(GUIDE.at === 'wipe' && dirtAt(p))) { Object.assign(ptr, { cat: c.a, part: c.part, high: Math.max(0, c.y), since: performance.now(), ax: e.clientX, ay: e.clientY }); c.a.fingerT = H.time + HOLD + .15; } else if (dirtAt(p)) ptr.wiping = 1; else ptr.lure = 1; }
  if (mode === 'arrange') { let best = null, bd = 1e9; for (const f of itemsIn(H.shown)) { if (f.on != null) { if (f.on === held?.id) continue; const p = placeOf3(f), [x, y] = view.project(V(p.x, p.y + .28, p.z)), d = Math.hypot(x - q[0], y - q[1]); if (d < Math.max(9, aim.ppu * .34) && d - (f === held ? 300 : 100) < bd) { bd = d - (f === held ? 300 : 100); best = f; } continue; } const F = FURN[f.kind], hit = under(e, f), g = H.models.get(f.id).position, [x, y] = view.project(V(g.x, F.h * .5, g.z)), d = Math.hypot(x - q[0], y - q[1]) + (F.flat ? 500 : 0) - (f === held ? 200 : 0); if (hit && d < bd) { bd = d; best = f; } } if (!best && !trying) { const i = winAt(q); if (i >= 0) takeWin(i, q); } if (best) { if (best !== held) lift(best); ptr.piece = 1; const up = held.on != null; ptr.dx = up ? ROOMSIZE[H.shown].w / 2 : held.x - (p.x / SQ); ptr.dz = up ? ROOMSIZE[H.shown].d / 2 : held.z - (p.z / SQ); } }
}
/* a finger on a cat: a tap prods, rubbing strokes, holding still takes hold of it, and holding the neck a little longer lifts it (Settings, Hold to lift a cat) */
const HOLD = .4, liftTime = () => G.set.hold || HOLD_TIME;
function holdTick(dt) {
  const p = ptr, a = p?.cat; if (!a || p.stroked || p.hurt) return; const held4 = (performance.now() - p.since) / 1000, gone = !H.cats.includes(a);
  if (!p.grip) { if (gone) { p.cat = null; return; } if (held4 < HOLD) return; a.fingerT = H.time + .3; const f = APP.floor(p.e, p.high); const r = a.grab(p.part, f.x, f.z); if (r === 'hurt' || r === 'no') { p.hurt = 1; return; } if (r) { p.grip = 1; p.moved = true; tagged = a; tagT = 2; H.sound('pat'); } return; }
  if (p.done) return; if (gone || a.why !== 'held') { p.done = 1; return; } p.went = a.step.went || p.went;
  if (p.grip === 1 && p.part === 'neck' && held4 > liftTime() && a.lift()) { p.grip = 2; if (!GUIDE.on()) say(a.baby && Math.min(a.save.food, a.save.water) <= 80 ? 'Carry it to the food or the water, then let go.' : 'Carry it anywhere, then let go.'); }
  /* near the edge of the picture the room slides along */
  const r = $('view').getBoundingClientRect(), W = 46, x = p.e.clientX - r.left, y = p.e.clientY - r.top, sx = x < W ? x - W : x > r.width - W ? x - r.width + W : 0, top = (UI().querySelector('.up')?.offsetHeight || 0) * APP.zoom + 30, low = r.height - (UI().querySelector('.down')?.offsetHeight || 0) * APP.zoom - 30, sy = y < top ? y - top : y > low ? y - low : 0;
  if (sx || sy) { const k = dt * .05 * (G.set.edge || 100) / 100, X = clamp(sx, -40, 40) * k, Y = clamp(sy, -40, 40) * k * 1.4, c = Math.SQRT1_2, to = mode === 'cat' ? p.eye : pan; to.x += (X + Y) * c; to.z += (Y - X) * c; if (to === pan) hold(); else Object.assign(to, keepIn(0, to.x, to.z, 0)); }
  const f = APP.floor(p.e, p.grip === 2 ? .95 : p.high), s = a.step; s.x = f.x; s.z = f.z; if (p.grip === 2) { const q = APP.floor(p.e, .3); s.sx = q.x; s.sz = q.z; }
}
function move(e) {
  if (!ptr || e.pointerId !== ptr.id) return; ptr.e = { clientX: e.clientX, clientY: e.clientY };
  if (ptr.scrub) { const q = APP.low(e), d = Math.hypot(q[0] - ptr.q[0], q[1] - ptr.q[1]), a = catAt(q); ptr.q = q; if (washing(a)) stroke(a, d); return; }
  if (ptr.win) { ptr.moved = true; return slideTo(APP.low(e)); } if (ptr.hurt || ptr.blow) return; if (ptr.cat && !ptr.stroked) { const far = Math.hypot(e.clientX - ptr.ax, e.clientY - ptr.ay); if (far > 10) { ptr.ax = e.clientX; ptr.ay = e.clientY; if (ptr.grip) ptr.since = performance.now(); else { ptr.stroked = 1; ptr.moved = true; ptr.q = APP.low(e); ptr.cat.fingerT = 0; stroke(ptr.cat, 0); } } if (ptr.grip) ptr.q = APP.low(e); return; }
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y, q = APP.low(e), step = Math.hypot(q[0] - ptr.q[0], q[1] - ptr.q[1]); if (!ptr.moved && Math.hypot(dx, dy) < 6) return; ptr.moved = true; const p = APP.floor(e); ptr.q = q;
  if (ptr.treat) return holdTreat(e); if (ptr.dot) return void (H.dot && aimDot(laserPoint(e))); if (ptr.lure) { if (tool === 'hand' && mode === 'home' && wipe(p, step)) { ptr.lure = 0; ptr.wiping = 1; H.lure = null; return; } return aimLure(toyPoint(e)); } if (ptr.lost) return; if (ptr.piece && held) { const key = () => [held.x, held.z, held.on, held.slot].join(), o = key(), low = held.on != null && lowerOf(held), s = upUnder(q); if (s) putUp(held, s); else { delete held.on; delete held.slot; held.x = p.x / SQ + ptr.dx; held.z = p.z / SQ + ptr.dz; delete held.mid; const R = ROOMSIZE[H.shown]; held.x = clamp(held.x, 0, R.w); held.z = clamp(held.z, 0, R.d); settle(held); } if (o !== key()) { H.place(held, 1); for (const L of [low, s?.L]) if (L && L.kind !== 'sill') H.place(L); if (held.on != null) { H.place(held, 1); H.sound('pat'); } ui(); } return; }
  if (mode === 'home' && tool === 'hand' && ptr.item) { if (!ptr.carry) { ptr.carry = 1; H.items.grab(ptr.item); H.sound('pat'); if (ptr.item.toy) say('Drop it on Play to put it away.'); } if (ptr.item.toy) UI().querySelector('[data-tool="play"]')?.classList.toggle('drop', overPlay(e)); const [a, d] = view.ray(...q), hit = H.items.under(a, d); ptr.item.to.copy(hit.p).y += ptr.item.h.y + PHYS.lift; ptr.item.by = null; return; }
  if ((mode === 'home' || mode === 'cat') && (tool === 'hand' || tool === 'brush')) { const a = !ptr.wiping && catAt(q); if (a) { ptr.stroked = 1; return stroke(a, step); } if (ptr.stroked) return; if (tool === 'hand' && (wipe(p, step) || ptr.wiping)) { ptr.wiping = 1; return; } } if (mode === 'cat') return;
  const k = 1 / APP.real / aim.ppu, a = -dx * k, b = -dy * k / Math.sin(TILT_HOME), c = Math.SQRT1_2; pan.x = ptr.px + (a + b) * c; pan.z = ptr.pz + (b - a) * c; hold(); ptr.pan = 1;
}
function up(e, cancel) {
  if (ptr?.win) dropWin(); const p = ptr; ptr = null; if (!p || p.win) return; if (p.treat) { H.treat = null; return; } if (p.dot) return; if (p.lure && PTOYS.includes(H.lure?.k)) { toyTick(); H.lure = null; toyTick(); H.sound('pat'); return; } if (H.lure?.k === 'hand') H.lure = null; if (p.cat) { p.cat.fingerT = 0; if (p.hurt) return; if (p.grip) { if (p.grip === 2) GUIDE.hit('lift'); else if (p.went > .2 && p.part !== 'tail') GUIDE.hit('pull'); if (!p.done && p.cat.why === 'held') { p.cat.letGo(); if (p.cat.step?.n === 'wash') say(`Rub ${numbered(p.cat.save)} to scrub it clean.`); } return; } if (!p.stroked && !cancel && H.cats.includes(p.cat)) { tagged = p.cat; tagT = 2.5; p.cat.prod(); GUIDE.hit('prod'); } return; } if (p.carry) { UI().querySelector('.drop')?.classList.remove('drop'); if (p.item.toy && !cancel && overPlay(e)) { putAway(p.item.kind); saveGame(); say(`The ${TOYS[p.item.kind].n.toLowerCase()} is put away.`); return; } H.items.drop(p.item); GUIDE.hit('pick'); return; } if (p.palm || p.moved || cancel || mode === 'arrange') { return; }
  if (mode === 'cat') return; const a = catAt(p.q); if (tool === 'hand') { if (p.item) { const s = p.item; H.items.push(s, V(s.p.x, s.p.y + s.h.y * .5, s.p.z), V(rnd(-1, 1), .8, rnd(-1, 1)).multiplyScalar(s.m)); H.sound('pat'); H.noise({ x: s.p.x, z: s.p.z, r: s.r }, .2); return; } const g = giftAt(p.q); if (g) return tapGift(g, p.q); if (a) return; const f = APP.floor(e); if (dirtAt(f)) return say('Rub it to wipe it up.'); { const f = itemsIn(H.shown).find(f => { if (!tipped(f)) return false; const o = placeOf3(f), [x, y] = view.project(V(o.x, (o.y || 0) + .12, o.z)); return Math.hypot(x - p.q[0], y - p.q[1]) < Math.max(12, aim.ppu * .4); }); if (f) { setUpright(f); return say(`The ${FURN[f.kind].n.toLowerCase()} stands again.`); } } if (mode === 'home' && flick(p.q)) return; const hairy = itemsIn(H.shown).find(q => furry(q) && under(e, q)); if (hairy) { hairy.fur = 0; H.looks(); const o = placeOf3(hairy); for (let i = 0; i < 6; i++) H.spark('puff', V(o.x + rnd(-.4, .4), FURN[hairy.kind].h * .6, o.z + rnd(-.4, .4)), { life: .5 }); H.sound('brushFur'); say('You brush the cat hair off. Good as new.'); ui(); return; } if (mode === 'home') pokeFloor(f); return; }
  if (a && !tool && mode === 'home' && flick(p.q, 1)) return; if (a && !tool) return openCat(a.save); if (!tool && mode === 'home' && onCalendar(p.q)) { sound('tap'); return seeCalendar(); } if (tool === 'brush' && pickd.brush === 'nip' && G.nip > 0 && mode === 'home') return onFloorAt(e) ? dropNip(APP.floor(e), ui) : say('Let go of it over the floor.'); if (a && tool === 'brush' && pickd.brush !== 'dryer') return say('Rub the cat to brush it.'); if (!tool) { const f = APP.floor(e), g = giftAt(p.q); if (g) return tapGift(g, p.q); if (mode === 'home' && flick(p.q)) return; if (dirtAt(f)) return say('Use the Hand to clean this up.'); if (mode === 'house') { mode = 'home'; ui(); } }
}
/* a tap on a lamp turns it on or off */
function flick([x, y], tight) { let best = null, bd = 1e9; for (const f of itemsIn(H.shown)) if (isLamp(f)) { const g = H.models.get(f.id), F = FURN[f.kind]; if (!g) continue; const a = view.project(g.localToWorld(V(...F.glow.at))), b = tight ? a : view.project(g.localToWorld(V(0, f.on != null ? F.foot || 0 : 0, 0))), k = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) ** 2 || 1), 0, 1), d = Math.hypot(x - lerp(a[0], b[0], k), y - lerp(a[1], b[1], k)); if (d < Math.max(tight ? 6 : 9, aim.ppu * (tight ? .2 : .3)) && d < bd) { bd = d; best = f; } } if (best) H.tapLamp(best); return !!best; }
/* windows slide along their wall while the house is rearranged */
function wallAt([x, y], left) { const [o, d] = view.ray(x, y), P = houseNow(), t = left ? (-P.w * SQ / 2 - o.x) / d.x : (-P.d * SQ / 2 - o.z) / d.z, p = o.addScaledVector(d, t); return { u: left ? p.z / SQ + P.d / 2 : p.x / SQ + P.w / 2, y: p.y }; }
function winAt(q) { let best = -1; houseNow().wins.forEach((w, i) => { const p = wallAt(q, w.left); if (Math.abs(p.u - w.at) < 1.8 && p.y > 1 && p.y < 3) best = i; }); return best; }
function takeWin(i, q) { const w = houseNow().wins[i]; ptr.win = { i, off: w.at - wallAt(q, w.left).u, from: w.at }; H.winFree = i; H.room(0, G.house.theme, true); }
function slideTo(q) { const W = ptr.win, w = houseNow().wins[W.i], id = 'sill' + W.i, d = slideWin(W.i, wallAt(q, w.left).u + W.off) * SQ; if (!d) return; const now = houseNow().wins[W.i].at; if (H.winG) H.winG.position[w.left ? 'z' : 'x'] = (now - W.from) * SQ; for (const f of G.house.items) if (f.on === id) H.place(f); for (const c of H.cats) if (c.spot === id) { if (w.left) c.z += d; else c.x += d; c.was = null; } W.did = 1; }
function dropWin() { const did = ptr.win.did; H.winFree = null; H.winG = null; H.room(0); if (did) { H.sound('pat'); saveGame(); } }
/* small arrows on each window, so that everybody sees that they move */
function winMarks() { for (const [i, w] of houseNow().wins.entries()) { const u = (w.at - (w.left ? houseNow().d : houseNow().w) / 2) * SQ, X = -houseNow().w * SQ / 2, Z = -houseNow().d * SQ / 2, at = k => view.project(w.left ? V(X, 2, u + k) : V(u + k, 2, Z)), on = ptr?.win?.i === i; for (const k of [-1, 1]) { const a = at(k * .5), b = at(k * .8), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; for (const [c, n] of [[INK.k, 8], [on ? '#b6ff8a' : '#ffffff', 5]]) { fx2.fillStyle = c; for (let s = 0; s <= n; s += .5) for (let j = -(n - s); j <= n - s; j += .5) fx2.fillRect(Math.round(a[0] + dx * (s + (n > 5 ? -1 : 1)) ), Math.round(a[1] + dy * (s + (n > 5 ? -1 : 1)) + j * .8), 1, 1); } } } }
const under = (e, f) => { const F = FURN[f.kind]; return squares(f).some(([i, j]) => [0, F.h * .5, F.h].some(y => { const u = APP.floor(e, y), [a, b] = sqAt(H.shown, u.x, u.z); return a === i && b === j; })); };
const calendarPx = () => H.calAt && view.project(V(H.calAt.x, 1.84, H.calAt.z)), onCalendar = ([x, y]) => { const p = calendarPx(); return p && Math.abs(p[0] - x) < Math.max(12, aim.ppu * .42) && Math.abs(p[1] - y) < Math.max(14, aim.ppu * .52); };
/* the part of the picture that no button covers */
const openView = () => { const k = view.h / stage.clientHeight, U = UI(), c = $('col'); return { x0: c ? (c.offsetLeft + c.offsetWidth) * k + 10 : 12, x1: view.w - 12, y0: (U.querySelector('.up')?.offsetHeight || 0) * k + 20, y1: view.h - (U.querySelector('.down')?.offsetHeight || 0) * k - 16 }; };
const sees = (p, R = openView()) => { const [x, y] = view.project(V(p.x, .1, p.z)); return x > R.x0 && x < R.x1 && y > R.y0 && y < R.y1; };
/* a bubble over a present. When the present itself is out of view, the bubble waits at the edge on that side */
const giftBubble = (g, R = openView()) => { const [x, y] = view.project(V(g.x, .5, g.z)); return { x: Math.round(clamp(x, R.x0, R.x1)), y: Math.round(clamp(y - 11, R.y0, R.y1)), off: !sees(g, R) }; };
const onGift = (g, [x, y]) => { const p = view.project(V(g.x, .08, g.z)), d = Math.hypot(p[0] - x, p[1] - y), b = giftBubble(g); return d < Math.max(10, aim.ppu * .34) && d <= Math.hypot(b.x - x, b.y - y); };
const giftAt = ([x, y]) => mode === 'cat' || H.shown ? undefined : (G.gifts || []).find(g => { if (g.mouth) return false; const b = giftBubble(g); return Math.hypot(b.x - x, b.y - y) < 11 || onGift(g, [x, y]); });
/* the Hand cleans a present up. A bubble at the edge leads to it */
function tapGift(g, q) { if (giftBubble(g).off && !onGift(g, q)) { pan.x = g.x; pan.z = g.z; hold(); return sound('tap'); } if (tool === 'hand') return takeGift(g); say(`${g.kind === 'fish' ? 'Somebody’s fish' : `A ${GIFTS[g.kind].n}`}. Use the Hand to clean it up.`); }
function takeGift(g) { G.gifts.splice(G.gifts.indexOf(g), 1); H.dirtChanged(); const c = catBy(g.by), a = c && actor(c); if (c) { c.love = Math.min(100, c.love + 12); mark(c, 'pet', G.last); } if (a) { for (let i = 0; i < 3; i++) H.fx('heart', a); if (!a.busy && !a.asleep) a.start([{ n: 'purr', d: 5, p: a.spot != null ? 'loaf' : 'flop' }]); } logIt('tidy', c, G.last, { f: g.kind }); saveGame(); sound('happy'); say(c ? `You thank ${numbered(c)}. ${GIFTS[g.kind].end}.` : 'Tidied away.'); ui(); }
const dirtAt = p => G.mess.find(m => (m.room || 0) === H.shown && Math.hypot(m.px - p.x, m.pz - p.z) < .5) || G.spots.find(s => (s.room || 0) === H.shown && !s.dry && Math.hypot(toX(H.shown, s.x) - p.x, toZ(H.shown, s.z) - p.z) < .4) || G.fluff.find(q => !H.shown && Math.hypot(toX(0, q.x) - p.x, toZ(0, q.z) - p.z) < .42);
function wipe(p, step) { const m = dirtAt(p); if (!m) return false; m.rub = (m.rub || 0) + step; if (Math.random() < .25) { H.sound('wipe'); H.spark('puff', V(p.x, .1, p.z), { life: .3 }); } if (m.rub > 26) { m.rub = 0; if (m.left > 1) { m.left--; } else if (m.left) { GUIDE.hit('wipe'); const L = m.k === 'hair' || m.k === 'ball' ? G.fluff : G.mess; L.splice(L.indexOf(m), 1); sound('happy'); say(m.k === 'hair' ? 'The hair is gone.' : m.k === 'ball' ? 'The furball is gone. Brushing helps against new ones.' : 'All clean again.'); ui(); } else { GUIDE.hit('wipe'); m.dry = 1; sound('happy'); const learn = m.learn && catBy(m.by); say(G.spray ? `Wiped. Now use the Pee spray from Care, ${learn && !trained(learn) ? 'so that the cat learns' : 'or it will be used again'}.` : `Wiped. ${learn && !trained(learn) ? 'The cat only learns with' : 'It may be used again without'} Pee spray, from the pet shop.`); ui(); } H.dirtChanged(); } return true; }
let strokeS = 0;
/* petting and brushing. A brushing takes about five seconds of rubbing */
function stroke(a, step) {
  if (a.step?.n === 'wash') { if (!washing(a)) return; tagT = 0; const n = Math.floor(a.step.did || 0); a.scrub(step / Math.max(8, aim.ppu * .42)); if (Math.floor(a.step.did || 0) !== n) { H.sound('suds'); H.fx('foam', a); } return; }
  const c = a.save; a.pokes = null; tagged = a; tagT = 2.5; if (APP.T - strokeS > .25 || !step) { strokeS = APP.T; if (a.why === 'strike') return; const r = a.touched(tool === 'brush' ? 'brush' : 'pet'); if (r === 'no' || r === 'shy') { ptr && (ptr.stroked = 1); a.reject = APP.T + 3; return; } } else a.touchT = .7; if (a.reject > APP.T || a.why === 'cross' || a.why === 'strike') return;
  if (tool === 'brush') { const o = offers().find(q => q.id === pickd.brush); if (!o?.stroke) return; if (o.id === 'dryer') { if (ptr) ptr.blow = a; return; } const done = c.day === dayKey(G.last) && c.today.brush; a.rub = (a.rub || 0) + step; if (Math.random() < step / 14) H.fx('fur', a); if (Math.random() < step / 30) H.sound('brushFur'); if (a.rub > 230) { a.rub = 0; const k = coatOf(c), lovely = (brushCat(c, o.id, G.last), beautify(c, G.last)); for (let i = 0; i < (lovely ? 14 : 6); i++) H.fx('shine', a); sound('happy'); if (lovely) saveGame(); say(lovely ? `${numbered(c)}’s coat is beautiful, for ${lovely === 1 ? 'a day' : lovely + ' days'}!` : isDamp(c) && c.damp.ok ? `${numbered(c)} is still wet. Dry it first, then brush.` : done ? `${numbered(c)} was already brushed today, and loves it anyway.` : o.id !== bestBrush(c) && (isLong(c) || c.coat.pat === 'skin') ? `Better. ${c.coat.pat === 'skin' ? 'A damp cloth' : 'A wide comb'} would do far more for this coat.` : `${numbered(c)}’s coat is ${COATS[coatOf(c)].toLowerCase()}${coatOf(c) < k ? ' now' : ''}.`); GUIDE.hit('brush'); refresh(); } return; }
  pushIn(a); c.love = Math.min(100, c.love + step / 26); a.petted = (a.petted || 0) + step; if (GUIDE.on() && (a.lesson = (a.lesson || 0) + step) > 60) { a.lesson = 0; GUIDE.hit('stroke'); } H.purrT = Math.max(H.purrT || 0, .5); if (Math.random() < .03 + step / 45) H.fx('heart', a); if (a.petted > 130) { a.petted = 0; mark(c, 'pet', G.last); refresh(); for (const o of H.cats) if (o !== a && o.mood.jealous && o.r === a.r && !o.busy && !o.why && !o.asleep && Math.random() < .5) { o.start([{ n: 'go', x: a.x + .5, z: a.z + .4, r: .3, run: 1 }, { n: 'face', yaw: YAW }, { n: 'beg', d: 3 }], 'jealous'); say(`${numbered(o.save)} wants some of that too`); break; } }
}
/* where the toy hangs under the finger: level with a cat that sits up high, else on whatever is there, a table top or the floor */
function toyPoint(e) {
  let best = null, bd = .8; for (const a of here()) if (a.y > .12 && !a.gone && a.step?.n !== 'carried') { const p = APP.floor(e, a.y), d = Math.hypot(p.x - a.x, p.z - a.z); if (d < bd) { bd = d; best = { x: p.x, z: p.z, y: a.y }; } } if (best) return best;
  const p = APP.floor(e), u = H.items.under(...view.ray(...APP.low(e))); if (!u.top || u.p.y < .1) return { x: p.x, z: p.z, y: 0 }; const y = H.items.topAt(u.p.x, u.p.z), t = APP.floor(e, y); return { x: t.x, z: t.z, y };
}
function aimLure(p) { const L = H.lure ||= { k: tool === 'hand' ? 'hand' : pickd.play || 'string', got: APP.T }, { x, z } = keepIn(H.shown, p.x, p.z), y = p.y || 0; L.live = APP.T; if (L.k === 'string') { L.hx = x; L.hz = z; L.hy = y; L.x ??= x; L.z ??= z; L.y ??= y; } else { L.x = x; L.z = z; L.y = y; } }
/* a cat that plays rough takes the toy out of the player's hand. It lies next to the cat until somebody picks it up */
const roughness = a => .008 + (a.has('feisty') ? .014 : 0) + (a.has('mischievous') ? .01 : 0) + (a.has('bold') ? .006 : 0) + (a.has('playful') ? .004 : 0) + (a.save.age < 1 ? .01 : 0) - (a.has('gentle') || a.has('lazy') ? .005 : 0);
function dropToy(a) { const L = H.lure, q = a.yaw, up = a.spot != null && a.y > .12, far = up ? .3 : .5, { x, z } = keepIn(H.shown, a.x + Math.sin(q) * far, a.z + Math.cos(q) * far); Object.assign(L, { off: APP.T, by: a, x, z, hx: x, hz: z, y: up ? a.y : H.items.topAt(x, z) }); L.hy = L.y; if (ptr?.lure) { ptr.lure = 0; ptr.lost = 1; } H.sound('swish'); H.fx('bang', a); say(`${numbered(a.save)} ${some(['grabbed', 'pulled away', 'ran off with'])} the ${(TOYS[L.k]?.n || 'toy').toLowerCase()}. Tap it to pick it up.`); }
const toyNear = q => { const L = H.lure, l = L.k === 'string' && L.pts ? L.pts : [{ x: L.x, y: L.y, z: L.z }]; return l.some(t => { const p = view.project(V(t.x, (t.y || 0) + .08, t.z)); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 26 / APP.scale; }); };
/* ---------- treats from the hand, on a cat's own page ----------
   The finger holds the treat up in front of the cat. Other cats in the room may come and steal it; lifting it high saves it */
let opened = {}, thiefT = 5;
const nearFinger = e => ({ clientX: e.clientX, clientY: e.clientY - (HAND.hover ? 0 : 44) }); // the tip shows above a finger, so that you can see it
function holdTreat(e) {
  const id = pickd.treat, a = actor(one), stock = TREATS[id] ? G.treat : G.food; if (!id || !a || !(stock[id] > 0 || opened[id] > 0) || ptr?.stolen) { H.treat = null; return; }
  const [o, d] = view.ray(...APP.low(nearFinger(e))), n = { x: Math.SQRT1_2, z: Math.SQRT1_2 }, px = a.x + n.x * .36, pz = a.z + n.z * .36, t = ((px - o.x) * n.x + (pz - o.z) * n.z) / (d.x * n.x + d.z * n.z);
  if (!H.treat) thiefT = rnd(1.5, 4); H.treat = Object.assign(H.treat || { id, since: APP.T }, { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t });
}
const THIEF = { mischievous: 3, feisty: 2.2, bold: 2.2, playful: 1.4, curious: 1.6, clever: 1.5, shy: .25, gentle: .4, independent: .4, lazy: .3, calm: .5 }, thieving = a => a.save.traits.reduce((n, t) => n * (THIEF[t] || 1), 1) * (a.save.food < 45 ? 1.6 : 1);
const someThief = (near, w) => { const l = here().filter(a => a !== near && !a.gone && !a.busy && !a.sad && !a.asleep && a.spot == null && !['held', 'touch', 'thief', 'gift', 'spat'].includes(a.why) && a.step?.n !== 'eat' && Math.hypot(a.x - near.x, a.z - near.z) < 7); return l.length && Math.random() < clamp(.3 * Math.max(...l.map(w)), .1, .8) ? weighted(l, w) : null; };
function treatTick(dt) {
  const T = H.treat, a = mode === 'cat' && actor(one); if (!T) return; if (!a || tool !== 'treat') { H.treat = null; return; }
  if (a.asleep && Math.random() < dt * 1.5) a.rouse(1); if (a.busy || a.asleep || a.why === 'spat') return;
  if (a.why !== 'treat') return a.start([{ n: 'nibble', d: 99 }], 'treat'); const s = a.step; if (s?.n !== 'nibble') return; if (s.no > 0) { s.no -= dt; s.nope = s.no > 0; s.lick = 0; }
  const flat = Math.hypot(T.x - a.x, T.z - a.z), h = T.y - a.y, like = tasteOf(a.save, T.id), stock = TREATS[T.id] ? G.treat : G.food, puree = !!TREATS[T.id]; if (flat > .8 && a.spot == null && (s.far = (s.far || 0) + dt) > .5) { a.start([{ n: 'go', x: T.x - Math.SQRT1_2 * .36, z: T.z - Math.SQRT1_2 * .36, r: .12 }, { n: 'nibble', d: 99 }], 'treat'); return; } if (flat < .8) s.far = 0;
  s.lick = !s.nope && flat < .62 && h > .25 && h < 1.12;
  if (s.lick) {
    if (like < 0 && a.save.food > 18) { if ((T.sniff = (T.sniff || 0) + dt) > .7) { T.sniff = 0; s.no = 2.6; s.lick = 0; seenEating(a.save, T.id); H.fx('puff', a); T.no = (T.no || 0) + 1; say(`${numbered(a.save)} turns away from the ${foodName(T.id)}${T.no > 1 ? '. Try another flavour' : ''}.`); refresh(); } }
    else {
      if (!(opened[T.id] > 0)) { stock[T.id]--; opened[T.id] = 1; } const was = opened[T.id]; opened[T.id] -= dt * (puree ? like > 0 ? .17 : .12 : like > 0 ? .3 : .22); if (Math.floor(was * 8) !== Math.floor(opened[T.id] * 8)) { sound(puree ? 'lap' : 'crunch'); H.fx(like > 0 ? 'heart' : puree ? 'drip' : 'crumb', a); } a.save.love = Math.min(100, a.save.love + dt * (like > 0 ? 4 : 2));
      if (opened[T.id] <= 0) { opened[T.id] = 0; const c = a.save; c.food = Math.min(100, c.food + (puree ? 8 : 45)); seenEating(c, T.id); mark(c, 'pet', G.last); if (!puree) { mark(c, 'meals', G.last); c.badF = 0; c.keep = FOODS[T.id].q; logIt('ate', c, G.last, { f: T.id }); } H.treat = null; if (ptr) ptr.stolen = 1; for (let i = 0; i < 4; i++) H.fx('heart', a); a.start([{ n: 'groom', d: 2.5 }, { n: 'purr', d: 4, p: a.spot != null ? 'loaf' : 'sit' }], 'fed'); sound('happy'); say(like > 0 ? `${numbered(c)} loves ${foodName(T.id)}!` : `${numbered(c)} licked it clean.`); saveGame(); ui(); return; }
    }
  }
  if ((thiefT -= dt) > 0) return; thiefT = rnd(2.5, 5); const b = someThief(a, q => thieving(q) * (tasteOf(q.save, T.id) > 0 ? 2 : tasteOf(q.save, T.id) < 0 ? .3 : 1)); if (b) steal(b, a);
}
/* the thief runs up, crouches for a moment and jumps at the treat. A treat held high is safe, and a bold cat defends its own */
function steal(b, a) {
  const w = Math.random() < .5 ? 1 : -1, x = a.x + .36 * Math.SQRT1_2 + w * .62 * Math.SQRT1_2, z = a.z + .36 * Math.SQRT1_2 - w * .62 * Math.SQRT1_2, R = ROOMSIZE[H.shown], in1 = (v, m) => clamp(v, -m * SQ / 2 + .3, m * SQ / 2 - .3), back = freeSpot(b.r), n = numbered(b.save); say(`${n} is after the treat. Hold it up high!`);
  const snatch = () => { const T = H.treat; if (!T || tool !== 'treat') return; if (T.y - b.y > 1 || Math.hypot(T.x - b.x, T.z - b.z) > 1.1) { b.force([{ n: 'sit', d: 2, turned: 1 }, ...b.away(a)], 'thief'); return say(`${n} jumps for it, and misses.`); }
    if ((a.has('feisty') || a.has('bold')) && Math.random() < .4) { H.fx('hiss', a); H.sound('hiss', a.voice); befriend(a.save, b.save, -1); b.force(b.away(a, 1), 'thief'); return say(`${numbered(a.save)} hisses, and ${n} backs off.`); }
    if (!(opened[T.id] > 0)) (TREATS[T.id] ? G.treat : G.food)[T.id]--; opened[T.id] = 0; b.save.food = Math.min(100, b.save.food + 6); b.save.love = Math.min(100, b.save.love + 2); befriend(a.save, b.save, -1); H.treat = null; if (ptr) ptr.stolen = 1; H.fx('bang', a); H.sound('swish'); a.start([{ n: 'meow', d: 2 }, { n: 'sit', d: 4, look: 1 }], 'robbed'); b.force([{ n: 'go', ...back, r: .3, run: 1 }, { n: 'lick', d: 4 }, { n: 'groom', d: 3 }], 'thief'); say(`${n} stole the ${foodName(T.id)}!`); saveGame(); ui(); };
  b.start([{ n: 'go', x: in1(x, R.w), z: in1(z, R.d), r: .2, run: 1 }, { n: 'face', at: { x: a.x, z: a.z } }, { n: 'crouch', d: 1 }, b.attack({ at: { x: a.x, z: a.z }, onHit: (c, i) => i === 1 && snatch() }), { n: 'sit', d: 1 }], 'thief');
}
/* stroking one cat makes others want their share: one pushes in right under the hand */
let pushT = 4;
function pushIn(a) {
  if (mode !== 'cat' || a.save !== one || APP.T < pushT) return; pushT = APP.T + rnd(9, 18); const b = someThief(a, q => (q.has('cuddly') || q.has('chatty') ? 2.5 : 1) * (q.mood.jealous ? 2.5 : 1) * (q.has('independent') || q.has('shy') ? .2 : 1) * (q.save.love < 40 ? 1.5 : 1)); if (!b) return; const n = numbered(b.save), x = a.x + .5 * Math.SQRT1_2, z = a.z + .5 * Math.SQRT1_2, R = ROOMSIZE[H.shown];
  b.start([{ n: 'go', x: clamp(x, -R.w * SQ / 2 + .3, R.w * SQ / 2 - .3), z: clamp(z, -R.d * SQ / 2 + .3, R.d * SQ / 2 - .3), r: .15, run: 1, done: () => { if (mode !== 'cat' || one !== a.save) return; if ((a.has('feisty') || a.has('bold')) && Math.random() < .5) { H.fx('hiss', a); H.sound('hiss', a.voice); befriend(a.save, b.save, -1); say(`${numbered(a.save)} keeps you to itself. ${n} backs off.`); setTimeout(() => b.why === 'thief' && b.force(b.away(a), 'thief'), 0); } else say(`${n} pushes in. It wants some of that too.`); } }, { n: 'face', yaw: YAW }, { n: 'rub', d: 5 }, { n: 'sit', d: 2, look: 1 }, ...b.away(a)], 'thief');
}
/* the treat itself: the tip points up, and the player holds it from below */
function treatMark() {
  const T = H.treat; if (!T) return; const p = view.project(V(T.x, T.y, T.z)), n = (TREATS[T.id] || FOODS[T.id]).art, big = 2, w = artWide(n) * big, x = Math.round(p[0] - w / 2), y = Math.round(p[1]), A = ART[n], left = opened[T.id] > 0 ? opened[T.id] : 1, skip = TREATS[T.id] && opened[T.id] > 0 ? Math.floor((1 - left) * 6) : 0;
  A.forEach((r, j) => { const J = j < 5 ? j : j - skip; if (j >= 5 && j < 5 + skip) return; [...r].forEach((c, i) => { if (c !== '.' && !(FOODS[T.id] && i / r.length > left + .1)) { fx2.fillStyle = INK[c]; fx2.fillRect(x + i * big, y + J * big, big, big); } }); });
  const hy = y + (A.length - skip) * big - 6, H1 = ART.pinch; [...H1].reverse().forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { fx2.fillStyle = INK[c]; fx2.fillRect(Math.round(p[0]) - 11 + i * 2, hy + j * 2, 2, 2); } }));
  const a = here().find(q => q.why === 'thief'); if (a) { const q = view.project(V(a.x, a.y + .8, a.z)); if (Math.sin(APP.T * 14) > -.3) paint(fx2, 'bang', Math.round(q[0]), Math.round(q[1])); }
}
/* the string: the finger drags one end over the floor, the rest trails after it, and cats go for the loose end */
const LINKS = 20, LINK = .05;
function stringTick(L, g) {
  L.hx ??= L.x; L.hz ??= L.z; L.hy ??= 0; const top = H.items.topAt, P = L.pts ||= Array.from({ length: LINKS }, (_, i) => ({ x: L.hx - i * LINK * .7, y: L.hy, z: L.hz + Math.sin(i * .7) * .05 })); P[0].x += (L.hx - P[0].x) * .5; P[0].z += (L.hz - P[0].z) * .5; P[0].y += (L.hy - P[0].y) * .3;
  for (let i = 1; i < LINKS; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .001; b.y += (Math.max(L.off ? L.hy : Math.min(top(b.x, b.z), a.y + .02), a.y - LINK * 1.2, 0) - b.y) * .35; const flat = Math.max(LINK * .35, Math.sqrt(Math.max(0, LINK * LINK - (a.y - b.y) ** 2))); if (d > flat) { b.x = a.x + dx / d * flat; b.z = a.z + dz / d * flat; } }
  const e = P[LINKS - 1]; L.x = e.x; L.z = e.z; L.y = e.y; g.position.set(0, 0, 0); g.rotation.y = 0; g.children.forEach((m, i) => { const a = P[i], b = P[i + 1]; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + .03, (a.z + b.z) / 2); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); m.rotation.x = Math.atan2(a.y - b.y, Math.hypot(b.x - a.x, b.z - a.z)); });
}
/* cats and the toy on the string */
let thinkT = 0;
function playTick(dt) {
  const L = H.lure; for (const k in toyG) toyG[k].visible = !!L && k === L.k; if (H.dot && !(L && L.k !== 'hand')) { const g = toyG.laser ||= (() => { const m = toyModel('laser'); H.scene.add(m); return m; })(); g.visible = false; g.position.set(H.dot.x, H.dot.y, H.dot.z); H.tape?.lure('laser', g); } else if (!L || L.k === 'hand') H.tape?.lure(0); laserTick(dt, a => mode === 'cat' && a.save !== one); if (!L) return; if (L.k !== 'hand') { const g = toyG[L.k] ||= (() => { const m = toyModel(L.k); H.scene.add(m); return m; })(); g.visible = true; if (L.k === 'string') stringTick(L, g); else { g.position.x += (L.x - g.position.x) * Math.min(1, dt * 12); g.position.z += (L.z - g.position.z) * Math.min(1, dt * 12); L.sy = lerp(L.sy ?? (L.y || 0), L.y || 0, Math.min(1, dt * 12)); g.position.y = L.sy + (L.off ? 0 : ['wand', 'feather'].includes(L.k) ? .06 + Math.abs(Math.sin(APP.T * 4)) * .16 : L.k === 'spring' ? Math.abs(Math.sin(APP.T * 6)) * .2 : 0); if (!L.off) g.rotation.y = L.k === 'laser' || L.k === 'bubbles' || STAYS.includes(L.k) ? 0 : APP.T * 2; } H.tape?.lure(L.k, g); } if (L.k === 'bubbles' || STAYS.includes(L.k)) return;
  if (L.off) { const a = L.by; if (H.cats.includes(a) && APP.T - L.off < 7 && !a.busy && !a.asleep && a.why !== 'held' && a.why !== 'touch' && Math.abs(a.y - (L.y || 0)) < .4 && Math.hypot(L.x - a.x, L.z - a.z) < 1 && (L.batT || 0) < APP.T) { L.batT = APP.T + 1.8; a.start(L.k !== 'string' && a.spot == null && a.step?.n !== 'bat' && Math.random() < .7 ? [{ n: 'face', at: { x: L.x, z: L.z } }, { n: 'bat', lure: L, d: 3.6 }, { n: 'sit', d: 3 }] : [{ n: 'face', at: { x: L.x, z: L.z } }, a.attack({ at: { x: L.x, z: L.z }, onHit: () => H.fx('puff', a) }), { n: 'sit', d: 4 }], 'toy'); } return; }
  const live = APP.T - (L.live || -9) < 4; thinkT -= dt; const think = thinkT < 0; if (think) thinkT = .35; let n = 0; for (const a of H.cats) { if (a.r !== H.shown || a.gone) continue; const guest = mode === 'cat' && a.save !== one; /* on a cat's own page the others may join in, but they do it less */ const up = a.spot != null && a.y > .12, t = L.k === 'string' && L.hy != null && Math.abs(L.hy - a.y) < Math.abs((L.y || 0) - a.y) - .1 ? { x: L.hx, y: L.hy, z: L.hz } : L, dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz), level = Math.abs((t.y || 0) - a.y) < (up ? .3 : .5); a.cool = (a.cool || 0) - dt; if (a.why === 'lure' && a.step?.n === 'go' && think) { a.step.x = t.x - dx / (d || 1) * .5; a.step.z = t.z - dz / (d || 1) * .5; a.step.path = null; a.step.near = null; } if (!think || !live || a.busy || a.why === 'touch' || a.step?.n === 'eat' || a.sad) continue; if (a.asleep) { if (Math.random() < .05) a.rouse(.3); continue; } if (a.wary && Math.random() < .5) continue; const P = a.mood.playful * (L.k === 'hand' ? .8 : 1.15) * (H.easy ? 2 : 1) * (guest ? .3 : 1), stay = up && level && d < 1; if (stay && a.why === 'lure' && a.step?.n === 'watch') a.step.d = a.t + 3; // no reason to get down while the toy is right here
    const hit = () => { if (H.lure !== L || L.off || Math.hypot(t.x - a.x, t.z - a.z) > 1) return; mark(a.save, 'play', G.last); a.playPlush(L.k); a.save.love = Math.min(100, a.save.love + 5); H.fx('heart', a); if (L.k === 'wand' || L.k === 'string') H.sound('toyFeather'); if (L.k === 'hand' && a.has('feisty')) H.hurt(a, Math.random() < .5, 1); GUIDE.hit('play'); refresh(); if (ptr?.lure && !['hand', 'laser'].includes(L.k) && APP.T - (L.got || 0) > 8 && Math.random() < roughness(a)) dropToy(a); }; if (d < .85 && a.cool < 0 && level && (a.spot == null || up) && Math.random() < P) { a.cool = rnd(1.4, 2.8) / P; a.start([{ n: 'face', at: { x: t.x, z: t.z } }, a.attack({ style: !up && !a.has('lazy') && Math.random() < .45 ? 'pounce' : 'swipe', at: { x: t.x, z: t.z }, onHit: hit }), { n: 'watch', d: up ? 6 : 2 }], 'lure'); } else if (a.why !== 'lure' && Math.random() < (stay ? 1 : P * .5)) a.start([{ n: 'watch', d: a.has('lazy') || up && level ? 6 : 1 }], 'lure'); else if (a.why === 'lure' && a.step?.n === 'watch' && d > .75 && !(up && level) && n < 6 && Math.random() < P) { n++; a.start([{ n: 'go', x: t.x, z: t.z, r: .55, run: 1 }, { n: 'watch', d: 3 }], 'lure'); } }
}

/* ---------- things that happen while the player is here ---------- */
function events() {
  const c = accidentToday(G.last); if (c) { if (Math.random() < .35) { c.ill = G.last; c.badH = 0; H.told(`${numbered(c)} doesn’t look well`); } else { c.hurt = G.last; const a = actor(c); if (a && !a.busy) a.start([{ n: 'bonk' }, { n: 'loaf', d: 9 }]); H.told(`${numbered(c)} ${some(['landed badly after a jump', 'got a paw stuck behind the couch', 'slipped on the floor'])}. The vet can help`); } refresh(); }
}
/* letters for cats that are ready for a name */
/* a kitten that has been starving for a while asks the player to carry it to a bowl */
function babyCall() {
  if (asked || ptr || grab || tool || mode !== 'home' || GUIDE.on()) return; const l = babiesCalling(G.last).filter(c => actor(c)); if (!l.length) return; for (const c of l) c.calledAt = G.last;
  const c = l[0], k = babyNeed(c) || 'food', dry = !holders(k).some(h => h.load?.n > .08), n = esc(numbered(c)), what = k === 'food' ? 'food' : 'water', others = l.length > 1 ? ` ${l.length === 2 ? esc(numbered(l[1])) + ' needs' : l.length - 1 + ' other kittens need'} help too.` : ''; H.sound('meow', BREEDS[c.breed].voice * 1.4, BREEDS[c.breed].voice);
  ask({ title: k === 'food' ? 'A kitten is starving' : 'A kitten is very thirsty', html: `<div class="bigcat">${pic('big', c.id)}</div>`, text: `${n} is too small to get to the bowl alone.${dry ? ` The ${what} is all gone, so fill a bowl first. Then` : ''} ${dry ? 'pick' : 'Pick'} the kitten up with the Hand and set it down by the ${what}.${others}`, buttons: [['Later', null, 'alt'], dry ? ['Fill a bowl', () => setTool(k), 'rose'] : ['Show me', () => { setTool('hand'); const a = actor(c); if (a) { if (zoom < 1) zoom = 1; pan.set(a.x, 0, a.z); hold(); tagged = a; tagT = 6; } say('Hold the kitten until the circle is full, carry it to the bowl, and let go.'); }, 'rose']] });
}
/* the first visit of the day: the calendar opens, unless something else is going on */
const seeCalendar = () => CALENDAR.open(() => ui());
function dayCall() {
  if (asked || ptr || grab || tool || mode !== 'home' || trying || GUIDE.on() || G.guide >= 0) return;
  if (G.gearNews) { const n = G.gearNews; delete G.gearNews; saveGame(); return void ask({ title: 'New hunt gear', html: `<div class="how">${art('gclaws')}<p>${n === 1 ? 'Your old piece of gear is an accessory now' : `Your ${n} old pieces of gear are accessories now`}, just for looks. ${n === 1 ? 'You also got a new piece' : 'For each one you also got a new piece'} of about the same strength.</p></div>`, buttons: [['Later', null, 'alt'], ['See the gear', () => APP.go('wardrobe', { cat: homeCats().find(c => gearsOf(c).length && !onHunt(c) && !c.stay) || roster()[0], gear: -1 }), 'rose']] }); } // once, after the old gear was changed
  if (CALENDAR.due()) seeCalendar();
}
/* a few seconds after coming in, somebody has to go, and the player can watch. A full box asks for fresh litter once a visit */
/* what happened while nobody looked. The mug a cat knocked over still lies on the floor */
function seenAway() { for (const q of FILM.stamp() || []) if (q.m === 'knock' && G.last - q.t < 12 * HR) { const b = H.items.list.find(b => b.on === q.i), p = b && beside(0, b.p.x, b.p.z); if (!p) continue; b.p.set(p.x + rnd(-.1, .1), b.h.x + .01, p.z + rnd(-.1, .1)); b.q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, rnd(0, 6))); b.v.set(0, 0, 0); b.w.set(0, 0, 0); H.items.wake(b); } }
let boxIn = 0, boxTold = 0; const comeIn = () => { boxIn = H.time + rnd(4, 9); boxTold = 0; };
function boxTime() {
  if (mode !== 'home' || GUIDE.on() || H.easy || H.time < boxIn) return; if (litterOld() && trays().length && !boxTold && !asked && !tool) { boxTold = 1; say(G.litter ? 'The litter box needs fresh litter. Tap Care, then drag it in.' : 'The litter box needs fresh litter. The pet shop has fresh litter, under Care.'); }
  const c = boxVisit(here().filter(a => !a.busy && !a.why && !a.asleep && a.step?.n !== 'eat').map(a => a.save), G.last), a = c && actor(c); if (a) { a.plan = []; a.next(); }
}
function tick() { babyCall(); dayCall(); boxTime(); for (const f of trays()) if (f.use >= litterMax(f) && !selfCleans(f)) { const p = placeOf3(f); H.fx('fly', { x: p.x, z: p.z, y: -.2 }); H.fx('fly', { x: p.x, z: p.z, y: -.1 }); } for (const c of homeCats()) if (c.open && !c.name && !c.asked && mode === 'home' && !tool && !asked && !GUIDE.on()) { c.asked = 1; ask({ title: 'Somebody feels at home', html: `<div class="bigcat">${pic('big', c.id)}</div>`, text: `${esc(numbered(c))} trusts you now. Would you like to give it a name?`, buttons: G.nameTut ? [['Later', null, 'alt'], ['Give a name', () => nameCat(c), 'rose']] : [['Later', null, 'alt'], ['Show me how', () => { lesson = 'tap'; openCat(c); }, 'rose']] }); break; } syncCats(); nipTick(); if (Math.random() < .02 && !GUIDE.on()) events(); refresh(); $('clock') && ($('clock').textContent = clockText(Date.now())); H.looks(); while (G.news.length) { const n = G.news.shift(); if (mode === 'home') say(n.t); } }
const nameCat = c => { const b = ask({ title: c.name ? 'Change the name' : 'What is its name?', html: `${lesson ? '<p>Type anything you like, up to 14 letters. Then tap Save.</p>' : ''}<div class="bigcat">${pic('big', c.id)}</div><input id="nameIn" maxlength="14" autocomplete="off" aria-label="Name" value="${esc(c.name)}">`, buttons: [['Cancel', null, 'alt'], ['Save', () => { const v = b.v.trim().slice(0, 14); if (!v) return; if (G.cats.some(q => q !== c && q.name.toLowerCase() === v.toLowerCase())) return toast('Another cat already has that name.'); c.name = v; const first = lesson; lesson = ''; G.nameTut = 1; saveGame(); sound('happy'); ui(); if (first) ask({ title: `Hello, ${esc(v)}!`, text: 'Every cat takes a name once it likes you. To change a name later, open the cat and tap its name.' }); }, 'rose']] }), i = $('nameIn'); b.v = i.value; i.oninput = () => { b.v = i.value; }; i.onkeydown = e => { if (e.key === 'Enter') b.querySelector('.btn.rose').click(); e.stopPropagation(); }; i.focus(); };
function allCats() { ask({ title: `${homeCats().length} of ${HOUSE[G.house.size].cats} cats`, html: `<div class="catlist">${roster().map(c => `<button type="button" data-cat="${c.id}">${pic('cat', c.id)}<span>${esc(numbered(c))}<small>${onHunt(c) ? 'Hunting' : c.stay ? 'Away' : { vet: 'Needs the vet', gloom: 'Gloomy, needs time at home', food: 'Wants food', water: 'Wants a drink', brush: 'Needs a brush', hand: 'Wants company' }[wantOf(c)] || (content(c) ? 'Very satisfied' : 'Doing fine')}</small></span>${smiles(c) ? art('smile', 'sm') : ''}</button>`).join('')}</div>`, buttons: [['Close', null, 'alt']] }); }

/* one line of help for giving the first name. The tutorial itself is in guide.js */
const tutLine = () => lesson && mode === 'cat' && one.open && !one.name && 'Tap the name to give this cat a new one.';

/* ---------- camera and every frame ---------- */
function goal() {
  const HH = stage.clientHeight, up = UI().querySelector('.up')?.offsetHeight || 0, dn = (UI().querySelector('.down')?.offsetHeight || 0) - ($('hint')?.offsetHeight || 0) - (mode === 'cat' ? 0 : $('guide')?.offsetHeight || 0), /* a hint comes and goes, and must not push the room around */ top = up + 14, bot = dn + 14, k = view.h / HH; if (mode === 'cat') { const a = actor(one), t = HH < 700 ? 8 : 60, b = dn + 12, low = a && ['sleep', 'loaf', 'flop'].includes(a.step?.n); const K = ptr?.grip, wide = K === 2 ? 5 : tool === 'play' || H.lure ? 2.7 : tool === 'treat' ? 2.3 : 1.75, y = (a?.y || 0) + (tool === 'treat' ? .62 : low ? .28 : .42); if (K) return { p: V(ptr.eye.x, .42, ptr.eye.z), ppu: K === 2 ? view.phone / wide : aim.ppu, shift: (b - t) / 2 / HH }; if (ptr?.lure && a) { const d = Math.hypot(a.x - eye.x, a.z - eye.z), q = Math.max(0, 1 - .6 / (d || 1)); return { p: V(eye.x + (a.x - eye.x) * q, y, eye.z + (a.z - eye.z) * q), ppu: view.phone / wide, shift: (b - t) / 2 / HH }; } return { p: V(a?.x || 0, y, a?.z || 0), ppu: clamp(Math.min(view.phone / wide, (HH - t - b) * k / (HH < 700 ? .98 : 1.12)), view.phone / 5, view.phone / 1.75), shift: (b - t) / 2 / HH }; }
  if (mode === 'expand') { const L = LAYOUT[seenSize], s = (L.w + L.d) * SQ * Math.SQRT1_2, wall = 3.7; return { p: V(H.plan?.dx || 0, wall / 2, H.plan?.dz || 0), ppu: Math.min(view.w / (s + 1.5), (HH - top - bot + 16) * k / (s * Math.sin(TILT_HOME) + wall * Math.cos(TILT_HOME))), shift: (bot - top) / 2 / HH }; } // the whole house of that size, above the panel
  const base = Math.max(view.phone / 7.05 * ($('col') ? .6 : .8), Math.min(view.phone / 7.05, (HH - top - bot) * k / 5.6)) * (mode === 'home' || mode === 'arrange' ? zoom : 1), col = $('col'), W = stage.clientWidth, pp = col ? Math.min(base, (W - 84) * k / 6.65 * zoom) : base, u = col ? (79 + (W - 84) * .53 - W / 2) * k / pp * Math.SQRT1_2 : 0; unit = pp / (mode === 'home' || mode === 'arrange' ? zoom : 1); return { p: V(pan.x - u, mode === 'arrange' ? .55 : lerp(.7, .4, clamp((zoom - 1.4) / 1.6, 0, 1)), pan.z + u), ppu: pp, shift: (bot + GUIDE.low - top) / 2 / HH };
}
function camera(dt) { view.turn(mode === 'cat' ? .36 : TILT_HOME, YAW); view.catScale = 1; const g = goal(), q = snapCam || calm ? 1 : 1 - Math.exp(-dt * 8); snapCam = false; eye.lerp(g.p, q); aim.ppu = Math.abs(g.ppu - aim.ppu) < .3 ? g.ppu : lerp(aim.ppu, g.ppu, q); aim.shift = lerp(aim.shift, g.shift, q); view.aim(eye, aim.ppu, aim.shift); H.soften(aim.ppu < view.phone / 11); const seen = Math.max(view.w, view.h) / aim.ppu, S = seen > 34 ? 5 : seen > 24 ? 3.3 : seen > 13 ? 2.3 : seen > 9 ? 1.5 : 1, C = H.light.shadow.camera; if (C.right !== 8 * S) { C.right = C.top = 8 * S; C.left = C.bottom = -8 * S; C.far = 28 * S; C.updateProjectionMatrix(); } H.light.position.set(eye.x + 3 * S, 7 * S, eye.z + 1.4 * S); H.light.target.position.set(eye.x, 0, eye.z); }
let strayRig = null, departure = null;
// Keep the visitor in the save. Only the short walk away is transient.
const atDoor = s => s?.place === 'door' && (strayReady() || !s.last || dayKey(s.last) !== dayKey(G.last));
/* the front door stands between the camera and the room. Close by, and on a cat's own page, it is see-through, so it never hides a cat */
function clearDoor() { if (H.shown || !(mode === 'cat' || (mode === 'home' || mode === 'arrange') && zoom > 1.25)) return []; const p = H.step.position, l = [[-.7, -.1], [.7, -.1], [-.7, 1.6], [.7, 1.6]].map(([x, y]) => view.project(V(p.x + x, y, p.z))), side = i => l.map(q => q[i]); return Math.max(...side(0)) < 0 || Math.min(...side(0)) > view.w || Math.max(...side(1)) < 0 || Math.min(...side(1)) > view.h ? [] : [H.frame, H.leaf]; }
function doorTick(dt) {
  if (H.shown) return;
  const s = G.stray;
  const elapsed = departure && departure.cat === s?.cat ? APP.T - departure.start : Infinity;
  const leaving = elapsed < 2.5 && !atDoor(s);
  if (!leaving) departure = null;
  const on = (atDoor(s) || leaving) && mode !== 'arrange';
  const out = H.cats.some(a => a.r === 0 && a.step?.n === 'out' && (a.t < 1 || a.t > a.step.d - 1));
  H.leaf.rotation.y = lerp(H.leaf.rotation.y, on || out ? -1.75 : 0, 1 - Math.exp(-dt * 7));
  H.parcel.visible = !!G.house.boxes.length && !on;
  if (strayRig && (!on || strayRig.of !== s.cat)) {
    if (!RIGS.has(strayRig.of) || !H.cats.some(a => a.save === strayRig.of)) strayRig.rig.group.parent?.remove(strayRig.rig.group);
    strayRig = null;
  }
  if (!on) return;
  if (!strayRig) {
    if (bodiesFor(s.cat).some(k => !BODY[k])) return needCats([s.cat]);
    strayRig = { of: s.cat, rig: rigFor(s.cat) };
    H.scene.add(strayRig.rig.group);
  }
  const g = strayRig.rig.group, walk = leaving ? Math.max(0, elapsed - .85) : 0;
  let P = pose(POSE.sit), yaw = YAW, distance = 0;
  if (leaving) {
    const turn = clamp((elapsed-.5)/.5,0,1);
    yaw = lerp(YAW, -.45, turn);
    P = mixPose(pose(POSE.eat), gait(walk*1.6, false, false), turn);
    distance = walk * 1.15;
  } else {
    P.head -= .12; P.tail += Math.sin(APP.T * 2) * .12; P.yaw = Math.sin(APP.T * .6) * .5;
    if (!s.days) { P.ear = .6; P.hipY -= .01; }
  }
  applyPose(strayRig.rig, P);
  if (g.parent !== H.scene) H.scene.add(g);
  g.visible = !H.plan;
  g.position.set(toX(0, DOOR.x) + .04 + Math.sin(yaw)*distance, -.04, toZ(0, mainNow().d) + .52 + Math.cos(yaw)*distance);
  g.rotation.y = yaw;
  view.snap(g);
  strayRig.rig.eyes.forEach(e => e.state = (APP.T * .5) % 4 < .1 ? 'shut' : 'open');
}
const mask = document.createElement('canvas'), mcx = mask.getContext('2d', { willReadFrequently: true });
/* a thick line around a thing's own shape, drawn pixel by pixel in the same grid as the picture */
function glow(t, color, th) { const g = H.models.get(t.f.id), P0 = t.shape.map(l => l.map(q => view.project(g.localToWorld(V(...q))))), all = P0.flat(), x0 = Math.floor(Math.min(...all.map(p => p[0]))) - 5, y0 = Math.floor(Math.min(...all.map(p => p[1]))) - 5, w = Math.ceil(Math.max(...all.map(p => p[0]))) + 6 - x0, h = Math.ceil(Math.max(...all.map(p => p[1]))) + 6 - y0; if (w > 300 || h > 300) return; mask.width = w; mask.height = h; for (const l of P0) { const P = [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = Q => { const o = []; for (const p of Q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } return o; }; mcx.beginPath(); [...half(P), ...half([...P].reverse())].forEach(([x, y], i) => i ? mcx.lineTo(x - x0, y - y0) : mcx.moveTo(x - x0, y - y0)); mcx.fill(); } const D = mcx.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && D[(y * w + x) * 4 + 3] > 100; fx2.fillStyle = color; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (on(x, y)) continue; let near = false; for (let j = -th; j <= th && !near; j++) for (let i = -th; i <= th; i++) if (i * i + j * j <= th * th + 1 && on(x + i, y + j)) { near = true; break; } if (near) fx2.fillRect(x0 + x, y0 + y, 1, 1); } }
/* a place to carry a cat to: its outline glows blue, and turns white when the cat is over it */
function lightUp(pts, hot) {
  const P = pts.map(p => view.project(p)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = Q => { const o = []; for (const p of Q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }, l = [...half(P), ...half([...P].reverse())], beat = calm ? .5 : .5 + Math.sin(APP.T * 5) * .5;
  fx2.globalAlpha = hot ? .42 : .14 + beat * .16; fx2.fillStyle = hot ? '#ffffff' : '#5fd0ff'; fx2.beginPath(); l.forEach(([x, y], i) => i ? fx2.lineTo(x, y) : fx2.moveTo(x, y)); fx2.fill(); fx2.globalAlpha = 1;
  for (const [c, w] of [[INK.k, hot ? 5 : 4], [hot ? '#ffffff' : beat > .5 ? '#a8ecff' : '#5fd0ff', hot ? 3 : 2]]) { fx2.fillStyle = c; l.forEach((a, i) => { const b = l[(i + 1) % l.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) fx2.fillRect(Math.round(lerp(a[0], b[0], k / n) - w / 2), Math.round(lerp(a[1], b[1], k / n) - w / 2), w, w); }); }
}
/* when none of them is in the picture: an arrow at the edge, towards the nearest */
function leadTo(spots, from) {
  if (!spots.length) return; const R = openView(), mid = [(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2], l = spots.map(s => { const P = s.l.map(p => view.project(p)), x = P.reduce((t, p) => t + p[0], 0) / P.length, y = P.reduce((t, p) => t + p[1], 0) / P.length; return { k: s.k, x, y, d: Math.hypot(x - mid[0], y - mid[1]), on: x > R.x0 && x < R.x1 && y > R.y0 && y < R.y1 }; }).sort((a, b) => a.d - b.d); if (l.some(q => q.on)) return;
  const t = l[0], dx = (t.x - mid[0]) / t.d, dy = (t.y - mid[1]) / t.d, far = Math.min(dx ? (dx > 0 ? R.x1 - 14 - mid[0] : mid[0] - R.x0 - 14) / Math.abs(dx) : 1e9, dy ? (dy > 0 ? R.y1 - 14 - mid[1] : mid[1] - R.y0 - 14) / Math.abs(dy) : 1e9), o = far + (calm ? 0 : Math.sin(APP.T * 6) * 3), x = mid[0] + dx * o, y = mid[1] + dy * o;
  for (const [c, n] of [[INK.k, 11], ['#5fd0ff', 8]]) { fx2.fillStyle = c; for (let i = -n * .5; i <= n; i += .5) { const w = (n - i) * .62; for (let j = -w; j <= w; j += .5) fx2.fillRect(Math.round(x + dx * i - dy * j), Math.round(y + dy * i + dx * j), 1, 1); } }
  const ix = Math.round(x - dx * 19), iy = Math.round(y - dy * 19); fx2.fillStyle = INK.k; fx2.fillRect(ix - 10, iy - 9, 20, 18); fx2.fillStyle = INK.w; fx2.fillRect(ix - 9, iy - 8, 18, 16); paint(fx2, t.k, ix - Math.floor(artWide(t.k) / 2), iy - Math.floor(ART[t.k].length / 2));
}
/* a ring that fills while the neck is held, and the place where a carried cat will land */
function holdMarks() {
  const p = ptr, a = p?.cat; if (!a || p.done || !p.grip) return;
  if (p.grip === 1 && p.part === 'neck') { const k = clamp(((performance.now() - p.since) / 1000 - HOLD) / (liftTime() - HOLD), 0, 1), r = Math.max(13, 34 / APP.scale), n = 28; for (let i = 0; i < n; i++) { const w = i / n * 6.2832 - 1.5708; fx2.fillStyle = i / n < k ? '#b6ff8a' : INK.k; fx2.fillRect(Math.round(p.q[0] + Math.cos(w) * r) - 1, Math.round(p.q[1] + Math.sin(w) * r) - 1, 3, 3); } }
  /* the shower area and the tubs, while a cat is in the air */
  if (p.grip === 2 && a.step?.n === 'carried' && !H.shown) { const S = houseNow().shower, dots = (l, hot, ink = hot ? '#ffffff' : '#7fd6f0') => { fx2.fillStyle = ink; for (const [x, y] of l) fx2.fillRect(Math.round(x) - 1, Math.round(y) - 1, hot ? 3 : 2, hot ? 3 : 2); }, at = a.below(a.step.x, a.step.z);
    const spots = []; if (S) spots.push({ k: 'bath', hot: at.shower, l: [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => V(toX(0, S[0] + i * S[2]), .02, toZ(0, S[1] + j * S[3]))) });
    for (const f of spotsIn(0)) { const k = kindIs(f.kind); if (k !== 'bath' && k !== 'dryer') continue; const F = FURN[f.kind], w = F.w * SQ / 2 - .02, d = F.d * SQ / 2 - .02; spots.push({ k, hot: k === 'bath' ? at.bath && Math.hypot(at.x - placeOf3(f).x, at.z - placeOf3(f).z) < .1 : at.dryer === f, l: [0, F.h].flatMap(y => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => { const p = useAt(f, [x, y, z]); return V(p.x, y, p.z); })) }); }
    for (const q of spots) lightUp(q.l, q.hot); leadTo(spots.filter(q => (q.k === 'dryer') === (isDamp(a.save) && spots.some(o => o.k === 'dryer'))), p.q);
    for (const f of spotsIn(0)) if (kindIs(f.kind) === 'cage') { const w = FURN[f.kind].w * SQ / 2, d = FURN[f.kind].d * SQ / 2, no = cageNo(a.save, f), hot = at.cage === f, c = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => { const p = useAt(f, [x, .02, z]); return view.project(V(p.x, .02, p.z)); }), l = []; c.forEach((q, i) => { const o = c[(i + 1) % 4], n = Math.max(2, Math.round(Math.hypot(q[0] - o[0], q[1] - o[1]) / 5)); for (let k = 0; k < n; k++) { const t = (k + APP.T % 1) / n; l.push([lerp(q[0], o[0], t), lerp(q[1], o[1], t)]); } }); dots(l, hot, no ? '#e4576b' : hot ? '#ffffff' : '#b6ff8a'); } }
  if (p.grip === 2 && a.step?.n === 'carried' && a.baby) { const by = a.bowlsBy(a.step); let way = null, wd = 1e9; for (const h of holders()) if ((h.f.room || 0) === H.shown && (h.k === 'food' ? a.save.food : a.save.water) <= 80) { const b = HOLDS[h.f.kind][h.i], q = view.project(H.models.get(h.f.id).localToWorld(V(...b.at))), r = Math.max(11, b.r * aim.ppu + 4) + Math.sin(APP.T * 5), full = h.load?.n > .08, B = by.some(q => q.h.f === h.f && q.h.i === h.i) ? 4 : 2; if (full) { const l = Math.hypot(q[0] - p.q[0], q[1] - p.q[1]); if (l < wd) { wd = l; way = q; } } fx2.fillStyle = full ? '#4fe04a' : '#e4576b'; for (let i = 0; i < 24; i++) { const w = i / 24 * 6.2832; fx2.fillRect(Math.round(q[0] + Math.cos(w) * r) - 1, Math.round(q[1] + Math.sin(w) * r * .7) - 1, B, B); } }
    if (way && !by.length && wd > 44) { const x = (way[0] - p.q[0]) / wd, y = (way[1] - p.q[1]) / wd, o = 27 + Math.sin(APP.T * 6) * 2; for (const [c, w] of [['#2c1e2f', 7], ['#4fe04a', 5]]) { fx2.fillStyle = c; for (let i = 0; i <= 9; i += .5) for (let j = -w; j <= w; j += .5) if (Math.abs(j) <= w * (1 - i / 9)) fx2.fillRect(Math.round(p.q[0] + x * (o + i) - y * j), Math.round(p.q[1] + y * (o + i) + x * j), 1, 1); } } // the bowl is far off: this way
  }
  if (p.grip === 2 && a.step?.n === 'carried') { const d = a.below(a.x, a.z), n = 20; fx2.fillStyle = '#b6ff8a'; for (let i = 0; i < n; i++) { const w = i / n * 6.2832, q = view.project(V(d.x + Math.cos(w) * .24, d.y + .02, d.z + Math.sin(w) * .24)); fx2.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2); } }
}
/* a cat scratched or bit the hand */
let lastQ = [0, 0], lastHand = null;
H.hurt = (a, bite, fun) => { if (a.r !== H.shown) return; HAND.hurt(ptr ? APP.low(ptr.e) : lastQ, bite); if (ptr) ptr.hurt = 1; H.sound('swish'); H.sound(bite ? 'crunch' : 'scratch'); H.spark('bang', V(a.x, a.y + .9, a.z), { life: .5, vy: .2, vx: 0 }); say(fun ? `Ow. ${numbered(a.save)} plays for keeps.` : `Ow! ${numbered(a.save)} ${bite ? 'bit' : 'scratched'} your hand. Leave it alone for a bit.`); refresh(); };
/* what the white hand of hand.js does here. It stays for a moment after a tap */
// A stationary press on open floor offers a palm. Dragging still plays or wipes.
function offerPalm() {
  const p = ptr;
  if (!p?.lure || p.moved || p.palm || tool !== 'hand' || mode !== 'home' || APP.T-p.t < .65 || GUIDE.on()) return;
  if (p.retryPalm > APP.T) return;
  p.retryPalm = APP.T + .5;
  const at = APP.floor(p.e), room = H.shown;
  if (!openAt(room,...sqAt(room,at.x,at.z)) || dirtAt(at)) return;
  const dist = a => Math.hypot(a.x-at.x,a.z-at.z);
  const candidates = here().filter(a => scentReady(a) && dist(a) < 5).sort((a,b) => dist(a)-dist(b));
  for (const a of candidates) {
    const plan = scentPlan(a,at,null,() => ptr === p && !p.moved && tool === 'hand' && mode === 'home' && H.shown === room);
    if (!plan) continue;
    p.palm = { at, a, side:plan[plan.length-1].side };
    a.start(plan,'palm');
    break;
  }
}
function handMark(dt) {
  const on = tool === 'hand' && (mode === 'home' || mode === 'cat'); HAND.tick(dt, on); if (!on) { lastHand = null; return; }
  const p = ptr, busy = p && !p.pan, ouch = HAND.ouch; let k = null, q = null; if (busy) lastQ = APP.low(p.e);
  if (on && p?.palm?.a.rig && !p.moved && !ouch) {
    const {at,a,side} = p.palm;
    const q = view.project(V(at.x,.51*a.rig.group.scale.x,at.z));
    // Keep the edge of the palm against the cheek without hiding the eyes.
    q[0] += 4 * side;
    HAND.draw('palm',q,{on:true});
    return;
  }
  if (ouch) { q = ouch.q; k = 'palm'; lastHand = null; } else if (busy) { q = APP.low(p.e); k = p.cat ? p.grip === 2 ? 'pinch' : p.grip ? 'fist' : p.stroked ? 'palm' : 'point' : p.carry ? 'fist' : p.stroked || p.wiping ? 'palm' : 'point'; if (p.done || p.hurt) k = 'hand'; lastHand = { k, q, t: k === 'point' ? .55 : .3, poke: k === 'point' && p.cat && !p.moved }; }
  else if (lastHand && (lastHand.t -= dt) > 0) { k = lastHand.k; q = lastHand.q; } else if (HAND.hover) { q = APP.low(HAND.hover); k = touchAt(q) ? 'point' : 'hand'; } if (!k) return;
  HAND.draw(k, q, { big: mode === 'cat' ? 2 : 1, wave: k === 'palm' && busy ? Math.sin(APP.T * 12) * 2 : k === 'fist' && busy ? Math.sin(APP.T * 30) * .6 : 0, jab: !busy && lastHand?.poke && lastHand.t > .3 ? Math.sin((.55 - lastHand.t) / .25 * Math.PI) * 5 : 0 });
}
/* a dropped toy asks to be picked up */
function toyMark() { const L = H.lure; if (!L?.off || tool !== 'play') return; const p = view.project(V(L.x, (L.y || 0) + .05, L.z)), n = 18, r = 9 + Math.sin(APP.T * 5) * 1.5; fx2.fillStyle = '#b6ff8a'; for (let i = 0; i < n; i++) { const w = i / n * 6.2832 + APP.T; fx2.fillRect(Math.round(p[0] + Math.cos(w) * r) - 1, Math.round(p[1] + Math.sin(w) * r * .7) - 1, 2, 2); } }
let skyT = 0;
function frame(dt) {
  H.time += dt; if (dirty && !grab && !ptr && !UI().contains(document.activeElement?.matches?.('input') ? document.activeElement : null)) { if (H.time - saidT > .8) { saidT = H.time; ui(); } } if (hintT > 0 && (hintT -= dt) <= 0 && $('hint')) $('hint').hidden = true;
  if ((skyT -= dt) < 0) { skyT = 30; H.sky(); } view.back.copy(H.back); bodies(); camera(dt); if (mode !== 'arrange' && mode !== 'expand') H.strayGifts(); const quiet = mode === 'arrange' || mode === 'expand'; if (!quiet) { offerPalm(); holdTick(dt); blowTick(dt); } toyTick(); H.cleanTick(dt); for (const a of H.cats) { if (!quiet) a.update(dt); if (a.rig && a.rig.group.parent === H.scene) a.rig.group.visible = a.r === H.shown && !a.gone && mode !== 'arrange'; } if (!quiet) H.spats.tick(dt); playTick(dt); treatTick(dt); doorTick(dt);
  roboTick(dt); if (!quiet) toyboxTick(dt, !!ptr?.lure); tipTick(dt); H.items.step(dt, here().map(a => ({ x: a.x, y: a.y, z: a.z, r: .2, vx: Math.sin(a.yaw) * a.vel, vz: Math.cos(a.yaw) * a.vel }))); for (const [, g] of H.models) if (g.userData.jolt > 0) { g.userData.jolt -= dt; g.rotation.z = Math.sin(g.userData.jolt * 50) * g.userData.jolt * .12; if (g.userData.jolt <= 0) g.rotation.z = 0; if (g.userData.tip) g.userData.jolt = 0; }
  if (quiet) H.tape.end(); else H.tape.tick(); if (H.purrT > 0) { H.purrT -= dt; purr(H.purrT > 0); } const L = lightAt(hourOf(Date.now())); view.tint.set(0xfffaf4).lerp(L.amb, L.night * .28); const ill = mode === 'cat' && one && !content(one) && (fedOf(one) > 2 || one.love < 20); if (ill) view.tint.lerp(new THREE.Color(0x9aa6cc), .4); view.room = H.lit(); H.swayTick(); if (view.room) for (const a of here()) H.eyeShine(a); view.faces(mode === 'arrange' ? [] : [...here().filter(a => a.rig.group.visible).flatMap(a => [...a.rig.eyes, a.rig.nose]), ...(strayRig && !H.shown && !H.plan ? [...strayRig.rig.eyes, strayRig.rig.nose] : [])]); drawHome(H.scene, [...clearDoor(), ...(mode === 'cat' && ptr?.grip !== 2 ? here().filter(a => a.save !== one && a.why !== 'thief' && a.rig.group.visible).map(a => a.rig.group) : [])]); view.room = null; if (mode !== 'cat') yardAir(calm ? 0 : H.time, H.plan ? LAYOUT[H.plan.n] : houseNow(), LAYOUT[G.house.size], aim.ppu); FX.draw(dt);
  const cleanup = previewCleanup() ? handLine(handJobs()) : '';
  const tl = tutLine() || cleanup, hint = $('hint');
  if (hintT <= 0 && hint) {
    hint.hidden = !tl;
    if (tl && hint.textContent !== tl) hint.textContent = tl;
  }
  const T2 = targets(), as = UI().querySelectorAll('.aim'); as.forEach(b => { const t = T2.find(q => q.id === b.dataset.aim); if (!t) return; const [x, y] = APP.px(t.at()); b.style.left = x + 'px'; b.style.top = y + 'px'; const over = b.classList.contains('over'); if (t.shape && (t.ok || over)) glow(t, t.ok ? (over ? '#b6ff8a' : '#4fe04a') : '#e4576b', over ? 3 : 2); else if (!t.shape && (over || grab?.on)) { const p = view.project(t.at()); fx2.strokeStyle = over ? '#b6ff8a' : '#4fe04a'; fx2.lineWidth = over ? 3 : 2; fx2.beginPath(); fx2.arc(Math.round(p[0]), Math.round(p[1]), t.cat ? 14 : 9, 0, 7); fx2.stroke(); } });
  if (tool === 'brush' && ptr) paint(fx2, pickd.brush === 'dryer' ? 'dryer' : BRUSHES[pickd.brush]?.art || 'brush', Math.round(ptr.q[0] - 6), Math.round(ptr.q[1] - 6)); washMarks(); dryMarks(); calmMarks(); holdMarks(); treatMark(); toyMark(); if (!quiet) { dotMark(); bubbleMarks(); } if (mode === 'expand') planMarks(); if (mode === 'arrange' && !trying && !held) winMarks(); GUIDE.frame(dt); handMark(dt); if (H.lure?.k === 'wand' && toyG.wand && !H.lure.off) { const p = view.project(toyG.wand.position.clone().setY(toyG.wand.position.y + .3)); fx2.fillStyle = '#fbf2e4'; for (let i = 0; i < 40; i++) fx2.fillRect(Math.round(p[0] + i * .7), Math.round(p[1] - i * 1.6), 1, 2); }
  if (mode === 'home' && (!tool || tool === 'hand')) here().forEach((a, i) => { const w = wantOf(a.save); if (!w || tool && !a.baby || a.why === 'held' || a.step?.n === 'eat' || (H.time + i * 2.1) % 8 > 3) return; const p = view.project(V(a.x, a.y + .95, a.z)), x = Math.round(p[0]), y = Math.round(p[1]), n = w === 'vet' ? 'plaster' : w; fx2.fillStyle = INK.k; fx2.fillRect(x - 9, y - 9, 18, 15); fx2.fillRect(x - 10, y - 8, 20, 13); fx2.fillRect(x - 2, y + 6, 4, 2); fx2.fillStyle = INK.w; fx2.fillRect(x - 9, y - 8, 18, 13); fx2.fillRect(x - 1, y + 5, 2, 2); paint(fx2, n, x - Math.floor(artWide(n) / 2), y - 1 - Math.ceil(ART[n].length / 2)); }); if (mode === 'home' && !tool && !GUIDE.on() && (H.time * 1.2) % 2 < 1.5 && CALENDAR.ready() && H.calAt) { const p = calendarPx(), x = Math.round(p[0]), y = Math.round(p[1] - aim.ppu * .5) - 8; fx2.fillStyle = INK.k; fx2.fillRect(x - 8, y - 7, 16, 13); fx2.fillRect(x - 2, y + 6, 4, 2); fx2.fillStyle = INK.w; fx2.fillRect(x - 7, y - 6, 14, 11); fx2.fillRect(x - 1, y + 5, 2, 2); paint(fx2, 'stamp', x - 4, y - 5); } if (mode === 'home' && !H.shown) { const R = G.gifts?.length && openView(); for (const g of G.gifts || []) if (!g.mouth && (calm || (H.time * 1.2) % 2 < 1.4)) { const { x, y, off } = giftBubble(g, R), n = off ? g.kind : 'hand', w = Math.ceil(artWide(n) / 2) + 3, h = Math.ceil(ART[n].length / 2) + 2; fx2.fillStyle = INK.k; fx2.fillRect(x - w, y - h - 1, w * 2, h * 2 + 2); fx2.fillRect(x - w - 1, y - h, w * 2 + 2, h * 2); if (!off) fx2.fillRect(x - 2, y + h, 4, 3); fx2.fillStyle = INK.w; fx2.fillRect(x - w, y - h, w * 2, h * 2); if (!off) fx2.fillRect(x - 1, y + h, 2, 2); paint(fx2, n, x - Math.floor(artWide(n) / 2), y - Math.floor(ART[n].length / 2)); } }
  tagT -= dt; const tag = $('tag'), on = tagT > 0 && tagged && mode === 'home' && tagged.r === H.shown; tag.hidden = !on; if (on) { const [x, y] = APP.px(V(tagged.x, tagged.y + .95, tagged.z)); tag.textContent = numbered(tagged.save); tag.style.left = x + 'px'; tag.style.top = y + 'px'; } column();
}
const toyModel = n => { if (n === 'string') { const g = new THREE.Group(), m = toon(0xfffaf0, TOY_ID), q = new THREE.BoxGeometry(.034, .03, LINK * 1.35); for (let i = 1; i < LINKS; i++) g.add(new THREE.Mesh(q, m)); return g; } if (PTOYS.indexOf(n) > 5) return H.items.model(n); const g = new THREE.Group(), B = builder(g); B.at(0, 0, TOY_ID); if (n === 'bubbles') { B.cyl(.012, .012, .3, 0x4c80a0, 0, .32, 0, NC); B.put(new THREE.TorusGeometry(.07, .013, 6, 18), 0xe4576b, 0, .54, 0, { ry: Math.PI / 4 }); B.cyl(.06, .066, .14, 0xf7a8b4, .16, .07, 0, NC); B.cyl(.05, .05, .02, 0xfffaf0, .16, .15, 0, NC); } else if (n === 'ball') { B.ball(.1, 0xf0c25a, 0, .1, 0); B.put(new THREE.TorusGeometry(.095, .02, 6, 16), 0xe4576b, 0, .1, 0, { rx: .6 }); } else if (n === 'yarn') { B.ball(.11, 0xe4576b, 0, .11, 0); for (const a of [0, 1, 2]) B.put(new THREE.TorusGeometry(.108, .012, 5, 16), 0xb83b54, 0, .11, 0, { rx: a, ry: a * .7 }); } else if (n === 'mouse') { B.put(new THREE.SphereGeometry(.09, 10, 8), 0x9a94a4, 0, .08, 0); for (const q of [-1, 1]) B.ball(.04, 0xf7a8b4, q * .06, .16, .03); } else if (n === 'laser') B.cyl(.07, .07, .015, flat(0xff5a6a, TOY_ID), 0, .01, 0, NC); else if (n === 'spring') for (let i = 0; i < 5; i++) B.put(new THREE.TorusGeometry(.08, .014, 6, 14), 0x5aa39b, 0, .03 + i * .045, 0, { rx: Math.PI / 2 }); else { const cs = n === 'feather' ? [0xfbf2e4, 0xcdbfb4] : [0xe4576b, 0xf0c25a, 0x4c80a0]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; B.put(new THREE.ConeGeometry(.045, .3, 4), cs[i % cs.length], Math.cos(a) * .06, .18, Math.sin(a) * .06, { rx: Math.sin(a) * .7 + Math.PI, rz: -Math.cos(a) * .7 }); } if (n === 'wand') B.ball(.05, 0x7a4a34, 0, .33, 0); } B.done(); return g; };
const screen = { load: () => { const l = homeCats().slice(0, 6), k = [...new Set(l.flatMap(bodiesFor))]; return k.every(q => BODY[q]) ? null : needCats(l); }, loadText: () => 'Opening the door', enter, frame, down, move, up, tick, leave() { endHandPress(); if (H.plan) { H.preview(null); mode = 'home'; } H.tape.end(); $('guideHand').hidden = true; H.lure = H.treat = H.dot = null; nipsIn(); toyTick(); toyboxLeave(); $('view').classList.remove('nocursor'); for (const k in toyG) toyG[k].visible = false; $('tag').hidden = true; if (trying) { G.house.items = G.house.items.filter(q => q !== held); held = from = trying = null; plansChanged(); H.furnish(); } if (held) act(fitsWell(H.shown, held) ? 'drop' : 'undo'); }, resize() { snapCam = true; const c = $('col'); if (c) c.H = 0; }, back(away) { if (REPLAY.now) { closeAsk(); REPLAY.stop(); } H.tape.end(); syncCats(); refresh(); seenAway(); if (away > 6e5) comeIn(); if (away > HR) say(funNews() ? 'Something happened while you were gone. Tap the clock to see it.' : 'Everybody noticed that you were gone.'); }, pinch(k, dx = 0, dy = 0) { if (mode !== 'home' && mode !== 'arrange') return; zoom = clamp(zoom * k, smallest(), closest()); if (dx || dy) { const u = 1 / APP.real / aim.ppu, a = -dx * u, b = -dy * u / Math.sin(TILT_HOME); pan.x += (a + b) * Math.SQRT1_2; pan.z += (b - a) * Math.SQRT1_2; hold(); } }, escape() { if (mode !== 'home') act(trying ? 'tryoff' : held ? 'undo' : 'home'); else if (tool) setTool(tool); } };
GUIDE.init({ get mode() { return mode; }, get tool() { return tool; }, get ptr() { return ptr; }, get grab() { return grab; }, get one() { return one; }, get zoom() { return zoom; }, set zoom(v) { zoom = v; }, pan, hold, targets, ui: () => ui(), act });
APP.screens.home = screen; return { say: t => say(t), ui, moodLine, needLines, refresh, pan, openCat, setTool, nameCat, numbered, catPage, roster, toyModel, syncCats, seeTraits, get one() { return one; }, get mode() { return mode; }, get tool() { return tool; }, get scar() { return HAND.scar; }, sendVet, ageText, sexIcon, act, actor, card, targets, sees };
})();
H.refresh = HOME.refresh; const numbered = HOME.numbered;
