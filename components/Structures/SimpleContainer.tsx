import React, { useId, useMemo } from "react";
import { SimpleContainerProps } from "../../types";
import { varientsStylesList } from "../Styles/VarientsStyles";
import LiquidGlassContainer from "../VariantsComponents/LiquidGlass/LiquidGlassContainer";
import { Presets } from "../VariantsComponents/LiquidGlass/config/presets";
import { GemFrame } from "../VariantsComponents/Gem/GemFrame";
import { gemSettings } from "../VariantsComponents/Gem/material";
import { resolveThemedOptions, resolveVariantOptions } from "../../libs/VariantsOptions";

export default function SimpleContainer({
  children,
  className = "",
  theme = "light",
  isThemeToggle = false,
  variant = "soft-ui-8",
  innerStyle,
  variantOptions,
  liquidGlassSettings,
}: SimpleContainerProps) {
  const importantStructureStyles = {};
  const importantVarientsStyles = {};

  const rawId = useId();
  const scopeId = useMemo(
    () => `vo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [rawId],
  );

  const resolvedOptions = useMemo(
    () =>
      resolveVariantOptions(
        variantOptions,
        theme,
        isThemeToggle,
        scopeId,
      ),
    [variantOptions, theme, isThemeToggle, scopeId],
  );

  const gem = useMemo(() => gemSettings(variant,
    resolveThemedOptions(variantOptions, theme, isThemeToggle).gem
  ), [variant, variantOptions, theme, isThemeToggle]);
  const isLiquidGlass = variant.startsWith("liquid-glass");

  const combinedClassName = [
    varientsStylesList[variant]?.[theme],
    varientsStylesList[variant]?.["both"],
    className,
    resolvedOptions.className,
  ]
    .filter(Boolean)
    .join(" ");

  // Forward inner padding inside LiquidGlassContainer so the glass surface spans edge-to-edge
  // while keeping user padding around children, and stretch glass height to match minHeight.
  const {
    padding,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    ...outerInnerStyle
  } = innerStyle ?? {};

  const glassContentPaddingStyle: React.CSSProperties | undefined =
    isLiquidGlass &&
    (padding !== undefined ||
      paddingTop !== undefined ||
      paddingRight !== undefined ||
      paddingBottom !== undefined ||
      paddingLeft !== undefined)
      ? {
          ...(padding !== undefined ? { padding } : {}),
          ...(paddingTop !== undefined ? { paddingTop } : {}),
          ...(paddingRight !== undefined ? { paddingRight } : {}),
          ...(paddingBottom !== undefined ? { paddingBottom } : {}),
          ...(paddingLeft !== undefined ? { paddingLeft } : {}),
        }
      : undefined;

  return (
    <>
      {resolvedOptions.cssText ? (
        <style data-variant-options-style={scopeId}>
          {resolvedOptions.cssText}
        </style>
      ) : null}

      <div
        data-variant-options={resolvedOptions.cssText ? scopeId : undefined}
        className={combinedClassName}
        style={{
          ...importantVarientsStyles,
          ...importantStructureStyles,
          ...(gem && { position: "relative", isolation: "isolate", boxSizing: "border-box",
            padding: gem.width + 12, borderRadius: 20, minHeight: gem.width * 2 + 32 }),
          display: innerStyle?.display ?? "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          ...(isLiquidGlass ? outerInnerStyle : innerStyle),
        }}
      >
        {gem && <GemFrame settings={gem} />}
        {isLiquidGlass ? (
          <LiquidGlassContainer
            variant={variant as Presets}
            settings={liquidGlassSettings}
            minHeight={innerStyle?.minHeight ?? "100px"}
          >
            <div
              className="h-full px-8 py-5"
              style={{
                display: "flex",
                flexDirection: "column",
                ...glassContentPaddingStyle,
              }}
            >
              {children}
            </div>
          </LiquidGlassContainer>
        ) : (
          children
        )}
      </div>
    </>
  );
}
