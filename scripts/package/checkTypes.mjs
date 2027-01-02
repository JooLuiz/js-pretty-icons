import { existsSync } from "fs";
import { join } from "path";

import { REQUIRED_ICON } from "./expectations.mjs";
import { repoRoot } from "./iconNames.mjs";

// Collects every target path of an `exports` entry: plain strings and the
// values of nested conditions (`import`, `require`, `types`, `default`).
const collectTargets = (entry) => {
  if (typeof entry === "string") {
    return [entry];
  }
  if (entry && typeof entry === "object") {
    return Object.values(entry).flatMap(collectTargets);
  }
  return [];
};

// Returns every referenced path (with `*` expanded to one icon) that is missing.
const checkTypes = (pkg) => {
  const targets = [
    pkg.main,
    pkg.module,
    pkg.types,
    ...collectTargets(pkg.exports),
  ].map((target) => (typeof target === "string" ? target.replaceAll("*", REQUIRED_ICON) : target));

  if (targets.some((target) => typeof target !== "string")) {
    return ["package.json is missing main, module or types"];
  }

  return [...new Set(targets)]
    .filter((target) => !existsSync(join(repoRoot, target)))
    .map((target) => `missing ${target}`);
};

export { checkTypes };
