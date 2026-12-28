"use client";

import React, { useCallback } from "react";
import { StructureContainerProps } from "../../types";
import { resolveTabTickOptions } from "../../libs/StructuresOptions";
import {
  buildTabTickPath,
  getTabTickSlotRects,
  slotRectToStyle,
} from "./geometry/shapePaths";
import type { CornerRadii } from "./geometry/radiusInheritance";
import ShapedContainerBase from "./ShapedContainerBase";

export default function TabTickContainer({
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
  const tabTick = resolveTabTickOptions(structureOptions?.["tab-tick"]);

  const buildPath = useCallback(
    (w: number, h: number, inheritedRadii: CornerRadii) =>
      buildTabTickPath(w, h, tabTick, inheritedRadii),
    [tabTick],
  );

  const renderInnerSlots = useCallback(
    (w: number, h: number) => {
      if (!tabTick.tabContent) return null;
      const { tabRect } = getTabTickSlotRects(w, h, tabTick);
      return (
        <div
          data-tab-tick-tab-slot="true"
          className="pointer-events-auto flex items-center justify-center px-3"
          style={{ ...slotRectToStyle(tabRect), zIndex: 20 }}
        >
          {tabTick.tabContent}
        </div>
      );
    },
    [tabTick],
  );

  const renderOuterSlots = useCallback(
    (w: number, h: number) => {
      if (!tabTick.endContent) return null;
      const { endRect } = getTabTickSlotRects(w, h, tabTick);
      const isRightSide =
        tabTick.position === "top-left" || tabTick.position === "bottom-left";
      return (
        <div
          data-tab-tick-end-slot="true"
          className={`pointer-events-auto flex items-center px-2 ${
            isRightSide ? "justify-end" : "justify-start"
          }`}
          style={slotRectToStyle(endRect)}
        >
          {tabTick.endContent}
        </div>
      );
    },
    [tabTick],
  );

  return (
    <ShapedContainerBase
      structure="tab-tick"
      variant={variant}
      theme={theme}
      isThemeToggle={isThemeToggle}
      className={className}
      innerStyle={innerStyle}
      variantOptions={variantOptions}
      structureOptions={structureOptions}
      liquidGlassSettings={liquidGlassSettings}
      shapeOptions={tabTick}
      buildPath={buildPath}
      renderInnerSlots={tabTick.tabContent ? renderInnerSlots : undefined}
      renderOuterSlots={tabTick.endContent ? renderOuterSlots : undefined}
    >
      {children}
    </ShapedContainerBase>
  );
}
