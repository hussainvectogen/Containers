"use client";

import React, { useCallback } from "react";
import { StructureContainerProps } from "../../types";
import { resolveSteppedOptions } from "../../libs/StructuresOptions";
import {
  buildSteppedPath,
  getSteppedPocketRect,
  slotRectToStyle,
} from "./geometry/shapePaths";
import type { CornerRadii } from "./geometry/radiusInheritance";
import ShapedContainerBase from "./ShapedContainerBase";

export default function SteppedContainer({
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
  const stepped = resolveSteppedOptions(structureOptions?.stepped);

  const buildPath = useCallback(
    (w: number, h: number, inheritedRadii: CornerRadii) =>
      buildSteppedPath(w, h, stepped, inheritedRadii),
    [stepped],
  );

  const renderOuterSlots = useCallback(
    (w: number, h: number) => {
      if (!stepped.notchContent) return null;
      const rect = getSteppedPocketRect(w, h, stepped);
      if (!rect) return null;

      return (
        <div
          data-stepped-notch-slot="true"
          className="pointer-events-auto flex items-center justify-center p-1"
          style={slotRectToStyle(rect)}
        >
          {stepped.notchContent}
        </div>
      );
    },
    [stepped],
  );

  return (
    <ShapedContainerBase
      structure="stepped"
      variant={variant}
      theme={theme}
      isThemeToggle={isThemeToggle}
      className={className}
      innerStyle={innerStyle}
      variantOptions={variantOptions}
      structureOptions={structureOptions}
      liquidGlassSettings={liquidGlassSettings}
      shapeOptions={stepped}
      buildPath={buildPath}
      renderOuterSlots={stepped.notchContent ? renderOuterSlots : undefined}
    >
      {children}
    </ShapedContainerBase>
  );
}
