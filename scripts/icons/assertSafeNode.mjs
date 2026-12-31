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
const REFERENCE_ATTRIBUTE_KEYS = new Set(["href", "xlinkhref"]);
// The lookahead sits right after `url(` so `\s*` cannot backtrack past a `#`.
const EXTERNAL_URL_PATTERN = /url\((?!\s*['"]?\s*#)/i;
// String-form image functions load external content without any `url(` text.
const EXTERNAL_IMAGE_FUNCTION_PATTERN = /(?:image-set|image|cross-fade|src)\s*\(/i;
const REACT_RESERVED_PROPS = new Set([
  "dangerouslySetInnerHTML",
  "ref",
  "key",
  "children",
  "suppressHydrationWarning",
  "suppressContentEditableWarning",
  "is",
]);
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

  // Compare the JSX spelling case-insensitively: React renders `xlinkHref`,
  // `HREF` and `xmlBase` as the same attributes as their canonical names.
  const jsxName = toJsxAttributeName(name);
  const key = jsxName.toLowerCase();

  if (REFERENCE_ATTRIBUTE_KEYS.has(key) && !value.startsWith("#")) {
    throw new Error(
      `${filePath}: unsupported external reference ${name} on <${element.name}>`
    );
  }

  if (key === "xmlbase") {
    throw new Error(`${filePath}: unsupported attribute ${name} on <${element.name}>`);
  }

  // CSS decodes escapes before matching function names (`\75 rl(` is `url(`),
  // so rejecting backslashes is what keeps the text checks below sound.
  if (value.includes("\\")) {
    throw new Error(
      `${filePath}: unsupported escape sequence in ${name} on <${element.name}>`
    );
  }

  if (key === "cursor") {
    throw new Error(`${filePath}: unsupported attribute ${name} on <${element.name}>`);
  }

  if (EXTERNAL_IMAGE_FUNCTION_PATTERN.test(value)) {
    throw new Error(
      `${filePath}: unsupported external reference in ${name} on <${element.name}>`
    );
  }

  if (EXTERNAL_URL_PATTERN.test(value)) {
    throw new Error(
      `${filePath}: unsupported external reference url() in ${name} on <${element.name}>`
    );
  }

  if (REACT_RESERVED_PROPS.has(jsxName)) {
    throw new Error(`${filePath}: unsupported attribute ${name} on <${element.name}>`);
  }

  if (!JSX_ATTRIBUTE_NAME_PATTERN.test(jsxName)) {
    throw new Error(`${filePath}: unsupported attribute ${name} on <${element.name}>`);
  }
};

const assertSafeAttributes = (element, filePath) => {
  Object.entries(element.attributes).forEach(([name, value]) =>
    assertSafeAttribute(element, name, value, filePath)
  );
};

export { assertSafeAttributes, assertSafeElement };
