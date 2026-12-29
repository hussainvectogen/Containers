import type { ReactNode } from "react";
import { Presets } from "./presets";

/* ───────────── Shared Types ───────────── */

export type RainbowDirection = "forward" | "reverse" | "alternate";

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[]
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

/* ───────────── Container Props ───────────── */

export interface LiquidGlassProps {
  /** Container children */
  children?: ReactNode;

  /** Visual preset */
  variant?: Presets;

  /** Custom glass settings */
  settings?: DeepPartial<LiquidGlassSettings>;

  /** Optional minimum height override (defaults to "100px" for Containers; pass 0 / "0px" for compact skeletons) */
  minHeight?: number | string;
}

/* ───────────── Glass ───────────── */

export interface GlassAppearanceSettings {
  refraction?: number;
  bezel?: number;
  dispersion?: number;
  blur?: number;
  distortion?: number;
  scale?: number;
  transparency?: number;

  brightness?: number;
  contrast?: number;
  saturation?: number;
}

/* ───────────── Lighting ───────────── */

export interface GlassLightingSettings {
  enabled?: boolean;

  direction?: number;
  intensity?: number;

  color?: string;

  star?: boolean;

  reflection?: GlassReflectionSettings;

  mode?: "all" | "surface" | "reflection";
}

/* ───────────── Shadow ───────────── */

export interface GlassReflectionSettings {
  intensity?: number;
  distance?: number;
  blur?: number;
  spread?: number;
}

/* ───────────── Fog ───────────── */

export interface GlassFogSettings {
  enabled?: boolean;

  intensity?: number;
  opacity?: number;
  blur?: number;

  color?: string;

  shadow?: {
    enabled?: boolean;
    intensity?: number;
  };
  motion?: number;
}

/* ───────────── Edge (3D Bevel + Outer Slab) ───────────── */

export interface GlassEdgeBevelSettings {
  enabled?: boolean;
  /** Width of the crisp 3D chamfered bevel rim in px (default 2) */
  width?: number;
  /** Specular strength on the light-facing rim (0–2, default 0.85) */
  highlightStrength?: number;
  /** Recessed bevel shade on the opposite rim (0–2, default 0.55) */
  shadowStrength?: number;
  /** Dark optical refraction hairline inside the bevel (0–1, default 0.35) */
  refractionDarkness?: number;
  /** Softness of the secondary inner stepped bevel (0–1, default 0.45) */
  stepSoftness?: number;
}

export interface GlassEdgeOuterShadowSettings {
  enabled?: boolean;
  /** Outer 3D elevation shadow blur in px (default 36) */
  elevation?: number;
  /** Vertical drop distance in px (default 14) */
  distance?: number;
  /** Physical 3D bottom glass slab thickness in px (0–16, default 3) */
  slabThickness?: number;
  /** Outer shadow opacity (0–1, default 0.24) */
  opacity?: number;
  /** Optional custom shadow color */
  color?: string;
}

export interface GlassEdgeSettings {
  enabled?: boolean;
  thickness?: number;
  intensity?: number;
  softness?: number;

  // Glass edge colors
  color?: string;
  highlightColor?: string;
  shadowColor?: string;

  // Inner transparent transition
  innerFade?: number;

  // Direction of the glass reflection
  lightAngle?: number;

  highlight?: {
    enabled?: boolean;
    intensity?: number;
  };

  /** 3D chamfered inner bevel & optical refraction lip */
  bevel?: GlassEdgeBevelSettings;

  /** Outer 3D elevation drop shadow & physical glass slab thickness */
  outerShadow?: GlassEdgeOuterShadowSettings;
}

/* ───────────── Depth (Center 3D Volume & Curvature) ───────────── */

export type GlassDepthCurvature = "convex" | "concave";

export interface GlassDepthDomeSettings {
  enabled?: boolean;
  /** 'convex' lifts the center outward like a lens; 'concave' dishes inward */
  curvature?: GlassDepthCurvature;
  /** Strength of the center dome highlight & curvature (0–2, default 0.65) */
  intensity?: number;
  /** Spread radius across the center pane (0.2–1.5, default 0.85) */
  spread?: number;
  /** Highlight tone for the dome apex */
  highlightColor?: string;
}

export interface GlassDepthCavitySettings {
  enabled?: boolean;
  /** Inner perimeter ambient occlusion / recessed cavity strength (0–1, default 0.36) */
  intensity?: number;
  /** How far inward the cavity vignette reaches (0.1–1, default 0.48) */
  reach?: number;
  /** Recessed shadow tint */
  color?: string;
}

export interface GlassDepthCausticSettings {
  enabled?: boolean;
  /** Intensity of the refracted sub-surface light pool (0–2, default 0.5) */
  intensity?: number;
  /** Caustic pool tint */
  color?: string;
  /** Spread of the caustic light pool (0.2–1.5, default 0.72) */
  spread?: number;
}

export interface GlassDepthSheenSettings {
  enabled?: boolean;
  /** Diagonal optical glass reflection band intensity (0–1, default 0.28) */
  intensity?: number;
  /** Angle in degrees of the diagonal sheen band (default 128) */
  angle?: number;
  /** Width/softness of the sheen band (0.05–0.8, default 0.22) */
  width?: number;
  /** Sheen tint */
  color?: string;
}

export interface GlassDepthSettings {
  enabled?: boolean;
  /** Master strength multiplier for all center 3D depth effects (0–2, default 1) */
  intensity?: number;
  /** Subtle internal glass body tint */
  tintColor?: string;
  /** Internal glass body tint opacity (0–1, default 0.08) */
  tintOpacity?: number;
  /** Light angle override in degrees (defaults to lighting.direction / edge.lightAngle) */
  lightAngle?: number;
  /** 3D center dome lens curvature */
  dome?: GlassDepthDomeSettings;
  /** Inner recessed cavity & ambient occlusion */
  cavity?: GlassDepthCavitySettings;
  /** Sub-surface refracted caustic pool */
  caustic?: GlassDepthCausticSettings;
  /** Diagonal specular glass sheen */
  sheen?: GlassDepthSheenSettings;
}

/* ───────────── Complete Settings ───────────── */

export interface LiquidGlassSettings {
  glass?: GlassAppearanceSettings;

  lighting?: GlassLightingSettings;

  fog?: GlassFogSettings;

  edge?: GlassEdgeSettings;

  depth?: GlassDepthSettings;

  light?: string;
  dark?: string;
  both?: string;
}

/* ───────────── Presets ───────────── */

export type LiquidGlassPreset = DeepPartial<LiquidGlassSettings>;
