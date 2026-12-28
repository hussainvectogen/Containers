import { useCallback, useEffect, useRef, type RefObject } from "react";
import {
  createInitialMotionFrame,
  stepFogPhysics,
  type FogMotionFrame,
  type SmokeLayerId,
} from "./fogMath";

export type SmokeSlotId = SmokeLayerId | "shadow";
export type FrameSubscriber = (frame: FogMotionFrame) => void;

export interface FogSimulationHandle {
  anchorRef: RefObject<HTMLDivElement | null>;
  frameRef: RefObject<FogMotionFrame>;
  subscribe: (id: SmokeSlotId, cb: FrameSubscriber) => () => void;
}

const hasActiveMotion = (frame: FogMotionFrame) => {
  if (Math.abs(frame.containerVelX) > 0.05 || Math.abs(frame.containerVelY) > 0.05) return true;
  for (const layer of Object.values(frame.layers)) {
    if (Math.abs(layer.offsetX) > 0.02 || Math.abs(layer.offsetY) > 0.02) return true;
    if (Math.abs(layer.velX) > 0.08 || Math.abs(layer.velY) > 0.08) return true;
    if (Math.abs(layer.relVelX) > 0.08 || Math.abs(layer.relVelY) > 0.08) return true;
    if (Math.abs(layer.shearX) > 0.002 || Math.abs(layer.shearY) > 0.002) return true;
    if (layer.energy > 0.002) return true;
  }
  return false;
};

/**
 * Shared physics controller for all volumetric smoke layers and dynamic smoke shadow.
 * Measures parent container displacement once per rAF frame, integrates elapsed-time `dt`
 * velocity/inertia forces across layers, and drives subscribed layer renderers with zero React state updates.
 */
export function useFogSimulation(
  motion: number,
  enabled: boolean
): FogSimulationHandle {
  const anchorRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<FogMotionFrame>(createInitialMotionFrame());
  const subscribersRef = useRef<Map<SmokeSlotId, FrameSubscriber>>(new Map());
  const motionRef = useRef(motion);
  motionRef.current = motion;

  const subscribe = useCallback((id: SmokeSlotId, cb: FrameSubscriber) => {
    subscribersRef.current.set(id, cb);
    cb(frameRef.current);
    return () => {
      if (subscribersRef.current.get(id) === cb) {
        subscribersRef.current.delete(id);
      }
    };
  }, []);

  useEffect(() => {
    const anchor = anchorRef.current;
    const host = anchor?.parentElement;
    if (!anchor || !host || !enabled) return;

    const frame = frameRef.current;
    let lastX = 0;
    let lastY = 0;
    let prevTime = 0;
    let rafId = 0;
    let visible = true;

    const measureHost = () => {
      const rect = host.getBoundingClientRect();
      return {
        x: rect.left + window.scrollX,
        y: rect.top + window.scrollY,
        width: rect.width,
        height: rect.height,
      };
    };

    const notifySubscribers = () => {
      subscribersRef.current.forEach((cb) => {
        cb(frame);
      });
    };

    const syncBaseline = () => {
      const measured = measureHost();
      lastX = measured.x;
      lastY = measured.y;
      frame.width = Math.max(1, measured.width);
      frame.height = Math.max(1, measured.height);
      prevTime = 0;
    };

    const requestTick = () => {
      if (!rafId && visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!visible) return;

      const measured = measureHost();
      if (prevTime === 0) {
        lastX = measured.x;
        lastY = measured.y;
        prevTime = now - 16.67;
      }

      const dt = Math.min(Math.max((now - prevTime) / 1000, 0), 1 / 20);
      prevTime = now;

      const dx = measured.x - lastX;
      const dy = measured.y - lastY;
      lastX = measured.x;
      lastY = measured.y;

      // Move smoke only from real container movement; keep animating only while settling.
      const moved = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
      const motionValue = Math.max(0, Math.min(1, motionRef.current));
      const sizeChanged =
        Math.abs(frame.width - Math.max(1, measured.width)) > 0.5 ||
        Math.abs(frame.height - Math.max(1, measured.height)) > 0.5;

      frame.width = Math.max(1, measured.width);
      frame.height = Math.max(1, measured.height);

      if (motionValue <= 0) {
        if (hasActiveMotion(frame)) {
          for (const layer of Object.values(frame.layers)) {
            layer.offsetX = 0; layer.offsetY = 0;
            layer.velX = 0; layer.velY = 0;
            layer.relVelX = 0; layer.relVelY = 0;
            layer.flowX = 0; layer.flowY = 0;
            layer.shearX = 0; layer.shearY = 0;
            layer.energy = 0;
          }
          frame.containerVelX = 0;
          frame.containerVelY = 0;
          host.style.setProperty("--fog-x", "0px");
          host.style.setProperty("--fog-y", "0px");
          notifySubscribers();
        } else if (sizeChanged) {
          notifySubscribers();
        }
        requestTick();
        return;
      }

      if (dt > 0 && (moved || hasActiveMotion(frame))) {
        stepFogPhysics(frame, dx, dy, measured.width, measured.height, motionValue, dt);

        const mid = frame.layers.middle;
        host.style.setProperty("--fog-x", `${mid.offsetX.toFixed(2)}px`);
        host.style.setProperty("--fog-y", `${mid.offsetY.toFixed(2)}px`);
        notifySubscribers();
      } else if (sizeChanged) {
        notifySubscribers();
      }

      // Always keep measuring so movement can be detected immediately (no deadlock).
      requestTick();
    };

    const handleResize = () => {
      const measured = measureHost();
      frame.width = Math.max(1, measured.width);
      frame.height = Math.max(1, measured.height);
      // Re-baseline so centered/layout resize does not create fake drift velocity.
      lastX = measured.x;
      lastY = measured.y;
      prevTime = 0;
      notifySubscribers();
      requestTick();
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) {
              syncBaseline();
              notifySubscribers();
              requestTick();
            }
          })
        : null;
    io?.observe(host);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            handleResize();
          })
        : null;
    ro?.observe(host);

    const onWindowResize = () => handleResize();
    window.addEventListener("resize", onWindowResize, { passive: true });

    syncBaseline();
    notifySubscribers();
    requestTick();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", onWindowResize);
      host.style.removeProperty("--fog-x");
      host.style.removeProperty("--fog-y");
    };
  }, [enabled]);

  // Wake simulation when motion setting changes so new responsiveness applies immediately.
  useEffect(() => {
    if (!enabled) return;
    const host = anchorRef.current?.parentElement;
    if (!host) return;
    // no-op write to ensure CSS vars exist; actual animation is driven by shared rAF loop
    const mid = frameRef.current.layers.middle;
    host.style.setProperty("--fog-x", `${mid.offsetX.toFixed(2)}px`);
    host.style.setProperty("--fog-y", `${mid.offsetY.toFixed(2)}px`);
  }, [motion, enabled]);

  return { anchorRef, frameRef, subscribe };
}

