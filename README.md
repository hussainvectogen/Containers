# @hussainvectogen/containers

A polymorphic, customizable React and Next.js Container component featuring **134 visual variants** across **8 design families**, **7 geometric SVG structures**, **3D optical Liquid Glass**, **GSAP timeline and ScrollTrigger animations**, **particle effects**, **light/dark theme switching**, and **scoped styling overrides**.

---

## 1. Introduction

`@hussainvectogen/containers` provides a single declarative `<Container>` component that decouples **surface visual theme** (`variant`), **outer geometric silhouette** (`structure`), **entrance/scroll/loop motion** (`animations`), and **scoped CSS overrides** (`variantOptions`, `containerStyle`, `innerStyle`).

It works out of the box in **React 18**, **React 19**, **Next.js App Router**, **Next.js Pages Router**, **TypeScript**, and **JavaScript** without requiring consumers to configure internal `@/` path aliases.

---

## 2. Features

- **134 Built-in Visual Variants** across 8 aesthetic families:
  - Gem frames (4): crystal, emerald, obsidian, rose.
  - `liquid-glass-1` .. `liquid-glass-40` (40 presets with 3D depth, refraction, lighting, fog, and specular edges)
  - `soft-ui-1` .. `soft-ui-40` (40 presets)
  - `neomorphism-1` .. `neomorphism-10` (10 presets)
  - `minimal-clean-1` .. `minimal-clean-10` (10 presets)
  - `plasma-1` .. `plasma-10` (10 presets)
  - `neon-cyber-1` .. `neon-cyber-10` (10 presets)
  - `claymorphism-1` .. `claymorphism-10` (10 presets)
- **7 Geometric Structures**: `simple`, `amoeba`, `stepped`, `tab-tick`, `chamfer`, `wave`, and `scoop`, with inherited or custom corner radii, SVG contour rims, specular highlights, and dedicated JSX slots (`notchContent`, `tabContent`, `endContent`, and corner `content`).
- **Real-Time 3D Liquid Glass Engine**: Configurable optical `glass`, `lighting`, `fog`, `edge` (3D bevel + outer slab), and `depth` (`dome`, `cavity`, `caustic`, `sheen`).
- **GSAP Animation Engine + 51 Built-in Presets**: Reveal, slide, fade, scale, bounce, rotate, spin, flip, pulse, shake, blur, zoom, plus custom Keyframe arrays, ScrollTrigger integration, pseudo-layer overrides, and 9 particle presets.
- **Scoped `variantOptions`**: Customize background, border, glow, hover, active, `::before`, `::after`, animation, and `plasma` gradients via props—including theme-aware `{ both, light, dark }` objects—without writing custom CSS selectors.
- **Theme Support**: Built-in `light` and `dark` mode resolution plus optional interactive theme toggle (`isThemeToggle`) and `Themed<T>` style objects.
- **Height-Stable Loading State**: `isLoading` and `LoadingTemplate` support for smooth loading transitions.
- **Schema Specification**: Exports `CONTAINER_CONFIG_SPEC` describing every prop's input type, value type, range/bounds, options, and defaults.
- **Dual Module Format**: Ships ESM (`dist/index.mjs`), CommonJS (`dist/index.cjs`), TypeScript declarations (`dist/index.d.ts` / `dist/index.d.cts`), and standalone CSS (`dist/styles.css`) without CSS reset side effects.

---

## 3. Installation

```bash
npm install @hussainvectogen/containers
```

Or using `yarn` / `pnpm`:

```bash
yarn add @hussainvectogen/containers
# or
pnpm add @hussainvectogen/containers
```

`gsap` and `@gsap/react` are installed automatically as dependencies. Make sure `react` (and `react-dom` in browser/SSR apps) is installed in your project.

All required package styles are **bundled and injected automatically** when you use `<Container>`—no CSS import is required in your root layout or app entry. (A standalone `@hussainvectogen/containers/styles.css` export also remains available if you want static stylesheet extraction.)

---

## 4. Requirements and Compatibility

