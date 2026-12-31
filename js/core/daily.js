/* daily.js: the calendar on the wall. Three cards of 28 days, one stamp for each day you come by. A missed day loses nothing: the card just takes longer.
   A prize is [what, how many]. Every card gives 900 gold in all, and a gacha ticket ('turn') on every third day up to day 27. */
const CARDS = [
  { n: 'Settling in', wear: 'pawscarf', d: [
    ['gold', 100], ['basicc', 2], ['turn', 1], ['milk', 1], ['gold', 100], ['turn', 1], ['gold', 200], ['gold', 100], ['turn', 1], ['spray', 1], ['pureec', 1], ['turn', 1], ['tuna', 1], ['wand', 1],
    ['turn', 1], ['basicb', 2], ['litter', 1], ['turn', 1], ['gold', 150], ['bedcave', 1], ['turn', 1], ['gold', 100], ['biscuit', 1], ['turn', 1], ['soupc', 1], ['gold', 150], ['turn', 1], ['wear', 1]] },
  { n: 'Cafe days', wear: 'barista', d: [
    ['gold', 100], ['biscuitc', 2], ['turn', 1], ['cream', 1], ['gold', 100], ['turn', 1], ['gold', 200], ['gold', 100], ['turn', 1], ['oil', 1], ['purees', 1], ['turn', 1], ['soup', 1], ['tunnel2', 1],
    ['turn', 1], ['canb', 2], ['spray', 1], ['turn', 1], ['gold', 150], ['hammock3', 1], ['turn', 1], ['gold', 100], ['tuna', 2], ['turn', 1], ['soupb', 1], ['gold', 150], ['turn', 1], ['wear', 1]] },
  { n: 'Moonlit hunts', wear: 'moonbell', d: [
    ['gold', 100], ['richf', 2], ['turn', 1], ['calm', 1], ['gold', 100], ['turn', 1], ['gold', 200], ['gold', 100], ['turn', 1], ['oil', 1], ['cream', 1], ['turn', 1], ['soup', 1], ['post3', 1],
    ['turn', 1], ['driedc', 1], ['litter', 1], ['turn', 1], ['gold', 150], ['treeblossom', 1], ['turn', 1], ['gold', 100], ['driedb', 1], ['turn', 1], ['feastc', 1], ['gold', 150], ['turn', 1], ['wear', 1]] }
];
/* what the days that changed gave before the tickets came. Only for a card that was begun then, see dayPrize() */
const CARDS_WAS = [
  { 2: ['litter', 1], 5: ['pureet', 1], 6: ['turn', 1], 8: ['basicf', 2], 11: ['gold', 100], 14: ['gold', 100], 17: ['goat', 1], 19: ['purees', 1], 20: ['bedcave', 1], 23: ['vita', 1], 26: ['fish', 1] },
  { 2: ['litter', 1], 5: ['pureet', 1], 6: ['turn', 1], 8: ['canc', 2], 11: ['gold', 100], 14: ['gold', 100], 17: ['goat', 1], 19: ['roast', 1], 20: ['hammock3', 1], 23: ['vita', 1], 26: ['shrimp', 1] },
  { 2: ['litter', 1], 5: ['pureec', 1], 6: ['turn', 2], 8: ['dried', 1], 11: ['gold', 100], 14: ['gold', 100], 17: ['purees', 1], 19: ['feast', 1], 20: ['treeblossom', 1], 23: ['vita', 1], 26: ['feastb', 1] }
];
const CARD_DAYS = 28, CARD_LOOKS = ['', '2', '3'], WAND_GOLD = 80; // each time round, the three things to wear come in another colour
/* the card on the wall at this moment. A full card stays up until the next day */
function calendarNow(now) { const C = G.calendar, fresh = dayKey(now) > C.last, over = C.day >= CARD_DAYS && fresh, n = C.card + (over ? 1 : 0), card = n % CARDS.length; return { card, round: C.round + (n >= CARDS.length ? 1 : 0), day: over ? 0 : C.day, from: over ? 0 : C.from || 0, ready: fresh }; }
/* v.from: how many days of this card were stamped before the prizes moved. Those days show what they gave. Who had the free turn of day 7 instead of its gold still gets the gold of days 12 and 15, and who was at day 20 still gets the furniture on day 21 */
const oldDay = (from, i) => i < from || from > 6 && (i === 11 || i === 14) || from === 20 && i === 20;
/* what day i gives. Something you can only have once becomes gold */
function dayPrize(v, i) { const [k, n] = oldDay(v.from || 0, i) && CARDS_WAS[v.card][i] || CARDS[v.card].d[i]; return k === 'wear' ? { k: CARDS[v.card].wear + CARD_LOOKS[v.round % CARD_LOOKS.length], n, wear: 1 } : k === 'wand' && G.toys.includes(k) ? { k: 'gold', n: WAND_GOLD } : { k, n }; }
function givePrize({ k, n, wear }) {
  const into = b => { b[k] = (b[k] || 0) + n; }; if (wear) for (let i = 0; i < n; i++) addWear(k); else if (k === 'gold') G.gold += n; else if (k === 'turn') G.turns += n; else if (k === 'litter') G.litter += n * CARE.litter.x; else if (k === 'spray') G.spray += n * CARE.spray.x; else if (TOYS[k]) G.toys.push(k);
  else if (PIECES_FOR_CATS[k]) for (let i = 0; i < n; i++) G.house.boxes.push(k); else if (FOODS[k]) into(G.food); else if (DRINKS[k]) into(G.drink); else if (TREATS[k]) into(G.treat); else if (EXTRAS[k]) into(G.extra);
}
/* one stamp a day. The last day is kept, so a clock that is set back gives nothing twice */
function stampDay(now) { const v = calendarNow(now); if (!v.ready) return null; const p = dayPrize(v, v.day); givePrize(p); G.calendar = { ...G.calendar, card: v.card, round: v.round, day: v.day + 1, from: v.from, last: dayKey(now) }; return { ...p, day: v.day + 1 }; }
