import type { CSSSize } from "./Sizes";
import { CustomSizeHandler } from "./PropsHandler";

export type VariantThemeMode = "light" | "dark";

export interface VariantGlowOptions {
  color?: string;
  hoverColor?: string;
  size?: CSSSize;
  hoverSize?: CSSSize;
  spread?: CSSSize;
  hoverSpread?: CSSSize;
  inset?: boolean;
}

export interface VariantPseudoHoverOptions {
  background?: string;
  colors?: string[];
  gradientAngle?: number;
  border?: string;
  borderColor?: string;
  borderRadius?: CSSSize;
  inset?: CSSSize;
  shadow?: string;
  boxShadow?: string;
  opacity?: number;
  filter?: string;
  transform?: string;
  transition?: string;
  animation?: string;
  animationDuration?: number | string;
  animationPlayState?: "running" | "paused";
}

export interface VariantPseudoOptions {
  enabled?: boolean;
  content?: string;
  background?: string;
  colors?: string[];
  gradientAngle?: number;
  border?: string;
  borderColor?: string;
  borderRadius?: CSSSize;
  inset?: CSSSize;
  shadow?: string;
  boxShadow?: string;
  opacity?: number;
  filter?: string;
  transform?: string;
  zIndex?: number;
  transition?: string;
  animation?: string;
  animationDuration?: number | string;
  animationDirection?: "normal" | "reverse" | "alternate" | "alternate-reverse";
  animationTimingFunction?: string;
  animationPlayState?: "running" | "paused";
  hover?: VariantPseudoHoverOptions;
}

export interface VariantHoverOptions {
  background?: string;
  color?: string;
  border?: string;
  borderColor?: string;
  shadow?: string;
  boxShadow?: string;
  transform?: string;
  lift?: number | string;
  scale?: number;
  opacity?: number;
  filter?: string;
  transition?: string;
}

export interface VariantActiveOptions {
  background?: string;
  color?: string;
  borderColor?: string;
  shadow?: string;
  boxShadow?: string;
  transform?: string;
  scale?: number;
  opacity?: number;
}

export interface VariantAnimationOptions {
  enabled?: boolean;
  target?: "before" | "after" | "container";
  name?: string;
  duration?: number | string;
  hoverDuration?: number | string;
  direction?: "normal" | "reverse" | "alternate" | "alternate-reverse";
  timingFunction?: string;
  iterationCount?: number | "infinite";
  delay?: number | string;
  playState?: "running" | "paused";
  pauseOnHover?: boolean;
}

export interface VariantPlasmaOptions {
  colors?: string[];
  hoverColors?: string[];
  gradientAngle?: number;
  borderWidth?: CSSSize;
  borderRadius?: CSSSize;
  speed?: number | string;
  hoverSpeed?: number | string;
  direction?: "normal" | "reverse";
  pauseOnHover?: boolean;
  innerBackground?: string;
  hoverInnerBackground?: string;
  innerShadow?: string;
  hoverInnerShadow?: string;
  glowColor?: string;
  hoverGlowColor?: string;
  glowSize?: CSSSize;
  hoverGlowSize?: CSSSize;
}

export interface VariantOptions {
  gem?: import("../components/VariantsComponents/Gem/material").GemOptions;
  className?: string;
  background?: string;
  color?: string;
  border?: string;
  borderColor?: string;
  borderWidth?: CSSSize;
  borderRadius?: CSSSize;
  padding?: CSSSize;
  shadow?: string;
  boxShadow?: string;
  opacity?: number;
  filter?: string;
  backdropFilter?: string;
  transform?: string;
  transition?: string;
  glow?: VariantGlowOptions;
  hover?: VariantHoverOptions;
  active?: VariantActiveOptions;
  before?: VariantPseudoOptions;
  after?: VariantPseudoOptions;
  animation?: VariantAnimationOptions;
  plasma?: VariantPlasmaOptions;
}

export type ThemedVariantOptions =
  | VariantOptions
  | {
      both?: VariantOptions;
      light?: VariantOptions;
      dark?: VariantOptions;
    };

export interface ResolvedVariantOptions {
  className: string;
  cssText: string;
}

/* ─────────────────────────────────────
   CSS Helpers & Sanitization
───────────────────────────────────── */

