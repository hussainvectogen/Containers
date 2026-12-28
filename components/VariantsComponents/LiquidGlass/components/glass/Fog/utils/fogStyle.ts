import type { CSSProperties } from "react";
import {
  clamp,
  diffusionAmount,
  parseFogColorRgba,
  SMOKE_LAYER_PROFILES,
  smokeDensityGain,
  veilAlpha,
  type LayerMotionState,
  type ResolvedFog,
  type SmokeLayerId,
} from "./fogMath";

const baseLayer: CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: "inherit",
  pointerEvents: "none",
  zIndex: 2,
};

/** Applies normalized alpha to HEX, RGB, or RGBA CSS color strings. */
const tone = (color: string, alpha: number) =>
  `color-mix(in srgb, ${color} ${(clamp(alpha, 0, 1) * 100).toFixed(2)}%, transparent)`;

export function diffusionStyle(fog: ResolvedFog): CSSProperties {
  const blurPx = clamp(fog.blur, 0, 60);
  const filter = `blur(${blurPx.toFixed(2)}px)`;

  return {
    ...baseLayer,
    backdropFilter: filter,
    WebkitBackdropFilter: filter,
    opacity: diffusionAmount(fog),
    // subtle tint helps the blur feel like smoke medium, but density remains canvas-driven
    backgroundColor: tone(fog.color, clamp(0.02 + diffusionAmount(fog) * 0.18, 0, 0.12)),
  };
}

export function veilClipStyle(): CSSProperties {
  return { ...baseLayer, overflow: "hidden" };
}

export function smokeCanvasStyle(zIndex: number): CSSProperties {
  return {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    display: "block",
    borderRadius: "inherit",
    pointerEvents: "none",
    zIndex,
  };
}

/** Backwards-compatible non-blocking style helper kept for static consumers. */
export function shadowStyle(_strength: number): CSSProperties {
  return smokeCanvasStyle(2);
}

export function veilRimStyle(fog: ResolvedFog): CSSProperties {
  const { intensity } = fog;

  return {
    position: "absolute",
    inset: 0,
    borderRadius: "inherit",
    pointerEvents: "none",
    zIndex: 4,
    boxShadow: [
      `inset 0 1px 0 ${tone("#FFFFFF", 0.35 + 0.25 * intensity)}`,
      `inset 0 0 18px ${tone("#FFFFFF", 0.06 + 0.14 * intensity)}`,
    ].join(", "),
  };
}

/** Backwards-compatible minimal veil style helper. */
export function veilStyle(fog: ResolvedFog): CSSProperties {
  return {
    ...baseLayer,
    opacity: veilAlpha(fog),
  };
}

/* ───────────── Shared GPU WebGL Volumetric 3D Smoke Engine ───────────── */

export interface SmokeRenderParams {
  layerId: SmokeLayerId;
  fog: ResolvedFog;
  motion: LayerMotionState;
  time: number;
  width: number;
  height: number;
  targetCanvas: HTMLCanvasElement;
}

