"use client";

import React, {
  useState,
  useMemo,
  useEffect,
  useInsertionEffect,
  useRef,
} from "react";

import {
  ensureContainerStyles,
  getContainerStylesText,
  isReact19Plus,
  STYLE_ELEMENT_ID,
} from "./libs/injectStyles";

import { ContainerProps } from "./types";
import { SimpleContainer, STRUCTURE_COMPONENTS } from "./components";

import AnimationWrapper from "./components/Animations/AnimationWrapper";

import {
  AnimationHandler,
  getAnimationsSignature,
} from "./components/Animations/AnimationHandler";

import { ContainerStyleHandler, InnerStyleHandler } from "./libs/StyleHandler";

import Loading from "./components/loading/Loading";
import { defaultLoadingTimes } from "./components/loading/defaultLoadingTimes";
import { varientsStylesList } from "./components/Styles/VarientsStyles";
import type { StructureOptions } from "./libs/StructuresOptions";

export {
  CONTAINER_CONFIG_SPEC,
  type ConfigFieldSchema,
  type ConfigInputType,
  type ConfigValueType,
  type ContainerConfigSpec,
} from "./containerConfig";

export type {
  ContainerProps,
  LoadingProps,
  SimpleContainerProps,
  StructureContainerProps,
  Structure,
  ThemeMode,
  Themed,
  InnerStyle,
  OuterStyle,
} from "./types";

export { varientsStylesList, type Variant } from "./components/Styles/VarientsStyles";
export { defaultStructureOptions } from "./libs/StructuresOptions";
export type {
  StructureOptions,
  StructureOptionsMap,
  StructureBaseOptions,
  AmoebaStructureOptions,
  AmoebaShapeType,
  SteppedStructureOptions,
  SteppedMode,
  TabTickStructureOptions,
  TabTickShape,
  ScoopStructureOptions,
  ScoopCornerConfig,
  ScoopCornerShape,
  ChamferStructureOptions,
  ChamferNotchConfig,
  WaveStructureOptions,
  WaveStyle,
  CornerPosition,
  EdgeSide,
} from "./libs/StructuresOptions";

export { resolveVariantOptions } from "./libs/VariantsOptions";
export type {
  VariantOptions,
  ThemedVariantOptions,
  VariantThemeMode,
  VariantGlowOptions,
  VariantHoverOptions,
  VariantActiveOptions,
  VariantPseudoOptions,
  VariantPseudoHoverOptions,
  VariantAnimationOptions,
  VariantPlasmaOptions,
  ResolvedVariantOptions,
} from "./libs/VariantsOptions";

export { LiquidGlassPresets, type Presets as LiquidGlassPresetKey } from "./components/VariantsComponents/LiquidGlass/config/presets";
export { defaultGlassSettings } from "./components/VariantsComponents/LiquidGlass/config/defaults";
export type {
  LiquidGlassSettings,
  LiquidGlassPreset,
  LiquidGlassProps,
  GlassAppearanceSettings,
  GlassLightingSettings,
  GlassReflectionSettings,
  GlassFogSettings,
  GlassEdgeSettings,
  GlassEdgeBevelSettings,
  GlassEdgeOuterShadowSettings,
  GlassDepthSettings,
  GlassDepthCurvature,
  GlassDepthDomeSettings,
  GlassDepthCavitySettings,
  GlassDepthCausticSettings,
  GlassDepthSheenSettings,
  DeepPartial,
} from "./components/VariantsComponents/LiquidGlass/config/types";

export {
  AnimationDefaults,
  AnimationKeyframes,
  type CentralAnimations,
  type AnimationInput,
  type AnimationType,
  type ScrollOptions,
  type LoopOptions,
  type ParticleOptions,
  type ParticlePreset,
  type ParticlePosition,
  type ParticleDirection,
  type ParticleSize,
} from "./components/Animations/CentralAnimations";

export { Sizes, type Size, type CSSSize } from "./libs/Sizes";

