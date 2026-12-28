"use client";

import React, {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { resolveLighting, calculateLightSource } from "./lightingMath";

import type {
  FalloffStop,
  GlassLightingInput,
  ReflectionLayerGeometry,
} from "./lightingMath";

// @ts-ignore

import "./LightingStyles.css";

interface LightSourceProps {
  settings?: GlassLightingInput;
}

interface CornerRadii {
  tl: number;

  tr: number;

  br: number;

  bl: number;
}

interface MeasuredBox {
  width: number;

  height: number;

  radii: CornerRadii;
}

type PerimeterSeg =
  | {
      kind: "line";

      len: number;

      start: number;

      x0: number;

      y0: number;

      x1: number;

      y1: number;

      nx: number;

      ny: number;
    }
  | {
      kind: "arc";

      len: number;

      start: number;

      cx: number;

      cy: number;

      r: number;

      a0: number;

      a1: number;
    };

interface Perimeter {
  width: number;

  height: number;

  inset: number;

  total: number;

  segs: PerimeterSeg[];
}

interface ArcHighlight {
  key: string;

  tone: ReflectionLayerGeometry["tone"];

  path: string;

  color: string;

  thickness: number;

  opacity: number;

  stops: { offset: number; alpha: number }[];

  gradStart: { x: number; y: number };

  gradEnd: { x: number; y: number };

  duration: number;

  travelDuration: number;

  delay: number;

  travelDelay: number;

  streakLen: number;
}

/** Cool, slightly blue shade so shadow reads as depth rather than grey dirt. */

const SHADE_COLOR = "rgb(10, 16, 32)";

/* Helpers                                                                    */

function clampValue(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor + 0;
}

function parseRadiusPx(value: string): number {
  const n = parseFloat(value);

  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function measureHost(el: HTMLElement): MeasuredBox | null {
  const rect = el.getBoundingClientRect();

  const width = el.offsetWidth || rect.width;

  const height = el.offsetHeight || rect.height;

  if (width <= 2 || height <= 2) return null;

  const cs = window.getComputedStyle(el);

  return {
    width: round(width, 2),

    height: round(height, 2),

    radii: {
      tl: parseRadiusPx(cs.borderTopLeftRadius),

      tr: parseRadiusPx(cs.borderTopRightRadius),

      br: parseRadiusPx(cs.borderBottomRightRadius),

      bl: parseRadiusPx(cs.borderBottomLeftRadius),
    },
  };
}

function boxesEqual(a: MeasuredBox | null, b: MeasuredBox | null): boolean {
  if (a === b) return true;

  if (!a || !b) return false;

  return (
    a.width === b.width &&
    a.height === b.height &&
    a.radii.tl === b.radii.tl &&
    a.radii.tr === b.radii.tr &&
    a.radii.br === b.radii.br &&
    a.radii.bl === b.radii.bl
  );
}

/** Builds a continuous clockwise arc-length parameterized rounded rectangle. */

function buildPerimeter(box: MeasuredBox, inset: number): Perimeter {
  const w = Math.max(4, box.width - inset * 2);

  const h = Math.max(4, box.height - inset * 2);


  const f = Math.min(
    1,

    box.radii.tl + box.radii.tr > 0
      ? box.width / (box.radii.tl + box.radii.tr)
      : 1,

    box.radii.bl + box.radii.br > 0
      ? box.width / (box.radii.bl + box.radii.br)
      : 1,

    box.radii.tl + box.radii.bl > 0
      ? box.height / (box.radii.tl + box.radii.bl)
      : 1,

    box.radii.tr + box.radii.br > 0
      ? box.height / (box.radii.tr + box.radii.br)
      : 1,
  );

  const tl = Math.max(0, box.radii.tl * f - inset);

  const tr = Math.max(0, box.radii.tr * f - inset);

  const br = Math.max(0, box.radii.br * f - inset);

  const bl = Math.max(0, box.radii.bl * f - inset);

  const segs: PerimeterSeg[] = [];

  let total = 0;

  const pushLine = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    nx: number,
    ny: number,
  ) => {
    const len = Math.hypot(x1 - x0, y1 - y0);

    if (len <= 0.001) return;

    segs.push({ kind: "line", len, start: total, x0, y0, x1, y1, nx, ny });

    total += len;
  };

  const pushArc = (
    cx: number,
    cy: number,
    r: number,
    a0: number,
    a1: number,
  ) => {
    if (r <= 0.001) return;

    const len = r * Math.abs(a1 - a0);

    if (len <= 0.001) return;

    segs.push({ kind: "arc", len, start: total, cx, cy, r, a0, a1 });

    total += len;
  };

  pushLine(tl, 0, w - tr, 0, 0, -1);

  pushArc(w - tr, tr, tr, -Math.PI / 2, 0);

  pushLine(w, tr, w, h - br, 1, 0);

  pushArc(w - br, h - br, br, 0, Math.PI / 2);

  pushLine(w - br, h, bl, h, 0, 1);

  pushArc(bl, h - bl, bl, Math.PI / 2, Math.PI);

  pushLine(0, h - bl, 0, tl, -1, 0);

  pushArc(tl, tl, tl, Math.PI, Math.PI * 1.5);

  return {
    width: box.width,
    height: box.height,
    inset,
    total: Math.max(1, total),
    segs,
  };
}

function samplePerimeter(p: Perimeter, sRaw: number) {
  const s = ((sRaw % p.total) + p.total) % p.total;

  for (let i = 0; i < p.segs.length; i++) {
    const seg = p.segs[i];

    if (s <= seg.start + seg.len || i === p.segs.length - 1) {
      const u = seg.len > 0 ? clampValue((s - seg.start) / seg.len, 0, 1) : 0;

      if (seg.kind === "line") {
        return {
          x: p.inset + seg.x0 + (seg.x1 - seg.x0) * u,

          y: p.inset + seg.y0 + (seg.y1 - seg.y0) * u,

          nx: seg.nx,

          ny: seg.ny,
        };
      }

      const ang = seg.a0 + (seg.a1 - seg.a0) * u;

      return {
        x: p.inset + seg.cx + seg.r * Math.cos(ang),

        y: p.inset + seg.cy + seg.r * Math.sin(ang),

        nx: Math.cos(ang),

        ny: Math.sin(ang),
      };
    }
  }

  return { x: p.inset, y: p.inset, nx: 0, ny: -1 };
}

/**

 * Exact ray-from-center intersection with the rounded-rectangle perimeter.

 * Slides monotonically along every straight edge AND rounded corner across 0..360°

 * with zero corner snapping or drift.

 */

function findExactRayHitS(p: Perimeter, dir: { x: number; y: number }): number {
  const cx = p.width / 2;

  const cy = p.height / 2;

  const dLen = Math.hypot(dir.x, dir.y) || 1;

  const dx = dir.x / dLen;

  const dy = dir.y / dLen;

  let bestS = 0;

  let bestAlign = -Infinity;

  const samples = 240;

  for (let i = 0; i < samples; i++) {
    const s = (i / samples) * p.total;

    const pt = samplePerimeter(p, s);

    const vx = pt.x - cx;

    const vy = pt.y - cy;

    const vLen = Math.hypot(vx, vy) || 1;

    const align = (vx / vLen) * dx + (vy / vLen) * dy;

    if (align > bestAlign) {
      bestAlign = align;

      bestS = s;
    }
  }

  const step = p.total / samples;

  for (let j = -10; j <= 10; j++) {
    const s = bestS + (j / 10) * step;

    const pt = samplePerimeter(p, s);

    const vx = pt.x - cx;

    const vy = pt.y - cy;

    const vLen = Math.hypot(vx, vy) || 1;

    const align = (vx / vLen) * dx + (vy / vLen) * dy;

    if (align > bestAlign) {
      bestAlign = align;

      bestS = s;
    }
  }

  return ((bestS % p.total) + p.total) % p.total;
}

/** Builds a smooth continuous SVG path strictly along the perimeter arc `[centerS - halfLen, centerS + halfLen]`. */

function buildArcPath(
  p: Perimeter,

  centerS: number,

  arcLen: number,

  steps = 40,
): {
  d: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
} {
  const startS = centerS - arcLen / 2;

  const coords: string[] = [];

  let start = { x: 0, y: 0 };

  let end = { x: 0, y: 0 };

  for (let i = 0; i <= steps; i++) {
    const s = startS + (arcLen * i) / steps;

    const pt = samplePerimeter(p, s);

    const x = round(pt.x, 2);

    const y = round(pt.y, 2);

    if (i === 0) start = { x, y };

    if (i === steps) end = { x, y };

    coords.push(`${x},${y}`);
  }

  return { d: `M ${coords[0]} L ${coords.slice(1).join(" ")}`, start, end };
}

/** Smooth cosine-bell opacity taper along the line (0 at both tips, 1 at center). */

function buildBellStops(exponent: number, samples = 10) {
  const stops: { offset: number; alpha: number }[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;

    const d = Math.abs(u - 0.5) * 2;

    const alpha =
      d >= 1 ? 0 : Math.pow(0.5 + 0.5 * Math.cos(Math.PI * d), exponent);

    stops.push({ offset: round(u * 100, 1), alpha: round(alpha, 3) });
  }

  return stops;
}

/**

 * Strips intrinsic alpha from hex/rgb strings so SVG `stopOpacity` / `opacity`

 * control exact visibility cleanly without double-alpha fading.

 */

function stripColorAlpha(color: string): string {
  const c = color.trim();

  if (/^#[\da-fA-F]{8}$/.test(c)) {
    return c.slice(0, 7);
  }

  if (/^#[\da-fA-F]{4}$/.test(c)) {
    return c.slice(0, 4);
  }

  return c;
}

/* Style builders                                                             */

function toLinearMask(angle: number, stops: FalloffStop[]): string {
  const list = stops

    .map((stop) => `rgba(0,0,0,${stop.alpha}) ${stop.offset}%`)

    .join(", ");

  return `linear-gradient(${angle}deg, ${list})`;
}

function surfaceStyle(
  color: string,

  mask: string,

  opacity: number,

  zIndex: number,
): CSSProperties {
  return {
    position: "absolute",

    inset: 0,

    borderRadius: "inherit",

    pointerEvents: "none",

    zIndex,

    background: color,

    opacity,

    maskImage: mask,

    WebkitMaskImage: mask,
  };
}

function reflectionFallbackStyle(
  layer: ReflectionLayerGeometry,

  color: string,

  alongMask: string,

  facingMask: string,

  zIndex: number,
): CSSProperties {
  const mask = `${alongMask}, ${facingMask}`;

  return {
    position: "absolute",

    inset: 0,

    borderRadius: "inherit",

    pointerEvents: "none",

    zIndex,

    border: `${layer.thickness}px solid ${color}`,

    opacity: layer.opacity,

    maskImage: mask,

    WebkitMaskImage: mask,

    maskComposite: "intersect",

    WebkitMaskComposite: "source-in",
  };
}

/* Component                                                                  */

export function LightSource({ settings }: LightSourceProps) {
  const lighting = resolveLighting(settings);

  const rawUid = useId();

  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");

  const anchorRef = useRef<HTMLDivElement>(null);

  const [box, setBox] = useState<MeasuredBox | null>(null);

  useEffect(() => {
    if (!lighting.enabled || lighting.intensity <= 0) return;

    const host = anchorRef.current?.parentElement;

    if (!host) return;

    let rafId = 0;

    const sync = () => {
      cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const next = measureHost(host);

        if (next) {
          setBox((prev) => (boxesEqual(prev, next) ? prev : next));
        }
      });
    };

    const initial = measureHost(host);

    if (initial) {
      setBox((prev) => (boxesEqual(prev, initial) ? prev : initial));
    }

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;

    ro?.observe(host);

    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(sync)
        : null;

    mo?.observe(host, {
      attributes: true,

      attributeFilter: ["style", "class"],
    });

    window.addEventListener("resize", sync);

    return () => {
      cancelAnimationFrame(rafId);

      ro?.disconnect();

      mo?.disconnect();

      window.removeEventListener("resize", sync);
    };
  }, [lighting.enabled, lighting.intensity]);

  const { surface, specular, vector } = useMemo(
    () => calculateLightSource(lighting),

    [
      lighting.direction,

      lighting.intensity,

      lighting.color,

      lighting.surface,

      lighting.shadow,

      lighting.impact?.x,

      lighting.impact?.y,

      lighting.specular.intensity,

      lighting.specular.length,

      lighting.specular.thickness,

      lighting.specular.reach,
    ],
  );

  const arcData = useMemo(() => {
    if (
      !box ||
      !lighting.enabled ||
      lighting.intensity <= 0 ||
      specular.layers.length === 0
    ) {
      return null;
    }

    const maxThick = Math.max(...specular.layers.map((l) => l.thickness), 1.5);

    const perimeter = buildPerimeter(box, Math.max(1.2, maxThick * 0.6));

    const hitS = findExactRayHitS(perimeter, vector);

    const baseSide = Math.max(box.width, box.height);

    const tintColor = stripColorAlpha(lighting.color);

    const highlights: ArcHighlight[] = specular.layers.map((layer, index) => {
      const isCore = layer.tone === "white";

      const lengthFactor = isCore ? 0.46 : 1;

      const arcLen = clampValue(
        baseSide * lighting.specular.length * 1.25 * lengthFactor,

        isCore ? 26 : 52,

        perimeter.total * (isCore ? 0.22 : 0.38),
      );

      const { d, start, end } = buildArcPath(
        perimeter,
        hitS,
        arcLen,
        isCore ? 28 : 42,
      );

      return {
        key: `${layer.tone}-${index}`,

        tone: layer.tone,

        path: d,

        color: isCore ? "#FFFFFF" : tintColor,

        thickness: round(
          Math.max(
            isCore ? 1.15 : 1.8,
            layer.thickness * (isCore ? 0.95 : 1.2),
          ),
          2,
        ),

        opacity: round(clampValue(layer.opacity, 0.35, 1), 3),

        stops: buildBellStops(isCore ? 2.0 : 1.35, isCore ? 10 : 12),

        gradStart: start,

        gradEnd: end,

        duration: isCore ? 2.6 : 3.6 + index * 0.4,

        travelDuration: isCore ? 4.4 : 6.0 + index * 0.6,

        delay: isCore ? -0.35 : -(1.3 + index * 0.8),

        travelDelay: isCore ? -0.7 : -(2.0 + index * 0.9),

        streakLen: isCore ? 18 : 26,
      };
    });

    const primaryArc = highlights[highlights.length - 1];

    return {
      hitS: round(hitS, 2),
      perimeter,
      highlights,
      primaryArc,
      tintColor,
    };
  }, [
    box,
    lighting.enabled,
    lighting.intensity,
    lighting.color,
    lighting.specular.length,
    vector,
    specular.layers,
  ]);

  if (!lighting.enabled || lighting.intensity <= 0) {
    return null;
  }

  const shadeMask = toLinearMask(surface.angle, surface.shade);

  const litMask = toLinearMask(surface.angle, surface.lit);

  const facingMask = toLinearMask(specular.facingAngle, specular.facing);

  return (
    <>
      <div ref={anchorRef} aria-hidden="true" style={{ display: "none" }} />

      {/* Shading on the side facing away from the sun */}

      {surface.shadeOpacity > 0 && (
        <div
          aria-hidden="true"
          data-glass-lighting="shade"
          style={surfaceStyle(SHADE_COLOR, shadeMask, surface.shadeOpacity, 2)}
        />
      )}

      {/* Sunlight across the whole surface, strongest at the impact point */}

      {surface.litOpacity > 0 && (
        <div
          aria-hidden="true"
          data-glass-lighting="sunlight"
          style={surfaceStyle(lighting.color, litMask, surface.litOpacity, 3)}
        />
      )}

      {/* Measured unified edge line + path-locked animated shines (zero separation at ANY angle) */}

      {arcData && box ? (
        <svg
          aria-hidden="true"
          data-glass-lighting="edge-shine-layer"
          data-direction={lighting.direction}
          data-hit-s={arcData.hitS}
          className="edge-shine-layer"
          width={box.width}
          height={box.height}
          viewBox={`0 0 ${box.width} ${box.height}`}
        >
          <defs>
            {arcData.highlights.map((h) => {
              const gradId = `${uid}-${h.key}`;

              return (
                <linearGradient
                  key={gradId}
                  id={gradId}
                  gradientUnits="userSpaceOnUse"
                  x1={h.gradStart.x}
                  y1={h.gradStart.y}
                  x2={h.gradEnd.x}
                  y2={h.gradEnd.y}
                >
                  {h.stops.map((st, idx) => (
                    <stop
                      key={idx}
                      offset={`${st.offset}%`}
                      stopColor={h.color}
                      stopOpacity={st.alpha}
                    />
                  ))}
                </linearGradient>
              );
            })}

            {/* Soft taper mask keeps moving shine streak & glint bead strictly inside the line tips */}

            <linearGradient
              id={`${uid}-line-mask-grad`}
              gradientUnits="userSpaceOnUse"
              x1={arcData.highlights[0].gradStart.x}
              y1={arcData.highlights[0].gradStart.y}
              x2={arcData.highlights[0].gradEnd.x}
              y2={arcData.highlights[0].gradEnd.y}
            >
              <stop offset="0%" stopColor="white" stopOpacity="0" />

              <stop offset="18%" stopColor="white" stopOpacity="0.85" />

              <stop offset="50%" stopColor="white" stopOpacity="1" />

              <stop offset="82%" stopColor="white" stopOpacity="0.85" />

              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>

            <mask
              id={`${uid}-line-fade-mask`}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={box.width}
              height={box.height}
            >
              <path
                d={arcData.highlights[0].path}
                fill="none"
                stroke={`url(#${uid}-line-mask-grad)`}
                strokeWidth="20"
                strokeLinecap="round"
              />
            </mask>
          </defs>

          {/* 1. Curved edge reflection lines (tint body + crisp white core) */}

          {arcData.highlights.map((h) => (
            <path
              key={h.key}
              data-glass-lighting="reflection"
              data-tone={h.tone}
              d={h.path}
              fill="none"
              stroke={`url(#${uid}-${h.key})`}
              strokeWidth={h.thickness}
              strokeLinecap="round"
              opacity={h.opacity}
            />
          ))}

          {/* 2. Path-locked animated shines: physically glued to the exact same curved path `d` */}

          <g mask={`url(#${uid}-line-fade-mask)`}>
            {arcData.highlights.map((h) => (
              <path
                key={`streak-${h.key}`}
                data-edge-shine-dot="true"
                data-tone={h.tone}
                className={
                  h.tone === "white"
                    ? "edge-shine-streak edge-shine-streak--core"
                    : "edge-shine-streak edge-shine-streak--body"
                }
                d={h.path}
                pathLength={100}
                fill="none"
                stroke={h.tone === "white" ? "#FFFFFF" : arcData.tintColor}
                strokeWidth={h.tone === "white" ? 2.2 : 1.7}
                strokeLinecap="round"
                style={
                  {
                    "--shine-duration": `${h.duration}s`,
                    "--shine-travel-duration": `${h.travelDuration}s`,
                    "--shine-delay": `${h.delay}s`,
                    "--shine-travel-delay": `${h.travelDelay}s`,
                    "--shine-tint": arcData.tintColor,
                  } as CSSProperties
                }
              />
            ))}

            {/* 3. Crisp glowing pinpoint glint riding strictly along the primary reflection line */}

            {arcData.primaryArc && (
              <path
                data-edge-shine-dot="true"
                data-tone="glint"
                className="edge-shine-glint-bead"
                d={arcData.primaryArc.path}
                pathLength={100}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.6"
                strokeLinecap="round"
                style={
                  {
                    "--shine-duration": "3.1s",
                    "--shine-travel-duration": "5.2s",
                    "--shine-delay": "-1.1s",
                    "--shine-travel-delay": "-1.8s",
                    "--shine-tint": arcData.tintColor,
                  } as CSSProperties
                }
              />
            )}
          </g>
        </svg>
      ) : (
        /* SSR / pre-measurement fallback aligned strictly to exact lighting.direction */

        specular.layers.map((layer, index) => (
          <div
            key={layer.tone}
            aria-hidden="true"
            data-glass-lighting="reflection"
            data-tone={layer.tone}
            style={reflectionFallbackStyle(
              layer,

              layer.tone === "white" ? "#FFFFFF" : lighting.color,

              toLinearMask(specular.tangentAngle, layer.stops),

              facingMask,

              5 + index,
            )}
          />
        ))
      )}
    </>
  );
}
