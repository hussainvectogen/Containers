
import { CSSProperties } from "react";
import { OuterStyle, InnerStyle, ThemeMode, Themed } from "../types";
import { CustomSizeHandler, ThemeStyleHandler } from "./PropsHandler";

// Outer Container Style
export function ContainerStyleHandler(
  styles: OuterStyle | Themed<OuterStyle> = {},
  theme: ThemeMode = "light",
  isThemeToggle: boolean = false
): CSSProperties {

  const selectedStyles = ThemeStyleHandler(
    styles,
    theme,
    isThemeToggle
  ) as OuterStyle;

  return {
    width: CustomSizeHandler(selectedStyles.width, "100%"),
    height: CustomSizeHandler(selectedStyles.height, "auto"),

    minWidth: CustomSizeHandler(selectedStyles.minWidth),
    minHeight: CustomSizeHandler(selectedStyles.minHeight),
    maxWidth: CustomSizeHandler(selectedStyles.maxWidth),
    maxHeight: CustomSizeHandler(selectedStyles.maxHeight),

    margin: CustomSizeHandler(selectedStyles.margin, "0px"),
    marginTop: CustomSizeHandler(selectedStyles.marginTop,"16px"),
    marginRight: CustomSizeHandler(selectedStyles.marginRight),
    marginBottom: CustomSizeHandler(selectedStyles.marginBottom,"16px"),
    marginLeft: CustomSizeHandler(selectedStyles.marginLeft),

    border: selectedStyles.border,
    borderRadius: CustomSizeHandler(selectedStyles.borderRadius),
    overflow: selectedStyles.overflow,
    opacity: selectedStyles.opacity,

    background: "transparent",
  };
}


// Inner Container Style
export function InnerStyleHandler(
  styles: InnerStyle | Themed<InnerStyle> = {},
  theme: ThemeMode = "light",
  isThemeToggle: boolean = false
): CSSProperties {

  const selectedStyles = ThemeStyleHandler(
    styles,
    theme,
    isThemeToggle
  ) as InnerStyle;

  return {
    ...selectedStyles,

    width: CustomSizeHandler(selectedStyles.width, "100%"),
    height: CustomSizeHandler(selectedStyles.height),
    minHeight: CustomSizeHandler(selectedStyles.minHeight),
    maxWidth: CustomSizeHandler(selectedStyles.maxWidth),

    padding: CustomSizeHandler(selectedStyles.padding,),
    paddingTop: CustomSizeHandler(selectedStyles.paddingTop),
    paddingRight: CustomSizeHandler(selectedStyles.paddingRight),
    paddingBottom: CustomSizeHandler(selectedStyles.paddingBottom),
    paddingLeft: CustomSizeHandler(selectedStyles.paddingLeft),

    gap: CustomSizeHandler(selectedStyles.gap),
    borderRadius: CustomSizeHandler(selectedStyles.borderRadius),
  };
}
