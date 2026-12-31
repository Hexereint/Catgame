/* app.js: the frame around every screen: one picture, one loop, the save, and small helpers.
   A screen is an object with enter, leave, frame and, if it wants them, down, move and up for the finger. */
const $ = i => document.getElementById(i), V = (x, y, z) => new THREE.Vector3(x, y, z), TILT_HOME = Math.PI / 6, YAW = Math.PI / 4;
const stage = $('stage'), view = pixelRenderer($('view')), fxCv = $('fx'), fx2 = fxCv.getContext('2d');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches; const money = n => Math.floor(n).toLocaleString('en-US');
const clockText = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s/, ' '), esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
const el = (tag, cls = '', html = '', on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (tag === 'button') e.type = 'button'; if (on) e.onclick = on; return e; };
const gold = n => art('coin', 'sm') + money(n);
/* colours of flat things that change later. One row each, shared by all screens, because the picture holds 255 rows */
const flat = (() => { const known = new Map(); return (c, id = ROOM_ID, own) => { const k = c + '/' + id; if (own || !known.has(k)) { const m = dataMaterial(own ? ownRow(c) : row(c), id, false); if (own) return m; known.set(k, m); } return known.get(k); }; })();

const APP = {
  screens: {}, cur: null, name: '', T: 0, scale: 2, real: 2, zoom: 1, wide: false,
  async go(name, arg) {
    const s = APP.screens[name]; if (APP.moving) return; APP.moving = true; const slow = s.load && s.load(arg); closeAsk(); if (slow) { $('load').hidden = false; $('loadText').textContent = s.loadText?.(arg) || 'One moment'; await Promise.all([slow, new Promise(r => setTimeout(r, 60))]); }
    try { if (APP.cur) APP.cur.leave?.(); purr(false); $('ui').replaceChildren(); $('spots').replaceChildren(); stage.className = APP.wide ? 'wide' : ''; fx2.clearRect(0, 0, view.w, view.h); APP.cur = s; APP.name = name; stage.dataset.screen = name; await s.enter(arg); screenAudio(name, arg); saveGame(); } finally { APP.moving = false; $('load').hidden = true; }
  },
  resize() {
    /* the buttons are made for a phone. A bigger screen shows them bigger, and a very small one or a phone on its side shows them smaller */
    const d = devicePixelRatio || 1, F = $('frame'), FW = F.clientWidth, HH = F.clientHeight, side = HH < 500 && FW > HH && matchMedia('(pointer: coarse)').matches, W = side ? FW : Math.min(FW, Math.round(HH * (FW > HH ? .6 : .75))), big = Math.min(HH / 820, W / 430), z = big > 1 ? big : W > HH && HH < 620 ? Math.max(.5, HH / 620) : Math.min(1, W / 340), w = W / z, h = HH / z; APP.zoom = z; stage.style.left = Math.floor((FW - W) / 2) + 'px'; stage.classList.toggle('framed', W < FW); stage.style.width = w + 'px'; stage.style.height = h + 'px'; stage.style.transform = z === 1 ? '' : `scale(${z})`; stage.classList.toggle('wide', APP.wide = w > 600);
    /* phone: how much of the width a phone would have. Cameras measure with it, so a wide screen shows more around the same picture */
    const phone = Math.min(w, Math.max(430, h * .6)), k = Math.max(1, Math.round(phone * z * d / 200)), lw = Math.ceil(W * d / k), lh = Math.ceil(HH * d / k); view.phone = lw * phone / w; view.size(lw, lh); fxCv.width = lw; fxCv.height = lh; APP.real = k / d; APP.scale = k / d / z; for (const c of [$('view'), fxCv]) { c.style.width = lw * APP.scale + 'px'; c.style.height = lh * APP.scale + 'px'; } APP.over?.(-1); APP.cur?.resize?.(); refit();
  },
  /* where a place in the picture is on the stage, and which place is under a finger. scale is for the stage, real is for a finger on the screen */
  px(p) { const q = view.project(p); return [q[0] * APP.scale, q[1] * APP.scale]; }, low(e) { const r = $('view').getBoundingClientRect(); return [(e.clientX - r.left) / APP.real, (e.clientY - r.top) / APP.real]; },
  floor(e, y = 0) { const [x, z] = APP.low(e); return view.floorAt(x / view.w * 2 - 1, 1 - z / view.h * 2, y); }
};

