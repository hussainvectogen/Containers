"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Structure, ThemeMode } from "../../types";
import { varientsStylesList } from "../Styles/VarientsStyles";
import LiquidGlassContainer from "../VariantsComponents/LiquidGlass/LiquidGlassContainer";
import {
  LiquidGlassPresets,
  Presets,
} from "../VariantsComponents/LiquidGlass/config/presets";
import { mergeEdgeSettings } from "../VariantsComponents/LiquidGlass/components/edge";
import { useElementSize } from "../VariantsComponents/LiquidGlass/hooks/useElementSize";
import { GemFrame } from "../VariantsComponents/Gem/GemFrame";
import { gemSettings } from "../VariantsComponents/Gem/material";
import { resolveThemedOptions, resolveVariantOptions } from "../../libs/VariantsOptions";
import type { Variant } from "../Styles/VarientsStyles";
import type { ThemedVariantOptions } from "../../libs/VariantsOptions";
import type {
  DeepPartial,
  LiquidGlassPreset,
  LiquidGlassSettings,
} from "../VariantsComponents/LiquidGlass/config/types";
import type {
  StructureBaseOptions,
  StructureOptions,
} from "../../libs/StructuresOptions";
import {
  computeSafeContentInsets,
  insetsToPaddingStyle,
  resolveInheritedCornerRadii,
  type CornerRadii,
} from "./geometry/radiusInheritance";

interface SizeBox {
  width: number;
  height: number;
}

export interface ShapedContainerBaseProps {
  children?: React.ReactNode;
  structure: Exclude<Structure, "simple">;
  variant?: Variant;
  theme?: ThemeMode;
  isThemeToggle?: boolean;
  className?: string;
  innerStyle?: React.CSSProperties;
  variantOptions?: ThemedVariantOptions;
  structureOptions?: StructureOptions;
  liquidGlassSettings?: DeepPartial<LiquidGlassSettings>;
  shapeOptions: StructureBaseOptions;
  buildPath: (
    width: number,
    height: number,
    inheritedRadii: CornerRadii,
    animatedPhaseDeg?: number,
  ) => string;
  animate?: boolean;
  animationSpeedSec?: number;
  initialPhaseDeg?: number;
  renderInnerSlots?: (width: number, height: number) => React.ReactNode;
  renderOuterSlots?: (width: number, height: number) => React.ReactNode;
}

function parsePxValue(v: number | string | undefined): number | null {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

function getDropShadowFilter(
  variant: string,
  theme: ThemeMode,
  strength: number,
  outerShadow?: { opacity: number; elevation: number; distance: number; color: string },
): string | undefined {
  if (strength <= 0) return undefined;
  const s = Math.min(1.5, Math.max(0, strength));
  const isDark = theme === "dark";

  if (variant.startsWith("neon-cyber") || variant.startsWith("plasma")) {
    return isDark
      ? `drop-shadow(0 0 ${Math.round(16 * s)}px rgba(56, 189, 248, ${0.42 * s})) drop-shadow(0 ${Math.round(12 * s)}px ${Math.round(24 * s)}px rgba(0, 0, 0, 0.55))`
      : `drop-shadow(0 0 ${Math.round(12 * s)}px rgba(99, 102, 241, ${0.28 * s})) drop-shadow(0 ${Math.round(10 * s)}px ${Math.round(20 * s)}px rgba(15, 23, 42, 0.14))`;
  }

  if (variant.startsWith("liquid-glass")) {
    const dist = Math.round((outerShadow?.distance ?? 16) * 0.85 * s);
    const blur = Math.round((outerShadow?.elevation ?? 36) * 0.65 * s);
    return `drop-shadow(0 ${dist}px ${blur}px rgba(2, 6, 23, ${(isDark ? 0.58 : 0.28) * s}))`;
  }

  if (variant.startsWith("claymorphism")) {
    return isDark
      ? `drop-shadow(0 ${Math.round(18 * s)}px ${Math.round(28 * s)}px rgba(0, 0, 0, ${0.58 * s}))`
      : `drop-shadow(0 ${Math.round(16 * s)}px ${Math.round(28 * s)}px rgba(99, 102, 241, ${0.22 * s}))`;
  }

  return isDark
    ? `drop-shadow(0 ${Math.round(12 * s)}px ${Math.round(24 * s)}px rgba(0, 0, 0, ${0.5 * s}))`
    : `drop-shadow(0 ${Math.round(10 * s)}px ${Math.round(22 * s)}px rgba(15, 23, 42, ${0.15 * s}))`;
}

function getDefaultRimColor(variant: string, theme: ThemeMode): string {
  const isDark = theme === "dark";
  if (variant.startsWith("liquid-glass")) {
    return isDark ? "rgba(255, 255, 255, 0.42)" : "rgba(255, 255, 255, 0.72)";
  }
  if (variant.startsWith("claymorphism")) {
    return isDark ? "rgba(255, 255, 255, 0.28)" : "rgba(255, 255, 255, 0.92)";
  }
  if (variant.startsWith("neomorphism")) {
    return isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.7)";
  }
  return isDark ? "rgba(148, 163, 184, 0.34)" : "rgba(15, 23, 42, 0.16)";
}

