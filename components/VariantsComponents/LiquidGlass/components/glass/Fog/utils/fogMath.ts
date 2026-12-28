import type { GlassFogSettings } from "../../../../config/types";

export const defaultFogSettings = {
  enabled: true,
  intensity: 0.45,
  opacity: 0.16,
  blur: 0,
  color: "#FFFFFF",
  motion: 0.6,
  shadow: { enabled: true, intensity: 0.25 },
} satisfies GlassFogSettings;

export interface ResolvedFog {
  enabled: boolean;
  intensity: number;
  opacity: number;
  blur: number;
  color: string;
  motion: number; // 0..1
  shadow: { enabled: boolean; intensity: number };
}

export function resolveFog(settings: GlassFogSettings = {}): ResolvedFog {
  const d = defaultFogSettings;

  return {
    enabled: settings.enabled ?? d.enabled,
    intensity: read(settings.intensity, d.intensity),
    opacity: read(settings.opacity, d.opacity),
    blur: read(settings.blur, d.blur, 60),
    color: typeof settings.color === "string" && settings.color.trim() ? settings.color : d.color,
    motion: read(settings.motion, d.motion),
    shadow: {
      enabled: settings.shadow?.enabled ?? d.shadow.enabled,
      intensity: read(settings.shadow?.intensity, d.shadow.intensity),
    },
  };
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const read = (value: number | undefined, fallback: number, max = 1) =>
  clamp(Number.isFinite(value) ? (value as number) : fallback, 0, max);

/** Maximum volumetric smoke ceiling so transparent glass background remains visible. */
export const veilAlpha = ({ opacity, intensity }: ResolvedFog) =>
  clamp(opacity * (0.45 + 1.35 * intensity), 0, 0.9);

/** Perceptual gain for volumetric smoke density across low-to-high GlassFogSettings. */
export const smokeDensityGain = ({ opacity, intensity }: ResolvedFog) => {
  if (opacity <= 0 || intensity <= 0) return 0;
  // opacity = master transparency, intensity = internal mass/contrast of the smoke body
  const perceptualOpacity = Math.pow(clamp(opacity, 0, 1), 0.72);
  const perceptualIntensity = Math.pow(clamp(intensity, 0, 1), 0.62);
  return clamp(perceptualOpacity * (0.34 + 0.86 * perceptualIntensity), 0, 1);
};

/** Background optical haze when optional fog.blur > 0 is explicitly requested. */
export const diffusionAmount = ({ blur, opacity, intensity }: ResolvedFog) => {
  if (blur <= 0 || opacity <= 0) return 0;
  const blurNorm = clamp(blur / 60, 0, 1);
  return clamp((0.08 + 0.92 * blurNorm) * (0.18 + 0.82 * opacity) * (0.55 + 0.45 * intensity), 0, 0.55);
};

export const driftMax = (motion: number) => 18 + 72 * clamp(motion || 0, 0, 1);

/* ───────────── Volumetric 3D Smoke Layers ───────────── */

export type SmokeLayerId = "background" | "middle" | "foreground";

export interface SmokeLayerProfile {
  id: SmokeLayerId;
  /** Depth index: 0 = deep interior, 0.5 = mid volume, 1 = near front glass */
  depth: number;
  zIndex: number;
  seedOffset: number;
  scale: number;
  evolutionSpeed: number;
  opacityWeight: number;
  shadowStrength: number;
  wispSharpness: number;
  /** Layer mass-spring physical coupling parameters */
  springK: number;
  wallCoupling: number;
  maxTravelRatio: number;
  advectGain: number;
  shearGain: number;
}

export const SMOKE_LAYER_ORDER: readonly SmokeLayerId[] = [
  "background",
  "middle",
  "foreground",
];

export const SMOKE_LAYER_PROFILES: Record<SmokeLayerId, SmokeLayerProfile> = {
  background: {
    id: "background",
    depth: 0.0,
    zIndex: 2,
    seedOffset: 1.37,
    scale: 0.98,
    evolutionSpeed: 0.12,
    opacityWeight: 0.56,
    shadowStrength: 0.78,
    wispSharpness: 0.16,
    // Deep glass interior: heavier viscous mass, visible deep inertia lag & slow graceful return
    springK: 2.4,
    wallCoupling: 1.9,
    maxTravelRatio: 0.72,
    advectGain: 0.34,
    shearGain: 0.45,
  },
  middle: {
    id: "middle",
    depth: 0.5,
    zIndex: 3,
    seedOffset: 7.91,
    scale: 1.45,
    evolutionSpeed: 0.2,
    opacityWeight: 0.8,
    shadowStrength: 0.58,
    wispSharpness: 0.42,
    // Mid-chamber volumetric plumes: rich swirling depth & noticeable inertial drift
    springK: 5.4,
    wallCoupling: 3.2,
    maxTravelRatio: 1.18,
    advectGain: 0.78,
    shearGain: 0.85,
  },
  foreground: {
    id: "foreground",
    depth: 1.0,
    zIndex: 4,
    seedOffset: 15.63,
    scale: 2.05,
    evolutionSpeed: 0.28,
    opacityWeight: 0.58,
    shadowStrength: 0.34,
    wispSharpness: 0.72,
    // Near glass face: softer detailed wisps, agile velocity entrainment & buoyant wake
    springK: 10.5,
    wallCoupling: 5.8,
    maxTravelRatio: 1.62,
    advectGain: 1.2,
    shearGain: 1.15,
  },
};

/* ───────────── Inertial Fluid Simulation Types & Integrator ───────────── */

export interface LayerMotionState {
  /** Relative local center offset inside the glass (px). Resting equilibrium is (0, 0). */
  offsetX: number;
  offsetY: number;
  /** Smoke parcel world-space velocity (px/s). */
  velX: number;
  velY: number;
  /** Relative velocity inside container (vel - containerVel). */
  relVelX: number;
  relVelY: number;
  /** Cumulative swirl advection coordinate along travel direction (px). */
  flowX: number;
  flowY: number;
  /** Normalized vortex shear tilt (-1..1). */
  shearX: number;
  shearY: number;
  /** Instantaneous turbulence agitation intensity (0..1). */
  energy: number;
}

export interface FogMotionFrame {
  time: number;
  containerVelX: number;
  containerVelY: number;
  width: number;
  height: number;
  layers: Record<SmokeLayerId, LayerMotionState>;
}

const createLayerMotionState = (): LayerMotionState => ({
  offsetX: 0,
  offsetY: 0,
  velX: 0,
  velY: 0,
  relVelX: 0,
  relVelY: 0,
  flowX: 0,
  flowY: 0,
  shearX: 0,
  shearY: 0,
  energy: 0,
});

export function createInitialMotionFrame(width = 400, height = 300): FogMotionFrame {
  return {
    time: 0,
    containerVelX: 0,
    containerVelY: 0,
    width,
    height,
    layers: {
      background: createLayerMotionState(),
      middle: createLayerMotionState(),
      foreground: createLayerMotionState(),
    },
  };
}

/**
 * Integrates one elapsed timestep `dt` (seconds) of the coupled fluid inertia model.
 *
 * Physics equation per layer i inside accelerating container frame:
 *   r_i = P_smoke,i - P_container   (offset inside container; home is (0, 0))
 *   a_smoke,i = wallCoupling_i * (V_container - V_smoke,i) - k_eff * r_i - drag * V_smoke,i
 *   dr_i / dt = V_smoke,i - V_container
 *
 * Resulting natural phases:
 * 1. Start moving right: V_container rises immediately while V_smoke ~ 0 -> relVel < 0 -> smoke lags left.
 * 2. Continuous move right: wallCoupling accelerates V_smoke rightward; smoke builds velocity and flows forward.
 * 3. Slow down / stop: V_smoke remains > V_container briefly -> smoke continues drifting forward by inertia.
 * 4. Stationary: viscous drag damps V_smoke -> restoring pressure -k * r glides smoke back to (0, 0).
 */
export function stepFogPhysics(
  state: FogMotionFrame,
  containerDx: number,
  containerDy: number,
  width: number,
  height: number,
  motion: number,
  dt: number
): void {
  const safeDt = clamp(dt, 0, 1 / 20);
  if (safeDt <= 0) return;

  state.width = Math.max(1, width);
  state.height = Math.max(1, height);

  const m = clamp(motion, 0, 1);

  // Reject single-frame DOM teleport spikes (layout jumps), but keep real movement responsive.
  const dist = Math.hypot(containerDx, containerDy);
  const instVx = dist > 900 ? 0 : dist < 0.02 ? 0 : containerDx / safeDt;
  const instVy = dist > 900 ? 0 : dist < 0.02 ? 0 : containerDy / safeDt;

  // Light smoothing only (no ease-in lag fake): preserves immediate inertial lag from mass/springs.
  const velFilter = 1 - Math.exp(-safeDt * (instVx === 0 && instVy === 0 ? 18 : 42));
  state.containerVelX += (instVx - state.containerVelX) * velFilter;
  state.containerVelY += (instVy - state.containerVelY) * velFilter;

  const containerStill =
    Math.hypot(state.containerVelX, state.containerVelY) < 0.35 && instVx === 0 && instVy === 0;
  if (containerStill) {
    state.containerVelX = 0;
    state.containerVelY = 0;
  }

  const baseTravel = Math.max(
    driftMax(m),
    Math.min(state.width, state.height) * (0.12 + 0.22 * m)
  );
  const responsiveness = 0.55 + 0.75 * m;

  // Substep if frame interval is long so springs remain critically stable at all refresh rates
  const substeps = safeDt > 0.012 ? 2 : 1;
  const h = safeDt / substeps;

  let motionEnergy = 0;

  for (const id of SMOKE_LAYER_ORDER) {
    const profile = SMOKE_LAYER_PROFILES[id];
    const layer = state.layers[id];

    const maxTravel = baseTravel * profile.maxTravelRatio;
    // motion=0 means no reaction to container movement; it should settle naturally, not freeze/snap.
    const k = profile.springK * (0.65 + 0.55 * responsiveness);
    const gamma = profile.wallCoupling * (1.15 * m);
    const viscous = 0.9 + (1 - m) * 0.9;

    for (let s = 0; s < substeps; s++) {
      // Nonlinear restoring stiffness softly confines smoke well inside the glass walls
      const radialRatio = clamp(Math.hypot(layer.offsetX, layer.offsetY) / Math.max(1, maxTravel), 0, 2);
      const effectiveK = k * (1 + 1.35 * radialRatio * radialRatio);

      // Forces acting on smoke parcel momentum
      const ax = gamma * (state.containerVelX - layer.velX) - effectiveK * layer.offsetX - viscous * layer.velX;
      const ay = gamma * (state.containerVelY - layer.velY) - effectiveK * layer.offsetY - viscous * layer.velY;

      layer.velX += ax * h;
      layer.velY += ay * h;

      const relVx = layer.velX - state.containerVelX;
      const relVy = layer.velY - state.containerVelY;

      layer.offsetX += relVx * h;
      layer.offsetY += relVy * h;

      // Soft asymptotic bound (never exits container rectangle even on extreme toss)
      const mag = Math.hypot(layer.offsetX, layer.offsetY);
      const hardCap = maxTravel * 1.12;
      if (mag > hardCap) {
        const compressed = hardCap * Math.tanh(mag / hardCap);
        const factor = compressed / mag;
        layer.offsetX *= factor;
        layer.offsetY *= factor;
      }

      layer.relVelX = relVx;
      layer.relVelY = relVy;

      // Advection follows actual smoke motion (container-driven), not an ambient timer.
      layer.flowX += layer.velX * profile.advectGain * h;
      layer.flowY += layer.velY * profile.advectGain * h;

      // When stationary, gently relax flow drift back toward rest (no visible jump)
      if (containerStill && Math.hypot(layer.velX, layer.velY) < 8) {
        const settleRate = 1 - Math.exp(-h * 0.65);
        layer.flowX += (0 - layer.flowX) * settleRate;
        layer.flowY += (0 - layer.flowY) * settleRate;
      }
    }

    // Wake shear and swirl agitation respond smoothly to relative slip + smoke velocity
    const slipSpeed = Math.hypot(layer.relVelX, layer.relVelY);
    const parcelSpeed = Math.hypot(layer.velX, layer.velY);
    const targetShearX = Math.tanh(((layer.velX * 0.42 - layer.relVelX * 0.58) * profile.shearGain) / 420);
    const targetShearY = Math.tanh(((layer.velY * 0.42 - layer.relVelY * 0.58) * profile.shearGain) / 420);
    const shearLerp = 1 - Math.exp(-safeDt * (8 + 4 * m));
    layer.shearX += (targetShearX - layer.shearX) * shearLerp;
    layer.shearY += (targetShearY - layer.shearY) * shearLerp;

    const targetEnergy = clamp((slipSpeed * 0.75 + parcelSpeed * 0.5) / 520, 0, 1);
    const energyRate = targetEnergy > layer.energy ? 10 : 2.6;
    layer.energy += (targetEnergy - layer.energy) * (1 - Math.exp(-safeDt * energyRate));

    motionEnergy = Math.max(
      motionEnergy,
      parcelSpeed,
      slipSpeed,
      Math.abs(layer.offsetX),
      Math.abs(layer.offsetY),
      layer.energy * 100
    );

    // Snap sub-0.01px jitter cleanly to zero once settled
    if (
      containerStill &&
      Math.abs(layer.offsetX) < 0.02 &&
      Math.abs(layer.offsetY) < 0.02 &&
      Math.abs(layer.velX) < 0.12 &&
      Math.abs(layer.velY) < 0.12 &&
      layer.energy < 0.01
    ) {
      layer.offsetX = 0;
      layer.offsetY = 0;
      layer.velX = 0;
      layer.velY = 0;
      layer.relVelX = 0;
      layer.relVelY = 0;
      layer.shearX = 0;
      layer.shearY = 0;
      layer.energy = 0;
    }
  }

  // Advance internal smoke evolution only while container-driven motion/settling is happening.
  if (!containerStill || motionEnergy > 0.08) {
    const timeGain = clamp(motionEnergy / 220, 0, 1);
    state.time += safeDt * (0.22 + 1.05 * timeGain);
  }
}

export interface FogColorRgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Parses common CSS colors (#RGB/#RGBA/#RRGGBB/#RRGGBBAA, rgb/rgba, hsl/hsla, named) to normalized RGBA. */
export function parseFogColorRgba(color: string): FogColorRgba {
  const c = color.trim();
  const white: FogColorRgba = { r: 1, g: 1, b: 1, a: 1 };
  if (!c) return white;

  if (c.startsWith("#")) {
    let hex = c.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = [...hex].map((ch) => ch + ch).join("");
    }
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      return {
        r: parseInt(hex.slice(0, 2), 16) / 255,
        g: parseInt(hex.slice(2, 4), 16) / 255,
        b: parseInt(hex.slice(4, 6), 16) / 255,
        a: 1,
      };
    }
    if (/^[0-9a-fA-F]{8}$/.test(hex)) {
      return {
        r: parseInt(hex.slice(0, 2), 16) / 255,
        g: parseInt(hex.slice(2, 4), 16) / 255,
        b: parseInt(hex.slice(4, 6), 16) / 255,
        a: clamp(parseInt(hex.slice(6, 8), 16) / 255, 0, 1),
      };
    }
  }

  const rgbMatch = c.match(/^rgba?\((.+)\)$/i);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(",").map((p) => p.trim());
    if (parts.length >= 3) {
      const parseChannel = (v: string) => {
        if (v.endsWith("%")) return clamp(parseFloat(v) / 100, 0, 1);
        return clamp(parseFloat(v) / 255, 0, 1);
      };
      const parseAlpha = (v: string | undefined) => {
        if (v == null) return 1;
        if (v.endsWith("%")) return clamp(parseFloat(v) / 100, 0, 1);
        const n = parseFloat(v);
        return clamp(n > 1 ? n / 255 : n, 0, 1);
      };
      return {
        r: parseChannel(parts[0]),
        g: parseChannel(parts[1]),
        b: parseChannel(parts[2]),
        a: parseAlpha(parts[3]),
      };
    }
  }

  if (typeof document !== "undefined") {
    const el = document.createElement("span");
    el.style.color = "";
    el.style.color = c;
    if (el.style.color) {
      const m = el.style.color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
      if (m) {
        return {
          r: clamp(Number(m[1]) / 255, 0, 1),
          g: clamp(Number(m[2]) / 255, 0, 1),
          b: clamp(Number(m[3]) / 255, 0, 1),
          a: clamp(m[4] == null ? 1 : Number(m[4]), 0, 1),
        };
      }
    }
  }

  return white;
}

/** Backwards-compatible RGB parser. */
export function parseFogColorRgb(color: string): [number, number, number] {
  const { r, g, b } = parseFogColorRgba(color);
  return [r, g, b];
}
