/* Music and cat samples share the existing phone gesture and Sound setting. Everything goes through one of three groups, each with its own slider. */
let group = null, into = null; const VOICES = ['meow', 'trill', 'hiss', 'growl', 'sneeze', 'snore', 'purr', 'hack', 'retch'];
function mix() { if (!group) return; const s = typeof G !== 'undefined' && G ? G.set : {}; for (const [k, v] of [['music', s.music], ['voice', s.voice], ['fx', s.fx]]) group[k].gain.setTargetAtTime(((v ?? 100) / 100) ** 2, ac.currentTime, .03); }
let music = null, loadingMusic = null, theme = 'cafe';
const enemyVoices = {
  beetle: ['bug', 1], moth: ['bug', .76], roach: ['bug', 1.4],
  burr: ['burr', 1], sparrow: ['sparrow', 1], frog: ['frog', 1],
  rat: ['rat', 1], thief: ['rat', 1.2], ratking: ['rat', .72],
  pigeon: ['pigeon', 1], bandit: ['raccoon', 1],
  dragonfly: ['bug', 1.2], squirrel: ['rat', 1.5], sergeant: ['chatter'], crazyfrog: ['bullfrog'], gosling: ['quack'], goose: ['honk']
};
let nextCall = 0;
const CALL_WORD = { bug: 'buzz', burr: 'rustle', sparrow: 'tweet', frog: 'ribbit', rat: 'squeak', pigeon: 'coo coo', raccoon: 'raccoon chatter', honk: 'honk!', quack: 'quack!', chatter: 'chitter!', bullfrog: 'croak!' };
function enemyCall(kind) {
  if (enemyVoices[kind]) caption(CALL_WORD[enemyVoices[kind][0]]);
  if (!ac || !audioEnabled() || !enemyVoices[kind] || ac.currentTime < nextCall) return;
  const [clip, rate] = enemyVoices[kind];
  nextCall = ac.currentTime + .7; if (rate == null) return sound(clip);
  playCall(clip, rate, .28, 'fx');
}
function sample(name) {
  if (!calls.has(name)) calls.set(name, loadClip(name).catch(() => null));
  return calls.get(name);
}
function screenAudio(screen, arg) {
  const hunt = screen === 'hunt';
  const stage = hunt && (arg?.result?.stage || G.run?.stage);
  theme = hunt ? ({ street: 'street', alley: 'bandit', sewers: 'sewers', pond: 'park', woods: 'park', lawn: 'park' }[stage] || 'street')
    : screen === 'show' ? (arg?.practice ? 'groom' : 'contest')
    : screen === 'room' && arg?.id === 'groom' ? 'groom'
    : screen === 'alley' ? 'alley'
    : screen === 'town' || screen === 'huntmenu' || (screen === 'room' && arg?.id !== 'cafe') ? 'town' : 'cafe';
  nextCall = 0;
  syncAudio();
}
async function playCall(name, rate, volume, to = 'voice') {
  const screen = theme, buffer = await sample(name);
  if (!buffer || screen !== theme || !audioEnabled() || ac.state !== 'running') return;
  const source = ac.createBufferSource(), gain = ac.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = volume;
  source.connect(gain).connect(group[to]);
  activeCalls.add(source);
  source.onended = () => activeCalls.delete(source);
  if (name === 'purr') gain.gain.setTargetAtTime(0, ac.currentTime + 1, .1);
  source.start();
  if (name === 'purr') source.stop(ac.currentTime + 1.6);
}
const calls = new Map(), activeCalls = new Set();
const voices = {
  BritishShorthair: [450, 470, 480, 530, 580],
  Ragdoll: [540, 560, 600, 610, 690],
  Sad: [510, 620, 700],
  Angry: [590, 640, 760],
  RagdollCry: [660, 720, 730, 740, 780]
};
const audioEnabled = () => !document.hidden && (typeof G === 'undefined' || !G || G.set.sound);
// Render each instrumental once, then use the normal music
// loop and crossfade. Wrap note tails so the downbeat has no hard cut.
const musicLoops = new Map();
function scoredLoop(name, beats, bpm, arrange) {
  if (musicLoops.has(name)) return musicLoops.get(name);
  const hz = 24000, buffer = ac.createBuffer(1, Math.round(beats * 60 * hz / bpm), hz), out = buffer.getChannelData(0);
  const wave = (pitch, voice) => {
    const f = 440 * 2 ** ((pitch - 69) / 12), step = Math.PI * 2 * f / hz;
    const a = new Float32Array(hz * [1, .65, .4, .14, .35][voice]);
    let seed = 427;
    for (let i = 0; i < a.length; i++) {
      const t = i / hz, p = step * i, s = Math.sin(p);
      const hiss = (seed = seed * 16807 % 2147483647) / 1073741824 - 1;
      let v;
      if (voice === 0) v = s * Math.exp(-5*t) + .28*Math.sin(3.98*p)*Math.exp(-20*t); // mallet
      if (voice === 1) v = (s + .36*Math.sin(2*p) + .16*Math.sin(3*p))*Math.exp(-6*t); // bass
      if (voice === 2) v = (s + .24*Math.sin(2*p))*Math.exp(-11*t); // offbeat plucks
      if (voice === 3) v = hiss*Math.exp(-33*t);
      if (voice === 4) v = Math.sin(p + 12*(1-Math.exp(-36*t)))*Math.exp(-16*t);
      a[i] = v * Math.min(1, i / 90, (a.length - i) / 500);
    }
    return a;
  };
  const notes = new Map();
  function play(beat, pitch, voice, level) {
    const key = voice * 128 + pitch;
    if (!notes.has(key)) notes.set(key, wave(pitch, voice));
    const a = notes.get(key), start = Math.round(beat * hz * 60 / bpm);
    for (let i = 0; i < a.length; i++) out[(start + i) % out.length] += level * a[i];
  }
  arrange(play);
  musicLoops.set(name, buffer);
  return buffer;
}
function arrangePark(play) {
  // Root, three upper voices, then the melody in swung eighths. Zero is a rest.
  const bars = [
    [41,57,60,64, 72,0,69,72,76,0,74,0],
    [43,58,62,65, 70,0,0,67,69,70,0,0],
    [45,60,64,67, 76,0,72,76,79,0,0,76],
    [38,57,60,65, 77,0,76,0,72,0,69,0],
    [46,62,65,69, 0,70,74,77,81,0,77,0],
    [45,60,64,67, 76,0,0,72,69,0,0,67],
    [43,58,62,65, 70,74,0,69,67,0,65,0],
    [36,58,62,64, 64,0,67,0,72,0,0,0],
    [38,57,60,65, 69,0,72,74,77,0,0,81],
    [46,57,62,65, 79,77,0,74,70,0,0,0],
    [41,57,60,64, 72,0,0,76,77,79,0,76],
    [40,58,60,67, 74,0,72,0,67,0,0,0],
    [43,58,62,65, 70,0,67,70,74,0,77,0],
    [45,60,64,67, 76,0,79,76,72,0,0,69],
    [46,57,62,65, 70,0,74,77,79,0,77,74],
    [36,58,62,64, 76,0,74,0,67,0,0,70]
  ];
  bars.forEach(([root, a, b, c, ...melody], bar) => {
    const t = bar * 4;
    play(t, root, 1, .22);
    play(t + 2, root + 7, 1, .16);
    for (const p of [a,b,c]) for (const at of [.56, 2.56, 3.56]) play(t + at, p, 2, .058);
    melody.forEach((p, i) => {
      const at = t + Math.floor(i / 2) + (i % 2) * .56;
      if (p) { play(at, p, 0, .25); play(at + .75, p, 0, .038); }
      play(at, 80, 3, i % 2 ? .045 : .023);
      if (i % 4 === 0) play(at, 35, 4, .16);
      if (i % 4 === 2) play(at, 80, 3, .085);
    });
  });
}
// A three-beat show-ring march. The second pass answers the first up high.
function arrangeContest(play) {
  const bars = [
    [46,62,65,70, 74,77,82,0,81,77], [41,60,65,69, 72,0,69,72,77,0],
    [43,58,62,67, 79,0,77,74,70,0], [38,60,66,69, 69,72,78,0,81,0],
    [39,58,63,67, 79,75,70,0,67,70], [46,62,65,70, 74,0,77,0,82,0],
    [41,60,63,69, 81,79,75,72,69,0], [46,62,65,70, 70,0,0,0,65,69]
  ];
  for (let i = 0; i < 16; i++) {
    const [root, a, b, c, ...line] = bars[i % 8], t = i * 3;
    play(t, root, 1, .23);
    play(t, 35, 4, .13);
    for (const beat of [1, 2]) {
      for (const p of [a,b,c]) play(t + beat, p, 2, .087);
      play(t + beat, 80, 3, .058);
    }
    if (i === 15) line.splice(0, 6, 82,0,77,74,72,0);
    line.forEach((p, j) => {
      if (!p) return;
      play(t + j / 2, p, 0, .23);
      if (i >= 8) play(t + j / 2, p - 12, 2, .115);
    });
    if (i >= 8 && i % 2 === 0) play(t + 2.5, root + 7, 1, .11);
  }
}

