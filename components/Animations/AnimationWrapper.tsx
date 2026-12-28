"use client";

import React, {
  ReactNode,
  CSSProperties,
  useMemo,
  useRef,
  useState,
  useEffect,
} from "react";

import { useGSAP } from "@gsap/react";

import type { FinalAnimations } from "./AnimationHandler";
import { getAnimationsSignature } from "./AnimationHandler";
import { createGSAPAnimations } from "./engines/GSAPEngine";

import type {
  AnimationLayerDefinition,
  AnimationLayerRegion,
} from "./CentralAnimations";

// @ts-ignore
import "./AnimationWrapperStyles.css";

interface AnimationWrapperProps {
  children: ReactNode;
  animations: FinalAnimations;
  className?: string;
  style?: CSSProperties;
  isReady?: boolean;
}

type LayerName = "before" | "after";
type AnimationEffect = FinalAnimations["effects"][number];

function getLayer(
  animations: FinalAnimations,
  name: LayerName,
): AnimationLayerDefinition | undefined {
  return animations.effects.find((effect) => effect.layers?.[name])?.layers?.[
    name
  ];
}

function getRegionStyle(region?: AnimationLayerRegion): CSSProperties {
  switch (region) {
    case "full":
      return { inset: 0 };

    case "left-half":
      return {
        top: 0,
        left: 0,
        width: "50%",
        height: "100%",
      };

    case "right-half":
      return {
        top: 0,
        right: 0,
        width: "50%",
        height: "100%",
      };

    case "top-half":
      return {
        top: 0,
        left: 0,
        width: "100%",
        height: "50%",
      };

    case "bottom-half":
      return {
        bottom: 0,
        left: 0,
        width: "100%",
        height: "50%",
      };

    case "top-left":
      return {
        top: 0,
        left: 0,
        width: "50%",
        height: "100%",
      };

    case "top-right":
      return {
        top: 0,
        right: 0,
        width: "50%",
        height: "100%",
      };

    case "bottom-left":
      return {
        bottom: 0,
        left: 0,
        width: "50%",
        height: "100%",
      };

    case "bottom-right":
      return {
        bottom: 0,
        right: 0,
        width: "50%",
        height: "100%",
      };

    default:
      return {};
  }
}

function getLayerStyle(layer: AnimationLayerDefinition): CSSProperties {
  return {
    position: "absolute",
    ...getRegionStyle(layer.region),

    background: layer.initialStyle?.background ?? layer.background ?? "#111827",

    transformOrigin: layer.transformOrigin ?? "center",
    zIndex: layer.zIndex ?? 10,

    opacity: layer.initialStyle?.opacity ?? 1,
    filter: layer.initialStyle?.filter ?? "none",
    transform: layer.initialStyle?.transform ?? "none",

    pointerEvents: "none",
    ...layer.initialStyle,
  };
}

function getParticlePosition(position: string, index: number, count: number) {
  const progress = (index + 0.5) / count;
  const spread = ((index * 37) % 100) / 100;

  switch (position) {
    case "top":
      return { left: `${spread * 100}%`, top: "0%" };

    case "bottom":
      return { left: `${spread * 100}%`, top: "100%" };

    case "left":
      return { left: "0%", top: `${spread * 100}%` };

    case "right":
      return { left: "100%", top: `${spread * 100}%` };

    case "before":
      return { left: "20%", top: `${progress * 100}%` };

    case "after":
      return { left: "80%", top: `${progress * 100}%` };

    case "corners": {
      const corners = [
        { left: "0%", top: "0%" },
        { left: "100%", top: "0%" },
        { left: "0%", top: "100%" },
        { left: "100%", top: "100%" },
      ];

      return corners[index % 4];
    }

    case "random":
      return {
        left: `${spread * 100}%`,
        top: `${(index * 61) % 100}%`,
      };

    case "center":
    default:
      return {
        left: `${50 + Math.cos(index * 2.4) * 8}%`,
        top: `${50 + Math.sin(index * 2.4) * 8}%`,
      };
  }
}