function sanitizeCssValue(value: unknown): string {
  if (value === undefined || value === null) return "";
  const raw = String(value).trim();
  if (!raw) return "";
  // Prevent closing style tag or legacy script injection vectors
  if (/<\s*\/?\s*style|javascript:|expression\s*\(|@import/i.test(raw)) {
    return "";
  }
  return raw.replace(/[<>]/g, "").replace(/;+\s*$/g, "");
}

function formatDuration(value: number | string | undefined): string {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) return "";
    // Values >= 100 are treated as ms; smaller numbers as seconds (e.g. 2.5 -> 2.5s)
    return value >= 100 ? `${value}ms` : `${value}s`;
  }
  const clean = sanitizeCssValue(value);
  if (!clean) return "";
  if (/^\d+(\.\d+)?$/.test(clean)) {
    const n = Number(clean);
    return n >= 100 ? `${n}ms` : `${n}s`;
  }
  return clean;
}

function formatSize(value: CSSSize | undefined): string {
  if (value === undefined || value === "") return "";
  return sanitizeCssValue(CustomSizeHandler(value));
}

function buildConicGradient(colors?: string[], angle = 0): string {
  if (!colors || colors.length === 0) return "";
  const safeColors = colors.map(sanitizeCssValue).filter(Boolean);
  if (safeColors.length === 0) return "";
  const list =
    safeColors.length === 1
      ? [safeColors[0], "transparent", safeColors[0]]
      : safeColors[0] === safeColors[safeColors.length - 1]
        ? safeColors
        : [...safeColors, safeColors[0]];

  return `conic-gradient(from ${Number.isFinite(angle) ? angle : 0}deg, ${list.join(", ")})`;
}

function buildGlowShadow(
  color: string | undefined,
  size: CSSSize | undefined,
  spread: CSSSize | undefined,
  inset?: boolean,
): string {
  const safeColor = sanitizeCssValue(color);
  if (!safeColor) return "";
  const blur = formatSize(size ?? 24) || "24px";
  const spreadPx = formatSize(spread ?? 0) || "0px";
  return `${inset ? "inset " : ""}0 0 ${blur} ${spreadPx} ${safeColor}`;
}

function composeTransform(
  explicitTransform?: string,
  lift?: number | string,
  scale?: number,
): string {
  const parts: string[] = [];
  if (lift !== undefined && lift !== "") {
    const liftVal =
      typeof lift === "number" ? `${-lift}px` : sanitizeCssValue(lift);
    if (liftVal) {
      parts.push(
        typeof lift === "number"
          ? `translateY(${liftVal})`
          : liftVal.startsWith("translate")
            ? liftVal
            : `translateY(${liftVal})`,
      );
    }
  }
  if (scale !== undefined && Number.isFinite(scale)) {
    parts.push(`scale(${scale})`);
  }
  if (explicitTransform) {
    const clean = sanitizeCssValue(explicitTransform);
    if (clean) parts.push(clean);
  }
  return parts.join(" ");
}

function pushProp(rules: string[], prop: string, value: unknown) {
  const clean = sanitizeCssValue(value);
  if (clean) {
    rules.push(`${prop}: ${clean};`);
  }
}

function mergePseudo(
  a?: VariantPseudoOptions,
  b?: VariantPseudoOptions,
): VariantPseudoOptions | undefined {
  if (!a && !b) return undefined;
  return {
    ...a,
    ...b,
    hover: a?.hover || b?.hover ? { ...a?.hover, ...b?.hover } : undefined,
  };
}

function mergeVariantObjects(
  base?: VariantOptions,
  override?: VariantOptions,
): VariantOptions {
  if (!base) return override ?? {};
  if (!override) return base;

  return {
    ...base,
    ...override,
    className: [base.className, override.className].filter(Boolean).join(" "),
    gem: base.gem || override.gem ? { ...base.gem, ...override.gem } : undefined,
    glow: base.glow || override.glow ? { ...base.glow, ...override.glow } : undefined,
    hover: base.hover || override.hover ? { ...base.hover, ...override.hover } : undefined,
    active: base.active || override.active ? { ...base.active, ...override.active } : undefined,
    animation:
      base.animation || override.animation
        ? { ...base.animation, ...override.animation }
        : undefined,
    plasma:
      base.plasma || override.plasma
        ? { ...base.plasma, ...override.plasma }
        : undefined,
    before: mergePseudo(base.before, override.before),
    after: mergePseudo(base.after, override.after),
  };
}