// Slow salon groove with staggered plucks and short, answering phrases.
function arrangeGroom(play) {
  const harmony = [[38,57,61,66],[42,57,61,64],[43,59,62,66],[45,59,61,64],
    [47,57,62,66],[40,55,59,62],[43,57,59,62],[45,55,61,64]];
  const lines = [[69,0,73,76,0,73],[0,69,68,0,66,0],[71,0,74,78,0,76],[73,0,0,71,69,0],
    [66,69,0,74,0,73],[71,0,67,0,66,0],[62,66,69,0,71,0],[73,0,71,69,0,64],
    [78,0,76,73,0,69],[68,0,73,0,76,0],[74,71,0,69,0,66],[64,0,69,71,0,73],
    [74,0,78,81,0,78],[79,0,76,71,0,67],[69,71,74,0,71,0],[69,0,64,0,61,0]];
  lines.forEach((line, i) => {
    const t = i * 4, [root, a,b,c] = harmony[i % 8];
    play(t, root, 1, .18);
    play(t + 2.5, root + 7, 1, .125);
    [a,b,c,b,a,c].forEach((p,j) => play(t + .52 + j * .5, p, 2, .115));
    line.forEach((p,j) => {
      if (!p) return;
      const at = t + [0,.56,1.5,2,2.56,3.5][j];
      play(at, p, 0, .195);
      play(at + .75, p, 0, .033);
    });
    for (const at of [1,3]) play(t + at, 80, 3, .042);
  });
}
async function loadClip(name) {
  if (name === 'park') return scoredLoop(name, 64, 120, arrangePark);
  if (name === 'contest') return scoredLoop(name, 48, 120, arrangeContest);
  if (name === 'groom') return scoredLoop(name, 64, 96, arrangeGroom);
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
  if (!calls.has('Ragdoll')) {
    for (const name of [...Object.keys(voices), 'purr']) sample(name);
  }
  if (music?.name === theme) {
    music.gain.gain.setTargetAtTime(.17, ac.currentTime, .15);
    return;
  }
  if (loadingMusic === theme) return;
  const name = loadingMusic = theme;
  loadClip(name).then(buffer => {
    if (name !== theme || music?.name === name || !audioEnabled()) return;
    const t = ac.currentTime;
    if (music) {
      music.gain.gain.setTargetAtTime(0, t, .1);
      music.source.stop(t + .6);
    }
    const source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.value = 0;
    source.connect(gain).connect(group.music);
    music = { name, source, gain };
    source.start();
    gain.gain.setTargetAtTime(.17, t, .15);
  }).catch(() => {}).finally(() => { if (loadingMusic === name) loadingMusic = null; });
}
document.addEventListener('visibilitychange', syncAudio);

