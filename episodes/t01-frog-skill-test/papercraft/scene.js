// Little Tadpole wants Mama: a pop-up pond, 2-3 yo English picture-book short (papercraft skill test).
// PAPER SPEC
// BRIEF   a spring pond, soft morning; tadpole swims left->right, each animal pops up from the page as it arrives:
//         duck, goldfish, old turtle; low point under a lily pad, legs pop out; frog mama pops up on a big pad; hug.
//         must: big round bright eyes on every character, no kissing, nothing scary, no extra characters.
// SUBJECT the tadpole's swim line across the water; whoever it reaches is what the eye goes to.
// STOCK   matte cardstock, quiet fibre; water printed into the page (torn layers), banks of reeds/lotus/stones.
// PALETTE ground pale sage #cfd5b8, water #86b6a6 / deep #5e978c / foam #eef1e0, bank wash #b9c58f,
//         lead greens #6f9a4e #8fae5a, lotus pink #e7a0a6, cream #f6eedb, ink #2e2a24, shadow tint teal-amber.
// LIGHT   warm morning key from the left-front (az ~-55, el ~48), fill 0.3, shadows warm on banks, teal on water.
// LENS    fov ~26, pitch 40-46, sharp band ~40 %, max blur ~14 px@1080; reeds and pads overlap the bottom edge.
// FORMAT  1920x1080, 24 fps, ~33 s.
// MOTION  world rises once at 0.3 s; each animal folds up on cue; camera trucks with the tadpole, pulls back at the end.
// LIFE    dragonflies over the water, drifting petals, rising bubbles, cloud shadows.
// SOUND   paper flaps on rises; felt-piano score; English voice lines mixed in post.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness } from 'papercraft/templates/popup-3d/harness.js';

const C = {
  ground: '#cfd5b8', bank: '#b9c58f', bankWarm: '#d6d3a6', water: '#86b6a6', waterDeep: '#5e978c', foam: '#eef1e0',
  pad: '#6f9a4e', padB: '#8fae5a', reed: '#6c8a46', reedB: '#9aae62', cattail: '#7a4e32', lotus: '#e7a0a6', lotusB: '#f3cdd0',
  cream: '#f6eedb', ink: '#2e2a24', stone: '#b5aa94', fern: '#5f8a52', flowerY: '#f1c94e', flowerW: '#f6eedb',
  tad: '#3b3644', tadB: '#5a5466', duck: '#f4efe4', duckShade: '#ddd3c0', bill: '#e8913a', fish: '#ef8a3a', fishB: '#f6b25a',
  shell: '#7f8f4a', shellB: '#c3a666', turtle: '#9bb06a', frog: '#6fae4a', frogB: '#4f8a3a', belly: '#eef0c4', cheek: '#f2a6a0',
};
const TL = {   // seconds (24 fps film); voice lines are mixed in post at these times
  rise: 0.3, tadUp: 0.9,
  duckUp: 5.0, fishUp: 10.6, turtleUp: 15.9, legs: 22.6, frogUp: 24.9, end: 33,
};
const WATER = { z0: -5.2, z1: 6.2 };             // the pond runs along x
const shoreN = (x) => WATER.z0 + Math.sin(x * 0.11) * 1.4 + Math.sin(x * 0.27 + 1) * 0.6;
const shoreS = (x) => WATER.z1 + Math.sin(x * 0.09 + 2) * 1.3 + Math.sin(x * 0.31) * 0.5;
const inWater = (x, z, m = 0) => z > shoreN(x) + m && z < shoreS(x) - m;

const H = createHarness({ ground: C.ground, autoOpen: false, roam: true, crossTurn: 30, bounds: { x0: -70, x1: 75, z0: -48, z1: 36 },
  view: { pitch: 43, dist: 30, target: [-26, 1.5, 0] },
  light: { key: '#ffe2bf', sky: '#f4f2e0', ground: '#9fb39a', shadow: '#3f5a58', leak: '#7a6a3c' },
  lens: { maxBlur: 13 } });
const rnd0 = P2.rng(7);

