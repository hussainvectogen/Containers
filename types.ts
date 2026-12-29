import { ReactNode, CSSProperties, ComponentType } from "react";
import { CSSSize } from "./libs/Sizes";
import { CentralAnimations } from "./components/Animations/CentralAnimations";
import { Variant } from "./components/Styles/VarientsStyles";
import type {
  DeepPartial,
  LiquidGlassSettings,
} from "./components/VariantsComponents/LiquidGlass/config/types";
import type { ThemedVariantOptions } from "./libs/VariantsOptions";
import type { StructureOptions } from "./libs/StructuresOptions";

export type ThemeMode = "light" | "dark";

export type Themed<T> = {
  both?: T;
  light?: T;
  dark?: T;
};

export type Structure =
  | "simple"
  | "amoeba"
  | "stepped"
  | "tab-tick"
  | "chamfer"
  | "wave"
  | "scoop";

// Only selected CSS properties
export type InnerStyle = Pick<
  CSSProperties,
  | "display"
  | "flexDirection"
  | "alignItems"
  | "justifyContent"
  | "background"
  | "border"
  | "boxShadow"
  | "overflow"
  | "opacity"
> & {
  width?: CSSSize;
  height?: CSSSize;
  minHeight?: CSSSize;
  maxWidth?: CSSSize;

  padding?: CSSSize;
  paddingTop?: CSSSize;
  paddingRight?: CSSSize;
  paddingBottom?: CSSSize;
  paddingLeft?: CSSSize;

  gap?: CSSSize;
  borderRadius?: CSSSize;
};

// Outer container styles
export interface OuterStyle {
  width?: CSSSize;
  height?: CSSSize;
  minWidth?: CSSSize;
  minHeight?: CSSSize;
  maxWidth?: CSSSize;
  maxHeight?: CSSSize;

  margin?: CSSSize;
  marginTop?: CSSSize;
  marginRight?: CSSSize;
  marginBottom?: CSSSize;
  marginLeft?: CSSSize;

  border?: string;
  borderRadius?: CSSSize;
  overflow?: CSSProperties["overflow"];
  opacity?: number;
}

export interface ContainerProps {
  children?: ReactNode;

  structure?: Structure;
  variant?: Variant;

  theme?: ThemeMode;
  isThemeToggle?: boolean;

  className?: string;

  /** Visual container scale multiplier (0.5..2.5). Scales the container box without scaling children. */
  scale?: number;

  containerStyle?: OuterStyle | Themed<OuterStyle>;
  innerStyle?: InnerStyle | Themed<InnerStyle>;

  variantOptions?: ThemedVariantOptions;

  structureOptions?: StructureOptions;
  animations?: CentralAnimations;

  liquidGlassSettings?: DeepPartial<LiquidGlassSettings>;

  isLoading?: boolean;
  defaultLoadingTime?: number;
  LoadingTemplate?: ReactNode | ComponentType;
  
}

export interface LoadingProps {
  LoadingTemplate?: ReactNode | ComponentType;
  structure?: Structure;
  variant?: Variant;

  theme?: ThemeMode;
  isThemeToggle?: boolean;

  className?: string;

  innerStyle?: React.CSSProperties;

  variantOptions?: ThemedVariantOptions;

  structureOptions?: StructureOptions;
  liquidGlassSettings?: DeepPartial<LiquidGlassSettings>;
}

export interface SimpleContainerProps {
  children?: ReactNode;

  variant?: Variant;

  theme?: ThemeMode;
  isThemeToggle?: boolean;

  className?: string;

  innerStyle?: React.CSSProperties;

  variantOptions?: ThemedVariantOptions;

  structureOptions?: StructureOptions;
  liquidGlassSettings?: DeepPartial<LiquidGlassSettings>;
}

export type StructureContainerProps = SimpleContainerProps;