// Home recordings carry the unmodified breed pitch as the voice key.
// Sample, peak pitch ratio, release pitch ratio. Age affects the starting pitch.
const catContours = {
  670: ['RagdollCry', 1.14, 0.94], // mau
  680: ['Sad', 1.08, 1.16], // bobtail
  541: ['BritishShorthair', 1.05, 0.87], // manx
  650: ['Ragdoll', 1.16, 1.04], // curl
  750: ['RagdollCry', 1.19, 0.96], // cornish
  481: ['BritishShorthair', 0.94, 0.83], // selkirk
  601: ['Angry', 1.08, 0.91], // van
  520: ['Ragdoll', 0.98, 0.86], // chartreux
  539: ['Sad', 1.12, 0.98], // birman
  621: ['BritishShorthair', 1.19, 0.91], // burmese
  781: ['Angry', 1.1, 1.2], // oriental
  671: ['Ragdoll', 1.2, 0.9], // somali
  691: ['Sad', 1.05, 1.1], // snowshoe
  561: ['Angry', 0.95, 0.8], // savannah
  500: ['RagdollCry', 0.91, 0.77], // lykoi
};
// Keep the breed's reference pitch separate from age and expressive pitch bends.
async function catCall(pitch, base, trill, fallback) {
  const contour = catContours[base];
  const name = contour?.[0] || Object.keys(voices).find(key => voices[key].includes(base)) || 'Ragdoll';
  const buffer = await calls.get(name);
  if (!audioEnabled() || ac.state !== 'running') return;
  if (!buffer) return fallback();
  const source = ac.createBufferSource(), gain = ac.createGain();
  source.buffer = buffer;
  const t = ac.currentTime, rate = Math.min(1.85, Math.max(.62, pitch / 600));
  source.playbackRate.setValueAtTime(rate, t);
  if (contour) {
    const span = Math.min(.42, buffer.duration * .72 / rate);
    const bend = trill ? 1.13 : 1;
    source.playbackRate.linearRampToValueAtTime(rate * contour[1] * bend, t + span * .38);
    source.playbackRate.linearRampToValueAtTime(rate * contour[2], t + span);
  } else if (trill) {
    source.playbackRate.linearRampToValueAtTime(rate * 1.35, t + .15);
    source.playbackRate.linearRampToValueAtTime(rate * 1.12, t + .25);
  }
  gain.gain.value = trill ? .26 : .38;
  source.connect(gain).connect(group.voice);
  if (activeCalls.size >= 3) activeCalls.values().next().value.stop();
  activeCalls.add(source);
  source.onended = () => activeCalls.delete(source);
  source.start();
}

