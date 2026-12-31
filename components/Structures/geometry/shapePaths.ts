import type { CSSProperties } from "react";
import type {
  AmoebaStructureOptions,
  ChamferStructureOptions,
  CornerPosition,
  EdgeSide,
  ResolvedScoopCorner,
  ScoopCornerShape,
  ScoopStructureOptions,
  SteppedStructureOptions,
  TabTickStructureOptions,
  WaveStructureOptions,
} from "../../../libs/StructuresOptions";
import {
  resolveAmoebaOptions,
  resolveChamferOptions,
  resolveScoopOptions,
  resolveSteppedOptions,
  resolveTabTickOptions,
  resolveWaveOptions,
} from "../../../libs/StructuresOptions";
import type { CornerRadii } from "./radiusInheritance";

export interface Pt {
  x: number;
  y: number;
}

export interface SlotRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function slotRectToStyle(rect: SlotRect): CSSProperties {
  return {
    position: "absolute",
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  };
}

const fmt = (n: number) => Number(n.toFixed(2));
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const DEFAULT_RADII: CornerRadii = { tl: 16, tr: 16, br: 16, bl: 16 };

function mirrorPoint(
  p: Pt,
  w: number,
  h: number,
  mirrorX: boolean,
  mirrorY: boolean,
): Pt {
  return {
    x: mirrorX ? w - p.x : p.x,
    y: mirrorY ? h - p.y : p.y,
  };
}

function mapMirroredRadii(
  radii: CornerRadii,
  mirrorX: boolean,
  mirrorY: boolean,
  overrideRadius: number | undefined,
  maxR: number,
) {
  const cr = (r: number) => clamp(overrideRadius ?? r, 0, maxR);
  return {
    rTL: cr(mirrorX ? (mirrorY ? radii.br : radii.tr) : mirrorY ? radii.bl : radii.tl),
    rTR: cr(mirrorX ? (mirrorY ? radii.bl : radii.tl) : mirrorY ? radii.br : radii.tr),
    rBR: cr(mirrorX ? (mirrorY ? radii.tl : radii.bl) : mirrorY ? radii.tr : radii.br),
    rBL: cr(mirrorX ? (mirrorY ? radii.tr : radii.br) : mirrorY ? radii.tl : radii.bl),
  };
}

function buildRoundedPolygonPath(points: Pt[], radii: number[]): string {
  const n = points.length;
  if (n < 3) return "";

  const cmds: string[] = [];

  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const len1 = Math.hypot(v1x, v1y) || 1;

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(Math.max(0, radii[i] ?? 0), len1 * 0.45, len2 * 0.45);

    const pStart: Pt = {
      x: curr.x + (v1x / len1) * r,
      y: curr.y + (v1y / len1) * r,
    };
    const pEnd: Pt = {
      x: curr.x + (v2x / len2) * r,
      y: curr.y + (v2y / len2) * r,
    };

    cmds.push(i === 0 ? `M ${fmt(pStart.x)} ${fmt(pStart.y)}` : `L ${fmt(pStart.x)} ${fmt(pStart.y)}`);
    if (r > 0.25) {
      cmds.push(`Q ${fmt(curr.x)} ${fmt(curr.y)} ${fmt(pEnd.x)} ${fmt(pEnd.y)}`);
    }
  }

  cmds.push("Z");
  return cmds.join(" ");
}

function pseudoNoise(seed: number, step: number): number {
  const x = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function fitPointsIntoBounds(
  rawPoints: Pt[],
  w: number,
  h: number,
  inset: number,
  preserveAspect: boolean,
): Pt[] {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of rawPoints) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const availW = Math.max(10, w - inset * 2);
  const availH = Math.max(10, h - inset * 2);
  const spanX = Math.max(1e-3, maxX - minX);
  const spanY = Math.max(1e-3, maxY - minY);

  if (preserveAspect) {
    const scale = Math.min(availW / spanX, availH / spanY);
    const offsetX = inset + (availW - spanX * scale) * 0.5;
    const offsetY = inset + (availH - spanY * scale) * 0.5;
    return rawPoints.map((pt) => ({
      x: offsetX + (pt.x - minX) * scale,
      y: offsetY + (pt.y - minY) * scale,
    }));
  }

  return rawPoints.map((pt) => ({
    x: inset + ((pt.x - minX) / spanX) * availW,
    y: inset + ((pt.y - minY) / spanY) * availH,
  }));
}

/**
 * Shared Catmull-Rom cubic Bezier segment builder for both closed splines (Amoeba)
 * and open curved edges (Wave).
 */
