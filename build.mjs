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

const sharedEsbuildConfig = {
  entryPoints: [path.join(__dirname, "index.tsx")],
  bundle: true,
  sourcemap: true,
  minify: true,
  treeShaking: true,
  target: ["es2020"],
  jsx: "automatic",
  external: externalDeps,
  banner: {
    js: '"use client";',
  },
  logLevel: "info",
};

// 1. Build ESM (.mjs) + extracted CSS (AnimationWrapperStyles.css + LightingStyles.css)
await esbuild.build({
  ...sharedEsbuildConfig,
  format: "esm",
  outfile: path.join(distDir, "index.mjs"),
});

// 2. Build CommonJS (.cjs)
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

// 4. Compile standalone CSS: extracted component CSS + Tailwind utilities used in Container (zero preflight reset)
const stripSourceMapComment = (css) =>
  css.replace(/\/\*#\s*sourceMappingURL=.*?\*\//g, "").trim();

const extractedCssPath = path.join(distDir, "index.css");
const extractedCss = fs.existsSync(extractedCssPath)
  ? stripSourceMapComment(fs.readFileSync(extractedCssPath, "utf8"))
  : "";

const tempTwInput = path.join(distDir, ".tw-utilities.css");
fs.writeFileSync(tempTwInput, "@tailwind base;\n@tailwind utilities;\n", "utf8");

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
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ":where(.border, .border-0, .border-2, .border-4, .border-8, .border-x, .border-y, .border-t, .border-r, .border-b, .border-l, [class*='rounded-'], [class*='p-'], [class*='px-'], [class*='py-'], [class*='inset-'])": {
          "box-sizing": "border-box",
        },
        ":where(.border, .border-2, .border-4, .border-8, .border-x, .border-y, .border-t, .border-r, .border-b, .border-l)": {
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
  [twBin, "-c", tempTwConfig, "-i", tempTwInput, "-o", tempTwOut, "--minify"],
  { cwd: __dirname, stdio: "inherit" },
);

const twCss = fs.existsSync(tempTwOut)
  ? stripSourceMapComment(fs.readFileSync(tempTwOut, "utf8"))
  : "";
const combinedCss = [extractedCss, twCss].filter(Boolean).join("\n") + "\n";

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

fs.rmSync(tempTwInput, { force: true });
fs.rmSync(tempTwConfig, { force: true });
fs.rmSync(tempTwOut, { force: true });
if (fs.existsSync(extractedCssPath)) {
  fs.rmSync(extractedCssPath, { force: true });
}
const extractedCssMapPath = path.join(distDir, "index.css.map");
if (fs.existsSync(extractedCssMapPath)) {
  fs.rmSync(extractedCssMapPath, { force: true });
}

console.log("Built @hussainvectogen/containers cleanly into ./dist");
