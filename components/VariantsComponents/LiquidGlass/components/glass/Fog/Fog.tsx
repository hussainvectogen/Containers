"use client";

import React, { useMemo } from "react";
import type { GlassFogSettings } from "../../../config/types";
import { FogLayer } from "./FogLayer";
import { FogShadow } from "./FogShadow";
import { resolveFog, SMOKE_LAYER_ORDER } from "./utils/fogMath";
import { useFogSimulation } from "./utils/useFogDrift";

export function Fog({ settings }: { settings?: GlassFogSettings }) {
  const fog = useMemo(
    () => resolveFog(settings),
    [
      settings?.enabled,
      settings?.intensity,
      settings?.opacity,
      settings?.color,
      settings?.motion,
      settings?.shadow?.enabled,
      settings?.shadow?.intensity,
    ]
  );

  const active = fog.enabled && fog.intensity > 0 && fog.opacity > 0;
  const { anchorRef, subscribe } = useFogSimulation(fog.motion, active);

  if (!active) return null;

  return (
    <>
      <div ref={anchorRef} aria-hidden="true" style={{ display: "none" }} />

      {/* Cast volumetric shadow of the moving smoke clouds behind mid/foreground layers */}
      <FogShadow shadow={fog.shadow} fog={fog} subscribe={subscribe} />

      {SMOKE_LAYER_ORDER.map((layerId) => (
        <FogLayer
          key={layerId}
          fog={fog}
          layer={layerId}
          subscribe={subscribe}
        />
      ))}
    </>
  );
}
