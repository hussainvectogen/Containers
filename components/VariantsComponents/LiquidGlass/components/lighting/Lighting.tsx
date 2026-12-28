"use client";

import type { RefObject } from "react";
import type { GlassLightingSettings } from "../../config/types";
import { LightSource } from "./LightSource";
import { Reflection } from "./Reflection";

interface LightingProps {
  settings?: GlassLightingSettings;
  containerRef?: RefObject<HTMLDivElement | null>;
  mode?: "surface" | "reflection" | "all";
}

export function Lighting({ settings, containerRef, mode = "all" }: LightingProps) {
  const showSurface = mode === "all" || mode === "surface";
  const showReflection = (mode === "all" || mode === "reflection") && !!containerRef;

  return (
    <>
      {showSurface && <LightSource settings={settings} />}
      {showReflection && containerRef && <Reflection settings={settings} containerRef={containerRef} />}
    </>
  );
}

export { LightSource } from "./LightSource";
export { Reflection } from "./Reflection";
export { resolveLighting, getLightVector } from "./lightingMath";