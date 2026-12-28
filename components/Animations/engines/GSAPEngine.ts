
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { FinalAnimationEffect } from "../AnimationHandler";

gsap.registerPlugin(ScrollTrigger);

export interface GSAPEngineOptions {
  element: HTMLElement;
  content: HTMLElement;
  effects: FinalAnimationEffect[];
  onEnter: () => void;
}

type LayerName = "before" | "after";

interface AnimationHandle {
  timeline: gsap.core.Timeline;
  trigger: ScrollTrigger;
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function normalizeEase(easing: string) {
  const map: Record<string, string> = {
    linear: "none",
    ease: "power1.inOut",
    "ease-in": "power1.in",
    "ease-out": "power1.out",
    "ease-in-out": "power1.inOut",
  };

  return map[easing] ?? easing;
}

function getIterations(effect: FinalAnimationEffect) {
  if (!effect.loop.enabled) return 1;

  if (effect.loop.iterations === "infinite") {
    return effect.scroll.enabled ? 1 : -1;
  }

  return Math.max(1, effect.loop.iterations);
}

/* =========================================================
   DURATION CALCULATIONS
========================================================= */

export function getParticleTiming(effect: FinalAnimationEffect) {
  const options = effect.particles;

  if (!options?.enabled) {
    return {
      delay: 0,
      emissionDuration: 0,
      lifetime: 0,
      totalDuration: 0,
    };
  }

  const delay = Math.max(0, options.delay ?? 0);

  const emissionDuration = Math.max(
    0,
    options.duration ?? effect.duration,
  );

  const lifetime = Math.max(
    50,
    options.lifetime ?? 1000,
  );

  return {
    delay,
    emissionDuration,
    lifetime,

    // Last particle starts near the end of emission window.
    totalDuration:
      delay +
      emissionDuration +
      lifetime,
  };
}

export function getParticleCycleCount(
  emissionDurationSeconds: number,
  firstCycleOffsetSeconds: number,
  lifetimeSeconds: number,
): number {
  if (
    emissionDurationSeconds <= firstCycleOffsetSeconds ||
    lifetimeSeconds <= 0
  ) {
    return 0;
  }

  return Math.ceil(
    (emissionDurationSeconds - firstCycleOffsetSeconds) / lifetimeSeconds,
  );
}

function getActiveDuration(effect: FinalAnimationEffect) {
  const iterations = getIterations(effect);
  const particleTiming = getParticleTiming(effect);

  const cycleDuration = Math.max(
    effect.duration,
    particleTiming.totalDuration,
  );

  return iterations === -1
    ? cycleDuration
    : cycleDuration * iterations;
}

/* =========================================================
   ELEMENT HELPERS
========================================================= */

function getLayerElement(
  element: HTMLElement,
  name: LayerName,
) {
  return element.querySelector<HTMLElement>(
    `[data-animation-layer="${name}"]`,
  );
}

function getParticleElements(
  element: HTMLElement,
  effectIndex: number,
) {
  return Array.from(
    element.querySelectorAll<HTMLElement>(
      `[data-animation-particle-group="${effectIndex}"] .animation-particle`,
    ),
  );
}

/* =========================================================
   KEYFRAME CONVERSION
========================================================= */

function getGsapKeyframes(keyframes: Keyframe[]) {
  const result: Record<string, Record<string, unknown>> = {};

  keyframes.forEach((frame, index) => {
    const offset =
      typeof frame.offset === "number"
        ? frame.offset
        : keyframes.length <= 1
          ? 1
          : index / (keyframes.length - 1);

    const values: Record<string, unknown> = {};

    Object.entries(frame).forEach(([key, value]) => {
      if (
        key === "offset" ||
        key === "easing" ||
        key === "composite"
      ) {
        return;
      }

      values[key] = value;
    });

    if (frame.easing) {
      values.ease = normalizeEase(frame.easing);
    }

    result[`${offset * 100}%`] = values;
  });

  return result;
}

/* =========================================================
   PARTICLE MOVEMENT
========================================================= */

function getParticleMovement(
  effect: FinalAnimationEffect,
  index: number,
) {
  const options = effect.particles;

  const direction = options?.direction ?? "outward";
  const speed = Math.max(0, options?.speed ?? 1);

  const distance = (35 + (index % 5) * 13) * speed;
  const angle = index * 2.399963;

  const randomX = Math.cos(angle) * distance;
  const randomY = Math.sin(angle) * distance;

  switch (direction) {
    case "inward":
      return {
        x: -randomX,
        y: -randomY,
      };

    case "up":
      return {
        x: randomX * 0.25,
        y: -distance * 2,
      };

    case "down":
      return {
        x: randomX * 0.25,
        y: distance * 2,
      };

    case "left":
      return {
        x: -distance * 2,
        y: randomY * 0.25,
      };

    case "right":
      return {
        x: distance * 2,
        y: randomY * 0.25,
      };

    case "random":
    case "outward":
    default:
      return {
        x: randomX,
        y: randomY,
      };
  }
}

/* =========================================================
   PARTICLE TIMELINE
========================================================= */

export function addParticleAnimations(
  timeline: gsap.core.Timeline,
  element: HTMLElement,
  effect: FinalAnimationEffect,
  effectIndex: number,
) {
  const options = effect.particles;

  if (!options?.enabled) return;

  const particles = getParticleElements(
    element,
    effectIndex,
  );

  if (!particles.length) return;

  const timing = getParticleTiming(effect);

  const emissionDuration = timing.emissionDuration / 1000;
  const particleDelay = timing.delay / 1000;
  const lifetime = timing.lifetime / 1000;

  const targetOpacity = clamp(
    options.opacity ?? 0.8,
    0,
    1,
  );

  particles.forEach((particle, index) => {
    const movement = getParticleMovement(effect, index);

    // Spread particle starts across the emission duration.
    const stagger =
      particles.length > 1
        ? (emissionDuration * index) / particles.length
        : 0;

    const startAt = particleDelay + stagger;
    const cycleCount = getParticleCycleCount(
      emissionDuration,
      stagger,
      lifetime,
    );

    if (cycleCount === 0) return;

    // Each particle has its own lifetime.
    const fadeInDuration = lifetime * 0.2;
    const movementDuration = lifetime * 0.55;
    const fadeOutDuration = lifetime * 0.25;

    const particleTimeline = gsap.timeline({
      repeat: cycleCount - 1,
    });

    particleTimeline.fromTo(
      particle,
      {
        x: 0,
        y: 0,
        opacity: 0,
        scale: 0.2,
        rotation: 0,
      },
      {
        x: movement.x,
        y: movement.y,
        opacity: targetOpacity,
        scale: 1,
        rotation: index % 2 === 0 ? 90 : -90,

        duration:
          fadeInDuration + movementDuration,

        ease: "power2.out",
        immediateRender: false,
      },
      0,
    );

    // Fade out after the particle's lifetime movement.
    particleTimeline.to(
      particle,
      {
        opacity: 0,
        scale: 0.2,
        duration: fadeOutDuration,
        ease: "power1.in",
      },
      fadeInDuration + movementDuration,
    );

    timeline.add(particleTimeline, startAt);
  });
}

/* =========================================================
   EFFECT TIMELINE
========================================================= */

function createEffectTimeline(
  element: HTMLElement,
  content: HTMLElement,
  effect: FinalAnimationEffect,
  effectIndex: number,
  includeDelay = false,
) {
  const iterations = getIterations(effect);

  const timeline = gsap.timeline({
    paused: true,
    delay: includeDelay ? effect.delay / 1000 : 0,
    repeat: iterations === -1 ? -1 : iterations - 1,
  });

  const duration = effect.duration / 1000;
  const ease = normalizeEase(effect.easing);

  // Main content animation
  if (effect.keyframes?.length) {
    timeline.to(
      content,
      {
        keyframes: getGsapKeyframes(effect.keyframes),
        duration,
        ease,
      },
      0,
    );
  }

  // Before layer animation
  const before = effect.layers?.before;

  if (before?.keyframes?.length) {
    const target = getLayerElement(element, "before");

    if (target) {
      timeline.to(
        target,
        {
          keyframes: getGsapKeyframes(before.keyframes),
          duration,
          ease,
        },
        0,
      );
    }
  }

  // After layer animation
  const after = effect.layers?.after;

  if (after?.keyframes?.length) {
    const target = getLayerElement(element, "after");

    if (target) {
      timeline.to(
        target,
        {
          keyframes: getGsapKeyframes(after.keyframes),
          duration,
          ease,
        },
        0,
      );
    }
  }

  // Particle animations
  addParticleAnimations(
    timeline,
    element,
    effect,
    effectIndex,
  );

  return timeline;
}

/* =========================================================
   INITIAL LAYER STYLES
========================================================= */

function applyLayerInitialStyles(
  element: HTMLElement,
  effect: FinalAnimationEffect,
) {
  (["before", "after"] as LayerName[]).forEach((name) => {
    const layer = effect.layers?.[name];

    if (!layer) return;

    const target = getLayerElement(element, name);

    if (!target) return;

    gsap.set(target, {
      ...layer.initialStyle,

      background:
        layer.initialStyle?.background ??
        layer.background ??
        "#111827",

      transformOrigin:
        layer.transformOrigin ?? "center",
    });
  });
}

/* =========================================================
   ANIMATION CHECK
========================================================= */

function hasAnimation(effect: FinalAnimationEffect) {
  return Boolean(
    effect.keyframes?.length ||
    effect.layers?.before?.keyframes?.length ||
    effect.layers?.after?.keyframes?.length ||
    effect.particles?.enabled,
  );
}

/* =========================================================
   NORMAL VIEWPORT ANIMATION
========================================================= */

function setupNormalAnimation(
  element: HTMLElement,
  content: HTMLElement,
  effect: FinalAnimationEffect,
  effectIndex: number,
  onEnter: () => void,
): AnimationHandle {
  const once = effect.scroll.once;

  const timeline = createEffectTimeline(
    element,
    content,
    effect,
    effectIndex,
    true,
  );

  const trigger = ScrollTrigger.create({
    trigger: element,
    start: "top 95%",
    once,

    onEnter: () => {
      onEnter();

      if (once) {
        timeline.play();
      } else {
        timeline.restart();
      }
    },

    onEnterBack: () => {
      if (once) return;

      onEnter();
      timeline.restart();
    },

    onLeave: () => {
      if (!once) timeline.pause(0);
    },

    onLeaveBack: () => {
      if (!once) timeline.pause(0);
    },
  });

  return { timeline, trigger };
}

/* =========================================================
   SCROLL ONCE ANIMATION
========================================================= */

function setupOnceScrollAnimation(
  element: HTMLElement,
  content: HTMLElement,
  effect: FinalAnimationEffect,
  effectIndex: number,
  onEnter: () => void,
): AnimationHandle {
  const timeline = createEffectTimeline(
    element,
    content,
    effect,
    effectIndex,
    true,
  );

  const trigger = ScrollTrigger.create({
    trigger: element,
    start: "top 95%",
    once: true,

    onEnter: () => {
      onEnter();
      timeline.play();
    },
  });

  return { timeline, trigger };
}

/* =========================================================
   SCROLL SCRUB ANIMATION
========================================================= */

function setupScrubAnimation(
  element: HTMLElement,
  content: HTMLElement,
  effect: FinalAnimationEffect,
  effectIndex: number,
  scrollDuration: number,
  onEnter: () => void,
): AnimationHandle {
  const timeline = createEffectTimeline(
    element,
    content,
    effect,
    effectIndex,
  );

  let maximumProgress = 0;

  const start = effect.scroll.start;
  const end = Math.max(
    effect.scroll.end,
    start + 0.001,
  );

  const activeDuration = getActiveDuration(effect);

  const trigger = ScrollTrigger.create({
    trigger: element,
    start: "top bottom",
    end: "bottom top",

    onEnter,
    onEnterBack: onEnter,

    onUpdate: (self) => {
      onEnter();

      let progress = clamp(
        (self.progress - start) / (end - start),
      );

      if (!effect.scroll.reverse) {
        maximumProgress = Math.max(
          maximumProgress,
          progress,
        );

        progress = maximumProgress;
      }

      const globalTime = progress * scrollDuration;
      const effectTime = globalTime - effect.delay;

      const effectProgress = clamp(
        effectTime / Math.max(activeDuration, 1),
      );

      timeline.totalProgress(effectProgress);
    },
  });

  return { timeline, trigger };
}

/* =========================================================
   MAIN ENGINE
========================================================= */

export function createGSAPAnimations({
  element,
  content,
  effects,
  onEnter,
}: GSAPEngineOptions) {
  const timelines: gsap.core.Timeline[] = [];
  const triggers: ScrollTrigger[] = [];

  // Total duration for all scrub animations.
  const scrollDuration = Math.max(
    effects
      .filter(
        (effect) =>
          effect.scroll.enabled &&
          !effect.scroll.once,
      )
      .reduce(
        (maximum, effect) =>
          Math.max(
            maximum,
            effect.delay + getActiveDuration(effect),
          ),
        0,
      ),
    1,
  );

  effects.forEach((effect, index) => {
    if (!hasAnimation(effect)) return;

    applyLayerInitialStyles(element, effect);

    let result: AnimationHandle;

    if (!effect.scroll.enabled) {
      result = setupNormalAnimation(
        element,
        content,
        effect,
        index,
        onEnter,
      );
    } else if (effect.scroll.once) {
      result = setupOnceScrollAnimation(
        element,
        content,
        effect,
        index,
        onEnter,
      );
    } else {
      result = setupScrubAnimation(
        element,
        content,
        effect,
        index,
        scrollDuration,
        onEnter,
      );
    }

    timelines.push(result.timeline);
    triggers.push(result.trigger);
  });

  ScrollTrigger.refresh();

  return {
    timelines,
    triggers,

    destroy() {
      triggers.forEach((trigger) => trigger.kill());
      timelines.forEach((timeline) => timeline.kill());

      gsap.killTweensOf(content);

      const before = getLayerElement(element, "before");
      const after = getLayerElement(element, "after");

      if (before) gsap.killTweensOf(before);
      if (after) gsap.killTweensOf(after);

      element
        .querySelectorAll<HTMLElement>(".animation-particle")
        .forEach((particle) => {
          gsap.killTweensOf(particle);
        });
    },
  };
}