export interface SmokeShadowRenderParams {
  fog: ResolvedFog;
  motion: LayerMotionState;
  time: number;
  width: number;
  height: number;
  targetCanvas: HTMLCanvasElement;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  varying vec2 v_uv;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_depth;
  uniform float u_seed;
  uniform float u_scale;
  uniform float u_density;
  uniform float u_softness;
  uniform float u_shadowStrength;
  uniform float u_wispSharpness;
  uniform float u_isShadow;
  uniform vec2 u_offset;
  uniform vec2 u_flow;
  uniform vec2 u_shear;
  uniform float u_energy;
  uniform vec3 u_color;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    // Quintic C2 interpolation prevents axial grid artifacts
    vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);

    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);

    return mix(nxy0, nxy1, u.z);
  }

  const mat2 OCTAVE_ROT = mat2(0.80, 0.60, -0.60, 0.80);

  float fbm3(vec3 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amp * noise3(p);
      p.xy = OCTAVE_ROT * p.xy * 2.02 + vec2(17.1, 31.7);
      p.z = p.z * 1.94 + 5.3;
      amp *= 0.5;
    }
    return value;
  }

  float fbm2Fast(vec3 p) {
    float v = 0.5 * noise3(p);
    p.xy = OCTAVE_ROT * p.xy * 2.05 + vec2(11.3, 19.9);
    p.z = p.z * 1.85 + 3.1;
    v += 0.25 * noise3(p);
    return v;
  }

  float computeVolumetricField(vec2 coord, float t, float seed, out float wispTerm) {
    // Low-frequency domain warp creates natural puff clusters instead of folded cloth ribbons.
    float qx = fbm2Fast(vec3(coord * 0.58, t * 0.36 + seed));
    float qy = fbm2Fast(vec3(coord * 0.58 + vec2(5.2, 1.3), t * 0.36 + seed + 3.7));
    vec2 warp = (vec2(qx, qy) - 0.375) * (0.62 + 0.45 * u_energy);
    vec2 swirl = vec2(qy - 0.375, -(qx - 0.375)) * (0.28 + 0.25 * u_energy);

    vec2 p1 = coord + warp + swirl;
    p1 -= u_shear * (0.12 + 0.16 * qy) * (0.28 + 0.28 * u_depth);

    float rx = fbm2Fast(vec3(p1 * 0.98 + vec2(1.7, 9.2), t * 0.46 + seed + 6.4));
    float ry = fbm2Fast(vec3(p1 * 0.98 + vec2(8.3, 2.8), t * 0.46 + seed + 9.1));
    vec2 fineWarp = vec2(ry - 0.375, -(rx - 0.375)) * (0.22 + 0.18 * u_energy);
    vec2 p2 = p1 + fineWarp;

    // Soft billowing body
    float rawBody = fbm3(vec3(p2 * 0.78, t * 0.46 + seed + 13.5));
    float gapCarve = fbm2Fast(vec3(p1 * 0.54 + vec2(12.4, 4.1), t * 0.30 + seed + 2.2));
    float openVoid = smoothstep(0.18, 0.62, gapCarve);

    float softnessLift = mix(0.02, 0.24, u_softness);
    float body = smoothstep(0.24 - softnessLift, 0.78 + softnessLift * 0.30, rawBody);
    body = pow(max(body, 0.0001), mix(1.10, 0.86, u_softness)) * (0.26 + 0.74 * openVoid);

    // Broad soft wisps (not sharp ridges)
    float wispNoise = fbm3(vec3(p2 * mix(1.0, 1.45, u_depth) + fineWarp * 0.35, t * 0.56 + seed + 19.7));
    float wispMask = smoothstep(0.44 - softnessLift * 0.18, 0.92, wispNoise);
    float wispPow = mix(1.6, 1.05, clamp(u_wispSharpness * (1.0 - 0.70 * u_softness), 0.0, 1.0));
    wispTerm = pow(max(wispMask, 0.0001), wispPow) * smoothstep(0.22, 0.76, rawBody) * (0.22 + 0.38 * u_wispSharpness);

    float depthBody = mix(0.94, 0.80, u_depth);
    float depthWisp = mix(0.08, 0.26, u_depth);
    return clamp(body * depthBody + wispTerm * depthWisp, 0.0, 1.0);
  }

  void main() {
    // Convert WebGL bottom-left UV to DOM top-left centered coordinates (dx right, dy down)
    vec2 centered = vec2(v_uv.x - 0.5, 0.5 - v_uv.y);
    float minDim = max(1.0, min(u_resolution.x, u_resolution.y));
    vec2 aspectUV = vec2(
      centered.x * (u_resolution.x / minDim),
      centered.y * (u_resolution.y / minDim)
    );

    // Dynamic smoke cast shadow shifts opposite upper-left key light (down and right)
    vec2 lightDir = normalize(vec2(-0.66, -0.75));
    vec2 castShift = u_isShadow > 0.5 ? (-lightDir * (0.06 + 0.05 * u_depth)) : vec2(0.0);

    // Depth parallax: foreground reacts more, background lags deeper in glass
    float parallax = mix(0.72, 1.28, u_depth);
    vec2 sampleP = aspectUV - (u_offset + u_flow) * parallax - castShift;

    float depthPersp = mix(1.10, 0.90, u_depth);
    vec2 coord = sampleP * u_scale * depthPersp + vec2(u_depth * 3.1, -u_depth * 2.4);

    float wisp = 0.0;
    float density = computeVolumetricField(coord, u_time, u_seed, wisp);

    // Soft glass perimeter taper keeps plumes comfortably enclosed without rectangular seams
    vec2 boxEdge = abs(v_uv - 0.5) * 2.0;
    float distEdge = max(boxEdge.x, boxEdge.y);
    float wallFade = 1.0 - smoothstep(0.72, 1.0, distEdge);
    float centerBreath = 0.90 + 0.10 * smoothstep(1.15, 0.15, length(centered));

    float shapedDensity = clamp(density * (0.22 + 0.78 * wallFade) * centerBreath, 0.0, 1.0);
    vec3 tint = clamp(u_color, 0.0, 1.0);

    // Dedicated volumetric cast-shadow pass (matches the moving clouds rather than a static box)
    if (u_isShadow > 0.5) {
      float shadowAlpha = clamp(pow(max(shapedDensity, 0.0001), 0.95) * u_density, 0.0, 0.72);
      if (shadowAlpha < 0.002) {
        gl_FragColor = vec4(0.0);
        return;
      }
      vec3 shadowRgb = mix(vec3(0.02, 0.03, 0.05), tint * vec3(0.14, 0.12, 0.16), 0.22);
      gl_FragColor = vec4(shadowRgb * shadowAlpha, shadowAlpha);
      return;
    }

    // Directional 3D volumetric self-shadowing & forward ridge light scattering
    float shadowStep = mix(0.22, 0.11, u_depth);
    float dummyW = 0.0;
    float lightSample = computeVolumetricField(coord + lightDir * shadowStep, u_time, u_seed, dummyW);

    float occlusion = clamp(lightSample * (0.95 + 1.10 * u_shadowStrength), 0.0, 1.0);
    float slopeLit = clamp((density - lightSample) * 3.0, 0.0, 1.0);

    float alpha = clamp(shapedDensity * u_density, 0.0, 0.92);
    if (alpha < 0.002) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // True preset-color preservation across lit highlights, mid smoke body, and occluded creases
    vec3 highlightTone = mix(tint, min(vec3(1.0), tint * 1.16 + vec3(0.14)), 0.42);
    vec3 midTone = tint;
    vec3 deepShadowTone = tint * vec3(0.34, 0.30, 0.38) + vec3(0.01, 0.015, 0.03);

    vec3 shaded = mix(midTone, deepShadowTone, clamp(occlusion * (0.35 + 0.45 * u_shadowStrength), 0.0, 0.84));
    shaded = mix(shaded, highlightTone, clamp(slopeLit * (0.40 + 0.22 * u_depth) + wisp * 0.18, 0.0, 0.78));
    shaded = mix(shaded, midTone, clamp(u_softness * 0.16, 0.0, 0.28));

    // Premultiplied alpha output for halo-free compositing
    gl_FragColor = vec4(shaded * alpha, alpha);
  }
