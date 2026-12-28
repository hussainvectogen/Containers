
import { clamp } from './math'

/* ───────────── Types ───────────── */

export interface RGB {
  r: number
  g: number
  b: number
}

export interface RGBA extends RGB {
  a: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

/* ───────────── Parse Color ───────────── */

/**
 * Converts HEX color into RGB.
 * Supports #RGB, #RGBA, #RRGGBB and #RRGGBBAA.
 */
export function hexToRgba(hex: string): RGBA {
  let value = hex.trim().replace(/^#/, '')

  if (/^[\da-fA-F]{3,4}$/.test(value)) {
    value = [...value].map(char => char + char).join('')
  }

  if (!/^[\da-fA-F]{6}([\da-fA-F]{2})?$/.test(value)) {
    throw new Error(`Invalid HEX color: ${hex}`)
  }

  const hasAlpha = value.length === 8

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
    a: hasAlpha
      ? parseInt(value.slice(6, 8), 16) / 255
      : 1,
  }
}

/* ───────────── RGB String ───────────── */

export function rgbaToString(color: RGBA): string {
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${clamp(color.a, 0, 1)})`
}

export function rgbToString(color: RGB): string {
  return `rgb(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)})`
}

/* ───────────── Color With Alpha ───────────── */

/**
 * Applies transparency to a HEX color.
 */
export function colorWithAlpha(
  color: string,
  alpha: number
): string {
  const rgb = hexToRgba(color)

  return rgbaToString({
    ...rgb,
    a: clamp(alpha, 0, 1),
  })
}

/* ───────────── RGB to HEX ───────────── */

export function rgbToHex(color: RGB): string {
  const toHex = (value: number) =>
    Math.round(clamp(value, 0, 255))
      .toString(16)
      .padStart(2, '0')

  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`
}

/* ───────────── RGB to HSL ───────────── */

export function rgbToHsl(color: RGB): HSL {
  const r = clamp(color.r / 255, 0, 1)
  const g = clamp(color.g / 255, 0, 1)
  const b = clamp(color.b / 255, 0, 1)

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)

  const delta = max - min

  let h = 0
  let s = 0

  const l = (max + min) / 2

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1))

    switch (max) {
      case r:
        h = ((g - b) / delta) % 6
        break

      case g:
        h = (b - r) / delta + 2
        break

      case b:
        h = (r - g) / delta + 4
        break
    }

    h *= 60

    if (h < 0) h += 360
  }

  return {
    h,
    s: s * 100,
    l: l * 100,
  }
}

/* ───────────── HSL to RGB ───────────── */

export function hslToRgb(color: HSL): RGB {
  const h = ((color.h % 360) + 360) % 360
  const s = clamp(color.s / 100, 0, 1)
  const l = clamp(color.l / 100, 0, 1)

  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs((h / 60) % 2 - 1))
  const m = l - c / 2

  let r = 0
  let g = 0
  let b = 0

  if (h < 60) {
    r = c
    g = x
  } else if (h < 120) {
    r = x
    g = c
  } else if (h < 180) {
    g = c
    b = x
  } else if (h < 240) {
    g = x
    b = c
  } else if (h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
}

/* ───────────── HSL String ───────────── */

export function hslToString(color: HSL): string {
  return `hsl(${color.h}, ${color.s}%, ${color.l}%)`
}

/* ───────────── Lighten / Darken ───────────── */

export function lightenColor(
  color: string,
  amount: number
): string {
  const hsl = rgbToHsl(hexToRgba(color))

  return hslToString({
    ...hsl,
    l: clamp(hsl.l + amount, 0, 100),
  })
}

export function darkenColor(
  color: string,
  amount: number
): string {
  const hsl = rgbToHsl(hexToRgba(color))

  return hslToString({
    ...hsl,
    l: clamp(hsl.l - amount, 0, 100),
  })
}

/* ───────────── Hue Rotation ───────────── */

export function rotateHue(
  color: string,
  degrees: number
): string {
  const hsl = rgbToHsl(hexToRgba(color))

  return hslToString({
    ...hsl,
    h: (hsl.h + degrees + 360) % 360,
  })
}

/* ───────────── Rainbow Colors ───────────── */

/**
 * Generates a rainbow color from a hue position.
 */
export function rainbowColor(
  position: number,
  saturation = 90,
  lightness = 60
): string {
  const hue = ((position % 360) + 360) % 360

  return hslToString({
    h: hue,
    s: saturation,
    l: lightness,
  })
}

/**
 * Generates multiple evenly distributed rainbow colors.
 */
export function generateRainbowColors(
  count = 7,
  saturation = 90,
  lightness = 60
): string[] {
  if (count <= 0) return []

  return Array.from({ length: count }, (_, index) =>
    rainbowColor(
      (index / count) * 360,
      saturation,
      lightness
    )
  )
}