// ---- the printed page: banks with washes, the pond in torn layers, printed lily pads and ripples -------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, drifts }) => {
  washes([C.bank, C.bank, C.bankWarm, '#c4cf9c']);
  const xs = []; for (let x = H.bounds.x0; x <= H.bounds.x1; x += 0.6) xs.push(x);
  const poly = (fN, fS) => [...xs.map((x) => [x, fN(x)]), ...xs.slice().reverse().map((x) => [x, fS(x)])];
  torn(poly((x) => shoreN(x) - 0.7, (x) => shoreS(x) + 0.7), '#e9e6cf');
  torn(poly(shoreN, shoreS), C.water, 'rgba(240,244,228,0.45)');
  torn(poly((x) => shoreN(x) + 2.6, (x) => shoreS(x) - 2.8), P2.rgba(C.waterDeep, 0.55), 'rgba(0,0,0,0)');
  for (let k = 0; k < 520; k++) {                // ripples
    const x = H.bounds.x0 + rnd() * (H.bounds.x1 - H.bounds.x0), z = shoreN(x) + 0.6 + rnd() * (shoreS(x) - shoreN(x) - 1.2), l = (0.5 + rnd() * 1.0) * ppu;
    g.strokeStyle = k % 3 ? P2.rgba(C.foam, 0.8) : P2.rgba(C.waterDeep, 0.7); g.lineWidth = (k % 3 ? 0.11 : 0.08) * ppu;
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.12 * ppu, X(x) + l / 2, Z(z)); g.stroke();
  }
  for (let k = 0; k < 60; k++) {                 // printed lily pads (a notch each), a few with a pink bud
    const x = H.bounds.x0 + rnd() * (H.bounds.x1 - H.bounds.x0), z = shoreN(x) + 1 + rnd() * (shoreS(x) - shoreN(x) - 2);
    if (Math.abs(z - 1.3) < 1.6 && x > -32 && x < 26) continue;   // keep the swim line clear
    const r = (0.6 + rnd() * 0.7) * ppu, a = rnd() * 6.283;
    g.fillStyle = rnd() < 0.5 ? C.pad : C.padB; g.beginPath(); g.moveTo(X(x), Z(z)); g.ellipse(X(x), Z(z), r, r * 0.8, 0, a, a + 5.7); g.closePath(); g.fill();
    g.strokeStyle = P2.rgba(P2.shade(C.pad, -0.35), 0.5); g.lineWidth = 0.05 * ppu;
    for (let v = 0; v < 5; v++) { const b = a + 0.5 + v * 1.05; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x) + Math.cos(b) * r * 0.85, Z(z) + Math.sin(b) * r * 0.68); g.stroke(); }
    if (k % 5 === 0) { g.fillStyle = C.lotus; g.beginPath(); g.ellipse(X(x) + r * 0.2, Z(z) - r * 0.1, r * 0.28, r * 0.22, 0, 0, 7); g.fill(); }
  }
  drifts((x, y) => {                             // grass ticks and tiny flowers on the banks only
    const wx = H.bounds.x0 + x / ppu, wz = H.bounds.z0 + y / ppu; if (inWater(wx, wz, -0.8)) return;
    if (rnd() < 0.72) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6c8248' : '#93a660', 0.8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else { g.fillStyle = rnd() < 0.5 ? C.flowerW : C.flowerY; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
});

