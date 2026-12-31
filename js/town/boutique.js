/* boutique.js: the cat boutique, for everything a cat can put on: accessories and hunt gear. The menu is sorted by the place on the cat.
   A tap on a piece puts it on the cat on the round stand, just to look (tryOn, see wornKeys in sim.js). Nothing is paid until Buy.
   What is on sale is decided by saleNow() in sim.js: six pieces, new at midnight and at noon. */
const DRESS = Object.entries(WEARS).filter(q => q[1].p).map(([id, o]) => ({ id, n: o.n, p: o.p, set: o.set, place: PLACES[o.k] })).sort((a, b) => a.p - b.p);
const DRESS_TALK = {
  'On sale': 'Six pieces for less. At noon and at midnight I pick new ones!', Sets: 'Made to go together. You can buy each piece by itself.', All: 'Tap a piece, and your cat tries it on. Looking is free!', Head: 'Hats, crowns and one pair of headphones.', Face: 'Glasses. They never stay straight on a cat, but we try.', Neck: 'Collars and charms. A cat can wear one of each.', Back: 'Bags, wings and capes. One at a time, please.', Paws: 'Mittens, boots and warmers. Every cat walks funny in them at first.', Tail: 'Ribbons for the tail. It gets the last word, after all.', Body: 'Onesies and coats. A onesie covers neck, back and paws. A raincoat leaves the paws free.',
  gear: 'Claws, vest, charm and boots, for the hunt. Four Rare pieces a day, one for each slot.', Claws: 'Claws are mostly for attack.', Vest: 'A vest is mostly for HP.', Charm: 'A charm is mostly for the skill.', Boots: 'Boots are mostly for speed.'
};
ROOMS.boutique = {
  name: 'Cat boutique', icon: 'boutique', hint: '“Come in! Your cat may try on anything.”', size: { side: 2.75, back: -3.2, front: 3.6 }, wall: 4.7,
  cats: () => DRESSING.all().slice(0, 1),
  build(k, arg) {
    const { T } = k, wine = 0xa63d5c, rose = 0xe9a9b4, cream = 0xfaf0e2, oak = 0xb98a5c, game = k.game;
    k.shell({ a: 0xf3d3d3, b: 0xf7dfdc, stripes: 18, low: 1.1, wains: wine, trim: cream, mat: wine, floor: { wood: 1, gap: 0x9c7350, c: [0xd9b58a, 0xcfa878, 0xe0bf97] } });
    // the bow from the sign outside, with a gold line above and below
    T.box(2.1, 1.0, .1, cream, 0, 3.35, BACK + .1, NC); for (const y of [3.42, 4.22]) T.box(1.9, .05, .12, GOLD, 0, y, BACK + .11, NC); for (const q of [-1, 1]) T.cut([[0, 0], [q * .62, .3], [q * .62, -.3]], .1, RED, 0, 3.86, BACK + .15, NC); T.box(.2, .26, .14, 0xc23a50, 0, 3.73, BACK + .17, NC);
    k.window(-2.05, 2.0, .8, 1.2, cream, cream); k.pot(-2.35, 2.9, wine, LEAF, 1.1); k.pot(2.35, 2.9, wine, LEAF, 1.1);
    for (const x of [-1.1, 1.1]) { T.cyl(.015, .015, 1.2, INKY, x, 4.0, BACK + 1.4, NC); T.cyl(.08, .26, .24, GOLD, x, 3.8, BACK + 1.4, NC); }
    // hats on the wall shelf
    k.thing('hats', { x: 0, y: 1.72, z: BACK + .3, w: 1.9, h: 1, label: 'Hat shelf: things for the head', tap: () => open('Head') }, B => {
      B.box(2, .08, .44, oak, 0, 0, 0); for (const q of [-.8, .8]) B.box(.07, .22, .3, oak, q, -.2, 0, NC); const stand = (x, h = .22) => { B.cyl(.1, .12, .05, WHITE, x, .08, 0); B.cyl(.03, .03, h, WHITE, x, .1, 0); };
      stand(-.72); B.cyl(.24, .3, .05, 0xf0cf6a, -.72, .32, 0); B.cyl(.15, .17, .17, 0xf0cf6a, -.72, .36, 0); B.cyl(.172, .178, .05, RED, -.72, .37, 0);
      stand(-.02); B.cyl(.32, .32, .04, 0x4a3b66, -.02, .32, 0); B.put(new THREE.ConeGeometry(.2, .52, 12), 0x4a3b66, -.02, .6, 0); B.cyl(.185, .2, .06, 0xf09a4c, -.02, .37, 0);
      stand(.68); B.cyl(.2, .19, .1, GOLD, .68, .32, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; B.put(new THREE.ConeGeometry(.055, .16, 5), GOLD, .68 + Math.sin(a) * .16, .48, Math.cos(a) * .16); } B.ball(.045, RED, .68, .38, .2, NC); });
    // the rail with coats and onesies, on the right
    k.thing('rail', { x: 1.98, z: -2.2, w: 1.4, h: 2.1, label: 'Clothes rail: things for the body', tap: () => open('Body') }, B => {
      for (const q of [-.6, .6]) { B.box(.07, 1.95, .07, GOLD, q, 0, 0); B.box(.09, .07, .6, GOLD, q, 0, 0); } B.box(1.3, .07, .07, GOLD, 0, 1.92, 0);
      [[0xf2c53d, -.42], [0xf6f3ee, -.14], [0x86a95e, .14], [0xb3263f, .42]].forEach(([c, x], i) => { B.box(.03, .16, .03, INKY, x, 1.78, 0, NC); B.box(.2, .74, .46, c, x, 1.02, 0); B.box(.2, .3, .13, c, x, .82, -.17); B.box(.2, .3, .13, c, x, .82, .17); B.ball(.13, c, x, 1.8, 0); if (i === 3) B.box(.22, .08, .5, WHITE, x, 1.02, 0, NC); }); });
    // the chest with hunt gear, on the left
    k.thing('gear', { x: -2.02, z: -1.9, w: 1.2, h: 1.3, label: 'Hunt gear', tap: () => open('gear') }, B => { B.box(1.1, .92, .66, 0x4a5f7c, 0, 0, 0); B.box(1.18, .09, .74, oak, 0, .92, 0); for (const y of [.12, .5]) { B.box(.98, .32, .04, 0x5d7698, 0, y, .33, NC); B.box(.24, .06, .05, GOLD, 0, y + .14, .36, NC); } B.cyl(.12, .16, .06, GOLD, -.26, 1.01, 0); B.cut([[-.17, 0], [.17, 0], [.2, .34], [0, .27], [-.2, .34]], .12, 0x8b5a3c, -.26, 1.06, -.06); for (const q of [-.12, 0, .12]) B.put(new THREE.ConeGeometry(.045, .26, 6), STEEL, .26 + q, 1.14, 0, { rx: .3 }); B.box(.4, .08, .2, 0x6b4530, .26, 1.01, 0); });
    k.thing('counter', { x: -1.15, z: -.55, w: 1.9, h: 1, label: 'Counter: see everything for sale', tap: () => open() }, B => { B.box(1.8, .98, .7, wine, 0, 0, 0); for (let i = 0; i < 3; i++) B.box(.46, .6, .04, 0xbb5672, -.56 + i * .56, .18, .35, NC); B.box(1.94, .12, .86, oak, 0, .98, 0); B.box(.42, .3, .3, cream, .55, 1.1, 0); B.box(.07, .32, .32, RED, .55, 1.1, 0, NC); B.box(.44, .32, .07, RED, .55, 1.1, 0, NC); B.ball(.08, RED, .48, 1.46, 0); B.ball(.08, RED, .62, 1.46, 0); });
    const keeper = k.person('keeper', { x: -1.2, z: -1.4, k: 1.06, w: 1.5, h: 2.9, max: 62, top: 0x6f4a86, apron: cream, hair: 0x3a2a34, style: 'bun', skin: 0xf0c8a4, label: 'Tailor: see everything for sale', reach: [-.7, -.7], bend: [-.7, -.7], tap: () => open() });
    // the sale stand by the door
    k.thing('sale', { x: 1.98, z: .6, w: 1.1, h: 1.6, label: 'Sale stand: six pieces for less', tap: () => open('On sale') }, B => { B.box(.94, .5, .6, WHITE, 0, .1, 0); B.box(1, .08, .66, RED, 0, .56, 0); for (const q of [-.36, .36]) B.box(.09, .12, .5, RED, q, 0, 0, NC); [[0x5aa39b, -.28], [GOLD, 0], [0x8d74a8, .28]].forEach(([c, x], i) => { B.ball(.17, c, x, .7, i % 2 ? .08 : -.04); B.ball(.1, mixCol(c, 0xffffff, .3), x + .06, .82, .06); }); B.box(.07, .9, .07, oak, 0, .6, -.24); B.box(.86, .42, .07, RED, 0, 1.3, -.2); B.cyl(.09, .09, .09, WHITE, -.2, 1.55, -.16, { ...NC, rx: Math.PI / 2 }); B.cyl(.09, .09, .09, WHITE, .2, 1.42, -.16, { ...NC, rx: Math.PI / 2 }); B.box(.07, .36, .09, WHITE, 0, 1.33, -.16, { ...NC, rz: -.6 }); });
    // the round stand where a cat tries things on, and the mirror behind it
    const PX = .75, PZ = 1.15; T.cyl(.92, .98, .16, cream, PX, 0, PZ, { seg: 34 }); T.cyl(.84, .84, .19, wine, PX, 0, PZ, { cast: false, seg: 34 }); T.cyl(.7, .7, .2, rose, PX, 0, PZ, { cast: false, seg: 34 });
    T.box(.86, 1.9, .1, GOLD, .75, .04, -1.0, { rx: -.06 }); T.box(.7, 1.74, .12, 0xcfe6ee, .75, .12, -.99, { rx: -.06, cast: false }); T.box(.09, 1.1, .13, 0xe8f5f8, .6, .5, -.98, { rx: -.06, rz: -.3, cast: false });

    /* the cat on the stand is a copy, so nothing it tries on is its own */
    let kind = 'All', gear = false, sel = null, tries = [], who = null, model = null, bought = null;
    const place = g => PLACES[WEARS[g].k], FACE = { Head: .1, Face: .05, Neck: .15, Back: 1.9, Paws: .5, Tail: 2.3, Body: 1.1 };
    function stand(c) {
      if (model) { model.show = model.on = false; dropRig(model.save); k.cats.splice(k.cats.indexOf(model), 1); k.things.splice(k.things.indexOf(model), 1); model = null; } who = c; if (!c) return;
      model = k.cat({ ...c, tryOn: [] }, { x: PX, y: .2, z: PZ, k: 1, yaw: .2, max: 82, w: 1.3, h: 1.5, pose: 'stand', label: `${numbered(c)}: try things on`, tap: () => open() }); tries = wornKeys(c); fit();
    }
    const fit = () => { if (model) { model.save.tryOn = tries; wearNow(model.rig, model.save); } };
    this.wipe = () => { if (model) dropRig(model.save); model = null; }; stand((arg?.cat && DRESSING.all().includes(arg.cat) ? arg.cat : DRESSING.all()[0]) || null);
    k.tick((dt, t) => { if (!model) return; const to = (sel && !gear ? FACE[sel.place] : .2) + (calm ? 0 : Math.sin(t * .7) * (sel ? .5 : .25)); model.yaw = calm ? to : lerp(model.yaw, to, 1 - Math.exp(-dt * 5)); });
    const nextCat = async () => { const l = DRESSING.all(), c = l[(l.indexOf(who) + 1) % l.length]; await needCats([c]); if (!card.isConnected) return; const keep = sel; stand(c); if (keep && !gear) tries = tryKeys(tries, keep.id); fit(); draw(); };

    let card = null, draw = () => {};
    const GEARS = GEAR_SLOTS.map(s => s.n), TABS = ['On sale', 'Sets', 'All', 'Head', 'Face', 'Neck', 'Back', 'Paws', 'Tail', 'Body'], gears = () => gearStock(G.last).map(g => ({ id: 'gear' + g.slot, n: gearName(g), p: GEAR_PRICE, gear: g, place: GEAR_SLOTS[g.slot].n }));
    function open(t) {
      if (t === 'gear' || GEARS.includes(t)) { gear = true; kind = t === 'gear' ? 'All' : t; } else if (t) { gear = false; kind = TABS.includes(t) ? t : 'All'; }
      const fresh = new Set(DRESS.filter(g => G.seen[g.id] === undefined && Object.keys(G.seen).length)); for (const g of DRESS) G.seen[g.id] = 1; sel = bought = null;
      game.menu(model || keeper, e => {
        card = e; const head = el('header'), halves = el('div', 'pickrow halves'), tabs = el('div', 'tabs'), list = el('div', 'rlist'), foot = el('div', 'buyfoot'); head.append(el('h2', '', 'Cat boutique'), el('button', 'close', 'Close', game.unlook)); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Categories');
        for (const [n, i, on] of [['Accessories', 'hat', false], ['Hunt gear', 'gclaws', true]]) halves.append(el('button', '', art(i) + n, () => { gear = on; kind = 'All'; sel = bought = null; list.scrollTop = 0; draw(); })); card.append(head, halves, tabs, list, foot); let shown = '';
        const tile = (g, off) => {
          const on = sel?.id === g.id, p = g.gear ? g.p : priceNow(g.id, G.last), less = p < g.p, have = g.gear ? 0 : G.wears.filter(w => w.key === g.id).length, b = el('button', 'good dress', `${g.gear ? GEARUI.pieceArt(g.gear) : pic('wear', g.id)}<span>${g.n}</span>${g.gear ? `<small>${GEARUI.text(g.gear)}</small>` : have ? `<small>You have ${have}</small>` : ''}<b>${less ? `<s>${money(g.p)}</s>` : ''}${gold(p)}</b>${less ? `<i class="saleoff">-${off[g.id]}%</i>` : ''}${!on && fresh.has(g) ? '<i class="fresh">New</i>' : ''}`, () => pick(g));
          if (g.gear) b.className += ' g' + g.gear.grade; b.setAttribute('aria-pressed', !!on); b.setAttribute('aria-label', `${g.n}, ${g.place}, ${less ? `on sale, ${p} gold instead of ${g.p}` : p + ' gold'}`); return b;
        };
        const pick = g => { bought = null; if (sel?.id === g.id) { if (!g.gear) tries = who ? tries.filter(q => q !== g.id) : []; sel = null; } else { sel = g; if (!g.gear) tries = tryKeys(tries, g.id); sound('pat'); } fit(); draw(); };
        const group = (n, l, off, extra) => { const h = el('h3', 'part', `${PLACE_ART[n] ? art(PLACE_ART[n]) : ''}${n}`); if (extra) h.append(extra); const g = el('div', 'goods'); g.append(...l.map(q => tile(q, off))); return [h, g]; };
        draw = said => {
          const sale = saleNow(G.last), off = sale.off, show = sel && !sel.gear || bought && !bought.gear; [...halves.children].forEach((b, i) => b.setAttribute('aria-pressed', !!i === gear)); if (shown !== '' + gear) { shown = '' + gear; tabs.replaceChildren(...(gear ? ['All', ...GEARS] : TABS).map(n => { const b = el('button', n === 'On sale' ? 'onsale' : '', n === 'On sale' ? art('star') + n : n, () => { kind = n; sel = bought = null; list.scrollTop = 0; draw(); }); b.dataset.k = n; return b; })); }
          /* the tailor talks until a piece is tried on, and then the cat is in the picture */
          if (show && model && !said) game.talk(''); else game.talk(said || (sel?.gear ? `${GEARUI.text(sel.gear)} while hunting.` : DRESS_TALK[gear && kind === 'All' ? 'gear' : kind]), keeper);
          for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.k === kind); const at = tabs.querySelector('[aria-pressed=true]'); if (at) tabs.scrollLeft = at.offsetLeft - tabs.offsetWidth / 2 + at.offsetWidth / 2;
          const top = list.scrollTop, out = [];
          if (gear) { const l = gears(), mine = G.gear.filter(g => !g.grade && !g.on); q = l.filter(g => kind === 'All' || g.place === kind), best = kind !== 'All' && G.gear.filter(g => GEAR_SLOTS[g.slot].n === kind).sort(byBest)[0]; if (q.length) { const d = el('div', 'goods bygear'); d.append(...q.map(g => tile(g, {}))); out.push(d); } if (q.length < (kind === 'All' ? 4 : 1)) out.push(el('p', 'soft fact', 'Sold. New ones come at midnight.')); if (best) out.push(el('p', 'soft fact', `The best you have: ${gearName(best)}, ${GEARUI.text(best)}.`));
            if (mine.length) out.push(el('button', 'btn alt', `Sell ${mine.length} spare Common ${mine.length === 1 ? 'piece' : 'pieces'} ${gold(mine.length * GRADES[0].sell)}`, () => { sellGear(mine); game.gold(); sound('coin'); draw(); })); }
          else if (kind === 'On sale') { const d = el('div', 'goods'); d.append(...sale.l.map(id => tile(DRESS.find(g => g.id === id), off))); out.push(el('p', 'soft fact salefact', `${art('clock')}<span>New pieces in <b>${saleLeft(G.last)}</b></span>`), d); }
          else if (kind === 'Sets') for (const n of new Set(DRESS.filter(g => g.set).map(g => g.set))) { const l = DRESS.filter(g => g.set === n); out.push(...group(n, l, off, model && el('button', 'btn alt', 'Try all on', () => { bought = null; sel = l[l.length - 1]; for (const g of l) tries = tryKeys(tries, g.id); sound('pat'); fit(); draw(); }))); }
          else for (const p of kind === 'All' ? TABS.slice(3) : [kind]) out.push(...group(p, DRESS.filter(g => g.place === p), off));
          list.replaceChildren(...out); list.scrollTop = top; foot.hidden = !sel && !bought; foot.replaceChildren(); const pay = el('div', 'pay');
          if (sel || bought) { const g = sel || bought, on = who && !g.gear && el('div', 'trying', `<span>${esc(numbered(who))} tries it on</span>`); if (on && sel) { if (DRESSING.all().length > 1) on.append(el('button', 'btn alt', 'Other cat', nextCat)); on.append(el('button', 'btn alt', 'Take off', () => { sel = null; tries = wornKeys(who); fit(); draw(); })); foot.append(on); } }
          if (sel) { const p = sel.gear ? sel.p : priceNow(sel.id, G.last), short = p - G.gold, b = el('button', 'btn rose', short > 0 ? `${money(short)}g short` : `Buy ${gold(p)}`, buy); b.disabled = short > 0; pay.append(b); foot.append(pay); }
          else if (bought) { foot.append(el('p', 'soft', bought.on ? `${esc(numbered(who))} wears it now. What a sight!` : bought.gear ? `Yours now: ${bought.n}. Look in your storage.` : `Yours now: ${bought.n}. Look in the Wardrobe.`)); if (who && !bought.gear && !bought.on) pay.append(el('button', 'btn rose', `Put it on ${esc(numbered(who))}`, () => { putOn(who, G.wears.find(w => w.id === bought.w)); sound('happy'); saveGame(); tries = wornKeys(who); fit(); for (let i = 0; i < 5; i++) game.fx('heart', model); bought.on = 1; draw(); })); if (pay.children.length) foot.append(pay); }
          dressArt(card); drawPics(card); list.querySelector('.good[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
        }; draw();
      });
    }
    function buy() { const g = sel; if (!g || !game.pay(g.gear ? g.p : priceNow(g.id, G.last))) return; sel = null; bought = { ...g }; if (g.gear) { G.gearStock = G.gearStock.filter(q => q !== g.gear); addGear(g.gear); } else bought.w = addWear(g.id).id; saveGame(); game.coin(g.gear || !model ? keeper : model); draw(); }
    this.enter = a => { game.mode({ button: 'Browse the boutique', wide: 1, go: () => open() }); if (a?.kind) open(a.kind); };
  },
  leave() { this.wipe?.(); }
};
/* the cats that can come along to the shop */
const DRESSING = { all: () => G.cats.filter(c => !onHunt(c) && !c.stay) };
