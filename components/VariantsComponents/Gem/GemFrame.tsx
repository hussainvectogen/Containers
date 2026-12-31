import React, { useLayoutEffect, useRef } from "react";
import { buildCuts, contour, paint } from "./render";
import type { GemSettings } from "./material";

function simplePath(host: HTMLElement, w: number, h: number) {
  const css = getComputedStyle(host);
  const [a, b, c, d] = [
    css.borderTopLeftRadius,
    css.borderTopRightRadius,
    css.borderBottomRightRadius,
    css.borderBottomLeftRadius,
  ].map((r) =>
    Math.min(
      w / 2,
      h / 2,
      (parseFloat(r) || 0) * (r.endsWith("%") ? Math.min(w, h) / 100 : 1),
    ),
  );
  return `M${a} 0 H${w - b} A${b} ${b} 0 0 1 ${w} ${b} V${h - c} A${c} ${c} 0 0 1 ${w - c} ${h} H${d} A${d} ${d} 0 0 1 0 ${h - d} V${a} A${a} ${a} 0 0 1 ${a} 0 Z`;
}

export function GemFrame({
  settings,
  path,
}: {
  settings: GemSettings;
  path?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<number | null>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const host = canvas.parentElement!.parentElement!;
    if (!settings.track || !settings.light) pointer.current = null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let draw = () => {};
    function resize() {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return;
      const border = Math.min(settings.width, w / 4, h / 4);
      const pad = Math.ceil(border * 2.5);
      const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
      const width = w + pad * 2,
        height = h + pad * 2;
      canvas.style.inset = `-${pad}px`;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      if (canvas.width !== Math.round(width * ratio))
        canvas.width = Math.round(width * ratio);
      if (canvas.height !== Math.round(height * ratio))
        canvas.height = Math.round(height * ratio);
      const d = path || simplePath(host, w, h);
      const shape = new Path2D(d);
      const vertices = contour(d, border, settings.density);
      const cuts = buildCuts(vertices, settings, border);
      draw = () => {
        ctx.setTransform(ratio, 0, 0, ratio, pad * ratio, pad * ratio);
        ctx.clearRect(-pad, -pad, width, height);
        paint(
          ctx,
          shape,
          vertices,
          settings,
          border,
          pointer.current ?? settings.angle,
          cuts,
        );
      };
      draw();
    }
    function move(e: PointerEvent) {
      const box = host.getBoundingClientRect();
      pointer.current =
        e.type === "pointerleave"
          ? null
          : Math.atan2(
              e.clientY - box.top - box.height / 2,
              e.clientX - box.left - box.width / 2,
            );
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          draw();
        });
    }
    resize();
    const observer = path ? null : new ResizeObserver(resize);
    observer?.observe(host);
    if (
      settings.track &&
      settings.light &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", move);
    } else pointer.current = null;
    return () => {
      observer?.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", move);
      cancelAnimationFrame(frame);
    };
  }, [path, settings]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "clip",
        overflowClipMargin: Math.ceil(settings.width * 2.5),
      }}
    >
      <canvas
        aria-hidden="true"
        data-gem={settings.variant}
        ref={ref}
        style={{
          position: "absolute",
          maxWidth: "none",
          maxHeight: "none",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
    </div>
  );
}
