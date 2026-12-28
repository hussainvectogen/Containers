"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

import { resolveLighting } from "./lightingMath";
import type { GlassLightingSettings } from "../../config/types";

/* ─────────────────────────────────────
   Types
───────────────────────────────────── */

interface ReflectionProps {
  settings?: GlassLightingSettings;
  containerRef: RefObject<HTMLDivElement | null>;
}

interface ChildReflectionPlacement {
  /** Offset X in px from current position */
  offsetX: number;
  /** Offset Y in px from current position */
  offsetY: number;
}

/* ─────────────────────────────────────
   Constants
───────────────────────────────────── */

const CONTENT_SELECTOR = '[data-liquid-glass-content="true"]';

const GLASS_CHROME_SELECTOR = [
  ".liquid-glass-refraction",
  "[data-glass-depth]",
  "[data-glass-lighting]",
  "[data-fog-layer]",
  "[data-fog-shadow]",
  "[data-glass-reflection]",
  "[data-glass-edge]",
].join(", ");

/* ─────────────────────────────────────
   Geometry & Cloning Helpers
───────────────────────────────────── */

/**
 * Angle mapping (screen coordinates: +X right, +Y down):
 * - 0°  -> bottom        (0, +1)
 * - 45° -> bottom-left   (-0.707, +0.707)
 * - 90° -> left-center   (-1, 0)
 * Works smoothly for any angle (e.g. 1, 2, 5, 55, etc.).
 */
function calculateReflectionPlacement(
  angleDeg: number,
  distance: number
): ChildReflectionPlacement {
  const rad = (angleDeg * Math.PI) / 180;
  const dirX = -Math.sin(rad);
  const dirY = Math.cos(rad);

  const shift = Math.max(0, distance);

  return {
    offsetX: dirX * shift,
    offsetY: dirY * shift,
  };
}

function sanitizeClonedSubtree(root: HTMLElement): HTMLElement {
  root.removeAttribute("id");
  root.removeAttribute("data-liquid-glass-content");
  root.style.pointerEvents = "none";

  // Remove any nested glass effect chrome while keeping all user children & colors intact
  root.querySelectorAll(GLASS_CHROME_SELECTOR).forEach((el) => el.remove());

  // Prevent duplicate IDs in the live document
  root.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));

  return root;
}

function findContentRoot(source: HTMLElement): HTMLElement | null {
  return source.querySelector<HTMLElement>(CONTENT_SELECTOR);
}

/**
 * Clones ONLY the container's inner user content (preserving exact colors,
 * gradients, typography, and icons) and excludes the Liquid Glass box,
 * refraction filter, fog layers, edge shadows, and lighting overlays.
 */
function cloneOnlyChildren(source: HTMLElement, host: HTMLElement): void {
  host.replaceChildren();

  const contentRoot = findContentRoot(source);

  if (contentRoot) {
    const cloned = sanitizeClonedSubtree(
      contentRoot.cloneNode(true) as HTMLElement
    );
    // Keep reflected content positioned identically to real content without box styling
    cloned.style.background = "transparent";
    cloned.style.border = "none";
    cloned.style.boxShadow = "none";
    host.appendChild(cloned);
    return;
  }

  // Fallback if used with a custom container that does not mark content root
  Array.from(source.children).forEach((child) => {
    if (!(child instanceof HTMLElement)) return;
    if (
      child.matches(GLASS_CHROME_SELECTOR) ||
      child.getAttribute("aria-hidden") === "true" ||
      child.tagName === "SVG"
    ) {
      return;
    }

    const cloned = sanitizeClonedSubtree(child.cloneNode(true) as HTMLElement);
    host.appendChild(cloned);
  });
}

/* ─────────────────────────────────────
   Component
───────────────────────────────────── */

export function Reflection({ settings, containerRef }: ReflectionProps) {
  const lighting = resolveLighting(settings);
  const [mounted, setMounted] = useState(false);
  const [childrenTick, setChildrenTick] = useState(0);
  const mirrorHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  /* Watch only the inner content subtree so glass chrome updates never trigger re-cloning */
  useEffect(() => {
    const element = containerRef.current;
    if (!mounted || !element || !lighting.enabled || lighting.intensity <= 0) {
      return;
    }

    const contentObserver = new MutationObserver(() => {
      setChildrenTick((n) => n + 1);
    });
    const contentRoot = findContentRoot(element);
    if (contentRoot) {
      contentObserver.observe(contentRoot, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
    } else {
      contentObserver.observe(element, {
        childList: true,
        subtree: false,
      });
    }

    return () => {
      contentObserver.disconnect();
    };
  }, [containerRef, mounted, lighting.enabled, lighting.intensity]);

  /* Sync only the user children into the reflection mirror */
  useEffect(() => {
    const source = containerRef.current;
    const host = mirrorHostRef.current;
    if (!source || !host) return;

    cloneOnlyChildren(source, host);
  }, [
    containerRef,
    childrenTick,
    mounted,
    lighting.enabled,
    lighting.intensity,
    lighting.reflection.intensity,
  ]);

  if (!mounted || !lighting.enabled || lighting.intensity <= 0) {
    return null;
  }

  const { intensity, distance, blur, spread } = lighting.reflection;

  const strength = Math.min(
    1,
    Math.max(0, lighting.intensity) * Math.max(0, intensity)
  );

  if (strength <= 0) return null;

  const placement = calculateReflectionPlacement(lighting.direction, distance);

  const overlayStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    borderRadius: "inherit",
    overflow: "hidden",
    background: "transparent",
    border: "none",
    boxShadow: "none",
    pointerEvents: "none",
    zIndex: 1,
  };

  const childReflectionStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    background: "transparent",
    border: "none",
    boxShadow: "none",
    transform: `translate3d(${placement.offsetX}px, ${placement.offsetY}px, 0) scale(${1 + spread / 100})`,
    transformOrigin: "center center",
    opacity: Number((strength * 0.65).toFixed(3)),
    filter: blur > 0 ? `blur(${blur}px)` : "none",
    pointerEvents: "none",
    willChange: "transform, opacity, filter",
  };

  return (
    <div
      aria-hidden="true"
      data-glass-reflection="container"
      style={overlayStyle}
    >
      <div
        ref={mirrorHostRef}
        data-glass-reflection="children"
        style={childReflectionStyle}
      />
    </div>
  );
}
