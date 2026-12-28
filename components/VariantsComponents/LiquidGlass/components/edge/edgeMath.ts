import type {
  GlassEdgeBevelSettings,
  GlassEdgeOuterShadowSettings,
  GlassEdgeSettings,
} from "../../config/types";
import {
  clamp,
  clampNum as num,
  degreesToRadians,
  mixTransparent as tint,
  normalizeAngle,
  toPx as px,
} from "../../utils/math";

/* ─────────────────────────────────────
   Types
───────────────────────────────────── */

export interface ResolvedEdgeBevel {
  enabled: boolean;
  width: number;
  highlightStrength: number;
  shadowStrength: number;
  refractionDarkness: number;
  stepSoftness: number;
}

export interface ResolvedEdgeOuterShadow {
  enabled: boolean;
  elevation: number;
  distance: number;
  slabThickness: number;
  opacity: number;
  color: string;
}

export interface ResolvedEdgeSettings {
  enabled: boolean;
  thickness: number;
  intensity: number;
  softness: number;
  color: string;
  highlightColor: string;
  shadowColor: string;
  innerFade: number;
  lightAngle: number;
  highlight: {
    enabled: boolean;
    intensity: number;
  };
  bevel: ResolvedEdgeBevel;
  outerShadow: ResolvedEdgeOuterShadow;
}

/* ─────────────────────────────────────
   Resolver
───────────────────────────────────── */

export function resolveEdgeSettings(
  settings?: GlassEdgeSettings,
): ResolvedEdgeSettings {
  const s: GlassEdgeSettings = settings ?? {};
  const b: GlassEdgeBevelSettings = s.bevel ?? {};
  const o: GlassEdgeOuterShadowSettings = s.outerShadow ?? {};

  return {
    enabled: s.enabled ?? true,
    thickness: Math.max(0, typeof s.thickness === "number" && Number.isFinite(s.thickness) ? s.thickness : 38),
    intensity: num(s.intensity, 1, 0, 2),
    softness: num(s.softness, 0.7, 0, 1),
    color: typeof s.color === "string" && s.color.trim() ? s.color : "#cfe4ff26",
    highlightColor:
      typeof s.highlightColor === "string" && s.highlightColor.trim()
        ? s.highlightColor
        : "#FFFFFF",
    shadowColor:
      typeof s.shadowColor === "string" && s.shadowColor.trim()
        ? s.shadowColor
        : "#0b1930",
    innerFade: num(s.innerFade, 0.75, 0, 1),
    lightAngle: normalizeAngle(
      typeof s.lightAngle === "number" && Number.isFinite(s.lightAngle)
        ? s.lightAngle
        : 315,
    ),
    highlight: {
      enabled: s.highlight?.enabled ?? true,
      intensity: num(s.highlight?.intensity, 0.75, 0, 1),
    },
    bevel: {
      enabled: b.enabled ?? true,
      width: num(b.width, 2.5, 0, 16),
      highlightStrength: num(b.highlightStrength, 0.95, 0, 2),
      shadowStrength: num(b.shadowStrength, 0.7, 0, 2),
      refractionDarkness: num(b.refractionDarkness, 0.48, 0, 1),
      stepSoftness: num(b.stepSoftness, 0.45, 0, 1),
    },
    outerShadow: {
      enabled: o.enabled ?? true,
      elevation: num(o.elevation, 42, 0, 120),
      distance: num(o.distance, 18, -40, 80),
      slabThickness: num(o.slabThickness, 4, 0, 16),
      opacity: num(o.opacity, 0.34, 0, 1),
      color: typeof o.color === "string" && o.color.trim() ? o.color : "#020612",
    },
  };
}

/**
 * Merges preset Edge defaults with runtime partial Edge overrides safely.
 */
export function mergeEdgeSettings(
  presetEdge?: GlassEdgeSettings | { enabled: false },
  overrideEdge?: GlassEdgeSettings | { enabled: false },
): ResolvedEdgeSettings {
  const p = presetEdge as GlassEdgeSettings | undefined;
  const o = overrideEdge as GlassEdgeSettings | undefined;
  return resolveEdgeSettings({
    ...p,
    ...o,
    highlight: { ...p?.highlight, ...o?.highlight },
    bevel: { ...p?.bevel, ...o?.bevel },
    outerShadow: { ...p?.outerShadow, ...o?.outerShadow },
  });
}

/* ─────────────────────────────────────
   Shadow Builders
───────────────────────────────────── */

/**
 * Builds the 3D multi-bevel + optical refraction gasket + feathered thickness inset box-shadow stack for Edge.tsx.
 */