| Requirement    | Supported Versions / Targets                                         |
| -------------- | -------------------------------------------------------------------- |
| React          | `^18.0.0 \|\| ^19.0.0` (peer dependency; externalized, not bundled)  |
| React DOM      | `^18.0.0 \|\| ^19.0.0` (optional peer dependency)                    |
| Next.js        | App Router (`"use client"` included in bundle banner) & Pages Router |
| Module Systems | ESM (`import`) & CommonJS (`require`)                                |
| Languages      | TypeScript (`.d.ts` & `.d.cts` included) & JavaScript                |
| Node.js        | `>= 18.0.0`                                                          |

---

## 5. Basic Usage

```tsx
import { Container } from "@hussainvectogen/containers";

export function Example() {
  return (
    <Container variant="liquid-glass-1" theme="light" structure="simple">
      Hello 3D Real Glass
    </Container>
  );
}
```

Both named and default imports are supported:

```tsx
import Container, {
  Container as NamedContainer,
} from "@hussainvectogen/containers";
```

---

## 6. All Available Container Props

All props match `ContainerProps` exported from `@hussainvectogen/containers`:

| Prop                  | Type                                                                                              | Default Behavior                                  | Description                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `children`            | `ReactNode`                                                                                       | `undefined`                                       | Content rendered inside the container.                                                                                        |
| `structure`           | `Structure` (`"simple" \| "amoeba" \| "stepped" \| "tab-tick" \| "chamfer" \| "wave" \| "scoop"`) | `"simple"`                                        | Outer geometric silhouette of the container.                                                                                  |
| `variant`             | `Variant` (134 preset keys, e.g. `"liquid-glass-1"`)                                              | `"soft-ui-1"`                                     | Visual aesthetic preset family and index.                                                                                     |
| `theme`               | `"light" \| "dark"`                                                                               | `"light"`                                         | Active visual color theme.                                                                                                    |
| `isThemeToggle`       | `boolean`                                                                                         | `false`                                           | Enables built-in light/dark toggle control on the container.                                                                  |
| `scale`               | `number` (`0.5` – `2.5`)                                                                          | `1`                                               | Scales the visual container shell/frame around unscaled `1:1` children.                                                       |
| `className`           | `string`                                                                                          | `""`                                              | Additional CSS/Tailwind classes applied to the container element.                                                             |
| `containerStyle`      | `OuterStyle \| Themed<OuterStyle>`                                                                | `undefined`                                       | Outer wrapper layout/spacing/border styles (`width`, `height`, `margin`, `borderRadius`, etc.).                               |
| `innerStyle`          | `InnerStyle \| Themed<InnerStyle>`                                                                | `undefined`                                       | Inner surface layout/alignment/visual styles (`display`, `flexDirection`, `gap`, `padding`, etc.).                            |
| `variantOptions`      | `ThemedVariantOptions`                                                                            | `undefined`                                       | Scoped CSS customization for `background`, `border`, `glow`, `hover`, `active`, `before`, `after`, `animation`, and `plasma`. |
| `structureOptions`    | `StructureOptions`                                                                                | `defaultStructureOptions`                         | Per-structure geometric parameters (`simple`, `amoeba`, `stepped`, `tab-tick`, `chamfer`, `wave`, `scoop`).                   |
| `liquidGlassSettings` | `DeepPartial<LiquidGlassSettings>`                                                                | Variant preset merged with `defaultGlassSettings` | Fine-grained 3D optical overrides for `liquid-glass-*` variants (`glass`, `lighting`, `fog`, `edge`, `depth`).                |
| `animations`          | `CentralAnimations` (`AnimationInput[]`)                                                          | `undefined`                                       | Array of GSAP entrance, loop, scroll-triggered, layer, or particle animations.                                                |
| `isLoading`           | `boolean`                                                                                         | `undefined`                                       | Explicitly controls whether the loading overlay/state is active.                                                              |
| `defaultLoadingTime`  | `number`                                                                                          | Variant-specific default                          | Declared on `ContainerProps` for custom loading duration configuration.                                                       |
| `LoadingTemplate`     | `ReactNode \| ComponentType`                                                                      | `undefined`                                       | Custom loading UI (React element or component, e.g. `<LoadingUI />`) rendered inside the active container surface while loading is active.   |

