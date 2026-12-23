// A small CPU path tracer for the plaster model imagery on this site.
// Primitives: convex solids (sets of planes), spheres, upright cylinders.
// Light: one soft sun plus a uniform sky. No dependencies.

export const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return [lin(n >> 16), lin((n >> 8) & 255), lin(n & 255)];
};

/* ---------- scene building ---------- */

const rotY = (v, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};

export class Scene {
  constructor() { this.prims = []; }

  // planes: [nx, ny, nz, d] with inside where n.p <= d; bounds in local space
  convex(planes, min, max, mat, { at = [0, 0, 0], ry = 0 } = {}) {
    const ps = planes.map(([x, y, z, d]) => {
      const l = Math.hypot(x, y, z);
      const n = rotY([x / l, y / l, z / l], ry);
      return [...n, d / l + n[0] * at[0] + n[1] * at[1] + n[2] * at[2]];
    });
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) {
      const c = rotY([i & 1 ? max[0] : min[0], i & 2 ? max[1] : min[1], i & 4 ? max[2] : min[2]], ry);
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k] + at[k]); hi[k] = Math.max(hi[k], c[k] + at[k]); }
    }
    this.prims.push({ t: 0, ps, lo, hi, mat });
    return this;
  }

  // box from corner to corner, optionally turned about its own centre
  box(x0, y0, z0, x1, y1, z1, mat, ry = 0) {
    const h = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2];
    return this.convex(
      [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]],
      h.map((v) => -v), h, mat, { at: [x0 + h[0], y0 + h[1], z0 + h[2]], ry });
  }

  // solid whose top slopes from height ya (at x0) to yb (at x1)
  ramp(x0, x1, y0, ya, yb, z0, z1, mat, ry = 0, about = null) {
    const c = about ?? [(x0 + x1) / 2, 0, (z0 + z1) / 2];
    const L = x1 - x0, s = (yb - ya) / L;
    return this.convex(
      [[1, 0, 0, x1 - c[0]], [-1, 0, 0, c[0] - x0], [0, -1, 0, -y0], [0, 0, 1, z1 - c[2]], [0, 0, -1, c[2] - z0],
        [-s, 1, 0, ya - s * (x0 - c[0])]],
      [x0 - c[0], y0, z0 - c[2]], [x1 - c[0], Math.max(ya, yb), z1 - c[2]], mat, { at: [c[0], 0, c[2]], ry });
  }

  // gabled block, ridge running along z
  gable(x0, x1, y0, eave, ridge, z0, z1, mat) {
    const cx = (x0 + x1) / 2, w = (x1 - x0) / 2, s = (ridge - eave) / w;
    return this.convex(
      [[1, 0, 0, w], [-1, 0, 0, w], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0], [s, 1, 0, ridge], [-s, 1, 0, ridge]],
      [-w, y0, z0], [w, ridge, z1], mat, { at: [cx, 0, 0] });
  }

  sphere(x, y, z, r, mat) {
    this.prims.push({ t: 1, c: [x, y, z], r, lo: [x - r, y - r, z - r], hi: [x + r, y + r, z + r], mat });
    return this;
  }

  cylinder(x, z, r, y0, y1, mat) {
    this.prims.push({ t: 2, c: [x, 0, z], r, y0, y1, lo: [x - r, y0, z - r], hi: [x + r, y1, z + r], mat });
    return this;
  }
}

/* ---------- bounding volume tree, flattened ---------- */

export function compile(scene) {
  const P = scene.prims, order = [], nodes = [];
  const build = (ids) => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const i of ids) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i].lo[k]); hi[k] = Math.max(hi[k], P[i].hi[k]); }
    const me = nodes.length;
    nodes.push({ lo, hi, a: 0, n: 0, skip: 0 });
    if (ids.length <= 2) { nodes[me].a = order.length; nodes[me].n = ids.length; order.push(...ids); } else {
      const ext = hi.map((h, k) => h - lo[k]);
      const ax = ext.indexOf(Math.max(...ext));
      ids.sort((p, q) => P[p].lo[ax] + P[p].hi[ax] - P[q].lo[ax] - P[q].hi[ax]);
      const m = ids.length >> 1;
      build(ids.slice(0, m)); build(ids.slice(m));
    }
    nodes[me].skip = nodes.length;
  };
  build(P.map((_, i) => i));
  const N = nodes.length, box = new Float64Array(N * 6), meta = new Int32Array(N * 3);
  nodes.forEach((n, i) => { box.set([...n.lo, ...n.hi], i * 6); meta.set([n.a, n.n, n.skip], i * 3); });
  return { N, box, meta, prims: order.map((i) => {
    const p = P[i];
    return { ...p, pl: p.ps ? Float64Array.from(p.ps.flat()) : null };
  }) };
}

