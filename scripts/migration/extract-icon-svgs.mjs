// One-off migration: renders the legacy `src/assets/` components and writes
// `src/svg/*.svg` plus the geometry fixture used by `iconGeometry.test.ts`.
// It must run on an origin/main checkout; `generate:registry` never calls it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join, resolve } from "path";
import { JSDOM } from "jsdom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { compileLegacyIcons } from "./compileLegacyIcons.mjs";
import { serializeSvgSource } from "./serializeSvgSource.mjs";

const root = resolve(import.meta.dirname, "..", "..");
const assetsDir = join(root, "src", "assets");
const svgDir = join(root, "src", "svg");
const fixturePath = join(root, "src", "icons", "__fixtures__", "iconGeometry.json");

const compareCodeUnits = (first, second) =>
  first < second ? -1 : first > second ? 1 : 0;

// The registry source is authoritative for both maps: export name -> asset
// folder (import lines) and usage name -> export name (registry entries).
const readRegistryMaps = () => {
  const registrySource = readFileSync(
    join(root, "src", "registry", "iconRegistry.ts"),
    "utf-8"
  );
  const exportFolders = new Map(
    Array.from(
      registrySource.matchAll(/import (\w+) from "\.\.\/assets\/([^"]+)";/g),
      (match) => [match[1], match[2]]
    )
  );
  const usageExports = new Map(
    Array.from(registrySource.matchAll(/^\s+"([^"]+)": (\w+),$/gm), (match) => [
      match[1],
      match[2],
    ])
  );

  return { exportFolders, usageExports };
};

const findLegacyIcon = ({ exportFolders, usageExports }, usageName) => {
  const componentName = usageExports.get(usageName);
  const folderName = exportFolders.get(componentName);

  if (!folderName) {
    throw new Error(`${usageName}: no asset folder found in iconRegistry.ts`);
  }

  return { componentName, folderName };
};

const readIconLink = (folderName) => {
  const componentSource = readFileSync(
    join(assetsDir, folderName, `${folderName}.tsx`),
    "utf-8"
  );
  const linkMatch = componentSource.match(/\/\/\s*Icon Link:\s*(\S+)/);

  return linkMatch ? linkMatch[1] : null;
};

const extractIcon = ({ usageName, Component, folderName, extractIconGeometry }) => {
  const markup = renderToStaticMarkup(createElement(Component));
  const svg = new JSDOM(markup).window.document.querySelector("svg");

  if (!svg) {
    throw new Error(`${usageName}: rendered markup has no <svg> element`);
  }

  if (!svg.classList.contains(`${usageName}-icon`)) {
    console.warn(`${usageName}: class "${svg.getAttribute("class")}" lacks ${usageName}-icon`);
  }

  const iconLink = readIconLink(folderName);

  if (!iconLink) {
    console.warn(`${usageName}: no Icon Link comment in ${folderName}.tsx`);
  }

  writeFileSync(join(svgDir, `${usageName}.svg`), serializeSvgSource(markup, iconLink), "utf-8");

  return extractIconGeometry(svg);
};

const main = () => {
  if (!existsSync(assetsDir)) {
    throw new Error("src/assets/ not found: run on an origin/main checkout");
  }

  const requireCompiled = compileLegacyIcons(root);
  const { iconRegistry } = requireCompiled("./registry/iconRegistry");
  const { extractIconGeometry } = requireCompiled("./testUtils/extractIconGeometry");
  const registryMaps = readRegistryMaps();
  const fixture = {};

  mkdirSync(svgDir, { recursive: true });
  mkdirSync(join(fixturePath, ".."), { recursive: true });

  Object.keys(iconRegistry)
    .sort(compareCodeUnits)
    .forEach((usageName) => {
      const { componentName, folderName } = findLegacyIcon(registryMaps, usageName);
      const geometry = extractIcon({
        usageName,
        Component: iconRegistry[usageName],
        folderName,
        extractIconGeometry,
      });

      fixture[usageName] = { componentName, ...geometry };
    });

  writeFileSync(fixturePath, `${JSON.stringify(fixture, null, 2)}\n`, "utf-8");
  console.log(`Extracted ${Object.keys(fixture).length} icons.`);
};

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