---

## 7. TypeScript Examples

```tsx
import React from "react";
import {
  Container,
  Sizes,
  type ContainerProps,
  type Variant,
  type Structure,
} from "@hussainvectogen/containers";

interface FeatureCardProps {
  title: string;
  description: string;
  variant?: Variant;
  structure?: Structure;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  variant = "liquid-glass-12",
  structure = "chamfer",
}) => {
  const containerStyle: ContainerProps["containerStyle"] = {
    both: {
      maxWidth: "460px",
      margin: Sizes.md,
    },
  };

  return (
    <Container
      variant={variant}
      theme="dark"
      structure={structure}
      containerStyle={containerStyle}
      innerStyle={{
        padding: Sizes["2xl"],
        display: "flex",
        flexDirection: "column",
        gap: Sizes.sm,
      }}
      structureOptions={{
        chamfer: {
          topLeft: 24,
          topRight: 8,
          bottomRight: 24,
          bottomLeft: 8,
          cornerRounding: 4,
          edgeNotches: ["top"],
          notchWidth: 96,
          notchDepth: 12,
        },
      }}
      animations={[
        {
          type: "fade-up",
          duration: 700,
          scroll: { enabled: true, once: true },
        },
      ]}
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm opacity-80">{description}</p>
    </Container>
  );
};
```

---

## 8. JavaScript Examples

```jsx
import React, { useState } from "react";
import { Container } from "@hussainvectogen/containers";

export function InteractiveCard() {
  const [theme, setTheme] = useState("light");

  return (
    <div>
      <button
        onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      >
        Switch Theme ({theme})
      </button>

      <Container
        variant="claymorphism-2"
        theme={theme}
        structure="simple"
        isThemeToggle
        innerStyle={{ padding: "24px", borderRadius: "20px" }}
        animations={[{ type: "bounce-in", duration: 800 }]}
      >
        <h2>Ready in Plain JavaScript</h2>
        <p>Works without TypeScript configuration or path aliases.</p>
      </Container>
    </div>
  );
}
```

---

## 9. Next.js App Router Example

The compiled package bundle includes the `"use client"` directive and injects its layered styles automatically (including React 19 hoisted `<style>` support during SSR), so you can import `<Container>` directly inside Server Components or Client Components without adding a CSS import to `app/layout.tsx`.

```tsx
// app/page.tsx
import { Container } from "@hussainvectogen/containers";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 p-10 flex items-center justify-center">
      <Container
        variant="liquid-glass-1"
        theme="dark"
        structure="simple"
        innerStyle={{ padding: "32px", maxWidth: "480px" }}
      >
        <h1 className="text-2xl font-bold text-white">Next.js App Router</h1>
        <p className="mt-2 text-slate-300">
          Server-rendered shell with client-side 3D Liquid Glass lighting and
          GSAP motion.
        </p>
      </Container>
    </main>
  );
}
```

For **Next.js Pages Router**, `<Container>` works identically without modifying `pages/_app.tsx`.

---

## 10. All Supported Variants

There are **134 built-in variants** in `varientsStylesList`, grouped into **8 families**:

