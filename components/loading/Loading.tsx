"use client";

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
  if (LoadingTemplate) {
    return <>{LoadingTemplate}</>;
  }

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

  const ActiveStructure = STRUCTURE_COMPONENTS[structure] ?? SimpleContainer;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="relative box-border h-full w-full rounded-[inherit]"
    >
      <ActiveStructure
        variant={variant}
        theme={theme}
        isThemeToggle={isThemeToggle}
        className={[className, "h-full w-full"].filter(Boolean).join(" ")}
        innerStyle={{ ...innerStyle, padding: 0 }}
        variantOptions={variantOptions}
        structureOptions={structureOptions}
        liquidGlassSettings={liquidGlassSettings}
      >
        {skeletonContent}
      </ActiveStructure>
    </div>
  );
}
