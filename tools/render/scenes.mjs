// Every image on the site is a small plaster model with one brass sphere in it.
// The sphere stands for the business, or the decision, being looked at.
import { Scene, rgb } from './tracer.mjs';

const plaster = { c: rgb('#EDE7DB') };
const stone = { c: rgb('#D3CEC2') };
const slate = { c: rgb('#8A949A') };
const navy = { c: rgb('#2C4153') };
const ink = { c: rgb('#1B2732') };
const brass = { c: rgb('#D9B36A'), metal: true, rough: 0.16 };

const day = (dir, k = 1) => ({
  sun: { dir, c: [1.0 * k, 0.955 * k, 0.865 * k], size: 0.022 },
  sky: [0.3, 0.335, 0.38], bg: rgb('#243746'),
});
const dusk = (dir, k = 1) => ({
  sun: { dir, c: [3.6 * k, 2.95 * k, 2.0 * k], size: 0.02 },
  sky: [0.16, 0.2, 0.26], bg: rgb('#17212B'),
});
const floor = (s, m = plaster, y = 0) => s.box(-200, y - 1, -200, 200, y, 200, m);

/* ---- hero: a stair climbing a blank wall to one tall opening ---- */
function heroScene() {
  const s = new Scene(); floor(s);
  const X = 9.2, w = 1.9, base = 4.2, top = 10.6;        // the opening
  s.box(-60, 0, -3, X, 30, 0, plaster);
  s.box(X + w, 0, -3, 60, 30, 0, plaster);
  s.box(X, top, -3, X + w, 30, 0, plaster);
  s.box(X, 0, -3, X + w, base, 0, plaster);
  s.box(X + w + 0.5, 0, 0, X + w + 1.1, 13.4, 3.0, plaster);              // blade that throws the shadow
  const n = 21, run = 0.62, rise = base / n, x0 = X - n * run;
  for (let i = 0; i < n; i++) s.box(x0 + i * run, 0, 0, i === n - 1 ? X + w + 1.6 : x0 + (i + 1) * run, (i + 1) * rise, 2.5, stone);
  s.box(X + w + 1.6, 0, 0, 60, base, 2.5, stone);
  const k = 12; s.sphere(x0 + (k + 0.5) * run, (k + 1) * rise + 0.3, 1.55, 0.3, brass);
  return s;
}

/* ---- closing band: deep navy fins, light arriving between them ---- */
function finsScene() {
  const s = new Scene(); floor(s, navy);
  s.box(-60, 0, -14, 60, 40, -12, navy);
  for (let i = 0; i < 9; i++) s.box(1 + i * 2.6, 0, -9, 1.45 + i * 2.6, 13, -3, navy);
  s.box(0, 13, -12, 60, 13.6, -2.5, navy);
  s.sphere(4.0, 0.42, 1.4, 0.42, brass);
  return s;
}

