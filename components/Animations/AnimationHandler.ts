
import {
  AnimationDefaults,
  AnimationKeyframes,
} from "./CentralAnimations";

import type {
  AnimationInput,
  AnimationType,
  ScrollOptions,
  LoopOptions,
  AnimationLayerDefinition,
  AnimationLayers,
  AnimationLayerOverride,
  ParticleOptions,
} from "./CentralAnimations";

export interface FinalAnimationEffect {
  type: AnimationType | "custom";

  duration: number;
  delay: number;
  easing: string;

  keyframes?: Keyframe[];
  layers?: AnimationLayers;

  scroll: Required<ScrollOptions>;
  loop: Required<LoopOptions>;

  particles?: Required<
    Pick<
      ParticleOptions,
      | "enabled"
      | "preset"
      | "position"
      | "direction"
      | "density"
      | "size"
      | "speed"
      | "color"
      | "opacity"
      | "delay"
    >
  > &
    Pick<ParticleOptions, "duration" | "lifetime">;
}

export interface FinalAnimations {
  effects: FinalAnimationEffect[];
  totalDuration: number;
  scrollDuration: number;
}

function getIterations(
  effect: Pick<FinalAnimationEffect, "loop" | "scroll">,
): number {
  if (!effect.loop.enabled) return 1;

  if (effect.loop.iterations === "infinite") {
    return effect.scroll.enabled ? 1 : Infinity;
  }

  return Math.max(1, effect.loop.iterations);
}

function getActiveDuration(
  effect: Pick<FinalAnimationEffect, "duration" | "loop" | "scroll">,
): number {
  const iterations = getIterations(effect);

  return iterations === Infinity
    ? effect.duration
    : effect.duration * iterations;
}

function mergeLayer(
  preset?: AnimationLayerDefinition,
  custom?: AnimationLayerOverride,
): AnimationLayerDefinition | undefined {
  if (!preset && !custom) return undefined;

  if (!preset && custom) {
    if (!custom.region || !custom.keyframes?.length) {
      return undefined;
    }

    return custom as AnimationLayerDefinition;
  }

  return {
    ...preset,
    ...custom,
    initialStyle: {
      ...preset?.initialStyle,
      ...custom?.initialStyle,
    },
    keyframes: custom?.keyframes ?? preset?.keyframes,
  };
}

function mergeLayers(
  preset?: AnimationLayers,
  custom?: {
    before?: AnimationLayerOverride;
    after?: AnimationLayerOverride;
  },
): AnimationLayers | undefined {
  const before = mergeLayer(preset?.before, custom?.before);
  const after = mergeLayer(preset?.after, custom?.after);

  if (!before && !after) return undefined;

  return {
    ...(before ? { before } : {}),
    ...(after ? { after } : {}),
  };
}

function normalizeParticles(
  options?: ParticleOptions,
): FinalAnimationEffect["particles"] {
  if (!options?.enabled) return undefined;

  return {
    enabled: true,
    preset: options.preset ?? "sparkles",
    position: options.position ?? "center",
    direction: options.direction ?? "outward",
    density: Math.min(80, Math.max(1, options.density ?? 20)),
    size: options.size ?? "medium",
    speed: Math.max(0.1, options.speed ?? 1),
    color: options.color ?? "#ffffff",
    opacity: Math.min(1, Math.max(0, options.opacity ?? 0.9)),
    delay: Math.max(0, options.delay ?? 0),
    duration: options.duration,
    lifetime: options.lifetime,
  };
}

function stableSerialize(value: unknown, seen = new WeakSet<object>()): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";

  const type = typeof value;
  if (type === "number") {
    return Number.isNaN(value) ? "NaN" : String(value);
  }
  if (type === "boolean" || type === "string" || type === "bigint") {
    return JSON.stringify(value);
  }
  if (type === "function") {
    return `[fn:${(value as { name?: string }).name || "anonymous"}]`;
  }
  if (type !== "object") {
    return JSON.stringify(String(value));
  }

  const obj = value as object;
  if (seen.has(obj)) return '"[Circular]"';
  seen.add(obj);

  try {
    if (Array.isArray(obj)) {
      return `[${obj.map((item) => stableSerialize(item, seen)).join(",")}]`;
    }

    const record = obj as Record<string, unknown>;
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort();

    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${stableSerialize(record[key], seen)}`)
      .join(",")}}`;
  } finally {
    seen.delete(obj);
  }
}

export function getAnimationsSignature(animations: unknown): string {
  return stableSerialize(animations);
}

export function AnimationHandler(
  animations: AnimationInput[] = [],
): FinalAnimations {
  let nextAvailableDelay = 0;

  const effects: FinalAnimationEffect[] = animations.map(
    (animation) => {
      const isPreset = typeof animation.type === "string";

      const preset = isPreset
        ? AnimationKeyframes[animation.type as AnimationType]
        : undefined;

      const duration = Math.max(
        1,
        animation.duration ?? AnimationDefaults.duration,
      );

      const requestedDelay = Math.max(
        0,
        animation.delay ?? 0,
      );

      const delay = Math.max(
        requestedDelay,
        nextAvailableDelay,
      );

      const effect = {
        type: isPreset
          ? (animation.type as AnimationType)
          : "custom" as const,

        duration,
        delay,

        easing:
          animation.easing ??
          preset?.easing ??
          AnimationDefaults.easing,

        keyframes: isPreset
          ? (preset as { keyframes?: Keyframe[] } | undefined)?.keyframes
          : (animation as { keyframes?: Keyframe[] }).keyframes,

        layers: mergeLayers(
          (preset as { layers?: AnimationLayers } | undefined)?.layers,
          (animation as { layers?: { before?: AnimationLayerOverride; after?: AnimationLayerOverride } }).layers,
        ),

        scroll: {
          ...AnimationDefaults.scroll,
          ...animation.scroll,
        },

        loop: {
          ...AnimationDefaults.loop,
          ...animation.loop,
        },

        particles: normalizeParticles(animation.particles),
      } satisfies FinalAnimationEffect;

      const activeDuration = getActiveDuration(effect);

      nextAvailableDelay =
        delay +
        (Number.isFinite(activeDuration)
          ? activeDuration
          : duration) +
        AnimationDefaults.minimumGap;

      return effect;
    },
  );

  const totalDuration = effects.reduce(
    (maximum, effect) =>
      Math.max(
        maximum,
        effect.delay + getActiveDuration(effect),
      ),
    0,
  );

  const scrollEffects = effects.filter(
    (effect) => effect.scroll.enabled && !effect.scroll.once,
  );

  const scrollDuration = scrollEffects.reduce(
    (maximum, effect) =>
      Math.max(
        maximum,
        effect.delay + getActiveDuration(effect),
      ),
    0,
  );

  return {
    effects,
    totalDuration,
    scrollDuration,
  };
}
