import { join } from "path";

import { optimizeIconSvg } from "./optimize.mjs";
import { readSources } from "./readSources.mjs";
import { toComponentSource } from "./toComponent.mjs";
import { pruneStaleComponents, writeGeneratedFile } from "./writeFiles.mjs";
import {
  buildIconExports,
  buildIconRegistry,
  buildIconsType,
  buildIndex,
} from "./writeRegistry.mjs";

const buildComponents = (entries) =>
  entries.map((entry) => {
    const svgRoot = optimizeIconSvg(entry.svg, {
      prefix: entry.usageName,
      filePath: entry.filePath,
    });

    return {
      fileName: `${entry.componentName}.tsx`,
      source: toComponentSource(entry, svgRoot),
    };
  });

// Every source is read and converted before anything is written, so a bad
// SVG never leaves a half-updated registry behind.
const generateIcons = ({ root }) => {
  const entries = readSources(root);
  const components = buildComponents(entries);
  const iconsDir = join(root, "src", "icons");

  components.forEach(({ fileName, source }) => {
    writeGeneratedFile(join(iconsDir, fileName), source);
  });
  pruneStaleComponents(
    iconsDir,
    components.map(({ fileName }) => fileName)
  );

  writeGeneratedFile(join(root, "src", "registry", "iconExports.ts"), buildIconExports(entries));
  writeGeneratedFile(join(root, "src", "registry", "iconRegistry.ts"), buildIconRegistry(entries));
  writeGeneratedFile(join(root, "src", "index.ts"), buildIndex());
  writeGeneratedFile(join(root, "src", "types", "icons.d.ts"), buildIconsType(entries));

  return entries.length;
};

export { generateIcons };