// ---- characters: layered paper dolls with big round eyes ---------------------------------------------------------
const D = P2.draw2;
// a big round eye: cream white, dark pupil looking dir, two highlights (never a slit)
const eye = (g, ink, x, y, r, dir = 1, lid = null) => {
  g.fillStyle = ink(C.ink); D.ell(g, x, y, r * 1.12, r * 1.12);
  g.fillStyle = ink('#fbf7ec'); D.ell(g, x, y, r, r);
  g.fillStyle = ink('#241e1a', 'print'); D.ell(g, x + dir * r * 0.22, y - r * 0.05, r * 0.6, r * 0.62);
  g.fillStyle = ink('#ffffff', 'print'); D.ell(g, x + dir * r * 0.36, y + r * 0.22, r * 0.2, r * 0.2); D.ell(g, x + dir * r * 0.02, y - r * 0.26, r * 0.09, r * 0.09);
  if (lid) { g.fillStyle = ink(lid, 'print'); g.beginPath(); g.ellipse(x, y, r * 1.02, r * 1.02, 0, Math.PI * 0.08, Math.PI * 0.92, false); g.closePath(); g.fill(); }
};
const smile = (g, ink, x, y, w, open = false) => {
  g.fillStyle = ink('#5a2a22', 'print'); g.beginPath(); g.ellipse(x, y, w, open ? w * 0.7 : w * 0.38, 0, Math.PI, 0, true); g.closePath(); g.fill();
  if (open) { g.fillStyle = ink('#e27b7b', 'print'); D.ell(g, x, y - w * 0.42, w * 0.45, w * 0.2); }
};
const tadpole = (s = 2.4) => P2.drawnPiece((g, ink) => {           // faces right (+x)
  g.fillStyle = ink(C.tadB); g.beginPath(); g.moveTo(-0.05 * s, 0.42 * s);
  g.bezierCurveTo(-0.35 * s, 0.62 * s, -0.55 * s, 0.25 * s, -0.95 * s, 0.5 * s); g.bezierCurveTo(-0.62 * s, 0.16 * s, -0.3 * s, 0.2 * s, -0.02 * s, 0.22 * s); g.closePath(); g.fill();
  g.fillStyle = ink(C.tad); D.ell(g, 0.12 * s, 0.34 * s, 0.36 * s, 0.32 * s);
  g.fillStyle = ink(P2.shade(C.tad, 0.25)); D.ell(g, 0.2 * s, 0.24 * s, 0.2 * s, 0.12 * s);
  eye(g, ink, 0.24 * s, 0.46 * s, 0.16 * s, 1);
  g.fillStyle = ink(C.cheek, 'print'); D.ell(g, 0.36 * s, 0.3 * s, 0.06 * s, 0.04 * s);
  smile(g, ink, 0.4 * s, 0.36 * s, 0.05 * s);
}, { w: 1.5 * s, h: 0.8 * s, name: 'tadpole' });
const tadLegs = (s = 2.4) => P2.drawnPiece((g, ink) => {           // two little hind legs, hanging down from y = 0 (drawn upside: fold line on top)
  g.fillStyle = ink(C.tadB);
  for (const dx of [-0.2, 0.06]) { D.rect(g, (dx) * s, 0, 0.1 * s, 0.3 * s, 0.04 * s); D.ell(g, (dx + 0.07) * s, 0.3 * s, 0.13 * s, 0.06 * s); }
}, { w: 0.7 * s, h: 0.42 * s, name: 'legs' });
const duck = (s = 4.4) => P2.drawnPiece((g, ink) => {              // faces left
  g.fillStyle = ink(C.duckShade); D.poly(g, [[0.42 * s, 0.36 * s], [0.66 * s, 0.6 * s], [0.36 * s, 0.5 * s]]);
  g.fillStyle = ink(C.duck); D.ell(g, 0.02 * s, 0.3 * s, 0.48 * s, 0.26 * s);
  g.fillStyle = ink(C.duckShade); D.ell(g, 0.12 * s, 0.34 * s, 0.24 * s, 0.13 * s, -0.15);
  g.fillStyle = ink(C.duck); D.ell(g, -0.3 * s, 0.68 * s, 0.2 * s, 0.19 * s); D.rect(g, -0.4 * s, 0.36 * s, 0.18 * s, 0.32 * s, 0.06 * s);
  g.fillStyle = ink(C.bill); D.ell(g, -0.52 * s, 0.63 * s, 0.13 * s, 0.055 * s);
  eye(g, ink, -0.33 * s, 0.73 * s, 0.065 * s, -1);
  g.fillStyle = ink(C.cheek, 'print'); D.ell(g, -0.26 * s, 0.62 * s, 0.04 * s, 0.025 * s);
  g.fillStyle = ink(P2.shade(C.water, -0.1)); D.rect(g, -0.6 * s, 0, 1.25 * s, 0.09 * s, 0.03 * s);    // a wave at her waterline
}, { w: 1.4 * s, h: 0.95 * s, name: 'duck' });
const goldfish = (s = 3.8) => P2.drawnPiece((g, ink) => {          // faces left, jumping out of a splash
  g.fillStyle = ink(C.fishB); D.poly(g, [[0.32 * s, 0.55 * s], [0.66 * s, 0.86 * s], [0.58 * s, 0.55 * s], [0.68 * s, 0.26 * s]]);
  g.fillStyle = ink(C.fish); D.ell(g, 0, 0.55 * s, 0.38 * s, 0.27 * s);
  g.fillStyle = ink(C.fishB); D.poly(g, [[-0.05 * s, 0.78 * s], [0.12 * s, 0.94 * s], [0.2 * s, 0.76 * s]]);
  g.fillStyle = ink(P2.shade(C.fish, 0.18)); D.ell(g, 0.06 * s, 0.46 * s, 0.18 * s, 0.1 * s);
  eye(g, ink, -0.2 * s, 0.62 * s, 0.11 * s, -1);
  g.fillStyle = ink('#8a3a20', 'print'); D.ell(g, -0.36 * s, 0.5 * s, 0.035 * s, 0.045 * s);
  g.fillStyle = ink(C.foam); for (let i = 0; i < 5; i++) D.ell(g, (-0.42 + i * 0.2) * s, 0.1 * s, 0.13 * s, 0.11 * s);   // splash scallops
  D.rect(g, -0.55 * s, 0, 1.1 * s, 0.1 * s);
  g.fillStyle = ink(P2.shade(C.water, -0.05)); for (let i = 0; i < 4; i++) D.ell(g, (-0.32 + i * 0.21) * s, 0.04 * s, 0.1 * s, 0.06 * s);
}, { w: 1.4 * s, h: 1.0 * s, name: 'goldfish' });
const turtle = (s = 4.2) => P2.drawnPiece((g, ink) => {            // faces left, on a stone
  g.fillStyle = ink(C.stone); D.ell(g, 0.02 * s, 0.08 * s, 0.6 * s, 0.14 * s); D.rect(g, -0.55 * s, 0, 1.15 * s, 0.1 * s);
  g.fillStyle = ink(C.turtle); D.ell(g, -0.28 * s, 0.22 * s, 0.08 * s, 0.07 * s); D.ell(g, 0.32 * s, 0.22 * s, 0.08 * s, 0.07 * s);
  D.rect(g, -0.62 * s, 0.3 * s, 0.3 * s, 0.13 * s, 0.06 * s); D.ell(g, -0.6 * s, 0.46 * s, 0.17 * s, 0.15 * s);
  g.fillStyle = ink(C.shell); g.beginPath(); g.ellipse(0.02 * s, 0.26 * s, 0.46 * s, 0.38 * s, 0, Math.PI, 0, true); g.closePath(); g.fill();
  g.fillStyle = ink(C.shellB); for (const [x, y, r] of [[0.02, 0.44, 0.12], [-0.22, 0.36, 0.09], [0.26, 0.36, 0.09], [-0.08, 0.32, 0.06], [0.14, 0.31, 0.06]]) D.ell(g, x * s, y * s, r * s, r * 0.8 * s);
  g.fillStyle = ink(P2.shade(C.shell, -0.2)); D.rect(g, -0.45 * s, 0.24 * s, 0.94 * s, 0.05 * s, 0.02 * s);
  eye(g, ink, -0.64 * s, 0.5 * s, 0.06 * s, -1, P2.shade(C.turtle, -0.15));
  smile(g, ink, -0.72 * s, 0.41 * s, 0.035 * s);
}, { w: 1.5 * s, h: 0.9 * s, name: 'turtle' });
const frog = (s = 4.8) => P2.drawnPiece((g, ink) => {              // front view, sitting
  g.fillStyle = ink(C.frogB); D.ell(g, -0.34 * s, 0.12 * s, 0.2 * s, 0.1 * s); D.ell(g, 0.34 * s, 0.12 * s, 0.2 * s, 0.1 * s);
  g.fillStyle = ink(C.frog); D.ell(g, 0, 0.36 * s, 0.4 * s, 0.33 * s); D.ell(g, 0, 0.72 * s, 0.33 * s, 0.22 * s);
  D.ell(g, -0.2 * s, 0.9 * s, 0.14 * s, 0.14 * s); D.ell(g, 0.2 * s, 0.9 * s, 0.14 * s, 0.14 * s);
  g.fillStyle = ink(C.belly); D.ell(g, 0, 0.3 * s, 0.25 * s, 0.22 * s);
  g.fillStyle = ink(C.frogB); D.ell(g, -0.22 * s, 0.08 * s, 0.1 * s, 0.06 * s); D.ell(g, 0.22 * s, 0.08 * s, 0.1 * s, 0.06 * s);
  eye(g, ink, -0.2 * s, 0.9 * s, 0.1 * s, 0.4); eye(g, ink, 0.2 * s, 0.9 * s, 0.1 * s, -0.4);
  g.fillStyle = ink(C.cheek, 'print'); D.ell(g, -0.25 * s, 0.68 * s, 0.06 * s, 0.035 * s); D.ell(g, 0.25 * s, 0.68 * s, 0.06 * s, 0.035 * s);
  smile(g, ink, 0, 0.68 * s, 0.12 * s, true);
  g.fillStyle = ink(P2.shade(C.frog, 0.2), 'print'); for (const [x, y] of [[-0.28, 0.5], [0.3, 0.46], [-0.1, 0.56], [0.12, 0.6]]) D.ell(g, x * s, y * s, 0.03 * s, 0.03 * s);
}, { w: 1.0 * s, h: 1.08 * s, name: 'frog' });