export function resolveThemedOptions(
  options: ThemedVariantOptions | undefined,
  theme: VariantThemeMode,
  _isThemeToggle: boolean,
): VariantOptions {
  if (!options) return {};

  const record = options as Record<string, unknown>;
  const hasThemeBuckets =
    "both" in record || "light" in record || "dark" in record;

  if (!hasThemeBuckets) {
    return options as VariantOptions;
  }

  const themed = options as {
    both?: VariantOptions;
    light?: VariantOptions;
    dark?: VariantOptions;
  };
  return mergeVariantObjects(themed.both, themed[theme]);
}

function pushPseudoVisualProps(
  rules: string[],
  p: VariantPseudoHoverOptions,
  fallbackAngle?: number,
) {
  const bg =
    sanitizeCssValue(p.background) ||
    buildConicGradient(p.colors, p.gradientAngle ?? fallbackAngle);
  if (bg) rules.push(`background: ${bg};`);
  pushProp(rules, "border", p.border);
  pushProp(rules, "border-color", p.borderColor);
  if (p.borderRadius !== undefined) {
    pushProp(rules, "border-radius", formatSize(p.borderRadius));
  }
  if (p.inset !== undefined) {
    pushProp(rules, "inset", formatSize(p.inset));
  }
  pushProp(rules, "box-shadow", p.boxShadow ?? p.shadow);
  if (p.opacity !== undefined && Number.isFinite(p.opacity)) {
    rules.push(`opacity: ${p.opacity};`);
  }
  pushProp(rules, "filter", p.filter);
  pushProp(rules, "transform", p.transform);
  pushProp(rules, "transition", p.transition);
  pushProp(rules, "animation", p.animation);
  if (p.animationDuration !== undefined) {
    pushProp(rules, "animation-duration", formatDuration(p.animationDuration));
  }
  pushProp(rules, "animation-play-state", p.animationPlayState);
}

function emitPseudoRules(
  selector: string,
  hoverSelector: string,
  pseudo?: VariantPseudoOptions,
): string[] {
  if (!pseudo) return [];
  const blocks: string[] = [];
  const baseRules: string[] = [];

  if (pseudo.enabled === false) {
    baseRules.push("display: none;");
  } else {
    if (pseudo.content !== undefined) {
      baseRules.push(`content: ${JSON.stringify(String(pseudo.content))};`);
    }
    pushPseudoVisualProps(baseRules, pseudo);
    if (pseudo.zIndex !== undefined && Number.isFinite(pseudo.zIndex)) {
      baseRules.push(`z-index: ${pseudo.zIndex};`);
    }
    pushProp(baseRules, "animation-direction", pseudo.animationDirection);
    pushProp(baseRules, "animation-timing-function", pseudo.animationTimingFunction);
  }

  if (baseRules.length > 0) {
    blocks.push(`${selector} { ${baseRules.join(" ")} }`);
  }

  if (pseudo.hover && pseudo.enabled !== false) {
    const hoverRules: string[] = [];
    pushPseudoVisualProps(hoverRules, pseudo.hover, pseudo.gradientAngle);
    if (hoverRules.length > 0) {
      blocks.push(`${hoverSelector} { ${hoverRules.join(" ")} }`);
    }
  }

  return blocks;
}

/* ─────────────────────────────────────
   Main Resolver
───────────────────────────────────── */

/**
 * Resolves `variantOptions` into high-specificity scoped CSS rules and optional
 * utility `className` overrides so hover states, shadows, `::before` / `::after`,
 * plasma conic rings, and animation speeds can be configured cleanly via props.
 */
