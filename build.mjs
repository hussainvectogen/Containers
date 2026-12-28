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
const extractedCssPath = path.join(distDir, "index.css");
const extractedCss = fs.existsSync(extractedCssPath)
  ? fs.readFileSync(extractedCssPath, "utf8")
  : "";

const tempTwInput = path.join(distDir, ".tw-utilities.css");
fs.writeFileSync(tempTwInput, "@tailwind utilities;\n", "utf8");

const twPkgPath = require.resolve("tailwindcss/package.json");
const twBin = path.join(path.dirname(twPkgPath), "lib", "cli.js");
const tempTwOut = path.join(distDir, ".tw-compiled.css");

const contentGlob = [
  path.join(__dirname, "components", "**", "*.ts"),
  path.join(__dirname, "components", "**", "*.tsx"),
  path.join(__dirname, "libs", "**", "*.ts"),
  path.join(__dirname, "index.tsx"),
].join(",");

execFileSync(
  process.execPath,
  [twBin, "-i", tempTwInput, "-o", tempTwOut, "--content", contentGlob, "--minify"],
  { cwd: __dirname, stdio: "inherit" },
);

const twCss = fs.existsSync(tempTwOut) ? fs.readFileSync(tempTwOut, "utf8") : "";
fs.writeFileSync(
  path.join(distDir, "styles.css"),
  `${extractedCss}\n${twCss}`.trim() + "\n",
  "utf8",
);

fs.rmSync(tempTwInput, { force: true });
fs.rmSync(tempTwOut, { force: true });
if (fs.existsSync(extractedCssPath)) {
  fs.rmSync(extractedCssPath, { force: true });
}
const extractedCssMapPath = path.join(distDir, "index.css.map");
if (fs.existsSync(extractedCssMapPath)) {
  fs.rmSync(extractedCssMapPath, { force: true });
}

console.log("Built @hussainvectogen/containers cleanly into ./dist");
