import { createElement } from "react";
import { render } from "@testing-library/react";

import { iconRegistry } from "../registry/iconRegistry";
import { extractIconGeometry } from "../testUtils/extractIconGeometry";
import iconGeometryFixture from "./__fixtures__/iconGeometry.json";

import type { Icons } from "../types/shared";

const fixtureEntries = Object.entries(iconGeometryFixture);

describe("Icon geometry", () => {
  it("covers all 217 migrated icons", () => {
    expect(fixtureEntries).toHaveLength(217);
  });

  it.each(fixtureEntries)(
    "keeps the geometry of %s unchanged",
    (usageName, { viewBox, elements }) => {
      const { container } = render(createElement(iconRegistry[usageName as Icons]));
      const svgElement = container.querySelector("svg") as SVGSVGElement;

      expect(extractIconGeometry(svgElement)).toEqual({ viewBox, elements });
    }
  );

  it("reports an empty viewBox when the svg has none", () => {
    const svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    expect(extractIconGeometry(svgElement)).toEqual({ viewBox: "", elements: [] });
  });
});
