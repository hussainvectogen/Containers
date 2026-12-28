
import type { AnimationPresetDefinition } from "./CentralAnimations";

export const AnimationKeyframes = {
  // =========================
  // REVEAL ANIMATIONS
  // =========================

  reveal: {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "left-half",
        content: '',
        background: "linear-gradient(90deg, #10172F, #2547A8)",
        transformOrigin: "left center",
        zIndex: 10,
        initialStyle: {
          opacity: 1,
          transform: "scaleX(1)",
          borderRadius: "16px 0 0 16px" ,
        },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
      after: {
        region: "right-half",
        content: '',
        background: "linear-gradient(270deg, #10172F, #2547A8)",
        transformOrigin: "right center",
        zIndex: 10,
        initialStyle: {
          opacity: 1,
          transform: "scaleX(1)",
          borderRadius: "0 16px 16px 0",
        },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-center": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "left-half",
        content: '',
        background: "linear-gradient(90deg, #10172F, #2547A8)",
        transformOrigin: "left center",
        zIndex: 10,
        initialStyle: {
          opacity: 1,
          transform: "scaleX(1)",
          borderRadius: "16px 0 0 16px" ,
        },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
      after: {
        region: "right-half",
        content: '',
        background: "linear-gradient(270deg, #10172F, #2547A8)",
        transformOrigin: "right center",
        zIndex: 10,
        initialStyle: {
          opacity: 1,
          transform: "scaleX(1)",
          borderRadius: "0 16px 16px 0",
        },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-left": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "full",
        transformOrigin: "right center",
        initialStyle: {
          transform: "scaleX(1)",
          borderRadius: "16px" ,
        },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-right": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "full",
        transformOrigin: "left center",
        initialStyle: {
          transform: "scaleX(1)",
          borderRadius: "16px" ,
        },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-top": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "full",
        transformOrigin: "center bottom",
        initialStyle: {
          transform: "scaleY(1)",
          borderRadius: "16px" ,
        },
        keyframes: [
          { transform: "scaleY(1)", offset: 0 },
          { transform: "scaleY(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-bottom": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "full",
        transformOrigin: "center top",
        initialStyle: {
          transform: "scaleY(1)",
          borderRadius: "16px" ,
        },
        keyframes: [
          { transform: "scaleY(1)", offset: 0 },
          { transform: "scaleY(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-horizontal": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "left-half",
        transformOrigin: "left center",
        initialStyle: { transform: "scaleX(1)", borderRadius: "16px 0 0 16px" },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
      after: {
        region: "right-half",
        transformOrigin: "right center",
        initialStyle: { transform: "scaleX(1)", borderRadius: "0 16px 16px 0" },
        keyframes: [
          { transform: "scaleX(1)", offset: 0 },
          { transform: "scaleX(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-vertical": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "top-half",
        transformOrigin: "center top",
        initialStyle: { transform: "scaleY(1)", borderRadius: "16px 16px 0 0" },
        keyframes: [
          { transform: "scaleY(1)", offset: 0 },
          { transform: "scaleY(0)", offset: 1 },
        ],
      },
      after: {
        region: "bottom-half",
        transformOrigin: "center bottom",
        initialStyle: { transform: "scaleY(1)", borderRadius: "0 0 16px 16px" },
        keyframes: [
          { transform: "scaleY(1)", offset: 0 },
          { transform: "scaleY(0)", offset: 1 },
        ],
      },
    },
  },

  "reveal-corners": {
    easing: "power2.inOut",
    layers: {
      before: {
        region: "top-left",
        transformOrigin: "left top",
        initialStyle: { transform: "scale(1)", borderRadius: "16px 0 0 16px" },
        keyframes: [
          { scale: 1, offset: 0 },
          { scale: 0, offset: 1 },
        ],
      },
      after: {
        region: "bottom-right",
        transformOrigin: "right bottom",
        initialStyle: { transform: "scale(1)", borderRadius: "0 16px 16px 0" },
        keyframes: [
          { scale: 1, offset: 0 },
          { scale: 0, offset: 1 },
        ],
      },
    },
  },

  // =========================
  // SLIDE ANIMATIONS
  // =========================

  slide: {
    easing: "power2.out",
    keyframes: [
      { y: 30, offset: 0 },
      { y: 0, offset: 1 },
    ],
  },

  "slide-up": {
    easing: "power2.out",
    keyframes: [
      { y: 50, offset: 0 },
      { y: 0, offset: 1 },
    ],
  },

  "slide-down": {
    easing: "power2.out",
    keyframes: [
      { y: -50, offset: 0 },
      { y: 0, offset: 1 },
    ],
  },

  "slide-left": {
    easing: "power2.out",
    keyframes: [
      { x: 50, offset: 0 },
      { x: 0, offset: 1 },
    ],
  },

  "slide-right": {
    easing: "power2.out",
    keyframes: [
      { x: -50, offset: 0 },
      { x: 0, offset: 1 },
    ],
  },

  "slide-up-left": {
    easing: "power2.out",
    keyframes: [
      { x: 40, y: 40, offset: 0 },
      { x: 0, y: 0, offset: 1 },
    ],
  },

  "slide-up-right": {
    easing: "power2.out",
    keyframes: [
      { x: -40, y: 40, offset: 0 },
      { x: 0, y: 0, offset: 1 },
    ],
  },

  // =========================
  // FULL SCREEN SLIDES
  // =========================

  "slide-left-100": {
    easing: "power2.out",
    keyframes: [
      { x: "100vw", opacity: 0.7, offset: 0 },
      { x: "0vw", opacity: 1, offset: 1 },
    ],
  },

  "slide-right-100": {
    easing: "power2.out",
    keyframes: [
      { x: "-100vw", opacity: 0.7, offset: 0 },
      { x: "0vw", opacity: 1, offset: 1 },
    ],
  },

  "slide-up-100": {
    easing: "power2.out",
    keyframes: [
      { y: "100vh", opacity: 0, offset: 0 },
      { y: "0vh", opacity: 1, offset: 1 },
    ],
  },

  "slide-down-100": {
    easing: "power2.out",
    keyframes: [
      { y: "-100vh", opacity: 0, offset: 0 },
      { y: "0vh", opacity: 1, offset: 1 },
    ],
  },

  // =========================
  // FADE ANIMATIONS
  // =========================

  fade: {
    easing: "power2.out",
    keyframes: [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 1 },
    ],
  },

  "fade-up": {
    easing: "power2.out",
    keyframes: [
      { opacity: 0, y: 30, offset: 0 },
      { opacity: 1, y: 0, offset: 1 },
    ],
  },

  "fade-down": {
    easing: "power2.out",
    keyframes: [
      { opacity: 0, y: -30, offset: 0 },
      { opacity: 1, y: 0, offset: 1 },
    ],
  },

  "fade-left": {
    easing: "power2.out",
    keyframes: [
      { opacity: 0, x: 30, offset: 0 },
      { opacity: 1, x: 0, offset: 1 },
    ],
  },

  "fade-right": {
    easing: "power2.out",
    keyframes: [
      { opacity: 0, x: -30, offset: 0 },
      { opacity: 1, x: 0, offset: 1 },
    ],
  },

  // =========================
  // SCALE ANIMATIONS
  // =========================

  scale: {
    easing: "power2.out",
    keyframes: [
      { scale: 0.8, offset: 0 },
      { scale: 1, offset: 1 },
    ],
  },

  "scale-up": {
    easing: "power2.out",
    keyframes: [
      { scale: 0.5, opacity: 0, offset: 0 },
      { scale: 1, opacity: 1, offset: 1 },
    ],
  },

  "scale-down": {
    easing: "power2.out",
    keyframes: [
      { scale: 1.3, opacity: 0, offset: 0 },
      { scale: 1, opacity: 1, offset: 1 },
    ],
  },

  "scale-center": {
    easing: "power2.out",
    keyframes: [
      { scale: 0, offset: 0 },
      { scale: 1.1, offset: 0.8 },
      { scale: 1, offset: 1 },
    ],
  },

  // =========================
  // BOUNCE ANIMATIONS
  // =========================

  bounce: {
    easing: "power2.out",
    keyframes: [
      { y: 0, offset: 0 },
      { y: -25, offset: 0.4 },
      { y: 0, offset: 0.7 },
      { y: -10, offset: 0.85 },
      { y: 0, offset: 1 },
    ],
  },

  "bounce-in": {
    easing: "power2.out",
    keyframes: [
      { scale: 0.3, opacity: 0, offset: 0 },
      { scale: 1.1, opacity: 1, offset: 0.6 },
      { scale: 0.9, offset: 0.8 },
      { scale: 1, offset: 1 },
    ],
  },

  "bounce-up": {
    easing: "power2.out",
    keyframes: [
      { y: 100, offset: 0 },
      { y: -20, offset: 0.6 },
      { y: 0, offset: 1 },
    ],
  },

  // =========================
  // ROTATION ANIMATIONS
  // =========================

  rotate: {
    easing: "power2.out",
    keyframes: [
      { rotation: -180, offset: 0 },
      { rotation: 0, offset: 1 },
    ],
  },

  "rotate-in": {
    easing: "power2.out",
    keyframes: [
      { rotation: -90, scale: 0.5, opacity: 0, offset: 0 },
      { rotation: 0, scale: 1, opacity: 1, offset: 1 },
    ],
  },

  "rotate-out": {
    easing: "power2.out",
    keyframes: [
      { rotation: 0, opacity: 1, offset: 0 },
      { rotation: 90, opacity: 0, offset: 1 },
    ],
  },

  spin: {
    easing: "none",
    keyframes: [
      { rotation: 0, offset: 0 },
      { rotation: 360, offset: 1 },
    ],
  },

  "spin-reverse": {
    easing: "none",
    keyframes: [
      { rotation: 360, offset: 0 },
      { rotation: 0, offset: 1 },
    ],
  },

  // =========================
  // FLIP ANIMATIONS
  // =========================

  "flip-x": {
    easing: "power2.out",
    keyframes: [
      {
        transform: "perspective(600px) rotateX(-90deg)",
        opacity: 0,
        offset: 0,
      },
      {
        transform: "perspective(600px) rotateX(0deg)",
        opacity: 1,
        offset: 1,
      },
    ],
  },

  "flip-y": {
    easing: "power2.out",
    keyframes: [
      {
        transform: "perspective(600px) rotateY(-90deg)",
        opacity: 0,
        offset: 0,
      },
      {
        transform: "perspective(600px) rotateY(0deg)",
        opacity: 1,
        offset: 1,
      },
    ],
  },

  // =========================
  // ATTENTION ANIMATIONS
  // =========================

  pulse: {
    easing: "power2.inOut",
    keyframes: [
      { scale: 1, offset: 0 },
      { scale: 1.08, offset: 0.5 },
      { scale: 1, offset: 1 },
    ],
  },

  heartbeat: {
    easing: "power2.inOut",
    keyframes: [
      { scale: 1, offset: 0 },
      { scale: 1.15, offset: 0.14 },
      { scale: 1, offset: 0.28 },
      { scale: 1.15, offset: 0.42 },
      { scale: 1, offset: 0.7 },
      { scale: 1, offset: 1 },
    ],
  },

  shake: {
    easing: "power2.inOut",
    keyframes: [
      { x: 0, offset: 0 },
      { x: -8, offset: 0.2 },
      { x: 8, offset: 0.4 },
      { x: -8, offset: 0.6 },
      { x: 8, offset: 0.8 },
      { x: 0, offset: 1 },
    ],
  },

  wobble: {
    easing: "power2.inOut",
    keyframes: [
      { rotation: 0, offset: 0 },
      { rotation: -8, offset: 0.25 },
      { rotation: 6, offset: 0.5 },
      { rotation: -4, offset: 0.75 },
      { rotation: 0, offset: 1 },
    ],
  },

  swing: {
    easing: "power2.inOut",
    keyframes: [
      { rotation: 0, transformOrigin: "top center", offset: 0 },
      { rotation: 15, transformOrigin: "top center", offset: 0.25 },
      { rotation: -10, transformOrigin: "top center", offset: 0.5 },
      { rotation: 5, transformOrigin: "top center", offset: 0.75 },
      { rotation: 0, transformOrigin: "top center", offset: 1 },
    ],
  },

  rubber: {
    easing: "power2.inOut",
    keyframes: [
      { scale: 1, offset: 0 },
      { scaleX: 1.25, scaleY: 0.75, offset: 0.3 },
      { scaleX: 0.75, scaleY: 1.25, offset: 0.5 },
      { scaleX: 1.15, scaleY: 0.85, offset: 0.7 },
      { scale: 1, offset: 1 },
    ],
  },

  tada: {
    easing: "power2.inOut",
    keyframes: [
      { scale: 1, rotation: 0, offset: 0 },
      { scale: 0.9, rotation: -5, offset: 0.2 },
      { scale: 1.1, rotation: 5, offset: 0.4 },
      { scale: 1.1, rotation: -5, offset: 0.6 },
      { scale: 1.1, rotation: 5, offset: 0.8 },
      { scale: 1, rotation: 0, offset: 1 },
    ],
  },

  flash: {
    easing: "none",
    keyframes: [
      { opacity: 1, offset: 0 },
      { opacity: 0, offset: 0.25 },
      { opacity: 1, offset: 0.5 },
      { opacity: 0, offset: 0.75 },
      { opacity: 1, offset: 1 },
    ],
  },

  // =========================
  // BLUR ANIMATIONS
  // =========================

  "blur-in": {
    easing: "power2.out",
    keyframes: [
      { filter: "blur(12px)", opacity: 0, offset: 0 },
      { filter: "blur(0px)", opacity: 1, offset: 1 },
    ],
  },

  "blur-out": {
    easing: "power2.out",
    keyframes: [
      { filter: "blur(0px)", opacity: 1, offset: 0 },
      { filter: "blur(12px)", opacity: 0, offset: 1 },
    ],
  },

  // =========================
  // SPECIAL ANIMATIONS
  // =========================

  "zoom-in": {
    easing: "power2.out",
    keyframes: [
      { scale: 0.5, opacity: 0, offset: 0 },
      { scale: 1, opacity: 1, offset: 1 },
    ],
  },

  "zoom-out": {
    easing: "power2.out",
    keyframes: [
      { scale: 1, opacity: 1, offset: 0 },
      { scale: 0.5, opacity: 0, offset: 1 },
    ],
  },
} satisfies Record<string, AnimationPresetDefinition>;

export type AnimationType = keyof typeof AnimationKeyframes;

export const DefaultAnimationNames = Object.keys(
  AnimationKeyframes,
) as AnimationType[];