function appendCatmullRom(
  cmds: string[],
  pts: Pt[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  tension: number,
  closed: boolean,
): void {
  const n = pts.length;
  if (n < 2) return;
  const k = tension / 6;
  const count = closed ? n : n - 1;

  for (let i = 0; i < count; i++) {
    const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = closed ? pts[(i + 1) % n] : pts[i + 1];
    const p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];

    const cp1x = clamp(p1.x + (p2.x - p0.x) * k, bounds.minX, bounds.maxX);
    const cp1y = clamp(p1.y + (p2.y - p0.y) * k, bounds.minY, bounds.maxY);
    const cp2x = clamp(p2.x - (p3.x - p1.x) * k, bounds.minX, bounds.maxX);
    const cp2y = clamp(p2.y - (p3.y - p1.y) * k, bounds.minY, bounds.maxY);

    cmds.push(`C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`);
  }
}

/**
 * Generates circles, ovals, squovals, stars, starfish, clouds, teardrops, kidneys,
 * peanuts, splats, and fluid organic blobs (up to 20 lobes).
 */
export function buildAmoebaPath(
  width: number,
  height: number,
  options?: AmoebaStructureOptions,
  phaseOverrideDeg?: number,
): string {
  const w = Math.max(40, width);
  const h = Math.max(40, height);
  const o = resolveAmoebaOptions(options);

  const shapeType = o.shapeType ?? "organic";
  const preserveAspect =
    o.uniformAspect ||
    shapeType === "circle" ||
    shapeType === "star" ||
    shapeType === "starfish";

  const lobes = clamp(Math.round(o.lobes), 2, 20);
  const wobble = clamp(o.wobble, 0, 0.48);
  const pinch = clamp(o.pinch ?? 0.28, 0, 0.72);
  const roundness = clamp(o.roundness ?? 0.78, 0, 1);
  const tension = clamp(o.curvature, 0.3, 1.35);
  const aspectBias = clamp(o.aspectBias ?? 0, -0.35, 0.35);
  const inset = clamp(o.inset, 0, Math.min(w, h) * 0.2);
  const phaseRad = (((phaseOverrideDeg ?? o.phase) || 0) * Math.PI) / 180;

  const p1 = pseudoNoise(o.seed, 1) * Math.PI * 2;
  const p2 = pseudoNoise(o.seed, 2) * Math.PI * 2;
  const p3 = pseudoNoise(o.seed, 3) * Math.PI * 2;
  const p4 = pseudoNoise(o.seed, 4) * Math.PI * 2;

  if (shapeType === "star") {
    const starPoints = clamp(lobes, 3, 20);
    const valleyR = clamp(1 - (pinch * 0.74 + 0.16), 0.16, 0.78);
    const rawPts: Pt[] = [];
    for (let i = 0; i < starPoints * 2; i++) {
      const a = phaseRad - Math.PI / 2 + (i * Math.PI) / starPoints;
      const r = i % 2 === 0 ? 1 : valleyR;
      const jitter = wobble > 0 ? 1 + Math.sin(a * 3 + p1) * wobble * 0.18 : 1;
      rawPts.push({ x: Math.cos(a) * r * jitter, y: Math.sin(a) * r * jitter });
    }
    const pts = fitPointsIntoBounds(rawPts, w, h, inset, preserveAspect);
    const avgSide = Math.min(w, h) / starPoints;
    const radii = pts.map((_, idx) =>
      avgSide * roundness * (idx % 2 === 0 ? 0.26 : 0.34),
    );
    return buildRoundedPolygonPath(pts, radii);
  }

  if (shapeType === "starfish") {
    const armCount = clamp(lobes, 3, 20);
    const valleyR = clamp(1 - (pinch * 0.65 + 0.2), 0.2, 0.78);
    const verts = armCount * 2;
    const rawPts: Pt[] = [];
    for (let i = 0; i < verts; i++) {
      const a = phaseRad - Math.PI / 2 + (i * Math.PI * 2) / verts;
      const baseR = i % 2 === 0 ? 1 : valleyR;
      const org = 1 + Math.sin(i * 1.7 + p2) * wobble * 0.24;
      rawPts.push({ x: Math.cos(a) * baseR * org, y: Math.sin(a) * baseR * org });
    }
    const pts = fitPointsIntoBounds(rawPts, w, h, inset, preserveAspect);
    const cmds = [`M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`];
    appendCatmullRom(
      cmds,
      pts,
      { minX: inset * 0.15, maxX: w - inset * 0.15, minY: inset * 0.15, maxY: h - inset * 0.15 },
      Math.max(0.65, tension),
      true,
    );
    cmds.push("Z");
    return cmds.join(" ");
  }

  const sampleCount =
    shapeType === "cloud"
      ? clamp(lobes * 6, 30, 96)
      : shapeType === "circle" || shapeType === "oval"
        ? 36
        : clamp(Math.max(24, lobes * 4), 24, 84);

  const rawPoints: Pt[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const theta = (i / sampleCount) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    let x = cosT;
    let y = sinT;

    if (shapeType === "circle" || shapeType === "oval") {
      const ripple =
        wobble > 0
          ? 1 +
            (Math.cos(lobes * theta + phaseRad + p1) * 0.55 +
              Math.sin((lobes - 1) * theta + p2) * 0.45) *
              wobble *
              0.24
          : 1;
      x = cosT * ripple;
      y = sinT * ripple;
    } else if (shapeType === "squoval") {
      const sqWeight =
        1 / Math.pow(Math.pow(Math.abs(cosT), 4.2) + Math.pow(Math.abs(sinT), 4.2), 1 / 4.2);
      const ripple =
        1 +
        (Math.cos(lobes * theta + phaseRad + p1) * 0.45 +
          Math.sin((lobes + 2) * theta + p2) * 0.25) *
          wobble *
          0.35;
      x = cosT * sqWeight * ripple;
      y = sinT * sqWeight * ripple;
    } else if (shapeType === "kidney") {
      const a = theta - phaseRad;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const indent = Math.exp(-Math.pow((sa + 0.15) * 1.85, 2)) * (ca > 0 ? ca : 0);
      const r = 1 - indent * (0.34 + pinch * 0.45) + Math.cos(2 * theta + p1) * wobble * 0.16;
      x = cosT * r;
      y = sinT * r;
    } else if (shapeType === "peanut") {
      const waist = Math.pow(Math.abs(sinT), 2.15);
      const asym = Math.cos(lobes * theta + phaseRad + p1) * wobble * 0.28;
      const r = (1 - waist * (0.28 + pinch * 0.52)) * (1 + asym);
      x = cosT * r;
      y = sinT * r;
    } else if (shapeType === "teardrop") {
      const a = theta - phaseRad;
      const pull = Math.max(0, -Math.sin(a));
      const r = 1 - Math.pow(Math.cos(a), 2) * (0.14 + pinch * 0.28) * (0.4 + pull * 0.8);
      x = cosT * r * (1 - pull * (0.15 + pinch * 0.35));
      y = sinT * r * (1 + pull * 0.28);
    } else if (shapeType === "cloud") {
      const topSide = Math.max(0, -sinT);
      const puffCount = clamp(Math.round(lobes), 3, 12);
      const dome = Math.pow(Math.abs(Math.sin(theta * (puffCount * 0.5) + phaseRad * 0.4)), 0.72);
      const flatBase = sinT > 0 ? 1 - Math.pow(sinT, 2.2) * 0.26 : 1;
      const r =
        flatBase *
        (0.84 + topSide * 0.18 + dome * (0.08 + pinch * 0.22)) *
        (1 + Math.sin(theta * 2 + p1) * wobble * 0.14);
      x = cosT * r;
      y = sinT * r;
    } else if (shapeType === "splat") {
      const multi =
        Math.cos(lobes * theta + phaseRad + p1) * 0.44 +
        Math.sin((lobes + 2) * theta - phaseRad * 0.5 + p2) * 0.3 +
        Math.cos((lobes * 2 - 1) * theta + p3) * 0.26;
      const r = 1 - pinch * 0.2 + multi * (wobble + pinch * 0.36);
      x = cosT * r;
      y = sinT * r;
    } else {
      const harmonic =
        Math.cos(lobes * theta + phaseRad + p1) * 0.52 +
        Math.sin((lobes - 1) * theta - phaseRad * 0.65 + p2) * 0.28 +
        Math.cos((lobes + 1) * theta + phaseRad * 0.4 + p3) * 0.14 +
        Math.sin((lobes + 2) * theta + p4) * 0.06;
      const r = 1 - wobble * 0.32 + harmonic * wobble * (0.85 + roundness * 0.35);
      x = cosT * r;
      y = sinT * r;
    }

    rawPoints.push({
      x: x * (1 + aspectBias * sinT),
      y: y * (1 - aspectBias * cosT),
    });
  }

  const pts = fitPointsIntoBounds(rawPoints, w, h, inset, preserveAspect);
  const cmds = [`M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`];
  appendCatmullRom(
    cmds,
    pts,
    { minX: inset * 0.15, maxX: w - inset * 0.15, minY: inset * 0.15, maxY: h - inset * 0.15 },
    tension,
    true,
  );
  cmds.push("Z");
  return cmds.join(" ");
}

