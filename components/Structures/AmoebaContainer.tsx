"use client";

import React, { useCallback } from "react";
import { StructureContainerProps } from "../../types";
import { resolveAmoebaOptions } from "../../libs/StructuresOptions";
import { buildAmoebaPath } from "./geometry/shapePaths";
import type { CornerRadii } from "./geometry/radiusInheritance";
import ShapedContainerBase from "./ShapedContainerBase";

export default function AmoebaContainer({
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
  const amoeba = resolveAmoebaOptions(structureOptions?.amoeba);

  const buildPath = useCallback(
    (
      w: number,
      h: number,
      _inheritedRadii: CornerRadii,
      animatedPhaseDeg?: number,
    ) => buildAmoebaPath(w, h, amoeba, animatedPhaseDeg),
    [amoeba],
  );

  return (
    <ShapedContainerBase
      structure="amoeba"
      variant={variant}
      theme={theme}
      isThemeToggle={isThemeToggle}
      className={className}
      innerStyle={innerStyle}
      variantOptions={variantOptions}
      structureOptions={structureOptions}
      liquidGlassSettings={liquidGlassSettings}
      shapeOptions={amoeba}
      buildPath={buildPath}
      animate={amoeba.animate}
      animationSpeedSec={amoeba.speed}
      initialPhaseDeg={amoeba.phase}
    >
      {children}
    </ShapedContainerBase>
  );
}