let ac = null, purrG = null;
function audio() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); group = {}; for (const k of ['music', 'voice', 'fx']) (group[k] = ac.createGain()).connect(ac.destination); into = group.fx; mix(); } catch { } if (ac?.state === 'suspended') ac.resume().catch(() => { }); syncAudio(); }
addEventListener('pointerdown', audio, { capture: true }); addEventListener('keydown', audio, { capture: true });
const rnd = (a, b) => a + Math.random() * (b - a);
function tone(f, d, o = {}) { const t = ac.currentTime + (o.at || 0), g = ac.createGain(), s = ac.createOscillator(); s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .1, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(g).connect(into); s.start(t); s.stop(t + d + .02); }
function noise(d, f, o = {}) { const t = ac.currentTime + (o.at || 0), n = ac.createBufferSource(), bf = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), q = bf.getChannelData(0); for (let i = 0; i < q.length; i++) { const u = i / q.length; q[i] = (Math.random() * 2 - 1) * (o.beat ? Math.pow(1 - (u * d * o.beat % 1), 6) : Math.sin(Math.pow(u, .5) * Math.PI)); } const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = o.high ? 'highpass' : 'bandpass'; b.frequency.value = f; g.gain.value = o.v || .1; n.buffer = bf; n.connect(b).connect(g).connect(into); n.start(t); }
// Short, event-driven Foley. Limit repeat hits when several toys collide.
const TOY_HIT_CUES = {
  mouse: 'toySqueak', robo: 'toyMotor', ball: 'toyBall', spring: 'toyBoing',
  feather: 'toyFeather', yarn: 'toyKick', kicker: 'toyKick', paperbag: 'paperRustle',
  treatball: 'kibbleDrop', balltower: 'towerRoll', flopfish: 'fishFlop', cucumber: 'toyBall'
};
const roomCues = {
  brushFur: ['brushing', .21, () => {
    noise(.23, 2450, { beat: 29, v: .16 }); noise(.19, 800, { at: .035, v: .08 });
  }],
  suds: ['squish', .22, () => {
    noise(.25, 1250, { v: .115 });
    for (const at of [.02,.1,.16]) tone(rnd(340,550), .069, { at, to: rnd(750,1020), type: 'sine', v: .033 });
  }],
  shampoo: ['glug glug', .32, () => {
    for (const at of [0,.135]) tone(215,.14,{ at, to: 440, v: .09, type:'sine' });
    noise(.18,700,{ at:.12, v:.12 });
  }],
  switch: ['click', .12, () => { noise(.03, 2600, { v: .2 }); tone(820, .04, { at: .03, to: 420, v: .06 }); }],
  rakeBox: ['scrape', .9, () => {
    for (let i = 0; i < 7; i++) noise(.16, 2300 + i % 2 * 500, { at: i * .36, v: .05 }); tone(120, 2.6, { to: 132, v: .02, type: 'sine' });
  }],
  blowDry: ['dryer', .39, () => {
    noise(.56, 1250, { v: .12 }); noise(.55, 3600, { v: .048 });
    tone(295,.52,{ to: 355, v:.033, type:'sine' });
  }],
  polishCoat: ['buff buff', .26, () => {
    for (const at of [0,.12]) noise(.11,1750,{at,v:.08});
    tone(1350,.18,{at:.19,to:1600,v:.026,type:'sine'});
  }],
  snip: ['snip', .09, () => {
    noise(.05,4300,{v:.19}); tone(1900,.055,{to:920,v:.058});
    noise(.04,2700,{at:.07,v:.11});
  }],
  applause: ['applause', 1, () => {
    noise(1.32,1550,{v:.08});
    for (let i=0;i<21;i++) noise(.07, rnd(850,2400), { at:i*.053+rnd(0,.04),v:rnd(.09,.19) });
  }],
  ribbonWin: ['fanfare', .9, () => {
    [62,66,69,74].forEach((p,i) => tone(440*2**((p-69)/12),.42,{at:i*.118,v:.092}));
  }],
  retch: ['hurk!', .45, f => {
    const p = Math.max(140, Math.min(320, f*.34));
    noise(.31,580,{v:.24,beat:18}); noise(.25,1100,{v:.1,at:.08});
    tone(p,.29,{to:88,v:.096,type:'sawtooth'}); tone(p*1.5,.18,{at:.09,to:170,v:.05});
  }],
  furDrop: ['wet plop', .3, () => {
    noise(.12,580,{at:.29,v:.24}); tone(225,.115,{at:.29,to:69,v:.115,type:'sine'});
    tone(320,.065,{at:.37,to:145,v:.042});
  }],
  paperRustle: ['crinkle', .17, () => {
    noise(.18,3200,{v:.148,beat:34}); noise(.12,1350,{at:.05,v:.08});
  }],
  towerRoll: ['rolling balls', .22, () => {
    for (let i=0;i<5;i++) tone(590-i*47,.085,{at:.055*i+.012*i*i,v:.062-i*.009});
    noise(.39,770,{beat:23,v:.09});
  }],
  kibbleDrop: ['kibble rattles', .18, () => {
    for (let i=0;i<4;i++) { const at=i*.049; noise(.048,1800,{at,v:.12}); tone(rnd(430,790),.055,{at,to:260,v:.044}); }
  }],
  bubblePop: ['pop', .066, () => tone(rnd(360,600),.081,{to:1450,type:'sine',v:.085})],
  bubblesOut: ['blowing bubbles', .38, () => noise(.28,2100,{v:.07,beat:12})],
  fishFlop: ['flap', .14, () => {
    noise(.095,850,{v:.17}); tone(245,.09,{to:105,v:.065}); noise(.056,1300,{at:.104,v:.11});
  }],
  toySqueak: ['squeak', .31, () => {
    tone(960,.092,{to:1630,v:.056}); tone(1610,.103,{at:.068,to:810,v:.046});
  }],
  toyMotor: ['whirr', .64, () => {
    noise(.32,880,{v:.08,beat:35}); tone(220,.31,{to:430,type:'triangle',v:.044});
  }],
  toyBoing: ['sproing', .19, () => tone(635,.22,{to:155,v:.082})],
  toyBall: ['bonk', .13, () => tone(315,.115,{to:137,v:.077,type:'sine'})],
  toyFeather: ['flutter', .18, () => noise(.16,3100,{v:.11,beat:19})],
  toyKick: ['puff', .15, () => { noise(.11,520,{v:.16}); tone(120,.09,{to:71,v:.059}); }],
  laserDot: ['blip', .23, () => tone(980,.09,{to:450,v:.044,type:'sine'})],
  startle: ['boing!', .45, () => tone(225,.18,{to:980,v:.069})],
  skitter: ['pattering paws', .2, () => {
    for(const at of [0,.067,.13]) noise(.062,780,{at,v:.12});
  }]
};
/* ---------- the beats of the victory dances: short loops of our own, one for each dance with a beat.
   drums: one letter for each eighth note: k kick, c clap, h hat, b kick and hat. bass and lead: half tones above the root, a dot is a rest ---------- */
