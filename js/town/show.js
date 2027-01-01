/* show.js: the cat grooming show, on its stage and at the groomer for practice. The rules are in core/show.js.
   Three steps: pick a cat, groom it with your own finger, and see what the judges say. On screen during the round: the cat, the clock, the stress and three tools.
   No tool in hand is the bare hand, and it pets. What goes wrong happens to the cat itself, never in a window. */
/* the three steps before the first contest. The second one tells about the theme of this week */
const SHOW_LESSON = [['brush', 'Care counts', 'The judges see how you cared for the coat over the last days. One bath today is not enough.'], ['star', 'A theme each week', ''], ['rosette', 'Beat three rivals', 'First place opens the next rank. You never drop back. Three cats may enter each weekend. Gold is paid once, for the best.']];
const showThemeText = t => `This week: ${t.n}. ${t.t} Cats and clothes that fit get more points.`;
(() => {
  /* ten places on the side of the cat that faces the player: [bone, offset] */
  const SPOTS = [['chest', [.055, .085, .05]], ['chest', [.06, .08, -.07]], ['hips', [.055, .09, .1]], ['hips', [.06, .07, -.05]], ['chest', [.095, 0, .03]], ['chest', [.095, -.02, -.1]], ['hips', [.085, .0, .09]], ['hips', [.085, -.02, -.03]], ['neck', [.055, .01, .03]], ['t2', [.01, 0, 0]]], PAWS = [['flF', [0, .01, .04]], ['frF', [0, .01, .04]], ['hlF', [0, .01, .04]], ['hrF', [0, .01, .04]]];
  const YAW = -1.02, UP = pose({ head: -.1, tail: .85, side: .12 }), SIT = pose({ ...POSE.sit, tail: -.2, head: -.15 }), SWAT = pose({ ear: 1, fry: .34, frz: .5, frx: -.02, neck: .1, head: .1, tail: .5, side: .5, pitch: -.12, hipY: .36 });
  const LESSON = [['Tap a tool', 'Each cat needs its own three. Pick the first one.'], ['Rub the marks', 'Go gently, and change places. Rough or long rubbing stresses the cat.'], ['Clip the claws', 'Take the clippers and tap a paw. Not too fast.'], ['Pet to calm it', 'The red bar is stress. Tap your tool again to put it down, then pet the cat. A treat helps once.']];
  const SAYS = { hiss: 'A rival hisses! Pet {} to calm it.', dryer: 'A loud dryer! Pet {} through it.', flop: '{} flops over and won’t move. Pet it.', rough: 'Too rough! Slow down.', same: 'Enough of that spot. Go to another one.', sour: '{} hates being petted there.', swat: '{} swats at you!', bolt: '{} runs off!', bottle: '{} sweeps the bottles off the table!' };
  let c = null, rig = null, room = null, rooms = {}, R = null, phase = '', T = 0, hold = null, tool = '', line = '', lineT = 0, rivals = [], theme = null, practice = false, res = null, lesson = -1, base = null, step = 0, guest = null, act = null, px = 0, yaw = YAW, want = YAW, tipN = 0, shown = '', wasPurr = false;
  const eye = V(0, .36, 0), aim = { ppu: 0, shift: 0 }, v = V(0, 0, 0), vel = { d: 0 }, name = () => esc(numbered(c)), S0 = () => G.show, point = ([b, o]) => rig.bone[b].localToWorld(v.set(...o)), buzz = n => { if (G.set.buzz) navigator.vibrate?.(n); }, U = () => $('ui');
  const can = () => G.cats.filter(q => !showNot(q, G.last, practice)), say = (t, s = 2.6) => { line = t.replace('{}', numbered(c)); lineT = s; lineUi(); };

  /* ---------- where it happens ---------- */
  function build(kind) {
    const s = new THREE.Scene(), Q = builder(s, 14), { box, cyl, ball } = Q, l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(-1.3, 4.2, 6); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.003; l.shadow.normalBias = .012; Object.assign(l.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: .5, far: 14 }); s.add(l);
    if (kind === 'stage') {
      box(16, 12, .1, 0x9fd0f0, 0, -1, -4.4, NC); for (let i = -9; i < 10; i++) { const h = 1.1 + hash3(i, 1, 2) * 1.3; box(.86, h, .1, [0xc9b8a8, 0xb9a6a0, 0xd6c8b6][Math.abs(i) % 3], i * .88, .2, -4.2, NC); } for (let i = -14; i < 15; i++) ball(.42, i % 2 ? 0x6b9a5a : 0x7fab66, i * .5, .1, -3.5, NC);
      box(16, .1, 3.2, 0x8fb36c, 0, -.66, -3, NC); for (let i = -8; i < 9; i++) box(.5, .12, 3.6, i % 2 ? 0xc58f62 : 0xb9835a, i * .51, -.72, .2, NC); box(9, .012, 1.5, 0xb83b54, 0, -.6, .1, NC);
      for (let j = 0; j < 2; j++) for (let i = -7; i < 8; i++) { const x = i * .3 + j * .15, y = 1.5 - j * .24 - Math.cos(i * .22) * .1; Q.cut([[-.1, 0], [.1, 0], [0, -.2]], .02, [0xe4576b, 0xf0c25a, 0x4c80a0, 0xfbf2e4, 0x79ad6c][(i + 7 + j) % 5], x, y, -1.9 - j * .1, NC); } box(5, .015, .015, 0x6b4a42, 0, 1.4, -1.92, NC);
    } else { for (let i = -9; i < 10; i++) box(.5, 10, .1, i % 2 ? 0xf0a6b4 : 0xf5b6c1, i * .5, -.7, -2.4, NC); box(12, .5, .12, 0xfbe3e2, 0, -.66, -2.34, NC); box(12, .06, .16, 0x8d74a8, 0, -.16, -2.32, NC); for (let i = -7; i < 8; i++) for (let j = 0; j < 8; j++) box(.58, .05, .58, (i + j) % 2 ? 0xfaf0ee : 0xdccbe2, i * .6, -.7, -2 + j * .6, NC); cyl(.42, .42, .05, 0xf0c25a, -.62, .74, -2.3, { rx: Math.PI / 2, seg: 26, ...NC }); cyl(.35, .35, .06, 0xcfe8f0, -.62, .74, -2.3, { rx: Math.PI / 2, seg: 26, ...NC }); box(.8, .05, .22, 0xfbf2e4, .7, .62, -2.25, NC); for (let i = 0; i < 4; i++) cyl(.05, .05, .16 + i % 2 * .06, [0xe4576b, 0x5aa39b, 0xf0c25a, 0x8d74a8][i], .44 + i * .17, .67, -2.25, NC); }
    const top = kind === 'stage' ? 0x8d5a4a : 0x8d74a8; cyl(.78, .78, .07, top, 0, -.1, 0, { seg: 40 }); cyl(.72, .72, .03, kind === 'stage' ? 0xe8c9a0 : 0xf7c9d2, 0, -.03, 0, { seg: 40, cast: false }); cyl(.06, .08, .5, 0xc9ccd0, 0, -.6, 0); cyl(.4, .44, .05, 0xc9ccd0, 0, -.62, 0, { seg: 26 });
    if (kind === 'stage') { cyl(.3, .3, .05, 0x4c80a0, -.52, -.1, -2.15, { seg: 26 }); cyl(.05, .06, .5, 0xc9ccd0, -.52, -.6, -2.15); } Q.done();
    /* three bottles that a cross cat can sweep off. They fall by the same gravity and bounce as the things at home */
    s.jars = [[-.5, .4, 0xe4576b], [-.59, .26, 0x5aa39b], [-.65, .11, 0xf0c25a]].map(([x, z, col]) => { const g = new THREE.Group(), B = builder(g, 0); B.cyl(.04, .045, .13, col, 0, -.065, 0); B.cyl(.018, .03, .03, col, 0, .065, 0, NC); B.cyl(.022, .022, .03, 0xfbf2e4, 0, .09, 0, NC); B.box(.05, .05, .02, 0xfbf2e4, 0, -.03, .036, NC); B.done(); s.add(g); return { g, home: [x, .065, z], p: V(x, .065, z), v: V(0, 0, 0), w: 0, on: true }; }); return s;
  }
  const jarsBack = () => { for (const j of room.jars) { j.p.set(...j.home); j.v.set(0, 0, 0); j.w = 0; j.on = true; j.g.rotation.set(0, 0, 0); } };
  function jarStep(dt) { for (const j of room.jars) { if (!j.on) { const n = PHYS.steps; for (let i = 0; i < n; i++) { const h = dt / n; j.v.y -= PHYS.g * h; j.p.addScaledVector(j.v, h); const floor = Math.hypot(j.p.x, j.p.z) < .78 && j.p.y > -.05 ? .045 : -.56; if (j.p.y < floor) { j.p.y = floor; if (j.v.y < -.9) sound('clink'); j.v.y = j.v.y < -.3 ? -j.v.y * PHYS.bounce : 0; j.v.x *= 1 - PHYS.grip * .3; j.v.z *= 1 - PHYS.grip * .3; } j.w = lerp(j.w, 1.57, h * 9); } } j.g.position.copy(j.p); j.g.rotation.z = j.w; } }

  /* ---------- the screen ---------- */
  const shell = (mid, low) => { U().innerHTML = `<div class="cud showui ${phase}"><div class="wtop"><button class="pill box" type="button" data-f="back">${art('left')}${phase === 'groom' ? 'Stop' : 'Back'}</button>${mid}</div><div class="showlow">${low}</div></div>`; drawPics(U()); dressArt(U()); };
  const title = (h, s) => `<div class="wname box"><h2>${h}</h2><small>${s}</small></div>`, kitN = k => R.marks.filter(m => R.kit[m.job] === k && m.left > 0).length, dots = () => `<div class="ranks" aria-label="Your rank: ${SHOW_RANKS[S0().rank].n}">${SHOW_RANKS.map((q, i) => `<i class="${i < S0().rank || S0().wins[i] ? 'on' : i === S0().rank ? 'now' : ''}" style="--c:#${q.c.toString(16).padStart(6, '0')}"></i>`).join('')}</div>`;
  function lobby() {
    phase = 'pick'; R = res = null; tool = ''; lesson = -1; jarsBack(); const l = can(), Q = SHOW_RANKS[S0().rank], left = showLeft(G.last); if (!l.includes(c)) pick(l[0]); if (c) wearNow(rig, c);
    if (!S0().taught.show && c) { const [i, h, t] = SHOW_LESSON[tipN]; shell(title('Cat show', Q.n), `<div class="box cudp"><div class="how">${art(i)}<b>${h}</b><p>${t || showThemeText(theme)}</p></div><div class="askrow"><button class="btn alt" type="button" data-f="skip">Skip</button><button class="btn rose" type="button" data-f="next">${tipN < 2 ? `Next, ${tipN + 1} of 3` : 'Let’s go'}</button></div></div>`); return; }
    const worn = c ? wornKeys(c) : [], good = worn.some(k => wearStyle(k) === theme.style) || worn.some(k => wearStyle(k) === BREED_STYLE[c.breed]);
    shell(title(Q.n, `First prize ${money(Q.gold[0])}g`), `<div class="box cudp pickp">${dots()}<p class="thm">${art('star')}<span><b>${theme.n}</b><small>${theme.t} ${cap(theme.style)} clothes fit.</small></span></p>${c && left ? `<div class="who"></div><p class="facts"><span>${name()}</span><span>Coat: ${condWord(c)}</span><span>${worn.length ? `${worn.length === 1 ? 'One piece' : worn.length + ' pieces'} on${good ? ', good style' : ''}` : 'No clothes'}</span></p><div class="askrow"><button class="btn alt" type="button" data-f="dress">Dress</button><button class="btn rose" type="button" data-f="enter">Enter, ${left} left</button></div>` : `<p class="soft">${left ? 'No cat can take part right now.' : 'All three places of this weekend are used. Come back next Saturday!'}</p>`}</div>`);
    const w = U().querySelector('.who'); if (w) { w.append(catRow(l, c, q => { pick(q); lobby(); })); drawPics(w); }
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function pick(q) { if (rig) { rig.rug = null; rig.group.parent?.remove(rig.group); } c = q || null; rig = null; if (!c) return; rig = rigFor(c); rig.group.quaternion.identity(); rig.setDirt(coatOf(c) > 2 ? .5 : 0); rig.gape(0); room.add(rig.group); rig.group.visible = true; base = null; px = 0; }
  function begin() {
    if (practice) { const o = newPractice(c); R = o.R; } else { const o = enterShow(c, G.last); if (!o) return lobby(); ({ R, rivals, theme } = o); setGuest(rivals[0]); saveGame(); }
    phase = 'groom'; tool = ''; act = null; line = ''; base = null; jarsBack(); dressRig(rig, c.breed, []); rig.wornKey = ''; if (!S0().taught.groom) { lesson = 0; R.still = 1; } sound('bell'); groomUi();
  }
  function groomUi() {
    shell(`<div class="pill box clock"></div>`, `<div class="box sayp" role="status" hidden></div><div class="showkit">${R.kit.map(k => `<button type="button" class="box" data-f="tool:${k}"></button>`).join('')}</div>`);
    U().querySelector('.wtop').insertAdjacentHTML('afterend', `<div class="box stress">${art('mood')}<i class="track" role="img" aria-label="Stress"><i class="v"></i></i><button type="button" data-f="treat" aria-label="Give a treat">${art('treat')}</button></div>`); dressArt(U()); shown = ''; marksUi(); lineUi();
  }
  function marksUi() {
    const key = R.kit.map(kitN).join() + tool + R.treat + groomDone(R) + Math.ceil(R.left) + lesson; if (key === shown) return; shown = key; const k = U().querySelector('.clock'); if (k) { k.innerHTML = `${art('clock')}<b class="${R.left < 11 ? 'rush' : ''}">${R.still ? 'Waiting' : clockOf(R.left)}</b>`; dressArt(k); }
    for (const b of U().querySelectorAll('.showkit button')) { const t = b.dataset.f.slice(5), n = kitN(t), h = `${art(SHOW_KIT[t].art, 'big')}<span>${SHOW_KIT[t].n}</span><em class="${n ? '' : 'ok'}">${n || '✓'}</em>`; b.setAttribute('aria-pressed', t === tool); b.setAttribute('aria-label', `${SHOW_KIT[t].n}, ${n} ${SHOW_KIT[t].t} left`); b.classList.toggle('tapme', lesson === 0 && t === R.kit[0] || lesson === 2 && t === 'clip' && tool !== 'clip'); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; dressArt(b); } }
    const t = U().querySelector('.stress button'); t.disabled = !R.treat; const d = U().querySelector('.fin'); if (groomDone(R) && !d && lesson < 0) { const b = el('button', 'btn rose wide fin', 'Show the judges', () => finish()); U().querySelector('.showkit').replaceWith(b); tool = ''; }
  }
  const clockOf = s => { const n = Math.max(0, Math.ceil(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
  function lineUi() { const e = U().querySelector('.sayp'); if (!e) return; const t = lesson >= 0 ? `<b>${LESSON[lesson][0]}</b><p>${LESSON[lesson][1]}</p><div class="askrow"><button class="btn alt" type="button" data-f="skip">Skip</button><small>${lesson + 1} of ${LESSON.length}</small></div>` : line ? `<p>${esc(line)}</p>` : ''; e.hidden = !t; e.classList.toggle('les', lesson >= 0); if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; } }
  /* the walkthrough: the clock stands still until the last step is done */
  function learn(to) { if (lesson < 0) return; lesson = to; if (to === 3) { R.stress = Math.max(R.stress, .6); } if (to > 3) return taught(); sound('tap'); shown = ''; marksUi(); lineUi(); }
  function taught() { lesson = -1; S0().taught.groom = 1; R.still = 0; R.stress = .1; R.top = .1; R.treat = 1; for (const m of R.marks) m.left = 1; if (U().querySelector('.fin')) groomUi(); saveGame(); sound('bell'); say('Now for real! The clock is running.'); shown = ''; marksUi(); lineUi(); }

  /* ---------- the end of the round ---------- */
  function finish() {
    if (phase !== 'groom') return; purr(false); wasPurr = false; hold = null; R.end = 1; res = practice ? endPractice(R, G.last) : endShow(R, rivals, theme); if (res.first && H.cal) H.paintCalendar(); saveGame(); rig.wornKey = null; wearNow(rig, c); rig.setDirt(0); phase = 'score'; base = null; sound('happy'); scores();
  }
  const NAMES = { coat: 'Coat', clean: 'Clean', outfit: 'Outfit', mood: 'Mood', theme: 'Theme' };
  function tip() {
    const b = BREED_LIST[c.breed].n, th = practice ? showTheme(G.last) : theme; if (res.must) return `A Grand Master’s cat must wear something that fits. This week: ${th.style} clothes.`; if (res.missed > 1) return `${res.missed} spots were missed.`; if (R.acts) return 'Pet it before the stress bar is full.';
    const k = Object.keys(res.s).sort((a, q) => res.s[a] - res.s[q])[0]; if (res.s[k] > 16) return 'The judges have nothing to complain about.'; return { coat: 'Brush it each day at home. The coat follows slowly.', clean: 'Go for every spot and all four claws.', outfit: `${b}: ${BREED_STYLE[c.breed]} clothes suit it best.`, mood: 'Rub gently, and pet it in between.', theme: `${th.n}: ${th.style} clothes fit. ${th.t}` }[k];
  }
  function scores() { shell(title(`${res.total} points`, practice ? 'Practice' : SHOW_RANKS[R.rank].n), `<div class="box cudp"><div class="marks5">${Object.entries(res.s).map(([k, n]) => `<div><span>${NAMES[k]}</span><i class="track"><i class="v" style="width:${n * 5}%"></i></i><b>${n}</b></div>`).join('')}${res.off ? `<div class="off"><span>Strict judges</span><i></i><b>−${res.off}</b></div>` : ''}</div><p class="soft">${tip()}</p>${practice ? `<div class="askrow"><button class="btn alt" type="button" data-f="again">Once more</button><button class="btn rose" type="button" data-f="back">${res.gold ? `Take ${gold(res.gold)}` : 'Done'}</button></div>` : '<button class="btn rose wide" type="button" data-f="place">Who wins?</button>'}</div>`); }
  function place() {
    phase = 'place'; const l = [...rivals.map(q => ({ n: q.name, b: BREED_LIST[q.breed].n, s: q.score })), { n: numbered(c), b: BREED_LIST[c.breed].n, s: res.total, me: 1 }].sort((a, b) => b.s - a.s || !!b.me - !!a.me), w = ['First place!', 'Second place', 'Third place', 'Fourth place'][res.place - 1]; sound(res.place === 1 ? 'bell' : 'happy'); if (res.place === 1) for (let i = 0; i < 14; i++) FX.add(i % 3 ? 'shine' : 'heart', V(rnd(-.6, .6), rnd(.5, 1.1), .3), { life: 1.6, vy: -.1, vx: rnd(-.1, .1), d: i * .1 });
    shell(title(w, SHOW_RANKS[R.rank].n), `<div class="box cudp"><ol class="places4">${l.map((q, i) => `<li class="${q.me ? 'me' : ''}"><b>${i + 1}</b><span>${esc(q.n)}<small>${q.b}</small></span><b>${q.s}</b></li>`).join('')}</ol>${res.first ? `<p class="won">${art('rosette')}<span>A new ribbon for your wall!${res.up ? ` Next: ${res.up}.` : ' You are a Grand Master.'}</span></p>` : ''}${res.prizes.map(p => `<p class="won">${p.wear ? pic('wear', p.wear) : p.piece ? pic('thing', p.piece) : art('chest')}<span>${p.n}<small>${p.t}</small></span></p>`).join('')}${res.prize && (res.topUp || !res.gold) ? `<p class="soft">${res.topUp ? 'Better than before: you get the rest up to this prize.' : 'The gold was paid for your best cat this weekend.'}</p>` : ''}<button class="btn rose wide" type="button" data-f="lobby">${res.gold ? `Take ${gold(res.gold)}` : res.prize ? 'Well done!' : 'Next time!'}</button></div>`);
  }
  function setGuest(q) { if (guest) { dropRig(guest); guest = null; } if (!q) return; const r = rigFor(q); guest = q; room.add(r.group); r.group.position.set(-.52, -.05, -2.15); r.group.rotation.set(0, .5, 0); }

  function click(e) {
    const b = e.target.closest('button'); if (!b || !b.dataset.f) return; const [a, q] = b.dataset.f.split(':');
    if (a === 'back') return S.escape(); if (a === 'skip') { if (phase === 'groom') return taught(); S0().taught.show = 1; saveGame(); return lobby(); } if (a === 'next') { if (++tipN > 2) { S0().taught.show = 1; saveGame(); } sound('tap'); return lobby(); }
    if (a === 'enter') return begin(); if (a === 'dress') return APP.go('wardrobe', { cat: c, from: 'show' }); if (a === 'again') return begin(); if (a === 'place') return place(); if (a === 'lobby') { sound('coin'); setGuest(showRivals(S0().rank, weekOf(G.last), showUsed(G.last).length)[0]); return lobby(); }
    if (a === 'tool') { tool = tool === q ? '' : q; sound('tap'); if (lesson === 0 && tool === R.kit[0]) learn(1); shown = ''; marksUi(); } if (a === 'treat' && giveTreat(R)) { act = { k: 'treat', t: 0 }; sound('crunch'); buzz(10); shown = ''; marksUi(); }
  }

  /* ---------- the hand ---------- */
  const reach = () => aim.ppu * .15, dist = (p, x, y) => { const q = view.project(p); return Math.hypot(q[0] - x, q[1] - y); };
  function spotAt(x, y) { let best = -1, bd = aim.ppu * .17; APP.screens.cuddle.places.forEach((P, i) => { for (const p of P.p) { const d = dist(point(p), x, y) * (i === SPOT.back || i === SPOT.stomach ? .85 : 1); if (d < bd) { bd = d; best = i; } } }); return best; }
  function markAt(x, y) { let best = null, bd = reach(); for (const m of markFor(R, tool)) { const d = dist(point(SPOTS[m.z]), x, y); if (d < bd) { bd = d; best = m; } } return best; }
  function clipAt(x, y) { let i = -1, bd = aim.ppu * .17; PAWS.forEach((p, j) => { const m = R.marks.find(q => q.job === 2 && q.z === j && q.left > 0), d = dist(point(p), x, y) + (m ? 0 : 30); if (d < bd) { bd = d; i = j; } }); if (i < 0) return; sound('clink'); buzz(8); happen(clipPaw(R, i, T)); if (lesson === 2) learn(3); }
  function happen(l) {
    for (const k of l) {
      if (k === 'done') { const m = R.did, p = point(m.job === 2 ? PAWS[m.z] : SPOTS[m.z]).clone(); for (let i = 0; i < 3; i++) FX.add('shine', p.clone(), { life: .8, vy: .12, vx: rnd(-.1, .1), d: i * .1 }); if (m.job !== 2) sound('coin'); if (lesson === 1) learn(2); }
      else if (k === 'calm') { say(`${numbered(c)} is calm again.`, 1.6); sound('trill', rig.b.voice); } else if (k === 'time') { sound('bell'); return finish(); } else if (SAYS[k]) { if (lesson < 0 || k !== 'sour') say(SAYS[k], k in SHOW_ACT ? 3 : ['hiss', 'dryer', 'flop'].includes(k) ? 9 : 2.2); }
      if (k === 'hiss') { sound('hiss'); buzz(15); } if (k === 'dryer') sound('swish'); if (k === 'flop') sound('thud'); if (k === 'rough' || k === 'sour') { sound('meow', rig.b.voice); buzz(12); }
      if (k in SHOW_ACT) { act = { k, t: 0 }; hold = null; buzz([20, 30, 20]); sound(k === 'bolt' ? 'meow' : 'hiss', rig.b.voice); if (k === 'swat') HAND.hurt([view.w / 2, view.h * .45], false); }
    } marksUi();
  }

  /* ---------- how the cat takes it ---------- */
  function body(dt, petted, like) {
    const s = calm ? 0 : 1, E = R?.E, st = phase === 'groom' ? R.stress : 0; let P = { ...(phase === 'groom' || phase === 'pick' ? UP : SIT) }, k = 8;
    if (act) { act.t += dt; const t = act.t, end = act.k === 'treat' ? 2.2 : SHOW_ACT[act.k]; if (act.k === 'treat') { P = { ...POSE.eat }; P.head += Math.sin(t * 11) * .07 * s; } else if (act.k === 'swat') { P = { ...SWAT, wide: 1 }; if (t > .25 && t < .5) { P.fry = .3; P.frz = .64; } if (t > 1.2) P = { ...UP, ear: .8 }; k = 18; } else if (act.k === 'bottle') { P = { ...SWAT, frx: .12, yaw: .5, wide: 1 }; k = 16; if (t > .35 && !act.hit) { act.hit = 1; sound('clink'); for (const [i, j] of room.jars.entries()) { j.on = false; j.v.set(-.9 - i * .25, .5, .45 - i * .2); } } if (t > 1.2) P = { ...UP }; } else { const half = end / 2, go = t < half; if (!calm) px = (go ? smooth(Math.min(1, t / 1.1)) : 1 - smooth(Math.min(1, (t - half) / (half - .2)))) * 1.9; want = t > end - .3 ? YAW : go ? Math.PI / 2 : -Math.PI / 2; step += dt * (go ? 5 : 3.4); P = gait(step, go); k = 22; } if (t > end) { act = null; px = 0; want = YAW; if (R) say('Go on, gently.', 1.4); } }
    else if (E?.k === 'hiss') { P = { ...POSE.hiss, wide: 1 }; k = 12; } else if (E?.k === 'flop') { P = { ...POSE.flop, eye: 1 }; k = 6; } else if (E?.k === 'dryer') { P = { ...POSE.crouch, ear: 1, wide: 1 }; P.side += Math.sin(T * 20) * .2 * s; }
    else { if (tool === 'clip') { P.flz += .1; P.frz -= .1; P.hlz += .1; P.hrz -= .1; } P.tail += Math.sin(T * 1.4) * .06 * s; P.side += Math.sin(T * 1.4) * .12 * s; P.head += Math.sin(T * .9) * .03 * s; if (T % 4.3 > 4.15) P.eye = 0; if (st > .5) { const q = (st - .5) * 2; P.ear = q; P.side += Math.sin(T * (calm ? 4 : 11)) * .45 * q; P.neck += q * .2; P.wide = st > .8; } if (petted && like > 0) { P.eye = like > 1 ? .1 : .5; P.head -= .22; P.neck -= .18; P.tail += .2; } if (phase === 'place' && res.place === 1) P.head -= .2; }
    const eyeNow = P.eye, wide = P.wide; base = base ? mixPose(base, P, calm ? 1 : 1 - Math.exp(-dt * k)) : { ...P }; base.eye = eyeNow; base.wide = wide; return { ...base };
  }
  /* the spots on the coat: the ones for the tool in hand are bright, the others wait */
  function drawMarks() {
    if (phase !== 'groom' || act) return; const mine = R.kit.indexOf(tool), blink = T * 2 % 1 < .5;
    for (const m of R.marks) { if (m.left <= 0 || tool && m.job !== mine || !tool && m.job === 2) continue; const q = view.project(point((m.job === 2 ? PAWS : SPOTS)[m.z])), n = SHOW_KIT[R.kit[m.job]].spot, A = ART[n], k = tool ? 2 : 1, w = artWide(n) * k, big = tool && !calm && blink ? 1 : 0; if (m.job === 2 || m.left > .4 || Math.floor(T * 10) % 2) { fx2.save(); fx2.translate(Math.round(q[0] - w / 2), Math.round(q[1] - A.length * k / 2) - big); fx2.scale(k, k); paint(fx2, n, 0, 0); fx2.restore(); } if (tool && m.left < 1) { const x = Math.round(q[0]) - 7, y = Math.round(q[1]) + 8; fx2.fillStyle = INK.k; fx2.fillRect(x, y, 14, 4); fx2.fillStyle = INK.g; fx2.fillRect(x + 1, y + 1, Math.round(12 * (1 - m.left)), 2); } }
  }
  function drawHand(dt) { HAND.tick(dt, true); if (phase !== 'groom') return; const h = HAND.hover && !hold ? APP.low(HAND.hover) : hold ? [hold.x, hold.y] : null; if (HAND.ouch) return HAND.draw('palm', HAND.ouch.q, { big: 2 }); if (!h) return; if (!tool) return HAND.draw(hold ? 'palm' : 'point', h, { big: 2 }); const n = SHOW_KIT[tool].art, w = artWide(n) * 2, H2 = ART[n].length * 2, up = HAND.hover && !hold ? 0 : 26 / APP.scale; fx2.save(); fx2.translate(Math.round(h[0] - w / 2), Math.round(h[1] - H2 / 2 - up)); fx2.scale(2, 2); paint(fx2, n, 0, 0); fx2.restore(); }

  const S = {
    load: a => { practice = !!a?.practice; const l = (practice ? [a.cat] : G.cats.filter(q => !showNot(q, G.last, false))).filter(Boolean), g = practice ? [] : showRivals(S0().rank, weekOf(G.last), showUsed(G.last).length); return [...l, ...g].flatMap(bodiesFor).every(k => BODY[k]) ? null : needCats([...l, ...g]); }, loadText: () => practice ? 'Setting up the table' : 'Up on the stage',
    enter(a) {
      practice = !!a?.practice; room = rooms[practice ? 'shop' : 'stage'] ||= build(practice ? 'shop' : 'stage'); T = 0; aim.ppu = 0; hold = act = null; yaw = want = YAW; tipN = 0; theme = showTheme(G.last); c = null; rig = null; $('ui').onclick = click; view.close = '';
      if (practice) { pick(a.cat); begin(); } else { setGuest(showRivals(S0().rank, weekOf(G.last), showUsed(G.last).length)[0]); pick(can().includes(a?.cat) ? a.cat : can()[0]); lobby(); }
    },
    leave() { purr(false); wasPurr = false; HAND.tick(0, false); setGuest(null); if (rig) { rig.rug = null; rig.wornKey = null; rig.group.parent?.remove(rig.group); } rig = null; phase = ''; $('ui').onclick = null; saveGame(); },
    escape() {
      const out = () => practice ? APP.go('room', { id: 'groom', tab: 'practice' }) : APP.go('town', 'show');
      if (phase === 'groom') return ask({ title: 'Stop now?', text: practice ? 'There is no gold for half a round.' : 'This place in the show is used up, and the judges see nothing.', buttons: [['Go on', null, 'alt'], ['Stop', out, 'rose']] }); if (phase === 'score' && !practice) return place(); out();
    },
    tick() { if (phase === 'pick' && !showDay(G.last)) APP.go('town', 'show'); },
    down(e) { if (phase !== 'groom' || hold || R.busy > 0 || asked) return; const [x, y] = APP.low(e); if (tool === 'clip') return clipAt(x, y); hold = { id: e.pointerId, x, y, v: 0 }; vel.d = 0; },
    move(e) { if (hold?.id !== e.pointerId) return; const [x, y] = APP.low(e); vel.d += Math.hypot(x - hold.x, y - hold.y); hold.x = x; hold.y = y; },
    up(e) { if (hold?.id === e.pointerId) hold = null; },
    key(e, on) { if (on && phase === 'groom' && !asked && /^[1-3]$/.test(e.key)) U().querySelectorAll('.showkit button')[+e.key - 1]?.click(); },
    frame(dt) {
      T += dt; let petted = false, like = 0;
      if (phase === 'groom' && !asked) {
        let h = null; if (hold) { hold.v = lerp(hold.v, vel.d / Math.max(dt, .001) / aim.ppu, .3); vel.d = 0; const spot = spotAt(hold.x, hold.y), m = tool && tool !== 'clip' ? markAt(hold.x, hold.y) : null; h = { tool, mark: m, spot, speed: hold.v }; if (!tool && spot >= 0 && hold.v > .1) { petted = true; like = spotOpen(c, spot) ? R.taste[spot] : 0; } if (m && hold.v > .1 && Math.floor(T * 7) !== Math.floor((T - dt) * 7)) { const p = point(SPOTS[m.z]).clone(); FX.add({ brush: 'fur', sponge: 'drip', dryer: 'puff', polish: 'shine' }[tool], p, { life: .6, vy: .1, vx: rnd(-.2, .2), g: tool === 'sponge' ? .6 : 0 }); if (Math.floor(T * 2) !== Math.floor((T - dt) * 2)) sound({ brush: 'swish', sponge: 'wipe', dryer: 'swish', polish: 'wipe' }[tool]); } if (petted && like > 0 && Math.floor(T * 2) !== Math.floor((T - dt) * 2)) FX.add('heart', point(APP.screens.cuddle.places[spot].p[0]).clone(), { life: 1, vy: .16, vx: rnd(-.05, .05) }); }
        const on = petted && like > 0; if (on !== wasPurr) { wasPurr = on; purr(on); } happen(groomStep(R, dt, h)); if (phase === 'groom') { if (lesson === 3 && R.stress < .3) learn(4); if (R.E?.k === 'dryer' && !calm && Math.floor(T * 9) !== Math.floor((T - dt) * 9)) FX.add('puff', V(.75, .5 + rnd(-.1, .15), .2), { life: .7, vy: 0, vx: -1.2 }); const b = U().querySelector('.stress .v'); if (b) { b.style.width = Math.round(R.stress * 100) + '%'; b.parentNode.parentNode.classList.toggle('hot', R.stress > .75); } marksUi(); if (lineT > 0 && (lineT -= dt) <= 0) { line = ''; lineUi(); } if (!R.E && lineT > 3.5 && !act) lineT = .1; }
      }
      if (rig) { const P = body(dt, petted, like), g = rig.group; yaw = calm ? want : yaw + (want - yaw) * (1 - Math.exp(-dt * 12)); rugPose(rig, P, calm ? 0 : dt); g.rotation.set(0, yaw, 0); g.position.set(px + Math.sin(yaw) * .1, 0, Math.cos(yaw) * .1); g.updateMatrixWorld(true); }
      if (guest) { const r = rigFor(guest), h = R?.E?.k === 'hiss', P = pose(h ? POSE.hiss : POSE.sit); P.side += Math.sin(T * 1.1) * .15; r.fit(); applyPose(r, P); r.eyes.forEach(e => e.state = h ? 'wide' : T % 5 > 4.85 ? 'shut' : 'open'); r.group.updateMatrixWorld(true); }
      jarStep(dt); camera(dt); if (rig) { view.snap(rig.group); rig.group.updateMatrixWorld(true); live(rig, T); } view.faces([...(rig ? [...rig.eyes, rig.nose] : []), ...(guest ? [...rigFor(guest).eyes, rigFor(guest).nose] : [])]); view.draw(room); FX.draw(dt); if (rig) { drawMarks(); drawHand(dt); }
    },
    test: { get R() { return R; }, get phase() { return phase; }, get lesson() { return lesson; }, get tool() { return tool; }, get cat() { return c; }, get res() { return res; }, at: m => APP.px(point((m.job === 2 ? PAWS : SPOTS)[m.z])), spot: i => APP.px(point(APP.screens.cuddle.places[i].p[0])), finish }
  };
  function camera(dt) {
    const HH = stage.clientHeight, top = (U().querySelector('.stress') || U().querySelector('.wtop') || { getBoundingClientRect: () => ({ bottom: 60 }) }), sr = stage.getBoundingClientRect(), t = (top.getBoundingClientRect().bottom - sr.top) / APP.zoom + 6, low = U().querySelector('.showlow'), kit = phase === 'groom' && lesson < 0 ? U().querySelector('.showkit,.fin') : low, b = ((kit ? kit.offsetHeight : 200) + 20), k = view.h / HH, size = Math.max(.7, rig?.size || 1), ppu = Math.min(126, view.phone / 1.38 / Math.max(1, size), (HH - t - b) * k / 1.02 / Math.max(1, size)), shift = (b - t) / 2 / HH, p = V(0, .33 * size, 0), q = calm || !aim.ppu ? 1 : 1 - Math.exp(-dt * 6);
    if (!aim.ppu) { aim.ppu = ppu; eye.copy(p); aim.shift = shift; } eye.lerp(p, q); aim.ppu = Math.abs(aim.ppu - ppu) < .4 ? ppu : lerp(aim.ppu, ppu, q); aim.shift = lerp(aim.shift, shift, q); view.back.set(practice ? 0xf5b6c1 : 0x9fd0f0); view.tint.set(0xfffaf4); view.turn(.3, 0); view.catScale = 1; view.aim(eye, aim.ppu, aim.shift);
  }
  APP.screens.show = S;
})();

/* the board beside the cafe on other days: what comes next, and how far the player is */
function showPoster() {
  const t = showTheme(G.last), S = G.show; ask({ title: 'Cat show', cls: 'poster', html: `<p class="soft">Saturday and Sunday, here on the square</p><div class="how">${art('star')}<b>This week: ${t.n}</b><p>${t.t} ${t.style[0].toUpperCase() + t.style.slice(1)} clothes fit.</p></div><div class="ladder">${SHOW_RANKS.map((q, i) => `<div class="${S.wins[i] ? 'on' : i === S.rank ? 'now' : 'off'}" style="--c:#${q.c.toString(16).padStart(6, '0')}"><i></i><span>${q.n}${i === S.rank ? `<small>${SHOW_HOWTO[i]}</small>` : ''}</span><b>${S.wins[i] ? 'Won' : money(q.gold[0]) + 'g'}</b></div>`).join('')}</div>`, buttons: [['Practise', () => APP.go('room', { id: 'groom', tab: 'practice' }), 'alt'], ['Close', null, 'rose']] });
}
/* the ribbons on the wall at home: one for each rank that was won, on a small rail below the calendar */
function showRibbons(B, x, z) {
  const w = G.show?.wins || []; if (!w.some(n => n)) return; const y = .98, o = { cast: false }; B.box(1.36, .05, .04, 0x8d5a4a, x, y + .24, z + .03, o); SHOW_RANKS.forEach((q, i) => { if (!w[i]) return; const X = x - .54 + i * .27, C = q.c, D = mixCol(C, 0x3a2430, .25); for (const s of [-1, 1]) B.box(.07, .2, .012, D, X + s * .045, y - .17, z + .02, { ...o, rz: s * .22 }); B.cyl(.13, .13, .02, C, X, y + .07, z + .03, { ...o, rx: Math.PI / 2, seg: 12 }); B.cyl(.07, .07, .022, 0xfbf2e4, X, y + .07, z + .04, { ...o, rx: Math.PI / 2, seg: 10 }); if (i === 4) B.box(.03, .03, .02, 0xf0c25a, X, y + .065, z + .055, o); });
}
/* the two walkthroughs once more, from Cat 101. The one for a contest also works on a weekday: it is only read */
function showAgain(k) {
  const c = G.cats.find(q => !showNot(q, G.last, 1)); if (k === 'groom') { if (!c) return toast('No cat is free right now.'); G.show.taught.groom = 0; return APP.go('show', { cat: c, practice: 1 }); } if (showDay(G.last)) { G.show.taught.show = 0; return APP.go('show'); } const t = showTheme(G.last);
  let i = 0; const go = () => { const [a, h, s] = SHOW_LESSON[i]; ask({ title: 'Your first contest', html: `<div class="how">${art(a)}<b>${h}</b><p>${s || showThemeText(t)}</p></div>`, buttons: i < 2 ? [['Skip', null, 'alt'], [`Next, ${i + 1} of 3`, () => { i++; go(); }, 'rose']] : [['Close', null, 'rose']] }); }; go();
}
