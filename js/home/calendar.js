/* calendar.js: the paper calendar on the wall, and the card with its 28 days. One of the cats presses the stamp. The rules and prizes are in core/daily.js. */
ART.stamp = ART.paw.map(r => r.replaceAll('k', 'r')); ART.coinbag = ['...kk.kk...', '...kyyyk...', '....kyk....', '...kyyyk...', '..kyyyyyk..', '.kywwyyyyk.', '.kywyyyyyk.', 'kyyyyyyyyyk', 'kyyyyyyyyyk', '.kkkkkkkkk.'];
ART.catarm = ['....kkk....', '.kkkwwwkkk.', 'kwwkwwwkwwk', 'kwwkwwwkwwk', 'kwwwwwwwwwk', 'kwwwwwwwwwk', 'kwwwwwwwwwk', ...Array(56).fill('.kwwwwwwwk.')];
const CALENDAR = (() => {
  const TOP = ['#d9405a', '#8a5a3c', '#4c4279'], goods = k => FOODS[k] || DRINKS[k] || TREATS[k] || EXTRAS[k] || CARE[k] || TOYS[k];
  const nameOf = p => p.k === 'gold' ? `${p.n} gold` : p.k === 'turn' ? p.n > 1 ? `${p.n} gacha tickets` : 'A gacha ticket' : `${p.n > 1 ? p.n + ' × ' : ''}${p.wear ? WEARS[p.k].n : PIECES_FOR_CATS[p.k] ? FURN[p.k].n : goods(p.k).n}`;
  const whereIs = p => p.k === 'gold' ? '' : p.k === 'turn' ? 'It is good for one capsule at the arcade in town.' : p.wear ? 'It is in the wardrobe.' : PIECES_FOR_CATS[p.k] ? 'It is in the box at your door.' : TOYS[p.k] ? 'Find it under Play.' : p.n > 1 ? 'They are in your bag.' : 'It is in your bag.';
  const picOf = p => p.k === 'gold' ? art(p.n > 100 ? 'coinbag' : 'coin') : p.k === 'turn' ? art('ticket') : p.wear ? pic('wear', p.k) : PIECES_FOR_CATS[p.k] ? pic('thing', p.k) : art(goods(p.k).art), ready = () => calendarNow(Date.now()).ready;
  /* who presses the stamp today, and the colour of that paw */
  const helper = () => { const l = homeCats().filter(c => !c.stay && !onHunt(c)); return l.length ? oneOf(l, Math.random) : null; }, hex = n => '#' + n.toString(16).padStart(6, '0'), pawOf = c => hex(!c || c.coat.white ? 0xfbf2e4 : FURS[c.coat.fur]?.[1] ?? 0xe8d0ac);
  let busy = false;
  function open(redraw = () => APP.name === 'home' && HOME.ui()) {
    const v = calendarNow(Date.now()), C = CARDS[v.card]; G.calendar.seen = dayKey(Date.now()); busy = false;
    const cell = i => { const p = dayPrize(v, i), done = i < v.day, now = i === v.day && v.ready, more = p.k === 'gold' || p.n > 1; return `<button type="button" class="day${done ? ' done' : now ? ' now' : ''}${i % 7 === 6 ? ' best' : ''}" data-day="${i}" aria-label="Day ${i + 1}: ${nameOf(p)}${done ? ', stamped' : now ? ', today' : ''}"><b>${i + 1}</b>${picOf(p)}${more ? `<i>${p.k === 'gold' ? p.n : '×' + p.n}</i>` : ''}${done ? art('stamp', 'big mark') : ''}</button>`; };
    const next = v.day < CARD_DAYS ? dayPrize(v, v.day) : null, line = v.ready ? `Today: ${nameOf(next)}.` : next ? `Tomorrow: ${nameOf(next)}.` : 'This card is full! A new one goes up tomorrow.';
    const b = ask({ title: C.n, cls: 'cal', html: `<p class="soft">Card ${v.card + 1} of ${CARDS.length}, ${v.day} of ${CARD_DAYS} days stamped</p><div class="days">${Array.from({ length: CARD_DAYS }, (_, i) => cell(i)).join('')}</div><p class="which" role="status">${line}</p><div class="askrow"><button type="button" class="btn alt" data-x>${v.ready ? 'Later' : 'Close'}</button>${v.ready ? `<button type="button" class="btn rose" data-stamp>Stamp day ${v.day + 1}</button>` : ''}</div>`, buttons: [] });
    b.style.setProperty('--top', TOP[v.card]); const say = t => b.querySelector('.which').textContent = t; b.querySelector('[data-stamp]')?.focus({ preventScroll: true });
    b.onclick = e => { const x = e.target.closest('button'); if (!x || busy) return; if (x.dataset.x != null) { closeAsk(); return redraw?.(); } if (x.dataset.stamp != null) return press(b, v, say, redraw); if (x.dataset.day != null) { const i = +x.dataset.day; if (i === v.day && v.ready) return press(b, v, say, redraw); say(`Day ${i + 1}: ${nameOf(dayPrize(v, i))}${i < v.day ? ', stamped' : ''}.`); } };
  }
  /* the prize is given at once, the paw only shows it. Closing the game in the middle loses nothing */
  async function press(b, v, say, redraw) {
    const got = stampDay(Date.now()); if (!got) return open(redraw); busy = true; asked.shut = false; saveGame(); H.paintCalendar(); redraw?.(); b.querySelectorAll('.askrow button').forEach(q => q.disabled = true);
    const c = helper(), day = b.querySelector(`[data-day="${v.day}"]`), cv = el('canvas', 'arm'), w = artWide('catarm'), wait = ms => new Promise(r => setTimeout(r, ms)); day.scrollIntoView({ block: 'nearest' }); cv.width = w; cv.height = ART.catarm.length; paint(cv.getContext('2d'), 'catarm', 0, 0, pawOf(c)); const grid = b.querySelector('.days'); cv.style.left = day.offsetLeft + day.offsetWidth / 2 + 'px'; cv.style.top = day.offsetTop + day.offsetHeight / 2 + 'px'; grid.append(cv);
    if (!calm) { cv.animate([{ transform: 'translate(-50%,300px)' }, { transform: 'translate(-50%,-34px)', offset: .62 }, { transform: 'translate(-50%,-34px)', offset: .74 }, { transform: 'translate(-50%,-14px)' }], { duration: 620, easing: 'ease-out', fill: 'forwards' }); await wait(610); } else cv.remove();
    if (!day.isConnected) return; sound('thud'); day.classList.remove('now'); day.classList.add('done'); day.insertAdjacentHTML('beforeend', art('stamp', 'big mark')); dressArt(day); if (!calm) { day.lastElementChild.classList.add('fresh'); await wait(240); cv.animate([{ transform: 'translate(-50%,-14px)' }, { transform: 'translate(-50%,300px)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); await wait(390); cv.remove(); }
    if (!day.isConnected) return; const big = got.wear || PIECES_FOR_CATS[got.k] || got.k === 'turn'; sound(got.k === 'gold' ? 'coin' : 'happy'); if (big) sound('win'); say(`${c ? catName(c) + ' stamps' : 'You stamp'} day ${got.day}. You get: ${nameOf(got)}. ${whereIs(got)}`); b.querySelector('p.soft').textContent = `Card ${v.card + 1} of ${CARDS.length}, ${got.day} of ${CARD_DAYS} days stamped`;
    const row = b.querySelector('.askrow'), k = el('button', 'btn rose', got.day === CARD_DAYS ? 'The card is full!' : 'See you tomorrow'); k.dataset.x = ''; row.replaceChildren(k); k.focus({ preventScroll: true }); busy = false; asked.shut = true;
  }
  /* once a day it opens by itself */
  const due = () => ready() && G.calendar.seen !== dayKey(Date.now());
  /* on the wall: the colour of the card on top, and a little square for each day */
  function draw(B, x, z) {
    showRibbons(B, x, z); const v = calendarNow(Date.now()), y = 1.38, W = .7, HH = .92, box = (w, h, d, c, dx, dy, out) => B.box(w, h, d, c, x + dx, y + dy, z + out, { cast: false }); box(.05, .06, .05, 0x5a3a30, 0, HH + .05, .02); box(W + .05, HH + .05, .03, 0x7a4a34, 0, -.025, .015); box(W, HH, .04, 0xfbf2e4, 0, 0, .02); box(W, .24, .05, parseInt(TOP[v.card].slice(1), 16), 0, HH - .24, .025); for (const q of [-.2, 0, .2]) box(.04, .08, .06, 0xd9dcea, q, HH - .03, .03);
    for (let i = 0; i < CARD_DAYS; i++) box(.066, .1, .05, i < v.day ? 0xe4576b : i === v.day && v.ready ? 0xf0c25a : 0xe3d3c0, (i % 7 - 3) * .092, .5 - Math.floor(i / 7) * .15, .027);
  }
  return { open, due, ready, draw, nameOf };
})();
