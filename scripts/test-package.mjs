// Smoke test of the built package: run after `npm run build`.
import { existsSync, readFileSync } from "fs";
import { join } from "path";

import { checkDistLayout } from "./package/checkDistLayout.mjs";
import { checkTypes } from "./package/checkTypes.mjs";
import { checkProbeResult } from "./package/expectations.mjs";
import { listIconNames, repoRoot } from "./package/iconNames.mjs";
import { runProbe } from "./package/runProbe.mjs";

const report = (label, failures) => {
  if (failures.length === 0) {
    console.log(`ok ${label}`);
    return;
  }
  console.error(`FAIL ${label}:\n  ${failures.join("\n  ")}`);
  process.exitCode = 1;
};

const runCheck = (label, check) => {
  try {
    report(label, check());
  } catch (error) {
    report(label, [error instanceof Error ? error.message : String(error)]);
  }
};

const main = () => {
  const builtEntries = ["dist/index.mjs", "dist/cjs/index.js"];
  if (!builtEntries.every((file) => existsSync(join(repoRoot, file)))) {
    report("dist/ not found", ["run npm run build first"]);
    return;
  }

  const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf-8"));
  const iconNames = listIconNames();

  runCheck("package.json entry and types paths exist", () => checkTypes(pkg));
  runCheck("dist layout", checkDistLayout);
  runCheck("import js-pretty-icons and icon subpaths", () =>
    checkProbeResult(runProbe("scripts/package/probeEsm.mjs"), iconNames)
  );
  runCheck("require js-pretty-icons and icon subpaths", () =>
    checkProbeResult(runProbe("scripts/package/probeCjs.cjs"), iconNames)
  );
};

main();