/* ---------- small pixel effects ---------- */
const parts = [];
const FX = {
  add(sprite, p, o) { if (parts.length < 160) parts.push(Object.assign({ sprite, p, t: 0, life: 1.2, vy: .3, vx: rnd(-.1, .1), g: 0 }, o)); },
  draw(dt) {
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; if (q.d > 0) { q.d -= dt; continue; } q.t += dt; if (q.t > q.life) { parts.splice(i, 1); continue; } q.vy -= q.g * dt; q.p.y += q.vy * dt; q.p.addScaledVector(view.right, q.vx * dt); if (q.life - q.t < .25 && Math.floor(q.t * 24) % 2) continue; const p = view.project(q.p), a = ART[q.sprite], w = a[0].length, x = Math.round(p[0] - w / 2), y = Math.round(p[1] - a.length / 2); if (q.flip) { fx2.save(); fx2.translate(x + w, y); fx2.scale(-1, 1); paint(fx2, q.sprite, 0, 0, q.tint); fx2.restore(); } else paint(fx2, q.sprite, x, y, q.tint); }
  }
};

/* ---------- messages ---------- */
let toastT = 0; const toast = t => { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 1600 + t.length * 45); };
/* a question or a piece of news in the middle of the screen. buttons: [text, what to do, look] */
let asked = null;
function ask({ title, html = '', text = '', buttons = [['OK']], shut = true, cls = '' }) {
  closeAsk(); const back = $('ask'), b = el('section', 'box askbox ' + cls); b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.innerHTML = `${title ? `<h2>${title}</h2>` : ''}${text ? `<p>${text}</p>` : ''}${html}`; const r = el('div', 'askrow'); for (const [t, f, c = ''] of buttons) { const k = el('button', 'btn ' + c, t, () => { sound('tap'); closeAsk(); f && f(); }); r.append(k); } if (buttons.length) b.append(r); back.replaceChildren(b); back.hidden = false; dressArt(b); drawPics(b); asked = { shut }; b.querySelector('button')?.focus({ preventScroll: true }); return b;
}
const closeAsk = () => { $('ask').hidden = true; $('ask').replaceChildren(); asked = null; };
$('ask').addEventListener('click', e => { if (e.target === $('ask') && asked?.shut) closeAsk(); });

/* sounds as short words, for anyone who plays without sound. At most three at a time */
const CAPS = { meow: 'meow', trill: 'prrt', hiss: 'hiss!', growl: 'growl', sneeze: 'achoo!', hack: 'hck hck', snore: 'snore', purr: 'purr', crunch: 'crunch crunch', lap: 'lap lap', pour: 'pouring', splash: 'splash', spray: 'psst', scratch: 'scratch scratch', clink: 'clink', thud: 'thud', knock: 'knock knock', door: 'a door opens', boing: 'boing', chirp: 'chirp', creak: 'creak', bell: 'ding ding', coin: 'coins', happy: 'happy tune', sad: 'sad tune', win: 'victory tune', honk: 'honk!', level: 'cheerful tune', power: 'whoosh', crank: 'click click click', pop: 'pop' }, BUSY_HUNT = ['scratch', 'thud', 'clink', 'boing', 'creak', 'coin'], capsOn = new Map();
function caption(word) {
  if (typeof G === 'undefined' || !G?.set.caps || !word || document.hidden) return; const n = performance.now(), q = capsOn.get(word); if (q) { q.last = n; return; }
  const e = el('span', '', word), o = { e, last: n }; if (capsOn.size > 2) { const [k, a] = capsOn.entries().next().value; a.e.remove(); clearInterval(a.i); capsOn.delete(k); } $('caps').append(e); capsOn.set(word, o); o.i = setInterval(() => { if (performance.now() - o.last < 1500) return; clearInterval(o.i); e.remove(); capsOn.delete(word); }, 250);
}
/* what the settings change on every screen: letters, their size, contrast and movement. Plain letters are wider, so they are drawn smaller to look the same size */
const TEXTS = [1, 1.15, 1.3];
function applySet() { const s = G?.set || {}, t = TEXTS[s.text || 0], k = s.plain ? .78 : 1, r = document.documentElement; calm = !!s.calm || matchMedia('(prefers-reduced-motion: reduce)').matches; r.style.setProperty('--ts', t * k); r.style.setProperty('--tn', s.plain ? .72 : 1); r.style.setProperty('--tt', k * (1 + (t - 1) * .4)); r.classList.toggle('plain', !!s.plain); r.classList.toggle('contrast', !!s.contrast); r.classList.toggle('calm', calm); r.classList.toggle('bigtext', !!s.text); mix(); refit(); }