| Family            | Variant Keys                            | Count | Visual Style Summary                                                                                                                         |
| ----------------- | --------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gem frames** | `crystal`, `emerald`, `obsidian`, `rose` | 4 | Faceted contour with pointer lighting and transparent center |
| **Liquid Glass**  | `liquid-glass-1` to `liquid-glass-40`   | 40    | Multi-layered 3D optical glass with bezel refraction, animated fog, surface lighting, edge bevel, and center dome/cavity/caustic/sheen depth |
| **Soft UI**       | `soft-ui-1` to `soft-ui-40`             | 40    | Soft tactile elevation surfaces with light/dark palette pairs                                                                                |
| **Neomorphism**   | `neomorphism-1` to `neomorphism-10`     | 10    | Extruded and debossed tactile soft-shadow surfaces                                                                                           |
| **Minimal Clean** | `minimal-clean-1` to `minimal-clean-10` | 10    | Crisp editorial borders, hairline frames, and balanced negative space                                                                        |
| **Plasma**        | `plasma-1` to `plasma-10`               | 10    | Animated plasma conic/gradient borders and glowing inner cards                                                                               |
| **Neon Cyber**    | `neon-cyber-1` to `neon-cyber-10`       | 10    | Cybernetic neon border beams, edge glow, and high-contrast sci-fi accents                                                                    |
| **Claymorphism**  | `claymorphism-1` to `claymorphism-10`   | 10    | Inflated 3D clay surfaces with inner highlights and soft outer depth shadows                                                                 |

You can enumerate all 134 variant keys at runtime via `Object.keys(varientsStylesList)`.

### Gem frames

Use `crystal`, `emerald`, `obsidian`, or `rose` with any structure. The demo at
`/builder/gems` uses a notched chamfer, a regular chamfer, a slanted chamfer and a raised tab.

```tsx
<Container
  variant="obsidian"
  structure="chamfer"
  structureOptions={{ chamfer: {
    slant: 48, topLeft: 0, bottomLeft: 0, topRight: 0, bottomRight: 0,
    cornerRounding: 0,
  } }}
  variantOptions={{ gem: {
    borderWidth: 16, depth: 8, fillOpacity: 0.15,
    lighting: true, lightIntensity: 1, lightAngle: 225, mouseTracking: true,
    reflections: true, glow: true, glowColor: "#9045ff", glowIntensity: 0.75,
    facetDensity: 0.8,
  } }}
>
  Content
</Container>
```

The center defaults to clear. Set `transparent: false` for solid fill or supply
`fillOpacity` (0–1) to override either mode. Simple frames reserve the border
width plus 12px per side by default. Shaped frames add the border to the
structure's safe insets. Use `innerStyle.padding` for custom spacing, subject
to the minimum clearance for shaped frames. Themed overrides merge per
property under `variantOptions.both.gem`, `light.gem` and `dark.gem`.

The renderer shades the contour on a 2D canvas. Depth controls the bevel
shading. Pointer tracking respects the reduced motion preference.

---

## 11. Theme Configuration

Every variant supports both `"light"` and `"dark"` palettes.

- `theme?: "light" | "dark"` sets the active theme (`"light"` by default).
- `isThemeToggle?: boolean` renders an interactive toggle control directly on the container.
- `containerStyle`, `innerStyle`, and `variantOptions` accept a `Themed<T>` object with `{ both, light, dark }` keys so styles switch cleanly when `theme` changes:

```tsx
<Container
  variant="neomorphism-4"
  theme="dark"
  isThemeToggle
  innerStyle={{
    both: { padding: "24px", borderRadius: "20px" },
    light: { background: "#eef2f6" },
    dark: { background: "#161b26" },
  }}
>
  Theme-aware content
</Container>
```

---

## 12. Structure Configuration

Pass `structure` along with matching keys under `structureOptions`:

### Supported Structures (`Structure`)

