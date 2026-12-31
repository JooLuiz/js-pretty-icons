import { forwardRef } from "react";
import type { ReactNode } from "react";

import { buildIconClassName } from "./buildIconClassName";
import { resolveIconAccessibilityProps } from "./resolveIconAccessibilityProps";

import type { IconProps } from "../../types/shared";

const DEFAULT_SIZE = 32;

type BaseIconSvgProps = IconProps & {
  baseClassName: string;
  viewBox: string;
  children: ReactNode;
};

const BaseIconSvg = forwardRef<SVGSVGElement, BaseIconSvgProps>(
  (
    {
      baseClassName,
      viewBox,
      size,
      width,
      height,
      color,
      className,
      ariaLabel,
      title,
      children,
      ...svgProps
    },
    ref
  ) => {
    const accessibilityProps = resolveIconAccessibilityProps({
      ariaLabel: ariaLabel ?? svgProps["aria-label"],
      title,
    });

    // svgProps is spread last so explicit aria-*/role props win over the
    // computed accessibility defaults.
    return (
      <svg
        ref={ref}
        width={width ?? size ?? DEFAULT_SIZE}
        height={height ?? size ?? DEFAULT_SIZE}
        viewBox={viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        color={color}
        className={buildIconClassName(baseClassName, className)}
        {...accessibilityProps}
        {...svgProps}
      >
        {title ? <title>{title}</title> : null}
        {children}
      </svg>
    );
  }
);

BaseIconSvg.displayName = "BaseIconSvg";

export type { BaseIconSvgProps };
export { BaseIconSvg };
