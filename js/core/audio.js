/* Music and cat samples share the existing phone gesture and Sound setting. */
let music = null, loadingMusic = false;
const calls = new Map(), activeCalls = new Set();
const voices = {
  BritishShorthair: [450, 470, 480, 530, 580],
  Ragdoll: [540, 560, 600, 610, 690],
  Sad: [510, 620, 700],
  Angry: [590, 640, 760],
  RagdollCry: [660, 720, 730, 740, 780]
};
const audioEnabled = () => !document.hidden && (typeof G === 'undefined' || !G || G.set.sound);
async function loadClip(name) {
  const response = await fetch('assets/audio/' + name + '.mp3');
  if (!response.ok) throw new Error(name);
  return ac.decodeAudioData(await response.arrayBuffer());
}
function syncAudio() {
  if (!ac) return;
  if (!audioEnabled()) {
    if (music) music.gain.gain.setTargetAtTime(0, ac.currentTime, .015);
    for (const source of activeCalls) source.stop();
    purr(false);
    return;
  }
  if (music) music.gain.gain.setTargetAtTime(.17, ac.currentTime, .15);
  if (loadingMusic || music) return;
  loadingMusic = true;
  for (const name of Object.keys(voices)) {
    calls.set(name, loadClip(name).catch(() => null));
  }
  loadClip('cafe').then(buffer => {
    const source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.value = 0;
    source.connect(gain).connect(ac.destination);
    music = { source, gain };
    source.start();
    syncAudio();
  }).catch(() => { loadingMusic = false; });
}
document.addEventListener('visibilitychange', syncAudio);

// Keep the breed's reference pitch separate from age and expressive pitch bends.
async function catCall(pitch, base, trill, fallback) {
  const name = Object.keys(voices).find(key => voices[key].includes(base)) || 'Ragdoll';
  const buffer = await calls.get(name);
  if (!audioEnabled() || ac.state !== 'running') return;
  if (!buffer) return fallback();
  const source = ac.createBufferSource(), gain = ac.createGain();
  source.buffer = buffer;
  const t = ac.currentTime, rate = Math.min(1.85, Math.max(.62, pitch / 600));
  source.playbackRate.setValueAtTime(rate, t);
  if (trill) {
    source.playbackRate.linearRampToValueAtTime(rate * 1.35, t + .15);
    source.playbackRate.linearRampToValueAtTime(rate * 1.12, t + .25);
  }
  gain.gain.value = trill ? .26 : .38;
  source.connect(gain).connect(ac.destination);
  if (activeCalls.size >= 3) activeCalls.values().next().value.stop();
  activeCalls.add(source);
  source.onended = () => activeCalls.delete(source);
  source.start();
}

