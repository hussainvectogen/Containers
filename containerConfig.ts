import { varientsStylesList } from "./components/Styles/VarientsStyles";
import { AnimationDefaults, AnimationKeyframes } from "./components/Animations/CentralAnimations";
import { defaultGlassSettings } from "./components/VariantsComponents/LiquidGlass/config/defaults";
import { defaultStructureOptions } from "./libs/StructuresOptions";
import { Sizes } from "./libs/Sizes";

export type ConfigInputType =
  | "select"
  | "pills"
  | "number"
  | "slider"
  | "boolean"
  | "color"
  | "text"
  | "css-size"
  | "string-array"
  | "react-node"
  | "object"
  | "array";

export type ConfigValueType =
  | "string"
  | "number"
  | "boolean"
  | "enum"
  | "string[]"
  | "ReactNode"
  | "Keyframe[]"
  | "object"
  | "array";

export interface ConfigFieldSchema {
  inputType: ConfigInputType;
  valueType: ConfigValueType;
  description: string;
  default?: unknown;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: readonly (string | number)[];
  supportsThemed?: boolean;
  fields?: Record<string, ConfigFieldSchema>;
  itemFields?: Record<string, ConfigFieldSchema>;
}

const SIZE_TOKENS = Object.keys(Sizes);
const CORNER_POSITIONS = ["top-left", "top-right", "bottom-left", "bottom-right"] as const;
const EDGE_SIDES = ["top", "bottom", "left", "right"] as const;

const cssSizeField = (
  description: string,
  opts: { default?: unknown; min?: number; max?: number; step?: number; unit?: string } = {},
): ConfigFieldSchema => ({
  inputType: "css-size",
  valueType: "string",
  description: `${description} Accepts number (px), CSS length, or size token (${SIZE_TOKENS.join(", ")}).`,
  options: SIZE_TOKENS,
  ...opts,
});

const colorField = (description: string, defaultVal?: string): ConfigFieldSchema => ({
  inputType: "color",
  valueType: "string",
  description,
  ...(defaultVal !== undefined ? { default: defaultVal } : {}),
});

const boolField = (description: string, defaultVal = false): ConfigFieldSchema => ({
  inputType: "boolean",
  valueType: "boolean",
  description,
  default: defaultVal,
});

const sliderField = (
  description: string,
  min: number,
  max: number,
  step: number,
  defaultVal?: number,
  unit?: string,
): ConfigFieldSchema => ({
  inputType: "slider",
  valueType: "number",
  description,
  min,
  max,
  step,
  ...(defaultVal !== undefined ? { default: defaultVal } : {}),
  ...(unit ? { unit } : {}),
});

const STYLE_BOX_VISUAL_FIELDS: Record<string, ConfigFieldSchema> = {
  background: { inputType: "text", valueType: "string", description: "CSS background color, gradient, or shorthand." },
  border: { inputType: "text", valueType: "string", description: "CSS border shorthand." },
  boxShadow: { inputType: "text", valueType: "string", description: "CSS box-shadow value." },
  overflow: {
    inputType: "select",
    valueType: "enum",
    options: ["visible", "hidden", "clip", "scroll", "auto"],
    description: "CSS overflow behavior.",
  },
  opacity: sliderField("Element opacity multiplier.", 0, 1, 0.01, 1),
};

const COMMON_STRUCTURE_CONTOUR_FIELDS: Record<string, ConfigFieldSchema> = {
  scale: sliderField("Scales the visual container shell around unscaled 1:1 children.", 0.5, 2.5, 0.05, 1, "x"),
  minHeight: cssSizeField("Minimum container height kept stable regardless of cutout depth %.", { min: 100, max: 900, step: 10, unit: "px" }),
  rimStroke: boolField("Draw crisp SVG border stroke hugging the exact structure contour.", true),
  rimWidth: sliderField("Contour border thickness.", 0.5, 8, 0.1, 1.5, "px"),
  rimColor: colorField("Optional custom contour stroke color (empty = theme/variant default).", ""),
  specularHighlight: boolField("Add subtle directional specular highlight rim along the shape edge.", true),
  shadowStrength: sliderField("Shape-following outer drop-shadow intensity.", 0, 1.5, 0.05, 0.45),
  safePadding: cssSizeField("Extra inner safety clearance so children never touch cuts/curves.", { min: 0, max: 64, step: 2, default: 10, unit: "px" }),
};

const PSEUDO_VISUAL_FIELDS: Record<string, ConfigFieldSchema> = {
  background: { inputType: "text", valueType: "string", description: "CSS background value for pseudo-element." },
  colors: { inputType: "string-array", valueType: "string[]", description: "Conic gradient color stops (auto-closes loop)." },
  gradientAngle: sliderField("Starting angle for conic gradient stops.", 0, 360, 5, 0, "deg"),
  border: { inputType: "text", valueType: "string", description: "CSS border shorthand." },
  borderColor: colorField("Border color override."),
  borderRadius: cssSizeField("Pseudo-element corner radius."),
  inset: cssSizeField("Pseudo-element inset offset (controls border ring thickness on ::after).", { min: 0, max: 24, step: 1, unit: "px" }),
  shadow: { inputType: "text", valueType: "string", description: "Alias for boxShadow." },
  boxShadow: { inputType: "text", valueType: "string", description: "CSS box-shadow value." },
  opacity: sliderField("Pseudo-element opacity.", 0, 1, 0.05, 1),
  filter: { inputType: "text", valueType: "string", description: "CSS filter value (e.g. blur(8px))." },
  transform: { inputType: "text", valueType: "string", description: "CSS transform value." },
  transition: { inputType: "text", valueType: "string", description: "CSS transition timing." },
  animation: { inputType: "text", valueType: "string", description: "CSS animation shorthand." },
  animationDuration: { inputType: "text", valueType: "string", description: "Duration as seconds/ms number or CSS duration string." },
  animationPlayState: { inputType: "pills", valueType: "enum", options: ["running", "paused"], description: "Controls animation playback." },
};

const PSEUDO_ELEMENT_SCHEMA: ConfigFieldSchema = {
  inputType: "object",
  valueType: "object",
  description: "Scoped styling and animation overrides for ::before or ::after pseudo-elements.",
  fields: {
    enabled: boolField("Toggle pseudo-element visibility (`false` emits display: none).", true),
    content: { inputType: "text", valueType: "string", description: "CSS content string.", default: "" },
    zIndex: sliderField("Stacking order inside isolated container.", -30, 30, 1),
    animationDirection: {
      inputType: "select",
      valueType: "enum",
      options: ["normal", "reverse", "alternate", "alternate-reverse"],
      description: "Animation playback direction.",
    },
    animationTimingFunction: { inputType: "text", valueType: "string", description: "CSS easing curve." },
    ...PSEUDO_VISUAL_FIELDS,
    hover: {
      inputType: "object",
      valueType: "object",
      description: "Overrides applied when parent container is hovered.",
      fields: PSEUDO_VISUAL_FIELDS,
    },
  },
};

