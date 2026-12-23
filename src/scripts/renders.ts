import type { ImageMetadata } from 'astro';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/renders/*.jpg', { eager: true });
export function render(name: string): ImageMetadata {
  const f = files[`../assets/renders/${name}.jpg`];
  if (!f) throw new Error(`No render named "${name}"`);
  return f.default;
}
