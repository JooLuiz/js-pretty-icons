type GeometryElement = {
  name: string;
  attributes: Record<string, string>;
  strokeWidth: string | null;
  transforms: string[];
};

type IconGeometry = {
  viewBox: string;
  elements: GeometryElement[];
};

const GEOMETRY_ATTRIBUTES: Record<string, string[]> = {
  path: ["d"],
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  rect: ["x", "y", "width", "height", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  polyline: ["points"],
  polygon: ["points"],
};

const collectChain = (element: Element, root: Element): Element[] => {
  const chain: Element[] = [];
  let node = element;

  while (node !== root) {
    chain.unshift(node);
    node = node.parentElement as Element;
  }

  return chain;
};

const readAttributes = (
  element: Element,
  names: string[]
): Record<string, string> => {
  const attributes: Record<string, string> = {};

  names.forEach((name) => {
    const value = element.getAttribute(name);

    if (value !== null) {
      attributes[name] = value;
    }
  });

  return attributes;
};

const toGeometryElement = (
  element: Element,
  root: Element,
  attributeNames: string[]
): GeometryElement => {
  const chain = collectChain(element, root);
  const strokeWidths = chain
    .map((node) => node.getAttribute("stroke-width"))
    .filter((value): value is string => value !== null);
  const transforms = chain
    .map((node) => node.getAttribute("transform"))
    .filter((value): value is string => value !== null);

  return {
    name: element.localName,
    attributes: readAttributes(element, attributeNames),
    strokeWidth: strokeWidths.length > 0 ? strokeWidths[strokeWidths.length - 1] : null,
    transforms,
  };
};

const extractIconGeometry = (svg: Element): IconGeometry => {
  const elements: GeometryElement[] = [];

  Array.from(svg.querySelectorAll("*")).forEach((element) => {
    const attributeNames = GEOMETRY_ATTRIBUTES[element.localName];

    if (attributeNames) {
      elements.push(toGeometryElement(element, svg, attributeNames));
    }
  });

  return { viewBox: svg.getAttribute("viewBox") ?? "", elements };
};

export type { GeometryElement, IconGeometry };
export { extractIconGeometry };