/* ---------- long cat names in small boxes: smaller letters first, then two lines. It looks at every new piece of the screen, so no screen has to ask for it ---------- */
/* where names stand, and whether there is room for two lines */
const NAME_BOXES = [['.colroll .chip>span', 2], ['.cattile>span', 2], ['.catlist button>span', 2], ['.slot>b', 2], ['.bench button>span', 2], ['.xp>span', 2], ['.wname h2', 1], ['.pc .nm', 1], ['.gtile em', 1], ['.wtray .card>b', 1]], nameInk = document.createElement('canvas').getContext('2d');
/* how a name goes into a box: how big the letters are, and where it breaks (0: it stays on one line). A space is the best place for a break, unless one half gets much longer. wide(text) is the width at full size */
function fitName(name, room, size, lines, wide) {
  const one = Math.min(size, size * room / wide(name)); if (one >= size * (name.includes(' ') ? .85 : .62) || lines < 2 || name.length < 4) return { size: Math.floor(one * 2) / 2, at: 0 };
  const cuts = []; for (let i = 2; i < name.length - 1; i++) cuts.push({ at: i, w: Math.max(wide(name.slice(0, i).trim()), wide(name.slice(i).trim())) * (name[i - 1] === ' ' ? 1 : 1.35) }); const c = cuts.sort((a, b) => a.w - b.w)[0], w = Math.max(wide(name.slice(0, c.at).trim()), wide(name.slice(c.at).trim())), two = Math.min(size, size * room / w);
  return two > one * 1.1 ? { size: Math.floor(two * 2) / 2, at: c.at } : { size: Math.floor(one * 2) / 2, at: 0 };
}
function fitNames() {
  for (const [where, lines] of NAME_BOXES) for (const e of stage.querySelectorAll(where)) {
    const t = e.firstChild; if (t?.nodeType !== 3 || e.fitted === e.textContent) continue; const s = getComputedStyle(e), room = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - 1; if (room < 8) continue;
    const size = parseFloat(s.fontSize), name = t.data.trim(); nameInk.font = `${size}px ${s.fontFamily}`; const f = fitName(name, room, size, lines, q => nameInk.measureText(q).width); e.nameWas = name;
    if (f.size < size) e.style.fontSize = f.size + 'px'; e.style.whiteSpace = 'nowrap'; e.classList.toggle('halved', !!f.at); if (f.at) { t.data = name.slice(0, f.at); const b = document.createElement('br'); t.after(b); b.after(name.slice(f.at)); } e.fitted = e.textContent;
  }
}
/* the letters or the screen changed: measure again */
function refit() { for (const [where] of NAME_BOXES) for (const e of stage.querySelectorAll(where)) { if (e.fitted == null) continue; if (e.classList.contains('halved') && e.fitted === e.textContent) { e.childNodes[2].remove(); e.childNodes[1].remove(); e.firstChild.data = e.nameWas; } e.fitted = null; e.style.fontSize = e.style.whiteSpace = ''; e.classList.remove('halved'); } fitNames(); }
new MutationObserver(fitNames).observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); document.fonts?.addEventListener('loadingdone', refit);

