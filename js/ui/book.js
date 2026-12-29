/* book.js: the cat log behind the clock, and the Catalogue in the menu. */
const LOG_KINDS = { all: 'All', ate: 'Meals', mess: 'Messes', fight: 'Fights' };
function logLine(q) {
  const name = id => { const c = catBy(id); return c ? esc(numbered(c)) : 'A cat that moved out'; }, a = q.c ? name(q.c) : 'Somebody';
  if (q.k === 'ate') return [`${a} ate ${(FOODS[q.f]?.n || 'something').toLowerCase()}`, 'food']; if (q.k === 'drank') return [`${a} drank ${q.f === 'water' ? 'water' : (DRINKS[q.f]?.n || 'something').toLowerCase()}`, 'water'];
  if (q.k === 'pee' || q.k === 'poo') return [`${a} ${q.k === 'poo' ? 'pooped' : 'peed'} on the floor`, 'spray']; if (q.k === 'mess') return [q.f === 'food' ? `${a} spilled the food` : q.f === 'water' ? `${a} spilled the water` : `${a} made a mess of the ${(FURN[q.f]?.n || 'room').toLowerCase()}`, 'mug'];
  if (q.k === 'couple') return [`${a} and ${name(q.o)} became a couple`, 'heart']; const b = name(q.o); return [q.how === 'yield' ? `${a} stared ${b} down` : q.how === 'broken' ? `You split up ${a} and ${b}` : `${a} won a fight with ${b}`, 'slashy'];
}
function catLog(kind = 'all') {
  const day = t => { const k = dayKey(t); return k === dayKey(G.last) ? 'Today' : k === dayKey(G.last - DAY) ? 'Yesterday' : new Date(t).toLocaleDateString('en-US', { weekday: 'long' }); };
  const of = q => kind === 'all' || (kind === 'ate' ? q.k === 'ate' || q.k === 'drank' : kind === 'mess' ? ['mess', 'pee', 'poo'].includes(q.k) : q.k === 'fight'), l = G.log.filter(of).reverse(); let last = '', h = '';
  for (const q of l.slice(0, 200)) { const d = day(q.t), [t, i] = logLine(q); if (d !== last) { h += `<h3>${d}</h3>`; last = d; } h += `<div class="logline">${art(i, 'sm')}<span>${t}</span><time>${clockText(q.t)}</time></div>`; }
  const b = ask({ title: 'Cat log', cls: 'book', html: `<div class="pickrow">${Object.entries(LOG_KINDS).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${n}</button>`).join('')}</div><div class="pages">${h || `<p class="soft">${{ all: 'Nothing has happened yet.', ate: 'Nobody has eaten yet.', mess: 'No messes. Enjoy it while it lasts.', fight: 'No fights. Everybody gets along.' }[kind]}</p>`}</div><p class="soft">The log keeps the last three days.</p>`, buttons: [['Close', null, 'rose']] });
  b.querySelector('.pickrow').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) catLog(k); };
}

/* how to play, one short page for each part of the game: [icon, what, how] */
const BOOK = {
  Start: () => [
    ['food', 'Feed them', 'Tap Food and drag a pack onto the bowl. Cats eat about twice a day.'], ['water', 'Give water', 'Tap Water and drag it onto the water bowl. Water is free.'],
    ['puree', 'Treats', 'On a cat’s page, tap Treat and hold puree or a biscuit up to the cat. Others try to steal it: lift it high to save it.'], ['play', 'Spend time', 'Play, brush or stroke every cat once a day.'], ['litter', 'Keep it clean', 'Rub spills away with the Hand. Fresh litter is in the Brush row.'],
    ['coin', 'Earn gold', 'Hunts and the cat cafe pay gold. Town is where you spend it.'], ['heart', 'A good day', 'Two meals, a drink and some attention. That is all a cat needs.']],
  Touch: () => [
    ['point', 'Tap', 'With the Hand: prods a cat. The white hand shows what you are doing.'], ['palm', 'Rub', 'Strokes the cat. With the Brush, it cleans the coat.'], ['fist', 'Hold, then move', 'Drags the cat over the floor. Hold the tail to pull the tail. Not every cat allows it.'],
    ['pinch', 'Hold the neck', 'After two seconds you lift the cat. Carry it anywhere and let go. This also ends a fight.'], ['hand', 'Hand on the floor', 'Wiggle a finger and cats chase it.'], ['play', 'Play', 'Drag the toy around, also up to a cat on a table or box. A rough cat may grab it: tap the toy to pick it up again.'], ['ball', 'Toys on the floor', 'Balls, yarn and toy mice stay where you leave them. Hold the Play button to put them away or clean up all toys. With the Hand you can also drop one on Play.'],
    ['eye', 'Look around', 'One finger moves the room when no tool is chosen. Two fingers always move and zoom.'], ['paw', 'Up close', 'Tap a cat with no tool chosen, or its picture on the left. Other cats turn see-through there, but they can still join in.']],
  Cats: () => [
    ['key', 'Four traits', 'Each cat shows its traits within a day. About 30 minutes of care does it too, even for the secret one. They add up, so take breaks.'], ['chatty', 'A name', 'A cat takes a name when you know all four traits. Some cats from the center already have one, and you can change it then.'],
    ['fish', 'Taste', 'Every cat has a favourite flavour of each food, and often one it can’t stand. Watch how it eats: its page remembers what you saw.'], ['clock', 'Growing older', 'A kitten grows up in about three days. Twenty years take about a month. Old cats sleep more, and never die.'], ['heart', 'Couples', 'A male and a female that get on well can become a couple. They stay close. There are no kittens from it.'],
    ['litter', 'Potty training', 'Strays and cats from the adoption center don’t know the litter box yet. When one goes on the floor, wipe it up with the Hand and use Pee spray on the same spot. After five times it is trained. Without the spray it learns nothing. Cats from the pet shop are trained already.'], ['plaster', 'Ill or hurt', 'Two days without food, water or a brush make a cat ill. The vet in town helps.']],
  House: () => [
    ['clock', 'Cat log', 'Tap the time to see who ate, made a mess or fought.'], ['sofa', 'Rearrange', 'Tap House, then Rearrange. Tap a piece, drag it, and place it.'], ['expand', 'Expand', 'A bigger room, with space for more cats. Later sizes add a wash area, a yard and a separate room.'], ['bath', 'Wash area', 'Lift a cat by the neck and let go over the tub, or drag the Bath from Brush onto it. It comes out clean, and very wet.'], ['window', 'Windowsills', 'Cats jump up to sunbathe by day. Something tall under the window blocks the way.'],
    ['roller', 'Themes', 'New walls and floors.'], ['chest', 'Boxes', 'What you buy waits at the door. Open the box to place it.'], ['paw', 'At the door', 'Feed a stray on three days and it moves in, if you have room.']],
  Town: () => [
    ['shop', 'Pet shop', 'Food, toys and care. Ten cats are for sale each day, with new ones at midnight.'], ['adopt', 'Adoption center', 'Three cats every hour, for much less gold. Sometimes a kitten.'], ['cafe', 'Cat cafe', 'Cats that work there earn gold for eight hours, then wait for your visit.'], ['latte', 'A shift at the cafe', 'One minute to serve as many visitors as you can. Some order more than once, some only want to play with a cat. Tap a wild kid five times to stop it. Points turn into gold.'],
    ['couch', 'Furniture', 'Try a piece in your room before you buy it.'], ['vet', 'Vet', 'Heals ill and hurt cats. You can pay later.'], ['groom', 'Groomer', 'A perfect coat for a week.'], ['capsule', 'Arcade', 'Capsules with prizes, and two breeds you find nowhere else.']],
  Hunt: () => [
    ['moon', 'Start', 'Choose three cats and a stage. Drag to aim and let go to launch.'], ['hand', 'Flippers', 'Touch anywhere to flip both. Close to the hinge a cat shoots across, close to the tip it goes straight up or back.'], ['slashy', 'Dash', 'Tap while a cat is in the air and it dashes at an enemy close by.'],
    ['star', 'Skills', 'When a cat is charged, swipe left, up or right: one way for each cat.'], ['coin', 'Double gold', 'The first three wins of a day pay twice.'], ['clock', 'Auto-hunt', 'Cats hunt a cleared stage by themselves for half the gold.']]
};
function catalogue(tab = 'Start') {
  const b = ask({ title: 'Catalogue', cls: 'book', html: `<div class="pickrow six">${Object.keys(BOOK).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === tab}">${k}</button>`).join('')}</div><div class="pages">${BOOK[tab]().map(([i, n, t]) => `<div class="how">${art(i)}<b>${n}</b><p>${t}</p></div>`).join('')}</div>`, buttons: [['Back', () => gameMenu(), 'alt'], ['Close', null, 'rose']] });
  b.querySelector('.pickrow').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) catalogue(k); };
}