const SCOOP_CORNER_SCHEMA: ConfigFieldSchema = {
  inputType: "object",
  valueType: "object",
  description: "Per-corner concave scoop cutout settings and optional embedded slot child.",
  fields: {
    enabled: boolField("Enable concave scoop cutout at this corner.", false),
    radius: sliderField("Depth/radius of the inward corner cutout.", 12, 120, 2, 56, "px"),
    shape: {
      inputType: "pills",
      valueType: "enum",
      options: ["scoop", "notch", "bevel"],
      default: "scoop",
      description: "Cutout profile: circular concave scoop, rounded notch bay, or diagonal bevel.",
    },
    flare: sliderField("Outer lip fillet radius where cutout meets straight edges.", 0, 30, 1, 14, "px"),
    content: { inputType: "react-node", valueType: "ReactNode", description: "Any icon, button, badge, div, or text rendered inside this scooped pocket." },
    contentInset: sliderField("Fine padding inset inside the corner child slot.", 0, 24, 1, 4, "px"),
  },
};

const CHAMFER_SIDE_NOTCH_SCHEMA: ConfigFieldSchema = {
  inputType: "object",
  valueType: "object",
  description: "Independent edge notch override for a single side.",
  fields: {
    enabled: boolField("Enable inward notch on this side.", false),
    width: sliderField("Notch width along the edge.", 20, 300, 4, 88, "px"),
    depth: sliderField("Inward notch depth.", 4, 80, 1, 14, "px"),
    positionPercent: sliderField("Notch center position % along this edge.", 10, 90, 1, 50, "%"),
    curve: sliderField("Vertex fillet curve radius.", 0, 22, 1, 6, "px"),
    slope: sliderField("Angled entry/exit chamfer slope run.", 2, 48, 1, 12, "px"),
  },
};

const ANIMATION_LAYER_OVERRIDE_SCHEMA: ConfigFieldSchema = {
  inputType: "object",
  valueType: "object",
  description: "Overrides for ::before or ::after animation layer.",
  fields: {
    region: {
      inputType: "select",
      valueType: "enum",
      options: ["full", "left-half", "right-half", "top-half", "bottom-half", "top-left", "top-right", "bottom-left", "bottom-right"],
      description: "Overlay region covered by the layer.",
    },
    content: { inputType: "text", valueType: "string", description: "Layer pseudo content." },
    background: { inputType: "text", valueType: "string", description: "CSS background for layer." },
    transformOrigin: { inputType: "text", valueType: "string", description: "Transform origin point." },
    zIndex: sliderField("Layer stacking index.", -10, 30, 1),
    keyframes: { inputType: "array", valueType: "Keyframe[]", description: "Custom Web Animations API keyframes array." },
  },
};

/**
 * Complete single-file configuration specification for `<Container {...props} />`.
 * Every prop, nested object, allowed input type, default value, enum option, and min/max bound
 * is defined cleanly for documentation, config builders, or validation UIs.
 */
