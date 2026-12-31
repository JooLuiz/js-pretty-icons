import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";

import {
  isRoundTripName,
  isValidUsageName,
  toComponentName,
} from "./names.mjs";

const SVG_DIR = "src/svg";
const ICON_LINK_PATTERN = /^<!--\s*Icon Link:\s*(\S+)\s*-->/;

const compareCodeUnits = (first, second) =>
  first < second ? -1 : first > second ? 1 : 0;

const invalidNameError = (filePath) =>
  new Error(
    `${filePath}: invalid icon file name (expected kebab-case such as "alarm-variant-1.svg" that maps back to the same name)`
  );

const readEntry = (root, fileName) => {
  const filePath = `${SVG_DIR}/${fileName}`;
  const usageName = fileName.replace(/\.svg$/, "");

  if (!isValidUsageName(usageName)) {
    throw invalidNameError(filePath);
  }

  const svg = readFileSync(join(root, SVG_DIR, fileName), "utf-8").replace(
    /\r\n/g,
    "\n"
  );
  const iconLinkMatch = svg.match(ICON_LINK_PATTERN);

  return {
    usageName,
    componentName: toComponentName(usageName),
    filePath,
    iconLink: iconLinkMatch ? iconLinkMatch[1] : null,
    svg,
  };
};

const assertUniqueComponentNames = (entries) => {
  const filesByComponent = new Map();

  entries.forEach((entry) => {
    const existingFile = filesByComponent.get(entry.componentName);

    if (existingFile) {
      throw new Error(
        `${existingFile} and ${entry.filePath} both map to component ${entry.componentName}`
      );
    }

    filesByComponent.set(entry.componentName, entry.filePath);
  });
};

const readSources = (root) => {
  const svgDir = join(root, SVG_DIR);

  if (!existsSync(svgDir)) {
    throw new Error(`${SVG_DIR}: directory not found`);
  }

  const fileNames = readdirSync(svgDir).filter((fileName) =>
    fileName.endsWith(".svg")
  );

  if (fileNames.length === 0) {
    throw new Error(`${SVG_DIR}: no SVG files found`);
  }

  // Sorting by usage name (not file name) keeps "alarm" before
  // "alarm-variant-1"; code units keep the order locale-independent.
  const entries = fileNames
    .map((fileName) => readEntry(root, fileName))
    .sort((first, second) => compareCodeUnits(first.usageName, second.usageName));

  // Duplicates are reported before the round-trip check so that two files
  // colliding on one component name get the more precise message.
  assertUniqueComponentNames(entries);

  entries.forEach((entry) => {
    if (!isRoundTripName(entry.usageName)) {
      throw invalidNameError(entry.filePath);
    }
  });

  return entries;
};

export { readSources };
