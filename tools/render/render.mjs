// node tools/render/render.mjs [names...] [--preview]
// Previews go to tools/render/out, finals to src/assets/renders.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compile, renderRows, denoise, develop } from './tracer.mjs';
import { scenes } from './scenes.mjs';

if (!isMainThread) {
  const { name, W, H, spp } = workerData, cfg = scenes[name], S = compile(cfg.make());
  parentPort.on('message', ([a, b]) => { const r = renderRows(S, cfg, W, H, a, b, spp); parentPort.postMessage([a, r], [r.buffer]); });
} else {
  const { default: sharp } = await import('sharp');
  const args = process.argv.slice(2), preview = args.includes('--preview');
  const names = args.filter((a) => !a.startsWith('--'));
  const dir = fileURLToPath(new URL(preview ? './out/' : '../../src/assets/renders/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  const threads = Math.max(1, availableParallelism() - 3);  // leave the machine usable
  for (const name of names.length ? names : Object.keys(scenes)) {
    const cfg = scenes[name], q = preview ? 0.3 : 1, t0 = Date.now();
    const W = Math.round(cfg.w * q), H = Math.round(cfg.h * q), spp = preview ? 12 : cfg.w >= 1800 ? 30 : 44, step = 12;
    const buf = new Float32Array(W * H * 10); let next = 0, done = 0;
    await new Promise((ok, bad) => {
      for (let i = 0; i < threads; i++) {
        const w = new Worker(new URL(import.meta.url), { workerData: { name, W, H, spp } });
        const feed = () => { if (next >= H) { w.terminate(); return; } const a = next; next = Math.min(H, a + step); w.postMessage([a, next]); };
        w.on('message', ([a, r]) => { buf.set(r, a * W * 10); done += r.length / (W * 10); if (done >= H) ok(); feed(); });
        w.on('error', bad); feed();
      }
    });
    const px = develop(denoise(buf, W, H, 2.4), W, H, cfg.exposure ?? 1);
    await sharp(px, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${dir}${name}.jpg`);
    console.log(name, `${W}x${H}`, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
}
