import { createRef } from "react";
import { fireEvent, render } from "@testing-library/react";

import { PrettyIcons } from "./PrettyIcons";
import * as packageIndex from "../../index";
import { iconRegistry } from "../../registry/iconRegistry";

import type { Icons } from "../../types/shared";

const iconNames = Object.keys(iconRegistry) as Icons[];

describe("PrettyIcons wrapper", () => {
  it("exposes PrettyIcons by name and no default export from the package root", () => {
    expect(Object.keys(packageIndex)).not.toContain("default");
    expect(packageIndex.PrettyIcons).toBe(PrettyIcons);
  });

  it("loads all icon names from the registry", () => {
    expect(iconNames).toHaveLength(217);
  });

  it("renders the expected component for alarm icon", () => {
    const { container } = render(<PrettyIcons icon="alarm" />);

    const alarmIcon = container.querySelector(".alarm-icon");
    expect(alarmIcon).toBeInTheDocument();
    expect(alarmIcon).toHaveAttribute("aria-hidden", "true");
    expect(alarmIcon).not.toHaveClass("undefined");
  });

  it("returns null for unknown icon values", () => {
    const { container } = render(
      <PrettyIcons icon={"unknown-icon" as Icons} />
    );

    expect(container.firstChild).toBeNull();
  });

  it("forwards accessibility props to the selected icon", () => {
    const { container } = render(
      <PrettyIcons icon="chevron-down" ariaLabel="Expand section" />
    );

    const svgElement = container.querySelector("svg");
    expect(svgElement).toHaveAttribute("role", "img");
    expect(svgElement).toHaveAttribute("aria-label", "Expand section");
  });

  it("forwards ref and rest props to the selected icon", () => {
    const ref = createRef<SVGSVGElement>();
    const onClick = jest.fn();
    const { container } = render(
      <PrettyIcons
        icon="heart"
        ref={ref}
        data-testid="pretty-heart"
        onClick={onClick}
      />
    );
    const svgElement = container.querySelector("svg") as SVGSVGElement;

    fireEvent.click(svgElement);

    expect(ref.current).toBe(svgElement);
    expect(svgElement).toHaveAttribute("data-testid", "pretty-heart");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each(iconNames)(
    "renders icon '%s' and forwards size, color and className",
    (iconName) => {
      const customColor = "#ff6600";
      const customClassName = "wrapper-custom-class";

      const { container } = render(
        <PrettyIcons
          icon={iconName}
          width={40}
          height={26}
          color={customColor}
          className={customClassName}
        />
      );

      const svgElement = container.querySelector("svg");

      expect(svgElement).toHaveClass(`${iconName}-icon`);
      expect(svgElement).toHaveAttribute("width", "40");
      expect(svgElement).toHaveAttribute("height", "26");
      expect(svgElement).toHaveAttribute("color", customColor);
      expect(svgElement).toHaveClass(customClassName);
      expect(svgElement).not.toHaveClass("undefined");
    }
  );
});