// a character: its card in a 'talk' group (hops and tilts while speaking), on a hinge that folds up on cue
const talkers = [];
function character([pts, paint], { x, z, yaw = 0, height }) {
  const card = makeCard(pts, { paint, ...H.cardOpts(x, z, 1, null, 1.4), back: 'mirror' });
  const talk = new THREE.Group(); talk.add(card);
  const h = H.popup(null, null, { node: talk, height, x, z, yaw, effects: 1 });
  const c = { h, talk, card, x, z, lines: [] }; talkers.push(c); return c;
}
const CH = {
  duck: character(duck(), { x: -15, z: -0.6, height: 4.2 }),
  fish: character(goldfish(), { x: -2, z: -0.4, height: 3.8 }),
  turtle: character(turtle(), { x: 11, z: -0.8, height: 3.8 }),
  frog: character(frog(), { x: 26, z: -0.8, height: 5.2 }),
};
// speaking: [start, duration] per line (from the voice track)
CH.duck.lines = [[7.6, 1.5]]; CH.fish.lines = [[12.9, 1.4]]; CH.turtle.lines = [[18.0, 1.9]]; CH.frog.lines = [[25.4, 2.0]];

// the tadpole: a card on its own hinge we move along the swim line; legs on a small hinge under the body
const tadPts = tadpole();
const tadCard = makeCard(tadPts[0], { paint: tadPts[1], ...H.cardOpts(-28, 1.4, 1, null, 1.6), back: 'mirror' });
const tadTalk = new THREE.Group(); tadTalk.add(tadCard); tadTalk.position.y = 0.25;
const legPts = tadLegs();
const legCard = makeCard(legPts[0], { paint: legPts[1], ...H.cardOpts(-28, 1.4, 1, null, 1.6), back: 'mirror' });
legCard.rotation.z = Math.PI;
const legPivot = new THREE.Group(); legPivot.position.set(-0.1, 0.2, -0.05); legPivot.add(legCard); legCard.position.set(0.05, 0, 0);
tadTalk.add(legPivot);
const TAD = H.popup(null, null, { node: tadTalk, height: 2.0, x: -30, z: 1.4, yaw: 0, effects: 1 });
TAD.lines = [[6.0, 1.3], [11.3, 1.3], [16.4, 1.3], [20.4, 2.0], [27.7, 0.9]];
const tadBob = { talk: tadTalk, lines: TAD.lines };