/* ---------- pictures of cats and things ---------- */
const PIC = {};
const sunLight = (s, size = 9, at = [3, 7, 1.4]) => { const l = new THREE.DirectionalLight(0xffffff, 1); l.position.set(...at); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.bias = -.004; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .5, far: 28 }); s.add(l, l.target); return l; };
function studio(w, h, fn) { const s = new THREE.Scene(), l = new THREE.DirectionalLight(0xffffff, 1), W = view.w, H = view.h, K = view.catScale; l.position.set(3, 7, 1.4); s.add(l); view.size(w, h); view.catScale = 1; view.tint.set(0xfffaf4); fn(s); view.draw(s); const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage($('view'), 0, 0); view.size(W, H); view.catScale = K; APP.redraw = 1; return k; }
const RIGS = new Map(); // one rig for each cat that has been seen, used by every screen
const lookKey = c => c.breed + JSON.stringify(c.coat) + c.eye + c.eye2 + (c.age < 1 ? 'k' + Math.floor(c.age * 4) : c.age >= 20);
let rigN = 0; const RIG_ID = i => .56 + (i * 8 % 21) * .02;
function rigFor(c) { let r = RIGS.get(c); if (!r) { r = buildCat(c, RIG_ID(rigN++)); RIGS.set(c, r); r.wornKey = ''; } r.fit(); wearNow(r, c); return r; }
const wearNow = (r, c) => { const k = wornKeys(c).join(); if (r.wornKey !== k && typeof dressRig === 'function') { r.wornKey = k; dressRig(r, c.breed, wornKeys(c)); } };
const dropRig = c => { const r = RIGS.get(c); if (r) { r.group.parent?.remove(r.group); r.free(); RIGS.delete(c); } };
/* a portrait. Big ones show the whole cat */
function catPic(c, big, sq) {
  const key = (big ? 'B' : sq ? 'S' : 'F') + lookKey(c) + wornKeys(c).join() + (coatOf(c) > 2); if (PIC[key]) return PIC[key]; const r = rigFor(c), g = r.group, up = g.parent, was = [g.position.clone(), g.rotation.clone(), g.visible, g.scale.clone()]; r.setDirt(coatOf(c) > 2 ? .5 : 0);
  const cv = studio(big ? 84 : sq ? 46 : 43, big ? 72 : sq ? 46 : 36, s => { s.add(g); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, YAW - .39, 0); g.scale.setScalar(r.size); applyPose(r, pose({ ...POSE.sit, ...(r.sit() || {}), head: -.3, neck: -.2 })); r.eyes.forEach(e => e.state = 'open'); r.gape(0); g.updateMatrixWorld(true); view.turn(TILT_HOME, YAW); view.back.set(0xbfe0f2); if (big) view.aim(V(0, .4, 0), 74, 0); else view.aim(r.bone.head.localToWorld(V(0, sq ? -.06 : -.01, .04)), sq ? 84 : 88, .03); view.faces([...r.eyes, r.nose]); }); g.position.copy(was[0]); g.rotation.copy(was[1]); g.visible = was[2]; g.scale.copy(was[3]); if (up) up.add(g); else g.parent.remove(g); return PIC[key] = cv;
}
/* furniture and themes: made the first time somebody looks at them */
function thingPic(kind) { return PIC['T' + kind] ||= studio(40, 34, s => { const g = build(kind), F = FURN[baseOf(kind)]; s.add(g); view.turn(TILT_HOME, YAW); view.back.set(0xffffff); const r = (F.w + F.d) * SQ * .71, h = r * .5 + F.h * .87; view.aim(V(0, F.h * .5, 0), Math.min(37 / r, 31 / h), 0); view.faces([]); }); }
const catFor = id => G && /^\d+$/.test(id) && catBy(+id) || APP.catOf?.(id);
const PICS = { cat: id => catPic(catFor(id)), big: id => catPic(catFor(id), 1), square: id => catPic(catFor(id), 0, 1), thing: thingPic, wear: k => typeof wearPic === 'function' && wearPic(k), theme: i => themePic(+i) };
function drawPics(root = document) { root.querySelectorAll('canvas[data-pic]').forEach(c => { const [k, ...id] = c.dataset.pic.split(':'), f = PICS[k](id.join(':')); if (!f) return; c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); c.removeAttribute('data-pic'); }); }
const pic = (kind, id, cls = '') => `<canvas class="${cls} pic-${kind}" data-pic="${kind}:${id}"></canvas>`;

