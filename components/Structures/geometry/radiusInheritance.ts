import type { CSSProperties } from "react";
import type { Structure } from "../../../types";
import type { StructureOptions } from "../../../libs/StructuresOptions";
import {
  resolveAmoebaOptions,
  resolveChamferOptions,
  resolveScoopOptions,
  resolveSteppedOptions,
  resolveTabTickOptions,
  resolveWaveOptions,
} from "../../../libs/StructuresOptions";

export interface CornerRadii {
  tl: number;
  tr: number;
  br: number;
  bl: number;
}

const TAILWIND_RADIUS_MAP: Record<string, number> = {
  "rounded-none": 0,
  "rounded-sm": 2,
  rounded: 4,
  "rounded-md": 6,
  "rounded-lg": 8,
  "rounded-xl": 12,
  "rounded-2xl": 16,
  "rounded-3xl": 24,
  "rounded-full": 9999,
};

function parseSingleLength(token: string | number | undefined): number | null {
  if (token === undefined || token === null || token === "") return null;
  if (typeof token === "number") return Number.isFinite(token) ? Math.max(0, token) : null;
  const trimmed = token.trim();
  if (!trimmed) return null;
  if (trimmed.endsWith("rem")) {
    const val = parseFloat(trimmed);
    return Number.isFinite(val) ? Math.max(0, val * 16) : null;
  }
  const val = parseFloat(trimmed);
  return Number.isFinite(val) ? Math.max(0, val) : null;
}

/**
 * Resolves corner border radii cleanly from inline CSS borderRadius,
 * computed DOM styles, or variant/user Tailwind rounded-* classes (last class wins).
 */
export function resolveInheritedCornerRadii(options: {
  inlineBorderRadius?: string | number;
  className?: string;
  computedRadii?: Partial<CornerRadii>;
  fallbackRadius?: number;
}): CornerRadii {
  const { inlineBorderRadius, className = "", computedRadii, fallbackRadius = 16 } = options;

  if (
    computedRadii &&
    computedRadii.tl !== undefined &&
    computedRadii.tr !== undefined &&
    computedRadii.br !== undefined &&
    computedRadii.bl !== undefined
  ) {
    return {
      tl: computedRadii.tl,
      tr: computedRadii.tr,
      br: computedRadii.br,
      bl: computedRadii.bl,
    };
  }

  if (inlineBorderRadius !== undefined) {
    if (typeof inlineBorderRadius === "number") {
      const r = Math.max(0, inlineBorderRadius);
      return { tl: r, tr: r, br: r, bl: r };
    }
    const parts = inlineBorderRadius
      .split(/\s+/)
      .map(parseSingleLength)
      .filter((v): v is number => v !== null);
    if (parts.length === 1) {
      return { tl: parts[0], tr: parts[0], br: parts[0], bl: parts[0] };
    }
    if (parts.length === 2) {
      return { tl: parts[0], tr: parts[1], br: parts[0], bl: parts[1] };
    }
    if (parts.length >= 4) {
      return { tl: parts[0], tr: parts[1], br: parts[2], bl: parts[3] };
    }
  }

  // Skip pseudo-element / state tokens (before:, after:, hover:, etc.) so inner pseudo radii never override container radius
  let detected: number | null = null;
  const tokens = className.split(/\s+/);
  for (const token of tokens) {
    if (!token) continue;
    if (/(?:^|:)(?:before|after|hover|focus|active|group-hover|peer-hover):/.test(token)) {
      continue;
    }
    const clean = token.replace(/^(?:sm|md|lg|xl|2xl):/, "");
    if (clean in TAILWIND_RADIUS_MAP) {
      detected = TAILWIND_RADIUS_MAP[clean];
    } else if (clean.startsWith("rounded-[") && clean.endsWith("]")) {
      const inner = clean.slice("rounded-[".length, -1);
      const parsed = parseSingleLength(inner);
      if (parsed !== null) detected = parsed;
    }
  }

  const finalR = detected ?? fallbackRadius;
  return { tl: finalR, tr: finalR, br: finalR, bl: finalR };
}