// swim path: [t, x, z]; eased between keys
const PATH = [[0, -30, 1.4], [3.4, -30, 1.4], [5.3, -21, 1.6], [9.4, -21, 1.6], [11.0, -8, 1.8], [14.6, -8, 1.8], [16.1, 5, 1.3], [19.9, 5, 1.3],
  [21.0, 15.5, 1.9], [24.8, 15.5, 1.9], [25.9, 19, 1.6], [27.3, 19, 1.6], [27.9, 23.4, 0.6], [99, 23.4, 0.6]];
const ease = (u) => u * u * (3 - 2 * u);
function swimAt(t) {
  for (let i = 0; i < PATH.length - 1; i++) {
    const [t0, x0, z0] = PATH[i], [t1, x1, z1] = PATH[i + 1];
    if (t <= t1) { const u = ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))); return { x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, moving: x1 !== x0 && t > t0 }; }
  }
  return { x: PATH.at(-1)[1], z: PATH.at(-1)[2], moving: false };
}

// ---- the banks and the water's pieces -------------------------------------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
const blades = (w, h, n) => {                    // reed blades: rounded tips, a flat base
  const pts = [[w / 2, 0]];
  for (let i = n - 1; i >= 0; i--) { const cx = -w / 2 + (i + 0.5) * w / n, hh = h * (0.6 + 0.4 * Math.sin(i * 2.3 + 1) ** 2), bw = w / n * 0.42;
    pts.push([cx + bw, hh * 0.55], [cx + bw * 0.3, hh], [cx - bw * 0.3, hh], [cx - bw, hh * 0.55]); }
  pts.push([-w / 2, 0]); return pts;
};
const paintReed = (col) => (P) => { P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.18), 0.5); P.felt(0.5); P.marks('hatch', { color: P2.shade(col, -0.35), alpha: 0.35, size: 0.04, angle: 1.4 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 6 }); };
const K = {
  reeds: () => [blades(between(2.6, 3.6), between(3.2, 4.6), 7), paintReed(rnd() < 0.5 ? C.reed : C.reedB)],
  cattail: () => [P2.fromDrawing((g) => { D.rect(g, -0.32, 0, 0.7, 0.08); for (const [dx, h] of [[-0.25, 1.0], [0.05, 1.25], [0.32, 0.9]]) { D.rect(g, dx - 0.025, 0, 0.05, h); D.rect(g, dx - 0.07, h - 0.35, 0.14, 0.3, 0.07); } }, { w: 0.9, h: 1.35, name: 'cattail' }).map(([x, y]) => [x * 3.4, y * 3.4]),
    (P) => { const { box, g } = P; P.fill(C.reed); P.draw(() => { g.fillStyle = C.cattail; g.fillRect(box.x0, box.y0 + box.h * 0.62, box.w, box.h * 0.4); }); P.marks('dot', { color: '#4a2e1c', alpha: 0.4, size: 0.03, density: 0.5, region: { ...box, y0: box.y0 + box.h * 0.62 } }); P.innerShade('#2a2010', { alpha: 0.3, blurPx: 4 }); }],
  fern: () => [P2.roughen(mound(between(3, 4), between(1.8, 2.4), 9, 0.4), rnd), EX.paintBush({ leaf: C.fern }, { bands: 1, flowers: false })],
  bush: () => [P2.roughen(mound(between(3.6, 5), between(2.2, 2.8), 8, 0.16), rnd), EX.paintBush({ leaf: rnd() < 0.5 ? '#7f9e56' : '#a3ad62' }, { bands: 2, flowers: rnd() < 0.5 })],
  flowers: () => [P2.roughen(mound(4.4, 1.6, 11, 0.25), rnd), EX.paintBush({ leaf: '#7f9a5a' }, { bands: 0, flowers: true, motifs: false })],
  rock: () => { const w = between(2.4, 3.6); return [P2.roughen(mound(w, w * 0.5, 4, 0.1), rnd), EX.paintRock({ stone: C.stone, ink: C.ink })]; },
  mushroom: () => [EX.props.mushroom(between(1.4, 1.8)), EX.paintMushroom({ cap: '#d9684e' })],
};
const lotus = (s = 1.6) => P2.drawnPiece((g, ink) => {            // a pink lotus on its pad (front)
  g.fillStyle = ink(C.pad); D.ell(g, 0, 0.08 * s, 0.75 * s, 0.1 * s); D.rect(g, -0.75 * s, 0, 1.5 * s, 0.08 * s);
  g.fillStyle = ink(C.lotus); for (const [x, y, r] of [[-0.3, 0.32, 0.5], [0.3, 0.32, -0.5]]) D.ell(g, x * s, y * s, 0.14 * s, 0.26 * s, r);
  g.fillStyle = ink(C.lotusB); D.ell(g, 0, 0.42 * s, 0.15 * s, 0.34 * s); for (const [x, r] of [[-0.15, 0.3], [0.15, -0.3]]) D.ell(g, x * s, 0.36 * s, 0.12 * s, 0.28 * s, r);
  g.fillStyle = ink(P2.shade(C.lotus, -0.15), 'print'); D.rect(g, -0.01 * s, 0.2 * s, 0.02 * s, 0.4 * s);
}, { w: 2.1 * s, h: 1.25 * s, name: 'lotus' });
const padCard = (s = 2.4) => P2.drawnPiece((g, ink) => {          // a lily pad tilted up (a low card), for the frog's seat
  g.fillStyle = ink(C.padB); D.ell(g, 0, 0.18 * s, 0.75 * s, 0.18 * s); D.rect(g, -0.75 * s, 0, 1.5 * s, 0.18 * s);
  g.fillStyle = ink(C.pad); D.ell(g, 0, 0.2 * s, 0.6 * s, 0.12 * s);
  g.fillStyle = ink(P2.shade(C.pad, -0.3), 'print'); for (let i = -3; i <= 3; i++) D.rect(g, i * 0.15 * s, 0.1 * s, 0.015 * s, 0.18 * s);
}, { w: 1.6 * s, h: 0.4 * s, name: 'pad' });
const ORDER = ['bush', 'fern', 'reeds', 'cattail', 'rock', 'flowers', 'mushroom'];
function group(x, z, kinds, size = 1) {
  kinds = kinds.slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (inWater(c.x, c.z, -1.2) && !['reeds', 'cattail', 'rock'].includes(kinds[i])) return;
    const [pts, paint] = K[kinds[i]]();
    H.popup(pts, paint, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, sway: ['reeds', 'cattail', 'fern', 'flowers'].includes(kinds[i]) ? 0.6 : 0 });
  });
}
const MIX = [['bush', 'reeds', 'cattail', 'rock', 'flowers'], ['fern', 'reeds', 'mushroom', 'rock'], ['bush', 'flowers', 'cattail', 'fern', 'rock'], ['reeds', 'cattail', 'reeds', 'rock', 'flowers'], ['bush', 'fern', 'flowers', 'mushroom']];
let mi = 0;
for (let x = -60; x <= 66; x += between(6, 8.5)) {      // the far bank (sharp-ish band edge, above the water)
  group(x, shoreN(x) - between(3.5, 5), MIX[mi++ % MIX.length], between(0.9, 1.15));
  if (rnd() < 0.7) group(x + 3, shoreN(x) - between(10, 14), MIX[mi++ % MIX.length], between(1.1, 1.3));
}
for (let x = -58; x <= 66; x += between(6.5, 9)) {      // the near bank (big, blurred, overlapping the bottom edge)
  group(x, shoreS(x) + between(2.5, 4), MIX[mi++ % MIX.length], between(1.15, 1.4));
  if (rnd() < 0.6) group(x + 3.5, shoreS(x) + between(9, 12), MIX[mi++ % MIX.length], between(1.3, 1.5));
}
for (let x = -56; x <= 64; x += between(7, 11)) {       // lotus clumps and reeds on the water, off the swim line
  const z = rnd() < 0.5 ? shoreN(x) + between(1.2, 2.6) : shoreS(x) - between(1.4, 2.8);
  if (Math.abs(x - 26) < 5 && z < 0) continue;
  H.popup(...lotus(between(1.2, 1.7)), { x, z, yaw: (rnd() - 0.5) * 0.3, sway: 0.3 });
  if (rnd() < 0.6) H.popup(...K.reeds(), { x: x + between(1.2, 2.2), z: z + (z < 0 ? -0.8 : 0.8), sway: 0.6 });
}
const frogPad = H.popup(...padCard(3.2), { x: 26, z: -0.5, yaw: 0, order: -50 });
H.popup(...lotus(2.0), { x: 17.5, z: -2.8, yaw: 0, sway: 0.3 });   // the lily pad the tadpole sits sadly by
for (const [x, z, sc] of [[-11, -3.2, 1.5], [-17.8, -3.4, 1.3], [3.5, -3.3, 1.6], [7, 4.3, 1.3], [-25, -3.0, 1.4], [20.5, -3.4, 1.4], [30, -3, 1.5], [-6, 4.5, 1.2]]) { H.popup(...lotus(sc), { x, z, yaw: 0, sway: 0.3 }); H.popup(...K.reeds(), { x: x + 1.6, z: z - 0.6, sway: 0.6, scale: 0.8 }); }

