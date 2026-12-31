import type { GemSettings } from "./material";

type Point = { x: number; y: number };
type Vertex = Point & { nx: number; ny: number; distance: number };

// Build an arc-length table once per outline. Repeated SVG length queries on
// animated cubic paths otherwise walk the entire curve for every facet.
function measure(d: string) {
  if (/[^MLQCZ0-9.,\s-]/.test(d)) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.setAttribute("d", d);
    return svg;
  }
  const tokens = d.match(/[MLQCZ]|-?\d*\.?\d+/g) ?? [];
  const points: Point[] = [];
  const distances: number[] = [];
  let length = 0,
    i = 0;
  const read = () => ({ x: Number(tokens[i++]), y: Number(tokens[i++]) });
  function add(p: Point) {
    const a = points[points.length - 1];
    if (a) {
      const delta = Math.hypot(p.x - a.x, p.y - a.y);
      if (!delta) return;
      length += delta;
    }
    points.push(p);
    distances.push(length);
  }
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "Z") {
      add(points[0]);
      continue;
    }
    if (cmd === "M" || cmd === "L") {
      add(read());
      continue;
    }
    const a = points[points.length - 1],
      b = read(),
      c = read(),
      end = cmd === "C" ? read() : c;
    const steps = Math.min(
      64,
      Math.max(
        3,
        Math.ceil(
          (Math.hypot(a.x - b.x, a.y - b.y) +
            Math.hypot(b.x - c.x, b.y - c.y) +
            Math.hypot(c.x - end.x, c.y - end.y)) /
            4,
        ),
      ),
    );
    for (let j = 1; j <= steps; j++) {
      const t = j / steps,
        u = 1 - t;
      const value = (k: "x" | "y") =>
        cmd === "Q"
          ? u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]
          : u * u * u * a[k] +
            3 * u * u * t * b[k] +
            3 * u * t * t * c[k] +
            t * t * t * end[k];
      add({ x: value("x"), y: value("y") });
    }
  }
  return {
    getTotalLength: () => length,
    getPointAtLength(s: number) {
      let lo = 0,
        hi = points.length - 1;
      while (hi - lo > 1) {
        const mid = (hi + lo) >> 1;
        if (distances[mid] < s) lo = mid;
        else hi = mid;
      }
      const t = (s - distances[lo]) / (distances[hi] - distances[lo]);
      const a = points[lo],
        b = points[hi];
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    },
  };
}

export function contour(d: string, width: number, density: number) {
  const path = measure(d);
  const length = path.getTotalLength();
  const vertices: Vertex[] = [];
  if (!length) return vertices;
  const point = (s: number) => path.getPointAtLength((s + length) % length);
  // Subdivide curved sections and sharp turns, keeping long cuts on straight runs.
  function segment(start: number, end: number, a: Point, b: Point) {
    const mid = (start + end) / 2;
    const p = point(mid);
    if (
      end - start > 2 &&
      Math.hypot(p.x - (a.x + b.x) / 2, p.y - (a.y + b.y) / 2) > 0.55
    ) {
      segment(start, mid, a, p);
      segment(mid, end, p, b);
      return;
    }
    const prev = point(start - 1),
      next = point(start + 1);
    const dx = next.x - prev.x,
      dy = next.y - prev.y;
    const scale = Math.max(0.01, Math.hypot(dx, dy));
    vertices.push({
      x: a.x,
      y: a.y,
      nx: -dy / scale,
      ny: dx / scale,
      distance: start,
    });
  }
  const count = Math.min(
    800,
    Math.max(16, Math.ceil(length / Math.max(7, (width * 1.65) / density))),
  );
  for (let i = 0; i < count; i++) {
    const cut = (j: number) =>
      ((j + (j === 0 || j === count ? 0 : (random(j) - 0.5) * 0.65)) * length) /
      count;
    const a = cut(i),
      b = cut(i + 1);
    segment(a, b, point(a), point(b));
  }
  // SVG builders can wind either way.
  const area = vertices.reduce((sum, a, i) => {
    const b = vertices[(i + 1) % vertices.length];
    return sum + a.x * b.y - a.y * b.x;
  }, 0);
  if (area < 0)
    for (const v of vertices) {
      v.nx *= -1;
      v.ny *= -1;
    }
  return vertices;
}

const inset = (p: Vertex, w: number) => ({
  x: p.x + w * p.nx,
  y: p.y + w * p.ny,
});
const random = (i: number) =>
  Math.abs(Math.sin(i * 78.233 + 0.75) * 43758.5453) % 1;

type Cut = Point & { z: number };

// The raised crown and the two recessed girdles share vertices. A staggered
// crown breaks up long straight runs without gaps between adjacent facets.
export function buildCuts(vs: Vertex[], m: GemSettings, width: number) {
  const step = m.variant === "emerald";
  const cuts = vs.map((v, i) => {
    const next = vs[(i + 1) % vs.length];
    const t = step ? 0 : 0.18 + 0.53 * random(i + 44);
    const u = step ? 0.32 : 0.27 + 0.4 * random(i + 17);
    const a = inset(v, u * width),
      b = inset(next, u * width);
    return {
      edge: { ...inset(v, width * 0.035), z: 0 },
      crown: {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: m.depth * (step ? 1 : 0.45 + random(i + 38) * 0.8),
      },
      inside: { ...inset(v, width * 0.89), z: -m.depth * 0.35 },
    };
  });
  return cuts;
}

