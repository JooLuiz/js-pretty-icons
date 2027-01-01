/**
 * @jest-environment node
 */
import { SIMPLE_SVG, createGeneratorSandbox } from "./generatorSandbox";

const { writeSvg, generatedExists, runGenerator } = createGeneratorSandbox();

describe("generate-icon-registry failures", () => {
  it.each([
    [
      "a missing viewBox",
      { "broken.svg": '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>' },
      ["src/svg/broken.svg", "missing viewBox"],
    ],
    [
      "malformed XML",
      { "broken.svg": "<svg><path></svg>" },
      ["src/svg/broken.svg", "cannot parse SVG"],
    ],
    [
      "an empty file",
      { "broken.svg": "" },
      ["src/svg/broken.svg", "cannot parse SVG"],
    ],
    [
      "two files mapping to one component",
      { "alarm-variant-1.svg": SIMPLE_SVG, "alarm-variant-one.svg": SIMPLE_SVG },
      [
        "src/svg/alarm-variant-1.svg",
        "src/svg/alarm-variant-one.svg",
        "both map to component AlarmVariantOneIcon",
      ],
    ],
    [
      "a name that does not round-trip",
      { "alarm-variant-5.svg": SIMPLE_SVG },
      ["src/svg/alarm-variant-5.svg", "invalid icon file name"],
    ],
    [
      "a name that is not kebab-case",
      { "Alarm_Icon.svg": SIMPLE_SVG },
      ["src/svg/Alarm_Icon.svg", "invalid icon file name"],
    ],
    [
      "a leftover style attribute",
      {
        "styled.svg":
          '<svg viewBox="0 0 1 1"><path d="M0 0" style="--icon-tone:1"/></svg>',
      },
      ["src/svg/styled.svg", "unsupported style attribute on <path>"],
    ],
    ...[
      ["a script element", "<script>alert(1)</script>", "unsupported element <script>"],
      ["a link", '<a href="javascript:alert(1)"><path d="M0 0"/></a>', "unsupported element <a>"],
      ["an animation", '<set attributeName="href" to="x"/>', "unsupported element <set>"],
      ["a dotted tag", "<globalThis.alert/>", "unsupported element <globalThis.alert>"],
      ["an event handler", '<path onclick="x" d="M0 0"/>', "unsupported event attribute onclick"],
      ["an external use", '<use href="https://x/y.svg#a"/>', "unsupported external reference href"],
      [
        "a camelCase external use",
        '<use xlinkHref="https://x/y.svg#a"/>',
        "unsupported external reference xlinkHref",
      ],
      [
        "an uppercase external use",
        '<use HREF="https://x/y.svg#a"/>',
        "unsupported external reference HREF",
      ],
      [
        "an xml:base",
        '<g xml:base="https://x/"><use href="#a"/></g>',
        "unsupported attribute xml:base",
      ],
      [
        "an external url()",
        '<path fill="url(https://x/y.svg#p)" d="M0 0"/>',
        "unsupported external reference url() in fill",
      ],
      [
        "a CSS-escaped url()",
        '<path fill="\\75 rl(https://x/y.svg#p)" d="M0 0"/>',
        "unsupported escape sequence in fill",
      ],
      ["a cursor", '<path cursor="pointer" d="M0 0"/>', "unsupported attribute cursor"],
      [
        "an image-set()",
        '<path mask="image-set(&quot;https://x/c.png&quot; 1x)" d="M0 0"/>',
        "unsupported external reference in mask",
      ],
      [
        "a -webkit-image-set()",
        '<path mask="-webkit-image-set(&quot;https://x/c.png&quot; 1x)" d="M0 0"/>',
        "unsupported external reference in mask",
      ],
      [
        "a reserved React prop",
        '<path dangerouslySetInnerHTML="x" d="M0 0"/>',
        "unsupported attribute dangerouslySetInnerHTML",
      ],
    ].map(([label, body, message]) => [
      label,
      { "unsafe.svg": `<svg viewBox="0 0 1 1">${body}</svg>` },
      ["src/svg/unsafe.svg", message],
    ]),
    [
      "an event handler on the root",
      { "unsafe.svg": '<svg viewBox="0 0 1 1" onload="x"><path d="M0 0"/></svg>' },
      ["src/svg/unsafe.svg", "unsupported event attribute onload on <svg>"],
    ],
  ] as [string, Record<string, string>, string[]][])("fails on %s naming the file and the cause", (_, files, expectedMessages) => {
    Object.entries(files).forEach(([fileName, contents]) => writeSvg(fileName, contents));

    const result = runGenerator();

    expect(result.status).toBe(1);
    expectedMessages.forEach((message) => {
      expect(result.stderr).toContain(message);
    });
    expect(generatedExists("src/registry/iconRegistry.ts")).toBe(false);
  });

  it("fails when the svg folder is empty", () => {
    const result = runGenerator();

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("src/svg: no SVG files found");
  });
});
