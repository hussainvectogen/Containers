"use client";

import { useEffect, useId, useState, type RefObject } from "react";

import type { GlassAppearanceSettings } from "../../../config/types";

import { useElementSize } from "../../../hooks/useElementSize";
import { createLensMap } from "./lensMap";
import { LensFilter } from "./LensFilter";

interface RefractionProps {
  settings: GlassAppearanceSettings;
  containerRef: RefObject<HTMLDivElement | null>;
}

export function Refraction({ settings, containerRef }: RefractionProps) {
  const size = useElementSize(containerRef);
  const { refraction, bezel, scale, distortion } = settings;
  const filterId = `liquid-lens-${useId().replace(/:/g, "")}`;

  const [lens, setLens] = useState({ url: "", filterScale: 0, width: 0, height: 0 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element || size.width <= 0 || size.height <= 0) return;

    // Padding aur border samet poora size
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const radius =
      parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;

    setLens({
      ...createLensMap({ width, height, radius, refraction, bezel, scale, distortion }),
      width,
      height,
    });
  }, [containerRef, size.width, size.height, refraction, bezel, scale, distortion]);

  if (!lens.url) return null;

  // CSS blur kinaron par saaf rehta hai, SVG blur wahan fade ho jata hai
  const blur = Math.max(0, settings.blur || 0);

  const filter = `url(#${filterId}) blur(${blur}px) brightness(${settings.brightness}) contrast(${settings.contrast}) saturate(${settings.saturation})`;

  return (
    <>
      <LensFilter
        id={filterId}
        map={lens.url}
        width={lens.width}
        height={lens.height}
        filterScale={lens.filterScale}
        dispersion={settings.dispersion}
      />

      <div
        aria-hidden="true"
        className="liquid-glass-refraction"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          pointerEvents: "none",
          zIndex: 1,
          backdropFilter: filter,
          WebkitBackdropFilter: filter,
        }}
      />
    </>
  );
}