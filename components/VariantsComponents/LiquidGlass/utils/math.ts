
/* ───────────── Clamp ───────────── */

/**
 * Keeps a number within the specified range.
 */
export function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.min(Math.max(value, min), max)
}

/* ───────────── Normalize ───────────── */

/**
 * Converts a value into a 0–1 range.
 */
export function normalize(
  value: number,
  min: number,
  max: number
): number {
  if (max === min) return 0

  return clamp((value - min) / (max - min), 0, 1)
}

/* ───────────── Linear Interpolation ───────────── */

/**
 * Interpolates between two values.
 */
export function lerp(
  start: number,
  end: number,
  amount: number
): number {
  return start + (end - start) * amount
}

/* ───────────── Inverse Lerp ───────────── */

/**
 * Returns the interpolation amount between two values.
 */
export function inverseLerp(
  start: number,
  end: number,
  value: number
): number {
  if (start === end) return 0

  return clamp((value - start) / (end - start), 0, 1)
}

/* ───────────── Range Mapping ───────────── */

/**
 * Maps a value from one range to another.
 */
export function mapRange(
  value: number,
  inputMin: number,
  inputMax: number,
  outputMin: number,
  outputMax: number
): number {
  const normalized = normalize(value, inputMin, inputMax)

  return lerp(outputMin, outputMax, normalized)
}

/* ───────────── Smooth Step ───────────── */

/**
 * Smoothly interpolates between 0 and 1.
 */
export function smoothStep(
  min: number,
  max: number,
  value: number
): number {
  const t = normalize(value, min, max)

  return t * t * (3 - 2 * t)
}

/* ───────────── Smoother Step ───────────── */

/**
 * Provides smoother interpolation than smoothStep.
 */
export function smootherStep(
  min: number,
  max: number,
  value: number
): number {
  const t = normalize(value, min, max)

  return t * t * t * (t * (t * 6 - 15) + 10)
}

/* ───────────── Degrees / Radians ───────────── */

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}

/* ───────────── Angle Normalization ───────────── */

/**
 * Normalizes an angle into the 0–360 range.
 */
export function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360
}

/**
 * Returns the shortest angular difference.
 */
export function angleDifference(
  start: number,
  end: number
): number {
  return ((end - start + 540) % 360) - 180
}

/* ───────────── Distance ───────────── */

export function distance(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  return Math.hypot(x2 - x1, y2 - y1)
}

/* ───────────── Percentage ───────────── */

export function percentage(
  value: number,
  total: number
): number {
  if (total === 0) return 0

  return (value / total) * 100
}

/* ───────────── Random ───────────── */

export function randomBetween(
  min: number,
  max: number
): number {
  return min + Math.random() * (max - min)
}

/* ───────────── Sign ───────────── */

export function sign(value: number): -1 | 0 | 1 {
  if (value === 0) return 0

  return value > 0 ? 1 : -1
}

/* ───────────── Formatting & CSS Unit Helpers ───────────── */

export function clampNum(
  value: number | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  return clamp(
    typeof value === "number" && Number.isFinite(value) ? value : fallback,
    min,
    max,
  );
}

export function roundNum(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor + 0;
}

export function toPx(value: number): string {
  return `${roundNum(value, 2)}px`;
}

export function mixTransparent(color: string, alpha: number, digits = 1): string {
  return `color-mix(in srgb, ${color} ${roundNum(clamp(alpha, 0, 1) * 100, digits)}%, transparent)`;
}