// ---- life: dragonflies, petals, bubbles, cloud shadows --------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 41, wind: [0.9, 0.2] });
life.flyers({ count: 6, colors: ['#7fb7c9', '#a8c9e0', '#8fc0b8'], size: 0.2, roam: 2.2, height: [2.0, 3.0] });
life.fallers({ count: 30, cut: 'petal', colors: [C.lotusB, '#f6e2e2', C.flowerW], size: [0.16, 0.24], land: 9 });
life.motes({ count: 24, colors: ['#eef5ee'], cut: 'disc', size: [0.05, 0.09], rise: 0.3, height: [0.05, 0.8] });
life.cloudShadows({ count: 3, alpha: 0.12 });
const hearts = life.bursts({ capacity: 40, cut: 'petal', colors: [C.lotus, C.lotusB, '#f6eedb'] });

// ---- choreography -----------------------------------------------------------------------------------------------
H.cue(TL.rise, () => { H.setOpen(true); for (const h of [...talkers.map((c) => c.h), TAD]) { h.set(0, 0); h.onStart = null; } });   // characters stay flat until their cue
H.cue(TL.tadUp, () => H.fold(TAD));
H.cue(TL.duckUp, () => H.fold(CH.duck.h));
H.cue(TL.fishUp, () => H.fold(CH.fish.h));
H.cue(TL.turtleUp, () => H.fold(CH.turtle.h));
H.cue(TL.frogUp, () => H.fold(CH.frog.h));
H.cue(TL.frogUp + 0.5, () => { if (hearts && hearts.spawn) hearts.spawn([25.0, 4.0, -0.2], { count: 18 }); });
H.cue(TL.end - 4.6, () => { if (hearts && hearts.spawn) hearts.spawn([24.2, 3.6, 0.2], { count: 22 }); });
H.cue(TL.legs, () => H.recordFlap({ size: 0.15, up: true }));

