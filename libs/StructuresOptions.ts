import type { ReactNode } from "react";

export type CornerPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type EdgeSide = "top" | "bottom" | "left" | "right";

export interface StructureBaseOptions {
  /**
   * Scales the visual container silhouette & shell around unscaled 1:1 children
   * (0.5..2.5, default 1). Children retain natural font sizes and crispness.
   */
  scale?: number;
  /** Minimum height of the container in px or CSS length (kept stable across % depth changes) */
  minHeight?: number | string;
  /** Whether to draw a crisp SVG contour border matching the custom shape */
  rimStroke?: boolean;
  /** Stroke thickness of the contour rim in px */
  rimWidth?: number;
  /** Optional custom stroke color (defaults to theme/variant-aware rim) */
  rimColor?: string;
  /** Subtle top-left inner specular highlight along the custom shape contour */
  specularHighlight?: boolean;
  /** Outer drop-shadow intensity matching the custom silhouette (0..1.4) */
  shadowStrength?: number;
  /** Extra safe padding inside the clipped boundary so content stays clear of cuts/curves */
  safePadding?: number | string;
}

export type AmoebaShapeType =
  | "organic"
  | "circle"
  | "oval"
  | "squoval"
  | "kidney"
  | "peanut"
  | "teardrop"
  | "starfish"
  | "star"
  | "cloud"
  | "splat";

export interface AmoebaStructureOptions extends StructureBaseOptions {
  /** Organic or geometric shape archetype */
  shapeType?: AmoebaShapeType;
  /** Preserve true symmetric circle/star aspect ratio instead of stretching to box width/height */
  uniformAspect?: boolean;
  /** Number of lobes / star points / domes around the perimeter (2..20, default 5) */
  lobes?: number;
  /** Radial asymmetry / wobble factor (0..0.48, default 0.16) */
  wobble?: number;
  /** Inner valley pinch / arm depth for stars, starfish, peanuts & splats (0..0.65, default 0.28) */
  pinch?: number;
  /** Tip & valley smoothing roundness (0.05..1, default 0.78) */
  roundness?: number;
  /** Spline handle tension / curvature (0.3..1.35, default 0.96) */
  curvature?: number;
  /** Organic diagonal/axial bias (-0.35..0.35, default 0) */
  aspectBias?: number;
  /** Deterministic seed controlling organic lobe amplitudes */
  seed?: number;
  /** Initial rotational phase offset in degrees (0..360) */
  phase?: number;
  /** Continuously breathe/morph lobes subtly over time */
  animate?: boolean;
  /** Morph cycle duration in seconds (default 8) */
  speed?: number;
  /** Perimeter inset margin in px (default 4) */
  inset?: number;
}

export type SteppedMode = "corner-step" | "full-split" | "step-return";

export interface SteppedStructureOptions extends StructureBaseOptions {
  /**
   * - "corner-step": Travels along the edge, slopes inward near the end (e.g. 25%) and exits horizontally
   * - "full-split": Rises/steps deeply at splitPercent (e.g. 75%) and continues elevated without returning
   * - "step-return": Forms a recessed pocket/bay along the edge and returns smoothly
   */
  mode?: SteppedMode;
  /** Which corner/end receives the primary step */
  corner?: CornerPosition;
  /** Horizontal span of the stepped/elevated portion as % of container width (10..88) */
  splitPercent?: number;
  /**
   * Step vertical cut depth as a percentage of total container height (6..72%).
   * Keeps content proportionally safe above/below the cut instead of inflating height.
   */
  stepDepthPercent?: number;
  /** Optional legacy pixel depth fallback (only used if stepDepthPercent is omitted) */
  stepDepth?: number;
  /** Horizontal width of the angled/curved slope transition in px (0..160) */
  slopeWidth?: number;
  /** Optional explicit corner curve radius override (undefined = inherits active variant/user CSS border-radius) */
  curveRadius?: number;
  /** 0 = crisp straight chamfer slope, 0.7..1 = liquid smooth S-curve fillet on the slope */
  slopeCurve?: number;
  /** Optional JSX content positioned inside the carved external space left by the step */
  notchContent?: ReactNode;
}

export type TabTickShape = "raised-tab" | "corner-tick" | "skew-tab";