/**
 * Backwards-compatible per-element inertia hook signature preserved for standalone usage.
 * Writes `--fog-x` and `--fog-y` directly onto the target element using the same physics integrator.
 */
export function useFogDrift<T extends HTMLElement>(motion: number) {
  const ref = useRef<T>(null);
  const motionRef = useRef(motion);
  motionRef.current = motion;

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;

    const frame = createInitialMotionFrame(
      host.clientWidth || 300,
      host.clientHeight || 200
    );
    let lastX = 0;
    let lastY = 0;
    let prev = 0;
    let raf = 0;
    let visible = true;

    const measure = () => {
      const r = host.getBoundingClientRect();
      return {
        x: r.left + window.scrollX,
        y: r.top + window.scrollY,
        width: r.width,
        height: r.height,
      };
    };

    const requestTick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible) return;
      const p = measure();
      if (prev === 0) {
        lastX = p.x;
        lastY = p.y;
        prev = now - 16.67;
      }

      const dt = Math.min(Math.max((now - prev) / 1000, 0), 1 / 20);
      prev = now;

      const dx = p.x - lastX;
      const dy = p.y - lastY;
      lastX = p.x;
      lastY = p.y;

      if (dt > 0) {
        const m = Math.max(0, Math.min(1, motionRef.current));
        const moved = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
        if (m <= 0) {
          if (hasActiveMotion(frame)) {
            for (const layer of Object.values(frame.layers)) {
              layer.offsetX = 0; layer.offsetY = 0;
              layer.velX = 0; layer.velY = 0;
              layer.relVelX = 0; layer.relVelY = 0;
              layer.flowX = 0; layer.flowY = 0;
              layer.shearX = 0; layer.shearY = 0;
              layer.energy = 0;
            }
            frame.containerVelX = 0;
            frame.containerVelY = 0;
            el.style.setProperty("--fog-x", "0px");
            el.style.setProperty("--fog-y", "0px");
          }
        } else if (moved || hasActiveMotion(frame)) {
          stepFogPhysics(frame, dx, dy, p.width, p.height, m, dt);
          const mid = frame.layers.middle;
          el.style.setProperty("--fog-x", `${mid.offsetX.toFixed(2)}px`);
          el.style.setProperty("--fog-y", `${mid.offsetY.toFixed(2)}px`);
        }
      }

      requestTick();
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) {
              prev = 0;
              requestTick();
            }
          })
        : null;
    io?.observe(host);

    requestTick();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      el.style.removeProperty("--fog-x");
      el.style.removeProperty("--fog-y");
    };
  }, []);

  return ref;
}
