/* cuddle.js: a cat, close up. The player rubs the cat itself, the view moves in on that part, and the cat answers with its whole body.
   What a cat likes and what it earns is decided in core/cuddle.js. The large eyes and noses are in engine/close-face.js. */
(() => {
  /* for each spot: the places on the skeleton where a finger finds it (bone, offset), how the cat turns to show it, and how much closer the view comes: 3 for the face, 2 for the rest */
  const H0 = BONES.head, at = (x, y, z) => ['head', [HEAD[0] - H0[0] + x, HEAD[1] - H0[1] + y, HEAD[2] - H0[2] + z]];
  const PLACE = [
    { p: [at(0, .085, .02), at(0, .06, .07)], yaw: -.45, k: 3 }, { p: [['earL', [.004, .035, 0]], ['earR', [-.004, .035, 0]]], yaw: -.4, k: 3 }, { p: [at(0, -.075, .075)], yaw: -.5, k: 3 }, { p: [at(.075, -.025, .045), at(-.075, -.025, .045)], yaw: -.35, k: 3 },
    { p: [['neck', [0, .075, .0]], ['neck', [.06, 0, .03]], ['neck', [-.06, 0, .03]]], yaw: -1, k: 2 }, { p: [['chest', [0, .1, -.04]], ['chest', [0, .1, .07]], ['hips', [0, .1, .14]]], yaw: -1.25, k: 2 }, { p: [['hips', [0, .09, -.05]], ['hips', [.07, .03, -.08]], ['hips', [-.07, .03, -.08]]], yaw: -2, k: 2 },
    { p: [['t2', [0, 0, 0]], ['t3', [0, 0, 0]], ['t4', [0, 0, 0]], ['t5', [0, 0, 0]]], yaw: -1.7, k: 2 }, { p: [['flF', [0, .03, .03]], ['frF', [0, .03, .03]], ['hlF', [0, .02, .03]], ['hrF', [0, .02, .03]]], yaw: -.6, k: 2 }, { p: [['hips', [0, -.09, .08]], ['hips', [0, -.09, .18]], ['chest', [0, -.1, .03]]], yaw: -1.2, k: 2 }
  ], FACE = i => i >= 0 && i < 4, REST = -.85;
  const STAY = 5, wrap = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)); // STAY: how long the view stays close after the hand lets go, in seconds
  /* what the cat does while no hand is on it. low: it is down on the floor */
  const UP = pose({ head: -.1, tail: .85, side: .12 }), LIE = pose({ ...POSE.loaf, pitch: -.2, spine: -.1, flz: .34, frz: .32, flx: .06, frx: -.05, neck: -.2, head: -.12, side: .42 }), RESTS = {
    stand: { P: UP }, pace: { P: UP, d: 12 }, sit: { P: pose({ ...POSE.sit, tail: -.2 }), low: .6, d: 10 }, wash: { P: POSE.groom, low: .6, d: 6 }, loaf: { P: POSE.loaf, low: 1, d: 15 }, lie: { P: LIE, low: 1, d: 13 }, side: { P: pose({ ...POSE.flop, roll: 1.5, neck: .5, head: 1.2, yaw: 0, tilt: -1.3, eye: 1 }), low: 1, d: 13 }
  }, KIND = { lazy: 'loaf lie side side', calm: 'loaf loaf lie', quiet: 'loaf lie', gentle: 'loaf lie sit', cuddly: 'side side loaf', motherly: 'sit wash', vain: 'wash wash sit', clever: 'sit sit', bold: 'sit side', shy: 'loaf loaf', jealous: 'pace sit', playful: 'pace side side', silly: 'side side pace', chatty: 'pace sit', curious: 'pace sit', mischievous: 'pace sit', picky: 'wash sit', clumsy: 'side side', climber: 'pace', owl: 'sit pace', territorial: 'pace sit', feisty: 'sit pace', independent: 'loaf sit', hunter: 'pace sit', greedy: 'sit pace' };
  function restPick(first) {
    const w = { sit: 1.4, loaf: 1.4, lie: 1.2, side: .8, wash: .6, pace: 1.1 }; for (const t of c.traits || []) for (const k of (KIND[t] || '').split(' ')) if (k) w[k] += .6; if (R.v > .5) { w.side *= 2.2; w.loaf *= 1.5; w.pace *= .4; } if (!content(c)) { w.side *= .3; w.wash = 0; } if (nipHigh(c)) w.side *= 4; else if (nipSoft(c)) w.side *= 2; if (c.hooked) w.pace *= 3;
    if (first || calm) w.pace = 0; w[now] = 0; return weighted(Object.keys(w), k => w[k]);
  }
  function settle(k) { if (now === 'pace') { yaw = want + wrap(yaw - want); want = rest; } now = k; nowT = 0; till = (RESTS[k].d || 2) * rnd(.8, 1.25); if (k === 'pace') { way = Math.random() < .5 ? 1 : -1; slow = 0; } }
  const LOVED = ['pushes its head up into your hand.', 'folds an ear and melts.', 'stretches its chin out for more.', 'leans its cheek into your hand.', 'goes soft all over.', 'arches its back under your hand.', 'raises its bum. More pats, please!', 'curls its tail around your wrist.', 'stretches a paw out to you.', 'rolls over and shows its belly!'], LIKED = ['holds still for it.', 'twitches an ear, and lets you.', 'lifts its chin a little.', 'closes its eyes for a moment.', 'does not mind at all.', 'walks its paws in place.', 'lifts its tail.', 'lets the tail slide through your hand.', 'gives you a paw.', 'lies back and waits.'];
  const SIGN = { '': ['eye', 'not tried'], love: ['heart', 'loves it'], like: ['smile', 'likes it'], hate: ['bang', 'hates it'], never: ['nothing', 'never'], wait: ['lock', 'not yet'] }, END = { flop: 'flops over, completely happy.', knead: 'kneads the cushion with both paws.', sleep: 'falls asleep under your hand.' };
  const ENDYAW = { flop: .8, knead: -.5, sleep: -2.2 };
  let c = null, rig = null, room = null, R = null, T = 0, spot = -1, near = -1, hold = null, turn = null, move = 0, lastMove = -9, slide = 0, phase = 0, W = [], bad = 0, yaw = REST, want = REST, rest = REST, swat = -1, endT = 0, ending = '', back = 0, auto = 0, line = '', lineT = 0, beat = 0, now = 'sit', nowT = 0, till = 9, base = null, shown = null, low = 1, way = 1, step = 0, px = 0, pz = 0, slow = 0, last = null, next = { i: -1, t: 0 };
  const eye = V(0, .36, 0), aim = { ppu: 0, shift: 0 }, v = V(0, 0, 0), others = () => HOME.roster().filter(q => !onHunt(q) && !q.stay), name = () => esc(numbered(c)), buzz = n => { if (G.set.buzz) navigator.vibrate?.(n); };

  /* ---------- the buttons ---------- */
  function ui() {
    const U = $('ui'); U.innerHTML = `<div class="cud"><div class="wtop"><button class="pill box" type="button" data-f="back">${art('left')}Back</button><div class="wname box"><h2>${name()}</h2><small>${BREED_LIST[c.breed].n}</small></div>${others().length > 1 ? `<button class="pill box" type="button" data-f="next">Next cat${art('right')}</button>` : '<span></span>'}</div>
      <div class="box cudp"><p class="cudsay" role="status"></p><div class="purr"><span>Purr</span><i class="track"><i class="v"></i></i></div><div class="cudspots">${CUDDLE_SPOTS.map((n, i) => `<button type="button" data-f="spot:${i}"></button>`).join('')}</div></div></div>`;
    dressArt(U); say(line, true); marks();
  }
  function marks() {
    const U = $('ui'), m = U.querySelector('.purr .v'); if (m) m.style.width = R.v * 100 + '%';
    U.querySelectorAll('.cudspots button').forEach((b, i) => { const k = spotKnown(c, i), key = k + (spot === i); if (b.dataset.k === key) return; b.dataset.k = key; b.className = 'c-' + (k || 'none'); b.setAttribute('aria-pressed', spot === i); b.innerHTML = `${art(SIGN[k][0])}<span>${CUDDLE_SPOTS[i]}<small>${SIGN[k][1]}</small></span>`; dressArt(b); });
  }
  function say(t, now) { if (t === line && !now) return; line = t; lineT = 0; const e = $('ui').querySelector('.cudsay'); if (e) e.innerHTML = t; }
  const hello = () => `Rub ${name()} anywhere and see what it likes.`;
  function click(e) { const b = e.target.closest('button'); if (!b) return; const [a, q] = (b.dataset.f || '').split(':'); if (a === 'back') return S.escape(); if (a === 'next') { const l = others(); return APP.go('cuddle', { cat: l[(l.indexOf(c) + 1) % l.length] }); }
    if (a === 'spot') { if (R.end) again(); sound('tap'); if (hold) return; touch(+q); auto = e.detail ? 0 : 1.2; if (!auto) lift(); marks(); } } // a tap here only looks at a spot. From the keyboard it also rubs it for a moment

  /* ---------- the hand ---------- */
  const point = ([bone, o]) => rig.bone[bone].localToWorld(v.set(...o));
  function find(e) { const [x, y] = APP.low(e); let best = -1, bd = aim.ppu * (aim.ppu > view.phone / 1.2 ? .15 : .13); PLACE.forEach((P, i) => { for (const p of P.p) { const q = view.project(point(p)), d = Math.hypot(q[0] - x, q[1] - y) * (i === SPOT.back || i === SPOT.stomach ? .85 : 1); if (d < bd) { bd = d; best = i; } } }); return best; }
  function touch(i) { if (spot === i) return; spot = near = i; slow = 0; next.i = -1; if (now === 'pace') settle('stand'); want = PLACE[i].yaw; if (!R.told || R.told !== i + 1) { R.told = i + 1; if (!spotOpen(c, i)) say(`${name()} pulls away. It does not trust you enough for that yet.`); } marks(); }
  function lift() { hold = null; auto = 0; spot = -1; back = STAY; purr(false); marks(); saveSoon = 1; }
  let saveSoon = 0, maw = 0, maw2 = 0, cry = 0; // the mouth: how far open it is, how far it should be, and for how long still
  const mouth = (v, t) => { maw2 = v; cry = t; };
  function again() { R = newCuddle(c); if (shown) base = { ...shown }; settle('sit'); ending = ''; endT = 0; near = -1; want = rest; say(hello()); }
  const hearts = (n, i) => { for (let q = 0; q < n; q++) { const p = point(PLACE[i].p[0]).clone(); p.addScaledVector(view.right, rnd(-.05, .05)); FX.add('heart', p, { life: 1.1, vy: .16, vx: rnd(-.05, .05), d: q * .12 }); } };

  function rub(dt) {
    const on = auto > 0 || hold && APP.T - lastMove < .25; move += ((on ? 1 : 0) - move) * (1 - Math.exp(-dt * 9)); if (auto > 0) { auto -= dt; phase += dt * 1.4; slide = Math.sin(phase * 6); if (auto <= 0) { lift(); return; } }
    const was = R.v, did = cuddleStep(R, dt, spot, move, G.last), like = spot >= 0 && spotOpen(c, spot) ? R.taste[spot] : 0;
    if (did === 'new') { if (like > 1 || !like) mouth(like ? .45 : .6, .45); sound(like > 1 ? 'trill' : like ? 'tap' : 'meow', rig.b.voice); say(like > 1 ? `${name()} ${LOVED[spot]}` : like ? `${name()} ${LIKED[spot]}` : R.taste[spot] < 0 ? `The tail flicks. ${name()} never lets anyone touch that.` : `The tail flicks. ${name()} hates that spot.`); if (like > 1) hearts(4, spot); if (!like) buzz(12); saveSoon = 1; marks(); }
    if (did === 'flick') { mouth(.6, .5); sound('meow', rig.b.voice); say(spotOpen(c, spot) ? 'The tail flicks. Better stop.' : 'The tail flicks. That spot has to wait until it trusts you more.'); buzz(12); }
    if (did === 'swat') { swat = 0; mouth(.85, .75); sound('hiss', rig.b.voice); setTimeout(() => sound('swish'), 170); buzz([20, 30, 20]); say(`${name()} swats your hand away!`); HAND.hurt(hold ? [hold.x, hold.y] : view.project(point(PLACE[spot].p[0])), false); hold = null; auto = 0; near = SPOT.neck; back = 3; want = -.15; spot = -1; marks(); purr(false); saveSoon = 1; return; }
    if (did === 'enough') say(like > 1 ? `That was lovely. Now somewhere else?` : 'Enough of that. Try another spot.');
    if (did === 'full') { mouth(.45, .5); ending = cuddleEnd(c); endT = 0; hold = null; auto = 0; back = 1.8; hearts(3, 0); hearts(4, SPOT.back); spot = -1; want = ENDYAW[ending]; const open = Object.keys(CUDDLE_TRUST).filter(i => trustOf(c) === CUDDLE_TRUST[i]).map(i => CUDDLE_SPOTS[i].toLowerCase()); say(`${name()} ${END[ending]}${open.length ? ` It trusts you more now: you may try the ${open.join(' and the ')}.` : ''}`); sound('trill', rig.b.voice); saveSoon = 1; marks(); return; }
    if (spot >= 0) { purr(like > 0 && (move > .3 || R.v > .4)); if (like > 0 && (beat += dt * move * (like > 1 ? 2.2 : .8)) > 1) { beat = 0; hearts(1, spot); } } if (R.v !== was) { const m = $('ui').querySelector('.purr .v'); if (m) m.style.width = R.v * 100 + '%'; }
  }

  /* ---------- how it rests ---------- */
  function resting(dt, w) {
    nowT += dt; const Q = RESTS[now], free = near < 0 && !hold && !turn && !auto && !ending && swat < 0; if (!free) till = Math.max(till, nowT + 2.5); else if (nowT > till) settle(now === 'stand' && Math.random() < .7 ? restPick(1) : restPick());
    let T1 = Q.P, k = 3.6; if (now === 'pace') { const go = clamp((nowT - .7) / .5, 0, 1); if (go) { const r = Math.hypot(px, pz), h = Math.atan2(px, pz) + way * (Math.PI / 2 - clamp((.33 - r) * 4, -1.2, 1.2)), d = .36 * go * dt * Math.max(.25, Math.cos(wrap(h - yaw))); /* it turns first, so it never walks off the rug */ yaw += clamp(wrap(h - yaw), -dt * 2.2, dt * 2.2) * go; px += Math.sin(yaw) * d; pz += Math.cos(yaw) * d; step += d / .306; T1 = gait(step, false); T1.tail += .5; T1.yaw = way * .3; T1.bend = way * .18; k = lerp(3.6, 22, go); } }
    base = base ? mixPose(base, T1, calm ? 1 : 1 - Math.exp(-dt * k)) : { ...T1 }; low += ((Q.low || 0) - low) * (1 - Math.exp(-dt * k)); const P = { ...base }; P.eye = Q.P.eye; P.wide = undefined;
    if (free && !calm) { if (now === 'wash') { P.head += Math.sin(nowT * 8) * .11; P.fry += Math.sin(nowT * 8) * .025; } else if (now !== 'pace') P.yaw += Math.sin(T * .43) * Math.sin(T * .19 + 1) * .4; if (now === 'loaf' && nowT > 6) P.eye = .5; }
    return P;
  }

  /* ---------- the hand ---------- */
  function handMark(dt) {
    HAND.tick(dt, true); let k = '', q = null, o = { big: 2 }; if (hold) last = { k: hold.moved ? 'palm' : 'point', q: [hold.x, hold.y], t: .4 }; else if (last && (last.t -= dt) <= 0) last = null;
    if (HAND.ouch) { k = 'palm'; q = HAND.ouch.q; last = null; } else if (auto > 0 && spot >= 0) { const p = view.project(point(PLACE[spot].p[0])); k = 'palm'; q = [p[0] + slide * 7, p[1]]; o.on = true; } else if (last) ({ k, q } = last); else if (HAND.hover) { q = APP.low(HAND.hover); k = !turn && find(HAND.hover) >= 0 ? 'point' : 'hand'; } if (k) HAND.draw(k, q, o);
  }

  /* ---------- how the body answers ---------- */
  function body(dt) {
    const e = k => 1 - Math.exp(-dt * k), good = spot >= 0 && spotOpen(c, spot) && R.taste[spot] > 0 ? R.taste[spot] : 0, s = calm ? 0 : 1, w = Math.sin(T * 1.4) * s; for (let i = 0; i < 10; i++) W[i] += ((spot === i && good ? .45 + good * .275 : 0) - W[i]) * e(i === SPOT.stomach ? 5 : 7); bad += ((spot >= 0 && !good ? 1 : 0) - bad) * e(9);
    const g = slide * move, rubbing = Math.sin(phase * 7) * move * s; let P = resting(dt, w); P.tail += w * .06; P.side += w * .12; P.head += w * .015; P.neck += Math.sin(T * .7) * .03 * s; if (T % 4.3 > 4.15) P.eye = 0;
    let k = W[0]; P.neck -= k * .28; P.head -= k * (.12 + rubbing * .12); P.hipY += k * .01; P.ear += k * .35; // head: up into the hand
    k = W[1]; P.tilt += k * (.34 + rubbing * .1) * side; P.ear += k * (.45 + rubbing * .3); P.head += k * .12; // ears: one side gives way
    k = W[2]; P.head -= k * (.78 + rubbing * .1); P.neck -= k * .25; P.flz += k * .02; P.frz += k * .02; // chin: up and forward
    k = W[3]; P.yaw += k * (.3 * side + g * .22); P.tilt -= k * (.3 * side + g * .12); P.head -= k * .05; // cheeks: leans in, whichever side
    k = W[4]; P.neck += k * (.42 + rubbing * .06); P.head += k * .2; P.ear += k * .3; // neck: goes soft and low
    k = W[5]; if (now === 'side') P = mixPose(P, LIE, smooth(Math.min(1, k / .7))); P.spine += k * (.42 + rubbing * .14) * (1 - low * .45); P.pitch -= k * .16 * (1 - low * .7); P.hipY += k * .02; P.tail += k * .35; P.head -= k * .1; // back: arches
    k = W[6]; if (now !== 'stand' && k > .01) P = mixPose(P, UP, smooth(Math.min(1, k / .7))); /* a cat that rests gets up for this one */ P.pitch += k * (.42 + rubbing * .05); P.hipY += k * (.045 + rubbing * .008); P.spine -= k * .1; P.flz += k * .16; P.frz += k * .16; P.neck -= k * .1; P.head -= k * .22; P.tail += k * .55; P.curl += k * .04; P.hipX += k * rubbing * .012; // bum: up it goes
    k = W[7]; P.tail += k * .1; P.side += k * (.25 + rubbing * .25); P.curl += k * .14; P.yaw += k * .5; // tail: curls around the hand
    k = W[8]; if (now === 'loaf') P = mixPose(P, LIE, smooth(Math.min(1, k / .7))); P.frz += k * .24; P.fry += k * (.2 + rubbing * .03); P.frx += k * .02; P.paw = k * .7; P.head += k * .15; P.neck += k * .15; // paws: gives one
    k = W[9]; if (k > .01) { const B = pose(BELLY); B.fly += .05 + rubbing * .05; B.fry += .05 - rubbing * .05; B.side += rubbing * .15; P = mixPose(P, B, smooth(Math.min(1, k / .72))); }
    const joy = good ? move : 0; if (spot >= 0 && good) P.eye = good > 1 && R.v > .2 && joy > .4 || R.v > .75 ? .1 : joy > .2 ? .5 : P.eye; else if (R.v > .55 && P.eye > .5) P.eye = .5;
    if (bad > .02) { P.ear = lerp(P.ear, 1, bad); P.side += Math.sin(T * (calm ? 5 : 13)) * bad * (calm ? .25 : .5); P.tail = lerp(P.tail, .5, bad); P.neck += bad * .25; P.yaw += bad * (FACE(spot) ? -.35 : .7); P.hipY -= bad * .05 * (1 - low); P.eye = 1; P.wide = bad > .4; }
    if (swat >= 0) { swat += dt; const t = swat, up = pose({ ear: 1, frx: -.02, fry: .4, frz: .36, neck: .1, head: .1, tail: .5, side: .5, pitch: -.12, hipY: .36 }), hit = pose({ ...up, fry: .3, frz: .62, frx: .05, tilt: .15 }), q = t < .16 ? mixPose(P, up, t / .16) : t < .28 ? mixPose(up, hit, (t - .16) / .12) : t < .5 ? hit : mixPose(hit, P, smooth(Math.min(1, (t - .5) / .4))); P = { ...q, wide: t < .8, eye: 1 }; if (t >= .2 && t - dt < .2) FX.add('slash', point(['frF', [0, .03, .06]]).clone(), { life: .3, vy: 0, vx: 0 }); if (t > .95) { swat = -1; want = rest; } }
    if (ending) { endT += dt; if (ending === 'sleep') { const y = Math.sin(clamp(endT / 1.4, 0, 1) * Math.PI); P.head -= y * .3; P.eye = y > .3 ? 0 : P.eye; if (endT < 1.4) want = -.4; else if (want === -.4) want = ENDYAW.sleep; } /* a yawn first, and then it lies down */ const q = smooth(clamp(ending === 'sleep' ? (endT - 1.3) / 1.3 : endT / .8, 0, 1)), t = T * 5; let E = pose(ending === 'sleep' ? POSE.sleep : BELLY); if (ending === 'knead') { E = pose({ ...POSE.sit, hipY: .2, pitch: -.35, neck: .3, head: .4, eye: .1 }); if (!calm) { E.fly = .05 + Math.max(0, Math.sin(t)) * .09; E.fry = .05 + Math.max(0, -Math.sin(t)) * .09; } } else if (ending === 'flop') { E.eye = .1; E.side += w * .15; E.fly += w * .02; } else E.hipY += w * .003; if (ending === 'sleep') E.eye = 0; P = mixPose(P, E, q); if (q > .5) P.eye = E.eye; purr(endT < 6); if (endT < 5 && !calm && Math.floor(endT / .7) !== Math.floor((endT - dt) / .7)) FX.add(ending === 'sleep' ? 'zzz' in ART ? 'zzz' : 'note' : 'heart', point(at(0, .12, 0)).clone(), { life: 1.2, vy: .16 }); }
    P.hipY += Math.sin(T * 60) * (R.v > .3 && (good || ending) && !calm ? .0012 : 0); return shown = P;
  }
  let side = 1; const BELLY = pose({ ...POSE.back, neck: .5, head: .15, yaw: .1 }); // on its back, with the head up from the rug

  /* ---------- the picture ---------- */
  function build() {
    const s = new THREE.Scene(), Q = builder(s, 14), { box, cyl } = Q, l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(-1.3, 4.2, 6); /* from behind the player, so no hard shadow falls across a face */ l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.003; l.shadow.normalBias = .012; Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 14 }); s.add(l);
    box(14, 10, .2, 0xc98f86, 0, 0, -1.9, NC); for (let i = -11; i < 12; i++) box(.05, 10, .04, 0xd29b91, i * .5, 0, -1.79, NC); box(14, .5, .08, 0xf3e6cc, 0, 0, -1.76, NC); box(14, .06, .14, 0xfff6e4, 0, .5, -1.74, NC);
    box(14, .1, 12, 0xb98a5c, 0, -.12, 4, NC); for (let i = 0; i < 20; i++) box(14, .012, .035, 0xa07448, 0, -.02, -1.5 + i * .5, NC);
    cyl(1.02, 1.02, .03, 0x5f7f9c, 0, -.02, 0, { ...NC, seg: 44 }); cyl(.95, .95, .036, 0x7c9cb8, 0, -.02, 0, { ...NC, seg: 44 }); cyl(.7, .7, .04, 0x8eadc6, 0, -.02, 0, { ...NC, seg: 40 }); Q.done(); return s;
  }
  const S = {
    places: PLACE,
    load: a => bodiesFor(a.cat).every(k => BODY[k]) ? null : needCats([a.cat]), loadText: () => 'Sitting down with your cat',
    enter(a) {
      c = a.cat; room ||= build(); R = newCuddle(c); W = Array(10).fill(0); T = 0; spot = near = -1; hold = turn = null; move = bad = slide = phase = endT = back = auto = 0; swat = -1; ending = ''; yaw = want = rest = REST; line = hello(); aim.ppu = 0; rig = rigFor(c); rig.group.quaternion.identity(); rig.setDirt(coatOf(c) > 2 ? .5 : 0); rig.gape(0, true); rig.furDark(); maw = maw2 = cry = 0; now = ''; base = shown = last = null; px = pz = step = slow = 0; now = restPick(1); nowT = 0; till = rnd(7, 11); low = RESTS[now].low || 0; room.add(rig.group); rig.group.visible = true; view.close = c.breed; $('ui').onclick = click; ui();
    },
    leave() { if (rig) rig.rug = null; HAND.tick(0, false); view.close = ''; purr(false); hold = null; rig.group.parent?.remove(rig.group); $('ui').onclick = null; rig = null; saveGame(); }, escape() { APP.go('home', { cat: c }); }, tick() { if (onHunt(c) || c.stay || !G.cats.includes(c)) APP.go('home'); },
    down(e) { if (hold || turn || swat >= 0) return; const i = find(e); if (R.end) { if (endT > 1.6 && i >= 0) again(); else return; } if (i < 0) { if (now === 'pace') settle('stand'); turn = { id: e.pointerId, x: e.clientX, yaw: want }; return; } const [x, y] = APP.low(e); hold = { id: e.pointerId, x, y }; lastMove = -9; side = x < view.project(point(at(0, 0, .05)))[0] ? -1 : 1; touch(i); },
    move(e) {
      if (turn?.id === e.pointerId) { if (near >= 0) back = Math.max(back, 2); slow = 0; want = rest = turn.yaw + (e.clientX - turn.x) / APP.zoom * .014; return; } if (hold?.id !== e.pointerId) return; const [x, y] = APP.low(e), d = Math.hypot(x - hold.x, y - hold.y); if (d < 1) return; hold.moved = 1; phase += d / 60; slide = lerp(slide, clamp((x - hold.x) / 4, -1, 1), .4); hold.x = x; hold.y = y; lastMove = APP.T;
      if (Math.abs(aim.ppu - goal().ppu) < 12) { hold.at ||= [x, y]; if (Math.hypot(x - hold.at[0], y - hold.at[1]) < 24) { next.i = -1; return; } const i = find(e); if (i < 0 || i === spot) next.i = -1; else if (next.i !== i) Object.assign(next, { i, t: APP.T }); else if (APP.T - next.t > .35) { hold.at = null; touch(i); } } // the hand wandered to another spot
    },
    up(e) { if (turn?.id === e.pointerId) turn = null; if (hold?.id === e.pointerId) lift(); },
    key(e, on) { if (on && !asked && /^Arrow(Left|Right)$/.test(e.key)) { if (now === 'pace') settle('stand'); slow = 0; want = rest += e.key === 'ArrowLeft' ? -.35 : .35; } },
    frame(dt) {
      T += dt; lineT += dt; if (slow) slow = Math.min(1, slow + dt / 1.6); /* the view starts to move off gently */ if (!hold && !auto && !turn && back > 0 && (back -= dt) <= 0) { near = -1; slow = .1; if (!ending) want = rest; if (!R.end && lineT > 3) say(R.v > .05 ? `Where next? ${name()} is waiting.` : hello()); } if (saveSoon && !hold) { saveSoon = 0; saveGame(); } if (rig.wornKey !== '') { dressRig(rig, c.breed, []); rig.wornKey = ''; } /* everything it wears is off for a cuddle, and back on when it stands in the house */ if (swat < 0 && !ending) rub(dt); const P = body(dt), g = rig.group; if (now !== 'pace') yaw = calm ? want : yaw + (want - yaw) * (1 - Math.exp(-dt * (swat >= 0 ? 14 : slow ? 1.6 * slow : 5)));
      { const loved = spot >= 0 && spotOpen(c, spot) && R.taste[spot] > 1 && move > .5, yawn = ending === 'sleep' && endT > .15 && endT < 1.2; cry -= dt; const to = yawn ? 1 : cry > 0 ? maw2 : loved && R.v > .15 ? .24 : 0; maw = calm ? to : maw + (to - maw) * (1 - Math.exp(-dt * (yawn ? 5 : 14))); if (maw < .02) maw = 0; rig.gape(Math.round(maw * 20) / 20, view.ppu > CLOSE.from); } rugPose(rig, P, calm ? 0 : dt); g.rotation.set(0, yaw, 0); g.position.set(px + Math.sin(yaw) * .12, .02, pz + Math.cos(yaw) * .12); g.updateMatrixWorld(true); camera(dt); view.snap(g); g.updateMatrixWorld(true); live(rig, T); view.faces([...rig.eyes, rig.nose]); view.draw(room); FX.draw(dt); handMark(dt);
    },
    test: { mouth, pet(i) { if (i < 0) { lift(); return; } touch(i); auto = 9; }, finish(k, y) { ending = k; endT = 0; R.end = 1; R.v = 1; near = -1; spot = -1; want = y ?? ENDYAW[k]; }, look(i) { near = i; want = PLACE[i].yaw; back = 99; }, rest(k) { settle(k); till = 1e9; }, get now() { return now; }, get near() { return near; }, get yaw() { return yaw; }, get at() { return [px, pz]; }, get R() { return R; }, find: i => APP.px(point(PLACE[i].p[0])), get spot() { return spot; }, get ppu() { return aim.ppu; } }
  };
  /* the whole cat as large as the selected view of the house shows it, and from there 2 or 3 times closer */
  function goal() {
    const HH = stage.clientHeight, U = $('ui'), top = (U.querySelector('.wtop')?.offsetHeight || 50) + 14, bot = (U.querySelector('.cudp')?.offsetHeight || 220) + 16, k = view.h / HH, base = Math.min(view.phone / 1.75, (HH - top - bot) * k / 1.05), size = Math.max(.7, rig.size || 1), shift = (bot - top) / 2 / HH; if (near < 0) return { p: V(now === 'pace' ? 0 : px, ending ? .2 : (.36 - low * .1) * size, now === 'pace' ? 0 : pz), ppu: base * (ending ? 1.25 : 1) / Math.max(1, size), shift };
    const P = PLACE[near], p = V(0, 0, 0); let n = 0; for (const q of P.p) { p.add(point(q)); n++; } p.multiplyScalar(1 / n); if (FACE(near)) p.lerp(point(at(0, 0, .03)), .65); else if (near === SPOT.paws) p.y += .06; return { p, ppu: base * P.k / size, shift };
  }
  function camera(dt) {
    const g = goal(), q = calm || !aim.ppu ? 1 : 1 - Math.exp(-dt * (slow ? 1.5 * slow : 5)); if (!aim.ppu) { aim.ppu = g.ppu; eye.copy(g.p); aim.shift = g.shift; } eye.lerp(g.p, q); aim.ppu = Math.abs(g.ppu - aim.ppu) < .4 ? g.ppu : lerp(aim.ppu, g.ppu, q); aim.shift = lerp(aim.shift, g.shift, q);
    view.back.set(0xc98f86); view.tint.set(0xfffaf4); view.turn(.34, 0); view.catScale = 1; view.aim(eye, aim.ppu, aim.shift);
  }
  APP.screens.cuddle = S;
})();
