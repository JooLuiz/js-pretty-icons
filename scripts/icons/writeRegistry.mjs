const buildImportLines = (entries) =>
  entries
    .map(
      ({ componentName }) =>
        `import { ${componentName} } from "../icons/${componentName}";`
    )
    .join("\n");

// Import-then-export (instead of `export { X } from`) keeps the compiled
// re-exports free of getter functions that coverage would count as uncovered.
const buildIconExports = (entries) => `${buildImportLines(entries)}

export {
${entries.map(({ componentName }) => `  ${componentName},`).join("\n")}
};
`;

const buildIconRegistry = (entries) => `${buildImportLines(entries)}

import type { IconComponent, Icons } from "../types/shared";

const iconRegistry: Record<Icons, IconComponent> = {
${entries
  .map(({ usageName, componentName }) => `  "${usageName}": ${componentName},`)
  .join("\n")}
};

export { iconRegistry };
`;

const buildIndex = () => `export { default, PrettyIcons } from "./components/PrettyIcons";
export * from "./registry/iconExports";
`;

const buildIconsType = (entries) => `export type Icons =
${entries.map(({ usageName }) => `  | "${usageName}"`).join("\n")};
`;

export { buildIconExports, buildIconRegistry, buildIconsType, buildIndex };
