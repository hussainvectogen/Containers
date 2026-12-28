"use client";

import React, { useEffect, useRef } from "react";
import {
  createInitialMotionFrame,
  defaultFogSettings,
  resolveFog,
  type FogMotionFrame,
  type ResolvedFog,
} from "./utils/fogMath";
import { renderSmokeShadowLayer, smokeCanvasStyle } from "./utils/fogStyle";
import type { FrameSubscriber, SmokeSlotId } from "./utils/useFogDrift";

export interface FogShadowProps {
  shadow: ResolvedFog["shadow"];
  fog?: ResolvedFog;
  subscribe?: (id: SmokeSlotId, cb: FrameSubscriber) => () => void;
}

export function FogShadow({ shadow, fog, subscribe }: FogShadowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resolvedFog = fog ?? resolveFog({ ...defaultFogSettings, shadow });
  const fogRef = useRef<ResolvedFog>(resolvedFog);
  const latestFrameRef = useRef<FogMotionFrame | null>(null);

  fogRef.current = resolvedFog;

  const active = shadow.enabled && shadow.intensity > 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!active) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const draw = (frame: FogMotionFrame) => {
      latestFrameRef.current = frame;
      const host = canvas.parentElement;
      const width = frame.width > 1 ? frame.width : host?.clientWidth || 300;
      const height = frame.height > 1 ? frame.height : host?.clientHeight || 200;

      renderSmokeShadowLayer({
        fog: fogRef.current,
        motion: frame.layers.middle,
        time: frame.time,
        width,
        height,
        targetCanvas: canvas,
      });
    };

    if (subscribe) {
      return subscribe("shadow", draw);
    }

    const host = canvas.parentElement;
    const standaloneFrame = createInitialMotionFrame(
      host?.clientWidth || 300,
      host?.clientHeight || 200
    );
    draw(standaloneFrame);

    if (!host || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      standaloneFrame.width = host.clientWidth || 300;
      standaloneFrame.height = host.clientHeight || 200;
      draw(standaloneFrame);
    });
    ro.observe(host);

    return () => ro.disconnect();
  }, [active, subscribe]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = latestFrameRef.current;
    if (!canvas || !frame) return;
    if (!active) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const host = canvas.parentElement;
    const width = frame.width > 1 ? frame.width : host?.clientWidth || 300;
    const height = frame.height > 1 ? frame.height : host?.clientHeight || 200;

    renderSmokeShadowLayer({
      fog: resolvedFog,
      motion: frame.layers.middle,
      time: frame.time,
      width,
      height,
      targetCanvas: canvas,
    });
  }, [active, resolvedFog]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-fog-shadow="true"
      style={smokeCanvasStyle(2)}
    />
  );
}
