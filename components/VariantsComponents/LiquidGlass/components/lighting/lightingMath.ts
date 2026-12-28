import type {
  GlassLightingSettings,
  GlassReflectionSettings,
} from "../../config/types";

import {
  clamp,
  normalizeAngle,
  degreesToRadians,
} from "../../utils/math";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Optional sunlight controls. Add these to `GlassLightingSettings` in
 * config/types.ts when convenient (then this interface can be deleted and
 * `GlassLightingInput` replaced by `GlassLightingSettings`). Until then the
 * math accepts them through the intersection type below, so nothing breaks.
 */
export interface GlassSunlightExtras {
  /** Strength of the surface illumination gradient. 0–2, default 1. */
  surface?: number;
  /** Strength of the opposite-side shading. 0–2, default 1. */
  shadow?: number;
  /**
   * Explicit light impact point, in % of the container (0,0 = top-left).
   * When omitted it is derived from `direction`.
   */
  impact?: { x?: number; y?: number };
  specular?: {
    /** Reflection strength. 0–2, default 1. */
    intensity?: number;
    /**
     * Length of the reflection along the glass edge, as a fraction of the
     * container's side (0.28 = 28%). Default 0.28.
     */
    length?: number;
    /** Width of the reflection line in px. Default 1.5. */
    thickness?: number;
    /**
     * How close to the outline the impact sits when derived from
     * `direction`. 0 = center, 1 = on the outline. Default 0.86.
     */
    reach?: number;
  };
}

export type GlassLightingInput = GlassLightingSettings & GlassSunlightExtras;

export interface ResolvedGlassReflectionSettings {
  intensity: number;
  distance: number;
  blur: number;
  spread: number;
}

export interface ResolvedSpecularSettings {
  intensity: number;
  length: number;
  thickness: number;
  reach: number;
}

export interface ResolvedGlassLightingSettings {
  enabled: boolean;
  direction: number;
  intensity: number;
  color: string;
  surface: number;
  shadow: number;
  /** Explicit impact point (%), or null to derive it from `direction`. */
  impact: { x: number; y: number } | null;
  specular: ResolvedSpecularSettings;
  reflection: ResolvedGlassReflectionSettings;
}

export interface LightVector {
  x: number;
  y: number;
  rad: number;
}

/** Legacy shape (kept so existing imports keep compiling). */
export interface LightEdgeGeometry {
  x: number;
  y: number;
  angle: number;
  horizontal: boolean;
  vertical: boolean;
}

/** One stop of an alpha curve. offset: 0–100 (%), alpha: 0–1. */
export interface FalloffStop {
  offset: number;
  alpha: number;
}

/**
 * Whole-surface illumination. Both layers are CSS linear-gradient masks
 * whose axis points TOWARD the light (0% = far side, 100% = near side),
 * so `angle` is simply the light direction.
 */
export interface SurfaceGeometry {
  /** CSS gradient angle in degrees (0 = up, 90 = right). */
  angle: number;
  /** Position of the impact point along the gradient axis, 0–1. */
  impactT: number;
  /** Sunlight gradient: strongest at the impact point, fading across the pane. */
  lit: FalloffStop[];
  /** Shading gradient: strongest on the side facing away from the light. */
  shade: FalloffStop[];
  litOpacity: number;
  shadeOpacity: number;
}

/**
 * One layer of the edge reflection. It is drawn as a ring that follows the
 * container's own border (so it bends around corners) and is revealed only
 * where two linear masks overlap:
 *  - `stops`  : alpha ALONG the edge (peak at the impact point, tapered ends)
 *  - the shared `facing` mask: keeps it on the sun-facing side only
 */
export interface ReflectionLayerGeometry {
  tone: "tint" | "white";
  /** Ring width in px. */
  thickness: number;
  opacity: number;
  stops: FalloffStop[];
}

export interface SpecularGeometry {
  /** CSS angle of the along-edge mask (perpendicular to the light). */
  tangentAngle: number;
  /** CSS angle of the facing mask (toward the light). */
  facingAngle: number;
  /** Position of the reflection's center along the edge mask, 0–1. */
  position: number;
  /** Confines the reflection to the sun-facing side of the pane. */
  facing: FalloffStop[];
  /** Broad faint body first, sharp bright core last. */
  layers: ReflectionLayerGeometry[];
}

export interface LightSourceGeometry {
  strength: number;
  vector: LightVector;
  /** Where the sunlight hits the pane, in % of the container. */
  impact: { x: number; y: number };
  surface: SurfaceGeometry;
  specular: SpecularGeometry;
}

export interface ReflectionGeometry {
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  opacity: number;
}