const speaking = (lines, t) => { for (const [s, d] of lines) if (t >= s && t <= s + d) return (t - s) / d; return -1; };
let legP = 0;
H.onStep((t, dt) => {
  const s = swimAt(t);
  TAD.group.position.x = s.x; TAD.group.position.z = s.z;
  const k = speaking(TAD.lines, t), sad = t > 19.9 && t < 22.6;
  tadTalk.rotation.z = (s.moving ? Math.sin(t * 14) * 0.07 : Math.sin(t * 3) * 0.03) + (k >= 0 ? Math.sin(k * Math.PI * 4) * 0.05 : 0) + (sad ? -0.1 : 0);
  tadTalk.position.y = 0.25 + Math.min(1, legP) * 0.55 + (k >= 0 ? Math.abs(Math.sin(k * Math.PI * 3)) * 0.18 : Math.sin(t * 2.2) * 0.04) + (t > 27.6 && t < 28.6 ? Math.sin((t - 27.6) * Math.PI) * 0.9 : 0);
  // legs: fold down from the body at TL.legs, a spring overshoot
  const u = Math.max(0, t - TL.legs), target = u > 0 ? 1 : 0;
  legP = u <= 0 ? 0 : 1 - Math.exp(-u * 7) * Math.cos(u * 18);
  legPivot.rotation.x = -Math.PI / 2 * (1 - Math.min(1.12, legP)); legPivot.visible = target > 0 || t > TL.legs;
  for (const c of talkers) {
    const kk = speaking(c.lines, t);
    c.talk.rotation.z = kk >= 0 ? Math.sin(kk * Math.PI * 4) * 0.06 : Math.sin(t * 1.6 + c.x) * 0.012;
    c.talk.position.y = kk >= 0 ? Math.abs(Math.sin(kk * Math.PI * 3)) * 0.22 : 0;
  }
  CH.turtle.talk.rotation.z += t > 18 && t < 20 ? Math.sin((t - 18) * 5) * 0.05 : 0;      // a slow head shake
  life.update(dt, H.target);
});
H.onRestart(() => { life.reset(H.target); legP = 0; });

