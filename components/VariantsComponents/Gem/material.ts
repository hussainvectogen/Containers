export const materials = {
  crystal: {
    colors: ["#394054", "#779bc8", "#c1e7ff", "#faffff"],
    glow: "#8ccaff",
    density: 1.03,
    power: 0.7,
  },
  emerald: {
    colors: ["#001a16", "#00503b", "#00bd73", "#86ffce"],
    glow: "#00ef88",
    density: 0.45,
    power: 1,
  },
  obsidian: {
    colors: ["#050411", "#181428", "#50486b", "#e4dfff"],
    glow: "#9045ff",
    density: 0.65,
    power: 0.75,
  },
  rose: {
    colors: ["#822955", "#da699b", "#ffaccd", "#fff0f3"],
    glow: "#ff78ad",
    density: 1.25,
    power: 1,
  },
};

export type GemVariant = keyof typeof materials;
export interface GemOptions {
  borderWidth?: number;
  depth?: number;
  transparent?: boolean;
  fillOpacity?: number;
  lighting?: boolean;
  lightIntensity?: number;
  lightAngle?: number;
  mouseTracking?: boolean;
  reflections?: boolean;
  glow?: boolean;
  glowColor?: string;
  glowIntensity?: number;
  facetDensity?: number;
}

export function gemSettings(key: string, options: GemOptions = {}) {
  if (!Object.prototype.hasOwnProperty.call(materials, key)) return null;
  const variant = key as GemVariant;
  const m = materials[variant];
  const limit = (
    value: number | undefined,
    fallback: number,
    max: number,
    min = 0,
  ) =>
    Number.isFinite(value) ? Math.max(min, Math.min(max, value!)) : fallback;
  return {
    variant,
    colors: m.colors,
    width: limit(options.borderWidth, 16, 48, 1),
    depth: limit(options.depth, 8, 24),
    fill: limit(options.fillOpacity, options.transparent === false ? 1 : 0, 1),
    light: options.lighting === false ? 0 : limit(options.lightIntensity, 1, 2),
    angle: (limit(options.lightAngle, 225, 360) * Math.PI) / 180,
    track: options.mouseTracking !== false,
    reflections: options.reflections !== false,
    glow: options.glow === false ? 0 : limit(options.glowIntensity, m.power, 2),
    color: options.glowColor || m.glow,
    density: limit(options.facetDensity, m.density, 3, 0.2),
  };
}
export type GemSettings = NonNullable<ReturnType<typeof gemSettings>>;

