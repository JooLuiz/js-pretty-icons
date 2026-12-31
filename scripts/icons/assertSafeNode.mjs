import { toJsxAttributeName } from "./attributes.mjs";

// Exact-match allowlist: SVG sources are untrusted input, so anything that can
// run script, load external content or become a JSX identifier is rejected.
const ALLOWED_ELEMENTS = new Set([
  "g",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "defs",
  "clipPath",
  "mask",
  "linearGradient",
  "radialGradient",
  "stop",
  "filter",
  "use",
  "symbol",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
]);

const EVENT_ATTRIBUTE_PATTERN = /^on/i;
const REFERENCE_ATTRIBUTES = new Set(["href", "xlink:href"]);
const JSX_ATTRIBUTE_NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9-]*$/;

const assertSafeElement = (node, filePath) => {
  if (!ALLOWED_ELEMENTS.has(node.name)) {
    throw new Error(`${filePath}: unsupported element <${node.name}>`);
  }
};

const assertSafeAttribute = (element, name, value, filePath) => {
  if (EVENT_ATTRIBUTE_PATTERN.test(name)) {
    throw new Error(
      `${filePath}: unsupported event attribute ${name} on <${element.name}>`
    );
  }

  if (REFERENCE_ATTRIBUTES.has(name) && !value.startsWith("#")) {
    throw new Error(
      `${filePath}: unsupported external reference ${name} on <${element.name}>`
    );
  }

  if (!JSX_ATTRIBUTE_NAME_PATTERN.test(toJsxAttributeName(name))) {
    throw new Error(`${filePath}: unsupported attribute ${name} on <${element.name}>`);
  }
};

const assertSafeAttributes = (element, filePath) => {
  Object.entries(element.attributes).forEach(([name, value]) =>
    assertSafeAttribute(element, name, value, filePath)
  );
};

export { assertSafeAttributes, assertSafeElement };