1. **`"simple"`** — Standard rectangular/rounded container shell supporting `StructureBaseOptions` (`scale`, `minHeight`, `safePadding`, etc.).
2. **`"amoeba"`** — Organic blobs and geometric hulls (`shapeType`: `"organic" | "circle" | "oval" | "squoval" | "kidney" | "peanut" | "teardrop" | "starfish" | "star" | "cloud" | "splat"`), with `uniformAspect`, `lobes`, `wobble`, `pinch`, `roundness`, `curvature`, `aspectBias`, `seed`, `phase`, `animate`, `speed`, `inset`.
3. **`"stepped"`** — Stepped edge cutouts (`mode`: `"corner-step" | "full-split" | "step-return"`), `corner`, `splitPercent`, `stepDepthPercent` (percentage of height so total height stays stable), `stepDepth`, `slopeWidth`, `curveRadius`, `slopeCurve`, plus `notchContent?: ReactNode`.
4. **`"tab-tick"`** — Folder tab / corner tick silhouettes (`shape`: `"raised-tab" | "corner-tick" | "skew-tab"`), `position`, `tabWidthPercent`, `tabHeight`, `shoulderSlope`, `curveRadius`, `smoothness`, plus `tabContent?: ReactNode` and `endContent?: ReactNode`.
5. **`"chamfer"`** — Diagonal corner cuts (`topLeft`, `topRight`, `bottomRight`, `bottomLeft`, `cornerRounding`) and multi-side edge notches (`edgeNotches`, `edgeNotch`, `notchWidth`, `notchDepth`, `notchPositionPercent`, `notchCurve`, `notchSlope`, `notchConfigs`).
6. **`"wave"`** — Sculpted wave contours (`edges`: `"bottom" | "top" | "top-bottom" | "all"`, `style`: `"sine" | "scallop" | "liquid-drip" | "swoop" | "peak" | "ribbon"`), `amplitude`, `waves`, `depthVariance`, `asymmetry`, `seed`, `phase`, `curveRadius`, `animate`, `speed`.
7. **`"scoop"`** — Independent concave corner cutouts (`topLeft`, `topRight`, `bottomRight`, `bottomLeft`), each supporting `{ enabled, radius, shape: "scoop" | "notch" | "bevel", flare, content, contentInset }`, plus `defaultRadius`, `defaultFlare`, and `defaultCorner`. Defaults automatically to `topRight` when no corner is explicitly configured.

### Shared `StructureBaseOptions` (supported across shaped structures)

- `scale?: number` (`0.5` – `2.5`, default `1`)
- `minHeight?: number | string`
- `rimStroke?: boolean` (default `true`)
- `rimWidth?: number` (default `1.5`)
- `rimColor?: string`
- `specularHighlight?: boolean` (default `true`)
- `shadowStrength?: number` (`0` – `1.4`, default `0.45`)
- `safePadding?: number | string`

```tsx
<Container
  variant="liquid-glass-6"
  theme="dark"
  structure="scoop"
  structureOptions={{
    scoop: {
      topRight: {
        enabled: true,
        radius: 60,
        shape: "scoop",
        flare: 14,
        content: (
          <span className="text-xs px-2 py-1 rounded bg-white/10">NEW</span>
        ),
      },
    },
  }}
>
  Scooped Corner Container with corner badge slot
</Container>
```

---

## 13. Custom Styling

You can customize styling at three levels:

1. **`className`** — Utility classes merged onto the container root.
2. **`containerStyle` (`OuterStyle`) & `innerStyle` (`InnerStyle`)** — Accept design-token keys from `Sizes` (`"none"`, `"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`, `"2xl"`, `"3xl"`, `"4xl"`, `"5xl"`, `"full"`, `"auto"`), numbers (px), or CSS strings:

```ts
Sizes = {
  none: "0px",
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "20px",
  "2xl": "24px",
  "3xl": "32px",
  "4xl": "40px",
  "5xl": "48px",
  full: "100%",
  auto: "auto",
};
```

3. **`variantOptions` (`ThemedVariantOptions`)** — Injects scoped CSS rules for the container instance (including pseudo-elements and `:hover` / `:active` states) without modifying global stylesheets:
   - Base styles: `className`, `background`, `color`, `border`, `borderColor`, `borderWidth`, `borderRadius`, `padding`, `shadow`, `boxShadow`, `opacity`, `filter`, `backdropFilter`, `transform`, `transition`
   - `glow`: `{ color, hoverColor, size, hoverSize, spread, hoverSpread, inset }`
   - `hover` & `active`: state overrides including `lift`, `scale`, `shadow`, `transform`
   - `before` & `after`: pseudo-element styles, gradients (`colors`, `gradientAngle`), animations, and `hover` transitions
   - `animation`: `{ enabled, target: "before" | "after" | "container", name, duration, hoverDuration, direction, timingFunction, iterationCount, delay, playState, pauseOnHover }`
   - `plasma`: `{ enabled, colors, hoverColors, gradientAngle, borderWidth, borderRadius, speed, hoverSpeed, direction, pauseOnHover, innerBackground, hoverInnerBackground, innerShadow, hoverInnerShadow, glowColor, hoverGlowColor, glowSize, hoverGlowSize }`

