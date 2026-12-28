
'use client'

import { useMemo } from 'react'

import type {
  DeepPartial,
  LiquidGlassSettings,
} from '../config/types'

import { defaultGlassSettings } from '../config/defaults'
import { LiquidGlassPresets,Presets } from '../config/presets'

/* ───────────── Types ───────────── */

interface UseGlassSettingsOptions {
  variant?: Presets

  settings?: DeepPartial<LiquidGlassSettings>
}

/* ───────────── Deep Merge ───────────── */

/**
 * Merges nested settings without replacing
 * entire nested objects.
 *
 * Arrays are replaced instead of merged.
 */
function deepMerge<T extends object>(
  defaults: T,
  overrides?: DeepPartial<T>
): T {
  if (!overrides) {
    return defaults
  }

  const result = { ...defaults } as Record<string, unknown>

  for (const key of Object.keys(overrides) as Array<keyof T>) {
    const overrideValue = overrides[key]
    const defaultValue = defaults[key]

    if (overrideValue === undefined) {
      continue
    }

    if (
      overrideValue !== null &&
      typeof overrideValue === 'object' &&
      !Array.isArray(overrideValue) &&
      defaultValue !== null &&
      typeof defaultValue === 'object' &&
      !Array.isArray(defaultValue)
    ) {
      result[key as string] = deepMerge(
        defaultValue as object,
        overrideValue as DeepPartial<object>
      )
    } else {
      result[key as string] = overrideValue
    }
  }

  return result as T
}

/* ───────────── Hook ───────────── */

export function useGlassSettings({
  variant = 'liquid-glass-1',
  settings,
}: UseGlassSettingsOptions = {}): LiquidGlassSettings {
  return useMemo(() => {
    const selectedPreset = LiquidGlassPresets[variant]

    const presetSettings = deepMerge<LiquidGlassSettings>(
      defaultGlassSettings,
      selectedPreset
    )

    return deepMerge<LiquidGlassSettings>(
      presetSettings,
      settings
    )
  }, [variant, settings])
}