export function resolveVariantOptions(
  variantOptions: ThemedVariantOptions | undefined,
  theme: VariantThemeMode = "light",
  isThemeToggle = false,
  scopeId?: string,
): ResolvedVariantOptions {
  const opts = resolveThemedOptions(variantOptions, theme, isThemeToggle);
  if (!opts || Object.keys(opts).length === 0) {
    return { className: "", cssText: "" };
  }

  const className = sanitizeCssValue(opts.className);
  if (!scopeId) {
    return { className, cssText: "" };
  }

  // Repeated attribute selector yields specificity (0,2,0) on root and (0,3,1) on
  // :hover::before / :hover::after so it reliably overrides Tailwind group-hover:before:*
  const rootSel = `[data-variant-options="${scopeId}"][data-variant-options="${scopeId}"]`;
  const hoverSel = `${rootSel}:hover`;
  const activeSel = `${rootSel}:active`;
  const beforeSel = `${rootSel}::before`;
  const beforeHoverSel = `${rootSel}:hover::before`;
  const afterSel = `${rootSel}::after`;
  const afterHoverSel = `${rootSel}:hover::after`;

  const blocks: string[] = [];

  // 1. Expand convenient `plasma` shorthand into before / after / animation / glow
  const plasma = opts.plasma;
  const mergedBefore: VariantPseudoOptions | undefined = plasma
    ? {
        ...opts.before,
        ...(plasma.colors ? { colors: plasma.colors } : {}),
        ...(plasma.gradientAngle !== undefined
          ? { gradientAngle: plasma.gradientAngle }
          : {}),
        ...(plasma.speed !== undefined ? { animationDuration: plasma.speed } : {}),
        ...(plasma.direction ? { animationDirection: plasma.direction } : {}),
        hover: {
          ...opts.before?.hover,
          ...(plasma.hoverColors ? { colors: plasma.hoverColors } : {}),
          ...(plasma.hoverSpeed !== undefined
            ? { animationDuration: plasma.hoverSpeed }
            : {}),
          ...(plasma.pauseOnHover ? { animationPlayState: "paused" } : {}),
        },
      }
    : opts.before;

  const mergedAfter: VariantPseudoOptions | undefined = plasma
    ? {
        ...opts.after,
        ...(plasma.borderWidth !== undefined ? { inset: plasma.borderWidth } : {}),
        ...(plasma.innerBackground ? { background: plasma.innerBackground } : {}),
        ...(plasma.innerShadow ? { boxShadow: plasma.innerShadow } : {}),
        ...(plasma.borderRadius !== undefined
          ? { borderRadius: plasma.borderRadius }
          : {}),
        hover: {
          ...opts.after?.hover,
          ...(plasma.hoverInnerBackground
            ? { background: plasma.hoverInnerBackground }
            : {}),
          ...(plasma.hoverInnerShadow
            ? { boxShadow: plasma.hoverInnerShadow }
            : {}),
        },
      }
    : opts.after;

  // 2. Root base styles
  const rootRules: string[] = [];
  pushProp(rootRules, "background", opts.background);
  pushProp(rootRules, "color", opts.color);
  pushProp(rootRules, "border", opts.border);
  pushProp(rootRules, "border-color", opts.borderColor);
  if (opts.borderWidth !== undefined) {
    pushProp(rootRules, "border-width", formatSize(opts.borderWidth));
  }
  if (opts.borderRadius !== undefined) {
    pushProp(rootRules, "border-radius", formatSize(opts.borderRadius));
  }
  if (opts.padding !== undefined) {
    pushProp(rootRules, "padding", formatSize(opts.padding));
  }

  const baseGlow = buildGlowShadow(
    opts.glow?.color ?? plasma?.glowColor,
    opts.glow?.size ?? plasma?.glowSize,
    opts.glow?.spread,
    opts.glow?.inset,
  );
  const baseShadow = sanitizeCssValue(opts.boxShadow ?? opts.shadow);
  const combinedBaseShadow = [baseShadow, baseGlow].filter(Boolean).join(", ");
  if (combinedBaseShadow) {
    rootRules.push(`box-shadow: ${combinedBaseShadow};`);
  }

  if (opts.opacity !== undefined && Number.isFinite(opts.opacity)) {
    rootRules.push(`opacity: ${opts.opacity};`);
  }
  pushProp(rootRules, "filter", opts.filter);
  if (opts.backdropFilter) {
    const bf = sanitizeCssValue(opts.backdropFilter);
    if (bf) {
      rootRules.push(`backdrop-filter: ${bf};`);
      rootRules.push(`-webkit-backdrop-filter: ${bf};`);
    }
  }
  pushProp(rootRules, "transform", opts.transform);
  pushProp(rootRules, "transition", opts.transition);

  if (rootRules.length > 0) {
    blocks.push(`${rootSel} { ${rootRules.join(" ")} }`);
  }

  // 3. Root hover styles
  const hoverRules: string[] = [];
  if (opts.hover) {
    pushProp(hoverRules, "background", opts.hover.background);
    pushProp(hoverRules, "color", opts.hover.color);
    pushProp(hoverRules, "border", opts.hover.border);
    pushProp(hoverRules, "border-color", opts.hover.borderColor);
    const hTransform = composeTransform(
      opts.hover.transform,
      opts.hover.lift,
      opts.hover.scale,
    );
    if (hTransform) hoverRules.push(`transform: ${hTransform};`);
    if (opts.hover.opacity !== undefined && Number.isFinite(opts.hover.opacity)) {
      hoverRules.push(`opacity: ${opts.hover.opacity};`);
    }
    pushProp(hoverRules, "filter", opts.hover.filter);
    pushProp(hoverRules, "transition", opts.hover.transition);
  }

  const hoverGlow = buildGlowShadow(
    opts.glow?.hoverColor ?? plasma?.hoverGlowColor,
    opts.glow?.hoverSize ?? plasma?.hoverGlowSize ?? opts.glow?.size,
    opts.glow?.hoverSpread ?? opts.glow?.spread,
    opts.glow?.inset,
  );
  const hoverShadow = sanitizeCssValue(
    opts.hover?.boxShadow ?? opts.hover?.shadow,
  );
  const combinedHoverShadow = [hoverShadow, hoverGlow]
    .filter(Boolean)
    .join(", ");
  if (combinedHoverShadow) {
    hoverRules.push(`box-shadow: ${combinedHoverShadow};`);
  }

  if (hoverRules.length > 0) {
    blocks.push(`${hoverSel} { ${hoverRules.join(" ")} }`);
  }

  // 4. Root active styles
  if (opts.active) {
    const activeRules: string[] = [];
    pushProp(activeRules, "background", opts.active.background);
    pushProp(activeRules, "color", opts.active.color);
    pushProp(activeRules, "border-color", opts.active.borderColor);
    pushProp(
      activeRules,
      "box-shadow",
      opts.active.boxShadow ?? opts.active.shadow,
    );
    const aTransform = composeTransform(
      opts.active.transform,
      undefined,
      opts.active.scale,
    );
    if (aTransform) activeRules.push(`transform: ${aTransform};`);
    if (
      opts.active.opacity !== undefined &&
      Number.isFinite(opts.active.opacity)
    ) {
      activeRules.push(`opacity: ${opts.active.opacity};`);
    }
    if (activeRules.length > 0) {
      blocks.push(`${activeSel} { ${activeRules.join(" ")} }`);
    }
  }

  // 5. Animation options (can target before, after, or container)
  if (opts.animation) {
    const anim = opts.animation;
    const target = anim.target ?? "before";
    const targetSel =
      target === "container"
        ? rootSel
        : target === "after"
          ? afterSel
          : beforeSel;
    const targetHoverSel =
      target === "container"
        ? hoverSel
        : target === "after"
          ? afterHoverSel
          : beforeHoverSel;

    const animRules: string[] = [];
    if (anim.enabled === false) {
      animRules.push("animation: none;");
    } else {
      pushProp(animRules, "animation-name", anim.name);
      if (anim.duration !== undefined) {
        pushProp(animRules, "animation-duration", formatDuration(anim.duration));
      }
      pushProp(animRules, "animation-direction", anim.direction);
      pushProp(animRules, "animation-timing-function", anim.timingFunction);
      if (anim.iterationCount !== undefined) {
        animRules.push(`animation-iteration-count: ${anim.iterationCount};`);
      }
      if (anim.delay !== undefined) {
        pushProp(animRules, "animation-delay", formatDuration(anim.delay));
      }
      pushProp(animRules, "animation-play-state", anim.playState);
    }

    if (animRules.length > 0) {
      blocks.push(`${targetSel} { ${animRules.join(" ")} }`);
    }

    if (anim.enabled !== false) {
      const animHoverRules: string[] = [];
      if (anim.hoverDuration !== undefined) {
        pushProp(
          animHoverRules,
          "animation-duration",
          formatDuration(anim.hoverDuration),
        );
      }
      if (anim.pauseOnHover) {
        animHoverRules.push("animation-play-state: paused;");
      }
      if (animHoverRules.length > 0) {
        blocks.push(`${targetHoverSel} { ${animHoverRules.join(" ")} }`);
      }
    }
  }

  // 6. Pseudo ::before & ::after rules (including plasma shorthand)
  blocks.push(...emitPseudoRules(beforeSel, beforeHoverSel, mergedBefore));
  blocks.push(...emitPseudoRules(afterSel, afterHoverSel, mergedAfter));

  return {
    className,
    cssText: blocks.join("\n"),
  };
}