function resolveSteppedMetrics(
  w: number,
  h: number,
  options?: SteppedStructureOptions,
) {
  const o = resolveSteppedOptions(options);
  const splitFrac = clamp(o.splitPercent, 10, 88) / 100;
  const depthFromPct =
    o.stepDepthPercent !== undefined
      ? h * (clamp(o.stepDepthPercent, 5, 74) / 100)
      : o.stepDepth ?? h * 0.22;
  const depth = clamp(depthFromPct, 10, h * 0.74);
  const slopeW = clamp(o.slopeWidth, 0, w * 0.4);
  const slopeCurve = clamp(o.slopeCurve, 0, 1);

  return { o, splitFrac, depth, slopeW, slopeCurve };
}

export function getSteppedPocketRect(
  width: number,
  height: number,
  options?: SteppedStructureOptions,
): SlotRect | null {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const { o, splitFrac, depth } = resolveSteppedMetrics(w, h, options);
  const pocketW = clamp(w * splitFrac, 36, w - 24);
  const pocketH = clamp(depth - 4, 20, h * 0.72);

  if (o.mode === "step-return") {
    return {
      left: (w - pocketW) * 0.5,
      top: o.corner.startsWith("top-") ? 0 : h - pocketH,
      width: pocketW,
      height: pocketH,
    };
  }

  return {
    left: o.corner.endsWith("-right") ? w - pocketW : 0,
    top: o.corner.startsWith("top-") ? 0 : h - pocketH,
    width: pocketW,
    height: pocketH,
  };
}