const H = { t: 0, nx: 0, ny: 0, nz: 0, mat: null };

function hit(S, ox, oy, oz, dx, dy, dz, tmax, any) {
  const { N, box, meta, prims } = S;
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
  let best = tmax, found = false, i = 0;
  while (i < N) {
    const b = i * 6;
    let t0 = (box[b] - ox) * ix, t1 = (box[b + 3] - ox) * ix;
    let lo = t0 < t1 ? t0 : t1, hi = t0 < t1 ? t1 : t0;
    t0 = (box[b + 1] - oy) * iy; t1 = (box[b + 4] - oy) * iy;
    if (t0 > t1) { const s = t0; t0 = t1; t1 = s; }
    if (t0 > lo) lo = t0; if (t1 < hi) hi = t1;
    t0 = (box[b + 2] - oz) * iz; t1 = (box[b + 5] - oz) * iz;
    if (t0 > t1) { const s = t0; t0 = t1; t1 = s; }
    if (t0 > lo) lo = t0; if (t1 < hi) hi = t1;
    if (hi < lo || hi < 0 || lo > best) { i = meta[i * 3 + 2]; continue; }
    const a = meta[i * 3], n = meta[i * 3 + 1];
    for (let k = a; k < a + n; k++) {
      const p = prims[k];
      if (p.t === 0) {
        const pl = p.pl; let tn = -1e30, tf = 1e30, ni = -1, ok = true;
        for (let q = 0; q < pl.length; q += 4) {
          const dn = pl[q] * dx + pl[q + 1] * dy + pl[q + 2] * dz;
          const ds = pl[q + 3] - (pl[q] * ox + pl[q + 1] * oy + pl[q + 2] * oz);
          if (Math.abs(dn) < 1e-12) { if (ds < 0) { ok = false; break; } continue; }
          const t = ds / dn;
          if (dn < 0) { if (t > tn) { tn = t; ni = q; } } else if (t < tf) tf = t;
          if (tn > tf) { ok = false; break; }
        }
        if (ok && tn > 1e-5 && tn < best && ni >= 0) {
          best = tn; found = true; if (any) return true;
          H.nx = pl[ni]; H.ny = pl[ni + 1]; H.nz = pl[ni + 2]; H.mat = p.mat;
        }
      } else if (p.t === 1) {
        const cx = ox - p.c[0], cy = oy - p.c[1], cz = oz - p.c[2];
        const bq = cx * dx + cy * dy + cz * dz, c = cx * cx + cy * cy + cz * cz - p.r * p.r, d = bq * bq - c;
        if (d > 0) {
          const t = -bq - Math.sqrt(d);
          if (t > 1e-5 && t < best) {
            best = t; found = true; if (any) return true;
            H.nx = (cx + dx * t) / p.r; H.ny = (cy + dy * t) / p.r; H.nz = (cz + dz * t) / p.r; H.mat = p.mat;
          }
        }
      } else {
        const cx = ox - p.c[0], cz = oz - p.c[2];
        const A = dx * dx + dz * dz, B = cx * dx + cz * dz, C = cx * cx + cz * cz - p.r * p.r, d = B * B - A * C;
        if (d > 0) {
          const t = (-B - Math.sqrt(d)) / A, y = oy + dy * t;
          if (t > 1e-5 && t < best && y > p.y0 && y < p.y1) {
            best = t; found = true; if (any) return true;
            H.nx = (cx + dx * t) / p.r; H.ny = 0; H.nz = (cz + dz * t) / p.r; H.mat = p.mat;
          }
        }
        for (const yc of [p.y0, p.y1]) {
          const t = (yc - oy) * iy; if (!(t > 1e-5 && t < best)) continue;
          const x = cx + dx * t, z = cz + dz * t;
          if (x * x + z * z < p.r * p.r) {
            best = t; found = true; if (any) return true;
            H.nx = 0; H.ny = yc === p.y1 ? 1 : -1; H.nz = 0; H.mat = p.mat;
          }
        }
      }
    }
    i++;
  }
  H.t = best;
  return found;
}

/* ---------- rendering ---------- */

