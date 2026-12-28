"use client";

import React, { useCallback } from "react";
import { StructureContainerProps } from "../../types";
import { resolveChamferOptions } from "../../libs/StructuresOptions";
import { buildChamferPath } from "./geometry/shapePaths";
import type { CornerRadii } from "./geometry/radiusInheritance";
import ShapedContainerBase from "./ShapedContainerBase";

export default function ChamferContainer({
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
  const chamfer = resolveChamferOptions(structureOptions?.chamfer);

  const buildPath = useCallback(
    (w: number, h: number, _inheritedRadii: CornerRadii) =>
      buildChamferPath(w, h, chamfer),
    [chamfer],
  );

  return (
    <ShapedContainerBase
      structure="chamfer"
      variant={variant}
      theme={theme}
      isThemeToggle={isThemeToggle}
      className={className}
      innerStyle={innerStyle}
      variantOptions={variantOptions}
      structureOptions={structureOptions}
      liquidGlassSettings={liquidGlassSettings}
      shapeOptions={chamfer}
      buildPath={buildPath}
    >
      {children}
    </ShapedContainerBase>
  );
}