export interface TabTickStructureOptions extends StructureBaseOptions {
  /** Corner where the raised tab or tick sits */
  position?: CornerPosition;
  /** Visual style of the raised header tab or corner tick */
  shape?: TabTickShape;
  /** Width of the raised tab/tick as % of container width (18..82, default 42) */
  tabWidthPercent?: number;
  /** Vertical rise height of the tab above the recessed deck in px (12..84, default 32) */
  tabHeight?: number;
  /** Horizontal run of the curved/angled transition between tab and deck in px (default 28) */
  shoulderSlope?: number;
  /** Optional explicit corner radius override (undefined = inherits active variant/user CSS border-radius) */
  curveRadius?: number;
  /** 0 = linear bevel shoulder, 0.85 = smooth liquid S-curve bridge */
  smoothness?: number;
  /** Optional JSX rendered inside the raised tab / corner tick ear itself */
  tabContent?: ReactNode;
  /** Optional JSX rendered inside the carved open shoulder space at the opposite end of the tab edge */
  endContent?: ReactNode;
}

export interface ChamferNotchConfig {
  enabled?: boolean;
  /** Width of the notch in px (along top/bottom) or height in px (along left/right) */
  width?: number;
  /** Depth of the inward notch in px */
  depth?: number;
  /** Center position of the notch along its edge as percentage (12..88%, default 50) */
  positionPercent?: number;
  /** Smooth fillet curve radius applied to the notch vertices in px (0..22) */
  curve?: number;
  /** Angled chamfer shoulder run in px (0..32) */
  slope?: number;
}

export interface ChamferStructureOptions extends StructureBaseOptions {
  /** Horizontal offset between top and bottom edges in pixels. */
  slant?: number;
  /** Diagonal cut size in px at top-left corner */
  topLeft?: number;
  /** Diagonal cut size in px at top-right corner */
  topRight?: number;
  /** Diagonal cut size in px at bottom-right corner */
  bottomRight?: number;
  /** Diagonal cut size in px at bottom-left corner */
  bottomLeft?: number;
  /** Softness fillet radius applied on chamfer vertices in px (0..18, default 4) */
  cornerRounding?: number;
  /** Enable notches on one or multiple sides simultaneously */
  edgeNotches?: EdgeSide[];
  /** Legacy single-notch side fallback */
  edgeNotch?: "none" | EdgeSide;
  /** Default notch width in px across active notched sides (default 88) */
  notchWidth?: number;
  /** Default notch depth in px across active notched sides (default 14) */
  notchDepth?: number;
  /** Default notch center position % along each side (12..88, default 50) */
  notchPositionPercent?: number;
  /** Default curve fillet on notch corners in px (0..20, default 6) */
  notchCurve?: number;
  /** Default chamfer slope run on notch entry/exit in px (0..30, default 12) */
  notchSlope?: number;
  /** Per-side independent notch overrides (width, depth, positionPercent, curve, slope) */
  notchConfigs?: Partial<Record<EdgeSide, ChamferNotchConfig>>;
}

export type WaveStyle =
  | "sine"
  | "scallop"
  | "liquid-drip"
  | "swoop"
  | "peak"
  | "ribbon";

export interface WaveStructureOptions extends StructureBaseOptions {
  /** Which edges carry the wave/scallop contour */
  edges?: "bottom" | "top" | "top-bottom" | "all";
  /** Wave profile matching geometric and organic liquid drip silhouettes */
  style?: WaveStyle;
  /** Wave peak-to-trough amplitude in px (default 16) */
  amplitude?: number;
  /** Number of wave cycles per wavy edge (1..14, default 4) */
  waves?: number;
  /** Organic depth variance across cycles for natural liquid-drip look (0..1, default 0.45) */
  depthVariance?: number;
  /** Wave skew/asymmetry (-0.8..0.8, default 0.25) */
  asymmetry?: number;
  /** Deterministic seed for organic wave variation */
  seed?: number;
  /** Phase offset in degrees (0..360) */
  phase?: number;
  /** Optional explicit corner rounding override (undefined = inherits CSS border-radius) */
  curveRadius?: number;
  /** Animate wave phase gently */
  animate?: boolean;
  /** Cycle duration in seconds (default 6) */
  speed?: number;
}

export type ScoopCornerShape = "scoop" | "notch" | "bevel";

export interface ScoopCornerConfig {
  enabled?: boolean;
  /** Concave scoop cutout radius in px (16..110, default 58) */
  radius?: number;
  /** Inward cutout style: smooth circular scoop, rounded notch bay, or angled bevel */
  shape?: ScoopCornerShape;
  /** Outer lip fillet radius where the scoop flares smoothly back to the edge (0..32, default 14) */
  flare?: number;
  /** Optional JSX (icon, button, pill, div, text) positioned inside this scooped corner pocket */
  content?: ReactNode;
  /** Fine inset padding inside the corner child slot in px */
  contentInset?: number;
}

