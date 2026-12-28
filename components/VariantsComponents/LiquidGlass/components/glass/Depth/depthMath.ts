import type {
  GlassDepthCausticSettings,
  GlassDepthCavitySettings,
  GlassDepthCurvature,
  GlassDepthDomeSettings,
  GlassDepthSettings,
  GlassDepthSheenSettings,
} from "../../../config/types";
import {
  clamp,
  clampNum as num,
  degreesToRadians,
  mixTransparent,
  normalizeAngle,
  roundNum as round,
} from "../../../utils/math";

/* ─────────────────────────────────────
   Types
───────────────────────────────────── */

export interface ResolvedDepthDome {
  enabled: boolean;
  curvature: GlassDepthCurvature;
  intensity: number;
  spread: number;
  highlightColor: string;
}

export interface ResolvedDepthCavity {
  enabled: boolean;
  intensity: number;
  reach: number;
  color: string;
}

export interface ResolvedDepthCaustic {
  enabled: boolean;
  intensity: number;
  color: string;
  spread: number;
}

export interface ResolvedDepthSheen {
  enabled: boolean;
  intensity: number;
  angle: number;
  width: number;
  color: string;
}

export interface ResolvedDepthSettings {
  enabled: boolean;
  intensity: number;
  tintColor: string;
  tintOpacity: number;
  lightAngle: number;
  dome: ResolvedDepthDome;
  cavity: ResolvedDepthCavity;
  caustic: ResolvedDepthCaustic;
  sheen: ResolvedDepthSheen;
}

export interface ComputedDepthGeometry {
  tintBackground: string | null;
  cavityBackground: string | null;
  cavityBoxShadow: string | null;
  domeBackground: string | null;
  domeBlendMode: "normal" | "screen" | "multiply";
  causticBackground: string | null;
  sheenBackground: string | null;
}

/* ─────────────────────────────────────
   Helpers
───────────────────────────────────── */

const mixColor = (color: string, alpha: number) =>
  mixTransparent(color, alpha, 2);

/* ─────────────────────────────────────
   Resolver
───────────────────────────────────── */

export function resolveDepthSettings(
  settings?: GlassDepthSettings,
  fallbackLightAngle = 315,
): ResolvedDepthSettings {
  const s: GlassDepthSettings = settings ?? {};
  const d: GlassDepthDomeSettings = s.dome ?? {};
  const c: GlassDepthCavitySettings = s.cavity ?? {};
  const ca: GlassDepthCausticSettings = s.caustic ?? {};
  const sh: GlassDepthSheenSettings = s.sheen ?? {};

  return {
    enabled: s.enabled ?? true,
    intensity: num(s.intensity, 1, 0, 2),
    tintColor:
      typeof s.tintColor === "string" && s.tintColor.trim()
        ? s.tintColor
        : "#dbeafe",
    tintOpacity: num(s.tintOpacity, 0.1, 0, 1),
    lightAngle: normalizeAngle(
      typeof s.lightAngle === "number" && Number.isFinite(s.lightAngle)
        ? s.lightAngle
        : fallbackLightAngle,
    ),
    dome: {
      enabled: d.enabled ?? true,
      curvature: d.curvature === "concave" ? "concave" : "convex",
      intensity: num(d.intensity, 0.85, 0, 2),
      spread: num(d.spread, 0.9, 0.2, 1.5),
      highlightColor:
        typeof d.highlightColor === "string" && d.highlightColor.trim()
          ? d.highlightColor
          : "#FFFFFF",
    },
    cavity: {
      enabled: c.enabled ?? true,
      intensity: num(c.intensity, 0.55, 0, 1),
      reach: num(c.reach, 0.55, 0.1, 1),
      color:
        typeof c.color === "string" && c.color.trim() ? c.color : "#040b1a",
    },
    caustic: {
      enabled: ca.enabled ?? true,
      intensity: num(ca.intensity, 0.72, 0, 2),
      color:
        typeof ca.color === "string" && ca.color.trim()
          ? ca.color
          : "#cfe9ff",
      spread: num(ca.spread, 0.78, 0.2, 1.5),
    },
    sheen: {
      enabled: sh.enabled ?? true,
      intensity: num(sh.intensity, 0.45, 0, 1),
      angle: normalizeAngle(
        typeof sh.angle === "number" && Number.isFinite(sh.angle)
          ? sh.angle
          : 128,
      ),
      width: num(sh.width, 0.24, 0.05, 0.8),
      color:
        typeof sh.color === "string" && sh.color.trim()
          ? sh.color
          : "#FFFFFF",
    },
  };
}

/* ─────────────────────────────────────
   Geometry Builder
───────────────────────────────────── */

