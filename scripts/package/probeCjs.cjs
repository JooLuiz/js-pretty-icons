// Loads the built package through its own name (self-reference) with the
// `require` condition and prints what it exposes as JSON on stdout.
const { readdirSync } = require("fs");
const { join } = require("path");

// Same pattern as scripts/icons/writeFiles.mjs; a CJS file cannot load the
// iconNames.mjs helper synchronously.
const ICON_FILE = /^[A-Z][A-Za-z0-9]*Icon\.tsx$/;

const iconNames = readdirSync(join(__dirname, "..", "..", "src", "icons"))
  .filter((fileName) => ICON_FILE.test(fileName))
  .map((fileName) => fileName.slice(0, -".tsx".length))
  .sort();

const root = require("js-pretty-icons");

const subpaths = iconNames.map((name) => {
  const iconModule = require(`js-pretty-icons/icons/${name}`);
  return {
    name,
    defaultIsNamed: iconModule.default === iconModule[name],
    sameAsRoot: iconModule[name] === root[name],
    displayName: iconModule[name]?.displayName,
  };
});

// `__esModule` is the CJS interop marker, not a package export.
const rootKeys = Object.keys(root)
  .filter((key) => key !== "__esModule")
  .sort();

process.stdout.write(JSON.stringify({ rootKeys, subpaths }));