export interface ScoopStructureOptions extends StructureBaseOptions {
  /** Independent corner scoop configurations. If none are enabled, defaults automatically to topRight. */
  topLeft?: ScoopCornerConfig;
  topRight?: ScoopCornerConfig;
  bottomRight?: ScoopCornerConfig;
  bottomLeft?: ScoopCornerConfig;
  /** Default radius applied when a corner enables scoop without specifying radius */
  defaultRadius?: number;
  /** Default outer flare fillet in px */
  defaultFlare?: number;
  /** Default corner used when user provides no active corner config */
  defaultCorner?: CornerPosition;
}

export interface StructureOptionsMap {
  simple?: StructureBaseOptions;
  amoeba?: AmoebaStructureOptions;
  stepped?: SteppedStructureOptions;
  "tab-tick"?: TabTickStructureOptions;
  chamfer?: ChamferStructureOptions;
  wave?: WaveStructureOptions;
  scoop?: ScoopStructureOptions;
}

export type StructureOptions = StructureOptionsMap;

const BASE_STRUCTURE_DEFAULTS = {
  scale: 1,
  rimStroke: true,
  rimWidth: 1.5,
  rimColor: "",
  specularHighlight: true,
  shadowStrength: 0.45,
} as const;

export const defaultAmoebaOptions: Omit<
  Required<AmoebaStructureOptions>,
  "curveRadius" | "minHeight"
> & { minHeight?: number | string } = {
  ...BASE_STRUCTURE_DEFAULTS,
  shapeType: "organic",
  uniformAspect: false,
  lobes: 5,
  wobble: 0.16,
  pinch: 0.28,
  roundness: 0.78,
  curvature: 0.96,
  aspectBias: 0,
  seed: 17,
  phase: 24,
  animate: true,
  speed: 8,
  inset: 4,
  safePadding: 14,
};

export const defaultSteppedOptions: Omit<
  Required<SteppedStructureOptions>,
  "curveRadius" | "notchContent" | "stepDepth" | "minHeight"
> & {
  minHeight?: number | string;
  curveRadius?: number;
  stepDepth?: number;
  notchContent?: ReactNode;
} = {
  ...BASE_STRUCTURE_DEFAULTS,
  mode: "corner-step",
  corner: "bottom-left",
  splitPercent: 25,
  stepDepthPercent: 22,
  slopeWidth: 40,
  slopeCurve: 0.82,
  safePadding: 8,
};

export const defaultTabTickOptions: Omit<
  Required<TabTickStructureOptions>,
  "curveRadius" | "tabContent" | "endContent" | "minHeight"
> & {
  minHeight?: number | string;
  curveRadius?: number;
  tabContent?: ReactNode;
  endContent?: ReactNode;
} = {
  ...BASE_STRUCTURE_DEFAULTS,
  position: "top-left",
  shape: "raised-tab",
  tabWidthPercent: 42,
  tabHeight: 34,
  shoulderSlope: 30,
  smoothness: 0.85,
  safePadding: 8,
};

export const defaultChamferOptions: Omit<
  Required<ChamferStructureOptions>,
  "edgeNotch" | "minHeight"
> & { minHeight?: number | string; edgeNotch?: "none" | EdgeSide } = {
  ...BASE_STRUCTURE_DEFAULTS,
  slant: 0,
  topLeft: 28,
  topRight: 10,
  bottomRight: 28,
  bottomLeft: 10,
  cornerRounding: 4,
  edgeNotches: [],
  notchWidth: 88,
  notchDepth: 14,
  notchPositionPercent: 50,
  notchCurve: 6,
  notchSlope: 12,
  notchConfigs: {},
  safePadding: 10,
};

export const defaultWaveOptions: Omit<
  Required<WaveStructureOptions>,
  "curveRadius" | "minHeight"
> & {
  minHeight?: number | string;
  curveRadius?: number;
} = {
  ...BASE_STRUCTURE_DEFAULTS,
  edges: "bottom",
  style: "liquid-drip",
  amplitude: 16,
  waves: 4,
  depthVariance: 0.45,
  asymmetry: 0.25,
  seed: 11,
  phase: 0,
  animate: false,
  speed: 6,
  safePadding: 10,
};

export const defaultScoopOptions: Omit<Required<ScoopStructureOptions>, "minHeight"> & {
  minHeight?: number | string;
} = {
  ...BASE_STRUCTURE_DEFAULTS,
  topLeft: { enabled: false, radius: 56, shape: "scoop", flare: 14, contentInset: 4 },
  topRight: { enabled: true, radius: 56, shape: "scoop", flare: 14, contentInset: 4 },
  bottomRight: { enabled: false, radius: 56, shape: "scoop", flare: 14, contentInset: 4 },
  bottomLeft: { enabled: false, radius: 56, shape: "scoop", flare: 14, contentInset: 4 },
  defaultRadius: 56,
  defaultFlare: 14,
  defaultCorner: "top-right",
  safePadding: 10,
};