function getParticleSize(size: string) {
  switch (size) {
    case "small":
      return 3;

    case "large":
      return 9;

    default:
      return 5;
  }
}

function renderParticles(effect: AnimationEffect, effectIndex: number) {
  const options = effect.particles;

  if (!options?.enabled) return null;

  const count = options.density;
  const particleSize = getParticleSize(options.size);

  return (
    <div
      key={`particles-${effectIndex}`}
      className={`animation-particle-group particle-${options.preset}`}
      data-animation-particle-group={effectIndex}
      data-duration={(options as typeof options & { duration?: number }).duration}
      data-delay={options.delay}
      data-lifetime={(options as typeof options & { lifetime?: number }).lifetime}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => {
        const position = getParticlePosition(options.position, index, count);

        const style = {
          ...position,
          width: particleSize,
          height: particleSize,
          background: options.color,
          opacity: 0,
          "--particle-speed": options.speed,
        } as CSSProperties;

        return (
          <span key={index} className="animation-particle" style={style} />
        );
      })}
    </div>
  );
}

export default function AnimationWrapper({
  children,
  animations,
  className,
  style,
  isReady:parentIsReady  = true,
}: AnimationWrapperProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const animationsKey = useMemo(
    () => getAnimationsSignature(animations),
    [animations],
  );
  const animationsRef = useRef(animations);
  animationsRef.current = animations;

  const stableAnimations = useMemo(
    () => animationsRef.current,
    [animationsKey],
  );

  const [isReady, setIsReady] = useState(
    stableAnimations.effects.length === 0,
  );

  const beforeLayer = useMemo(
    () => getLayer(stableAnimations, "before"),
    [stableAnimations],
  );

  const afterLayer = useMemo(
    () => getLayer(stableAnimations, "after"),
    [stableAnimations],
  );

  const hasRunnableEffects = useMemo(
    () =>
      stableAnimations.effects.some(
        (effect) =>
          Boolean(effect.keyframes?.length) ||
          Boolean(effect.layers?.before?.keyframes?.length) ||
          Boolean(effect.layers?.after?.keyframes?.length) ||
          Boolean(effect.particles?.enabled),
      ),
    [stableAnimations],
  );

  useGSAP(
    () => {
      const element = wrapperRef.current;
      const content = contentRef.current;

      if (!element || !content || !hasRunnableEffects) {
        setIsReady(true);
        return;
      }

      setIsReady(false);

      if (!parentIsReady) return;

      const engine = createGSAPAnimations({
        element,
        content,
        effects: stableAnimations.effects,
        onEnter: () => setIsReady(true),
      });

      return () => {
        engine.destroy();
      };
    },
    {
      scope: wrapperRef,
      dependencies: [animationsKey, hasRunnableEffects, parentIsReady],
      revertOnUpdate: true,
    },
  );

  return (
    <div
      ref={wrapperRef}
      className={["animation-wrapper", className].filter(Boolean).join(" ")}
      data-animation-ready={isReady ? "true" : "false"}
      style={style}
    >
      {beforeLayer && (
        <div
          data-animation-layer="before"
          className="animation-layer animation-layer-before"
          style={getLayerStyle(beforeLayer)}
          aria-hidden="true"
        >
          {beforeLayer.content}
        </div>
      )}

      {afterLayer && (
        <div
          data-animation-layer="after"
          className="animation-layer animation-layer-after"
          style={getLayerStyle(afterLayer)}
          aria-hidden="true"
        >
          {afterLayer.content}
        </div>
      )}

      {stableAnimations.effects.map((effect, index) =>
        renderParticles(effect, index),
      )}

      <div
        ref={contentRef}
        data-animation-content
        className="animation-content"
      >
        {children}
      </div>
    </div>
  );
}