/* ---- expertise ---- */
function forkScene() { // strategy: one landing, two ways up
  const s = new Scene(); floor(s);
  s.box(-1.6, 0, -1.6, 1.6, 1.2, 1.8, plaster);
  for (let i = 0; i < 4; i++) s.box(-1.6, 0, 1.8 + i * 0.5, 1.6, 1.2 - (i + 1) * 0.24, 2.3 + i * 0.5, plaster);
  for (let i = 0; i < 9; i++) s.box(1.6 + i * 0.5, 0, -1.6, 2.1 + i * 0.5, 1.2 + (i + 1) * 0.26, 0.6, plaster);
  s.box(6.1, 0, -1.6, 9, 3.54, 0.6, plaster);
  for (let i = 0; i < 9; i++) s.box(-2.1 - i * 0.5, 0, -1.6, -1.6 - i * 0.5, 1.2 + (i + 1) * 0.13, 0.6, plaster);
  s.box(-14, 0, -1.6, -6.1, 2.37, 0.6, plaster);
  s.box(-14, 0, -3.4, 14, 1.2, -1.6, stone); s.box(-30, 0, -4.4, 30, 9, -3.4, plaster);
  s.sphere(0, 1.2 + 0.34, 0.1, 0.34, brass);
  return s;
}
function channelScene() { // operations: work moving through stages without catching
  const s = new Scene(); floor(s);
  const L = 3.2;
  for (let i = 0; i < 5; i++) {
    const x = -8 + i * L, h = 4.2 - i * 0.72;
    s.box(x, 0, -1.1, x + L, h, 1.1, plaster);
    s.box(x, h, -1.1, x + L, h + 0.42, -0.72, plaster); s.box(x, h, 0.72, x + L, h + 0.42, 1.1, plaster);
    if (i !== 2) s.sphere(x + L * 0.5, h + 0.4, 0, 0.4, i === 3 ? brass : plaster);
  }
  s.box(8, 0, -2.2, 12, 0.6, 2.2, plaster);
  s.box(-30, 0, -5, 30, 12, -4, plaster);
  return s;
}
function portalsScene() { // decisions: openings lined up so you can see through
  const s = new Scene(); floor(s);
  const g = [[0, 5.2, 5.4], [-4, 4.0, 4.6], [-8, 2.9, 3.9], [-12, 1.9, 3.2]];
  g.forEach(([z, w, h], i) => {
    const m = i % 2 ? stone : plaster;
    s.box(-30, 0, z - 0.7, -w / 2, 14, z, m); s.box(w / 2, 0, z - 0.7, 30, 14, z, m); s.box(-w / 2, h, z - 0.7, w / 2, 14, z, m);
  });
  s.box(-30, 0, -20, 30, 14, -19, navy);
  s.sphere(0, 0.45, -14.4, 0.45, brass);
  return s;
}
function bridgeScene() { // transition: the last span not yet laid
  const s = new Scene(); floor(s, plaster, -3);
  s.box(-16, -3, -2.6, -4.2, 2.6, 2.6, plaster); s.box(4.4, -3, -2.6, 16, 2.6, 2.6, plaster);
  s.box(4.4, 2.6, -2.6, 16, 5.4, -1.4, plaster); s.box(-16, 2.6, -2.6, -8, 4.1, -1.4, plaster);
  for (let i = 0; i < 6; i++) if (i !== 4) s.box(-4.2 + i * 1.433, 2.34, -1.1, -4.2 + i * 1.433 + 1.33, 2.6, 1.1, stone);
  s.box(-4.4, 2.08, -0.75, 4.6, 2.34, -0.5, plaster); s.box(-4.4, 2.08, 0.5, 4.6, 2.34, 0.75, plaster);
  s.box(-40, -3, -9, 40, 20, -8, plaster);
  s.sphere(-2.2, 2.98, 0, 0.38, brass);
  return s;
}

