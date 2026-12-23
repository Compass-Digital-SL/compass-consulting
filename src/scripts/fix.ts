// "Taking a fix": the geometry behind the approach diagram.
// t runs from 0 (Discover) to 4 (Evaluate). Pure, so the page can also draw it at build time.
type P = [number, number];
export const landmarks: { at: P; name: string; label: P; anchor: 'start' | 'end' | 'middle' }[] = [
  { at: [84, 150], name: 'Numbers', label: [84, 118], anchor: 'middle' },
  { at: [612, 440], name: 'Market', label: [612, 487], anchor: 'middle' },
  { at: [155, 593], name: 'People', label: [185, 600], anchor: 'start' },
];
const start: P = [250, 400], goal: P = [560, 96], via: P = [420, 330], drift: P = [452, 262];
export const goalPoint = goal;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const at = (list: number[], t: number) => { const i = Math.min(3, Math.floor(t)); return lerp(list[i], list[i + 1], t - i); };
const curve = (k: number): P => [0, 1].map((c) => (1 - k) ** 2 * start[c] + 2 * k * (1 - k) * via[c] + k * k * drift[c]) as P;
const f = (n: number) => n.toFixed(1);

function cross(a: P, b: P, c: P, d: P): P | null {
  const r: P = [b[0] - a[0], b[1] - a[1]], s: P = [d[0] - c[0], d[1] - c[1]], q = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(q) < 1e-6) return null;
  const k = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / q;
  return [a[0] + r[0] * k, a[1] + r[1] * k];
}

export function geometry(t: number) {
  t = Math.max(0, Math.min(4, t));
  const spread = at([1.35, 1, 0, 0, 0.12], t);     // how far the three readings disagree
  const reach = at([0.2, 1, 1, 1, 1], t);          // how far each sight line has been drawn
  const travel = at([0, 0, 0, 1, 1], t);           // progress along the real path
  const pos = curve(travel);
  const off = [36, 34, 36];                         // same side for all three, so the triangle encloses the position
  const ends = landmarks.map((l, i) => {
    const d: P = [pos[0] - l.at[0], pos[1] - l.at[1]], len = Math.hypot(...d);
    const aim: P = [pos[0] - (d[1] / len) * off[i] * spread, pos[1] + (d[0] / len) * off[i] * spread];
    const k = ((len + 95) / len) * reach;
    return { a: l.at, aim, b: [l.at[0] + (aim[0] - l.at[0]) * k, l.at[1] + (aim[1] - l.at[1]) * k] as P };
  });
  const tri = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => cross(ends[i].a, ends[i].aim, ends[j].a, ends[j].aim) ?? pos);
  const steps = 24, trail = Array.from({ length: steps + 1 }, (_, i) => curve((travel * i) / steps));
  return {
    lines: ends.map((e) => ({ x1: f(e.a[0]), y1: f(e.a[1]), x2: f(e.b[0]), y2: f(e.b[1]) })),
    lineOpacity: at([0.9, 1, 1, 0.18, 1], t),
    tri: tri.map((p) => p.map(f).join(',')).join(' '),
    triOpacity: t < 1 ? Math.max(0, (t - 0.8) * 5) : at([1, 1, 0, 0, 0.9], t),   // only once the lines have met
    x: f(pos[0]), y: f(pos[1]),
    point: at([0, 0.25, 1, 1, 1], t),
    course: `M${start.map(f)}L${goal.map(f)}`, courseOpacity: at([0, 0, 1, 0.55, 0.25], t),
    trail: 'M' + trail.map((p) => p.map(f).join(',')).join('L'), trailOpacity: at([0, 0, 0, 1, 1], t),
    next: `M${f(pos[0])},${f(pos[1])}L${goal.map(f)}`, nextOpacity: at([0, 0, 0, 0, 1], t),
    goal: at([0.25, 0.25, 1, 1, 1], t),
  };
}