/* ---------- the save: kept in this browser, twice, so a half-written one can never lose a cat ---------- */
const SAVE_KEY = 'catgame-save', savedText = k => { try { return localStorage.getItem(k); } catch { return null; } };
let saveT = 0, saveOff = false;
function saveGame() { if (!G || saveOff) return; try { const s = JSON.stringify(G), old = localStorage.getItem(SAVE_KEY); if (old && old !== s && Date.now() - (saveGame.kept || 0) > 60e3) { localStorage.setItem(SAVE_KEY + '-before', old); saveGame.kept = Date.now(); } localStorage.setItem(SAVE_KEY, s); } catch (e) { if (!saveGame.told) { saveGame.told = 1; toast('This browser won’t keep your save. Use Menu, then Save a copy.'); } } saveT = 0; }
function loadGame() { for (const k of [SAVE_KEY, SAVE_KEY + '-before']) { try { const s = fixSave(JSON.parse(savedText(k))); if (s) return s; } catch { } } return null; }
addEventListener('pagehide', saveGame); document.addEventListener('visibilitychange', () => { if (document.hidden) { saveGame(); purr(false); } else if (G) { const t = Date.now(), away = t - G.last; advanceTo(t); APP.cur?.back?.(away); } });

/* ---------- finger ---------- */
const fingers = new Map(); let spread = 0, mid2 = null; const mid = () => { const [a, b] = [...fingers.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, gap2 = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
$('view').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; try { $('view').setPointerCapture(e.pointerId); } catch { } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { spread = gap2(); mid2 = mid(); APP.cur?.up?.(e, true); return; } if (fingers.size === 1) APP.cur?.down?.(e); });
$('view').addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { const g = gap2(); const m = mid(); APP.cur?.pinch?.(g / spread, m[0] - mid2[0], m[1] - mid2[1]); spread = g; mid2 = m; return; } APP.cur?.move?.(e); });
for (const n of ['pointerup', 'pointercancel']) $('view').addEventListener(n, e => { const one = fingers.size === 1; fingers.delete(e.pointerId); if (one) APP.cur?.up?.(e, n === 'pointercancel'); });

/* ---------- the mouse: it drags like a finger, and its wheel zooms like a pinch ---------- */
/* the closest list around an element that can still scroll sideways (x) or up and down (y) */
function rollOf(t, x) { for (; t && t !== document.body; t = t.parentElement) { const s = getComputedStyle(t), o = x ? s.overflowX : s.overflowY; if ((o === 'auto' || o === 'scroll') && (x ? t.scrollWidth > t.clientWidth + 1 : t.scrollHeight > t.clientHeight + 1)) return t; } return null; }
/* over a list the wheel scrolls it, anywhere else it zooms. Never the page itself */
stage.addEventListener('wheel', e => {
  const d = [1, 20, 400][e.deltaMode] || 1, u = e.deltaX * d, v = e.deltaY * d; if (!e.ctrlKey) { const side = Math.abs(u) > Math.abs(v); if (rollOf(e.target, side)) return; const l = !side && rollOf(e.target, true); if (l) { e.preventDefault(); l.scrollLeft += v; return; } } e.preventDefault(); if (!asked) APP.cur?.pinch?.(Math.exp(-clamp(v, -240, 240) * (e.ctrlKey ? .01 : .0015)));
}, { passive: false });
/* dragging a list with the left button. What is under the mouse is let go first, just like a phone does */
let slide = null, slid = false; const STEADY = 'input,textarea,select,[contenteditable]';
addEventListener('pointerdown', e => { slid = false; cancelAnimationFrame(slide?.glide); slide = null; if (e.pointerType === 'mouse' && !e.button && stage.contains(e.target) && !e.target.closest(STEADY)) slide = { t: e.target, id: e.pointerId, x: e.clientX, y: e.clientY, v: 0 }; }, true);
addEventListener('pointermove', e => {
  const s = slide; if (!s || s.id !== e.pointerId || s.done) return; if (!(e.buttons & 1)) { slide = null; return; } if (!s.l) { const dx = Math.abs(e.clientX - s.x), dy = Math.abs(e.clientY - s.y); if (Math.max(dx, dy) < 6) return; s.side = dx > dy; s.l = rollOf(s.t, s.side); if (!s.l) { slide = null; return; } document.dispatchEvent(new PointerEvent('pointercancel', { pointerId: e.pointerId, pointerType: 'mouse', bubbles: true })); slid = true; s.snap = s.l.style.scrollSnapType; s.l.style.scrollSnapType = 'none'; s.at = performance.now(); }
  if (!s.l.isConnected) s.l = rollOf(document.elementFromPoint(e.clientX, e.clientY), s.side) || s.l; // the screen was drawn again meanwhile
  const d = (s.side ? s.x - e.clientX : s.y - e.clientY) / APP.zoom, now = performance.now(); s.x = e.clientX; s.y = e.clientY; s.v = s.v * .5 + d / Math.max(4, now - s.at) * .5; s.at = now; s.l[s.side ? 'scrollLeft' : 'scrollTop'] += d; e.stopPropagation();
}, true);
addEventListener('pointerup', e => { const s = slide; if (!s?.l || s.id !== e.pointerId) { slide = null; return; } s.done = 1; setTimeout(() => slid = false, 60); let t = performance.now(), v = calm || t - s.at > 80 ? 0 : s.v; const go = () => { const n = performance.now(), dt = Math.min(40, n - t); t = n; if (Math.abs(v) < .03 || !s.l.isConnected) { s.l.style.scrollSnapType = s.snap; return; } s.l[s.side ? 'scrollLeft' : 'scrollTop'] += v * dt; v *= Math.exp(-dt * .005); s.glide = requestAnimationFrame(go); }; go(); }, true);
addEventListener('click', e => { if (slid) { slid = false; e.stopPropagation(); e.preventDefault(); } }, true); addEventListener('dragstart', e => e.preventDefault());
/* the right or middle button moves the room, whatever tool is chosen: two fingers do that on a phone */
let shove = null; $('view').addEventListener('mousedown', e => { if (e.button) { e.preventDefault(); shove = [e.clientX, e.clientY]; } }); addEventListener('mousemove', e => { if (!shove) return; if (!(e.buttons & 6)) { shove = null; return; } APP.cur?.pinch?.(1, e.clientX - shove[0], e.clientY - shove[1]); shove = [e.clientX, e.clientY]; }); $('view').addEventListener('contextmenu', e => e.preventDefault());