export function buildEdgeInsetShadows(edge: ResolvedEdgeSettings): string {
  const { thickness, intensity, softness, innerFade, lightAngle, bevel } = edge;
  const { color, highlightColor, shadowColor } = edge;
  const highlight = edge.highlight.enabled ? edge.highlight.intensity : 0;

  const radians = degreesToRadians(lightAngle);
  const lightX = Math.sin(radians);
  const lightY = -Math.cos(radians);

  const rim = Math.min(thickness, 1 + softness);
  const feather = 0.5 + 0.3 * innerFade + 0.2 * softness;
  const bodyBlur = thickness * feather;
  const bodySpread = thickness * (1 - feather);

  const inset = (
    side: -1 | 0 | 1,
    distance: number,
    blur: number,
    spread: number,
    tone: string,
    alpha: number,
  ) =>
    `inset ${px(-lightX * distance * side)} ${px(-lightY * distance * side)} ` +
    `${px(blur)} ${px(spread)} ${tint(tone, clamp(alpha * intensity, 0, 1))}`;

  // 1. Sculpted 3D chamfered bevel rim + dark optical refraction gasket
  const bevelShadows: string[] = [];
  if (bevel.enabled && bevel.width > 0) {
    const w = bevel.width;
    const hStr = bevel.highlightStrength;
    const sStr = bevel.shadowStrength;

    // Crisp outer specular catchlight facing light + full crisp edge hairline
    if (hStr > 0) {
      bevelShadows.push(
        inset(1, w * 0.72, 0.75, 0, highlightColor, 0.95 * hStr),
        inset(0, 0, 0.85, 0.5, highlightColor, 0.48 * hStr),
      );
    }

    // Deep dark optical refraction gasket immediately inside the specular edge
    if (bevel.refractionDarkness > 0) {
      bevelShadows.push(
        inset(0, 0, w * 1.15, w * 0.55, shadowColor, bevel.refractionDarkness * 0.78),
        inset(1, w * 1.5, w * 0.85, 0, shadowColor, bevel.refractionDarkness * 0.65),
        inset(-1, w * 1.2, w * 0.9, 0, shadowColor, bevel.refractionDarkness * 0.82),
      );
    }

    // Secondary stepped inner chamfer glow + opposite deep thickness lip
    if (hStr > 0) {
      bevelShadows.push(
        inset(
          1,
          w * 2.8,
          w * (1.8 + 2.4 * bevel.stepSoftness),
          -w * 0.2,
          highlightColor,
          0.55 * hStr,
        ),
      );
    }
    if (sStr > 0) {
      bevelShadows.push(
        inset(-1, w * 0.9, 1.4, 0, shadowColor, 0.75 * sStr),
        inset(
          -1,
          w * 2.8,
          w * (2 + 2.4 * bevel.stepSoftness),
          -w * 0.25,
          shadowColor,
          0.55 * sStr,
        ),
      );
    }
  }

  // 2. Broad specular light highlights along the bevel
  const highlightShadows =
    highlight > 0
      ? [
          inset(1, rim * 1.5, rim * softness, 0, highlightColor, highlight),
          inset(0, 0, rim * softness, rim * 0.7, highlightColor, highlight * 0.52),
          inset(
            -1,
            rim * 3,
            rim * (1 + 2 * softness),
            -rim * 0.5,
            highlightColor,
            highlight * 0.45,
          ),
          inset(
            1,
            thickness * 0.16,
            thickness * (0.1 + 0.22 * softness),
            -thickness * 0.04,
            highlightColor,
            highlight * 0.72,
          ),
          inset(
            1,
            thickness * 0.3,
            thickness * (0.08 + 0.16 * softness),
            -thickness * 0.14,
            highlightColor,
            highlight * 0.58,
          ),
        ]
      : [];

  // 3. Feathered glass body tint
  const colorShadows = [
    inset(0, 0, bodyBlur, bodySpread, color, 1 - 0.5 * innerFade),
  ];

  // 4. Deep perimeter thickness shade
  const depthShadows = [
    inset(-1, rim * 1.5, rim * softness, 0, shadowColor, 0.65),
    inset(
      -1,
      thickness * 0.18,
      thickness * (0.16 + 0.18 * softness),
      -thickness * 0.04,
      shadowColor,
      0.42,
    ),
    inset(
      -1,
      thickness * 0.12,
      bodyBlur * 0.95,
      bodySpread * 0.95,
      shadowColor,
      0.28 * (1 - 0.5 * innerFade),
    ),
  ];

  return [...bevelShadows, ...highlightShadows, ...colorShadows, ...depthShadows].join(", ");
}

/**
 * Builds outer 3D elevation shadow + physical glass bottom slab thickness
 * for LiquidGlassContainer's root glass box.
 */
export function buildEdgeOuterShadow(settings?: GlassEdgeSettings): string {
  const edge = resolveEdgeSettings(settings);
  const { outerShadow, highlightColor } = edge;

  if (!edge.enabled || !outerShadow.enabled) {
    return "0 8px 32px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.2)";
  }

  const layers: string[] = [];

  if (outerShadow.slabThickness > 0) {
    // Translucent crystal bottom slab thickness + sharp inner top rim
    layers.push(
      `0 ${px(Math.max(1, outerShadow.slabThickness * 0.55))} 0 ${tint(highlightColor, 0.24)}`,
      `0 ${px(outerShadow.slabThickness)} 0 ${tint(outerShadow.color, clamp(outerShadow.opacity * 0.85, 0.14, 0.55))}`,
    );
  }

  if (outerShadow.opacity > 0 && (outerShadow.elevation > 0 || outerShadow.distance !== 0)) {
    layers.push(
      `0 ${px(outerShadow.distance)} ${px(outerShadow.elevation)} -4px ${tint(outerShadow.color, outerShadow.opacity)}`,
      `0 ${px(Math.max(3, outerShadow.distance * 0.38))} ${px(Math.max(8, outerShadow.elevation * 0.34))} -2px ${tint(outerShadow.color, outerShadow.opacity * 0.72)}`,
    );
  }

  layers.push(`inset 0 1px 0 ${tint(highlightColor, 0.36)}`);

  return layers.join(", ");
}