/* ---- industries: one street, five businesses ---- */
const tree = (s, x, z, h = 1.5, r = 0.62) => { s.cylinder(x, z, 0.05, 0, h, stone); s.sphere(x, h + r * 0.7, z, r, plaster); };
function windows(s, x0, x1, y0, y1, z, nx, ny, mat = slate, gap = 0.34) {
  const w = (x1 - x0) / nx, h = (y1 - y0) / ny;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++)
    s.box(x0 + i * w + w * gap / 2, y0 + j * h + h * gap / 2, z, x0 + (i + 1) * w - w * gap / 2, y0 + (j + 1) * h - h * gap / 2, z + 0.03, mat);
}
export const STREET = { growing: -17.2, retail: -8.4, manufacturing: 1.4, professional: 10.2, hospitality: 17.4 };
function streetScene(ball = -13.4) {
  const s = new Scene(); floor(s);
  s.box(-26, 0, -4.4, 26, 0.16, 3.4, plaster);                       // plinth
  // a workshop with its extension still in frame
  let x = STREET.growing;
  s.gable(x - 2.4, x + 0.4, 0.16, 2.5, 3.9, -2.6, 1.2, plaster); s.box(x - 1.5, 0.16, 1.2, x - 0.5, 1.7, 1.24, slate);
  for (const px of [0.6, 1.9, 3.2]) for (const pz of [-2.5, -0.7, 1.1]) s.box(x + px - 0.07, 0.16, pz - 0.07, x + px + 0.07, 3.3, pz + 0.07, stone);
  for (const pz of [-2.5, -0.7, 1.1]) for (const h of [1.75, 3.3]) s.box(x + 0.5, h - 0.07, pz - 0.07, x + 3.3, h + 0.07, pz + 0.07, stone);
  for (const px of [0.6, 1.9, 3.2]) s.box(x + px - 0.07, 3.23, -2.5, x + px + 0.07, 3.37, 1.1, stone);
  // shops in front, warehouse behind
  x = STREET.retail;
  s.box(x - 3.4, 0.16, -3.6, x + 3.6, 3.7, 0, plaster); s.box(x - 3.4, 0.16, 0, x + 3.6, 2.3, 1.3, plaster);
  for (let i = 0; i < 5; i++) s.box(x - 3.15 + i * 1.36, 0.16, 1.3, x - 3.15 + i * 1.36 + 1.06, 1.55, 1.33, slate);
  s.box(x - 3.6, 1.72, 1.3, x + 3.8, 1.82, 2.2, plaster);
  for (let i = 0; i < 4; i++) s.box(x - 2.9 + i * 0.95, 2.3, 0.15, x - 2.25 + i * 0.95, 2.3 + 0.4 + (i % 2) * 0.35, 0.8, stone);
  // sawtooth roof and stack
  x = STREET.manufacturing;
  s.box(x - 3.9, 0.16, -3.4, x + 3.9, 2.5, 1.2, plaster);
  for (let i = 0; i < 5; i++) s.ramp(x - 3.9 + i * 1.56, x - 3.9 + (i + 1) * 1.56, 2.5, 3.85, 2.52, -3.4, 1.2, plaster);
  windows(s, x - 3.6, x + 1.6, 0.7, 2.1, 1.2, 7, 1); s.box(x + 2.0, 0.16, 1.2, x + 3.5, 1.95, 1.23, slate);
  s.cylinder(x + 4.6, -1.8, 0.4, 0.16, 7.2, plaster); s.cylinder(x + 4.6, -1.8, 0.48, 6.7, 6.95, stone);
  // office tower with fins
  x = STREET.professional;
  s.box(x - 1.7, 0.16, -3.0, x + 1.7, 10.2, 0.4, slate); s.box(x - 1.9, 10.2, -3.2, x + 1.9, 10.5, 0.75, plaster); s.box(x - 2.3, 0.16, -3.2, x + 2.3, 1.5, 1.2, plaster);
  for (let i = 0; i < 9; i++) s.box(x - 1.78 + i * 0.425, 1.5, 0.4, x - 1.63 + i * 0.425, 10.2, 0.72, plaster);
  for (let i = 0; i < 9; i++) s.box(x - 1.78, 1.5, -3.0 + i * 0.4, x - 1.7, 10.2, -2.86 + i * 0.4, plaster);
  for (let j = 1; j < 7; j++) s.box(x - 1.75, 1.5 + j * 1.25, 0.4, x + 1.75, 1.58 + j * 1.25, 0.6, plaster);
  // stepped hotel with balconies
  x = STREET.hospitality;
  for (let j = 0; j < 5; j++) {
    const b = 0.16 + j * 1.15, r = x + 3.5 - j * 0.62;
    s.box(x - 2.4, b, -3.2, r, b + 1.15, 0, slate); s.box(x - 2.55, b + 1.03, -3.3, r + 0.1, b + 1.15, 0.95, plaster);
    s.box(x - 2.55, b + 1.15, 0.87, r + 0.1, b + 1.42, 0.95, plaster);
    for (let i = 0; i * 1.18 < r - x + 2.4; i++) s.box(x - 2.55 + i * 1.18, b, -0.1, x - 2.45 + i * 1.18, b + 1.1, 0.9, plaster);
  }
  s.box(x - 2.6, 0.16, -3.4, x - 2.4, 6.3, 1, plaster);
  [[-21.6, 0.4], [-20.9, 2.0], [-3.1, 2.4], [6.9, 2.2], [13.1, 2.3], [22.4, 1.6], [23.6, -0.6], [-12.2, -1.6]].forEach(([a, z], i) => tree(s, a, z, 1.2 + (i % 3) * 0.3, 0.5 + (i % 2) * 0.16));
  s.sphere(ball, 0.16 + 0.36, 2.5, 0.36, brass);
  return s;
}

