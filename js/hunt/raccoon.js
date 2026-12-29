/* raccoon.js: Old Bandit is built on the cat skeleton, so he can use every cat pose. His shape is in assets/bodies */
BREEDS.raccoon = {
  label: 'Raccoon', face: 'bengal', fat: 1.5, leg: 1.1, head: .095, cheek: 1.35, muzzle: .022, ear: .02, earW: .032, earOut: .02, neck: 1.5, tail: .056, plume: true, fluff: .9, size: 1.9, long: 0, eye: 0xf2c14e, lid: 0x1d1a26, eyeGap: .04, nose: 0x2a2430, voice: 260,
  coat() {
    const fur = () => row(0x8b8794), dark = () => row(0x4a4656), mask = () => row(0x2c2836), pale = () => row(0xd9d4d6);
    return (p, q, part, n) => {
      if (part === 'ear') return n[2] > .5 ? pale() : dark(); if (part === 'tail') return Math.sin(p[2] * 44) > 0 ? mask() : fur();
      if (part === 'head') { if (q[2] > .02 && Math.abs(q[1] - .012 + Math.abs(q[0]) * .25) < .034 && Math.abs(q[0]) > .012) return mask(); return q[2] > .02 && q[1] < .07 ? pale() : fur(); }
      if (part === 'foot' || part === 'legL') return mask(); return p[2] > .17 && p[1] < .48 ? pale() : p[1] > .47 ? dark() : fur();
    };
  }
};
