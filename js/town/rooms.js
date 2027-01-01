/* rooms.js: the frame around every shop and the cafe. A room draws itself with kit.js and asks this file for the camera, the menus and the taps. */
const ROOM = (() => {
 let now = '', R = null, K = null, focus = null, speaker = null, btns = new Map(), closing = null, held = null; const eye = V(0, 0, 0), aim = { ppu: 40, shift: 0 }, snap = o => view.snap(o);
 const card = () => $('rcard'), W = () => stage.clientWidth;
 const game = {
   say(s) { const b = $('bar'); if (!b) return; $('rhint').textContent = s; b.classList.remove('new'); void b.offsetWidth; b.classList.add('new'); },
   pay(n) { if (!pay(n)) { sound('growl'); game.say('Not enough gold.'); return false; } sound('coin'); game.gold(); return true; }, gold() { $('coins') && ($('coins').textContent = money(G.gold)); }, coins: () => G.gold,
   fx(kind, c) { FX.add(kind, V(c.x + (Math.random() - .5) * .8, c.y + (c.h || 1) * .8, c.z + .3), { life: 1.5, vy: .5, vx: (Math.random() - .5) * .5, d: Math.random() * .4 }); },
   coin(c) { sound('coin'); for (let i = 0; i < 3; i++) FX.add('coin', V(c.x + (i - 1) * .3, c.y + c.h, c.z + .3), { life: 1, vy: .8, vx: 0, d: i * .12 }); },
   carry(icon, o) { held = icon ? o : null; $('carry').innerHTML = icon ? art(icon) : ''; $('carry').hidden = !icon; dressArt($('carry')); },
   mode(m) { $('mode').hidden = !m; if (!m) return; $('modeText').textContent = m.text || ''; $('modeText').hidden = !m.text; $('mode').className = m.wide ? 'wide' : ''; $('modeBtn').innerHTML = m.button; $('modeBtn').onclick = m.go; dressArt($('mode')); },
   look(o, c) { game.menu(o, el0 => { const h = el('header'); h.append(el('h2', '', esc(c.title) + (c.icon ? ' ' + c.icon : '')), el('span', 'soft', esc(c.sub || '')), el('button', 'close', 'Close', game.unlook)); el0.append(h); if (c.pic) el0.insertAdjacentHTML('beforeend', `<div class="bigcat">${c.pic}</div>`); if (c.text) el0.append(el('p', '', c.text)); for (const b of c.buttons || (c.button ? [c.button] : [])) { const e = el('button', 'btn wide ' + (b.cls ?? 'rose'), b.text + (b.price ? gold(b.price) : ''), b.go); e.disabled = !!b.off; el0.append(e); } if (c.note) el0.append(el('p', 'soft note', c.note)); if (c.says) game.talk(c.says); }, 'small'); },
   /* the shopkeeper says it, in a bubble beside the head. The camera makes room for both */
   talk(t, who = focus) { const b = $('rsay'); if (speaker) speaker.says = 0; speaker = t ? who : null; if (speaker) speaker.says = 1; b.hidden = !t; card().classList.toggle('speaks', !!t); if (b.textContent !== t) { b.textContent = t || ''; b.classList.remove('new'); void b.offsetWidth; b.classList.add('new'); } },
   /* a menu over the lower part of the room. The room fills it in itself */
   menu(o, fill, cls = '') { focus = o; game.talk(''); const e = card(); e.className = 'box rmenu ' + cls; e.replaceChildren(); fill(e); dressArt(e); drawPics(e); e.hidden = false; $('foot').hidden = true; stage.classList.add('near'); if (calm) camera(1e3); },
   unlook() { if (!card() || card().hidden) return; focus = null; game.talk(''); card().hidden = true; $('foot').hidden = false; stage.classList.remove('near'); if (calm) camera(1e3); const f = closing; closing = null; f?.(); },
   grab: (e, o) => { if (!drag) dragged = false; grab(e, o); }, dragged: () => dragged,
   onClose(f) { closing = f; }, leave: () => APP.go('town'), kit: () => K, relay: () => { lay(); place(); }
 };
 function goal() {
   if (R.eye) return R.eye(view.h / stage.clientHeight);
   const HH = stage.clientHeight, px = view.h / HH, sn = Math.sin(TILT), cs = Math.cos(TILT);
   if (speaker) { /* head and shoulders on the left, the bubble on the right */
     const bot = card().offsetHeight + 14, top = 62, free = Math.max(120, HH - top - bot), ppu = Math.min(view.phone * .42 / 1.25, free * px / 1.75, 92), y = speaker.neck.getWorldPosition(new THREE.Vector3()).y; return { p: V(speaker.x + view.phone * .27 / ppu, y - .02, speaker.z), ppu, shift: (bot - top) / 2 / HH };
   }
   if (focus) { const bot = card().offsetHeight + 14, top = 62, free = Math.max(140, HH - top - bot), h = focus.h || 1, w = focus.w || 1, ppu = Math.min(view.phone / (w + 1.15), free * px / (h * cs + .75), focus.max || (focus.isCat ? 64 : 100)); return { p: V(focus.x, focus.y + h * .5, focus.z), ppu, shift: (bot - top) / 2 / HH }; }
   const bot = ($('foot').offsetHeight + 20) * px, ppu = view.phone / (2 * SIDE + .3), full = view.w / (2 * SIDE + .3), low = -FRONT * sn - .3, need = (R.wall || 3.3) * cs - BACK * sn - low, pu = clamp((view.h - bot - 62 * px) / need, ppu * (R.least?.() || .7), full), mid = low + (view.h / 2 - bot) / pu; return { p: V(0, 0, 0).addScaledVector(view.up, mid), ppu: pu, shift: 0 };
 }
 function camera(dt) { view.turn(TILT, 0); view.catScale = ROOM_CAT * (R.catK || 1); view.keep.value = R.keep ? 1 : 0; const g = goal(), q = dt > 100 || calm ? 1 : 1 - Math.exp(-dt * 7); eye.lerp(g.p, q); aim.ppu = Math.abs(g.ppu - aim.ppu) < .3 ? g.ppu : lerp(aim.ppu, g.ppu, q); aim.shift = lerp(aim.shift, g.shift, q); view.aim(eye, aim.ppu, aim.shift); }
 const draw = () => { view.faces(K.faces()); view.draw(K.scene); };
 /* the things you can tap are real buttons laid over the picture */
 function lay() { $('spots').replaceChildren(); btns = new Map(); for (const o of K.things) add(o); }
 function add(own) { let o = own; if (!o.tap || btns.has(o)) return; const b = el('button', 'spot', '<i class="want"></i>'); b.onpointerdown = e => { if (!drag) dragged = false; grab(e, aimed(e, o)); }; b.onclick = e => { if (dragged) return; if (e.detail) o = aimed(e, own); else o = own; if (focus) { if (focus === o) return game.unlook(); if (!card().classList.contains('small')) return; game.unlook(); } o.hop = calm ? 0 : 1; o.tap(); }; $('spots').append(b); btns.set(own, { b, i: b.firstChild, key: '' }); }
 /* buttons and their bubbles overlap. A finger means the closest one that wants something, not the one that happens to lie on top */
 const gap = (r, e) => Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)), mid = (r, e) => Math.hypot((r.left + r.right) / 2 - e.clientX, (r.top + r.bottom) / 2 - e.clientY);
 const reachTo = (q, e) => { const r = q.b.getBoundingClientRect(), l = [gap(r, e) + mid(r, e) * .3]; if (!q.i.hidden) { const w = q.i.getBoundingClientRect(); l.push(gap(w, e) + mid(w, e) * .3); } return Math.min(...l); };
 /* a bubble right under the finger counts most. With something in hand, whoever asked for it goes before whoever did not */
 const pull = (t, q, e) => { const wants = held && t.likes?.(held); return reachTo(q, e) - (t.bub ? 24 : 0) - (wants ? 34 : 0) + (held && t.idle ? 60 : 0) - (t.bub && (!held || !t.idle) && (!held || !t.accept || wants || t.hot) && !gap(q.i.getBoundingClientRect(), e) ? 45 : 0); };
 function aimed(e, o) { if (focus || !btns.has(o) || !R.crowded?.()) return o; let best = o, bd = pull(o, btns.get(o), e); for (const [t, q] of btns) { if (t === o || q.b.hidden) continue; const d = pull(t, q, e); if (d < bd && reachTo(q, e) < 34) { bd = d; best = t; } } return best; }
 function place() {
   for (const [o, q] of btns) if (!K.things.includes(o)) { q.b.remove(); btns.delete(o); } for (const o of K.things) if (o.tap && !btns.has(o)) add(o);
   const u = APP.scale, order = [...btns.keys()].sort((a, b) => a.z - b.z); for (const [o, q] of btns) { const off = !o.on || o.show === false, [x, y1] = view.project(V(o.x, o.y + (o.base ?? (o.body && o.sit ? .9 : 0)), o.z)), [, y0] = view.project(V(o.x, o.y + o.h, o.z)), w = Math.max(44, o.w * view.ppu * u), h = Math.max(44, (y1 - y0) * u); q.b.hidden = off; if (off) continue;
     q.b.style.cssText = `left:${Math.round(x * u - w / 2)}px;top:${Math.round(y1 * u - h)}px;width:${Math.round(w)}px;height:${Math.round(h)}px;z-index:${order.indexOf(o) + (o.isCat ? 40 : 1)}${o.drag ? ';touch-action:none' : ''}`;
     const key = (o.bub || '') + (o.price || '') + (o.label || '') + (o.hot ? 1 : 0) + (o.sel ? 's' : '') + (o.full != null ? 'm' : ''); if (key !== q.key) { q.key = key; q.b.setAttribute('aria-label', o.label || o.key); q.i.hidden = !o.bub; q.i.className = 'want' + (o.low ? ' low' : '') + (o.hot ? ' hot' : '') + (o.sel ? ' sel' : ''); if (o.bub) { q.i.innerHTML = art(o.bub, o.bub === 'coin' ? 'sm' : '') + (o.price || '') + (o.full != null ? '<s class="meter"><u></u></s>' : ''); dressArt(q.i); } }
     if (o.full != null && o.bub) { const m = q.i.querySelector('.meter u'), f = clamp(o.full, 0, 1); if (m) { m.style.width = f * 100 + '%'; m.className = f < .45 ? '' : f < .75 ? 'mid' : 'bad'; } } }
 }
 const said = new THREE.Vector3();
 function bubble() {
   const b = $('rsay'); if (!speaker || b.hidden) return; speaker.neck.getWorldPosition(said); said.y += .3; const u = APP.scale, [x, y] = view.project(said), left = x * u + .5 * view.ppu * u + 6, top = 62, low = card().offsetTop - 12, k = Math.round(left) + '/' + low + '/' + b.textContent.length; b.style.left = Math.round(left) + 'px'; b.style.maxWidth = Math.round(Math.min(330, W() - left - 12)) + 'px';
   if (bubble.k !== k) { bubble.k = k; b.classList.remove('tight'); if (b.offsetHeight > low - top) b.classList.add('tight'); } const h = b.offsetHeight, t = Math.max(top, Math.min(low - h, y * u - h * .5)); b.style.top = Math.round(t) + 'px'; b.style.setProperty('--tail', Math.round(clamp(y * u - t, 16, h - 16)) + 'px');
 }
 /* dragging: pick a thing up and let go over whoever it is for (the finger or the picture above it counts). Tapping one and then the other works too,
    and a finger that only slips a little was a tap */
 let drag = null, dragged = false; const ghost = $('ghost');
 function grab(e, o) { if (!o.drag || focus || drag) return; dragged = false; drag = { o, id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; }
 const under = (e, from) => { let best = null, bd = 60; for (const [t, q] of btns) { if (!t.accept || t === from || q.b.hidden) continue; const d = Math.min(reachTo(q, e), reachTo(q, { clientX: e.clientX, clientY: e.clientY - 24 * APP.zoom })) - (t.likes?.(from) ? 34 : 0); if (d < bd) { bd = d; best = t; } } return best; };
 addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const pic0 = drag.o.drag(); if (!pic0) { drag = null; dragged = true; setTimeout(() => dragged = false, 300); return; } drag.on = dragged = true; ghost.innerHTML = pic0[0] === '<' ? pic0 : art(pic0, 'big'); dressArt(ghost); drawPics(ghost); ghost.hidden = false; } const r = stage.getBoundingClientRect(); ghost.style.left = (e.clientX - r.left) / APP.zoom + 'px'; ghost.style.top = (e.clientY - r.top) / APP.zoom - 24 + 'px'; const t = under(e, drag.o); for (const [o, q] of btns) q.b.classList.toggle('over', o === t); });
 for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; ghost.hidden = true; for (const [, q] of btns) q.b.classList.remove('over'); if (d.on && n === 'pointerup' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 30) d.o.tap(); else if (d.on) d.o.dropOn(n === 'pointerup' ? under(e, d.o) : null); setTimeout(() => dragged = false, 30); });
 APP.screens.room = {
   load: a => { const l = ROOMS[a.id].cats?.(a) || []; return l.length && !l.flatMap(bodiesFor).every(k => BODY[k]) ? needCats(l) : null; }, loadText: a => `Stepping into the ${ROOMS[a.id].name.toLowerCase()}`,
   enter(a) {
     now = a.id; R = ROOMS[now]; fitRoom((typeof R.size === 'function' ? R.size() : R.size) || {}); parts.length = 0; focus = speaker = held = null; closing = null; stage.classList.remove('near');
     $('ui').innerHTML = `<div class="rtop"><div class="pill box">${art('coin')}<span id="coins"></span></div><span class="grow"></span><div class="pill box">${art(R.icon)}${R.short || R.name}</div></div><div id="foot"><div id="mode" hidden><span id="modeText"></span><button id="modeBtn" class="btn" type="button"></button></div><div id="bar" class="box"><span id="carry" hidden></span><span id="rhint" role="status"></span><button id="bOut" type="button">To the street</button></div></div><div id="rsay" role="status" hidden></div><section id="rcard" class="box" hidden></section>`; dressArt($('ui')); $('bOut').onclick = () => R.out ? R.out() : game.leave(); game.gold();
     K = makeKit(game); R.build(K, a); K.T.done(); lay(); if (!$('rhint').textContent) game.say(typeof R.hint === 'function' ? R.hint() : R.hint); R.enter?.(a); view.tint.set(0xfffaf4); view.back.set(R.back ?? 0x40406e); H.sky(); view.back.set(R.back ?? 0x40406e); K.step(.03, APP.T, snap); camera(1e3); draw(); place(); bubble();
   },
   leave() { R.leave?.(); K.free(); K = null; view.keep.value = 0; stage.classList.remove('near'); ghost.hidden = true; }, resize() { if (K) { camera(1e3); } }, down() { }, up(e) { if (!R.stay && !card().hidden) return game.unlook(); if (held && !focus) { const t = under(e, held); if (t && reachTo(btns.get(t), e) < 40) t.tap(); } }, escape() { if (!card().hidden) game.unlook(); }, tick() { game.gold(); R.tick?.(); },
   frame(dt) { camera(dt); K.step(dt, calm ? 1.2 : APP.T, snap); view.tint.set(0xfffaf4); view.back.set(R.back ?? 0x40406e); draw(); FX.draw(dt); place(); bubble(); }
 };
 return { game, get kit() { return K; } };
})();
/* a cat in a menu: a tile with its picture */
/* a row of small cat portraits: a tap on one picks it. mark(c) shows which one it is */
function catRow(l, cur, tap) { const r = el('div', 'catrow'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Which cat?'); const all = l.map(c => { const b = el('button', '', pic('cat', c.id), () => tap(c)); b.dataset.cat = c.id; b.setAttribute('aria-label', numbered(c)); r.append(b); return [c, b]; }); let was = null; r.mark = c => { for (const [q, b] of all) { b.setAttribute('aria-pressed', q === c); if (q === c && was !== c) r.scrollLeft = b.offsetLeft - r.offsetWidth / 2 + b.offsetWidth / 2; } was = c; }; r.mark(cur); return r; }
const catTile = (c, on, sub, tap) => { const b = el('button', 'cattile', `${pic('cat', c.id)}<span>${esc(numbered(c))}</span>${sub ? `<small>${sub}</small>` : ''}`, tap); b.setAttribute('aria-pressed', !!on); return b; };
const until = t => { const m = Math.max(1, Math.round((t - G.last) / 60e3)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