/* ---- approach and about ---- */
function basinScene() { // stepped basin seen from above, the point at the centre
  const s = new Scene(); floor(s, plaster, -3);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = 2.2 + i * 1.05, b = i === n - 1 ? 80 : a + 1.05, h = -2.6 + i * 0.43;
    s.box(-b, -3, a, b, h, b, plaster); s.box(-b, -3, -b, b, h, -a, plaster); s.box(-b, -3, -a, -a, h, a, plaster); s.box(a, -3, -a, b, h, a, plaster);
  }
  s.sphere(0.5, -2.5, 0.3, 0.5, brass);
  return s;
}
function colonnadeScene() {
  const s = new Scene(); floor(s);
  s.box(-6.4, 0, -60, -5.4, 11, 10, plaster);
  for (let i = 0; i < 10; i++) s.box(2.6, 0, 1 - i * 4.4, 3.7, 8.6, 2.1 - i * 4.4, plaster);
  s.box(-6.4, 8.6, -60, 3.9, 9.5, 8, plaster);
  s.box(-6.4, 0, -44, 12, 12, -43, plaster);
  s.sphere(-1.1, 0.5, -8.2, 0.5, brass);
  return s;
}

/* ---- insights ---- */
function mazeScene() { // decide what the question is before setting off
  const s = new Scene(); floor(s);
  const w = (x0, z0, x1, z1) => s.box(Math.min(x0, x1) - 0.16, 0, Math.min(z0, z1) - 0.16, Math.max(x0, x1) + 0.16, 1.25, Math.max(z0, z1) + 0.16, plaster);
  [[-7, -5, 7, -5], [-7, 5, -1, 5], [1, 5, 7, 5], [-7, -5, -7, 5], [7, -5, 7, 5], [-5, 3, -1, 3], [1, 3, 1, 5], [-1, 3, -1, 5], [3, 3, 7, 3], [-5, 3, -5, -1], [-3, 1, 1, 1], [3, 3, 3, -1],
    [-3, 1, -3, -3], [-5, -3, -3, -3], [-1, -1, 3, -1], [-1, -1, -1, -5], [1, -3, 5, -3], [5, -3, 5, 1]].forEach((a) => w(...a));
  s.sphere(0, 0.5, 6.6, 0.5, brass);
  return s;
}
function crossingScene() { // three lines of sight, one position
  const s = new Scene(); floor(s);
  [[0.42, 0.62], [1.46, 0.95], [2.5, 1.28]].forEach(([ry, y], i) => {
    const off = [[0, 0.75], [-0.72, -0.2], [0.68, -0.45]][i];
    s.box(off[0] - 14, y - 0.12, off[1] - 0.16, off[0] + 14, y, off[1] + 0.16, i === 1 ? stone : plaster, ry);
  });
  s.box(-0.55, 0, -0.55, 0.55, 0.3, 0.55, plaster); s.sphere(0, 0.62, 0.02, 0.32, brass);
  return s;
}
function handoverScene() { // two good processes that do not meet
  const s = new Scene(); floor(s);
  s.ramp(-9, -0.95, 0, 4.3, 2.2, -1.2, 1.2, plaster); s.ramp(0.95, 9, 0, 2.0, 0.5, -1.2, 1.2, plaster);
  s.box(-16, 0, -1.2, -9, 4.3, 1.2, plaster); s.box(9, 0, -1.2, 16, 0.5, 1.2, plaster);
  s.box(-40, 0, -6, 40, 16, -5, stone);
  s.sphere(0, 0.42, 0.2, 0.42, brass);
  return s;
}
function twistScene() { // everything turns except the core
  const s = new Scene(); floor(s);
  for (let i = 0; i < 11; i++) s.box(-2.2, 0.25 + i * 0.62, -2.2, 2.2, 0.62 + i * 0.62, 2.2, i % 2 ? stone : plaster, i * 0.105);
  s.box(-0.9, 0, -0.9, 0.9, 7.3, 0.9, slate);
  s.sphere(0, 7.3 + 0.45, 0, 0.45, brass);
  s.box(-40, 0, -9, 40, 24, -8, plaster);
  return s;
}