let ac = null, purrG = null;
function audio() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { } if (ac?.state === 'suspended') ac.resume().catch(() => { }); syncAudio(); }
addEventListener('pointerdown', audio, { capture: true }); addEventListener('keydown', audio, { capture: true });
const rnd = (a, b) => a + Math.random() * (b - a);
function tone(f, d, o = {}) { const t = ac.currentTime + (o.at || 0), g = ac.createGain(), s = ac.createOscillator(); s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .1, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(g).connect(ac.destination); s.start(t); s.stop(t + d + .02); }
function noise(d, f, o = {}) { const t = ac.currentTime + (o.at || 0), n = ac.createBufferSource(), bf = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), q = bf.getChannelData(0); for (let i = 0; i < q.length; i++) { const u = i / q.length; q[i] = (Math.random() * 2 - 1) * (o.beat ? Math.pow(1 - (u * d * o.beat % 1), 6) : Math.sin(Math.pow(u, .5) * Math.PI)); } const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = o.high ? 'highpass' : 'bandpass'; b.frequency.value = f; g.gain.value = o.v || .1; n.buffer = bf; n.connect(b).connect(g).connect(ac.destination); n.start(t); }
function sound(kind, f = 1, base = f) {
  if (!ac || ac.state !== 'running' || (typeof G !== 'undefined' && G && !G.set.sound)) return;
  const t = ac.currentTime, S = {
    meow() { const p = f > 20 ? f : 600, o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), d = rnd(.4, .7), up = rnd(1.05, 1.25); o.type = 'sawtooth'; b.type = 'bandpass'; b.Q.value = 2.5; o.frequency.setValueAtTime(p * .75, t); o.frequency.linearRampToValueAtTime(p * up, t + d * .3); o.frequency.linearRampToValueAtTime(p * .62, t + d); b.frequency.setValueAtTime(900, t); b.frequency.linearRampToValueAtTime(2100, t + d * .35); b.frequency.linearRampToValueAtTime(700, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .07); g.gain.linearRampToValueAtTime(0, t + d); o.connect(b).connect(g).connect(ac.destination); o.start(t); o.stop(t + d); },
    trill() { for (let i = 0; i < 5; i++) tone((f > 20 ? f : 600) * (.9 + i * .06), .07, { at: i * .055, v: .05, type: 'sawtooth' }); }, hiss: () => noise(.75, 3200, { high: 1, v: .07 }), growl() { for (let i = 0; i < 9; i++) tone(rnd(80, 100), .07, { at: i * .06, v: .06, type: 'sawtooth' }); }, sneeze() { noise(.09, 1500, { v: .1 }); noise(.16, 2600, { v: .16, at: .16 }); }, snore() { noise(.5, 240, { v: .05 }); },
    swish: () => noise(.16, 2400), scratch: () => noise(.16, 3300), pat: () => noise(.14, 320, { v: .2 }), crunch: () => noise(.5, 1700, { beat: 6 }), lap: () => noise(.5, 700, { beat: 5 }), pour: () => noise(.8, 2600, { beat: 9 }), splash() { noise(.5, 900, { v: .2 }); tone(500, .3, { to: 160, v: .05 }); }, spray: () => noise(.35, 4200, { high: 1, v: .06 }), wipe: () => noise(.22, 1100, { v: .06 }),
    clink() { tone(1850, .22, { v: .05 }); tone(2930, .2, { v: .03 }); }, thud: () => tone(120, .13, { to: 60, v: .25, type: 'sine' }), step: () => noise(.05, 300, { v: .05 }), knock() { for (let i = 0; i < 3; i++) tone(170, .08, { at: i * .16, to: 90, v: .16 }); }, door() { noise(.12, 500, { v: .1 }); tone(1300, .5, { at: .1, v: .04 }); tone(1750, .5, { at: .22, v: .04 }); },
    boing: () => tone(230 * f, .16, { to: 560 * f, v: .1, type: 'sine' }), tick: () => tone(1500, .03, { v: .02 }), chirp() { for (let i = 0; i < 3; i++) tone(2100, .07, { to: 2900, at: i * .1, v: .03, type: 'sine' }); }, creak: () => tone(150, .35, { to: 90, v: .05, type: 'sawtooth' }),
    tap: () => tone(700, .05, { v: .03 }), plop: () => tone(420, .1, { to: 640, v: .07 }), bell() { tone(1568, .5, { v: .05 }); tone(2093, .6, { at: .12, v: .04 }); }, coin() { tone(990, .08, { v: .05, type: 'square' }); tone(1320, .22, { at: .07, v: .05, type: 'square' }); }, happy() { [523, 659, 784].forEach((q, i) => tone(q, .2, { at: i * .08, v: .06 })); }, sad() { tone(392, .25, { v: .06 }); tone(311, .4, { at: .2, v: .06 }); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((q, i) => tone(q, .24, { at: i * .12, v: .08, type: 'square' })); }, level() { [660, 880, 1100].forEach((q, i) => tone(q, .16, { at: i * .07, v: .06, type: 'square' })); }, hit: () => { noise(.1, 900, { v: .2 }); tone(220, .1, { to: 90, v: .12, type: 'square' }); }, bounce: () => tone(300, .08, { to: 500, v: .06, type: 'sine' }), flip: () => tone(240, .06, { to: 150, v: .08, type: 'square' }), power() { tone(300, .4, { to: 1200, v: .08, type: 'square' }); }, crank() { for (let i = 0; i < 7; i++) noise(.05, 1500, { at: i * .09, v: .12 }); }, pop() { tone(420, .12, { to: 900, v: .12, type: 'sine' }); }
  };
  if ((kind === 'meow' || kind === 'trill') && (f > 300 || f === 1 || base > 300)) {
    return catCall(f === 1 ? 600 : f, base, kind === 'trill', S[kind]);
  }
  S[kind]?.();
}
function purr(on) {
  if (!ac || (typeof G !== 'undefined' && G && !G.set.sound)) on = false;
  if (on && !purrG) { const o = ac.createOscillator(), b = ac.createBiquadFilter(); purrG = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 26; b.type = 'lowpass'; b.frequency.value = 260; purrG.gain.value = 0; o.connect(b).connect(purrG).connect(ac.destination); o.start(); }
  if (purrG) purrG.gain.setTargetAtTime(on ? .22 : 0, ac.currentTime, .12);
}