export const defaultStructureOptions = {
  amoeba: defaultAmoebaOptions,
  stepped: defaultSteppedOptions,
  "tab-tick": defaultTabTickOptions,
  chamfer: defaultChamferOptions,
  wave: defaultWaveOptions,
  scoop: defaultScoopOptions,
} as const;

export function resolveAmoebaOptions(
  opts?: AmoebaStructureOptions,
): typeof defaultAmoebaOptions {
  return { ...defaultAmoebaOptions, ...(opts ?? {}) };
}

export function resolveSteppedOptions(
  opts?: SteppedStructureOptions,
): typeof defaultSteppedOptions {
  const mode = opts?.mode ?? defaultSteppedOptions.mode;
  const fallbackSplit =
    mode === "full-split"
      ? 75
      : mode === "step-return"
        ? 45
        : defaultSteppedOptions.splitPercent;
  const fallbackDepthPercent =
    mode === "full-split" ? 42 : mode === "step-return" ? 20 : 22;
  return {
    ...defaultSteppedOptions,
    splitPercent: fallbackSplit,
    stepDepthPercent: fallbackDepthPercent,
    ...(opts ?? {}),
  };
}

export function resolveTabTickOptions(
  opts?: TabTickStructureOptions,
): typeof defaultTabTickOptions {
  return { ...defaultTabTickOptions, ...(opts ?? {}) };
}

export function resolveChamferOptions(
  opts?: ChamferStructureOptions,
): typeof defaultChamferOptions {
  const merged = { ...defaultChamferOptions, ...(opts ?? {}) };
  if (
    (!merged.edgeNotches || merged.edgeNotches.length === 0) &&
    merged.edgeNotch &&
    merged.edgeNotch !== "none"
  ) {
    merged.edgeNotches = [merged.edgeNotch];
  }
  return merged;
}

export function resolveWaveOptions(
  opts?: WaveStructureOptions,
): typeof defaultWaveOptions {
  return { ...defaultWaveOptions, ...(opts ?? {}) };
}

export interface ResolvedScoopCorner {
  enabled: boolean;
  radius: number;
  shape: ScoopCornerShape;
  flare: number;
  content?: ReactNode;
  contentInset: number;
}

export interface ResolvedScoopOptions extends Required<Omit<ScoopStructureOptions, "topLeft" | "topRight" | "bottomRight" | "bottomLeft" | "minHeight">> {
  minHeight?: number | string;
  topLeft: ResolvedScoopCorner;
  topRight: ResolvedScoopCorner;
  bottomRight: ResolvedScoopCorner;
  bottomLeft: ResolvedScoopCorner;
}

export function resolveScoopOptions(
  opts?: ScoopStructureOptions,
): ResolvedScoopOptions {
  const defaultRadius = opts?.defaultRadius ?? defaultScoopOptions.defaultRadius;
  const defaultFlare = opts?.defaultFlare ?? defaultScoopOptions.defaultFlare;
  const defaultCorner = opts?.defaultCorner ?? defaultScoopOptions.defaultCorner;

  const hasExplicitCorner =
    opts?.topLeft !== undefined ||
    opts?.topRight !== undefined ||
    opts?.bottomRight !== undefined ||
    opts?.bottomLeft !== undefined;

  const anyExplicitlyEnabled =
    Boolean(opts?.topLeft?.enabled) ||
    Boolean(opts?.topRight?.enabled) ||
    Boolean(opts?.bottomRight?.enabled) ||
    Boolean(opts?.bottomLeft?.enabled);

  const shouldEnableDefault = !hasExplicitCorner || !anyExplicitlyEnabled;

  const resolveCorner = (
    cfg: ScoopCornerConfig | undefined,
    cornerKey: CornerPosition,
  ): ResolvedScoopCorner => ({
    enabled:
      cfg?.enabled ??
      (shouldEnableDefault ? cornerKey === defaultCorner : false),
    radius: cfg?.radius ?? defaultRadius,
    shape: cfg?.shape ?? "scoop",
    flare: cfg?.flare ?? defaultFlare,
    content: cfg?.content,
    contentInset: cfg?.contentInset ?? 4,
  });

  return {
    ...defaultScoopOptions,
    ...(opts ?? {}),
    defaultRadius,
    defaultFlare,
    defaultCorner,
    topLeft: resolveCorner(opts?.topLeft, "top-left"),
    topRight: resolveCorner(opts?.topRight, "top-right"),
    bottomRight: resolveCorner(opts?.bottomRight, "bottom-right"),
    bottomLeft: resolveCorner(opts?.bottomLeft, "bottom-left"),
  };
}