const DANCE_BEATS = {
  gallop: { bpm: 132, root: 41, type: 'sawtooth', drums: 'bhchbhchbhchbhchbhchbhchbkkcb.c.', bass: '0..00.3.0..00.5.3..33.7.5..53.0.', lead: '................7.7.A.7.5.3.5...' },
  paws: { bpm: 104, root: 45, type: 'triangle', drums: 'b.hcb.hcb.hcb.hcb.hcb.hcbhchb.cc', bass: '0..0..7.5..5..0.0..0..7.5.7.0...', lead: '4.7.9.7.4.7.9...5.9.C.9.7.4.2.0.' },
  glide: { bpm: 112, root: 40, type: 'square', drums: 'b.hhc.hhb.hhc.hhb.c.k...', bass: '0.0.3.0.5.0.3.2.0...0...', lead: '........C...A.7.3...C...' },
  bunny: { bpm: 164, root: 48, type: 'square', drums: 'bhbhbhbhbhbhbhbc', bass: '0.0.5.5.7.7.0.7.', lead: 'C.9C.970C.9C.E.C' }
};
let band = null;
function danceHush() { if (!band) return; band.gain.setTargetAtTime(0, ac.currentTime, .04); const b = band; setTimeout(() => b.disconnect(), 400); band = null; syncAudio(); }
/* plays one round of the loop. from: how many seconds of it are already over */
function danceSong(name, from = 0) {
  const S = DANCE_BEATS[name]; caption('beat'); if (!S || !ac || ac.state !== 'running' || !audioEnabled()) return; if (!band) { band = ac.createGain(); band.connect(group.music); } if (music) music.gain.gain.setTargetAtTime(.02, ac.currentTime, .1);
  const was = into, e = 30 / S.bpm, hz = n => 440 * 2 ** ((n - 69) / 12), num = q => q === '.' ? -1 : parseInt(q, 36); into = band;
  [...S.drums].forEach((q, i) => { const at = i * e - from; if (at < 0) return; if ('kb'.includes(q)) tone(150, .13, { at, to: 46, v: .3, type: 'sine' }); if (q === 'c') noise(.11, 1700, { at, v: .3 }); if ('hb'.includes(q)) noise(.04, 7000, { at, v: .09, high: 1 }); const l = num(S.bass[i]), m = num(S.lead[i]); if (l >= 0) tone(hz(S.root + l), e * .9, { at, v: .13, type: 'triangle' }); if (m >= 0) tone(hz(S.root + 24 + m), e * 1.3, { at, v: S.type === 'triangle' ? .1 : .045, type: S.type }); }); into = was;
}
const cueUntil = new Map();
function sound(kind, f = 1, base = f) {
  const cue = roomCues[kind];
  if (cue) {
    if ((cueUntil.get(kind) || 0) > performance.now()) return;
    cueUntil.set(kind, performance.now() + 1000 * cue[1]);
    caption(cue[0]);
    if (!ac || ac.state !== 'running' || !audioEnabled()) return;
    into = VOICES.includes(kind) ? group.voice : group.fx;
    return cue[2](f);
  }
  if (APP.name !== 'hunt' || !BUSY_HUNT.includes(kind)) caption(CAPS[kind]);
  if (!ac || ac.state !== 'running' || (typeof G !== 'undefined' && G && !G.set.sound)) return;
  into = VOICES.includes(kind) ? group.voice : group.fx;
  const t = ac.currentTime, S = {
    meow() { const p = f > 20 ? f : 600, o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), d = rnd(.4, .7), up = rnd(1.05, 1.25); o.type = 'sawtooth'; b.type = 'bandpass'; b.Q.value = 2.5; o.frequency.setValueAtTime(p * .75, t); o.frequency.linearRampToValueAtTime(p * up, t + d * .3); o.frequency.linearRampToValueAtTime(p * .62, t + d); b.frequency.setValueAtTime(900, t); b.frequency.linearRampToValueAtTime(2100, t + d * .35); b.frequency.linearRampToValueAtTime(700, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .07); g.gain.linearRampToValueAtTime(0, t + d); o.connect(b).connect(g).connect(group.voice); o.start(t); o.stop(t + d); },
    trill() { for (let i = 0; i < 5; i++) tone((f > 20 ? f : 600) * (.9 + i * .06), .07, { at: i * .055, v: .05, type: 'sawtooth' }); }, hiss: () => noise(.75, 3200, { high: 1, v: .07 }), growl() { for (let i = 0; i < 9; i++) tone(rnd(80, 100), .07, { at: i * .06, v: .06, type: 'sawtooth' }); }, hack() { noise(.16, 850, { v: .18, beat: 24 }); tone(f > 20 ? f * .36 : 190, .15, { to: 115, v: .06, type: 'sawtooth' }); }, sneeze() { noise(.09, 1500, { v: .1 }); noise(.16, 2600, { v: .16, at: .16 }); }, snore() { noise(.5, 240, { v: .05 }); },
    swish: () => noise(.16, 2400), scratch: () => noise(.16, 3300), pat: () => noise(.14, 320, { v: .2 }), crunch: () => noise(.5, 1700, { beat: 6 }), lap: () => noise(.5, 700, { beat: 5 }), pour: () => noise(.8, 2600, { beat: 9 }), splash() { noise(.5, 900, { v: .2 }); tone(500, .3, { to: 160, v: .05 }); }, spray: () => noise(.35, 4200, { high: 1, v: .06 }), wipe: () => noise(.22, 1100, { v: .06 }),
    clink() { tone(1850, .22, { v: .05 }); tone(2930, .2, { v: .03 }); }, thud: () => tone(120, .13, { to: 60, v: .25, type: 'sine' }), step: () => noise(.05, 300, { v: .05 }), knock() { for (let i = 0; i < 3; i++) tone(170, .08, { at: i * .16, to: 90, v: .16 }); }, door() { noise(.12, 500, { v: .1 }); tone(1300, .5, { at: .1, v: .04 }); tone(1750, .5, { at: .22, v: .04 }); },
    // Park boss actions use the FX bus, independent of cat voice volume.
    bullfrog() {
      for (let i = 0; i < 9; i++) {
        const at = i * .046, pitch = 110 + 58 * Math.sin(i * .43);
        tone(pitch, .095, { at, to: pitch * .68, v: .095, type: 'sawtooth' });
        tone(pitch * 3, .07, { at, to: pitch * 2, v: .045 });
      }
      noise(.44, 480, { v: .14, beat: 22 });
    },
    frogShot() {
      for (let i = 0; i < 3; i++) tone(260 + i * 90, .105, { at: i * .055, to: 740 + i * 130, type: 'sine', v: .085 });
    },
    chatter() {
      for (let i = 0; i < 5; i++) {
        const at = i * .066, p = i === 4 ? 1560 : rnd(940, 1220);
        tone(p, .075, { at, to: p * .62, v: .065, type: 'triangle' });
        noise(.045, 2700, { at, v: .085 });
      }
    },
    acorn() {
      noise(.12, 1850, { v: .09 });
      tone(rnd(570, 660), .085, { to: 250, v: .09 });
    },
    spillNuts() {
      for (let i = 0; i < 9; i++) {
        const at = .04 * i + .004 * i * i;
        tone(rnd(330, 770), .065, { at, to: 210, v: .095 - i * .008 });
        noise(.04, 1350, { at, v: .12 });
      }
    },
    quack() {
      for (const at of [0, .15]) {
        tone(540, .14, { at, to: 315, type: 'sawtooth', v: .065 });
        tone(1080, .11, { at, to: 630, v: .048 });
        noise(.1, 1250, { at, v: .08 });
      }
    },
    gooseRush() {
      noise(.82, 2900, { high: 1, v: .065 });
      for (let i = 0; i < 4; i++) noise(.16, 600, { at: .52 + i * .13, v: .19 });
    },
    goosePant() {
      for (const at of [0, .31, .69]) {
        noise(.2, 1280, { at, v: .14 });
        tone(295, .17, { at, to: 155, v: .048 });
      }
    },
    honk() { for (const [at, d] of [[0, .16], [.2, .34]]) { tone(330, d, { at, to: 250, v: .09, type: 'sawtooth' }); tone(495, d, { at, to: 380, v: .05, type: 'square' }); } },
    boing: () => tone(230 * f, .16, { to: 560 * f, v: .1, type: 'sine' }), tick: () => tone(1500, .03, { v: .02 }), chirp() { for (let i = 0; i < 3; i++) tone(2100, .07, { to: 2900, at: i * .1, v: .03, type: 'sine' }); }, creak: () => tone(150, .35, { to: 90, v: .05, type: 'sawtooth' }),
    tap: () => tone(700, .05, { v: .03 }), plop: () => tone(420, .1, { to: 640, v: .07 }), bell() { tone(1568, .5, { v: .05 }); tone(2093, .6, { at: .12, v: .04 }); }, coin() { tone(990, .08, { v: .05, type: 'square' }); tone(1320, .22, { at: .07, v: .05, type: 'square' }); }, happy() { [523, 659, 784].forEach((q, i) => tone(q, .2, { at: i * .08, v: .06 })); }, sad() { tone(392, .25, { v: .06 }); tone(311, .4, { at: .2, v: .06 }); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((q, i) => tone(q, .24, { at: i * .12, v: .08, type: 'square' })); }, level() { [660, 880, 1100].forEach((q, i) => tone(q, .16, { at: i * .07, v: .06, type: 'square' })); }, hit: () => { noise(.1, 900, { v: .2 }); tone(220, .1, { to: 90, v: .12, type: 'square' }); }, bounce: () => tone(300, .08, { to: 500, v: .06, type: 'sine' }), flip: () => tone(240, .06, { to: 150, v: .08, type: 'square' }), power() { tone(300, .4, { to: 1200, v: .08, type: 'square' }); }, crank() { for (let i = 0; i < 7; i++) noise(.05, 1500, { at: i * .09, v: .12 }); }, pop() { tone(420, .12, { to: 900, v: .12, type: 'sine' }); }
  };
  if (kind === 'purr') return playCall('purr', 1, .45);
  if ((kind === 'meow' || kind === 'trill') && (f > 300 || f === 1 || base > 300)) {
    return catCall(f === 1 ? 600 : f, base, kind === 'trill', S[kind]);
  }
  S[kind]?.();
}
let purrWanted = false, purrLoading = false;
function purr(on) {
  if (on) caption(CAPS.purr);
  purrWanted = !!(on && ac && audioEnabled());
  if (purrG) {
    purrG.gain.setTargetAtTime(purrWanted ? .45 : 0, ac.currentTime, .08);
  } else if (purrWanted && !purrLoading) {
    purrLoading = true;
    sample('purr').then(buffer => {
      purrLoading = false;
      if (!buffer || !purrWanted || !audioEnabled()) return;
      const source = ac.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      purrG = ac.createGain();
      purrG.gain.value = 0;
      source.connect(purrG).connect(group.voice);
      source.start();
      purr(true);
    });
  }
}