export default function ShapedContainerBase({
  children,
  structure,
  className = "",
  theme = "light",
  isThemeToggle = false,
  variant = "soft-ui-8",
  innerStyle,
  variantOptions,
  structureOptions,
  liquidGlassSettings,
  shapeOptions,
  buildPath,
  animate = false,
  animationSpeedSec = 8,
  initialPhaseDeg = 0,
  renderInnerSlots,
  renderOuterSlots,
}: ShapedContainerBaseProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const clippedRef = useRef<HTMLDivElement>(null);
  const contentMeasureRef = useRef<HTMLDivElement>(null);

  const [boxSize, setBoxSize] = useState<SizeBox>({ width: 380, height: 220 });
  const { height: rawContentHeight } = useElementSize(contentMeasureRef, {
    initialSize: { width: 320, height: 120 },
  });
  const contentHeight = rawContentHeight > 8 ? rawContentHeight : 120;
  const [computedRadii, setComputedRadii] = useState<CornerRadii | undefined>(
    undefined,
  );
  const [animatedPhase, setAnimatedPhase] = useState<number>(initialPhaseDeg);

  useEffect(() => {
    setAnimatedPhase(initialPhaseDeg);
  }, [initialPhaseDeg]);

  // Measure host box size and live inherited CSS borderRadius
  useEffect(() => {
    const el = hostRef.current;
    const styled = clippedRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const readRadii = () => {
      if (!styled || typeof window === "undefined") return;
      const cs = window.getComputedStyle(styled);
      const next: CornerRadii = {
        tl: parseFloat(cs.borderTopLeftRadius) || 0,
        tr: parseFloat(cs.borderTopRightRadius) || 0,
        br: parseFloat(cs.borderBottomRightRadius) || 0,
        bl: parseFloat(cs.borderBottomLeftRadius) || 0,
      };
      setComputedRadii((prev) =>
        prev &&
        Math.abs(prev.tl - next.tl) < 0.25 &&
        Math.abs(prev.tr - next.tr) < 0.25 &&
        Math.abs(prev.br - next.br) < 0.25 &&
        Math.abs(prev.bl - next.bl) < 0.25
          ? prev
          : next,
      );
    };

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        setBoxSize((prev) =>
          Math.abs(prev.width - rect.width) > 0.5 ||
          Math.abs(prev.height - rect.height) > 0.5
            ? { width: rect.width, height: rect.height }
            : prev,
        );
      }
      readRadii();
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [variant, className, innerStyle?.borderRadius, theme, isThemeToggle]);

  useEffect(() => {
    if (!animate) return;
    let raf = 0;
    const durationMs = Math.max(1500, (animationSpeedSec || 8) * 1000);
    const start = performance.now();

    const tick = (now: number) => {
      const progress = ((now - start) % durationMs) / durationMs;
      setAnimatedPhase(initialPhaseDeg + progress * 360);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, animationSpeedSec, initialPhaseDeg]);

  const rawId = useId();
  const scopeId = useMemo(
    () => `vo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [rawId],
  );

  const resolvedOptions = useMemo(
    () => resolveVariantOptions(variantOptions, theme, isThemeToggle, scopeId),
    [variantOptions, theme, isThemeToggle, scopeId],
  );

  const isPlasmaOrCyber =
    variant.startsWith("plasma") || variant.startsWith("neon-cyber");
  const isClayOrNeo =
    variant.startsWith("claymorphism") || variant.startsWith("neomorphism");
  const gem = useMemo(() => gemSettings(variant,
    resolveThemedOptions(variantOptions, theme, isThemeToggle).gem
  ), [variant, variantOptions, theme, isThemeToggle]);
  const isLiquidGlass = variant.startsWith("liquid-glass");

  // Resolve real Liquid Glass Edge settings for our contour-following 3D bevel SVG,
  // while disabling the straight rectangular CSS inset Edge inside LiquidGlassContainer.
  const presetGlass: LiquidGlassPreset | undefined = isLiquidGlass
    ? LiquidGlassPresets[variant as Presets]
    : undefined;
  const resolvedGlassEdge = useMemo(
    () => mergeEdgeSettings(presetGlass?.edge, liquidGlassSettings?.edge),
    [presetGlass?.edge, liquidGlassSettings?.edge],
  );

  const shapedGlassSettings = useMemo<
    DeepPartial<LiquidGlassSettings> | undefined
  >(() => {
    if (!isLiquidGlass) return liquidGlassSettings;
    return {
      ...liquidGlassSettings,
      edge: { enabled: false },
    };
  }, [isLiquidGlass, liquidGlassSettings]);

  const combinedClassName = [
    varientsStylesList[variant]?.[theme],
    varientsStylesList[variant]?.["both"],
    "border-0",
    className,
    resolvedOptions.className,
  ]
    .filter(Boolean)
    .join(" ");

  const inheritedRadii = useMemo(
    () =>
      resolveInheritedCornerRadii({
        inlineBorderRadius: innerStyle?.borderRadius,
        className: combinedClassName,
        computedRadii,
      }),
    [innerStyle?.borderRadius, combinedClassName, computedRadii],
  );

  const svgPath = useMemo(
    () =>
      buildPath(
        boxSize.width,
        boxSize.height,
        inheritedRadii,
        animate ? animatedPhase : undefined,
      ),
    [
      buildPath,
      boxSize.width,
      boxSize.height,
      inheritedRadii,
      animate,
      animatedPhase,
    ],
  );

  const scale = Math.min(2.5, Math.max(0.5, shapeOptions.scale ?? 1));
  const rimEnabled = shapeOptions.rimStroke ?? true;
  const rimWidth = Math.max(
    0.5,
    shapeOptions.rimWidth ??
      (isPlasmaOrCyber
        ? 2.4
        : isLiquidGlass
          ? Math.max(1.5, resolvedGlassEdge.bevel.width * 0.8)
          : 1.5),
  );
  const rimColor =
    shapeOptions.rimColor && shapeOptions.rimColor.trim().length > 0
      ? shapeOptions.rimColor
      : getDefaultRimColor(variant, theme);
  const specularEnabled = shapeOptions.specularHighlight ?? true;
  const shadowStrength = shapeOptions.shadowStrength ?? 0.45;
  const dropShadow = getDropShadowFilter(
    variant,
    theme,
    shadowStrength,
    isLiquidGlass ? resolvedGlassEdge.outerShadow : undefined,
  );

  const safeInsets = useMemo(
    () =>
      computeSafeContentInsets(
        structure,
        structureOptions,
        contentHeight,
        isLiquidGlass,
        boxSize.width,
        boxSize.height,
      ),
    [
      structure,
      structureOptions,
      contentHeight,
      isLiquidGlass,
      boxSize.width,
      boxSize.height,
    ],
  );

  const safePaddingStyle = useMemo(
    () => insetsToPaddingStyle(safeInsets),
    [safeInsets],
  );

  const userPadBase = parsePxValue(innerStyle?.padding) ?? 0;
  const resolvedInnerPadTop = Math.max(
    safeInsets.top + (gem ? gem.width : 0),
    parsePxValue(innerStyle?.paddingTop) ?? userPadBase,
  );
  const resolvedInnerPadRight = Math.max(
    safeInsets.right + (gem ? gem.width : 0),
    parsePxValue(innerStyle?.paddingRight) ?? userPadBase,
  );
  const resolvedInnerPadBottom = Math.max(
    safeInsets.bottom + (gem ? gem.width : 0),
    parsePxValue(innerStyle?.paddingBottom) ?? userPadBase,
  );
  const resolvedInnerPadLeft = Math.max(
    safeInsets.left + (gem ? gem.width : 0),
    parsePxValue(innerStyle?.paddingLeft) ?? userPadBase,
  );

  // Height stays strictly governed by minHeight / base content height (and Scale)
  // — % depth changes inside Stepped do not inflate total container height
  const scaledHostStyle: React.CSSProperties = useMemo(() => {
    const requestedMinH =
      parsePxValue(shapeOptions.minHeight) ??
      parsePxValue(innerStyle?.minHeight) ??
      200;
    const minUnscaledH = Math.max(
      requestedMinH,
      contentHeight + Math.max(36, resolvedInnerPadTop + resolvedInnerPadBottom),
    );
    const finalMinHeight = Math.round(minUnscaledH * scale);

    let scaledWidth: string | number | undefined = innerStyle?.width ?? "100%";
    if (scale !== 1 && typeof innerStyle?.width === "string") {
      const m = innerStyle.width.match(/^(\d+(?:\.\d+)?)px$/);
      if (m) {
        scaledWidth = `${Math.round(parseFloat(m[1]) * scale)}px`;
      } else if (innerStyle.width === "100%" && scale < 1) {
        scaledWidth = `${Math.round(scale * 100)}%`;
      }
    } else if (scale !== 1 && typeof innerStyle?.width === "number") {
      scaledWidth = Math.round(innerStyle.width * scale);
    }

    return {
      position: "relative",
      width: scaledWidth,
      height: innerStyle?.height ?? "auto",
      minHeight: `${finalMinHeight}px`,
      marginInline: scale < 1 ? "auto" : undefined,
      filter: dropShadow,
    };
  }, [
    shapeOptions.minHeight,
    innerStyle?.minHeight,
    innerStyle?.width,
    innerStyle?.height,
    contentHeight,
    scale,
    dropShadow,
    resolvedInnerPadTop,
    resolvedInnerPadBottom,
  ]);

  const contourClipId = `contour-clip-${scopeId}`;
  const edgeBlurId = `contour-blur-${scopeId}`;
  const plasmaGradId = `rim-plasma-${scopeId}`;
  const glassDirGradId = `rim-glass-dir-${scopeId}`;
  const claySpecGradId = `rim-clay-spec-${scopeId}`;

  // Directional gradient coordinates locked to Liquid Glass lightAngle
  const lightRad = ((resolvedGlassEdge.lightAngle ?? 315) * Math.PI) / 180;
  const x1 = `${50 - Math.cos(lightRad) * 50}%`;
  const y1 = `${50 - Math.sin(lightRad) * 50}%`;
  const x2 = `${50 + Math.cos(lightRad) * 50}%`;
  const y2 = `${50 + Math.sin(lightRad) * 50}%`;

  const scaleCenterPadY =
    scale > 1
      ? Math.round((scale - 1) * Math.max(80, contentHeight) * 0.24)
      : 0;
  const scaleCenterPadX =
    scale > 1 && innerStyle?.width === "100%"
      ? Math.round((scale - 1) * 24)
      : 0;

  // On shaped Plasma/NeonCyber containers, let ::after fill the full shape instead of an inset rectangle
  // while our SVG contour-clipped plasma rim paints the unbroken border around the exact SVG curve.
  const shapedVariantCssFix = isPlasmaOrCyber
    ? `[data-structure-scope="${scopeId}"]::after { inset: 0 !important; border-radius: inherit !important; } [data-structure-scope="${scopeId}"]::before { opacity: 0.22 !important; }`
    : "";

  const innerSurface = (
    <div
      className={`relative ${isLiquidGlass ? "" : "z-0 "}flex h-full w-full flex-col justify-center`}
      style={{
        minHeight: scaledHostStyle.minHeight,
        ...safePaddingStyle,
        paddingTop: `${resolvedInnerPadTop + scaleCenterPadY}px`,
        paddingBottom: `${resolvedInnerPadBottom + scaleCenterPadY}px`,
        paddingLeft: `${resolvedInnerPadLeft + scaleCenterPadX}px`,
        paddingRight: `${resolvedInnerPadRight + scaleCenterPadX}px`,
      }}
    >
      <div ref={contentMeasureRef} className="relative z-10 w-full">
        {children}
      </div>
      {renderInnerSlots?.(boxSize.width, boxSize.height)}
    </div>
  );

  return (
    <>
      {resolvedOptions.cssText || shapedVariantCssFix ? (
        <style data-variant-options-style={scopeId}>
          {`${resolvedOptions.cssText}\n${shapedVariantCssFix}`}
        </style>
      ) : null}

      <div
        ref={hostRef}
        data-container-structure={structure}
        data-structure-scale={scale}
        style={gem ? { ...scaledHostStyle, isolation: "isolate", filter: undefined } : scaledHostStyle}
      >
        {gem && svgPath && <GemFrame settings={gem} path={svgPath} />}
        <div
          ref={clippedRef}
          data-structure-scope={scopeId}
          data-variant-options={resolvedOptions.cssText ? scopeId : undefined}
          className={combinedClassName}
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            minHeight: scaledHostStyle.minHeight,
            ...innerStyle,
            border: "none",
            boxShadow: "none",
            padding: 0,
            clipPath: svgPath ? `path("${svgPath}")` : undefined,
          }}
        >
          {isLiquidGlass ? (
            <LiquidGlassContainer
              variant={variant as Presets}
              settings={shapedGlassSettings}
              minHeight={scaledHostStyle.minHeight}
            >
              {innerSurface}
            </LiquidGlassContainer>
          ) : (
            innerSurface
          )}

          {/* Contour-clipped SVG 3D Edge, Plasma/Neon Ring & Volumetric Bevel */}
          {!gem && (rimEnabled || specularEnabled || isLiquidGlass || isPlasmaOrCyber) &&
          svgPath ? (
            <svg
              aria-hidden="true"
              data-structure-contour-edge="true"
              width={boxSize.width}
              height={boxSize.height}
              viewBox={`0 0 ${boxSize.width} ${boxSize.height}`}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                zIndex: 25,
                overflow: "hidden",
              }}
            >
              <defs>
                <clipPath id={contourClipId}>
                  <path d={svgPath} />
                </clipPath>
                <filter id={edgeBlurId} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" />
                </filter>

                <linearGradient id={plasmaGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={theme === "dark" ? "#00e5c4" : "#06b6d4"} />
                  <stop offset="33%" stopColor="#38bdf8" />
                  <stop offset="66%" stopColor={theme === "dark" ? "#a855f7" : "#8b5cf6"} />
                  <stop offset="100%" stopColor={theme === "dark" ? "#ff2d78" : "#ec4899"} />
                  <animateTransform
                    attributeName="gradientTransform"
                    type="rotate"
                    from="0 0.5 0.5"
                    to="360 0.5 0.5"
                    dur="5.5s"
                    repeatCount="indefinite"
                  />
                </linearGradient>

                <linearGradient id={glassDirGradId} x1={x1} y1={y1} x2={x2} y2={y2}>
                  <stop
                    offset="0%"
                    stopColor={resolvedGlassEdge.highlightColor}
                    stopOpacity={Math.min(0.95, 0.45 * resolvedGlassEdge.bevel.highlightStrength)}
                  />
                  <stop offset="48%" stopColor={resolvedGlassEdge.highlightColor} stopOpacity={0.12} />
                  <stop
                    offset="100%"
                    stopColor={resolvedGlassEdge.shadowColor}
                    stopOpacity={Math.min(0.9, 0.42 * resolvedGlassEdge.bevel.shadowStrength)}
                  />
                </linearGradient>

                <linearGradient id={claySpecGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop
                    offset="0%"
                    stopColor="#ffffff"
                    stopOpacity={isClayOrNeo ? (theme === "dark" ? 0.42 : 0.85) : theme === "dark" ? 0.48 : 0.72}
                  />
                  <stop offset="48%" stopColor="#ffffff" stopOpacity={0.08} />
                  <stop
                    offset="100%"
                    stopColor="#000000"
                    stopOpacity={isClayOrNeo ? 0.28 : 0.16}
                  />
                </linearGradient>
              </defs>

              <g clipPath={`url(#${contourClipId})`}>
                {/* 1. Liquid Glass multi-layer 3D Edge hugging the exact custom SVG contour */}
                {isLiquidGlass && resolvedGlassEdge.enabled && (
                  <>
                    <path
                      d={svgPath}
                      fill="none"
                      stroke={resolvedGlassEdge.color}
                      strokeOpacity={Math.min(0.85, resolvedGlassEdge.intensity * 0.55)}
                      strokeWidth={Math.max(8, resolvedGlassEdge.thickness * 0.8)}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      filter={`url(#${edgeBlurId})`}
                    />
                    {resolvedGlassEdge.bevel.enabled && (
                      <>
                        <path
                          d={svgPath}
                          fill="none"
                          stroke={resolvedGlassEdge.shadowColor}
                          strokeOpacity={resolvedGlassEdge.bevel.refractionDarkness * 0.45}
                          strokeWidth={Math.max(3, resolvedGlassEdge.bevel.width * 3.2)}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                        <path
                          d={svgPath}
                          fill="none"
                          stroke={`url(#${glassDirGradId})`}
                          strokeWidth={Math.max(3, resolvedGlassEdge.bevel.width * 2.4)}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </>
                )}

                {/* 2. Plasma & NeonCyber unbroken glowing halo + animated rim hugging exact SVG contour */}
                {isPlasmaOrCyber && (
                  <path
                    d={svgPath}
                    fill="none"
                    stroke={shapeOptions.rimColor || `url(#${plasmaGradId})`}
                    strokeOpacity={0.5}
                    strokeWidth={Math.max(8, rimWidth * 4.5)}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    filter={`url(#${edgeBlurId})`}
                  />
                )}

                {/* 3. Claymorphism / Neomorphism contour-following inner puff/bevel */}
                {isClayOrNeo && (
                  <path
                    d={svgPath}
                    fill="none"
                    stroke={`url(#${claySpecGradId})`}
                    strokeWidth={Math.max(10, rimWidth * 6)}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    filter={`url(#${edgeBlurId})`}
                  />
                )}

                {/* 4. Crisp outer contour border (strokeWidth * 2 clipped inward = exact rimWidth!) */}
                {rimEnabled && (
                  <path
                    d={svgPath}
                    fill="none"
                    stroke={
                      isPlasmaOrCyber && !shapeOptions.rimColor
                        ? `url(#${plasmaGradId})`
                        : isLiquidGlass && !shapeOptions.rimColor
                          ? `url(#${glassDirGradId})`
                          : rimColor
                    }
                    strokeWidth={rimWidth * 2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}

                {/* 5. Specular light catch edge */}
                {specularEnabled && !isPlasmaOrCyber && (
                  <path
                    d={svgPath}
                    fill="none"
                    stroke={`url(#${claySpecGradId})`}
                    strokeWidth={Math.max(1.4, rimWidth * 1.3)}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}
              </g>
            </svg>
          ) : null}
        </div>

        {/* Unclipped external slot children positioned cleanly inside carved corners / steps / scoops */}
        {renderOuterSlots ? (
          <div
            data-structure-outer-slots="true"
            className="pointer-events-none absolute inset-0 z-30"
          >
            {renderOuterSlots(boxSize.width, boxSize.height)}
          </div>
        ) : null}
      </div>
    </>
  );
}