const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Renders rows y0..y1. Returns colour (rgb), albedo (rgb), normal (xyz) and depth per pixel.
export function renderRows(S, cfg, W, Hh, y0, y1, spp) {
  const { cam, sun, sky, bg } = cfg;
  const f = norm(cam.to.map((c, i) => c - cam.from[i]));
  const r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const k = Math.tan(((cam.fov ?? 35) * Math.PI) / 360);
  const [shx, shy] = cam.shift ?? [0, 0];
  const L = norm(sun.dir), sr = sun.size ?? 0.02;
  const Lu = norm(cross(L, Math.abs(L[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), Lv = cross(L, Lu);
  const out = new Float32Array(W * (y1 - y0) * 10);
  let seed = (y0 * 7919 + 104729) >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  for (let i = 0; i < 20; i++) rnd();
  const cap = cfg.clamp ?? 6, bounces = cfg.bounces ?? 4;

  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    let R = 0, G = 0, B = 0, aR = 0, aG = 0, aB = 0, nX = 0, nY = 0, nZ = 0, dep = 0;
    const jx = rnd(), jy = rnd();
    for (let s = 0; s < spp; s++) {
      const sx = (((x + ((jx + s * 0.7548776662) % 1)) / W) * 2 - 1 + shx) * k * (W / Hh);
      const sy = (1 - ((y + ((jy + s * 0.5698402909) % 1)) / Hh) * 2 + shy) * k;
      let dx = f[0] + r[0] * sx + u[0] * sy, dy = f[1] + r[1] * sx + u[1] * sy, dz = f[2] + r[2] * sx + u[2] * sy;
      let l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      let ox = cam.from[0], oy = cam.from[1], oz = cam.from[2];
      let tr = 1, tg = 1, tb = 1, cr = 0, cg = 0, cb = 0, spec = true;
      for (let b = 0; b <= bounces; b++) {
        if (!hit(S, ox, oy, oz, dx, dy, dz, 1e9, false)) {
          const e = b === 0 ? bg : sky;
          let g = 1; if (b > 0 && spec) g = 0.35 + 0.9 * Math.max(0, dy);
          let er = e[0] * g, eg = e[1] * g, eb = e[2] * g;
          if (b === 0) { aR += 1; aG += 1; aB += 1; dep += 1e4; }
          cr += tr * er; cg += tg * eg; cb += tb * eb; break;
        }
        const t = H.t, m = H.mat; let nx = H.nx, ny = H.ny, nz = H.nz;
        ox += dx * t; oy += dy * t; oz += dz * t;
        const col = m.c;
        if (b === 0) { aR += m.metal ? 1 : col[0]; aG += m.metal ? 1 : col[1]; aB += m.metal ? 1 : col[2]; nX += nx; nY += ny; nZ += nz; dep += t; }
        ox += nx * 1e-4; oy += ny * 1e-4; oz += nz * 1e-4;
        // direct sun, sampled over its disc for soft shadow edges
        const a1 = Math.sqrt(rnd()) * sr, a2 = rnd() * 6.283185307;
        const lu = a1 * Math.cos(a2), lv = a1 * Math.sin(a2);
        let lx = L[0] + Lu[0] * lu + Lv[0] * lv, ly = L[1] + Lu[1] * lu + Lv[1] * lv, lz = L[2] + Lu[2] * lu + Lv[2] * lv;
        l = Math.hypot(lx, ly, lz); lx /= l; ly /= l; lz /= l;
        const nl = nx * lx + ny * ly + nz * lz;
        if (m.metal) {
          // rough mirror
          const dn = 2 * (dx * nx + dy * ny + dz * nz), q = m.rough ?? 0.2;
          let gx, gy, gz, gl;
          do { gx = rnd() * 2 - 1; gy = rnd() * 2 - 1; gz = rnd() * 2 - 1; gl = gx * gx + gy * gy + gz * gz; } while (gl > 1);
          const rx = dx - dn * nx, ry = dy - dn * ny, rz = dz - dn * nz;
          if (nl > 0) {
            const hl = Math.max(0, rx * lx + ry * ly + rz * lz) ** (2 / (q * q));
            if (hl > 0.002 && !hit(S, ox, oy, oz, lx, ly, lz, 1e9, true)) {
              const w = hl * 1.6;
              cr += tr * col[0] * sun.c[0] * w; cg += tg * col[1] * sun.c[1] * w; cb += tb * col[2] * sun.c[2] * w;
            }
          }
          dx = rx + gx * q; dy = ry + gy * q; dz = rz + gz * q;
          l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
          if (dx * nx + dy * ny + dz * nz <= 0) break;
          tr *= col[0]; tg *= col[1]; tb *= col[2]; spec = true; continue;
        }
        if (nl > 0 && !hit(S, ox, oy, oz, lx, ly, lz, 1e9, true)) {
          let vr = tr * col[0] * sun.c[0] * nl, vg = tg * col[1] * sun.c[1] * nl, vb = tb * col[2] * sun.c[2] * nl;
          if (b > 0) { const mx = Math.max(vr, vg, vb); if (mx > cap) { const q = cap / mx; vr *= q; vg *= q; vb *= q; } }
          cr += vr; cg += vg; cb += vb;
        }
        tr *= col[0]; tg *= col[1]; tb *= col[2];
        if (b > 1) { const q = Math.max(tr, tg, tb); if (rnd() > q) break; tr /= q; tg /= q; tb /= q; }
        // cosine weighted bounce
        const zz = 1 - 2 * rnd(), ph = rnd() * 6.283185307, rr = Math.sqrt(1 - zz * zz);
        dx = nx + rr * Math.cos(ph); dy = ny + rr * Math.sin(ph); dz = nz + zz;
        l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; spec = false;
      }
      R += cr; G += cg; B += cb;
    }
    const o = ((y - y0) * W + x) * 10;
    out[o] = R / spp; out[o + 1] = G / spp; out[o + 2] = B / spp;
    out[o + 3] = aR / spp; out[o + 4] = aG / spp; out[o + 5] = aB / spp;
    out[o + 6] = nX / spp; out[o + 7] = nY / spp; out[o + 8] = nZ / spp; out[o + 9] = dep / spp;
  }
  return out;
}

// Edge-stopping a-trous filter on the light only; albedo is divided out and put back.
export function denoise(buf, W, Hh, strength = 1) {
  const n = W * Hh; let src = new Float32Array(n * 3), dst = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) src[i * 3 + c] = buf[i * 10 + c] / Math.max(0.02, buf[i * 10 + 3 + c]);
  const K = [0.375, 0.25, 0.0625];
  for (let pass = 0; pass < 4; pass++) {
    const st = 1 << pass, sc = (0.16 * strength) / (1 << pass);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, i10 = i * 10, i3 = i * 3;
      const r = src[i3], g = src[i3 + 1], b = src[i3 + 2], lum = 0.3 * r + 0.6 * g + 0.1 * b;
      const nx = buf[i10 + 6], ny = buf[i10 + 7], nz = buf[i10 + 8], z = buf[i10 + 9];
      let wr = 0, wg = 0, wb = 0, ws = 0;
      for (let v = -2; v <= 2; v++) {
        const yy = y + v * st; if (yy < 0 || yy >= Hh) continue;
        for (let h = -2; h <= 2; h++) {
          const xx = x + h * st; if (xx < 0 || xx >= W) continue;
          const j = yy * W + xx, j10 = j * 10, j3 = j * 3;
          const dn = nx * buf[j10 + 6] + ny * buf[j10 + 7] + nz * buf[j10 + 8];
          const nn = nx * nx + ny * ny + nz * nz;
          if (nn > 0.01 && dn < 0.93 * nn) continue;
          if (Math.abs(buf[j10 + 9] - z) > 0.06 * z) continue;
          const dl = (0.3 * src[j3] + 0.6 * src[j3 + 1] + 0.1 * src[j3 + 2] - lum) / (lum + 0.05);
          const w = K[Math.abs(v)] * K[Math.abs(h)] * Math.exp(-(dl * dl) / (2 * sc * sc));
          wr += src[j3] * w; wg += src[j3 + 1] * w; wb += src[j3 + 2] * w; ws += w;
        }
      }
      if (ws > 0) { dst[i3] = wr / ws; dst[i3 + 1] = wg / ws; dst[i3 + 2] = wb / ws; } else { dst[i3] = r; dst[i3 + 1] = g; dst[i3 + 2] = b; }
    }
    [src, dst] = [dst, src];
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[i * 3 + c] = src[i * 3 + c] * Math.max(0.02, buf[i * 10 + 3 + c]);
  return out;
}

// Soft shoulder, sRGB, and a little grain so flat plaster never bands.
export function develop(lin, W, Hh, exposure = 1, grain = 1.4) {
  const px = Buffer.alloc(W * Hh * 3); let s = 12345;
  for (let i = 0; i < W * Hh; i++) {
    s = (s * 1664525 + 1013904223) >>> 0; const g = ((s >>> 8) / 16777216 - 0.5) * 2 * grain;
    for (let c = 0; c < 3; c++) {
      let v = Math.max(0, lin[i * 3 + c] * exposure);
      v = v < 0.6 ? v : 0.6 + 0.4 * (1 - Math.exp(-(v - 0.6) / 0.4));
      v = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
      px[i * 3 + c] = Math.max(0, Math.min(255, Math.round(v * 255 + g)));
    }
  }
  return px;
}
