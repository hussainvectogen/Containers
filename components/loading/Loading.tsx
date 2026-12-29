"use client";

import React, { type ComponentType } from "react";
import { LoadingProps } from "../../types";
import { SimpleContainer, STRUCTURE_COMPONENTS } from "../Structures";

export default function Loading({
  LoadingTemplate,
  structure = "simple",
  className = "",
  theme = "light",
  isThemeToggle = false,
  variant = "soft-ui-8",
  innerStyle,
  variantOptions,
  structureOptions,
  liquidGlassSettings,
}: LoadingProps) {
  const isDark = theme === "dark";

  const skeletonTone = {
    title: isDark ? "bg-slate-400/25" : "bg-slate-400/40",
    line: isDark ? "bg-slate-400/20" : "bg-slate-400/30",
    block: isDark ? "bg-slate-400/15" : "bg-slate-400/25",
  };

  const skeletonContent = (
    <div className="flex h-full w-full flex-col justify-between gap-3">
      {/* Title bar */}
      <div
        className={`h-[12%] max-h-[26px] min-h-[14px] w-[42%] shrink-0 animate-pulse rounded-md ${skeletonTone.title}`}
      />

      {/* Subtitle / body lines */}
      <div className="flex shrink-0 flex-col gap-2">
        <div
          className={`h-3 w-full animate-pulse rounded-md ${skeletonTone.line}`}
        />
        <div
          className={`h-3 w-[82%] animate-pulse rounded-md ${skeletonTone.line}`}
        />
      </div>

      {/* Main content area — stretches cleanly to match future content height */}
      <div
        className={`min-h-0 w-full flex-1 animate-pulse rounded-lg ${skeletonTone.block}`}
      />

      {/* Footer line */}
      <div className="flex shrink-0 items-center justify-between gap-4 pt-1">
        <div
          className={`h-3 w-[38%] animate-pulse rounded-md ${skeletonTone.line}`}
        />
        <div
          className={`h-3 w-[18%] animate-pulse rounded-md ${skeletonTone.line}`}
        />
      </div>
    </div>
  );

  const hasCustomTemplate =
    LoadingTemplate !== undefined &&
    LoadingTemplate !== null &&
    LoadingTemplate !== false;

  const resolvedContent = hasCustomTemplate
    ? typeof LoadingTemplate === "function"
      ? React.createElement(LoadingTemplate as ComponentType)
      : LoadingTemplate
    : skeletonContent;

  const ActiveStructure = STRUCTURE_COMPONENTS[structure] ?? SimpleContainer;

  const commonStructureProps = {
    variant,
    theme,
    isThemeToggle,
    className: [className, "h-full w-full"].filter(Boolean).join(" "),
    variantOptions,
    structureOptions,
    liquidGlassSettings,
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="relative box-border grid h-full min-h-[inherit] w-full grid-cols-1 rounded-[inherit]"
    >
      {hasCustomTemplate ? (
        <ActiveStructure {...commonStructureProps} innerStyle={innerStyle}>
          {resolvedContent}
        </ActiveStructure>
      ) : (
        <ActiveStructure
          {...commonStructureProps}
          innerStyle={{ ...innerStyle, padding: 0 }}
        >
          {resolvedContent}
        </ActiveStructure>
      )}
    </div>
  );
}
