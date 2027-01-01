// Loads the built package through its own name (self-reference) with the
// `import` condition and prints what it exposes as JSON on stdout.
import { listIconNames } from "./iconNames.mjs";

const root = await import("js-pretty-icons");

const subpaths = [];
for (const name of listIconNames()) {
  const iconModule = await import(`js-pretty-icons/icons/${name}`);
  subpaths.push({
    name,
    defaultIsNamed: iconModule.default === iconModule[name],
    sameAsRoot: iconModule[name] === root[name],
    displayName: iconModule[name]?.displayName,
  });
}

process.stdout.write(JSON.stringify({ rootKeys: Object.keys(root).sort(), subpaths }));
