"use client";

import React, { useMemo, type CSSProperties } from "react";
import type { GlassDepthSettings } from "../../../config/types";
import { calculateDepthGeometry, resolveDepthSettings } from "./depthMath";

interface DepthProps {
  settings?: GlassDepthSettings;
  fallbackLightAngle?: number;
}

const baseLayer: CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: "inherit",
  pointerEvents: "none",
};

export function Depth({ settings, fallbackLightAngle }: DepthProps) {
  const resolved = useMemo(
    () => resolveDepthSettings(settings, fallbackLightAngle),
    [settings, fallbackLightAngle],
  );

  const geometry = useMemo(() => calculateDepthGeometry(resolved), [resolved]);

  if (!resolved.enabled || resolved.intensity <= 0) {
    return null;
  }

  return (
    <>
      {geometry.tintBackground && (
        <div
          aria-hidden="true"
          data-glass-depth="tint"
          style={{
            ...baseLayer,
            zIndex: 2,
            background: geometry.tintBackground,
          }}
        />
      )}

      {(geometry.cavityBackground || geometry.cavityBoxShadow) && (
        <div
          aria-hidden="true"
          data-glass-depth="cavity"
          style={{
            ...baseLayer,
            zIndex: 2,
            background: geometry.cavityBackground ?? undefined,
            boxShadow: geometry.cavityBoxShadow ?? undefined,
          }}
        />
      )}

      {geometry.domeBackground && (
        <div
          aria-hidden="true"
          data-glass-depth="dome"
          style={{
            ...baseLayer,
            zIndex: 2,
            background: geometry.domeBackground,
          }}
        />
      )}

      {geometry.causticBackground && (
        <div
          aria-hidden="true"
          data-glass-depth="caustic"
          style={{
            ...baseLayer,
            zIndex: 2,
            background: geometry.causticBackground,
          }}
        />
      )}

      {geometry.sheenBackground && (
        <div
          aria-hidden="true"
          data-glass-depth="sheen"
          style={{
            ...baseLayer,
            zIndex: 3,
            background: geometry.sheenBackground,
          }}
        />
      )}
    </>
  );
}
