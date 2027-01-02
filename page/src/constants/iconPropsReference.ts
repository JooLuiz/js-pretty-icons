export type IconPropReferenceRow = {
  prop: string;
  type: string;
  defaultValue: string;
  required: string;
  description: string;
};

export const iconPropsReference: IconPropReferenceRow[] = [
  {
    prop: "icon",
    type: "string",
    defaultValue: "—",
    required: "Yes (PrettyIcons only)",
    description: "Kebab-case icon key",
  },
  {
    prop: "size",
    type: "number | string",
    defaultValue: "32",
    required: "No",
    description: "Icon width and height",
  },
  {
    prop: "width",
    type: "number | string",
    defaultValue: "size ?? 32",
    required: "No",
    description: "Icon width; overrides size",
  },
  {
    prop: "height",
    type: "number | string",
    defaultValue: "size ?? 32",
    required: "No",
    description: "Icon height; overrides size",
  },
  {
    prop: "color",
    type: "string",
    defaultValue: "inherits (currentColor)",
    required: "No",
    description: "Sets the svg color attribute; children use currentColor",
  },
  {
    prop: "className",
    type: "string",
    defaultValue: "—",
    required: "No",
    description: "Extra CSS class; always includes `{icon-name}-icon`",
  },
  {
    prop: "ariaLabel",
    type: "string",
    defaultValue: "—",
    required: "No",
    description:
      "Accessible label for screen readers. When omitted, the icon is treated as decorative.",
  },
  {
    prop: "title",
    type: "string",
    defaultValue: "—",
    required: "No",
    description:
      "SVG title used as an accessible name. When omitted, the icon is treated as decorative.",
  },
  {
    prop: "other SVG props",
    type: "SVGProps<SVGSVGElement>",
    defaultValue: "—",
    required: "No",
    description:
      "style, onClick, id, data-*, aria-*, role, ... are forwarded to the svg element",
  },
  {
    prop: "ref",
    type: "Ref<SVGSVGElement>",
    defaultValue: "—",
    required: "No",
    description: "Points to the rendered svg element",
  },
];

export const iconAccessibilityNote =
  'Icons are decorative by default (aria-hidden="true"). Provide ariaLabel or title when the icon conveys meaning on its own.';
