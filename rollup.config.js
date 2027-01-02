import { readdirSync, rmSync } from "fs";
import peerDepsExternal from "rollup-plugin-peer-deps-external";
import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";

// Start from an empty dist/ so files from an older layout (dist/index.js,
// dist/index.d.ts, dist/node_modules/tslib) never ship next to the new ones.
rmSync("dist", { recursive: true, force: true });

// Same pattern as scripts/icons/writeFiles.mjs (generated icon components).
const ICON_FILE = /^[A-Z][A-Za-z0-9]*Icon\.tsx$/;

// Every icon is an entry so rollup keeps its default export for the
// `js-pretty-icons/icons/<Name>Icon` subpaths. Keys use forward slashes and
// match the preserveModulesRoot layout; an array input would make
// rollup-plugin-dts emit under dist/src/ on Windows.
const input = {
  index: "src/index.ts",
  ...Object.fromEntries(
    readdirSync("src/icons")
      .filter((fileName) => ICON_FILE.test(fileName))
      .map((fileName) => [`icons/${fileName.slice(0, -4)}`, `src/icons/${fileName}`])
  ),
};

const external = ["react", "react-dom", "react/jsx-runtime"];

const sharedPlugins = [
  peerDepsExternal(),
  resolve(),
  commonjs(),
  typescript({ tsconfig: "./tsconfig.build.json" }),
];

const moduleOutput = {
  preserveModules: true,
  preserveModulesRoot: "src",
};

// Declaration sources such as src/types/shared.d.ts get the chunk name
// "types/shared.d"; strip the ".d" so they do not become "shared.d.d.mts".
const dtsFileName = (extension) => ({ name }) =>
  `${name.replace(/\.d$/, "")}${extension}`;

export default [
  {
    input,
    output: { ...moduleOutput, dir: "dist", format: "esm", entryFileNames: "[name].mjs" },
    plugins: sharedPlugins,
    external,
  },
  {
    input,
    output: {
      ...moduleOutput,
      dir: "dist/cjs",
      format: "cjs",
      exports: "named",
      entryFileNames: "[name].js",
    },
    plugins: sharedPlugins,
    external,
  },
  {
    input,
    output: [
      { ...moduleOutput, dir: "dist", format: "es", entryFileNames: dtsFileName(".d.mts") },
      { ...moduleOutput, dir: "dist/cjs", format: "es", entryFileNames: dtsFileName(".d.ts") },
    ],
    plugins: [dts.default()],
  },
];
