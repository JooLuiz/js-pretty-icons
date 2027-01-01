const REQUIRED_ICON = "HeartIcon";

const checkRootKeys = (rootKeys, iconNames) => {
  const expected = ["PrettyIcons", ...iconNames].sort();
  const missing = expected.filter((key) => !rootKeys.includes(key));
  const unexpected = rootKeys.filter((key) => !expected.includes(key));

  return [
    ...(missing.length > 0 ? [`missing root exports: ${missing.join(", ")}`] : []),
    ...(unexpected.length > 0 ? [`unexpected root exports: ${unexpected.join(", ")}`] : []),
  ];
};

const checkSubpath = ({ name, defaultIsNamed, sameAsRoot, displayName }) => [
  ...(defaultIsNamed ? [] : [`icons/${name}: default export is not ${name}`]),
  ...(sameAsRoot ? [] : [`icons/${name}: ${name} differs from the root export`]),
  ...(displayName === name ? [] : [`icons/${name}: displayName is ${displayName}`]),
];

// Returns the list of failures for one probe result (empty when it passes).
const checkProbeResult = (result, iconNames) => {
  const probedNames = result.subpaths.map(({ name }) => name);

  return [
    ...(iconNames.includes(REQUIRED_ICON) ? [] : [`${REQUIRED_ICON} is not a generated icon`]),
    ...checkRootKeys(result.rootKeys, iconNames),
    ...(probedNames.join() === iconNames.join() ? [] : ["probed subpaths differ from icons"]),
    ...result.subpaths.flatMap(checkSubpath),
  ];
};

export { REQUIRED_ICON, checkProbeResult };