/* ---------- a double tap or a pinch never zooms the page itself. touch-action in the css does most of it, this is for older iPhones ---------- */
for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); let tapT = 0; document.addEventListener('touchend', e => { const t = e.timeStamp, twice = t - tapT < 350; tapT = t; if (twice && e.cancelable && !e.target.closest?.('button,a,label,' + STEADY)) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (asked) { if (asked.shut) closeAsk(); } else APP.cur?.escape?.(); } else APP.cur?.key?.(e, 1); }); addEventListener('keyup', e => APP.cur?.key?.(e, 0));
document.addEventListener('click', e => { if (e.target.closest('button')) sound('tap'); }, true);

/* ---------- the loop ---------- */
let last = 0, tickT = 0;
function loopStep(dt) { APP.T += dt; if (!APP.cur || APP.moving) return; HUNTS.behind(dt); fx2.clearRect(0, 0, view.w, view.h); if (APP.over) APP.over(dt); else APP.cur.frame(dt); if ((tickT += dt) > 5) { tickT = 0; if (G && !APP.cur.still) { advanceTo(Date.now()); dailyXp(G.last); if (!APP.over) APP.cur.tick?.(); } if ((saveT += 5) >= 10) saveGame(); } }
function loop(t) { requestAnimationFrame(loop); if (document.hidden || t - last < 31) return; const dt = Math.min(.1, (t - last) / 1000); last = t; if (HUNTS.late(dt, 20)) return; loopStep(dt); if (HUNTS.missed && !asked && !APP.moving && ['home', 'town'].includes(APP.name)) { HUNTS.missed = 0; if (HUNTS.done) ask({ title: 'The hunt is over', text: 'Your cats came back while you were away.', buttons: [['Later', null, 'alt'], ['See how it went', () => APP.go('huntmenu'), 'rose']] }); } }
setInterval(() => { if (document.hidden && typeof HUNTS === 'object') HUNTS.late(0, 400); }, 1000); // no pictures in a hidden tab, but a timer still runs now and then