export function faceNormal(a: Cut, b: Cut, c: Cut) {
  const u = b.x - a.x,
    v = b.y - a.y,
    h = b.z - a.z;
  const s = c.x - a.x,
    t = c.y - a.y,
    k = c.z - a.z;
  const x = v * k - h * t,
    y = h * s - u * k,
    z = u * t - v * s;
  const length = Math.hypot(x, y, z);
  const scale = (z < 0 ? -1 : 1) / (length || 1);
  return { x: x * scale, y: y * scale, z: z * scale };
}

export function paint(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  vs: Vertex[],
  m: GemSettings,
  w: number,
  angle: number,
  cuts = buildCuts(vs, m, w),
) {
  if (!vs.length) return;
  const [dark, base, bright, white] = m.colors;
  const emerald = m.variant === "emerald",
    obsidian = m.variant === "obsidian",
    rose = m.variant === "rose";
  const lx = Math.cos(angle),
    ly = Math.sin(angle);
  const ratio = ctx.getTransform().a;
  const depth = m.depth / (m.depth + 6);
  const reflection = m.reflections ? m.light : 0;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  ctx.save();
  ctx.lineJoin = "round";
  function rim(size: number, color: string, alpha = 1) {
    ctx.globalAlpha = clamp(alpha);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke(path);
  }
  // Cast a contact shadow and a broader colored halo on both sides of the cut.
  ctx.save();
  // Move the source stroke off-canvas so only the soft shadow is visible.
  const offset = ctx.canvas.width / ratio + 4 * w;
  ctx.translate(-offset, 0);
  ctx.shadowOffsetX = offset * ratio;
  ctx.shadowOffsetY = w * 0.29 * ratio * depth;
  ctx.shadowBlur = w * 0.65 * ratio * depth;
  ctx.shadowColor = "#01020c";
  rim(w * 0.83, dark, depth * 0.9);
  ctx.shadowOffsetY = 0;
  if (m.glow) {
    ctx.shadowColor = m.color;
    ctx.shadowBlur = w * 1.26 * ratio;
    rim(w * 0.4, m.color, 0.36 * m.glow);
    ctx.shadowBlur = w * 0.4 * ratio;
    rim(w * 0.1, m.color, 0.74 * m.glow);
  }
  ctx.restore();
  ctx.clip(path);
  ctx.globalAlpha = m.fill;
  ctx.fillStyle = dark;
  ctx.fill(path);
  // Inward wall, caustic line and the shadow directly under the crown.
  rim(2 * w, dark);
  rim(1.97 * w, bright, 0.85);
  rim(1.92 * w, base);
  rim(1.86 * w, dark);
  rim(1.78 * w, bright);
  rim(1.73 * w, base);
  rim(1.54 * w, dark, 0.64);
  rim(0.57 * w, bright, 0.7);
  rim(0.36 * w, base);
  rim(0.12 * w, white);

  function facet(a: Cut, b: Cut, c: Cut, index: number, inner: boolean) {
    const n = faceNormal(a, b, c);
    const facing = n.x * lx + n.y * ly;
    const diffuse = clamp(0.78 * facing + 0.62 * n.z);
    const spec = Math.pow(clamp(facing * 0.48 + n.z * 0.877), 18) * reflection;
    // Reflect two studio strips in the facet's local tangent plane.
    const reflected = 2 * n.z * facing;
    const strip =
      Math.pow(clamp(1 - Math.abs(reflected - 0.36)), 9) * reflection;
    const fresnel = Math.pow(1 - n.z, 3);
    const gain = clamp(
      (diffuse * 0.47 + fresnel * 0.35 + 0.23 * random(index + 17)) * m.light +
        strip * 0.51 +
        spec * 0.63,
    );
    const seed = random(index + 137);
    const refract = m.variant === "crystal" && seed < 0.23 && reflection > 0;
    const tint = refract ? (seed < 0.12 ? "#ffbb7d" : "#9b93ff") : bright;
    const mid = obsidian ? 0.74 : rose ? 0.32 : 0.43;
    const shade = gain > mid ? bright : gain > mid * 0.53 ? base : dark;
    const g = ctx.createLinearGradient(
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      c.x,
      c.y,
    );
    g.addColorStop(0, inner ? dark : gain > 0.38 ? white : tint);
    g.addColorStop(0.09, inner ? base : shade);
    g.addColorStop(0.36, refract ? tint : shade);
    g.addColorStop(
      0.76,
      gain > mid + 0.19 ? white : gain > mid * 0.8 ? tint : dark,
    );
    g.addColorStop(1, inner ? (gain > mid ? white : tint) : base);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.globalAlpha = clamp(spec * 0.46 + strip * 0.35);
    ctx.fillStyle = white;
    ctx.fill();
    ctx.globalAlpha = clamp((0.08 + gain * 0.4) * reflection);
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = white;
    ctx.stroke();
  }

  if (emerald) {
    // A step cut has uninterrupted polished bands across each long face.
    rim(w * 1.76, "#003527");
    rim(w * 1.63, "#008958");
    rim(w * 1.57, "#00663d");
    rim(w * 1.44, "#00432d");
    rim(w * 1.28, "#002d21");
    rim(w * 0.85, "#006745");
    rim(w * 0.71, "#00b97a");
    rim(w * 0.56, "#004b39");
    rim(w * 0.23, "#00de90");
  }
  for (let i = 0; i < cuts.length; i++) {
    const a = cuts[i],
      b = cuts[(i + 1) % cuts.length];
    if (emerald) {
      const v = vs[i],
        next = vs[(i + 1) % vs.length];
      const intensity = clamp(0.52 - 0.48 * (lx * v.nx + ly * v.ny));
      const corner = Math.abs(v.nx * next.ny - v.ny * next.nx) > 0.06;
      const dx = b.edge.x - a.edge.x,
        dy = b.edge.y - a.edge.y;
      const scale = (w * 0.86) / Math.max(0.001, Math.hypot(dx, dy));
      const sign = dx * v.ny - dy * v.nx < 0 ? -1 : 1;
      const g = ctx.createLinearGradient(
        a.edge.x,
        a.edge.y,
        a.edge.x - sign * dy * scale,
        a.edge.y + sign * dx * scale,
      );
      g.addColorStop(0, white);
      g.addColorStop(0.12, bright);
      g.addColorStop(0.29, dark);
      g.addColorStop(0.33, "#4dffb9");
      g.addColorStop(0.38, base);
      g.addColorStop(0.64, dark);
      g.addColorStop(0.91, "#00c979");
      g.addColorStop(1, dark);
      ctx.beginPath();
      ctx.moveTo(a.edge.x, a.edge.y);
      ctx.lineTo(b.edge.x, b.edge.y);
      ctx.lineTo(b.inside.x, b.inside.y);
      ctx.lineTo(a.inside.x, a.inside.y);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.globalAlpha = clamp(0.32 + intensity * m.light * 0.43 + 0.2 * depth);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(a.edge.x, a.edge.y);
      ctx.lineTo(b.inside.x, b.inside.y);
      ctx.lineTo(a.inside.x, a.inside.y);
      ctx.closePath();
      ctx.fillStyle = corner ? white : i % 2 ? bright : dark;
      ctx.globalAlpha = clamp(
        (corner ? 0.18 : 0.025 + random(i) * 0.13) * reflection,
      );
      ctx.fill();
      continue;
    }
    facet(a.edge, b.edge, a.crown, i * 4, false);
    facet(a.crown, b.crown, b.edge, i * 4 + 1, false);
    facet(a.inside, b.inside, a.crown, i * 4 + 2, true);
    facet(a.crown, b.crown, b.inside, i * 4 + 3, true);
  }
  // A polished lip and a narrow dark seam separate the planes.
  rim(w * 0.2, white, 0.12 * reflection);
  rim(w * 0.14, dark, 0.46);
  rim(w * 0.085, bright, 0.75);
  rim(1.35, white, 0.94);
  ctx.restore();
  if (!reflection) return;

  const fractions = emerald
    ? [0.098, 0.42, 0.68, 0.94]
    : obsidian
      ? [0.045, 0.29, 0.59, 0.88]
      : rose
        ? [0.033, 0.245, 0.465, 0.8]
        : [0.058, 0.25, 0.44, 0.62, 0.91];
  for (const [i, f] of fractions.entries()) {
    const v =
      vs.find((v) => v.distance >= f * vs[vs.length - 1].distance) ?? vs[0];
    const p = inset(v, w * (i % 2 ? 0.69 : 0.1));
    const strength = clamp(
      reflection *
        (0.86 - 0.21 * (v.nx * lx + v.ny * ly)) *
        (i === 0 ? 1 : 0.75),
    );
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(-v.nx, v.ny));
    ctx.globalCompositeOperation = "screen";
    function bloom(rx: number, ry: number, color: string, alpha: number) {
      ctx.save();
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(0.16, color);
      g.addColorStop(1, "transparent");
      ctx.globalAlpha = clamp(alpha * strength);
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    if (m.glow) {
      bloom(2.45 * w, 1.2 * w, m.color, 0.84 * m.glow);
      if (obsidian || emerald) bloom(2 * w, 0.32 * w, m.color, 1.4 * m.glow);
      bloom(1.45 * w, 0.47 * w, m.color, m.glow);
    }
    bloom(0.48 * w, 0.39 * w, white, 1);
    bloom(w * 1.32, 1.25, "white", 1);
    bloom(w * 0.13, w * 0.13, "white", 1.8);
    ctx.rotate(0.17 + i * 0.28);
    bloom(w * 0.75, 0.8, "white", 0.92);
    bloom(0.94, w * 0.71, "white", 0.88);
    ctx.restore();
  }
}