/* -------------------------------------------------------------------------- */
/* Defaults & tuning                                                          */
/* -------------------------------------------------------------------------- */

const defaultLightingSettings: ResolvedGlassLightingSettings = {
  enabled: true,
  direction: 135,
  intensity: 0.75,
  // Slightly warm daylight. Presets that set their own color are unaffected.
  color: "#FFF6E3",
  surface: 1,
  shadow: 1,
  impact: null,

  specular: {
    intensity: 1,
    length: 0.28,
    thickness: 1.5,
    reach: 0.86,
  },

  reflection: {
    intensity: 0.65,
    distance: 18,
    blur: 0,
    spread: 2,
  },
};

/** Every visual constant lives here, so the look can be tuned in one place. */
const TUNING = {
  surface: {
    steps: 14,
    /** Distance (in axis units) over which light fades before the impact point. */
    spread: 1.1,
    exponent: 1.6,
    /** Light past the impact point (toward the lit edge) fades this much slower. */
    afterImpact: 0.5,
    baseAlpha: 0.06,
    alphaGain: 0.32,
    maxAlpha: 0.6,
  },

  shade: {
    /** Fraction of the axis (from the far side) that carries shading. */
    reach: 0.7,
    baseAlpha: 0.05,
    alphaGain: 0.22,
    maxAlpha: 0.5,
  },

  specular: {
    /** Samples across each layer's length (more = smoother taper). */
    samples: 16,
    /** The reflection starts this far (axis units) before the impact point… */
    facingStart: 0.24,
    /** …and reaches full strength this far before it. */
    facingFull: 0.06,
    layers: [
      // Faint, longer body: gives the reflection its soft tails.
      {
        tone: "tint",
        thicknessScale: 1,
        minThickness: 1,
        lengthScale: 1,
        exponent: 1.3,
        baseOpacity: 0.22,
        opacityGain: 0.5,
      },
      // Short, sharp, bright core: the actual point where the sun catches.
      {
        tone: "white",
        thicknessScale: 0.7,
        minThickness: 1,
        lengthScale: 0.42,
        exponent: 2,
        baseOpacity: 0.55,
        opacityGain: 0.9,
      },
    ],
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* -------------------------------------------------------------------------- */

/** Rounds and removes -0 so values are safe to print into CSS. */
function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor + 0;
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

const read = (
  value: number | undefined,
  fallback: number,
  min = 0,
  max = 1
) => clamp(isNumber(value) ? value : fallback, min, max);

/** Smooth cosine bell: 1 at d = 0, 0 at d >= 1. */
function bell(d: number, exponent: number): number {
  const x = clamp(d, 0, 1);
  return Math.pow(0.5 + 0.5 * Math.cos(Math.PI * x), exponent);
}

/** Classic smoothstep on 0–1. */
function smooth(x: number): number {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

/* -------------------------------------------------------------------------- */
/* Settings                                                                   */
/* -------------------------------------------------------------------------- */

export function resolveLighting(
  settings?: GlassLightingInput
): ResolvedGlassLightingSettings {
  const d = defaultLightingSettings;
  const s: GlassLightingInput = settings ?? {};
  const r: GlassReflectionSettings = s.reflection ?? {};
  const sp = s.specular ?? {};

  const impact =
    s.impact && isNumber(s.impact.x) && isNumber(s.impact.y)
      ? { x: clamp(s.impact.x, 0, 100), y: clamp(s.impact.y, 0, 100) }
      : null;

  return {
    enabled: s.enabled ?? d.enabled,

    direction: normalizeAngle(
      read(s.direction, d.direction, -360000, 360000)
    ),

    intensity: read(s.intensity, d.intensity, 0, 2),

    color:
      typeof s.color === "string" && s.color.trim() !== ""
        ? s.color
        : d.color,

    surface: read(s.surface, d.surface, 0, 2),
    shadow: read(s.shadow, d.shadow, 0, 2),
    impact,

    specular: {
      intensity: read(sp.intensity, d.specular.intensity, 0, 2),
      length: read(sp.length, d.specular.length, 0.04, 1),
      thickness: read(sp.thickness, d.specular.thickness, 0.5, 8),
      reach: read(sp.reach, d.specular.reach, 0, 1),
    },

    reflection: {
      intensity: read(r.intensity, d.reflection.intensity, 0, 2),
      distance: read(r.distance, d.reflection.distance, 0, 200),
      blur: read(r.blur, d.reflection.blur, 0, 120),
      spread: read(r.spread, d.reflection.spread, 0, 60),
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Direction                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Unit vector pointing TOWARD the light source (screen space, y grows down).
 *
 * 0° = top, 90° = right, 180° = bottom, 270° = left
 */
export function getLightVector(direction: number): LightVector {
  const rad = degreesToRadians(normalizeAngle(direction));

  return {
    x: Math.sin(rad),
    y: -Math.cos(rad),
    rad,
  };
}

/**
 * Legacy helper: point on the container outline (in %) along the light
 * direction. Kept for backwards compatibility.
 */
export function getLightEdge(direction: number): LightEdgeGeometry {
  const { x, y } = getLightVector(direction);
  const horizontal = Math.abs(x) > Math.abs(y);

  return {
    x: 50 + x * 50,
    y: 50 + y * 50,
    angle: normalizeAngle(direction),
    horizontal,
    vertical: !horizontal,
  };
}

/* -------------------------------------------------------------------------- */
/* Impact point                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Where the sunlight hits the pane (in %).
 *
 * The light vector is stretched until it touches the container outline
 * (so a diagonal light lands in a corner, a cardinal light at the middle
 * of a side) and pulled back by `reach` so the point sits just inside.
 * An explicit `impact` setting overrides the derived position.
 */
export function getImpactPoint(
  vector: LightVector,
  lighting: ResolvedGlassLightingSettings
): { x: number; y: number } {
  if (lighting.impact) {
    return { x: round(lighting.impact.x), y: round(lighting.impact.y) };
  }

  const m = Math.max(Math.abs(vector.x), Math.abs(vector.y)) || 1;
  const reach = lighting.specular.reach;

  return {
    x: round(clamp(50 + (vector.x / m) * 50 * reach, 0, 100)),
    y: round(clamp(50 + (vector.y / m) * 50 * reach, 0, 100)),
  };
}

/**
 * Position of a point along an axis, 0–1. This matches the 0%–100% range
 * of a CSS linear-gradient pointing along that axis.
 *
 * With the light vector as axis: 0 = the far side (in shadow), 1 = the
 * side facing the sun.
 */
export function getAxisPosition(
  point: { x: number; y: number },
  axis: { x: number; y: number }
): number {
  const span = Math.abs(axis.x) + Math.abs(axis.y) || 1;
  const along =
    ((point.x - 50) / 100) * axis.x + ((point.y - 50) / 100) * axis.y;

  return clamp(0.5 + along / span, 0, 1);
}

/* -------------------------------------------------------------------------- */
/* Surface illumination & shadow                                              */
/* -------------------------------------------------------------------------- */

/**
 * Alpha of the sunlit layer at axis position `t` (0 = far, 1 = near).
 * Peaks at the impact position and fades smoothly toward the far side;
 * toward the lit edge it fades more slowly.
 */
export function getLitAlpha(t: number, impactT: number): number {
  const s = TUNING.surface;
  const d = t <= impactT ? impactT - t : (t - impactT) * s.afterImpact;

  return bell(d / s.spread, s.exponent);
}

/** Alpha of the shading layer at axis position `t` (1 on the far side). */
export function getShadeAlpha(t: number): number {
  return smooth(1 - t / TUNING.shade.reach);
}

export function calculateSurface(
  vector: LightVector,
  impact: { x: number; y: number },
  lighting: ResolvedGlassLightingSettings,
  strength: number
): SurfaceGeometry {
  const { surface, shade } = TUNING;
  const impactT = getAxisPosition(impact, vector);

  const lit: FalloffStop[] = [];
  const shadeStops: FalloffStop[] = [];

  for (let i = 0; i <= surface.steps; i += 1) {
    const t = i / surface.steps;

    lit.push({ offset: round(t * 100, 1), alpha: round(getLitAlpha(t, impactT), 3) });
    shadeStops.push({ offset: round(t * 100, 1), alpha: round(getShadeAlpha(t), 3) });
  }

  const litOpacity = clamp(
    (surface.baseAlpha + strength * surface.alphaGain) * lighting.surface,
    0,
    surface.maxAlpha
  );

  const shadeOpacity = clamp(
    (shade.baseAlpha + strength * shade.alphaGain) * lighting.shadow,
    0,
    shade.maxAlpha
  );

  return {
    angle: round(normalizeAngle(lighting.direction), 2),
    impactT: round(impactT, 3),
    lit,
    shade: shadeStops,
    litOpacity: round(litOpacity, 3),
    shadeOpacity: round(shadeOpacity, 3),
  };
}

/* -------------------------------------------------------------------------- */
/* Edge reflection                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Unit vector along the glass surface, perpendicular to the light.
 * (0°: →, 90°: ↓, 135°: ↙ ...)  Its CSS gradient angle is direction + 90°.
 */
export function getTangentVector(vector: LightVector): { x: number; y: number } {
  return { x: -vector.y, y: vector.x };
}

/**
 * Alpha stops along the edge: a smooth cosine bell centered on `position`,
 * reaching exactly 0 at both ends so the reflection dissolves into the glass.
 * Stops are sampled densely inside the bell and only there, so even a very
 * short reflection stays smooth.
 */
export function createReflectionStops(
  position: number,
  halfLength: number,
  exponent: number
): FalloffStop[] {
  const n = TUNING.specular.samples;
  const points = new Set<number>([0, 1]);

  for (let i = 0; i <= n; i += 1) {
    points.add(clamp(position - halfLength + (2 * halfLength * i) / n, 0, 1));
  }

  return [...points]
    .sort((a, b) => a - b)
    .map((t) => {
      const d = Math.abs(t - position) / halfLength;

      return {
        offset: round(t * 100, 2),
        alpha: d >= 1 ? 0 : round(bell(d, exponent), 3),
      };
    });
}

/**
 * Keeps the reflection on the sun-facing side. Zero on the far side, full
 * strength from just before the impact point toward the lit edge, so only
 * the border that actually faces the sun can show it.
 */
export function createFacingStops(impactT: number): FalloffStop[] {
  const { facingStart, facingFull } = TUNING.specular;
  const lo = clamp(impactT - facingStart, 0, 1);
  const hi = clamp(impactT - facingFull, lo, 1);

  return [
    { offset: 0, alpha: 0 },
    { offset: round(lo * 100, 2), alpha: 0 },
    { offset: round(hi * 100, 2), alpha: 1 },
    { offset: 100, alpha: 1 },
  ];
}

/**
 * Position, orientation, length and brightness of the edge reflection, all
 * from the same light vector and impact point as the surface lighting:
 *  - orientation : along the glass surface, perpendicular to the light
 *  - position    : the impact point projected onto that edge axis
 *  - length      : `specular.length`, normalized for the gradient axis
 *  - intensity   : light strength × `specular.intensity`
 */
export function calculateSpecular(
  vector: LightVector,
  impact: { x: number; y: number },
  impactT: number,
  lighting: ResolvedGlassLightingSettings,
  strength: number
): SpecularGeometry {
  const s = lighting.specular;
  const tangent = getTangentVector(vector);

  // A gradient line across a unit box is (|x| + |y|) long, so a length given
  // in container sides is divided by it to become a share of that line.
  const span = Math.abs(tangent.x) + Math.abs(tangent.y) || 1;
  const position = getAxisPosition(impact, tangent);

  const layers: ReflectionLayerGeometry[] = TUNING.specular.layers.map((l) => {
    const halfLength = (s.length * l.lengthScale) / span / 2;

    return {
      tone: l.tone,
      thickness: round(Math.max(l.minThickness, s.thickness * l.thicknessScale), 2),
      opacity: round(
        clamp((l.baseOpacity + strength * l.opacityGain) * s.intensity, 0, 1),
        3
      ),
      stops: createReflectionStops(position, halfLength, l.exponent),
    };
  });

  return {
    tangentAngle: round(normalizeAngle(lighting.direction + 90), 2),
    facingAngle: round(normalizeAngle(lighting.direction), 2),
    position: round(position, 3),
    facing: createFacingStops(impactT),
    layers,
  };
}

/* -------------------------------------------------------------------------- */
/* Public entry points                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Calculates every visual property LightSource needs.
 * Surface light, shading and the edge reflection all derive from the same
 * light vector and the same impact point.
 */
export function calculateLightSource(
  lighting: ResolvedGlassLightingSettings
): LightSourceGeometry {
  const strength = clamp(lighting.intensity / 2, 0, 1);
  const vector = getLightVector(lighting.direction);
  const impact = getImpactPoint(vector, lighting);
  const surface = calculateSurface(vector, impact, lighting, strength);

  return {
    strength,
    vector,
    impact,
    surface,
    specular: calculateSpecular(vector, impact, surface.impactT, lighting, strength),
  };
}

/**
 * Reflection-related values derived from the light direction.
 * The reflection is displaced away from the light source.
 * (Helper only: the Reflection component is untouched.)
 */
export function calculateReflection(
  lighting: ResolvedGlassLightingSettings
): ReflectionGeometry {
  const { x, y } = getLightVector(lighting.direction);
  const { distance, blur, spread, intensity } = lighting.reflection;

  return {
    offsetX: round(-x * distance, 2),
    offsetY: round(-y * distance, 2),
    blur,
    spread,
    opacity: round(clamp(intensity, 0, 1), 3),
  };
}

export function toPercent(value: number) {
  return `${Math.round(value * 1000) / 10}%`;
}