export function calculateDepthGeometry(
  depth: ResolvedDepthSettings,
): ComputedDepthGeometry {
  if (!depth.enabled || depth.intensity <= 0) {
    return {
      tintBackground: null,
      cavityBackground: null,
      cavityBoxShadow: null,
      domeBackground: null,
      domeBlendMode: "normal",
      causticBackground: null,
      sheenBackground: null,
    };
  }

  const master = depth.intensity;
  const rad = degreesToRadians(depth.lightAngle);
  // Screen space vector pointing toward light (0° = top, 90° = right)
  const lx = Math.sin(rad);
  const ly = -Math.cos(rad);

  // 1. Subtle internal glass volume tint
  const tintAlpha = clamp(depth.tintOpacity * master, 0, 0.65);
  const tintBackground =
    tintAlpha > 0.002 ? mixColor(depth.tintColor, tintAlpha) : null;

  // 2. Inner perimeter cavity & ambient occlusion (pushes center forward, sinks perimeter)
  let cavityBackground: string | null = null;
  let cavityBoxShadow: string | null = null;
  if (depth.cavity.enabled && depth.cavity.intensity > 0) {
    const cAlpha = clamp(depth.cavity.intensity * master, 0, 0.92);
    const clearStop = round(clamp(68 - depth.cavity.reach * 44, 18, 68), 1);
    const midStop = round((clearStop + 100) * 0.54, 1);

    cavityBackground = `radial-gradient(ellipse 90% 86% at 50% 50%, transparent ${clearStop}%, ${mixColor(
      depth.cavity.color,
      cAlpha * 0.34,
    )} ${midStop}%, ${mixColor(depth.cavity.color, cAlpha * 0.72)} 100%)`;

    const shiftX = round(-lx * 14, 1);
    const shiftY = round(-ly * 14, 1);
    cavityBoxShadow = [
      `inset ${shiftX}px ${shiftY}px 42px -6px ${mixColor(depth.cavity.color, cAlpha * 0.65)}`,
      `inset 0 0 32px -2px ${mixColor(depth.cavity.color, cAlpha * 0.36)}`,
    ].join(", ");
  }

  // 3. 3D Center Dome Curvature (uses normal alpha compositing so it never washes out over backdrop-filter)
  let domeBackground: string | null = null;
  const domeBlendMode: "normal" | "screen" | "multiply" = "normal";
  if (depth.dome.enabled && depth.dome.intensity > 0) {
    const rx = round(62 * depth.dome.spread, 1);
    const ry = round(54 * depth.dome.spread, 1);

    if (depth.dome.curvature === "convex") {
      const dAlpha = clamp(depth.dome.intensity * 0.34 * master, 0, 0.72);
      const cx = round(50 + lx * 17, 1);
      const cy = round(50 + ly * 17, 1);
      const shCx = round(50 - lx * 18, 1);
      const shCy = round(50 - ly * 18, 1);

      // Dual-layer convex lens: luminous off-center dome apex + subtle opposite curvature falloff
      domeBackground = [
        `radial-gradient(ellipse ${rx}% ${ry}% at ${cx}% ${cy}%, ${mixColor(
          depth.dome.highlightColor,
          dAlpha,
        )} 0%, ${mixColor(depth.dome.highlightColor, dAlpha * 0.48)} 38%, transparent 78%)`,
        `radial-gradient(ellipse ${round(rx * 1.05, 1)}% ${round(ry * 1.05, 1)}% at ${shCx}% ${shCy}%, transparent 40%, ${mixColor(
          depth.cavity.color,
          clamp(dAlpha * 0.45, 0, 0.32),
        )} 100%)`,
      ].join(", ");
    } else {
      const dAlpha = clamp(depth.dome.intensity * 0.38 * master, 0, 0.78);
      const cx = round(50 - lx * 8, 1);
      const cy = round(50 - ly * 8, 1);
      domeBackground = [
        `radial-gradient(ellipse ${rx}% ${ry}% at ${cx}% ${cy}%, ${mixColor(
          depth.cavity.color,
          dAlpha,
        )} 0%, ${mixColor(depth.cavity.color, dAlpha * 0.42)} 48%, transparent 84%)`,
        `radial-gradient(ellipse 96% 92% at 50% 50%, transparent 62%, ${mixColor(
          depth.dome.highlightColor,
          clamp(dAlpha * 0.35, 0, 0.28),
        )} 100%)`,
      ].join(", ");
    }
  }

  // 4. Sub-surface refracted caustic light pool on opposite side of center
  let causticBackground: string | null = null;
  if (depth.caustic.enabled && depth.caustic.intensity > 0) {
    const caAlpha = clamp(depth.caustic.intensity * 0.34 * master, 0, 0.7);
    const cx = round(50 - lx * 21, 1);
    const cy = round(50 - ly * 21, 1);
    const rx = round(56 * depth.caustic.spread, 1);
    const ry = round(44 * depth.caustic.spread, 1);

    causticBackground = `radial-gradient(ellipse ${rx}% ${ry}% at ${cx}% ${cy}%, ${mixColor(
      depth.caustic.color,
      caAlpha,
    )} 0%, ${mixColor(depth.caustic.color, caAlpha * 0.42)} 44%, transparent 78%)`;
  }

  // 5. Asymmetric glossy diagonal glass sheen across the surface
  let sheenBackground: string | null = null;
  if (depth.sheen.enabled && depth.sheen.intensity > 0) {
    const shAlpha = clamp(depth.sheen.intensity * 0.42 * master, 0, 0.65);
    const halfW = depth.sheen.width * 50;
    const center = 42;
    const s0 = round(clamp(center - halfW, 0, 46), 1);
    const sPeak = round(center - halfW * 0.18, 1);
    const sTail = round(center + halfW * 0.38, 1);
    const s1 = round(clamp(center + halfW, 54, 100), 1);

    sheenBackground = `linear-gradient(${depth.sheen.angle}deg, transparent ${s0}%, ${mixColor(
      depth.sheen.color,
      shAlpha * 0.35,
    )} ${round((s0 + sPeak) / 2, 1)}%, ${mixColor(
      depth.sheen.color,
      shAlpha,
    )} ${sPeak}%, ${mixColor(
      depth.sheen.color,
      shAlpha * 0.45,
    )} ${sTail}%, transparent ${s1}%)`;
  }

  return {
    tintBackground,
    cavityBackground,
    cavityBoxShadow,
    domeBackground,
    domeBlendMode,
    causticBackground,
    sheenBackground,
  };
}
