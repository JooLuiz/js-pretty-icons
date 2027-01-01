import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";

import { repoRoot } from "./iconNames.mjs";

const distDir = join(repoRoot, "dist");
const RELATIVE_SPECIFIER = /(?:from\s*|import\(\s*|require\(\s*)["'](\.{1,2}\/[^"']+)["']/g;

const listFiles = (directory) =>
  readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(distDir.length + 1).replaceAll("\\", "/"));

const isCjs = (file) => file.startsWith("cjs/");

// Each rule names the files it applies to and the specifiers they may not use.
const SPECIFIER_RULES = [
  {
    applies: (file) => !isCjs(file) && file.endsWith(".mjs"),
    isBad: (specifier) => !specifier.endsWith(".mjs"),
    expected: ".mjs",
  },
  {
    applies: (file) => isCjs(file) && file.endsWith(".js"),
    isBad: (specifier) => !specifier.endsWith(".js"),
    expected: ".js",
  },
  {
    applies: (file) => file.endsWith(".d.mts"),
    isBad: (specifier) => specifier.endsWith(".js"),
    expected: "no .js",
  },
  {
    applies: (file) => isCjs(file) && file.endsWith(".d.ts"),
    isBad: (specifier) => specifier.endsWith(".mjs"),
    expected: "no .mjs",
  },
];

const checkFile = (file) => {
  const source = readFileSync(join(distDir, file), "utf-8");
  const failures = source.includes("tslib") ? [`${file} references tslib`] : [];
  const specifiers = Array.from(source.matchAll(RELATIVE_SPECIFIER), (match) => match[1]);

  SPECIFIER_RULES.filter((rule) => rule.applies(file)).forEach((rule) => {
    specifiers.filter(rule.isBad).forEach((specifier) => {
      failures.push(`${file} imports ${specifier} (expected ${rule.expected})`);
    });
  });

  return failures;
};

const baseNames = (files, prefix, extensions) =>
  extensions.map((extension) =>
    files
      .filter((file) => file.startsWith(prefix) && file.endsWith(extension))
      .map((file) => file.slice(prefix.length, -extension.length))
      .filter((name) => !name.includes("/"))
      .sort()
      .join()
  );

// The ESM and CJS icon folders must hold the same icons, each with code and types.
const checkIconParity = (files) => {
  const icons = [
    ...baseNames(files, "icons/", [".mjs", ".d.mts"]),
    ...baseNames(files, "cjs/icons/", [".js", ".d.ts"]),
  ];

  return new Set(icons).size === 1 && icons[0] !== ""
    ? []
    : ["dist/icons and dist/cjs/icons do not hold the same icons in code and types"];
};

// Returns every layout problem found in dist/ (empty when it passes).
const checkDistLayout = () => {
  const failures = existsSync(join(distDir, "node_modules")) ? ["dist/node_modules exists"] : [];
  const files = listFiles(distDir);

  return [...failures, ...files.flatMap(checkFile), ...checkIconParity(files)];
};

export { checkDistLayout };
