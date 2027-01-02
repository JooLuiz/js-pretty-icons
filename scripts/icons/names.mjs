const variantWordToNumberMap = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
};

const variantNumberToWordMap = Object.fromEntries(
  Object.entries(variantWordToNumberMap).map(([word, number]) => [number, word])
);

const usageNameOverrides = {
  PlusIcon: "plus",
};

const componentNameOverrides = Object.fromEntries(
  Object.entries(usageNameOverrides).map(([component, usage]) => [usage, component])
);

const USAGE_NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

const isValidUsageName = (usageName) => USAGE_NAME_PATTERN.test(usageName);

const toUsageName = (componentName) => {
  if (usageNameOverrides[componentName]) {
    return usageNameOverrides[componentName];
  }

  const kebabCaseName = componentName
    .replace(/Icon$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();

  return kebabCaseName.replace(
    /variant-(one|two|three|four)/g,
    (_, variantWord) => `variant-${variantWordToNumberMap[variantWord]}`
  );
};

const capitalize = (segment) => `${segment[0].toUpperCase()}${segment.slice(1)}`;

const toComponentName = (usageName) => {
  if (componentNameOverrides[usageName]) {
    return componentNameOverrides[usageName];
  }

  const wordedName = usageName.replace(
    /variant-([1-4])(?=-|$)/g,
    (_, variantNumber) => `variant-${variantNumberToWordMap[variantNumber]}`
  );

  return `${wordedName.split("-").map(capitalize).join("")}Icon`;
};

// A name that does not survive the round trip would be rendered under a
// different public name by consumers that derive it from the export name.
const isRoundTripName = (usageName) =>
  toUsageName(toComponentName(usageName)) === usageName;

export { isRoundTripName, isValidUsageName, toComponentName, toUsageName };