```tsx
<Container
  variant="plasma-2"
  theme="dark"
  variantOptions={{
    borderRadius: "20px",
    plasma: {
      colors: ["#06b6d4", "#6366f1", "#ec4899"],
      speed: 3,
      pauseOnHover: true,
    },
    hover: { lift: -4 },
  }}
>
  Custom Scoped Plasma
</Container>
```

---

## 14. Animation Configuration

Pass an array of `AnimationInput` objects to `animations`:

### All 51 Built-in Animation Presets (`AnimationType`)

- **Reveal**: `"reveal"`, `"reveal-center"`, `"reveal-left"`, `"reveal-right"`, `"reveal-top"`, `"reveal-bottom"`, `"reveal-horizontal"`, `"reveal-vertical"`, `"reveal-corners"`
- **Slide**: `"slide"`, `"slide-up"`, `"slide-down"`, `"slide-left"`, `"slide-right"`, `"slide-up-left"`, `"slide-up-right"`, `"slide-left-100"`, `"slide-right-100"`, `"slide-up-100"`, `"slide-down-100"`
- **Fade**: `"fade"`, `"fade-up"`, `"fade-down"`, `"fade-left"`, `"fade-right"`
- **Scale & Zoom**: `"scale"`, `"scale-up"`, `"scale-down"`, `"scale-center"`, `"zoom-in"`, `"zoom-out"`
- **Bounce**: `"bounce"`, `"bounce-in"`, `"bounce-up"`
- **Rotate & Flip**: `"rotate"`, `"rotate-in"`, `"rotate-out"`, `"spin"`, `"spin-reverse"`, `"flip-x"`, `"flip-y"`
- **Attention & Blur**: `"pulse"`, `"heartbeat"`, `"shake"`, `"wobble"`, `"swing"`, `"rubber"`, `"tada"`, `"flash"`, `"blur-in"`, `"blur-out"`

### `AnimationDefaults`

- `duration`: `1600` (ms)
- `delay`: `0` (ms)
- `easing`: `"power2.out"`
- `minimumGap`: `300` (ms)
- `scroll`: `{ enabled: false, threshold: 0.1, rootMargin: "0px", start: 0, end: 1, reverse: true, once: false }`
- `loop`: `{ enabled: false, iterations: 1 }`

### Custom Keyframes & Particles

Each `AnimationInput` supports either `type: AnimationType` **or** `keyframes: Keyframe[]`, plus optional `duration`, `delay`, `easing`, `scroll`, `loop`, `layers` (`before` / `after` overrides), and `particles`:

- `particles.preset`: `"sparkles" | "dust" | "glow" | "bubbles" | "dots" | "stars" | "streaks" | "confetti" | "geometric"`
- `particles.position`: `"center" | "before" | "after" | "top" | "bottom" | "left" | "right" | "corners" | "random"`
- `particles.direction`: `"inward" | "outward" | "up" | "down" | "left" | "right" | "random"`
- `particles.size`: `"small" | "medium" | "large"`

```tsx
<Container
  variant="neon-cyber-1"
  theme="dark"
  animations={[
    {
      type: "fade-up",
      duration: 800,
      easing: "power3.out",
      particles: {
        enabled: true,
        preset: "sparkles",
        position: "corners",
        direction: "outward",
        density: 16,
      },
    },
    {
      type: "pulse",
      duration: 2400,
      loop: { enabled: true, iterations: "infinite" },
    },
  ]}
>
  Animated with GSAP & Sparkles
</Container>
```

---

## 15. Advanced Usage

### Customizing 3D Liquid Glass Optical Layers

