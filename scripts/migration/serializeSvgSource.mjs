import { optimize } from "svgo";

const RUNTIME_ROOT_ATTRIBUTES = new Set(["width", "height", "class", "role"]);

const isRuntimeRootAttribute = (name) =>
  RUNTIME_ROOT_ATTRIBUTES.has(name) || name.startsWith("aria-");

// Strips only what BaseIconSvg adds at runtime, so the source keeps the
// rendered geometry, ids, carrier groups and colors untouched.
const stripRuntimeRootAttributes = {
  name: "stripRuntimeRootAttributes",
  fn: () => ({
    element: {
      enter: (node, parentNode) => {
        if (node.name !== "svg" || parentNode.type !== "root") {
          return;
        }

        Object.keys(node.attributes)
          .filter(isRuntimeRootAttribute)
          .forEach((name) => {
            delete node.attributes[name];
          });
      },
    },
  }),
};

const serializeSvgSource = (markup, iconLink) => {
  const { data } = optimize(markup, {
    plugins: [stripRuntimeRootAttributes],
    js2svg: { pretty: true, indent: 2, eol: "lf", finalNewline: true },
  });
  const linkComment = iconLink ? `<!-- Icon Link: ${iconLink} -->\n` : "";

  return `${linkComment}${data}`;
};

export { serializeSvgSource };