`;

interface GlEngine {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

let sharedEngine: GlEngine | null = null;
let webglUnavailable = false;
let fallbackTileCanvas: HTMLCanvasElement | null = null;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function getSharedGlEngine(): GlEngine | null {
  if (webglUnavailable || typeof document === "undefined") return null;
  if (sharedEngine && !sharedEngine.gl.isContextLost()) {
    return sharedEngine;
  }

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });

  if (!gl) {
    webglUnavailable = true;
    return null;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    webglUnavailable = true;
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    webglUnavailable = true;
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    webglUnavailable = true;
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    webglUnavailable = true;
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uniformNames = [
    "u_resolution",
    "u_time",
    "u_depth",
    "u_seed",
    "u_scale",
    "u_density",
    "u_softness",
    "u_shadowStrength",
    "u_wispSharpness",
    "u_isShadow",
    "u_offset",
    "u_flow",
    "u_shear",
    "u_energy",
    "u_color",
  ];

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of uniformNames) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    sharedEngine = null;
  });

  sharedEngine = { canvas, gl, program, buffer, uniforms };
  return sharedEngine;
}

/** Deterministic CPU curl-noise tile fallback if WebGL is unavailable. */
function getFallbackNoiseTile(): HTMLCanvasElement {
  if (fallbackTileCanvas) return fallbackTileCanvas;

  const size = 192;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;

  const img = ctx.createImageData(size, size);
  const data = img.data;

  const hash2 = (x: number, y: number) => {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  };

  const tileNoise = (u: number, v: number, freq: number) => {
    const x = u * freq;
    const y = v * freq;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const x0 = ((ix % freq) + freq) % freq;
    const x1 = (x0 + 1) % freq;
    const y0 = ((iy % freq) + freq) % freq;
    const y1 = (y0 + 1) % freq;

    const a = hash2(x0, y0);
    const b = hash2(x1, y0);
    const c = hash2(x0, y1);
    const d = hash2(x1, y1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const n1 = tileNoise(u, v, 4);
      const n2 = tileNoise(u + n1 * 0.22, v - n1 * 0.18, 8);
      const n3 = tileNoise(u - n2 * 0.16, v + n2 * 0.21, 16);
      const ridge = 1 - Math.abs(n3 * 2 - 1);
      const density = clamp(Math.pow(clamp(n1 * 0.5 + n2 * 0.35 + ridge * 0.3 - 0.24, 0, 1), 1.45), 0, 1);

      const idx = (py * size + px) * 4;
      const shade = Math.round(160 + 95 * ridge);
      data[idx] = shade;
      data[idx + 1] = shade;
      data[idx + 2] = shade;
      data[idx + 3] = Math.round(density * 195);
    }
  }

  ctx.putImageData(img, 0, 0);
  fallbackTileCanvas = tile;
  return tile;
}

const parsedColorCache = new Map<string, { r: number; g: number; b: number; a: number }>();

function getCachedColor(color: string) {
  let rgba = parsedColorCache.get(color);
  if (!rgba) {
    rgba = parseFogColorRgba(color);
    if (parsedColorCache.size > 48) parsedColorCache.clear();
    parsedColorCache.set(color, rgba);
  }
  return rgba;
}

export function renderSmokeLayer({
  layerId,
  fog,
  motion,
  time,
  width,
  height,
  targetCanvas,
}: SmokeRenderParams): void {
  if (width <= 1 || height <= 1) return;

  const targetCtx = targetCanvas.getContext("2d");
  if (!targetCtx) return;

  const profile = SMOKE_LAYER_PROFILES[layerId];
  const color = getCachedColor(fog.color);
  const densityGain = smokeDensityGain(fog) * profile.opacityWeight * color.a;
  if (densityGain <= 0.002) {
    targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    return;
  }

  const simScale = Math.min(1, 560 / Math.max(width, height));
  const simW = Math.max(72, Math.round(width * simScale));
  const simH = Math.max(56, Math.round(height * simScale));

  if (targetCanvas.width !== simW || targetCanvas.height !== simH) {
    targetCanvas.width = simW;
    targetCanvas.height = simH;
  }

  const minDim = Math.max(1, Math.min(width, height));
  const offsetU = motion.offsetX / minDim;
  const offsetV = motion.offsetY / minDim;
  const flowU = motion.flowX / minDim;
  const flowV = motion.flowY / minDim;
  const shadowStrength = fog.shadow.enabled
    ? clamp(profile.shadowStrength * (0.35 + 0.95 * fog.shadow.intensity), 0, 1.6)
    : 0;
  const softness = clamp(fog.blur / 36, 0, 1);

  const engine = getSharedGlEngine();
  if (engine) {
    const { canvas: glCanvas, gl, program, uniforms } = engine;
    if (glCanvas.width !== simW || glCanvas.height !== simH) {
      glCanvas.width = simW;
      glCanvas.height = simH;
    }

    gl.viewport(0, 0, simW, simH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    gl.uniform2f(uniforms.u_resolution, simW, simH);
    gl.uniform1f(uniforms.u_time, time * profile.evolutionSpeed);
    gl.uniform1f(uniforms.u_depth, profile.depth);
    gl.uniform1f(uniforms.u_seed, profile.seedOffset);
    gl.uniform1f(uniforms.u_scale, profile.scale);
    gl.uniform1f(uniforms.u_density, densityGain);
    gl.uniform1f(uniforms.u_softness, softness);
    gl.uniform1f(uniforms.u_shadowStrength, shadowStrength);
    gl.uniform1f(uniforms.u_wispSharpness, profile.wispSharpness);
    gl.uniform1f(uniforms.u_isShadow, 0.0);
    gl.uniform2f(uniforms.u_offset, offsetU, offsetV);
    gl.uniform2f(uniforms.u_flow, flowU * 0.9, flowV * 0.9);
    gl.uniform2f(uniforms.u_shear, motion.shearX, motion.shearY);
    gl.uniform1f(uniforms.u_energy, motion.energy);
    gl.uniform3f(uniforms.u_color, color.r, color.g, color.b);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    targetCtx.clearRect(0, 0, simW, simH);
    targetCtx.drawImage(glCanvas, 0, 0, simW, simH);
    return;
  }

  // Fallback path (CPU Canvas2D tiled curl wisps tinted by fog.color)
  const tile = getFallbackNoiseTile();
  targetCtx.clearRect(0, 0, simW, simH);
  targetCtx.save();
  targetCtx.globalAlpha = clamp(densityGain * 0.78, 0, 0.82);

  const cx = simW * 0.5 + motion.offsetX * simScale;
  const cy = simH * 0.5 + motion.offsetY * simScale;
  const driftPhaseX = (time * 10 * profile.evolutionSpeed + motion.flowX * 0.4) % simW;
  const driftPhaseY = (time * 7 * profile.evolutionSpeed + motion.flowY * 0.4) % simH;

  targetCtx.translate(cx, cy);
  targetCtx.transform(1, motion.shearY * 0.08, motion.shearX * 0.08, 1, 0, 0);
  targetCtx.drawImage(
    tile,
    -simW * 0.75 + driftPhaseX * 0.35,
    -simH * 0.75 + driftPhaseY * 0.35,
    simW * 1.5,
    simH * 1.5
  );
  targetCtx.globalCompositeOperation = "source-atop";
  targetCtx.fillStyle = `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, 1)`;
  targetCtx.fillRect(-simW, -simH, simW * 2, simH * 2);
  targetCtx.restore();
}

/** Renders the dynamic 3D volumetric cast shadow of the drifting middle/foreground smoke clouds. */
export function renderSmokeShadowLayer({
  fog,
  motion,
  time,
  width,
  height,
  targetCanvas,
}: SmokeShadowRenderParams): void {
  if (width <= 1 || height <= 1) return;

  const targetCtx = targetCanvas.getContext("2d");
  if (!targetCtx) return;

  const color = getCachedColor(fog.color);
  const shadowGain =
    smokeDensityGain(fog) * clamp(fog.shadow.intensity, 0, 1) * (0.45 + 0.35 * color.a);
  if (!fog.shadow.enabled || fog.shadow.intensity <= 0 || shadowGain <= 0.002) {
    targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    return;
  }

  const profile = SMOKE_LAYER_PROFILES.middle;
  const simScale = Math.min(1, 400 / Math.max(width, height));
  const simW = Math.max(56, Math.round(width * simScale));
  const simH = Math.max(44, Math.round(height * simScale));

  if (targetCanvas.width !== simW || targetCanvas.height !== simH) {
    targetCanvas.width = simW;
    targetCanvas.height = simH;
  }

  const minDim = Math.max(1, Math.min(width, height));
  const offsetU = motion.offsetX / minDim;
  const offsetV = motion.offsetY / minDim;
  const flowU = motion.flowX / minDim;
  const flowV = motion.flowY / minDim;

  const engine = getSharedGlEngine();
  if (engine) {
    const { canvas: glCanvas, gl, program, uniforms } = engine;
    if (glCanvas.width !== simW || glCanvas.height !== simH) {
      glCanvas.width = simW;
      glCanvas.height = simH;
    }

    gl.viewport(0, 0, simW, simH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    gl.uniform2f(uniforms.u_resolution, simW, simH);
    gl.uniform1f(uniforms.u_time, time * profile.evolutionSpeed);
    gl.uniform1f(uniforms.u_depth, profile.depth);
    gl.uniform1f(uniforms.u_seed, profile.seedOffset);
    gl.uniform1f(uniforms.u_scale, profile.scale);
    gl.uniform1f(uniforms.u_density, shadowGain);
    gl.uniform1f(uniforms.u_softness, clamp(0.22 + fog.blur / 40, 0, 1));
    gl.uniform1f(uniforms.u_shadowStrength, clamp(fog.shadow.intensity, 0, 1));
    gl.uniform1f(uniforms.u_wispSharpness, 0.22);
    gl.uniform1f(uniforms.u_isShadow, 1.0);
    gl.uniform2f(uniforms.u_offset, offsetU, offsetV);
    gl.uniform2f(uniforms.u_flow, flowU * 0.9, flowV * 0.9);
    gl.uniform2f(uniforms.u_shear, motion.shearX, motion.shearY);
    gl.uniform1f(uniforms.u_energy, motion.energy);
    gl.uniform3f(uniforms.u_color, color.r, color.g, color.b);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    targetCtx.clearRect(0, 0, simW, simH);
    targetCtx.drawImage(glCanvas, 0, 0, simW, simH);
    return;
  }

  // Fallback dark silhouette shifted opposite key light
  const tile = getFallbackNoiseTile();
  targetCtx.clearRect(0, 0, simW, simH);
  targetCtx.save();
  targetCtx.globalAlpha = clamp(shadowGain * 0.7, 0, 0.6);
  targetCtx.translate(simW * 0.52 + motion.offsetX * simScale, simH * 0.54 + motion.offsetY * simScale);
  targetCtx.drawImage(tile, -simW * 0.75, -simH * 0.75, simW * 1.5, simH * 1.5);
  targetCtx.globalCompositeOperation = "source-atop";
  targetCtx.fillStyle = `rgba(${Math.round(color.r * 30)}, ${Math.round(color.g * 28)}, ${Math.round(color.b * 40)}, 1)`;
  targetCtx.fillRect(-simW, -simH, simW * 2, simH * 2);
  targetCtx.restore();
}
