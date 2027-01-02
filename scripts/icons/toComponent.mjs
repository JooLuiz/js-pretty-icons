import { assertSafeAttributes, assertSafeElement } from "./assertSafeNode.mjs";
import { toJsxAttribute } from "./attributes.mjs";

const INDENT = "  ";
// These root attributes are root-only (meaningless on a <g>), only describe the
// file, or are owned by BaseIconSvg (sizing and accessibility), so they are dropped.
const IGNORED_ROOT_ATTRIBUTES = new Set([
  "width",
  "height",
  "version",
  "id",
  "class",
  "viewBox",
  "preserveAspectRatio",
  "x",
  "y",
  "xml:space",
  "enable-background",
  "focusable",
  "role",
]);

const isIgnoredRootAttribute = (name, value) =>
  IGNORED_ROOT_ATTRIBUTES.has(name) ||
  name === "xmlns" ||
  name.startsWith("xmlns:") ||
  name.startsWith("aria-") ||
  name.startsWith("data-") ||
  (name === "fill" && value === "none");

const assertNoStyle = (element, filePath) => {
  if ("style" in element.attributes) {
    throw new Error(`${filePath}: unsupported style attribute on <${element.name}>`);
  }
};

const formatAttributes = (attributes) =>
  Object.entries(attributes)
    .map(([name, value]) => ` ${toJsxAttribute(name, value)}`)
    .join("");

const printNode = (node, depth, filePath) => {
  const indent = INDENT.repeat(depth);

  if (node.type === "text" || node.type === "cdata") {
    return node.value.trim() === "" ? [] : [`${indent}{${JSON.stringify(node.value)}}`];
  }

  if (node.type !== "element") {
    return [];
  }

  assertNoStyle(node, filePath);
  assertSafeElement(node, filePath);
  assertSafeAttributes(node, filePath);

  const openTag = `<${node.name}${formatAttributes(node.attributes)}`;
  const childLines = node.children.flatMap((child) => printNode(child, depth + 1, filePath));

  if (childLines.length === 0) {
    return [`${indent}${openTag} />`];
  }

  return [`${indent}${openTag}>`, ...childLines, `${indent}</${node.name}>`];
};

// Root presentation attributes (e.g. fill="#000000" on a dropped-in SVG) are
// moved to a wrapper group so children still inherit them.
const wrapRootChildren = (svgRoot, filePath) => {
  assertNoStyle(svgRoot, filePath);
  assertSafeAttributes(svgRoot, filePath);

  const inheritedAttributes = Object.fromEntries(
    Object.entries(svgRoot.attributes).filter(
      ([name, value]) => !isIgnoredRootAttribute(name, value)
    )
  );

  if (Object.keys(inheritedAttributes).length === 0) {
    return svgRoot.children;
  }

  return [{ type: "element", name: "g", attributes: inheritedAttributes, children: svgRoot.children }];
};

const toComponentSource = (entry, svgRoot) => {
  const { componentName, usageName, iconLink, filePath } = entry;
  const { viewBox } = svgRoot.attributes;

  if (!viewBox) {
    throw new Error(`${filePath}: missing viewBox on <svg>`);
  }

  const childLines = wrapRootChildren(svgRoot, filePath).flatMap((child) =>
    printNode(child, 2, filePath)
  );
  const baseProps = [
    "ref={ref}",
    toJsxAttribute("baseClassName", `${usageName}-icon`),
    toJsxAttribute("viewBox", viewBox),
    "{...props}",
  ].join(" ");

  return [
    ...(iconLink ? [`// Icon Link: ${iconLink}`] : []),
    'import { forwardRef } from "react";',
    "",
    'import { BaseIconSvg } from "../components/BaseIconSvg";',
    "",
    'import type { IconProps } from "../types/shared";',
    "",
    `const ${componentName} = forwardRef<SVGSVGElement, IconProps>((props, ref) => (`,
    `${INDENT}<BaseIconSvg ${baseProps}>`,
    ...childLines,
    `${INDENT}</BaseIconSvg>`,
    "));",
    "",
    `${componentName}.displayName = "${componentName}";`,
    "",
    `export { ${componentName} };`,
    `export default ${componentName};`,
    "",
  ].join("\n");
};

export { toComponentSource };
