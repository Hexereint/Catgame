/* The vet: white and teal with a red cross, as on the street.
   One cat was hurt in a fight and one is ill from neglect. Each needs a different thing in the room. */
ROOMS.vet = {
  name: 'Vet', icon: 'vet', cats: () => VET.guests(), hint: () => VET.sick().length ? 'Tap a cat to see what is wrong.' : 'Everybody is healthy. The vet is bored.',
  build(k) {
    const { T } = k, t = 0x5aa39b, tl = 0x86c2ba, td = 0x3f7f7a, cross = 0xe0483f, white = 0xf6f1e8; 
    k.shell({ a: 0xf3eee7, wains: t, low: 1.15, trim: white, mat: td, floor: { gap: 0xb4c4c0, c: [0xe6ebe6, 0xcfdcd8], check: 1, n: 7 } });
    T.box(4.2, .07, .08, tl, 0, 3.72, BACK + .04, NC);
    // window, clinic sign and a chart of a paw
    k.window(.05, 1.95, 1.05, 1.15, white, t);
    T.box(.62, .62, .1, 0xffffff, .05, 3.62, BACK + .1, NC); T.box(.16, .46, .14, cross, .05, 3.7, BACK + .1, NC); T.box(.46, .16, .14, cross, .05, 3.85, BACK + .1, NC);
    // sink and drawers along the back wall
    T.box(1.35, .95, .75, white, .1, 0, BACK + .42); T.box(1.42, .08, .82, STEEL, .1, .95, BACK + .42); for (const q of [-.33, .33]) { T.box(.58, .36, .04, tl, .1 + q, .5, BACK + .8, NC); T.box(.58, .34, .04, tl, .1 + q, .1, BACK + .8, NC); for (const y of [.66, .26]) T.box(.18, .04, .05, IRON, .1 + q, y, BACK + .83, NC); }
    T.box(.55, .03, .4, 0x9fb0b4, -.12, 1.02, BACK + .45, NC); T.cyl(.03, .03, .36, IRON, -.12, 1.0, BACK + .2, NC); T.box(.05, .05, .24, IRON, -.12, 1.34, BACK + .3, NC); T.cyl(.07, .07, .2, RED, .32, 1.03, BACK + .4); T.cyl(.08, .08, .24, 0x9fdcf2, .56, 1.03, BACK + .34);
    k.pot(-1.75, -1.75, t, LEAF, 1.05); 

    // light box with a picture of a paw
    let lit = true; const film = flat(0x2f4a66), bone = flat(0xdff2f6);
    k.thing('xray', { x: 1.4, y: 2.0, z: BACK + .1, w: 1, h: 1.35, label: 'Light box', tap() { lit = !lit; repaint(film, lit ? 0x2f4a66 : 0x59636e); repaint(bone, lit ? 0xdff2f6 : 0x77828c); k.game.say(lit ? 'Somebody’s paw. Nothing is broken.' : 'Light off.'); } }, B => {
      B.box(1.06, 1.36, .1, STEEL, 0, 0, 0); B.box(.9, 1.2, .12, film, 0, .08, .01, NC); const b = (w, h, x, y, r = 0) => B.box(w, h, .14, bone, x, y, .015, { cast: false, rz: r });
      b(.09, .42, -.07, .16); b(.09, .42, .07, .16); b(.36, .1, 0, .56); [[-.26, .68, .3], [-.09, .76, .1], [.09, .76, -.1], [.26, .68, -.3]].forEach(([x, y, r]) => { b(.08, .2, x, y - .02, r); b(.08, .13, x * 1.16, y + .24, r); });
    });
    // medicine cabinet
    const medicine = k.thing('medicine', { x: -1.42, y: 0, z: BACK + .4, w: 1.1, h: 3, label: 'Medicine cabinet', tap: () => k.game.say('Medicine for ill cats. It tastes awful, and it works.') }, B => {
      B.box(1.1, 1.0, .66, white, 0, 0, 0); for (const q of [-.26, .26]) { B.box(.47, .8, .05, tl, q, .1, .32, NC); B.box(.05, .2, .06, IRON, q * .35, .42, .35, NC); }
      B.box(1.1, 1.85, .5, white, 0, 1.0, -.06); B.box(.92, 1.6, .06, 0xb7d3d6, 0, 1.12, .19, NC);
      [[.0, [[RED, .3, -.33], [WHITE, .24, -.12], [GOLD, .32, .1], [0x4c80a0, .26, .32]]], [.54, [[0x8d74a8, .26, -.32], [0x79ad6c, .32, -.08], [WHITE, .22, .14], [RED, .28, .34]]], [1.06, [[0x4c80a0, .3, -.3], [GOLD, .24, -.02], [0x79ad6c, .3, .28]]]].forEach(([y, set]) => { B.box(.92, .05, .16, STEEL, 0, 1.1 + y, .24, NC); for (const [c, h, x] of set) { B.cyl(.085, .085, h, c, x, 1.15 + y, .27, NC); B.box(.12, .08, .04, 0xffffff, x, 1.15 + y + h * .3, .35, NC); B.cyl(.05, .05, .07, INKY, x, 1.15 + y + h, .27, NC); } });
      B.box(.05, 1.6, .08, white, 0, 1.12, .36, NC); B.box(1.2, .12, .6, t, 0, 2.85, -.04); B.box(.1, .3, .05, cross, 0, 2.98, .1, NC); B.box(.3, .1, .05, cross, 0, 3.08, .1, NC);
    });
    // examination table
    k.thing('table', { x: -.2, z: -1.35, w: 1.9, h: 1, label: 'Examination table', tap: () => k.game.say('The examination table. Cats do not like it.') }, B => { B.box(2, .1, .95, 0xdfe5e6, 0, .92, 0); B.box(1.84, .06, .8, tl, 0, 1.0, 0, NC); B.box(.5, .8, .5, t, 0, .1, 0); B.box(1.1, .12, .75, td, 0, 0, 0); B.box(.34, .1, .04, white, 0, .55, .26, NC); });
    // first-aid trolley
    const aid = k.thing('aid', { x: 1.5, z: -1.1, w: 1, h: 1.55, label: 'First-aid trolley', tap: () => k.game.say('Bandages, plasters and a very small cone.') }, B => {
      for (const x of [-.42, .42]) for (const z of [-.28, .28]) { B.box(.06, 1.0, .06, STEEL, x, .1, z); B.ball(.07, IRON, x, .07, z); } for (const y of [.28, .98]) B.box(.96, .07, .68, 0xdfe5e6, 0, y, 0);
      B.box(.6, .42, .36, cross, -.12, 1.05, -.06); B.box(.24, .06, .1, INKY, -.12, 1.47, -.06); B.box(.1, .28, .05, 0xffffff, -.12, 1.12, .13, NC); B.box(.28, .1, .05, 0xffffff, -.12, 1.21, .13, NC); B.cyl(.13, .13, .2, 0xffffff, .33, 1.05, .1); B.cyl(.05, .05, .02, 0xb9a99a, .33, 1.25, .1, NC); for (const [x, c] of [[-.25, 0xffffff], [0, tl], [.25, 0xffffff]]) B.cyl(.12, .12, .22, c, x, .35, .08);
    });
    // recovery basket and drip
    T.cyl(.84, .88, .1, td, -1.08, 0, 1.55, { seg: 26 }); T.put(new THREE.TorusGeometry(.74, .15, 8, 26), t, -1.08, .17, 1.55, { rx: Math.PI / 2 }); T.cyl(.66, .66, .05, 0xf6e4cc, -1.08, .08, 1.55, { cast: false, seg: 24 });
    T.cyl(.2, .24, .06, IRON, -1.9, 0, 1.0); T.cyl(.03, .03, 2.1, STEEL, -1.9, 0, 1.0); T.box(.5, .05, .05, STEEL, -1.72, 2.08, 1.0); T.box(.26, .4, .1, 0xcfeaf2, -1.52, 1.62, 1.0); T.box(.26, .2, .11, 0x7fc4dc, -1.52, 1.62, 1.0, NC); T.box(.025, .9, .025, 0x9fc9d6, -1.52, .74, 1.02, NC);
    // waiting bench with a healthy cat, weighing scale, plant
    k.thing('bench', { x: 1.22, z: 2.3, w: 1.5, h: .8, label: 'Waiting bench', tap: () => k.game.say('Your healthy cats wait here.') }, B => { B.box(1.6, .14, .72, tl, 0, .46, 0); B.box(1.6, .6, .12, t, 0, .62, -.36); for (const q of [-.68, .68]) B.box(.1, .46, .56, WHITE, q, 0, 0); });
    T.box(.7, .1, .6, STEEL, .28, 0, .35); T.box(.56, .04, .46, 0x9fb0b4, .28, .1, .35, NC); T.box(.34, .2, .08, white, .28, .02, .67); T.box(.24, .1, .09, 0x9fdcb0, .28, .07, .68, NC);
    k.pot(-1.8, 3.35, t, LEAF, 1.1); k.pot(1.83, 3.75, t, LEAF, .8);

    const vet = k.person('dr', { x: -.55, z: -2.28, coat: 1, top: 0xffffff, sleeve: 0xffffff, hair: 0x4a3328, style: 'bun', skin: 0xd9a47c, legs: t, label: 'Vet', reach: [-.55, -.35], bend: [-.8, -1.2], nod: .16, tap: () => k.game.say(VET.sick().length ? `“Ill is 300g and three hours here. Hurt is 100g and half that.${VET.sick().some(c => c.hooked) ? ' Too much catnip is 200g.' : ''} Tap your cat, and you can pay later.”` : '“Everybody is healthy. Food, water and a brush every day keep it that way.”') });
    const M = (geo, c, x, y, z) => vet.add(vet.body, geo, c, x, y, z); for (const q of [-1, 1]) M(new THREE.BoxGeometry(.05, .5, .05), td, q * .13, 1.55, .285); M(new THREE.BoxGeometry(.3, .05, .05), td, 0, 1.3, .3); M(new THREE.CylinderGeometry(.08, .08, .06, 12), STEEL, .0, 1.2, .33).rotation.x = Math.PI / 2;

    /* the patients: up to one on the table and one in the basket, whoever is staying here, and a visitor on the bench */
    const hurtPose = pose({ ...POSE.sit, fry: .17, frz: .3, neck: -.25, head: -.2, ear: .3 }), [table, basket] = VET.places(), bench = homeCats().find(c => !c.stay && !vetPrice(c) && !onHunt(c));
    const spots = [[table, { x: -.02, y: 1.05, z: -1.3, yaw: .15, pose: table?.hurt ? hurtPose : 'loaf' }], [basket, { x: -.98, y: .12, z: 1.6, yaw: .75, pose: 'loaf', tail: .8, h: 1 }]];
    for (const [c, at] of spots) if (c) { const o = k.cat(c, { ...at, bub: c.stay ? 'clock' : c.ill ? 'medicine' : c.hurt ? 'plaster' : 'nip', label: `${numbered(c)}, ${c.stay ? 'resting' : ailing(c).toLowerCase()}`, tap: () => see(o) }); }
    if (bench) k.cat(bench, { x: 1.2, y: .6, z: 2.36, yaw: -.3, label: numbered(bench) + ', healthy', tap() { k.game.look(this, { title: this.name, sub: 'Healthy', text: 'Nothing wrong here. It only came along to keep the others company.' }); } });
    function see(o) {
      const c = o.save; if (c.stay) return k.game.look(o, { title: o.name, sub: 'Resting', text: `It is doing well, and comes home in ${until(c.stay.to)}.` }); const p = vetPrice(c), short = Math.max(0, p - G.gold);
      k.game.look(o, { title: o.name, sub: c.ill && !c.hooked ? c.caught ? 'Ill from the cafe' : 'Ill from neglect' : ailing(c), text: !c.ill && !c.hurt ? 'It had far too much catnip, and now it wants nothing else. Two quiet hours here, and it is over.' : (c.hooked ? 'It also had far too much catnip. ' : '') + (c.ill ? c.caught ? 'It caught something from a visitor at the cafe. That happens where many people come and go. Medicine puts it right.' : 'It went too long without food, water or brushing. It needs medicine and three hours of rest, and comes home fed.' : 'A sore paw. It needs a bandage and an hour and a half of rest.'), button: { text: c.ill ? 'Give medicine ' : c.hurt ? 'Bandage the paw ' : 'Help it stop ', price: p, go: () => treat(o) }, note: short ? `You are ${money(short)}g short. The vet helps anyway, and the cafe pays the rest back over time.` : '' });
    }
    async function treat(o) {
      const c = o.save, ill = c.ill, paw = c.hurt; if (!toVet(c, G.last)) return; k.game.gold(); k.game.unlook(); o.on = false; (ill ? medicine : aid).hop = 1; sound('coin'); saveGame(); k.game.say(ill ? 'The vet mixes the medicine…' : paw ? 'The vet cleans the paw…' : 'The vet gives it a calm corner…'); vet.busy = true; if (o.z > 0) await k.move(vet, { x: -.35, z: .55 }, 1.1, 0); await k.wait(1.2); vet.busy = false; o.bub = 'clock'; o.on = true; o.pose = o.z > 0 ? 'loaf' : 'sit'; sound('happy'); for (let i = 0; i < 4; i++) k.game.fx('heart', o); k.game.say(`${o.name} rests here now, and is home in ${c.stay ? until(c.stay.to) : 'no time'}.`); if (o.z > 0) await k.move(vet, { x: -.55, z: -2.28 }, 1.1, 0);
    }
    /* more patients than places */
    const rest = VET.sick().filter(c => c !== table && c !== basket); if (rest.length) this.more = rest.length; else this.more = 0;
  },
  enter() { ROOM.game.mode(VET.sick().length > 1 ? { button: `All patients (${VET.sick().length})`, wide: 1, go: () => VET.list() } : null); }
};
const VET = {
  sick: () => G.cats.filter(c => vetPrice(c) && !c.stay && !onHunt(c)), staying: () => G.cats.filter(c => c.stay?.at === 'vet'),
  places() { const l = [...VET.sick(), ...VET.staying()], t = l.find(c => c.hurt && !c.ill) || l[0], b = l.find(c => c !== t); return [t, b]; }, guests() { return [...VET.places(), homeCats().find(c => !c.stay && !vetPrice(c))].filter(Boolean); },
  list() { ask({ title: 'Who needs the vet?', html: `<div class="catlist">${VET.sick().map(c => `<button type="button" data-heal="${c.id}">${pic('cat', c.id)}<span>${esc(numbered(c))}<small>${ailing(c)}, ${money(vetPrice(c))}g</small></span></button>`).join('')}</div>`, buttons: [['Close', null, 'alt']] }).addEventListener('click', e => { const b = e.target.closest('[data-heal]'); if (!b) return; toVet(catBy(+b.dataset.heal), G.last); sound('coin'); closeAsk(); saveGame(); APP.go('room', { id: 'vet' }); }); }
};
