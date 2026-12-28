"use client";

import React, { useCallback } from "react";
import { StructureContainerProps } from "../../types";
import {
  resolveScoopOptions,
  type CornerPosition,
} from "../../libs/StructuresOptions";
import {
  buildScoopPath,
  getScoopCornerSlotRects,
  slotRectToStyle,
} from "./geometry/shapePaths";
import type { CornerRadii } from "./geometry/radiusInheritance";
import ShapedContainerBase from "./ShapedContainerBase";

export default function ScoopContainer({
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
  const scoop = resolveScoopOptions(structureOptions?.scoop);

  const buildPath = useCallback(
    (w: number, h: number, inheritedRadii: CornerRadii) =>
      buildScoopPath(w, h, scoop, inheritedRadii),
    [scoop],
  );

  const renderOuterSlots = useCallback(
    (w: number, h: number) => {
      const rects = getScoopCornerSlotRects(w, h, scoop);
      const entries: [CornerPosition, React.ReactNode][] = [
        ["top-left", scoop.topLeft.content],
        ["top-right", scoop.topRight.content],
        ["bottom-right", scoop.bottomRight.content],
        ["bottom-left", scoop.bottomLeft.content],
      ];

      const active = entries.filter(([pos, content]) => Boolean(content && rects[pos]));
      if (active.length === 0) return null;

      return active.map(([pos, content]) => {
        const rect = rects[pos]!;
        return (
          <div
            key={pos}
            data-scoop-corner-slot={pos}
            className="pointer-events-auto flex items-center justify-center"
            style={slotRectToStyle(rect)}
          >
            {content}
          </div>
        );
      });
    },
    [scoop],
  );

  const hasAnyCornerContent = Boolean(
    scoop.topLeft.content ||
      scoop.topRight.content ||
      scoop.bottomRight.content ||
      scoop.bottomLeft.content,
  );

  return (
    <ShapedContainerBase
      structure="scoop"
      variant={variant}
      theme={theme}
      isThemeToggle={isThemeToggle}
      className={className}
      innerStyle={innerStyle}
      variantOptions={variantOptions}
      structureOptions={structureOptions}
      liquidGlassSettings={liquidGlassSettings}
      shapeOptions={scoop}
      buildPath={buildPath}
      renderOuterSlots={hasAnyCornerContent ? renderOuterSlots : undefined}
    >
      {children}
    </ShapedContainerBase>
  );
}
