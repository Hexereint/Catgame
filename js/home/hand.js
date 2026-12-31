/* hand.js: the white hand. It shows what the player's hand is doing, in the house, on a cat's page and in a cuddle.
   A mouse has it instead of the arrow. A finger would cover it, so on a touch screen it floats above the finger. */
const HAND = (() => {
  const CLAWS = [[3, 5], [4, 6], [5, 7], [5, 4], [6, 5], [7, 6]], TEETH = [[3, 6], [6, 6], [3, 8], [6, 8]], AT = { point: [4, 0], palm: [5, 5], fist: [5, 5], pinch: [5, 9], hand: [4, 0] }, v = $('view');
  v.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') M.hover = { clientX: e.clientX, clientY: e.clientY }; }); v.addEventListener('pointerleave', () => M.hover = null); v.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') M.hover = null; });
  const M = {
    hover: null, ouch: null, scar: null, // ouch: a cat just scratched or bit the hand, and it jerks back and shivers. scar: the mark that shows for a while
    hurt(q, bite) { M.ouch = { t: bite ? 1.3 : 1, bite, q }; M.scar = { t: 9, bite }; },
    tick(dt, on) { v.classList.toggle('nocursor', on && !!M.hover); if (M.scar && (M.scar.t -= dt) <= 0) M.scar = null; if (M.ouch && (M.ouch.t -= dt) <= 0) M.ouch = null; },
    /* k: which hand. q: where, in pixels of the picture. big: 1, or 2 close up. jab: how far it pokes. on: draw it right on the spot, with no finger under it */
    draw(k, q, { big = 1, wave = 0, jab = 0, on = false } = {}) {
      const { hover, ouch, scar } = M, [ax, ay] = AT[k], w = artWide(k) * big, h = ART[k].length * big; if (ouch) wave = ouch.t > 1 ? Math.sin(ouch.t * 45) * 3 : Math.sin(ouch.t * 70) * 3 * Math.max(0, ouch.t - .45);
      let x = q[0] - ax * big + wave, y = q[1] - ay * big; if (!hover && !on) { y = q[1] - 30 / APP.scale - h; x = q[0] - w / 2 + wave; if (y < 2) { y = q[1] - h / 2; x = q[0] + (q[0] > view.w / 2 ? -1 : 1) * (34 / APP.scale + w / 2) - w / 2; } }
      const down = k === 'point' && !hover, rows = down ? [...ART[k]].reverse() : ART[k]; y += down ? jab : -jab; if (ouch) { const j = Math.sin(clamp((1 - ouch.t) * 3.4, 0, 1) * 1.57) * Math.min(1, ouch.t * 3); if (ouch.t > 1) y += 8 * big; x += (x > view.w - 40 ? -14 : 14) * j; y -= 12 * j; }
      x = Math.round(x); y = Math.round(y); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { fx2.fillStyle = INK[c]; fx2.fillRect(x + i * big, y + j * big, big, big); } })); if (scar) { fx2.fillStyle = INK.r; for (const [i, j] of scar.bite ? TEETH : CLAWS) if (rows[j]?.[i] === 'w') fx2.fillRect(x + i * big, y + j * big, big, big); }
    }
  };
  return M;
})();
