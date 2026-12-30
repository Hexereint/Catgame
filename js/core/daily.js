/* daily.js: the calendar on the wall. Three cards of 28 days, one stamp for each day you come by. A missed day loses nothing: the card just takes longer.
   A prize is [what, how many]. Every card gives 900 gold in all. */
const CARDS = [
  { n: 'Settling in', wear: 'pawscarf', d: [
    ['gold', 100], ['basicc', 2], ['litter', 1], ['milk', 1], ['gold', 100], ['pureet', 1], ['turn', 1], ['gold', 100], ['basicf', 2], ['spray', 1], ['pureec', 1], ['gold', 100], ['tuna', 1], ['wand', 1],
    ['gold', 100], ['basicb', 2], ['litter', 1], ['goat', 1], ['gold', 150], ['purees', 1], ['bedcave', 1], ['gold', 100], ['biscuit', 1], ['vita', 1], ['soupc', 1], ['gold', 150], ['fish', 1], ['wear', 1]] },
  { n: 'Cafe days', wear: 'barista', d: [
    ['gold', 100], ['biscuitc', 2], ['litter', 1], ['cream', 1], ['gold', 100], ['pureet', 1], ['turn', 1], ['gold', 100], ['canc', 2], ['oil', 1], ['purees', 1], ['gold', 100], ['soup', 1], ['tunnel2', 1],
    ['gold', 100], ['canb', 2], ['spray', 1], ['goat', 1], ['gold', 150], ['roast', 1], ['hammock3', 1], ['gold', 100], ['tuna', 2], ['vita', 1], ['soupb', 1], ['gold', 150], ['shrimp', 1], ['wear', 1]] },
  { n: 'Moonlit hunts', wear: 'moonbell', d: [
    ['gold', 100], ['richf', 2], ['litter', 1], ['calm', 1], ['gold', 100], ['pureec', 1], ['turn', 2], ['gold', 100], ['dried', 1], ['oil', 1], ['cream', 1], ['gold', 100], ['soup', 1], ['post3', 1],
    ['gold', 100], ['driedc', 1], ['litter', 1], ['purees', 1], ['gold', 150], ['feast', 1], ['treeblossom', 1], ['gold', 100], ['driedb', 1], ['vita', 1], ['feastc', 1], ['gold', 150], ['feastb', 1], ['wear', 1]] }
];
const CARD_DAYS = 28, CARD_LOOKS = ['', '2', '3'], WAND_GOLD = 80; // each time round, the three things to wear come in another colour
/* the card on the wall at this moment. A full card stays up until the next day */
function calendarNow(now) { const C = G.calendar, fresh = dayKey(now) > C.last, over = C.day >= CARD_DAYS && fresh, n = C.card + (over ? 1 : 0), card = n % CARDS.length; return { card, round: C.round + (n >= CARDS.length ? 1 : 0), day: over ? 0 : C.day, ready: fresh }; }
/* what day i gives. Something you can only have once becomes gold */
function dayPrize(v, i) { const [k, n] = CARDS[v.card].d[i]; return k === 'wear' ? { k: CARDS[v.card].wear + CARD_LOOKS[v.round % CARD_LOOKS.length], n, wear: 1 } : k === 'wand' && G.toys.includes(k) ? { k: 'gold', n: WAND_GOLD } : { k, n }; }
function givePrize({ k, n, wear }) {
  const into = b => { b[k] = (b[k] || 0) + n; }; if (wear) for (let i = 0; i < n; i++) addWear(k); else if (k === 'gold') G.gold += n; else if (k === 'turn') G.turns += n; else if (k === 'litter') G.litter += n * CARE.litter.x; else if (k === 'spray') G.spray += n * CARE.spray.x; else if (TOYS[k]) G.toys.push(k);
  else if (PIECES_FOR_CATS[k]) for (let i = 0; i < n; i++) G.house.boxes.push(k); else if (FOODS[k]) into(G.food); else if (DRINKS[k]) into(G.drink); else if (TREATS[k]) into(G.treat); else if (EXTRAS[k]) into(G.extra);
}
/* one stamp a day. The last day is kept, so a clock that is set back gives nothing twice */
function stampDay(now) { const v = calendarNow(now); if (!v.ready) return null; const p = dayPrize(v, v.day); givePrize(p); G.calendar = { ...G.calendar, card: v.card, round: v.round, day: v.day + 1, last: dayKey(now) }; return { ...p, day: v.day + 1 }; }
