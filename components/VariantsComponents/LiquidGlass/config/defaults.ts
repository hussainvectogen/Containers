import type { LiquidGlassSettings } from "./types";

/* ───────────── Default Glass Settings ───────────── */

export const defaultGlassSettings = {
  /* ───────────── Glass Appearance ───────────── */

  glass: {
    refraction: 35,
    bezel: 12,
    dispersion: 2,
    blur: 0,
    distortion: 2,
    scale: 0,
    transparency: 0.88,

    brightness: 1.08,
    contrast: 1.12,
    saturation: 1.15,
  },

  /* ───────────── Lighting ───────────── */

  lighting: {
    enabled: true,

    direction: 135,
    intensity: 0.85,
    color: "#e8f3ff",

    reflection: {
      intensity: 0.65,
      distance: 18,
      blur: 14,
      spread: 2,
    },
  },

  /* ───────────── Fog ───────────── */

  fog: {
    enabled: true,

    intensity: 0.35,
    opacity: 0.12,
    blur: 0,

    color: "#FFFFFF",

    shadow: {
      enabled: true,
      intensity: 0.25,
    },
    motion: 0.8,
  },

  /* ───────────── Edge (3D Bevel + Outer Slab) ───────────── */

  edge: {
    enabled: true,

    thickness: 38,
    intensity: 1,
    softness: 0.7,

    color: "#cfe4ff26",
    highlightColor: "#FFFFFF",
    shadowColor: "#0b1930",

    innerFade: 0.75,
    lightAngle: 315,

    highlight: {
      enabled: true,
      intensity: 0.75,
    },

    bevel: {
      enabled: true,
      width: 2.5,
      highlightStrength: 0.95,
      shadowStrength: 0.7,
      refractionDarkness: 0.48,
      stepSoftness: 0.45,
    },

    outerShadow: {
      enabled: true,
      elevation: 42,
      distance: 18,
      slabThickness: 4,
      opacity: 0.34,
      color: "#020612",
    },
  },

  /* ───────────── Depth (Center 3D Volume) ───────────── */

  depth: {
    enabled: true,
    intensity: 1,
    tintColor: "#dbeafe",
    tintOpacity: 0.1,

    dome: {
      enabled: true,
      curvature: "convex",
      intensity: 0.85,
      spread: 0.9,
      highlightColor: "#FFFFFF",
    },

    cavity: {
      enabled: true,
      intensity: 0.55,
      reach: 0.55,
      color: "#040b1a",
    },

    caustic: {
      enabled: true,
      intensity: 0.72,
      color: "#cfe9ff",
      spread: 0.78,
    },

    sheen: {
      enabled: true,
      intensity: 0.45,
      angle: 128,
      width: 0.24,
      color: "#FFFFFF",
    },
  },
} satisfies LiquidGlassSettings;
