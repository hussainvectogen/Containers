import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Resolve build tools either locally inside Container/node_modules or from monorepo ancestor
const esbuild = require("esbuild");
const tsPkgPath = require.resolve("typescript/package.json");
const tscBin = path.join(path.dirname(tsPkgPath), "bin", "tsc");

const distDir = path.join(__dirname, "dist");
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

const externalDeps = [
  "react",
  "react-dom",
  "react/*",
  "react-dom/*",
  "gsap",
  "gsap/*",
  "@gsap/react",
];

const stripSourceMapComment = (css) =>
  css.replace(/\/\*#\s*sourceMappingURL=.*?\*\//g, "").trim();

// 1. Compile standalone CSS FIRST (extracted component CSS + layered Tailwind utilities without preflight reset)
const componentCssOut = path.join(distDir, ".component-styles.compiled.css");
await esbuild.build({
  stdin: {
    contents: [
      `@import "./components/Animations/AnimationWrapperStyles.css";`,
      `@import "./components/VariantsComponents/LiquidGlass/components/lighting/LightingStyles.css";`,
    ].join("\n") + "\n",
    resolveDir: __dirname,
    loader: "css",
  },
  bundle: true,
  minify: true,
  outfile: componentCssOut,
  logLevel: "silent",
});

const extractedCss = fs.existsSync(componentCssOut)
  ? stripSourceMapComment(fs.readFileSync(componentCssOut, "utf8"))
  : "";

const tempTwInput = path.join(distDir, ".tw-utilities.css");
fs.writeFileSync(
  tempTwInput,
  "@tailwind base;\n/*!__TW_SPLIT__*/\n@tailwind utilities;\n",
  "utf8",
);

const tempTwConfig = path.join(distDir, ".tw-config.cjs");
const toPosixPath = (p) => p.replace(/\\/g, "/");
const contentPaths = [
  path.join(__dirname, "components", "**", "*.{ts,tsx}"),
  path.join(__dirname, "libs", "**", "*.{ts,tsx}"),
  path.join(__dirname, "index.tsx"),
].map(toPosixPath);

fs.writeFileSync(
  tempTwConfig,
  `const plugin = require("tailwindcss/plugin");
module.exports = {
  content: ${JSON.stringify(contentPaths)},
  corePlugins: { preflight: false },
  theme: {
    extend: {
      opacity: {
        12: "0.12",
        18: "0.18",
        22: "0.22",
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ":where(.border, .border-0, .border-2, .border-4, .border-8, .border-x, .border-x-0, .border-x-2, .border-x-4, .border-x-8, .border-y, .border-y-0, .border-y-2, .border-y-4, .border-y-8, .border-t, .border-t-0, .border-t-2, .border-t-4, .border-t-8, .border-r, .border-r-0, .border-r-2, .border-r-4, .border-r-8, .border-b, .border-b-0, .border-b-2, .border-b-4, .border-b-8, .border-l, .border-l-0, .border-l-2, .border-l-4, .border-l-8, [class*='rounded-'], [class*='p-'], [class*='px-'], [class*='py-'], [class*='inset-'])": {
          "box-sizing": "border-box",
        },
        ":where(.border, .border-2, .border-4, .border-8, .border-x, .border-x-2, .border-x-4, .border-x-8, .border-y, .border-y-2, .border-y-4, .border-y-8, .border-t, .border-t-2, .border-t-4, .border-t-8, .border-r, .border-r-2, .border-r-4, .border-r-8, .border-b, .border-b-2, .border-b-4, .border-b-8, .border-l, .border-l-2, .border-l-4, .border-l-8)": {
          "border-style": "solid",
          "border-width": "0",
        },
      });
    }),
  ],
};
`,
  "utf8",
);

const twPkgPath = require.resolve("tailwindcss/package.json");
const twBin = path.join(path.dirname(twPkgPath), "lib", "cli.js");
const tempTwOut = path.join(distDir, ".tw-compiled.css");

execFileSync(
  process.execPath,
  [twBin, "-c", tempTwConfig, "-i", tempTwInput, "-o", tempTwOut],
  { cwd: __dirname, stdio: "inherit" },
);

const rawTwCss = fs.existsSync(tempTwOut)
  ? stripSourceMapComment(fs.readFileSync(tempTwOut, "utf8"))
  : "";

const [twBaseRaw = "", twUtilsRaw = ""] = rawTwCss.split(/\/\*!__TW_SPLIT__\*\//);
const layeredTwCss = [
  twBaseRaw.trim() ? `@layer base {\n${twBaseRaw.trim()}\n}` : "",
  twUtilsRaw.trim() ? `@layer utilities {\n${twUtilsRaw.trim()}\n}` : "",
]
  .filter(Boolean)
  .join("\n");

const combinedCss = [extractedCss, layeredTwCss].filter(Boolean).join("\n") + "\n";

await esbuild.build({
  stdin: {
    contents: combinedCss,
    resolveDir: __dirname,
    sourcefile: "styles.css",
    loader: "css",
  },
  bundle: false,
  sourcemap: true,
  minify: true,
  outfile: path.join(distDir, "styles.css"),
  logLevel: "silent",
});

const stylesCssPath = path.join(distDir, "styles.css");
const inlineStylesCss = fs.existsSync(stylesCssPath)
  ? stripSourceMapComment(fs.readFileSync(stylesCssPath, "utf8"))
  : "";

fs.rmSync(componentCssOut, { force: true });
fs.rmSync(tempTwInput, { force: true });
fs.rmSync(tempTwConfig, { force: true });
fs.rmSync(tempTwOut, { force: true });

// 2. Build ESM (.mjs) and CommonJS (.cjs) with embedded auto-injected styles (zero consumer CSS import needed)
const ignoreCssPlugin = {
  name: "ignore-css-imports",
  setup(build) {
    build.onResolve({ filter: /\.css$/ }, (args) => ({
      path: args.path,
      namespace: "ignore-css-imports",
    }));
    build.onLoad({ filter: /.*/, namespace: "ignore-css-imports" }, () => ({
      contents: "",
      loader: "js",
    }));
  },
};

const sharedEsbuildConfig = {
  entryPoints: [path.join(__dirname, "index.tsx")],
  bundle: true,
  sourcemap: true,
  minify: true,
  treeShaking: true,
  target: ["es2020"],
  jsx: "automatic",
  external: externalDeps,
  plugins: [ignoreCssPlugin],
  define: {
    __CONTAINER_STYLES_CSS__: JSON.stringify(inlineStylesCss),
  },
  banner: {
    js: '"use client";',
  },
  logLevel: "info",
};

await esbuild.build({
  ...sharedEsbuildConfig,
  format: "esm",
  outfile: path.join(distDir, "index.mjs"),
});

await esbuild.build({
  ...sharedEsbuildConfig,
  format: "cjs",
  outfile: path.join(distDir, "index.cjs"),
});

// 3. Emit TypeScript Declarations (.d.ts) and CJS declaration bridge (.d.cts)
execFileSync(
  process.execPath,
  [tscBin, "-p", path.join(__dirname, "tsconfig.json"), "--emitDeclarationOnly"],
  { cwd: __dirname, stdio: "inherit" },
);

const dtsPath = path.join(distDir, "index.d.ts");
const dctsPath = path.join(distDir, "index.d.cts");
if (fs.existsSync(dtsPath)) {
  fs.copyFileSync(dtsPath, dctsPath);
}

console.log("Built @hussainvectogen/containers cleanly into ./dist");
