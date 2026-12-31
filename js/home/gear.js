/* gear.js: how hunt gear looks in the menus: one square for each piece, and the card with its lines. The page itself is in wardrobe.js, the rules are in sim.js. */
const GEARUI = (() => {
  const SHORT = { atk: 'Attack', hp: 'HP', skill: 'Skill', hit: 'Speed', charge: 'Charge' }, HELP = { atk: 'All its hits', hp: 'Lasts longer', skill: 'Its skill hits harder', hit: 'Hits more often', charge: 'Its skill is ready sooner' };
  const pieceArt = g => `<span class="gart">${art(GEAR_SLOTS[g.slot].art, 'big')}${g.boss ? `<i class="gboss">${art(BOSS_GEAR[g.boss].art, 'sm')}</i>` : ''}</span>`;
  const lines = (g, names = SHORT) => g.rolls.map(([k, n]) => `<span>${names[k]} <b>+${n}%</b></span>`).join('');
  const text = g => g.rolls.map(([k, n]) => `${SHORT[k]} +${n}%`).join(', '), say = g => `${gearName(g)}: ${g.rolls.map(([k, n]) => `${GEAR_STATS[k]} plus ${n} percent`).join(', ')}`;
  /* a square in the storage. tag: whoever wears it. pick: marked to be sold */
  function tile(g, pick, sells) { const on = g.on && catBy(g.on); return `<button type="button" class="gtile g${g.grade}${pick ? ' picked' : ''}" data-f="${sells ? 'mark' : 'see'}:${g.id}" ${sells ? `aria-pressed="${!!pick}" ${on ? 'disabled' : ''}` : ''} aria-label="${esc(say(g))}${on ? `, worn by ${esc(numbered(on))}` : ''}">${pieceArt(g)}${on ? `<em>${esc(numbered(on))}</em>` : `<small>${lines(g).length ? '+' + gearWorth(g) : ''}</small>`}${pick ? `<i class="gtick">${art('tick')}</i>` : ''}</button>`; }
  /* its lines, each with how much more or less it is than what the cat wears there now */
  function compare(g, now) {
    const have = Object.fromEntries((now && now !== g ? now.rolls : [])), l = g.rolls.map(([k, n]) => [k, n, n - (have[k] || 0)]), gone = Object.entries(have).filter(([k]) => !g.rolls.some(q => q[0] === k)), mark = d => now === g || !d ? now === g ? '' : '<em class="eq">same</em>' : `<em class="${d > 0 ? 'more' : 'less'}">${art(d > 0 ? 'up' : 'down', 'sm')}${d > 0 ? 'up' : 'down'} ${Math.abs(d)}</em>`;
    return `<ul class="glines">${l.map(([k, n, d]) => `<li><span>${GEAR_STATS[k]}<small>${HELP[k]}</small></span><b>+${n}%</b>${mark(d)}</li>`).join('')}${gone.map(([k, n]) => `<li class="gone"><span>${GEAR_STATS[k]}<small>Only on what it wears now</small></span><b>0%</b>${mark(-n)}</li>`).join('')}</ul>`;
  }
  const fx = g => g.boss ? `<p class="gfx">${art(BOSS_GEAR[g.boss].art)}<span>${BOSS_GEAR[g.boss].fx}<small>Only from ${BOSS_GEAR[g.boss].bossN}</small></span></p>` : '';
  /* the card of one piece, for cat c. done(): called after something changed */
  function card(g, c, done) {
    const now = gearOf(c, g.slot), mine = now === g, on = g.on && !mine && catBy(g.on), S = GEAR_SLOTS[g.slot];
    const wear = () => { setGear(c, g.slot, mine ? null : g); sound('pat'); saveGame(); done(); }, sell = () => { const go = () => { sellGear([g]); sound('coin'); saveGame(); done(); }; g.grade >= GR.unique ? ask({ title: `Sell ${gearName(g)}?`, text: `You get ${sellPrice(g)} gold. ${g.boss ? 'You would have to win another one.' : 'Pieces like this are hard to find.'}`, buttons: [['Keep it', () => card(g, c, done), 'rose'], [`Sell for ${sellPrice(g)}g`, go, 'alt']] }) : go(); };
    return ask({ title: gearName(g), cls: 'gcard g' + g.grade, html: `<div class="ghead">${pieceArt(g)}<div><b>${GRADES[g.grade].n}</b><span>${S.n}</span>${mine ? `<small>${esc(numbered(c))} wears it</small>` : on ? `<small>On ${esc(numbered(on))} now</small>` : ''}</div></div>${compare(g, now)}${fx(g)}<p class="soft">${mine ? 'Take it off before you sell it.' : now ? `Next to the ${low(gearName(now))} ${esc(numbered(c))} wears now.` : `${esc(numbered(c))} has nothing in this slot.`}</p>`, buttons: [['Close', null, 'alt'], ...(g.on ? [] : [[`Sell ${sellPrice(g)}g`, sell, 'alt']]), [mine ? 'Take off' : on ? 'Move it here' : 'Wear', wear, mine ? '' : 'rose']] });
  }
  const low = t => t.replace(/^(Common|Rare|Epic|Legendary)/, q => q.toLowerCase());
  return { SHORT, pieceArt, lines, text, tile, card, fx, say };
})();