export interface SafeContentInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Computes shape-accurate safe inner padding using the container's rendered dimensions
 * `(boxWidth, boxHeight)` and unpadded content height so:
 * 1) Children stay cleanly inside curved/cut shapes without clipping, and
 * 2) Changing % options like `stepDepthPercent` NEVER inflates the container's height.
 */
export function computeSafeContentInsets(
  structure: Structure,
  structureOptions: StructureOptions | undefined,
  contentHeight: number,
  isLiquidGlass: boolean,
  boxWidth = 380,
  boxHeight = 220,
): SafeContentInsets {
  const safeH = isLiquidGlass ? 18 : 10;
  const safeW = isLiquidGlass ? 26 : 12;

  if (structure === "simple") {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }

  if (structure === "amoeba") {
    const o = resolveAmoebaOptions(structureOptions?.amoeba);
    const base = typeof o.safePadding === "number" ? o.safePadding : 14;
    const isUniform =
      o.uniformAspect ||
      o.shapeType === "circle" ||
      o.shapeType === "star" ||
      o.shapeType === "starfish";

    const availW = Math.max(80, boxWidth - o.inset * 2);
    const availH = Math.max(80, boxHeight - o.inset * 2);
    const sideDeadZone = isUniform ? Math.max(0, (availW - Math.min(availW, availH)) * 0.5) : 0;

    if (o.shapeType === "circle" || o.shapeType === "oval") {
      // Inscribed rectangle inside ellipse sits ~16% inward along diagonals
      const padX = Math.round(o.inset + sideDeadZone + Math.min(availW, availH) * 0.14 + base * 0.5);
      const padY = Math.round(o.inset + availH * 0.14 + base * 0.5);
      return {
        top: Math.max(safeH, padY),
        right: Math.max(safeW, padX),
        bottom: Math.max(safeH, padY),
        left: Math.max(safeW, padX),
      };
    }

    if (o.shapeType === "star" || o.shapeType === "starfish") {
      const dim = isUniform ? Math.min(availW, availH) : Math.min(availW, availH);
      const pinchPad = Math.round(dim * (0.14 + (o.pinch ?? 0.28) * 0.24));
      return {
        top: Math.max(safeH, base + pinchPad),
        right: Math.max(safeW, Math.round(sideDeadZone) + base + pinchPad),
        bottom: Math.max(safeH, base + pinchPad),
        left: Math.max(safeW, Math.round(sideDeadZone) + base + pinchPad),
      };
    }

    const pinchExtra = Math.round((o.pinch ?? 0.28) * 24 + o.wobble * 22);
    const p = Math.max(base, pinchExtra);
    return {
      top: Math.max(safeH, p + o.inset),
      right: Math.max(safeW, Math.round(sideDeadZone) + p + 6 + o.inset),
      bottom: Math.max(safeH, p + o.inset),
      left: Math.max(safeW, Math.round(sideDeadZone) + p + 6 + o.inset),
    };
  }

  if (structure === "stepped") {
    const o = resolveSteppedOptions(structureOptions?.stepped);
    const base = typeof o.safePadding === "number" ? o.safePadding : 10;
    const pct = Math.min(0.72, Math.max(0.05, (o.stepDepthPercent ?? 22) / 100));
    // Compute depth strictly from existing box height H — never inflating container height
    const effectiveH = Math.max(boxHeight, contentHeight + base * 2 + 24);
    const cutDepthPx = Math.round(effectiveH * pct);
    const maxSafeSlack = Math.max(0, effectiveH - contentHeight - base - safeH);
    const cutPad = Math.min(maxSafeSlack, cutDepthPx + base);
    const isTop = o.corner.startsWith("top-");

    return {
      top: isTop ? Math.max(safeH, cutPad) : Math.max(safeH, base),
      right: Math.max(safeW, base),
      bottom: !isTop ? Math.max(safeH, cutPad) : Math.max(safeH, base),
      left: Math.max(safeW, base),
    };
  }

  if (structure === "tab-tick") {
    const o = resolveTabTickOptions(structureOptions?.["tab-tick"]);
    const base = typeof o.safePadding === "number" ? o.safePadding : 10;
    const isTop = o.position.startsWith("top-");
    const tabClearance = Math.round(Math.min(boxHeight * 0.44, o.tabHeight)) + base + 4;
    return {
      top: isTop ? Math.max(safeH, tabClearance) : Math.max(safeH, base),
      right: Math.max(safeW, base),
      bottom: !isTop ? Math.max(safeH, tabClearance) : Math.max(safeH, base),
      left: Math.max(safeW, base),
    };
  }

  if (structure === "chamfer") {
    const o = resolveChamferOptions(structureOptions?.chamfer);
    const base = typeof o.safePadding === "number" ? o.safePadding : 10;
    const notches = o.edgeNotches ?? [];
    const depth = (side: "top" | "bottom" | "left" | "right") =>
      notches.includes(side)
        ? (o.notchConfigs?.[side]?.depth ?? o.notchDepth) + 8
        : 0;
    const cornerMaxTop = Math.round(Math.max(o.topLeft, o.topRight) * 0.5);
    const cornerMaxBot = Math.round(Math.max(o.bottomLeft, o.bottomRight) * 0.5);
    const cornerMaxLeft = Math.round(Math.max(o.topLeft, o.bottomLeft) * 0.5);
    const cornerMaxRight = Math.round(Math.max(o.topRight, o.bottomRight) * 0.5);

    return {
      top: Math.max(safeH, base, cornerMaxTop, depth("top")),
      right: Math.max(safeW, base, cornerMaxRight, depth("right")) + Math.max(0, o.slant),
      bottom: Math.max(safeH, base, cornerMaxBot, depth("bottom")),
      left: Math.max(safeW, base, cornerMaxLeft, depth("left")) + Math.max(0, o.slant),
    };
  }

  if (structure === "wave") {
    const o = resolveWaveOptions(structureOptions?.wave);
    const base = typeof o.safePadding === "number" ? o.safePadding : 10;
    const ampSpace = Math.round(o.amplitude * 1.55) + base;
    const hasTop = o.edges === "top" || o.edges === "top-bottom" || o.edges === "all";
    const hasBot = o.edges === "bottom" || o.edges === "top-bottom" || o.edges === "all";
    const hasSides = o.edges === "all";
    return {
      top: hasTop ? Math.max(safeH, ampSpace) : Math.max(safeH, base),
      right: hasSides ? Math.max(safeW, ampSpace) : Math.max(safeW, base),
      bottom: hasBot ? Math.max(safeH, ampSpace) : Math.max(safeH, base),
      left: hasSides ? Math.max(safeW, ampSpace) : Math.max(safeW, base),
    };
  }

  if (structure === "scoop") {
    const o = resolveScoopOptions(structureOptions?.scoop);
    const base = typeof o.safePadding === "number" ? o.safePadding : 10;
    const topBump = Math.max(
      o.topLeft.enabled ? Math.round(o.topLeft.radius * 0.52) : 0,
      o.topRight.enabled ? Math.round(o.topRight.radius * 0.52) : 0,
    );
    const botBump = Math.max(
      o.bottomLeft.enabled ? Math.round(o.bottomLeft.radius * 0.52) : 0,
      o.bottomRight.enabled ? Math.round(o.bottomRight.radius * 0.52) : 0,
    );
    return {
      top: Math.max(safeH, base + topBump),
      right: Math.max(safeW, base + 6),
      bottom: Math.max(safeH, base + botBump),
      left: Math.max(safeW, base + 6),
    };
  }

  return { top: safeH, right: safeW, bottom: safeH, left: safeW };
}

export function insetsToPaddingStyle(insets: SafeContentInsets): CSSProperties {
  return {
    paddingTop: `${insets.top}px`,
    paddingRight: `${insets.right}px`,
    paddingBottom: `${insets.bottom}px`,
    paddingLeft: `${insets.left}px`,
  };
}