export function buildSteppedPath(
  width: number,
  height: number,
  options?: SteppedStructureOptions,
  inheritedRadii: CornerRadii = DEFAULT_RADII,
): string {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const { o, splitFrac, depth, slopeW, slopeCurve } = resolveSteppedMetrics(w, h, options);

  const corner: CornerPosition = o.corner;
  const mirrorX = corner === "bottom-right" || corner === "top-right";
  const mirrorY = corner === "top-left" || corner === "top-right";
  const { rTL, rTR, rBR, rBL } = mapMirroredRadii(
    inheritedRadii,
    mirrorX,
    mirrorY,
    o.curveRadius,
    Math.min(w, h) * 0.25,
  );

  let pts: Pt[];
  let radii: number[];

  if (o.mode === "step-return") {
    const pocketW = clamp(w * splitFrac, slopeW * 2 + 16, w - Math.max(rBL, rBR) * 2 - 20);
    const leftEdge = clamp((w - pocketW) * 0.5, rBL + 8, w - pocketW - rBR - 8);
    const rightEdge = leftEdge + pocketW;
    const slopeRightTop = Math.max(leftEdge + pocketW * 0.5, rightEdge - slopeW);
    const slopeLeftTop = Math.min(slopeRightTop, leftEdge + slopeW);
    const sr = Math.max(Math.min(rBL, 14) * 0.65, slopeCurve * 18);

    pts = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: w, y: h },
      { x: rightEdge, y: h },
      { x: slopeRightTop, y: h - depth },
      { x: slopeLeftTop, y: h - depth },
      { x: leftEdge, y: h },
      { x: 0, y: h },
    ];
    radii = [rTL, rTR, rBR, sr, sr, sr, sr, rBL];
  } else {
    const stepEndX = clamp(w * splitFrac, rBL + 8, w - slopeW - rBR - 8);
    const stepStartX = clamp(stepEndX + slopeW, stepEndX, w - rBR - 4);
    const sr = Math.max(
      Math.min(rBL, 14) * 0.5,
      slopeCurve * Math.min(slopeW * 0.72, depth * 0.75, 24),
    );

    pts = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: w, y: h },
      { x: stepStartX, y: h },
      { x: stepEndX, y: h - depth },
      { x: 0, y: h - depth },
    ];
    radii = [rTL, rTR, rBR, sr, sr, rBL];
  }

  return buildRoundedPolygonPath(
    pts.map((p) => mirrorPoint(p, w, h, mirrorX, mirrorY)),
    radii,
  );
}

export function getTabTickSlotRects(
  width: number,
  height: number,
  options?: TabTickStructureOptions,
): { tabRect: SlotRect; endRect: SlotRect } {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const o = resolveTabTickOptions(options);

  const tabH = clamp(o.tabHeight, 12, h * 0.44);
  const tabW = clamp(w * (clamp(o.tabWidthPercent, 16, 82) / 100), 28, w - 36);
  const slope = clamp(o.shoulderSlope, 4, w - tabW - 12);

  const isRight = o.position === "top-right" || o.position === "bottom-right";
  const isBottom = o.position === "bottom-left" || o.position === "bottom-right";

  const y = isBottom ? h - tabH : 0;
  const endWidth = Math.max(24, w - tabW - slope * 0.85);

  return {
    tabRect: { left: isRight ? w - tabW : 0, top: y, width: tabW, height: tabH },
    endRect: { left: isRight ? 0 : w - endWidth, top: y, width: endWidth, height: Math.max(20, tabH - 2) },
  };
}

