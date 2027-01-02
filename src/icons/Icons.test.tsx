import { createRef } from "react";
import { fireEvent, render } from "@testing-library/react";

import * as iconExports from "../registry/iconExports";
import { iconRegistry } from "../registry/iconRegistry";
import iconGeometryFixture from "./__fixtures__/iconGeometry.json";

import type { IconComponent, Icons } from "../types/shared";

const iconEntries = Object.entries(iconRegistry) as [Icons, IconComponent][];
const fixtureEntries = Object.entries(iconGeometryFixture);

const renderSvg = (IconComponent: IconComponent, props = {}) => {
  const { container } = render(<IconComponent {...props} />);
  return container.querySelector("svg") as SVGSVGElement;
};

const compareCodeUnits = (first: string, second: string) =>
  first < second ? -1 : first > second ? 1 : 0;

describe("Icon components", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error");
  });

  afterEach(() => {
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it("keeps every public icon name from the migration fixture", () => {
    expect(Object.keys(iconRegistry).sort(compareCodeUnits)).toEqual(
      Object.keys(iconGeometryFixture).sort(compareCodeUnits)
    );
  });

  it("keeps every component export name from the migration fixture", () => {
    const exportsByName = iconExports as Record<string, IconComponent>;

    expect(Object.keys(exportsByName).sort(compareCodeUnits)).toEqual(
      fixtureEntries.map(([, { componentName }]) => componentName).sort(compareCodeUnits)
    );

    fixtureEntries.forEach(([usageName, { componentName }]) => {
      expect(exportsByName[componentName]).toBe(iconRegistry[usageName as Icons]);
      expect(exportsByName[componentName].displayName).toBe(componentName);
    });
  });

  it.each(fixtureEntries.map(([, { componentName }]) => componentName))(
    "exports %s as the module default",
    async (componentName) => {
      const iconModule = await import(`./${componentName}`);

      expect(iconModule.default).toBe(iconModule[componentName]);
    }
  );

  it.each(iconEntries)("renders %s with currentColor defaults", (usageName, IconComponent) => {
    const svgElement = renderSvg(IconComponent);

    expect(svgElement).toHaveAttribute("width", "32");
    expect(svgElement).toHaveAttribute("height", "32");
    expect(svgElement).toHaveAttribute("aria-hidden", "true");
    expect(svgElement).not.toHaveAttribute("color");
    expect(svgElement.getAttribute("class")).toBe(`${usageName}-icon`);
    expect(
      svgElement.querySelector('[fill="currentColor"], [stroke="currentColor"]')
    ).toBeInTheDocument();
    expect(svgElement.outerHTML).not.toMatch(/#000(000)?\b/i);
    expect(svgElement.outerHTML).not.toContain("SVGRepo_");
    expect(svgElement.outerHTML).not.toContain("undefined");
  });

  it.each(iconEntries)("renders %s with custom color, size and className", (usageName, IconComponent) => {
    const svgElement = renderSvg(IconComponent, {
      color: "#12ab34",
      size: 20,
      className: "custom-icon-class",
    });

    expect(svgElement).toHaveAttribute("color", "#12ab34");
    expect(svgElement).toHaveAttribute("width", "20");
    expect(svgElement).toHaveAttribute("height", "20");
    expect(svgElement.getAttribute("class")).toBe(`${usageName}-icon custom-icon-class`);
  });

  it.each(iconEntries)("lets width and height of %s win over size", (_, IconComponent) => {
    const svgElement = renderSvg(IconComponent, { size: 20, width: 28, height: 12 });

    expect(svgElement).toHaveAttribute("width", "28");
    expect(svgElement).toHaveAttribute("height", "12");
  });

  it.each(iconEntries)("forwards rest props and ref of %s to the svg", (_, IconComponent) => {
    const ref = createRef<SVGSVGElement>();
    const onClick = jest.fn();
    const { container } = render(
      <IconComponent
        ref={ref}
        id="icon-id"
        data-testid="icon-test-id"
        aria-describedby="icon-description"
        role="presentation"
        style={{ opacity: 0.5 }}
        onClick={onClick}
      />
    );
    const svgElement = container.querySelector("svg") as SVGSVGElement;

    fireEvent.click(svgElement);

    expect(ref.current).toBe(svgElement);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(svgElement).toHaveAttribute("id", "icon-id");
    expect(svgElement).toHaveAttribute("data-testid", "icon-test-id");
    expect(svgElement).toHaveAttribute("aria-describedby", "icon-description");
    expect(svgElement).toHaveAttribute("role", "presentation");
    expect(svgElement).toHaveStyle({ opacity: "0.5" });
  });

  it.each(iconEntries)("matches the snapshot of %s", (_, IconComponent) => {
    expect(renderSvg(IconComponent)).toMatchSnapshot();
  });

  it.each(["camera-variant-4", "profile-variant-1"] as Icons[])(
    "resolves every url(#id) reference of %s to a prefixed id",
    (usageName) => {
      const svgElement = renderSvg(iconRegistry[usageName]);
      const references = Array.from(
        svgElement.outerHTML.matchAll(/url\(#([^)]+)\)/g),
        (match) => match[1]
      );

      expect(references.length).toBeGreaterThan(0);
      references.forEach((id) => {
        expect(id.startsWith(`${usageName}__`)).toBe(true);
        expect(svgElement.querySelector(`[id="${id}"]`)).toBeInTheDocument();
      });
    }
  );

  it("never reuses an id across icons", () => {
    const ids = iconEntries.flatMap(([, IconComponent]) =>
      Array.from(renderSvg(IconComponent).querySelectorAll("[id]"), (element) => element.id)
    );

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("supports accessible names through ariaLabel", () => {
    const svgElement = renderSvg(iconExports.ChevronDownIcon, { ariaLabel: "Expand section" });

    expect(svgElement).toHaveAttribute("role", "img");
    expect(svgElement).toHaveAttribute("aria-hidden", "false");
    expect(svgElement).toHaveAttribute("aria-label", "Expand section");
  });

  it("supports accessible names through title", () => {
    const svgElement = renderSvg(iconExports.ChevronDownIcon, { title: "Expand section" });

    expect(svgElement).toHaveAttribute("role", "img");
    expect(svgElement.querySelector("title")).toHaveTextContent("Expand section");
  });
});
