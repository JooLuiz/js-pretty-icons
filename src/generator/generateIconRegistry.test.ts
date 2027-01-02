/**
 * @jest-environment node
 */
import { BANNER, SIMPLE_SVG, createGeneratorSandbox } from "./generatorSandbox";

const SVGREPO_SVG = `<!-- Icon Link: https://www.svgrepo.com/svg/1/sample -->
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <g id="SVGRepo_bgCarrier" stroke-width="0"/>
  <g id="SVGRepo_tracerCarrier" stroke-linecap="round"/>
  <g id="SVGRepo_iconCarrier">
    <g clip-path="url(#clip0)">
      <path fill-rule="evenodd" d="M1 1H2" fill="#000" id="unused"/>
    </g>
    <defs>
      <clipPath id="clip0"><rect width="24" height="24"/></clipPath>
    </defs>
  </g>
</svg>
`;

const {
  writeSvg,
  writeGenerated,
  makeGeneratedDir,
  readGenerated,
  generatedExists,
  runGenerator,
  snapshotTree,
} = createGeneratorSandbox();

describe("generate-icon-registry", () => {
  it("derives component names and writes the registry and Icons type", () => {
    writeSvg("alarm-variant-1.svg", SIMPLE_SVG);
    writeSvg("plus.svg", SIMPLE_SVG);
    writeSvg("alarm.svg", SIMPLE_SVG);

    const result = runGenerator();

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Generated 3 icons.");
    expect(generatedExists("src/icons/AlarmVariantOneIcon.tsx")).toBe(true);
    expect(generatedExists("src/icons/PlusIcon.tsx")).toBe(true);

    const registry = readGenerated("src/registry/iconRegistry.ts");
    expect(registry).toContain('import { AlarmVariantOneIcon } from "../icons/AlarmVariantOneIcon";');
    expect(registry).toContain('"alarm-variant-1": AlarmVariantOneIcon,');
    expect(registry).toContain('"plus": PlusIcon,');
    expect(readGenerated("src/types/icons.d.ts")).toBe(
      `${BANNER}export type Icons =\n  | "alarm"\n  | "alarm-variant-1"\n  | "plus";\n`
    );
    expect(readGenerated("src/registry/iconExports.ts")).toContain(
      "export {\n  AlarmIcon,\n  AlarmVariantOneIcon,\n  PlusIcon,\n};"
    );
  });

  it("starts every generated file with the banner and copies the icon link", () => {
    writeSvg("sample.svg", SVGREPO_SVG);
    writeSvg("plain.svg", SIMPLE_SVG);

    expect(runGenerator().status).toBe(0);

    [
      "src/icons/SampleIcon.tsx",
      "src/icons/PlainIcon.tsx",
      "src/registry/iconRegistry.ts",
      "src/registry/iconExports.ts",
      "src/index.ts",
      "src/types/icons.d.ts",
    ].forEach((relativePath) => {
      expect(readGenerated(relativePath).startsWith(BANNER)).toBe(true);
    });
    expect(readGenerated("src/icons/SampleIcon.tsx")).toContain(
      `${BANNER}// Icon Link: https://www.svgrepo.com/svg/1/sample\n`
    );
    expect(readGenerated("src/icons/PlainIcon.tsx")).not.toContain("Icon Link");
    expect(readGenerated("src/index.ts")).toBe(
      `${BANNER}export { PrettyIcons } from "./components/PrettyIcons";\nexport * from "./registry/iconExports";\n`
    );
  });

  it("maps colors, camelCases attributes, drops carriers and prefixes ids", () => {
    writeSvg("sample.svg", SVGREPO_SVG);

    expect(runGenerator().status).toBe(0);

    const component = readGenerated("src/icons/SampleIcon.tsx");
    expect(component).toContain('baseClassName="sample-icon"');
    expect(component).toContain('viewBox="0 0 24 24"');
    expect(component).toContain('fillRule="evenodd"');
    expect(component).toContain('fill="currentColor"');
    expect(component).toContain('clipPath="url(#sample__clip0)"');
    expect(component).toContain('<clipPath id="sample__clip0">');
    expect(component).toContain('SampleIcon.displayName = "SampleIcon";');
    expect(component).toContain("export { SampleIcon };\nexport default SampleIcon;\n");
    expect(component).not.toContain("SVGRepo_");
    expect(component).not.toContain("unused");
    expect(component).not.toContain("#000");
    expect(component).not.toContain("fill-rule");
  });

  it("moves root presentation attributes to a wrapper group", () => {
    writeSvg(
      "filled.svg",
      '<svg viewBox="0 0 16 16" fill="#000000" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H1"/></svg>'
    );

    expect(runGenerator().status).toBe(0);
    expect(readGenerated("src/icons/FilledIcon.tsx")).toContain(
      '    <g fill="currentColor">\n      <path d="M0 0H1" />\n    </g>\n'
    );
  });

  it("drops root-only and accessibility attributes instead of wrapping them", () => {
    writeSvg(
      "filled.svg",
      '<svg viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true" focusable="false" data-name="x" fill="#000000" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H1"/></svg>'
    );
    writeSvg(
      "bare.svg",
      '<svg viewBox="0 0 16 16" x="0" y="0" xml:space="preserve" enable-background="new 0 0 16 16" role="img" aria-label="bare" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H1"/></svg>'
    );

    expect(runGenerator().status).toBe(0);

    const filled = readGenerated("src/icons/FilledIcon.tsx");
    expect(filled).toContain('<g fill="currentColor">');
    ["preserveAspectRatio", "role=", "aria-hidden", "focusable", "data-name"].forEach(
      (attribute) => {
        expect(filled).not.toContain(attribute);
      }
    );
    expect(readGenerated("src/icons/BareIcon.tsx")).not.toContain("<g");
  });

  it("produces identical output when run twice", () => {
    writeSvg("sample.svg", SVGREPO_SVG);
    writeSvg("alarm.svg", SIMPLE_SVG.replace(/\n/g, "\r\n"));

    expect(runGenerator().status).toBe(0);
    const firstRun = snapshotTree();

    expect(runGenerator().status).toBe(0);
    expect(snapshotTree()).toEqual(firstRun);
    expect(readGenerated("src/icons/AlarmIcon.tsx")).not.toContain("\r");
  });

  it("prunes stale components but keeps tests and fixtures", () => {
    writeSvg("alarm.svg", SIMPLE_SVG);
    makeGeneratedDir("src/icons/__fixtures__");
    writeGenerated("src/icons/OldIcon.tsx", "stale");
    writeGenerated("src/icons/Icons.test.tsx", "test");
    writeGenerated("src/icons/__fixtures__/x.json", "{}");

    expect(runGenerator().status).toBe(0);

    expect(generatedExists("src/icons/OldIcon.tsx")).toBe(false);
    expect(generatedExists("src/icons/AlarmIcon.tsx")).toBe(true);
    expect(readGenerated("src/icons/Icons.test.tsx")).toBe("test");
    expect(readGenerated("src/icons/__fixtures__/x.json")).toBe("{}");
  });

  it("keeps internal use references to symbols in defs", () => {
    writeSvg(
      "linked.svg",
      '<svg viewBox="0 0 1 1"><defs><symbol id="a"><path d="M0 0H1"/></symbol></defs><use href="#a"/></svg>'
    );

    expect(runGenerator().status).toBe(0);
    expect(readGenerated("src/icons/LinkedIcon.tsx")).toContain('<use href="#linked__a" />');
  });

  it("keeps local url() references to gradients in defs", () => {
    writeSvg(
      "painted.svg",
      '<svg viewBox="0 0 1 1"><defs><linearGradient id="p"><stop offset="0"/></linearGradient></defs><path fill="url(#p)" d="M0 0"/></svg>'
    );

    expect(runGenerator().status).toBe(0);
    expect(readGenerated("src/icons/PaintedIcon.tsx")).toContain('fill="url(#painted__p)"');
  });
});
