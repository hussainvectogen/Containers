import React, { useId, useMemo } from "react";
import { SimpleContainerProps } from "../../types";
import { varientsStylesList } from "../Styles/VarientsStyles";
import LiquidGlassContainer from "../VariantsComponents/LiquidGlass/LiquidGlassContainer";
import { Presets } from "../VariantsComponents/LiquidGlass/config/presets";
import { resolveVariantOptions } from "../../libs/VariantsOptions";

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

  const combinedClassName = [
    varientsStylesList[variant]?.[theme],
    varientsStylesList[variant]?.["both"],
    className,
    resolvedOptions.className,
  ]
    .filter(Boolean)
    .join(" ");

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
          ...innerStyle,
        }}
      >
        {variant.startsWith("liquid-glass") ? (
          <LiquidGlassContainer
            variant={variant as Presets}
            settings={liquidGlassSettings}
          >
            <div className="h-full px-8 py-5">{children}</div>
          </LiquidGlassContainer>
        ) : (
          children
        )}
      </div>
    </>
  );
}
