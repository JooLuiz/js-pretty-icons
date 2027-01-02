import { resolve } from "path";

import { generateIcons } from "./icons/generate.mjs";

const readRoot = (args) => {
  const rootFlagIndex = args.indexOf("--root");

  if (rootFlagIndex === -1) {
    return resolve(import.meta.dirname, "..");
  }

  const rootArg = args[rootFlagIndex + 1];

  if (!rootArg) {
    throw new Error("--root requires a directory argument");
  }

  return resolve(rootArg);
};

try {
  const iconCount = generateIcons({ root: readRoot(process.argv.slice(2)) });
  console.log(`Generated ${iconCount} icons.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
