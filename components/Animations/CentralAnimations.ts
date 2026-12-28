
import type { CSSProperties } from "react";
import { AnimationKeyframes } from "./AnimationKeyframes";

export type AnimationType = keyof typeof AnimationKeyframes;

export interface ScrollOptions {
  enabled?: boolean;
  threshold?: number;
  rootMargin?: string;
  start?: number;
  end?: number;
  reverse?: boolean;
  once?: boolean;
}

export interface LoopOptions {
  enabled?: boolean;
  iterations?: number | "infinite";
}

export type AnimationLayerRegion =
  | "full"
  | "left-half"
  | "right-half"
  | "top-half"
  | "bottom-half"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface AnimationLayerStaticStyle extends CSSProperties {
  opacity?: number;
  filter?: string;
  transform?: string;
  background?: string;
}

export interface AnimationLayerDefinition {
  region?: AnimationLayerRegion;
  content?: string;
  background?: string;
  transformOrigin?: string;
  zIndex?: number;
  initialStyle?: AnimationLayerStaticStyle;
  keyframes?: Keyframe[];
}

export interface AnimationLayers {
  before?: AnimationLayerDefinition;
  after?: AnimationLayerDefinition;
}

export type AnimationLayerOverride = Partial<
  Omit<AnimationLayerDefinition, "initialStyle">
> & {
  initialStyle?: Partial<AnimationLayerStaticStyle>;
};

export interface AnimationLayersOverride {
  before?: AnimationLayerOverride;
  after?: AnimationLayerOverride;
}

export type ParticlePreset =
  | "sparkles"
  | "dust"
  | "glow"
  | "bubbles"
  | "dots"
  | "stars"
  | "streaks"
  | "confetti"
  | "geometric";

export type ParticlePosition =
  | "center"
  | "before"
  | "after"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "corners"
  | "random";

export type ParticleDirection =
  | "inward"
  | "outward"
  | "up"
  | "down"
  | "left"
  | "right"
  | "random";

export type ParticleSize = "small" | "medium" | "large";

export interface ParticleOptions {
  enabled?: boolean;
  preset?: ParticlePreset;
  position?: ParticlePosition;
  direction?: ParticleDirection;
  density?: number;
  size?: ParticleSize;
  speed?: number;
  color?: string;
  opacity?: number;
  delay?: number;
  duration?: number;
  lifetime?: number;
}

export interface AnimationPresetDefinition {
  easing: string;
  keyframes?: Keyframe[];
  layers?: AnimationLayers;
}

export interface AnimationEffectOptions {
  duration?: number;
  delay?: number;
  easing?: string;
  scroll?: ScrollOptions;
  loop?: LoopOptions;
  layers?: AnimationLayersOverride;
  particles?: ParticleOptions;
}

export interface PresetAnimation extends AnimationEffectOptions {
  type: AnimationType;
  keyframes?: never;
}

export interface CustomAnimation extends AnimationEffectOptions {
  type?: never;
  keyframes: Keyframe[];
}

export type AnimationInput = PresetAnimation | CustomAnimation;
export type CentralAnimations = AnimationInput[];

export const AnimationDefaults = {
  duration: 1600,
  delay: 0,
  easing: "power2.out",
  minimumGap: 300,

  scroll: {
    enabled: false,
    threshold: 0.1,
    rootMargin: "0px",
    start: 0,
    end: 1,
    reverse: true,
    once: false,
  } satisfies Required<ScrollOptions>,

  loop: {
    enabled: false,
    iterations: 1,
  } satisfies Required<LoopOptions>,
};

export { AnimationKeyframes };