Use `liquidGlassSettings` (`DeepPartial<LiquidGlassSettings>`) when using any `liquid-glass-*` variant to override `glass`, `lighting`, `fog`, `edge`, and `depth`:

```tsx
<Container
  variant="liquid-glass-1"
  theme="dark"
  liquidGlassSettings={{
    glass: { refraction: 40, blur: 6, dispersion: 3, transparency: 0.9 },
    lighting: { enabled: true, direction: 135, intensity: 0.95 },
    fog: { enabled: true, intensity: 0.4, opacity: 0.14, motion: 0.8 },
    edge: {
      bevel: { enabled: true, width: 2.5, highlightStrength: 1.0 },
      outerShadow: { enabled: true, elevation: 42, slabThickness: 4 },
    },
    depth: {
      enabled: true,
      dome: { enabled: true, curvature: "convex", intensity: 0.9 },
      caustic: { enabled: true, intensity: 0.7 },
      sheen: { enabled: true, angle: 128, intensity: 0.45 },
    },
  }}
>
  Optical 3D Glass Tuning
</Container>
```

### Runtime Schema Introspection (`CONTAINER_CONFIG_SPEC`)

Import `CONTAINER_CONFIG_SPEC` to dynamically generate property editors, inspector panels, or validation forms matching every supported prop and min/max range:

```tsx
import { CONTAINER_CONFIG_SPEC } from "@hussainvectogen/containers";

console.log(CONTAINER_CONFIG_SPEC.scale); // schema metadata for scale (0.5..2.5)
```

---

## 16. Customization Examples

### Stepped Container with External Notch Slot

```tsx
<Container
  variant="liquid-glass-14"
  theme="dark"
  structure="stepped"
  structureOptions={{
    stepped: {
      mode: "corner-step",
      corner: "bottom-left",
      splitPercent: 28,
      stepDepthPercent: 22,
      slopeWidth: 42,
      slopeCurve: 0.85,
      notchContent: (
        <button className="px-3 py-1.5 rounded-full bg-white text-black text-xs">
          Action
        </button>
      ),
    },
  }}
>
  Stepped Card Body
</Container>
```

### Liquid Drip Wave Container

```tsx
<Container
  variant="soft-ui-8"
  theme="light"
  structure="wave"
  structureOptions={{
    wave: {
      edges: "bottom",
      style: "liquid-drip",
      amplitude: 18,
      waves: 4,
      animate: true,
      speed: 6,
    },
  }}
>
  Sculpted Liquid Wave Card
</Container>
```

### Organic Starfish Amoeba with Rim Stroke

```tsx
<Container
  variant="plasma-5"
  theme="dark"
  structure="amoeba"
  structureOptions={{
    amoeba: {
      shapeType: "starfish",
      uniformAspect: true,
      lobes: 5,
      pinch: 0.38,
      roundness: 0.82,
      animate: true,
      rimStroke: true,
      rimWidth: 2,
    },
  }}
>
  Organic Hull
</Container>
```

---

## 17. Complete API Documentation

### Runtime Exports (`@hussainvectogen/containers`)

