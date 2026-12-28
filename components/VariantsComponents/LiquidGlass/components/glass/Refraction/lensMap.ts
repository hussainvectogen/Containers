import { clamp } from "../../../utils/math";

export interface LensMapOptions {
  width: number;
  height: number;
  radius: number;
  refraction: number; // 0..500
  bezel: number; // px
  scale: number; // -100..100
  distortion: number; // 0..100
}

export interface LensMap {
  url: string;
  /** feDisplacementMap ka scale, map ke saath match karta hai */
  filterScale: number;
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);

export function createLensMap(options: LensMapOptions): LensMap {
  const empty = { url: "", filterScale: 0 };
  if (typeof document === "undefined") return empty;

  const w = Math.max(1, Math.round(options.width));
  const h = Math.max(1, Math.round(options.height));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return empty;

  const hw = w / 2;
  const hh = h / 2;
  const half = Math.min(hw, hh);

  const refraction = clamp(options.refraction, 0, 500);
  const base = Math.min(refraction, 100) / 100; // 0..100 wala hissa
  const extra = Math.max(refraction - 100, 0) / 400; // 100..500 wala hissa

  // Kinare ki curve wali patti, 100 ke baad chauri hoti jati hai
  const band = clamp(options.bezel * 3 * (1 + 2 * extra), 1, half);
  // Normal ko smooth rakhne ke liye radius kam az kam band jitna
  const r = clamp(Math.max(options.radius, band), 0, half);

  const zoom = (clamp(options.scale, -100, 100) / 100) * 0.35;
  const bend =
    band *
    (base * 0.5 +
      extra * 0.5 +
      clamp(options.distortion, 0, 100) / 100);

  const dx = new Float32Array(w * h);
  const dy = new Float32Array(w * h);
  let max = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw;
      const py = y + 0.5 - hh;

      // Rounded rectangle: andar ki doori aur bahar ki direction
      const qx = Math.abs(px) - (hw - r);
      const qy = Math.abs(py) - (hh - r);
      let nx = 0;
      let ny = 0;
      let inside: number;

      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        nx = qx / len;
        ny = qy / len;
        inside = r - len;
      } else if (qx > qy) {
        nx = 1;
        inside = r - qx;
      } else {
        ny = 1;
        inside = r - qy;
      }

      nx *= Math.sign(px);
      ny *= Math.sign(py);

      const t = clamp(1 - inside / band, 0, 1);
      const curve = t * t * bend;

      // Negative scale kinare par zero ho jata hai, warna bahar se sample karega
      const weight = zoom < 0 ? smoothstep(clamp(inside / half, 0, 1)) : 1;

      // Positive scale = magnify, negative = chhota
      let ox = -px * zoom * weight - nx * curve;
      let oy = -py * zoom * weight - ny * curve;

      // Sample hamesha glass ke andar se ho
      ox = clamp(px + ox, -hw, hw) - px;
      oy = clamp(py + oy, -hh, hh) - py;

      const i = y * w + x;
      dx[i] = ox;
      dy[i] = oy;
      max = Math.max(max, Math.abs(ox), Math.abs(oy));
    }
  }

  const filterScale = max * 2;
  const image = ctx.createImageData(w, h);

  for (let i = 0; i < w * h; i++) {
    image.data[i * 4] = filterScale ? 127.5 + (dx[i] / filterScale) * 255 : 128;
    image.data[i * 4 + 1] = filterScale ? 127.5 + (dy[i] / filterScale) * 255 : 128;
    image.data[i * 4 + 2] = 128;
    image.data[i * 4 + 3] = 255;
  }

  ctx.putImageData(image, 0, 0);

  return { url: canvas.toDataURL("image/png"), filterScale };
}