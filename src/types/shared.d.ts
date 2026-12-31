import type {
  ForwardRefExoticComponent,
  RefAttributes,
  SVGProps,
} from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "color"> & {
  size?: number | string;
  width?: number | string;
  height?: number | string;
  color?: string;
  className?: string;
  ariaLabel?: string;
  title?: string;
};

export type IconComponent = ForwardRefExoticComponent<
  IconProps & RefAttributes<SVGSVGElement>
>;

export type { Icons } from "./icons";
