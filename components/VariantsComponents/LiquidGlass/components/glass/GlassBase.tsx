"use client";

import type { RefObject, ReactNode } from "react";

import type { LiquidGlassSettings } from "../../config/types";

import { Refraction } from "./Refraction/Refraction";
import { Depth } from "./Depth";
import { Edge } from "../edge";
import { Fog } from "./Fog";
import { Lighting } from "../lighting/Lighting";

interface GlassBaseProps {
  settings: LiquidGlassSettings;
  containerRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

export function GlassBase({
  settings,
  containerRef,
  children,
}: GlassBaseProps) {
  const { glass, depth, fog, edge, lighting } = settings;

  return (
    <>
      <Refraction settings={glass} containerRef={containerRef} />

      {/* Center 3D Volume, Dome Curvature, Cavity AO, Caustics & Sheen */}

      <Depth
        settings={depth}
        fallbackLightAngle={lighting?.direction ?? edge?.lightAngle}
      />

      {/* Fog Layer */}

      <Fog settings={fog} />

      {/* Directional Sun Surface Lighting */}

      <Lighting
        containerRef={containerRef}
        settings={lighting}
        mode={lighting?.mode || "all"}
      />

      {/* 3D Beveled Edge */}

      <Edge settings={edge} />

      {/* Content */}

      <div
        data-liquid-glass-content="true"
        style={{
          position: "relative",
          zIndex: 5,
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          flex: "1 1 auto",
        }}
      >
        {children}
      </div>
    </>
  );
}
