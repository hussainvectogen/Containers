"use client";

import React, { type CSSProperties } from "react";
import type { GlassEdgeSettings } from "../../config/types";
import { buildEdgeInsetShadows, resolveEdgeSettings } from "./edgeMath";

interface EdgeProps {
  settings?: GlassEdgeSettings;
}

const layerStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: "inherit",
  pointerEvents: "none",
};

export function Edge({ settings }: EdgeProps) {
  const edge = resolveEdgeSettings(settings);

  if (!edge.enabled) return null;

  const hasBevel = edge.bevel.enabled && edge.bevel.width > 0;
  if ((edge.thickness === 0 && !hasBevel) || edge.intensity === 0) return null;

  const boxShadow = buildEdgeInsetShadows(edge);

  const edgeStyle: CSSProperties = {
    ...layerStyle,
    zIndex: 6,
    // First shadow in the list sits visually on top
    boxShadow,
  };

  return <div aria-hidden="true" data-glass-edge="true" style={edgeStyle} />;
}
