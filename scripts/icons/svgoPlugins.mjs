const REMOVED_CARRIER_IDS = new Set([
  "SVGRepo_bgCarrier",
  "SVGRepo_tracerCarrier",
]);
const UNWRAPPED_CARRIER_ID = "SVGRepo_iconCarrier";

const replaceChild = (parentNode, node, replacements) => {
  parentNode.children = parentNode.children.flatMap((child) =>
    child === node ? replacements : [child]
  );
};

// SVGRepo wraps every download in editor-only groups; the icon carrier is
// unwrapped unless it carries real presentation attributes.
const removeSvgRepoCarriers = {
  name: "removeSvgRepoCarriers",
  fn: () => ({
    element: {
      enter: (node, parentNode) => {
        const { id } = node.attributes;

        if (node.name !== "g" || !id) {
          return;
        }

        if (REMOVED_CARRIER_IDS.has(id)) {
          replaceChild(parentNode, node, []);
          return;
        }

        if (id !== UNWRAPPED_CARRIER_ID) {
          return;
        }

        if (Object.keys(node.attributes).length === 1) {
          replaceChild(parentNode, node, node.children);
          return;
        }

        delete node.attributes.id;
      },
    },
  }),
};

const captureAst = (onRoot) => ({
  name: "captureAst",
  fn: () => ({
    root: {
      exit: (root) => {
        onRoot(root);
      },
    },
  }),
});

export { captureAst, removeSvgRepoCarriers };
