import { optimize } from "svgo";

import { captureAst, removeSvgRepoCarriers } from "./svgoPlugins.mjs";

// These plugins rewrite or move geometry; the geometry fixture test relies
// on none of them ever running.
const NEVER_ENABLED_PLUGINS = [
  "convertPathData",
  "convertTransform",
  "mergePaths",
  "collapseGroups",
  "moveGroupAttrsToElems",
  "moveElemsAttrsToGroup",
  "convertShapeToPath",
];

const buildPlugins = (prefix, onRoot) => [
  "removeDoctype",
  "removeXMLProcInst",
  "removeComments",
  "removeMetadata",
  "removeEditorsNSData",
  "removeTitle",
  "removeDesc",
  "convertStyleToAttrs",
  removeSvgRepoCarriers,
  "removeEmptyContainers",
  "removeUselessDefs",
  { name: "cleanupIds", params: { remove: true, minify: false } },
  {
    name: "prefixIds",
    params: { prefix, delim: "__", prefixIds: true, prefixClassNames: false },
  },
  captureAst(onRoot),
];

const pluginName = (plugin) => (typeof plugin === "string" ? plugin : plugin.name);

const enabledForbiddenPlugins = buildPlugins("", () => {})
  .map(pluginName)
  .filter((name) => NEVER_ENABLED_PLUGINS.includes(name));

if (enabledForbiddenPlugins.length > 0) {
  throw new Error(
    `SVGO config enables forbidden plugins: ${enabledForbiddenPlugins.join(", ")}`
  );
}

const findSvgRoot = (root) =>
  root.children.find((node) => node.type === "element" && node.name === "svg");

const optimizeIconSvg = (svg, { prefix, filePath }) => {
  let capturedRoot = null;

  try {
    optimize(svg, {
      path: filePath,
      multipass: false,
      plugins: buildPlugins(prefix, (root) => {
        capturedRoot = root;
      }),
    });
  } catch (error) {
    throw new Error(`${filePath}: cannot parse SVG (${error.message})`);
  }

  const svgRoot = capturedRoot ? findSvgRoot(capturedRoot) : undefined;

  if (!svgRoot) {
    throw new Error(`${filePath}: cannot parse SVG (no <svg> root element)`);
  }

  return svgRoot;
};

export { NEVER_ENABLED_PLUGINS, optimizeIconSvg };
