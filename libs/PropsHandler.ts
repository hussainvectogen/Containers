import { CSSProperties } from "react";
import { ThemeMode, Themed } from "../types";
import { Sizes, CSSSize } from "./Sizes";

export function CustomSizeHandler(
  value: CSSSize | undefined,
  fallback: string = ""
): string {
  if (value === undefined || value === "") return fallback;

  if (typeof value === "string" && value in Sizes) {
    return Sizes[value as keyof typeof Sizes];
  }

  if (typeof value === "number") {
    return `${value}px`;
  }

  if (/^-?\d+(\.\d+)?$/.test(value)) {
    return `${value}px`;
  }

  return value;
}

export function ThemeStyleHandler<T>(
  styles: Themed<T> | T = {} as T,
  theme: ThemeMode = "light",
  isTheme: boolean = false
): T {

  if (!isTheme) {
    return styles as T;
  }

  const themed = styles as Themed<T>;

  return {
    ...themed.both,
    ...themed[theme],
  } as T;
}
