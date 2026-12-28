"use client";

import React, { useEffect, useRef } from "react";
import {
  createInitialMotionFrame,
  SMOKE_LAYER_PROFILES,
  type FogMotionFrame,
  type ResolvedFog,
  type SmokeLayerId,
} from "./utils/fogMath";
import { renderSmokeLayer, smokeCanvasStyle } from "./utils/fogStyle";
import type { FrameSubscriber } from "./utils/useFogDrift";

export interface FogLayerProps {
  fog: ResolvedFog;
  layer?: SmokeLayerId;
  subscribe?: (id: SmokeLayerId, cb: FrameSubscriber) => () => void;
}

export function FogLayer({
  fog,
  layer = "middle",
  subscribe,
}: FogLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fogRef = useRef<ResolvedFog>(fog);
  const latestFrameRef = useRef<FogMotionFrame | null>(null);
  const profile = SMOKE_LAYER_PROFILES[layer];

  fogRef.current = fog;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = (frame: FogMotionFrame) => {
      latestFrameRef.current = frame;
      const host = canvas.parentElement;
      const width = frame.width > 1 ? frame.width : host?.clientWidth || 300;
      const height = frame.height > 1 ? frame.height : host?.clientHeight || 200;

      renderSmokeLayer({
        layerId: layer,
        fog: fogRef.current,
        motion: frame.layers[layer],
        time: frame.time,
        width,
        height,
        targetCanvas: canvas,
      });
    };

    if (subscribe) {
      return subscribe(layer, draw);
    }

    // Standalone mount fallback when FogLayer is used outside Fog coordinator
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
  }, [layer, subscribe]);

  // Repaint immediately when visual fog settings update (even when stationary / motion = 0)
  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = latestFrameRef.current;
    if (!canvas || !frame) return;

    const host = canvas.parentElement;
    const width = frame.width > 1 ? frame.width : host?.clientWidth || 300;
    const height = frame.height > 1 ? frame.height : host?.clientHeight || 200;

    renderSmokeLayer({
      layerId: layer,
      fog,
      motion: frame.layers[layer],
      time: frame.time,
      width,
      height,
      targetCanvas: canvas,
    });
  }, [fog, layer]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-fog-layer={layer}
      style={smokeCanvasStyle(profile.zIndex)}
    />
  );
}