const shot = (from, to, fov, shift) => ({ from, to, fov, shift });
const one = (x, w = 1, y = 2.2, h = 9) => ({ cam: shot([x - 5.5, h, 21], [x, y, -0.6], 23 * w) });
const am = day([-0.72, 0.62, 0.42], 1.08);
const pm = day([0.7, 0.62, 0.42], 1.08);

export const scenes = {
  hero: { w: 2000, h: 1125, make: heroScene, ...day([0.7, 0.66, 0.46], 1.12), cam: shot([2.2, 4.4, 24], [2.2, 4.4, 0], 26, [0, 0.16]) },
  'hero-tall': { w: 900, h: 1250, make: heroScene, ...day([0.7, 0.66, 0.46], 1.12), cam: shot([6.4, 4.4, 24], [6.4, 4.4, 0], 32, [0, 0.42]) },
  fins: { w: 1900, h: 870, make: finsScene, ...dusk([0.62, 0.55, 0.42], 0.8), cam: shot([2.5, 2.4, 17], [2.5, 2.4, 0], 32, [0, 0.38]) },
  strategy: { w: 1800, h: 1350, make: forkScene, ...pm, cam: shot([1.6, 4.6, 15], [0.4, 1.7, 0], 33) },
  operations: { w: 1800, h: 1350, make: channelScene, ...am, cam: shot([4.5, 8.2, 14], [0, 1.9, 0], 38) },
  decisions: { w: 1800, h: 1350, make: portalsScene, ...day([-0.55, 0.75, 0.55]), cam: shot([0.5, 1.9, 13], [0, 2.1, 0], 38) },
  transition: { w: 1800, h: 1350, make: bridgeScene, ...am, cam: shot([4.2, 6.6, 16], [0, 1.4, 0], 34) },
  street: { w: 2400, h: 834, make: () => streetScene(-3.2), ...am, cam: shot([0, 9, 54], [0, 3.6, 0], 17.6, [0, 0.12]) },
  growing: { w: 1040, h: 780, make: () => streetScene(-15.4), ...am, ...one(-16.8, 1.0, 1.7) },
  retail: { w: 1800, h: 1350, make: () => streetScene(-6.4), ...am, ...one(-8.2, 1.15, 1.6) },
  manufacturing: { w: 1800, h: 1350, make: () => streetScene(3.4), ...am, ...one(1.9, 1.35, 2.6) },
  professional: { w: 1040, h: 780, make: () => streetScene(10.4), ...am, ...one(10.2, 1.75, 4.9, 11) },
  hospitality: { w: 1040, h: 780, make: () => streetScene(18.6), ...am, ...one(17.9, 1.3, 2.7) },
  basin: { w: 1300, h: 960, make: basinScene, ...day([-0.7, 0.62, 0.35]), cam: shot([4.5, 17, 13], [0.2, -2.2, 0.4], 36) },
  colonnade: { w: 1000, h: 1250, make: colonnadeScene, ...day([0.78, 0.66, 0.3], 1.25), cam: shot([-1.6, 2.1, 12], [-1.6, 2.1, 0], 46, [0, 0.42]) },
  maze: { w: 1800, h: 1200, make: mazeScene, ...am, cam: shot([4, 17, 15], [0, 0, 0.8], 38) },
  crossing: { w: 1800, h: 1200, make: crossingScene, ...day([-0.6, 0.7, -0.3]), cam: shot([1.2, 9.5, 6.4], [0, 0.3, 0], 38) },
  handover: { w: 1800, h: 1200, make: handoverScene, ...am, cam: shot([0.6, 3.6, 15], [0.2, 2.1, 0], 34) },
  twist: { w: 1800, h: 1200, make: twistScene, ...am, cam: shot([2.4, 5.4, 19], [0.8, 4.0, 0], 32) },
};
