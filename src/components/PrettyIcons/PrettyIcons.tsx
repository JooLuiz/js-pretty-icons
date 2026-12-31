import { forwardRef } from "react";

import { iconRegistry } from "../../registry/iconRegistry";

import type { PrettyIconsProps } from "../../types/prettyIcons";

const PrettyIcons = forwardRef<SVGSVGElement, PrettyIconsProps>(
  ({ icon, ...iconProps }, ref) => {
    const IconComponent = iconRegistry[icon];

    if (!IconComponent) {
      return null;
    }

    return <IconComponent ref={ref} {...iconProps} />;
  }
);

PrettyIcons.displayName = "PrettyIcons";

export { PrettyIcons };