| Export                       | Kind                            | Description                                                                                                      |
| ---------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `Container` (also `default`) | Component                       | Main polymorphic container component accepting `ContainerProps`.                                                 |
| `varientsStylesList`         | Object (`Record<Variant, ...>`) | Map of all 134 built-in variant style definitions.                                                               |
| `defaultStructureOptions`    | Object                          | Default configurations for `amoeba`, `stepped`, `tab-tick`, `chamfer`, `wave`, and `scoop`.                      |
| `resolveVariantOptions`      | Function                        | Resolves `ThemedVariantOptions` and theme mode into scoped CSS className and cssText (`ResolvedVariantOptions`). |
| `LiquidGlassPresets`         | Object                          | Map of all 40 Liquid Glass optical presets (`liquid-glass-1`..`40`).                                             |
| `defaultGlassSettings`       | Object (`LiquidGlassSettings`)  | Baseline optical configuration for Liquid Glass `glass`, `lighting`, `fog`, `edge`, and `depth`.                 |
| `AnimationDefaults`          | Object                          | Default duration, delay, easing, minimumGap, scroll, and loop values.                                            |
| `AnimationKeyframes`         | Object                          | Map of all 51 named animation keyframe & layer definitions.                                                      |
| `Sizes`                      | Object                          | Token map (`none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `5xl`, `full`, `auto`).                    |
| `CONTAINER_CONFIG_SPEC`      | Object (`ContainerConfigSpec`)  | Declarative field schema specifying input types, value types, ranges, options, and defaults.                     |

### TypeScript Type Exports

- **Core**: `ContainerProps`, `LoadingProps`, `SimpleContainerProps`, `StructureContainerProps`, `Structure`, `ThemeMode`, `Themed<T>`, `InnerStyle`, `OuterStyle`, `Variant`, `Sizes`, `Size`, `CSSSize`
- **Config Spec**: `ContainerConfigSpec`, `ConfigFieldSchema`, `ConfigInputType`, `ConfigValueType`
- **Structures**: `StructureOptions`, `StructureOptionsMap`, `StructureBaseOptions`, `AmoebaStructureOptions`, `AmoebaShapeType`, `SteppedStructureOptions`, `SteppedMode`, `TabTickStructureOptions`, `TabTickShape`, `ScoopStructureOptions`, `ScoopCornerConfig`, `ScoopCornerShape`, `ChamferStructureOptions`, `ChamferNotchConfig`, `WaveStructureOptions`, `WaveStyle`, `CornerPosition`, `EdgeSide`
- **Variant Options**: `VariantOptions`, `ThemedVariantOptions`, `VariantThemeMode`, `VariantGlowOptions`, `VariantHoverOptions`, `VariantActiveOptions`, `VariantPseudoOptions`, `VariantPseudoHoverOptions`, `VariantAnimationOptions`, `VariantPlasmaOptions`, `ResolvedVariantOptions`
- **Liquid Glass**: `LiquidGlassSettings`, `LiquidGlassPreset`, `LiquidGlassPresetKey`, `LiquidGlassProps`, `GlassAppearanceSettings`, `GlassLightingSettings`, `GlassReflectionSettings`, `GlassFogSettings`, `GlassEdgeSettings`, `GlassEdgeBevelSettings`, `GlassEdgeOuterShadowSettings`, `GlassDepthSettings`, `GlassDepthCurvature`, `GlassDepthDomeSettings`, `GlassDepthCavitySettings`, `GlassDepthCausticSettings`, `GlassDepthSheenSettings`, `DeepPartial<T>`
- **Animations**: `CentralAnimations`, `AnimationInput`, `AnimationType`, `ScrollOptions`, `LoopOptions`, `ParticleOptions`, `ParticlePreset`, `ParticlePosition`, `ParticleDirection`, `ParticleSize`

---

## 18. Troubleshooting

- **Variants or Animations look unstyled**: Make sure you installed `@hussainvectogen/containers` `>= 1.0.2` (which automatically injects `@layer base` and `@layer utilities` styles without requiring a manual CSS import). If you restrict inline `<style>` tags via a strict Content Security Policy (CSP), import `@hussainvectogen/containers/styles.css` statically in your root layout instead.
- **Next.js App Router errors on hooks/GSAP**: The built bundle already starts with `"use client";`, so importing `<Container>` inside Server Components works automatically. If you pass interactive JSX callbacks (`onClick`) or React state into slots (`notchContent`, `tabContent`), wrap that consumer section in a `"use client"` component.
- **Liquid Glass appears subtle on solid white/black backgrounds**: Optical refraction (`backdrop-filter`) and edge bevels interact with what sits _behind_ the container. Place `liquid-glass-*` containers over textured, gradient, or image backgrounds for maximum 3D lens distortion and specular reflection contrast.
- **GSAP ScrollTrigger does not fire immediately**: Verify the container has a scrollable ancestor or window viewport and check `animations[i].scroll` settings (`enabled: true`, `threshold`, `once`).

---

## 19. License

[MIT](./LICENSE) © 2026 hussainvectogen