export function buildTabTickPath(
  width: number,
  height: number,
  options?: TabTickStructureOptions,
  inheritedRadii: CornerRadii = DEFAULT_RADII,
): string {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const o = resolveTabTickOptions(options);

  const mirrorX = o.position === "top-right" || o.position === "bottom-right";
  const mirrorY = o.position === "bottom-left" || o.position === "bottom-right";

  const tabH = clamp(o.tabHeight, 10, h * 0.44);
  const tabW = clamp(w * (clamp(o.tabWidthPercent, 16, 82) / 100), 28, w - 36);
  const slope = clamp(o.shoulderSlope, 4, w - tabW - 12);
  const { rTL, rTR, rBR, rBL } = mapMirroredRadii(
    inheritedRadii,
    mirrorX,
    mirrorY,
    o.curveRadius,
    Math.min(w, h) * 0.22,
  );

  const sr = Math.max(
    Math.min(rTL, 14) * 0.4,
    clamp(o.smoothness, 0, 1) * Math.min(tabH * 0.85, slope * 0.9, 24),
  );

  const flatW =
    o.shape === "corner-tick"
      ? Math.max(18, tabW * 0.55)
      : o.shape === "skew-tab"
        ? Math.max(20, tabW - slope * 0.4)
        : tabW;
  const shoulderX = clamp(
    flatW + (o.shape === "corner-tick" ? slope * 1.1 : slope),
    flatW + (o.shape === "corner-tick" ? 8 : 4),
    w - rTR - (o.shape === "corner-tick" ? 8 : 4),
  );
  const shoulderR =
    o.shape === "corner-tick"
      ? sr * 1.15
      : o.shape === "skew-tab"
        ? Math.min(sr, 10)
        : sr;

  const pts: Pt[] = [
    { x: 0, y: 0 },
    { x: flatW, y: 0 },
    { x: shoulderX, y: tabH },
    { x: w, y: tabH },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const radii = [rTL, shoulderR, shoulderR, rTR, rBR, rBL];

  return buildRoundedPolygonPath(
    pts.map((p) => mirrorPoint(p, w, h, mirrorX, mirrorY)),
    radii,
  );
}

interface ChamferEdgeSpec {
  side: EdgeSide;
  /** Edge axis start point (always left/top end for consistent positionPercent semantics) */
  axisStart: Pt;
  /** Axis unit vector pointing left->right (horiz) or top->bottom (vert) */
  axisDir: Pt;
  /** Inward normal pointing toward container center */
  inwardDir: Pt;
  /** Travel direction along clockwise polygon perimeter (1 = same as axisDir, -1 = reversed) */
  dirSign: 1 | -1;
  padA: number;
  padB: number;
  totalLen: number;
  maxDepth: number;
}

export function buildChamferPath(
  width: number,
  height: number,
  options?: ChamferStructureOptions,
): string {
  const w = Math.max(60, width);
  const h = Math.max(60, height);
  const o = resolveChamferOptions(options);

  const maxCut = Math.min(w, h) * 0.42;
  const tl = clamp(o.topLeft, 0, maxCut);
  const tr = clamp(o.topRight, 0, maxCut);
  const br = clamp(o.bottomRight, 0, maxCut);
  const bl = clamp(o.bottomLeft, 0, maxCut);
  const cr = clamp(o.cornerRounding, 0, 18);

  const activeNotches = new Set<EdgeSide>(o.edgeNotches ?? []);
  const pts: Pt[] = [];
  const radii: number[] = [];

  const edges: ChamferEdgeSpec[] = [
    { side: "top", axisStart: { x: 0, y: 0 }, axisDir: { x: 1, y: 0 }, inwardDir: { x: 0, y: 1 }, dirSign: 1, padA: tl, padB: tr, totalLen: w, maxDepth: h * 0.34 },
    { side: "right", axisStart: { x: w, y: 0 }, axisDir: { x: 0, y: 1 }, inwardDir: { x: -1, y: 0 }, dirSign: 1, padA: tr, padB: br, totalLen: h, maxDepth: w * 0.34 },
    { side: "bottom", axisStart: { x: 0, y: h }, axisDir: { x: 1, y: 0 }, inwardDir: { x: 0, y: -1 }, dirSign: -1, padA: bl, padB: br, totalLen: w, maxDepth: h * 0.34 },
    { side: "left", axisStart: { x: 0, y: 0 }, axisDir: { x: 0, y: 1 }, inwardDir: { x: 1, y: 0 }, dirSign: -1, padA: tl, padB: bl, totalLen: h, maxDepth: w * 0.34 },
  ];

  for (const edge of edges) {
    const startOffset = edge.dirSign === 1 ? edge.padA : edge.totalLen - edge.padB;
    const endOffset = edge.dirSign === 1 ? edge.totalLen - edge.padB : edge.padA;

    const at = (offset: number, depth = 0): Pt => ({
      x: edge.axisStart.x + edge.axisDir.x * offset + edge.inwardDir.x * depth,
      y: edge.axisStart.y + edge.axisDir.y * offset + edge.inwardDir.y * depth,
    });

    pts.push(at(startOffset));
    radii.push(cr);

    const cfg = o.notchConfigs?.[edge.side];
    const enabled = cfg?.enabled ?? activeNotches.has(edge.side);
    const usableLen = edge.totalLen - edge.padA - edge.padB - 8;

    if (enabled && usableLen >= 24) {
      const nw = clamp(cfg?.width ?? o.notchWidth, 20, usableLen * 0.86);
      const nd = clamp(cfg?.depth ?? o.notchDepth, 4, edge.maxDepth);
      const posPct = clamp(cfg?.positionPercent ?? o.notchPositionPercent, 10, 90) / 100;
      const slope = clamp(cfg?.slope ?? o.notchSlope, 2, nw * 0.36);
      const curve = clamp(cfg?.curve ?? o.notchCurve, 0, 22);

      const center = clamp(
        edge.padA + 4 + usableLen * posPct,
        edge.padA + nw / 2 + 4,
        edge.totalLen - edge.padB - nw / 2 - 4,
      );
      const entryOffset = center - edge.dirSign * (nw / 2);
      const exitOffset = center + edge.dirSign * (nw / 2);

      pts.push(
        at(entryOffset, 0),
        at(entryOffset + edge.dirSign * slope, nd),
        at(exitOffset - edge.dirSign * slope, nd),
        at(exitOffset, 0),
      );
      radii.push(curve, curve, curve, curve);
    }

    pts.push(at(endOffset));
    radii.push(cr);
  }

  const slant = clamp(o.slant, 0, w * 0.35);
  if (slant) {
    for (const p of pts) p.x = p.x * (1 - slant / w) + slant * (1 - p.y / h);
  }
  return buildRoundedPolygonPath(pts, radii);
}

export function buildWavePath(
  width: number,
  height: number,
  options?: WaveStructureOptions,
  phaseOverrideDeg?: number,
  inheritedRadii: CornerRadii = DEFAULT_RADII,
): string {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const o = resolveWaveOptions(options);

  const amp = clamp(o.amplitude, 2, Math.min(w, h) * 0.18);
  const waves = clamp(o.waves, 1, 14);
  const variance = clamp(o.depthVariance ?? 0.45, 0, 1);
  const asym = clamp(o.asymmetry ?? 0.25, -0.8, 0.8);
  const phase = (((phaseOverrideDeg ?? o.phase) || 0) * Math.PI) / 180;
  const seedShift = pseudoNoise(o.seed ?? 11, 5) * Math.PI * 2;

  const hasTop = o.edges === "top" || o.edges === "top-bottom" || o.edges === "all";
  const hasBottom = o.edges === "bottom" || o.edges === "top-bottom" || o.edges === "all";
  const hasSides = o.edges === "all";

  const maxR = Math.min(w, h) * 0.24;
  const rTL = clamp(o.curveRadius ?? inheritedRadii.tl, 0, maxR);
  const rTR = clamp(o.curveRadius ?? inheritedRadii.tr, 0, maxR);
  const rBR = clamp(o.curveRadius ?? inheritedRadii.br, 0, maxR);
  const rBL = clamp(o.curveRadius ?? inheritedRadii.bl, 0, maxR);

  const topBase = hasTop ? amp : 0;
  const bottomBase = hasBottom ? h - amp : h;
  const leftBase = hasSides ? amp : 0;
  const rightBase = hasSides ? w - amp : w;

  const evalWaveOffset = (t: number): number => {
    const skewedT = clamp(t + asym * 0.14 * Math.sin(t * Math.PI), 0, 1);
    const angle = skewedT * waves * Math.PI * 2 + phase;

    if (o.style === "scallop") {
      return (Math.abs(Math.sin(angle * 0.5)) - 0.55) * amp * 1.15;
    }
    if (o.style === "liquid-drip") {
      const primary = Math.sin(angle);
      const sec = Math.sin(angle * 1.65 + seedShift) * (0.45 * variance + 0.18);
      const env = 0.72 + 0.45 * variance * Math.cos(skewedT * Math.PI * 2 + seedShift * 0.5);
      return (primary * 0.72 + sec) * amp * env * 0.78;
    }
    if (o.style === "swoop") {
      const sweep =
        Math.sin(skewedT * Math.PI * (1 + Math.max(0.5, waves * 0.35)) + phase * 0.5) *
        (0.85 + asym * (skewedT - 0.5));
      const secondary = Math.cos(skewedT * Math.PI * 2.5 + seedShift) * variance * 0.32;
      return (sweep * 0.8 + secondary) * amp * 0.92;
    }
    if (o.style === "peak") {
      const s = Math.sin(angle);
      return (Math.sign(s) * Math.pow(Math.abs(s), 0.72) + asym * 0.18 * Math.sin(angle * 2)) * amp * 0.86;
    }
    if (o.style === "ribbon") {
      return (Math.sin(angle) * 0.65 + Math.cos(angle * 2 + phase * 0.5) * 0.35 * (0.4 + variance)) * amp * 0.9;
    }
    return Math.sin(angle) * amp * 0.85;
  };

  const stepsX = Math.max(24, Math.round(waves * 8));
  const stepsY = Math.max(16, Math.round(waves * 5));
  const cmds: string[] = [];

  const startY = topBase + (hasTop ? clamp(evalWaveOffset(0), -amp, h * 0.35 - topBase) : rTL);
  cmds.push(`M ${fmt(leftBase)} ${fmt(startY)}`);

  if (hasTop) {
    const topPts = Array.from({ length: stepsX + 1 }, (_, i) => {
      const t = i / stepsX;
      return { x: leftBase + t * (rightBase - leftBase), y: clamp(topBase + evalWaveOffset(t), 0.5, h * 0.36) };
    });
    appendCatmullRom(cmds, topPts, { minX: leftBase, maxX: rightBase, minY: 0.5, maxY: h * 0.36 }, 1, false);
  } else {
    cmds.push(`L ${fmt(rightBase - rTR)} ${fmt(topBase)}`);
    if (rTR > 0.25) cmds.push(`Q ${fmt(rightBase)} ${fmt(topBase)} ${fmt(rightBase)} ${fmt(topBase + rTR)}`);
  }

  if (hasSides) {
    const yStart = topBase + (hasTop ? evalWaveOffset(1) : rTR);
    const yEnd = bottomBase - (hasBottom ? evalWaveOffset(0) : rBR);
    const rightPts = Array.from({ length: stepsY + 1 }, (_, i) => {
      const t = i / stepsY;
      return { x: clamp(rightBase - evalWaveOffset(t), w * 0.64, w - 0.5), y: yStart + t * (yEnd - yStart) };
    });
    appendCatmullRom(cmds, rightPts, { minX: w * 0.64, maxX: w - 0.5, minY: 0.5, maxY: h - 0.5 }, 1, false);
  } else {
    const endRightY = hasBottom ? clamp(bottomBase - evalWaveOffset(0), h * 0.64, h - 0.5) : bottomBase - rBR;
    cmds.push(`L ${fmt(rightBase)} ${fmt(endRightY)}`);
    if (!hasBottom && rBR > 0.25) cmds.push(`Q ${fmt(rightBase)} ${fmt(bottomBase)} ${fmt(rightBase - rBR)} ${fmt(bottomBase)}`);
  }

  if (hasBottom) {
    const botPts = Array.from({ length: stepsX + 1 }, (_, i) => {
      const t = i / stepsX;
      return { x: rightBase - t * (rightBase - leftBase), y: clamp(bottomBase - evalWaveOffset(t), h * 0.64, h - 0.5) };
    });
    appendCatmullRom(cmds, botPts, { minX: leftBase, maxX: rightBase, minY: h * 0.64, maxY: h - 0.5 }, 1, false);
  } else {
    cmds.push(`L ${fmt(leftBase + rBL)} ${fmt(bottomBase)}`);
    if (rBL > 0.25) cmds.push(`Q ${fmt(leftBase)} ${fmt(bottomBase)} ${fmt(leftBase)} ${fmt(bottomBase - rBL)}`);
  }

  if (hasSides) {
    const yStart = bottomBase - (hasBottom ? evalWaveOffset(1) : rBL);
    const leftPts = Array.from({ length: stepsY + 1 }, (_, i) => {
      const t = i / stepsY;
      return { x: clamp(leftBase + evalWaveOffset(1 - t), 0.5, w * 0.36), y: yStart + t * (startY - yStart) };
    });
    appendCatmullRom(cmds, leftPts, { minX: 0.5, maxX: w * 0.36, minY: 0.5, maxY: h - 0.5 }, 1, false);
  } else {
    cmds.push(`L ${fmt(leftBase)} ${fmt(startY)}`);
    if (!hasTop && rTL > 0.25) cmds.push(`Q ${fmt(leftBase)} ${fmt(topBase)} ${fmt(leftBase + rTL)} ${fmt(topBase)}`);
  }

  cmds.push("Z");
  return cmds.join(" ");
}

function getScoopCornerGeometry(
  cfg: ResolvedScoopCorner,
  maxAllowed: number,
): { R: number; F: number } {
  const R = clamp(cfg.radius, 12, maxAllowed);
  const F = clamp(cfg.flare, 0, Math.min(R * 0.42, 30));
  return { R, F };
}

export function getScoopCornerSlotRects(
  width: number,
  height: number,
  options?: ScoopStructureOptions,
): Partial<Record<CornerPosition, SlotRect>> {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const o = resolveScoopOptions(options);
  const maxR = Math.min(w, h) * 0.42;

  const rects: Partial<Record<CornerPosition, SlotRect>> = {};
  const map: [CornerPosition, ResolvedScoopCorner][] = [
    ["top-left", o.topLeft],
    ["top-right", o.topRight],
    ["bottom-right", o.bottomRight],
    ["bottom-left", o.bottomLeft],
  ];

  for (const [pos, cfg] of map) {
    if (!cfg.enabled) continue;
    const { R } = getScoopCornerGeometry(cfg, maxR);
    const size = Math.max(18, R - clamp(cfg.contentInset, 0, R * 0.35));
    rects[pos] = {
      left: pos.endsWith("-right") ? w - size : 0,
      top: pos.startsWith("bottom-") ? h - size : 0,
      width: size,
      height: size,
    };
  }

  return rects;
}

interface ScoopCornerBasis {
  origin: Pt;
  inDir: Pt;
  outDir: Pt;
  cfg: ResolvedScoopCorner;
  normalR: number;
}

function appendScoopCorner(
  cmds: string[],
  basis: ScoopCornerBasis,
  maxR: number,
): void {
  const { origin, inDir, outDir, cfg, normalR } = basis;
  const pt = (u: number, v: number): Pt => ({
    x: origin.x - u * inDir.x + v * outDir.x,
    y: origin.y - u * inDir.y + v * outDir.y,
  });

  if (!cfg.enabled) {
    const pStart = pt(normalR, 0);
    cmds.push(`L ${fmt(pStart.x)} ${fmt(pStart.y)}`);
    if (normalR > 0.25) {
      const pEnd = pt(0, normalR);
      cmds.push(`Q ${fmt(origin.x)} ${fmt(origin.y)} ${fmt(pEnd.x)} ${fmt(pEnd.y)}`);
    }
    return;
  }

  const { R, F } = getScoopCornerGeometry(cfg, maxR);
  const arcR = Math.max(6, R - F);
  const entry = pt(R + F, 0);
  const pBevelStart = pt(R, F);
  const pBevelEnd = pt(F, R);
  const exit = pt(0, R + F);

  cmds.push(`L ${fmt(entry.x)} ${fmt(entry.y)}`);

  if (cfg.shape === "bevel") {
    cmds.push(
      `L ${fmt(pBevelStart.x)} ${fmt(pBevelStart.y)}`,
      `L ${fmt(pBevelEnd.x)} ${fmt(pBevelEnd.y)}`,
      `L ${fmt(exit.x)} ${fmt(exit.y)}`,
    );
    return;
  }

  if (F > 0.3) {
    const q1 = pt(R, 0);
    cmds.push(`Q ${fmt(q1.x)} ${fmt(q1.y)} ${fmt(pBevelStart.x)} ${fmt(pBevelStart.y)}`);
  }

  if (cfg.shape === "notch") {
    const innerR = Math.min(arcR * 0.45, 16);
    const pCornerBefore = pt(R, R - innerR);
    const pCornerPivot = pt(R, R);
    const pCornerAfter = pt(R - innerR, R);
    cmds.push(
      `L ${fmt(pCornerBefore.x)} ${fmt(pCornerBefore.y)}`,
      `Q ${fmt(pCornerPivot.x)} ${fmt(pCornerPivot.y)} ${fmt(pCornerAfter.x)} ${fmt(pCornerAfter.y)}`,
      `L ${fmt(pBevelEnd.x)} ${fmt(pBevelEnd.y)}`,
    );
  } else {
    cmds.push(`A ${fmt(arcR)} ${fmt(arcR)} 0 0 0 ${fmt(pBevelEnd.x)} ${fmt(pBevelEnd.y)}`);
  }

  if (F > 0.3) {
    const q2 = pt(0, R);
    cmds.push(`Q ${fmt(q2.x)} ${fmt(q2.y)} ${fmt(exit.x)} ${fmt(exit.y)}`);
  }
}

export function buildScoopPath(
  width: number,
  height: number,
  options?: ScoopStructureOptions,
  inheritedRadii: CornerRadii = DEFAULT_RADII,
): string {
  const w = Math.max(80, width);
  const h = Math.max(80, height);
  const o = resolveScoopOptions(options);

  const maxR = Math.min(w, h) * 0.42;
  const maxNormalR = Math.min(w, h) * 0.32;
  const tlG = o.topLeft.enabled ? getScoopCornerGeometry(o.topLeft, maxR) : null;
  const startX = tlG ? tlG.R + tlG.F : clamp(inheritedRadii.tl, 0, maxNormalR);

  const cmds: string[] = [`M ${fmt(startX)} 0`];
  const corners: ScoopCornerBasis[] = [
    { origin: { x: w, y: 0 }, inDir: { x: 1, y: 0 }, outDir: { x: 0, y: 1 }, cfg: o.topRight, normalR: clamp(inheritedRadii.tr, 0, maxNormalR) },
    { origin: { x: w, y: h }, inDir: { x: 0, y: 1 }, outDir: { x: -1, y: 0 }, cfg: o.bottomRight, normalR: clamp(inheritedRadii.br, 0, maxNormalR) },
    { origin: { x: 0, y: h }, inDir: { x: -1, y: 0 }, outDir: { x: 0, y: -1 }, cfg: o.bottomLeft, normalR: clamp(inheritedRadii.bl, 0, maxNormalR) },
    { origin: { x: 0, y: 0 }, inDir: { x: 0, y: -1 }, outDir: { x: 1, y: 0 }, cfg: o.topLeft, normalR: clamp(inheritedRadii.tl, 0, maxNormalR) },
  ];

  for (const basis of corners) {
    appendScoopCorner(cmds, basis, maxR);
  }

  cmds.push("Z");
  return cmds.join(" ");
}