export function Container({
  children,
  structure = "simple",
  variant = "soft-ui-8",
  isThemeToggle = false,
  theme = "light",

  scale,
  containerStyle = {},
  innerStyle = {},
  animations = [],

  className = "",
  variantOptions,
  structureOptions,
  liquidGlassSettings,

  isLoading = false,
  LoadingTemplate,
}: ContainerProps) {
  useInsertionEffect(() => {
    ensureContainerStyles();
  }, []);

  const inlineStylesText = isReact19Plus ? getContainerStylesText() : "";

  const [minimumTimeComplete, setMinimumTimeComplete] = useState(false);

  const animationsKey = useMemo(
    () => getAnimationsSignature(animations),
    [animations],
  );
  const animationsRef = useRef(animations);
  animationsRef.current = animations;

  const finalAnimations = useMemo(
    () => AnimationHandler(animationsRef.current),
    [animationsKey],
  );

  const mainContainerStyle = ContainerStyleHandler(
    containerStyle,
    theme,
    isThemeToggle,
  );

  const finalInnerStyle = InnerStyleHandler(innerStyle, theme, isThemeToggle);

  const effectiveStructureScale =
    scale ?? structureOptions?.[structure]?.scale ?? 1;

  const mergedStructureOptions = useMemo<StructureOptions | undefined>(() => {
    if (effectiveStructureScale === 1) return structureOptions;
    return {
      ...structureOptions,
      [structure]: {
        ...(structureOptions?.[structure] ?? {}),
        scale: effectiveStructureScale,
      },
    };
  }, [structureOptions, structure, effectiveStructureScale]);

  const effectiveInnerStyle = useMemo<React.CSSProperties>(() => {
    const next: React.CSSProperties = { ...finalInnerStyle };

    if (
      next.height === undefined &&
      mainContainerStyle.height !== undefined &&
      mainContainerStyle.height !== "auto"
    ) {
      next.height = mainContainerStyle.height;
    }
    if (next.minHeight === undefined) {
      const inheritedMinH =
        structure === "simple"
          ? structureOptions?.simple?.minHeight ?? mainContainerStyle.minHeight
          : mainContainerStyle.minHeight;
      if (inheritedMinH !== undefined && inheritedMinH !== "") {
        next.minHeight =
          typeof inheritedMinH === "number" ? `${inheritedMinH}px` : inheritedMinH;
      }
    }

    if (structure !== "simple" || effectiveStructureScale === 1) {
      return next;
    }
    const s = Math.min(2.5, Math.max(0.5, effectiveStructureScale));
    if (typeof next.width === "string") {
      const m = next.width.match(/^(\d+(?:\.\d+)?)px$/);
      if (m) next.width = `${Math.round(parseFloat(m[1]) * s)}px`;
      else if (next.width === "100%" && s < 1) {
        next.width = `${Math.round(s * 100)}%`;
        next.marginInline = "auto";
      }
    }
    if (s > 1) {
      next.padding = next.padding ?? `${Math.round(16 + (s - 1) * 28)}px`;
      next.display = next.display ?? "flex";
      next.flexDirection = next.flexDirection ?? "column";
      next.justifyContent = next.justifyContent ?? "center";
    }
    return next;
  }, [
    finalInnerStyle,
    mainContainerStyle.height,
    mainContainerStyle.minHeight,
    structure,
    structureOptions?.simple?.minHeight,
    effectiveStructureScale,
  ]);

  useEffect(() => {
    setMinimumTimeComplete(false);

    const loadingTime =
      Object.entries(defaultLoadingTimes).find(([key]) =>
        variant.startsWith(key),
      )?.[1] ?? 1000;

    const timer = window.setTimeout(
      () => {
        setMinimumTimeComplete(true);
      },
      Math.max(0, loadingTime),
    );

    return () => window.clearTimeout(timer);
  }, [variant]);

  const loading = isLoading || !minimumTimeComplete;
  const hasLiquidGlass = variant.startsWith("liquid-glass");
  const hasCustomLoadingTemplate =
    LoadingTemplate !== undefined &&
    LoadingTemplate !== null &&
    LoadingTemplate !== false;
  const hasChildrenContent =
    children !== undefined && children !== null && children !== false;
  const ActiveStructure = STRUCTURE_COMPONENTS[structure] ?? SimpleContainer;

  return (
    <div
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        ...mainContainerStyle,
      }}
    >
      {inlineStylesText ? (
        <style
          {...({
            href: STYLE_ELEMENT_ID,
            precedence: "hvg-containers",
          } as React.StyleHTMLAttributes<HTMLStyleElement>)}
        >
          {inlineStylesText}
        </style>
      ) : null}
      {loading ? (
        hasCustomLoadingTemplate ? (
          <Loading
            LoadingTemplate={LoadingTemplate}
            variant={variant}
            structure={structure}
            theme={theme}
            className={className}
            innerStyle={effectiveInnerStyle}
            variantOptions={variantOptions}
            structureOptions={mergedStructureOptions}
            liquidGlassSettings={liquidGlassSettings}
            isThemeToggle={isThemeToggle}
          />
        ) : (
          <div
            className={[
              "relative",
              structure === "simple" ? (varientsStylesList[variant]?.["both"] ?? "") : "",
              className,
            ]
              .filter(Boolean)
              .join(" ")}
            style={{
              minHeight:
                effectiveInnerStyle.minHeight ??
                (hasChildrenContent
                  ? hasLiquidGlass
                    ? "100px"
                    : undefined
                  : structure === "simple"
                    ? "160px"
                    : "220px"),
              ...effectiveInnerStyle,
            }}
          >
            {/* Invisible sizing shell so Loading matches the exact future content height */}
            <div
              aria-hidden="true"
              className="pointer-events-none invisible select-none"
            >
              {hasLiquidGlass ? (
                <div className="px-8 py-5">
                  <div className="relative z-0">{children}</div>
                </div>
              ) : (
                <div className="relative z-0">{children}</div>
              )}
            </div>

            <div className="absolute inset-0 z-10 rounded-[inherit]">
              <Loading
                LoadingTemplate={LoadingTemplate}
                variant={variant}
                structure={structure}
                theme={theme}
                className={className}
                innerStyle={effectiveInnerStyle}
                variantOptions={variantOptions}
                structureOptions={mergedStructureOptions}
                liquidGlassSettings={liquidGlassSettings}
                isThemeToggle={isThemeToggle}
              />
            </div>
          </div>
        )
      ) : (
        <AnimationWrapper animations={finalAnimations} isReady={!loading}>
          <ActiveStructure
            variant={variant}
            theme={theme}
            isThemeToggle={isThemeToggle}
            className={className}
            innerStyle={effectiveInnerStyle}
            variantOptions={variantOptions}
            structureOptions={mergedStructureOptions}
            liquidGlassSettings={liquidGlassSettings}
          >
            <div className="relative z-0">{children}</div>
          </ActiveStructure>
        </AnimationWrapper>
      )}
    </div>
  );
}

export {
  materials as gemMaterials,
  gemSettings,
  type GemOptions,
  type GemVariant,
  type GemSettings,
} from "./components/VariantsComponents/Gem/material";
export default Container;