// ---- camera: trucks with the tadpole, pulls back at the end -------------------------------------------------------
const END0 = 28.8;
const cam = (t) => {
  // follow a smoothed tadpole x (averaging the path over a 1.2 s window keeps the truck calm)
  let ax = 0; for (let i = 0; i < 9; i++) ax += swimAt(t - 0.6 + i * 0.15).x; ax /= 9;
  let tx = ax + 3.0, ty = 1.8, tz = -0.2, dist = 29, pitch = 41, az = -0.06;
  if (t < 3.2) { const u = ease(Math.min(1, t / 3.2)); dist = 46 - 17 * u; pitch = 52 - 11 * u; tx = -26 + (ax + 3.0 + 26) * u; }
  if (t > END0) { const u = ease(Math.min(1, (t - END0) / 3.2)); tx = tx + (5.5 - tx) * u; tz = -0.2 - 1.2 * u; dist = 29 + 35 * u; pitch = 41 + 5 * u; az = -0.06 + 0.06 * u; }
  const p = pitch * Math.PI / 180;
  return { tgt: [tx, ty, tz], pos: [tx + Math.sin(az) * Math.cos(p) * dist, ty + Math.sin(p) * dist, tz + Math.cos(az) * Math.cos(p) * dist] };
};
H.setCameraController((t, dt, ctx) => {
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.tgt[0] - 1.5, 1.2, 0.3);
  ctx.fitShadow(ctx.lights, ctx.target);
});

// ---- score: a playful felt-piano in C, 112 bpm, ending on a warm cadence -----------------------------------------
const bar = (chord, mel, bass) => ({ beats: 4, chord, melody: mel, bass });
const SCORE = { bpm: 112, gain: 0.9, fadeOut: 1.5,
  bars: [
    bar([60, 64, 67], [[0, 72], [1, 76], [2, 79], [3, 76]], [[0, 48], [2, 55]]),
    bar([65, 69, 72], [[0, 77], [1.5, 76], [2, 74], [3, 72]], [[0, 53], [2, 60]]),
    bar([67, 71, 74], [[0, 74], [1, 71], [2, 74], [3, 79]], [[0, 55], [2, 50]]),
    bar([60, 64, 67], [[0, 76], [1, 72], [2, 67], [3.5, 72]], [[0, 48], [2, 55]]),
  ],
  bells: [{ t: TL.duckUp + 0.2, midi: 84 }, { t: TL.fishUp + 0.2, midi: 86 }, { t: TL.turtleUp + 0.2, midi: 83 }, { t: TL.legs, midi: 88 }, { t: TL.frogUp + 0.2, midi: 91 }],
  flourishes: [{ t: TL.frogUp + 0.3, notes: [72, 76, 79, 84, 88] }, { t: TL.end - 2.2, notes: [60, 64, 67, 72, 76, 79, 84] }],
};
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));
window.__film = { TL, swimAt, cam }; window.__dbg = () => talkers.map((c) => +c.h.p.toFixed(2)).concat([+TAD.p.toFixed(2)]);
H.start();
