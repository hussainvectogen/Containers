"use client";

import React, { useCallback } from "react";
import { StructureContainerProps } from "../../types";
import { resolveWaveOptions } from "../../libs/StructuresOptions";
import { buildWavePath } from "./geometry/shapePaths";
import type { CornerRadii } from "./geometry/radiusInheritance";
import ShapedContainerBase from "./ShapedContainerBase";

export default function WaveContainer({
  children,
  className = "",
  theme = "light",
  isThemeToggle = false,
  variant = "soft-ui-8",
  innerStyle,
  variantOptions,
  structureOptions,
  liquidGlassSettings,
}: StructureContainerProps) {
  const wave = resolveWaveOptions(structureOptions?.wave);

  const buildPath = useCallback(
    (
      w: number,
      h: number,
      inheritedRadii: CornerRadii,
      animatedPhaseDeg?: number,
    ) => buildWavePath(w, h, wave, animatedPhaseDeg, inheritedRadii),
    [wave],
  );

  return (
    <ShapedContainerBase
      structure="wave"
      variant={variant}
      theme={theme}
      isThemeToggle={isThemeToggle}
      className={className}
      innerStyle={innerStyle}
      variantOptions={variantOptions}
      structureOptions={structureOptions}
      liquidGlassSettings={liquidGlassSettings}
      shapeOptions={wave}
      buildPath={buildPath}
      animate={wave.animate}
      animationSpeedSec={wave.speed}
      initialPhaseDeg={wave.phase}
    >
      {children}
    </ShapedContainerBase>
  );
}
