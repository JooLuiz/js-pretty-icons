import { spawnSync } from "child_process";
import { join } from "path";

import { repoRoot } from "./iconNames.mjs";

// Runs a probe in a fresh Node process. NODE_NO_WARNINGS is left untouched so
// any warning Node prints while loading the package (for example
// "Reparsing as ES module") reaches stderr and fails the check.
const runProbe = (relativePath) => {
  const result = spawnSync(process.execPath, [join(repoRoot, relativePath)], {
    cwd: repoRoot,
    encoding: "utf8",
    env: process.env,
  });

  if (result.error) {
    throw result.error;
  }

  const stderr = result.stderr.trim();
  if (result.status !== 0 || stderr !== "") {
    throw new Error(`exit code ${result.status}${stderr ? `, stderr:\n${stderr}` : ""}`);
  }

  return JSON.parse(result.stdout);
};

export { runProbe };