export const CONTAINER_CONFIG_SPEC = {
  children: {
    inputType: "react-node",
    valueType: "ReactNode",
    description: "Main content rendered inside the container.",
  },

  structure: {
    inputType: "select",
    valueType: "enum",
    options: ["simple", "amoeba", "stepped", "tab-tick", "chamfer", "wave", "scoop"],
    default: "simple",
    description: "Container geometric shell architecture.",
  },

  variant: {
    inputType: "select",
    valueType: "enum",
    options: Object.keys(varientsStylesList),
    default: "soft-ui-8",
    description: "Visual style preset across Gem (crystal, emerald, obsidian, rose), Soft UI (1-40), Liquid Glass (1-40), Neomorphism (1-10), Minimal Clean (1-10), Plasma (1-10), Neon Cyber (1-10), and Claymorphism (1-10).",
  },

  theme: {
    inputType: "pills",
    valueType: "enum",
    options: ["light", "dark"],
    default: "light",
    description: "Active color scheme applied to variant styles and themed option objects.",
  },

  isThemeToggle: boolField(
    "Enables `{ both, light, dark }` themed object resolution on `containerStyle`, `innerStyle`, and `variantOptions`.",
    false,
  ),

  scale: sliderField(
    "Visual scale multiplier for the container box while keeping children crisp at 1:1 natural scale.",
    0.5,
    2.5,
    0.05,
    1,
    "x",
  ),

  className: {
    inputType: "text",
    valueType: "string",
    default: "",
    description: "Additional Tailwind or custom CSS classes applied to the structure root.",
  },

  isLoading: boolField(
    "Forces loading skeleton state while preserving future content height and structure shape.",
    false,
  ),

  defaultLoadingTime: sliderField(
    "Minimum loading shimmer duration when variant switches.",
    0,
    10000,
    50,
    1000,
    "ms",
  ),

  LoadingTemplate: {
    inputType: "react-node",
    valueType: "ReactNode",
    description: "Custom React node replacing the built-in Loading skeleton.",
  },

  containerStyle: {
    inputType: "object",
    valueType: "object",
    supportsThemed: true,
    description: "Outer wrapper layout & spacing styles (`OuterStyle` or `{ both, light, dark }`).",
    fields: {
      width: cssSizeField("Outer wrapper width.", { default: "100%" }),
      height: cssSizeField("Outer wrapper height.", { default: "auto" }),
      minWidth: cssSizeField("Minimum outer width."),
      minHeight: cssSizeField("Minimum outer height."),
      maxWidth: cssSizeField("Maximum outer width."),
      maxHeight: cssSizeField("Maximum outer height."),
      margin: cssSizeField("Outer margin.", { default: "0px" }),
      marginTop: cssSizeField("Outer top margin.", { default: "16px" }),
      marginRight: cssSizeField("Outer right margin."),
      marginBottom: cssSizeField("Outer bottom margin.", { default: "16px" }),
      marginLeft: cssSizeField("Outer left margin."),
      border: { inputType: "text", valueType: "string", description: "Outer border shorthand." },
      borderRadius: cssSizeField("Outer wrapper border radius."),
      overflow: STYLE_BOX_VISUAL_FIELDS.overflow,
      opacity: STYLE_BOX_VISUAL_FIELDS.opacity,
    },
  },

  innerStyle: {
    inputType: "object",
    valueType: "object",
    supportsThemed: true,
    description: "Inner surface styling (`InnerStyle` or `{ both, light, dark }`).",
    fields: {
      display: {
        inputType: "select",
        valueType: "enum",
        options: ["block", "flex", "inline-flex", "grid", "inline-block"],
        description: "Inner layout display mode.",
      },
      flexDirection: {
        inputType: "select",
        valueType: "enum",
        options: ["row", "column", "row-reverse", "column-reverse"],
        description: "Flex main axis direction.",
      },
      alignItems: {
        inputType: "select",
        valueType: "enum",
        options: ["stretch", "flex-start", "center", "flex-end", "baseline"],
        description: "Cross-axis alignment.",
      },
      justifyContent: {
        inputType: "select",
        valueType: "enum",
        options: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"],
        description: "Main-axis alignment.",
      },
      ...STYLE_BOX_VISUAL_FIELDS,
      width: cssSizeField("Inner surface width.", { default: "100%" }),
      height: cssSizeField("Inner surface height."),
      minHeight: cssSizeField("Minimum inner height.", { min: 80, max: 1000, step: 10, unit: "px" }),
      maxWidth: cssSizeField("Maximum inner width."),
      padding: cssSizeField("All-sides inner padding."),
      paddingTop: cssSizeField("Top inner padding."),
      paddingRight: cssSizeField("Right inner padding."),
      paddingBottom: cssSizeField("Bottom inner padding."),
      paddingLeft: cssSizeField("Left inner padding."),
      gap: cssSizeField("Flex/grid child gap."),
      borderRadius: cssSizeField("Custom corner radius (automatically inherited by shaped structures)."),
    },
  },

  variantOptions: {
    inputType: "object",
    valueType: "object",
    supportsThemed: true,
    description: "Scoped CSS overrides for glows, hovers, pseudo-elements (`::before`/`::after`), and plasma rings (`VariantOptions` or `{ both, light, dark }`).",
    fields: {
      gem: {
        inputType: "object",
        valueType: "object",
        description: "Faceted 2D canvas gem frame settings for `crystal`, `emerald`, `obsidian`, and `rose` variants.",
        fields: {
          borderWidth: sliderField("Inward beveled gem rim width.", 1, 48, 1, 16, "px"),
          depth: sliderField("Facet bevel depth shading.", 0, 24, 1, 8, "px"),
          transparent: boolField("Keep center transparent unless `fillOpacity` is explicitly set.", true),
          fillOpacity: sliderField("Explicit interior fill opacity (defaults to 0 when transparent, 1 otherwise).", 0, 1, 0.05, 0),
          lighting: boolField("Enable directional lighting across bevel facets.", true),
          lightIntensity: sliderField("Directional specular highlight strength.", 0, 2, 0.05, 1),
          lightAngle: sliderField("Resting light direction angle.", 0, 360, 1, 225, "deg"),
          mouseTracking: boolField("Track pointer angle dynamically for live lighting highlights.", true),
          reflections: boolField("Render specular corner glints and internal facet reflections.", true),
          glow: boolField("Enable outer contour bloom glow.", true),
          glowColor: colorField("Glow tint override (defaults by variant: crystal #8ccaff, emerald #00ef88, obsidian #9045ff, rose #ff78ad)."),
          glowIntensity: sliderField("Contour glow intensity (variant defaults: crystal 0.7, emerald 1, obsidian 0.75, rose 1).", 0, 2, 0.05, 1),
          facetDensity: sliderField("Subdivision cut density (variant defaults: crystal 1.2, emerald 0.45, obsidian 0.8, rose 1.4).", 0.2, 3, 0.05, 1.2),
        },
      },
      className: { inputType: "text", valueType: "string", description: "Extra scoped utility classes." },
      background: { inputType: "text", valueType: "string", description: "Root background override." },
      color: colorField("Text color override."),
      border: { inputType: "text", valueType: "string", description: "Root border shorthand." },
      borderColor: colorField("Root border color."),
      borderWidth: cssSizeField("Border width.", { min: 0, max: 16, step: 1, unit: "px" }),
      borderRadius: cssSizeField("Root border radius override.", { min: 0, max: 64, step: 2, unit: "px" }),
      padding: cssSizeField("Root padding override.", { min: 0, max: 64, step: 2, unit: "px" }),
      shadow: { inputType: "text", valueType: "string", description: "Alias for boxShadow." },
      boxShadow: { inputType: "text", valueType: "string", description: "CSS box-shadow value." },
      opacity: sliderField("Root opacity.", 0, 1, 0.05, 1),
      filter: { inputType: "text", valueType: "string", description: "CSS filter value." },
      backdropFilter: { inputType: "text", valueType: "string", description: "CSS backdrop-filter value." },
      transform: { inputType: "text", valueType: "string", description: "Resting CSS transform." },
      transition: { inputType: "text", valueType: "string", description: "CSS transition value." },
      glow: {
        inputType: "object",
        valueType: "object",
        description: "Ambient radial glow & hover glow intensification.",
        fields: {
          color: colorField("Base glow color."),
          hoverColor: colorField("Glow color on hover."),
          size: cssSizeField("Glow blur radius.", { min: 0, max: 100, step: 2, default: 24, unit: "px" }),
          hoverSize: cssSizeField("Glow blur radius on hover.", { min: 0, max: 120, step: 2, unit: "px" }),
          spread: cssSizeField("Glow spread distance.", { min: -20, max: 40, step: 1, default: 0, unit: "px" }),
          hoverSpread: cssSizeField("Glow spread on hover.", { min: -20, max: 40, step: 1, unit: "px" }),
          inset: boolField("Render glow as inset box-shadow.", false),
        },
      },
      hover: {
        inputType: "object",
        valueType: "object",
        description: "Root container hover physics & appearance.",
        fields: {
          background: { inputType: "text", valueType: "string", description: "Background on hover." },
          color: colorField("Text color on hover."),
          border: { inputType: "text", valueType: "string", description: "Border shorthand on hover." },
          borderColor: colorField("Border color on hover."),
          shadow: { inputType: "text", valueType: "string", description: "Box-shadow alias on hover." },
          boxShadow: { inputType: "text", valueType: "string", description: "Box-shadow on hover." },
          transform: { inputType: "text", valueType: "string", description: "Explicit transform on hover." },
          lift: cssSizeField("Vertical upward hover lift (number translates Y negatively).", { min: -24, max: 24, step: 1, unit: "px" }),
          scale: sliderField("Hover scale multiplier.", 0.8, 1.25, 0.01, 1),
          opacity: sliderField("Hover opacity.", 0, 1, 0.05),
          filter: { inputType: "text", valueType: "string", description: "CSS filter on hover." },
          transition: { inputType: "text", valueType: "string", description: "Hover transition string." },
        },
      },
      active: {
        inputType: "object",
        valueType: "object",
        description: "Pressed `:active` state feedback.",
        fields: {
          background: { inputType: "text", valueType: "string", description: "Active background." },
          color: colorField("Active text color."),
          borderColor: colorField("Active border color."),
          shadow: { inputType: "text", valueType: "string", description: "Active shadow alias." },
          boxShadow: { inputType: "text", valueType: "string", description: "Active box-shadow." },
          transform: { inputType: "text", valueType: "string", description: "Active CSS transform." },
          scale: sliderField("Active press squash scale.", 0.85, 1.1, 0.01, 0.98),
          opacity: sliderField("Active opacity.", 0, 1, 0.05),
        },
      },
      before: PSEUDO_ELEMENT_SCHEMA,
      after: PSEUDO_ELEMENT_SCHEMA,
      animation: {
        inputType: "object",
        valueType: "object",
        description: "Controls CSS keyframe animation on `before`, `after`, or `container`.",
        fields: {
          enabled: boolField("Set `false` to disable animations (`animation: none`).", true),
          target: { inputType: "pills", valueType: "enum", options: ["before", "after", "container"], default: "before", description: "Target element selector." },
          name: { inputType: "text", valueType: "string", description: "CSS @keyframes animation name." },
          duration: { inputType: "text", valueType: "string", description: "Cycle duration (s or ms)." },
          hoverDuration: { inputType: "text", valueType: "string", description: "Cycle duration while hovered." },
          direction: { inputType: "select", valueType: "enum", options: ["normal", "reverse", "alternate", "alternate-reverse"], description: "Playback direction." },
          timingFunction: { inputType: "text", valueType: "string", description: "Easing function." },
          iterationCount: { inputType: "text", valueType: "string", description: "Number of cycles or 'infinite'." },
          delay: { inputType: "text", valueType: "string", description: "Start delay." },
          playState: { inputType: "pills", valueType: "enum", options: ["running", "paused"], description: "Animation play state." },
          pauseOnHover: boolField("Pause animation while hovered.", false),
        },
      },
      plasma: {
        inputType: "object",
        valueType: "object",
        description: "High-level conic border ring builder (auto-compiles to `::before`, `::after`, & glow).",
        fields: {
          colors: { inputType: "string-array", valueType: "string[]", description: "Rotating conic ring color stops." },
          hoverColors: { inputType: "string-array", valueType: "string[]", description: "Conic ring color stops on hover." },
          gradientAngle: sliderField("Initial conic ring angle.", 0, 360, 5, 0, "deg"),
          borderWidth: cssSizeField("Animated plasma border thickness.", { min: 1, max: 12, step: 0.5, default: 2, unit: "px" }),
          borderRadius: cssSizeField("Inner cutout corner radius.", { min: 0, max: 48, step: 1, unit: "px" }),
          speed: { inputType: "text", valueType: "string", description: "Rotation period (e.g. `5s` or number).", default: "5s" },
          hoverSpeed: { inputType: "text", valueType: "string", description: "Rotation period on hover." },
          direction: { inputType: "pills", valueType: "enum", options: ["normal", "reverse"], default: "normal", description: "Spin direction." },
          pauseOnHover: boolField("Pause plasma spin on hover.", false),
          innerBackground: { inputType: "text", valueType: "string", description: "Background fill of inner surface (`::after`)." },
          hoverInnerBackground: { inputType: "text", valueType: "string", description: "Inner background on hover." },
          innerShadow: { inputType: "text", valueType: "string", description: "Inset shadow of inner surface." },
          hoverInnerShadow: { inputType: "text", valueType: "string", description: "Inner inset shadow on hover." },
          glowColor: colorField("Outer plasma glow color."),
          hoverGlowColor: colorField("Outer plasma glow color on hover."),
          glowSize: cssSizeField("Outer plasma glow blur.", { min: 0, max: 80, step: 2, unit: "px" }),
          hoverGlowSize: cssSizeField("Hover plasma glow blur.", { min: 0, max: 100, step: 2, unit: "px" }),
        },
      },
    },
  },

  structureOptions: {
    inputType: "object",
    valueType: "object",
    description: "Per-structure geometry, curves, slot children, and contour border options.",
    fields: {
      simple: {
        inputType: "object",
        valueType: "object",
        description: "Base options for the classic rectangular `SimpleContainer`.",
        fields: {
          scale: COMMON_STRUCTURE_CONTOUR_FIELDS.scale,
          minHeight: COMMON_STRUCTURE_CONTOUR_FIELDS.minHeight,
        },
      },
      amoeba: {
        inputType: "object",
        valueType: "object",
        description: "Organic blobs, stars, circles, ovals, clouds, and fluid morphing contours.",
        fields: {
          ...COMMON_STRUCTURE_CONTOUR_FIELDS,
          shapeType: {
            inputType: "select",
            valueType: "enum",
            options: ["organic", "circle", "oval", "squoval", "kidney", "peanut", "teardrop", "starfish", "star", "cloud", "splat"],
            default: defaultStructureOptions.amoeba.shapeType,
            description: "Shape archetype (organic blob, symmetrical star, circle, cloud, etc.).",
          },
          uniformAspect: boolField("Preserve 1:1 symmetric proportions (recommended for circle/star).", false),
          lobes: sliderField("Number of lobes, star points, or cloud domes.", 2, 20, 1, defaultStructureOptions.amoeba.lobes),
          wobble: sliderField("Radial organic asymmetry factor.", 0, 0.48, 0.01, defaultStructureOptions.amoeba.wobble),
          pinch: sliderField("Inner valley / waist pinch depth (controls star pointiness & peanut waist).", 0, 0.72, 0.02, defaultStructureOptions.amoeba.pinch),
          roundness: sliderField("Tip and valley smoothing roundness (0 = sharp polygon star).", 0, 1, 0.02, defaultStructureOptions.amoeba.roundness),
          curvature: sliderField("Catmull-Rom spline handle tension.", 0.3, 1.35, 0.02, defaultStructureOptions.amoeba.curvature),
          aspectBias: sliderField("Diagonal/axial organic stretch bias.", -0.35, 0.35, 0.02, defaultStructureOptions.amoeba.aspectBias),
          seed: sliderField("Deterministic pseudo-random seed.", 1, 999, 1, defaultStructureOptions.amoeba.seed),
          phase: sliderField("Initial rotational phase offset.", 0, 360, 5, defaultStructureOptions.amoeba.phase, "deg"),
          animate: boolField("Continuously morph lobes smoothly.", defaultStructureOptions.amoeba.animate),
          speed: sliderField("Full morph cycle duration.", 1, 30, 0.5, defaultStructureOptions.amoeba.speed, "s"),
          inset: sliderField("Perimeter inward margin inside bounding box.", 0, 40, 1, defaultStructureOptions.amoeba.inset, "px"),
        },
      },
      stepped: {
        inputType: "object",
        valueType: "object",
        description: "Sloped corner cutouts, 75% non-returning terraces, and pocket bays with an external cutout slot.",
        fields: {
          ...COMMON_STRUCTURE_CONTOUR_FIELDS,
          mode: {
            inputType: "pills",
            valueType: "enum",
            options: ["corner-step", "full-split", "step-return"],
            default: defaultStructureOptions.stepped.mode,
            description: "Step geometry mode.",
          },
          corner: {
            inputType: "pills",
            valueType: "enum",
            options: CORNER_POSITIONS,
            default: defaultStructureOptions.stepped.corner,
            description: "Target corner receiving the step.",
          },
          splitPercent: sliderField("Horizontal span % where the sloped step transitions.", 10, 88, 1, defaultStructureOptions.stepped.splitPercent, "%"),
          stepDepthPercent: sliderField("Cutout vertical depth as % of fixed container height.", 5, 74, 1, defaultStructureOptions.stepped.stepDepthPercent, "%"),
          stepDepth: sliderField("Legacy pixel depth fallback (only used if stepDepthPercent is omitted).", 10, 400, 2, undefined, "px"),
          slopeWidth: sliderField("Horizontal run length of the sloped transition.", 0, 160, 2, defaultStructureOptions.stepped.slopeWidth, "px"),
          curveRadius: sliderField("Explicit corner radius override (undefined inherits variant/custom CSS radius).", 0, 48, 1, undefined, "px"),
          slopeCurve: sliderField("0 = crisp straight bevel slope, 1 = liquid S-curve fillet.", 0, 1, 0.02, defaultStructureOptions.stepped.slopeCurve),
          notchContent: { inputType: "react-node", valueType: "ReactNode", description: "Interactive JSX placed directly inside the open stepped cutout pocket." },
        },
      },
      "tab-tick": {
        inputType: "object",
        valueType: "object",
        description: "Raised folder tabs & corner ticks with slots inside BOTH the raised tab and carved tail space.",
        fields: {
          ...COMMON_STRUCTURE_CONTOUR_FIELDS,
          position: { inputType: "pills", valueType: "enum", options: CORNER_POSITIONS, default: defaultStructureOptions["tab-tick"].position, description: "Corner placing the raised tab or tick." },
          shape: { inputType: "pills", valueType: "enum", options: ["raised-tab", "corner-tick", "skew-tab"], default: defaultStructureOptions["tab-tick"].shape, description: "Tab silhouette style." },
          tabWidthPercent: sliderField("Width of the raised tab/tick across the edge.", 16, 82, 1, defaultStructureOptions["tab-tick"].tabWidthPercent, "%"),
          tabHeight: sliderField("Vertical height of the tab above the recessed shoulder deck.", 10, 120, 1, defaultStructureOptions["tab-tick"].tabHeight, "px"),
          shoulderSlope: sliderField("Horizontal shoulder transition width.", 4, 120, 2, defaultStructureOptions["tab-tick"].shoulderSlope, "px"),
          curveRadius: sliderField("Explicit corner radius override (undefined inherits CSS radius).", 0, 48, 1, undefined, "px"),
          smoothness: sliderField("Shoulder fillet curve smoothness.", 0, 1, 0.02, defaultStructureOptions["tab-tick"].smoothness),
          tabContent: { inputType: "react-node", valueType: "ReactNode", description: "Content rendered inside the raised tab ear." },
          endContent: { inputType: "react-node", valueType: "ReactNode", description: "Interactive content rendered inside the open end-shoulder space next to the tab." },
        },
      },
      scoop: {
        inputType: "object",
        valueType: "object",
        description: "Concave `corner-shape: scoop` cutouts per corner with child slots inside each pocket (defaults to `topRight` if no corner is enabled).",
        fields: {
          ...COMMON_STRUCTURE_CONTOUR_FIELDS,
          topLeft: SCOOP_CORNER_SCHEMA,
          topRight: SCOOP_CORNER_SCHEMA,
          bottomRight: SCOOP_CORNER_SCHEMA,
          bottomLeft: SCOOP_CORNER_SCHEMA,
          defaultRadius: sliderField("Default cutout radius when enabled without explicit radius.", 12, 120, 2, defaultStructureOptions.scoop.defaultRadius, "px"),
          defaultFlare: sliderField("Default outer lip flare radius.", 0, 30, 1, defaultStructureOptions.scoop.defaultFlare, "px"),
          defaultCorner: { inputType: "pills", valueType: "enum", options: CORNER_POSITIONS, default: defaultStructureOptions.scoop.defaultCorner, description: "Fallback corner activated when user omits corner flags." },
        },
      },
      chamfer: {
        inputType: "object",
        valueType: "object",
        description: "Multi-corner beveled cuts with multi-side positioned & curved HUD edge notches.",
        fields: {
          ...COMMON_STRUCTURE_CONTOUR_FIELDS,
          slant: sliderField("Horizontal offset between top and bottom.", 0, 120, 1, 0, "px"),
          topLeft: sliderField("Top-left chamfer cut.", 0, 120, 2, defaultStructureOptions.chamfer.topLeft, "px"),
          topRight: sliderField("Top-right chamfer cut.", 0, 120, 2, defaultStructureOptions.chamfer.topRight, "px"),
          bottomRight: sliderField("Bottom-right chamfer cut.", 0, 120, 2, defaultStructureOptions.chamfer.bottomRight, "px"),
          bottomLeft: sliderField("Bottom-left chamfer cut.", 0, 120, 2, defaultStructureOptions.chamfer.bottomLeft, "px"),
          cornerRounding: sliderField("Vertex fillet softness on chamfer corners.", 0, 18, 1, defaultStructureOptions.chamfer.cornerRounding, "px"),
          edgeNotches: { inputType: "select", valueType: "string[]", options: EDGE_SIDES, default: [], description: "Array of sides to carve inward HUD notches on (`top`, `bottom`, `left`, `right`)." },
          edgeNotch: { inputType: "select", valueType: "enum", options: ["none", ...EDGE_SIDES], description: "Legacy single-side notch fallback." },
          notchWidth: sliderField("Default notch width.", 20, 300, 4, defaultStructureOptions.chamfer.notchWidth, "px"),
          notchDepth: sliderField("Default notch depth.", 4, 80, 1, defaultStructureOptions.chamfer.notchDepth, "px"),
          notchPositionPercent: sliderField("Notch center position along edge.", 10, 90, 1, defaultStructureOptions.chamfer.notchPositionPercent, "%"),
          notchCurve: sliderField("Notch vertex curve fillet.", 0, 22, 1, defaultStructureOptions.chamfer.notchCurve, "px"),
          notchSlope: sliderField("Angled notch entry/exit slope run.", 2, 48, 1, defaultStructureOptions.chamfer.notchSlope, "px"),
          notchConfigs: {
            inputType: "object",
            valueType: "object",
            description: "Independent per-side notch overrides keyed by `top | bottom | left | right`.",
            fields: {
              top: CHAMFER_SIDE_NOTCH_SCHEMA,
              bottom: CHAMFER_SIDE_NOTCH_SCHEMA,
              left: CHAMFER_SIDE_NOTCH_SCHEMA,
              right: CHAMFER_SIDE_NOTCH_SCHEMA,
            },
          },
        },
      },
      wave: {
        inputType: "object",
        valueType: "object",
        description: "Smooth Bezier sinusoidal, scallop, liquid-drip, swoop, peak, and ribbon wave edges.",
        fields: {
          ...COMMON_STRUCTURE_CONTOUR_FIELDS,
          edges: { inputType: "pills", valueType: "enum", options: ["bottom", "top", "top-bottom", "all"], default: defaultStructureOptions.wave.edges, description: "Edges receiving wave contour." },
          style: { inputType: "select", valueType: "enum", options: ["sine", "scallop", "liquid-drip", "swoop", "peak", "ribbon"], default: defaultStructureOptions.wave.style, description: "Wave waveform style." },
          amplitude: sliderField("Peak-to-trough wave depth.", 2, 48, 1, defaultStructureOptions.wave.amplitude, "px"),
          waves: sliderField("Number of wave cycles per edge.", 1, 14, 1, defaultStructureOptions.wave.waves),
          depthVariance: sliderField("Organic height variation across cycles (liquid-drip).", 0, 1, 0.05, defaultStructureOptions.wave.depthVariance),
          asymmetry: sliderField("Waveform horizontal skew.", -0.8, 0.8, 0.05, defaultStructureOptions.wave.asymmetry),
          seed: sliderField("Deterministic organic variation seed.", 1, 999, 1, defaultStructureOptions.wave.seed),
          phase: sliderField("Initial wave phase offset.", 0, 360, 5, defaultStructureOptions.wave.phase, "deg"),
          curveRadius: sliderField("Corner radius on flat non-wavy corners (undefined inherits CSS radius).", 0, 48, 1, undefined, "px"),
          animate: boolField("Animate wave phase smoothly.", defaultStructureOptions.wave.animate),
          speed: sliderField("Wave animation cycle speed.", 1, 30, 0.5, defaultStructureOptions.wave.speed, "s"),
        },
      },
    },
  },

  liquidGlassSettings: {
    inputType: "object",
    valueType: "object",
    description: "Complete optical refraction, lighting, volumetric fog, 3D beveled edge, and center 3D depth controls for `liquid-glass-*` variants.",
    fields: {
      glass: {
        inputType: "object",
        valueType: "object",
        description: "Core optical refraction displacement & backdrop appearance.",
        fields: {
          refraction: sliderField("Lens displacement intensity.", 0, 500, 1, defaultGlassSettings.glass.refraction),
          bezel: sliderField("Optical rim refraction band width.", 0, 60, 1, defaultGlassSettings.glass.bezel, "px"),
          dispersion: sliderField("Chromatic RGB prism dispersion.", 0, 20, 0.5, defaultGlassSettings.glass.dispersion),
          blur: sliderField("Backdrop frost blur.", 0, 24, 0.2, defaultGlassSettings.glass.blur, "px"),
          distortion: sliderField("Surface warp strength.", 0, 100, 1, defaultGlassSettings.glass.distortion),
          scale: sliderField("Center lens zoom / shrink magnification.", -100, 100, 1, defaultGlassSettings.glass.scale),
          transparency: sliderField("Glass background clarity (0 = opaque white haze, 1 = pure clear).", 0, 1, 0.01, defaultGlassSettings.glass.transparency),
          brightness: sliderField("Backdrop brightness filter.", 0.4, 2, 0.02, defaultGlassSettings.glass.brightness),
          contrast: sliderField("Backdrop contrast filter.", 0.4, 2, 0.02, defaultGlassSettings.glass.contrast),
          saturation: sliderField("Backdrop color saturation.", 0, 2.5, 0.05, defaultGlassSettings.glass.saturation),
        },
      },
      lighting: {
        inputType: "object",
        valueType: "object",
        description: "Directional sunlight surface sheen & children-mirror reflection.",
        fields: {
          enabled: boolField("Enable lighting & reflection layer.", defaultGlassSettings.lighting.enabled),
          direction: sliderField("Light source incident angle.", 0, 360, 5, defaultGlassSettings.lighting.direction, "deg"),
          intensity: sliderField("Master lighting strength.", 0, 2, 0.05, defaultGlassSettings.lighting.intensity),
          color: colorField("Light highlight tint color.", defaultGlassSettings.lighting.color),
          mode: {
            inputType: "pills",
            valueType: "enum",
            options: ["all", "surface", "reflection"],
            default: "all",
            description: "Render surface edge glint, children reflection, or both.",
          },
          star: boolField("Optional starburst glint accent on light impact point.", false),
          reflection: {
            inputType: "object",
            valueType: "object",
            description: "Directional internal mirror reflection of container children.",
            fields: {
              intensity: sliderField("Reflection opacity strength.", 0, 2, 0.05, defaultGlassSettings.lighting.reflection.intensity),
              distance: sliderField("Offset distance along light vector.", 0, 60, 1, defaultGlassSettings.lighting.reflection.distance, "px"),
              blur: sliderField("Reflection softness blur.", 0, 40, 0.5, defaultGlassSettings.lighting.reflection.blur, "px"),
              spread: sliderField("Reflection expansion spread.", 0, 20, 0.5, defaultGlassSettings.lighting.reflection.spread, "px"),
            },
          },
        },
      },
      fog: {
        inputType: "object",
        valueType: "object",
        description: "Volumetric drifting internal fog / mist layer.",
        fields: {
          enabled: boolField("Enable drifting volumetric fog.", defaultGlassSettings.fog.enabled),
          intensity: sliderField("Internal fog mass contrast.", 0, 1, 0.02, defaultGlassSettings.fog.intensity),
          opacity: sliderField("Master fog veil transparency.", 0, 1, 0.01, defaultGlassSettings.fog.opacity),
          blur: sliderField("Optical background haze blur.", 0, 60, 0.5, defaultGlassSettings.fog.blur, "px"),
          color: colorField("Fog tint color.", defaultGlassSettings.fog.color),
          motion: sliderField("Drift amplitude / speed factor.", 0, 1, 0.05, defaultGlassSettings.fog.motion),
          shadow: {
            inputType: "object",
            valueType: "object",
            description: "Internal self-shadowing beneath drifting fog plumes.",
            fields: {
              enabled: boolField("Enable fog internal shadow.", defaultGlassSettings.fog.shadow.enabled),
              intensity: sliderField("Fog shadow opacity strength.", 0, 1, 0.02, defaultGlassSettings.fog.shadow.intensity),
            },
          },
        },
      },
      edge: {
        inputType: "object",
        valueType: "object",
        description: "3D chamfered inner bevel, optical refraction gasket, and physical outer slab shadow.",
        fields: {
          enabled: boolField("Enable 3D edge bevel & shadow layer.", defaultGlassSettings.edge.enabled),
          thickness: sliderField("Inner perimeter optical thickness fade.", 0, 100, 1, defaultGlassSettings.edge.thickness, "px"),
          intensity: sliderField("Master edge opacity multiplier.", 0, 2, 0.05, defaultGlassSettings.edge.intensity),
          softness: sliderField("Edge feathering softness.", 0, 1, 0.02, defaultGlassSettings.edge.softness),
          color: colorField("Feathered edge tint.", defaultGlassSettings.edge.color),
          highlightColor: colorField("Bevel highlight tint.", defaultGlassSettings.edge.highlightColor),
          shadowColor: colorField("Bevel & gasket shadow tint.", defaultGlassSettings.edge.shadowColor),
          innerFade: sliderField("Inner body fade transition.", 0, 1, 0.02, defaultGlassSettings.edge.innerFade),
          lightAngle: sliderField("Directional light angle for bevel rim.", 0, 360, 5, defaultGlassSettings.edge.lightAngle, "deg"),
          highlight: {
            inputType: "object",
            valueType: "object",
            description: "Broad edge catchlight highlight.",
            fields: {
              enabled: boolField("Enable catchlight highlight.", defaultGlassSettings.edge.highlight.enabled),
              intensity: sliderField("Catchlight highlight intensity.", 0, 1, 0.02, defaultGlassSettings.edge.highlight.intensity),
            },
          },
          bevel: {
            inputType: "object",
            valueType: "object",
            description: "Chamfered inner bevel rim settings.",
            fields: {
              enabled: boolField("Enable inner bevel rim.", defaultGlassSettings.edge.bevel.enabled),
              width: sliderField("Chamfered bevel width.", 0, 16, 0.2, defaultGlassSettings.edge.bevel.width, "px"),
              highlightStrength: sliderField("Light-facing bevel strength.", 0, 2, 0.05, defaultGlassSettings.edge.bevel.highlightStrength),
              shadowStrength: sliderField("Opposite-side recessed bevel shade.", 0, 2, 0.05, defaultGlassSettings.edge.bevel.shadowStrength),
              refractionDarkness: sliderField("Dark optical hairline gasket inside bevel.", 0, 1, 0.02, defaultGlassSettings.edge.bevel.refractionDarkness),
              stepSoftness: sliderField("Secondary inner bevel softness.", 0, 1, 0.02, defaultGlassSettings.edge.bevel.stepSoftness),
            },
          },
          outerShadow: {
            inputType: "object",
            valueType: "object",
            description: "Outer 3D elevation shadow & physical bottom glass slab lip.",
            fields: {
              enabled: boolField("Enable outer slab shadow.", defaultGlassSettings.edge.outerShadow.enabled),
              elevation: sliderField("Elevation drop shadow blur.", 0, 120, 2, defaultGlassSettings.edge.outerShadow.elevation, "px"),
              distance: sliderField("Vertical shadow offset distance.", -40, 80, 1, defaultGlassSettings.edge.outerShadow.distance, "px"),
              slabThickness: sliderField("Physical bottom glass slab thickness.", 0, 16, 0.5, defaultGlassSettings.edge.outerShadow.slabThickness, "px"),
              opacity: sliderField("Outer shadow opacity.", 0, 1, 0.02, defaultGlassSettings.edge.outerShadow.opacity),
              color: colorField("Outer shadow color.", defaultGlassSettings.edge.outerShadow.color),
            },
          },
        },
      },
      depth: {
        inputType: "object",
        valueType: "object",
        description: "Center 3D pane volume: dome curvature, cavity AO, caustics, and diagonal sheen.",
        fields: {
          enabled: boolField("Enable center 3D depth system.", defaultGlassSettings.depth.enabled),
          intensity: sliderField("Master depth multiplier.", 0, 2, 0.05, defaultGlassSettings.depth.intensity),
          tintColor: colorField("Internal glass body tint.", defaultGlassSettings.depth.tintColor),
          tintOpacity: sliderField("Body tint opacity.", 0, 1, 0.01, defaultGlassSettings.depth.tintOpacity),
          lightAngle: sliderField("Directional light override for depth volume.", 0, 360, 5, 315, "deg"),
          dome: {
            inputType: "object",
            valueType: "object",
            description: "Center convex/concave 3D lens shading.",
            fields: {
              enabled: boolField("Enable center dome curvature.", defaultGlassSettings.depth.dome.enabled),
              curvature: { inputType: "pills", valueType: "enum", options: ["convex", "concave"], default: defaultGlassSettings.depth.dome.curvature, description: "Convex outward lens vs concave dished lens." },
              intensity: sliderField("Dome highlight intensity.", 0, 2, 0.05, defaultGlassSettings.depth.dome.intensity),
              spread: sliderField("Dome spread radius across center pane.", 0.2, 1.5, 0.05, defaultGlassSettings.depth.dome.spread),
              highlightColor: colorField("Dome apex highlight tint.", defaultGlassSettings.depth.dome.highlightColor),
            },
          },
          cavity: {
            inputType: "object",
            valueType: "object",
            description: "Inner recessed perimeter ambient occlusion.",
            fields: {
              enabled: boolField("Enable cavity AO.", defaultGlassSettings.depth.cavity.enabled),
              intensity: sliderField("Cavity AO strength.", 0, 1, 0.02, defaultGlassSettings.depth.cavity.intensity),
              reach: sliderField("Inward reach across pane.", 0.1, 1, 0.02, defaultGlassSettings.depth.cavity.reach),
              color: colorField("Cavity tint color.", defaultGlassSettings.depth.cavity.color),
            },
          },
          caustic: {
            inputType: "object",
            valueType: "object",
            description: "Sub-surface refracted light pool.",
            fields: {
              enabled: boolField("Enable caustic light pool.", defaultGlassSettings.depth.caustic.enabled),
              intensity: sliderField("Caustic glow intensity.", 0, 2, 0.05, defaultGlassSettings.depth.caustic.intensity),
              color: colorField("Caustic color.", defaultGlassSettings.depth.caustic.color),
              spread: sliderField("Caustic pool spread.", 0.2, 1.5, 0.05, defaultGlassSettings.depth.caustic.spread),
            },
          },
          sheen: {
            inputType: "object",
            valueType: "object",
            description: "Diagonal optical specular glass band.",
            fields: {
              enabled: boolField("Enable diagonal sheen band.", defaultGlassSettings.depth.sheen.enabled),
              intensity: sliderField("Sheen intensity.", 0, 1, 0.02, defaultGlassSettings.depth.sheen.intensity),
              angle: sliderField("Diagonal sheen angle.", 0, 360, 1, defaultGlassSettings.depth.sheen.angle, "deg"),
              width: sliderField("Sheen band width / softness.", 0.05, 0.8, 0.01, defaultGlassSettings.depth.sheen.width),
              color: colorField("Sheen tint.", defaultGlassSettings.depth.sheen.color),
            },
          },
        },
      },
      light: { inputType: "text", valueType: "string", description: "Light theme Tailwind classes stored on preset." },
      dark: { inputType: "text", valueType: "string", description: "Dark theme Tailwind classes stored on preset." },
      both: { inputType: "text", valueType: "string", description: "Theme-independent Tailwind classes stored on preset." },
    },
  },

  animations: {
    inputType: "array",
    valueType: "array",
    default: [],
    description: "Ordered list of preset or custom GSAP animations (with scroll, loop, layer & particle support).",
    itemFields: {
      type: {
        inputType: "select",
        valueType: "enum",
        options: Object.keys(AnimationKeyframes),
        description: "Built-in animation preset key (mutually exclusive with `keyframes`).",
      },
      keyframes: {
        inputType: "array",
        valueType: "Keyframe[]",
        description: "Custom Web Animations keyframes array (used when `type` is omitted).",
      },
      duration: sliderField("Effect duration.", 50, 10000, 50, AnimationDefaults.duration, "ms"),
      delay: sliderField("Initial start delay.", 0, 5000, 50, AnimationDefaults.delay, "ms"),
      easing: { inputType: "text", valueType: "string", default: AnimationDefaults.easing, description: "GSAP easing curve string." },
      loop: {
        inputType: "object",
        valueType: "object",
        description: "Repeat & infinite loop controls.",
        fields: {
          enabled: boolField("Enable repeating.", AnimationDefaults.loop.enabled),
          iterations: { inputType: "text", valueType: "number", default: AnimationDefaults.loop.iterations, min: 1, max: 100, description: "Repeat count or 'infinite'." },
        },
      },
      scroll: {
        inputType: "object",
        valueType: "object",
        description: "Viewport / scroll-triggered animation playback.",
        fields: {
          enabled: boolField("Enable scroll trigger.", AnimationDefaults.scroll.enabled),
          threshold: sliderField("Intersection threshold.", 0, 1, 0.05, AnimationDefaults.scroll.threshold),
          rootMargin: { inputType: "text", valueType: "string", default: AnimationDefaults.scroll.rootMargin, description: "IntersectionObserver rootMargin." },
          start: sliderField("Normalized scroll progress start.", 0, 1, 0.05, AnimationDefaults.scroll.start),
          end: sliderField("Normalized scroll progress end.", 0, 1, 0.05, AnimationDefaults.scroll.end),
          reverse: boolField("Reverse when scrolling back up.", AnimationDefaults.scroll.reverse),
          once: boolField("Run only once.", AnimationDefaults.scroll.once),
        },
      },
      particles: {
        inputType: "object",
        valueType: "object",
        description: "Particle burst / ambient effect attached to this animation.",
        fields: {
          enabled: boolField("Enable particles.", false),
          preset: {
            inputType: "select",
            valueType: "enum",
            options: ["sparkles", "dust", "glow", "bubbles", "dots", "stars", "streaks", "confetti", "geometric"],
            default: "sparkles",
            description: "Particle visual preset.",
          },
          position: {
            inputType: "select",
            valueType: "enum",
            options: ["center", "before", "after", "top", "bottom", "left", "right", "corners", "random"],
            default: "center",
            description: "Particle emission region.",
          },
          direction: {
            inputType: "select",
            valueType: "enum",
            options: ["inward", "outward", "up", "down", "left", "right", "random"],
            default: "outward",
            description: "Particle velocity vector direction.",
          },
          density: sliderField("Number / density of particles.", 1, 100, 1, 20),
          size: { inputType: "pills", valueType: "enum", options: ["small", "medium", "large"], default: "medium", description: "Particle size category." },
          speed: sliderField("Particle travel speed factor.", 0.1, 10, 0.1, 1),
          color: colorField("Particle fill color."),
          opacity: sliderField("Particle opacity.", 0, 1, 0.05, 0.8),
          delay: sliderField("Particle start delay.", 0, 5000, 50, 0, "ms"),
          duration: sliderField("Emission duration.", 0, 10000, 100, undefined, "ms"),
          lifetime: sliderField("Individual particle lifetime.", 0, 10000, 100, undefined, "ms"),
        },
      },
      layers: {
        inputType: "object",
        valueType: "object",
        description: "Override before/after animation pseudo layers.",
        fields: {
          before: ANIMATION_LAYER_OVERRIDE_SCHEMA,
          after: ANIMATION_LAYER_OVERRIDE_SCHEMA,
        },
      },
    },
  },
} as const satisfies Record<string, ConfigFieldSchema>;

export type ContainerConfigSpec = typeof CONTAINER_CONFIG_SPEC;
