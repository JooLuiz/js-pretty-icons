const ICON_COLOR_ATTRIBUTES = new Set(["fill", "stroke"]);
const BLACK_PATTERN = /^#0{3}(0{3})?$/i;
const JSX_UNSAFE_CHARACTERS = /["&<>{}]/;

const toJsxAttributeName = (name) => {
  if (name === "class") {
    return "className";
  }

  if (name.startsWith("data-") || name.startsWith("aria-")) {
    return name;
  }

  return name.replace(/[-:]([a-zA-Z])/g, (_, letter) => letter.toUpperCase());
};

// Black is how SVGRepo downloads (and the legacy components) express "the
// icon color", so it becomes currentColor and follows the CSS `color`.
const mapIconColor = (name, value) =>
  ICON_COLOR_ATTRIBUTES.has(name) && BLACK_PATTERN.test(value)
    ? "currentColor"
    : value;

const toJsxAttributeValue = (value) =>
  JSX_UNSAFE_CHARACTERS.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`;

const toJsxAttribute = (name, value) =>
  `${toJsxAttributeName(name)}=${toJsxAttributeValue(mapIconColor(name, value))}`;

export { mapIconColor, toJsxAttribute, toJsxAttributeName, toJsxAttributeValue };
