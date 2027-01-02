import { createRef } from "react";
import { fireEvent, render } from "@testing-library/react";

import { BaseIconSvg } from "./BaseIconSvg";
import { buildIconClassName } from "./buildIconClassName";
import { resolveIconAccessibilityProps } from "./resolveIconAccessibilityProps";

import type { ComponentProps } from "react";

type RenderProps = Partial<ComponentProps<typeof BaseIconSvg>>;

const renderBaseIcon = (props: RenderProps = {}) => {
  const { container } = render(
    <BaseIconSvg baseClassName="chevron-down-icon" viewBox="0 0 24 24" {...props}>
      <path d="M6 9L12 15L18 9" />
    </BaseIconSvg>
  );

  return container.querySelector("svg") as SVGSVGElement;
};

describe("buildIconClassName", () => {
  it("returns only the base class when className is omitted", () => {
    expect(buildIconClassName("chevron-down-icon")).toBe("chevron-down-icon");
  });

  it("joins base and custom classes without undefined", () => {
    expect(buildIconClassName("chevron-down-icon", "custom-class")).toBe(
      "chevron-down-icon custom-class"
    );
  });
});

describe("resolveIconAccessibilityProps", () => {
  it("marks decorative icons as aria-hidden", () => {
    expect(resolveIconAccessibilityProps({})).toEqual({ "aria-hidden": true });
  });

  it("exposes labeled icons to assistive technology", () => {
    expect(resolveIconAccessibilityProps({ ariaLabel: "Close" })).toEqual({
      role: "img",
      "aria-hidden": false,
      "aria-label": "Close",
    });
  });

  it("supports title-only accessible names", () => {
    expect(resolveIconAccessibilityProps({ title: "Close" })).toEqual({
      role: "img",
      "aria-hidden": false,
    });
  });
});

describe("BaseIconSvg", () => {
  it("renders decorative icons by default", () => {
    const { container } = render(
      <BaseIconSvg baseClassName="chevron-down-icon" viewBox="0 0 24 24">
        <path d="M6 9L12 15L18 9" />
      </BaseIconSvg>
    );

    const svgElement = container.querySelector("svg");
    expect(svgElement).toHaveAttribute("aria-hidden", "true");
    expect(svgElement).not.toHaveAttribute("role");
    expect(svgElement).toHaveClass("chevron-down-icon");
    expect(svgElement).not.toHaveClass("undefined");
  });

  it("renders accessible icons with aria-label", () => {
    const { container } = render(
      <BaseIconSvg
        baseClassName="chevron-down-icon"
        viewBox="0 0 24 24"
        ariaLabel="Expand menu"
        className="custom-class"
      >
        <path d="M6 9L12 15L18 9" />
      </BaseIconSvg>
    );

    const svgElement = container.querySelector("svg");
    expect(svgElement).toHaveAttribute("role", "img");
    expect(svgElement).toHaveAttribute("aria-hidden", "false");
    expect(svgElement).toHaveAttribute("aria-label", "Expand menu");
    expect(svgElement).toHaveClass("chevron-down-icon custom-class");
  });

  it("renders a title element when title is provided", () => {
    const { container } = render(
      <BaseIconSvg
        baseClassName="chevron-down-icon"
        viewBox="0 0 24 24"
        title="Expand menu"
      >
        <path d="M6 9L12 15L18 9" />
      </BaseIconSvg>
    );

    const titleElement = container.querySelector("title");
    expect(titleElement).toHaveTextContent("Expand menu");
  });

  it.each([
    [{}, "32", "32"],
    [{ size: 20 }, "20", "20"],
    [{ size: "1.5em" }, "1.5em", "1.5em"],
    [{ size: 20, width: 28, height: 12 }, "28", "12"],
    [{ width: 28 }, "28", "32"],
  ])("resolves dimensions for %o", (sizeProps, expectedWidth, expectedHeight) => {
    const svgElement = renderBaseIcon(sizeProps);

    expect(svgElement).toHaveAttribute("width", expectedWidth);
    expect(svgElement).toHaveAttribute("height", expectedHeight);
  });

  it("sets the svg color attribute only when color is given", () => {
    expect(renderBaseIcon({ color: "#12ab34" })).toHaveAttribute("color", "#12ab34");
    expect(renderBaseIcon()).not.toHaveAttribute("color");
  });

  it("forwards rest props and ref to the svg element", () => {
    const ref = createRef<SVGSVGElement>();
    const onClick = jest.fn();
    const svgElement = renderBaseIcon({
      ref,
      id: "base-icon",
      "data-testid": "base-icon-test-id",
      style: { opacity: 0.5 },
      onClick,
    });

    fireEvent.click(svgElement);

    expect(ref.current).toBe(svgElement);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(svgElement).toHaveAttribute("id", "base-icon");
    expect(svgElement).toHaveAttribute("data-testid", "base-icon-test-id");
    expect(svgElement).toHaveStyle({ opacity: "0.5" });
  });

  it("lets explicit aria-hidden and role override the computed values", () => {
    const svgElement = renderBaseIcon({ "aria-hidden": false, role: "presentation" });

    expect(svgElement).toHaveAttribute("aria-hidden", "false");
    expect(svgElement).toHaveAttribute("role", "presentation");
  });

  it("exposes icons labeled through aria-label alone", () => {
    const svgElement = renderBaseIcon({ "aria-label": "Close" });

    expect(svgElement).toHaveAttribute("role", "img");
    expect(svgElement).toHaveAttribute("aria-hidden", "false");
    expect(svgElement).toHaveAttribute("aria-label", "Close");
  });
});
