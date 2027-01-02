import { readdirSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

// Same pattern as scripts/icons/writeFiles.mjs (generated icon components).
const ICON_FILE = /^[A-Z][A-Za-z0-9]*Icon\.tsx$/;

const listIconNames = () =>
  readdirSync(join(repoRoot, "src", "icons"))
    .filter((fileName) => ICON_FILE.test(fileName))
    .map((fileName) => fileName.slice(0, -".tsx".length))
    .sort();

export { listIconNames, repoRoot };
