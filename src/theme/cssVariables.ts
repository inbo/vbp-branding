import type { CSSVariablesResolver } from "@mantine/core";
import {
  BLACK,
  defaultVariables,
  mix,
  NEUTRAL_COLORS,
  parseHex,
  toHex,
  WHITE,
  type ThemeMode,
} from "./tokens";

/**
 * The Mantine theme follows the VBP colour theme through its css variables
 * (`--vbp-*`, see tokens.ts): their defaults per mode come from tokens.ts, a
 * stored theme sets them on the html element (init-script.js), and Mantine's
 * own variables are derived from them in css.
 */

/** Shade 6 of a Mantine colour is the colour; 0-5 tints of 1/7 to 6/7, 7-9 shades */
const TINTS = [1, 2, 3, 4, 5, 6].map((n) => n / 7);
const DARKS = [0.75, 0.5, 0.25];

/** Ten shades of a colour, with the colour as shade 6 (for the JS side of Mantine) */
export function shades(hex: string): string[] {
  const rgb = parseHex(hex);
  if (!rgb) {
    throw new Error(`Not a colour: ${hex}`);
  }
  return [
    ...TINTS.map((w) => toHex(mix(rgb, WHITE, w))),
    toHex(rgb),
    ...DARKS.map((w) => toHex(mix(rgb, BLACK, w))),
  ];
}

const percent = (weight: number) => `${+(weight * 100).toFixed(4)}%`;

/**
 * The css variables Mantine derives from a colour, here from a css variable:
 * the shades and the variant colours. Unlike Mantine's own dark mode (shade 8,
 * a dark colour on a dark page), dark mode fills with the colour itself, which
 * the dark theme colours are picked light enough for.
 */
export function mantineColorVariables(
  name: string,
  cssVariable: string,
  mode: ThemeMode,
): Record<string, string> {
  const color = `var(${cssVariable})`;
  const prefix = `--mantine-color-${name}`;
  const variables: Record<string, string> = {};
  TINTS.forEach((w, index) => {
    variables[`${prefix}-${index}`] = `color-mix(in srgb, ${color} ${percent(w)}, #fff)`;
  });
  variables[`${prefix}-6`] = color;
  DARKS.forEach((w, index) => {
    variables[`${prefix}-${index + 7}`] = `color-mix(in srgb, ${color} ${percent(w)}, #000)`;
  });
  const alpha = (opacity: number) =>
    `color-mix(in srgb, ${color} ${percent(opacity)}, transparent)`;
  return {
    ...variables,
    [`${prefix}-filled`]: `var(${prefix}-6)`,
    [`${prefix}-filled-hover`]: `var(${prefix}-${mode === "light" ? 7 : 5})`,
    [`${prefix}-light`]: alpha(mode === "light" ? 0.1 : 0.15),
    [`${prefix}-light-hover`]: alpha(mode === "light" ? 0.12 : 0.2),
    [`${prefix}-light-color`]: `var(${prefix}-6)`,
    [`${prefix}-outline`]: `var(${prefix}-6)`,
    [`${prefix}-outline-hover`]: alpha(0.05),
    [`${prefix}-text`]: `var(${prefix}-6)`,
  };
}

/**
 * Mantine's dark mode greys (body dark-7, text dark-0, inputs dark-6, borders
 * dark-4, dimmed dark-2, placeholder dark-3), from the dark neutral colours:
 * those six, and mixes of them for the shades in between. Dark mode only:
 * light mode uses the "dark" colour too (color="dark.3") and keeps Mantine's.
 */
export function darkGreys(): string[] {
  const n = NEUTRAL_COLORS.dark;
  const hex = (name: keyof typeof n) => parseHex(n[name])!;
  const between = (a: keyof typeof n, b: keyof typeof n, weightOfA: number) =>
    toHex(mix(hex(a), hex(b), weightOfA));
  return [
    n["body-color"],
    between("body-color", "muted", 0.5),
    n.muted,
    between("muted", "border", 0.8),
    n.border,
    between("border", "surface-alt", 0.5),
    n["surface-alt"],
    n["body-bg"],
    toHex(mix(hex("body-bg"), BLACK, 0.75)),
    toHex(mix(hex("body-bg"), BLACK, 0.5)),
  ];
}

/** Mantine's page colours, from the neutral and link colours */
const PAGE_COLORS = {
  "--mantine-color-body": "var(--vbp-body-bg)",
  "--mantine-color-text": "var(--vbp-body-color)",
  "--mantine-color-dimmed": "var(--vbp-muted)",
  "--mantine-color-default-border": "var(--vbp-border)",
  "--mantine-color-anchor": "var(--vbp-link)",
  "--mantine-primary-color-contrast": "var(--vbp-on-primary)",
  // Text on the hover colour of buttons (variantColorResolver)
  "--vbp-mantine-hover-color": "var(--vbp-on-secondary)",
};

function modeVariables(mode: ThemeMode): Record<string, string> {
  return {
    ...defaultVariables(mode),
    ...mantineColorVariables("vbp-primary", "--vbp-primary", mode),
    ...mantineColorVariables("vbp-secondary", "--vbp-secondary", mode),
    ...PAGE_COLORS,
  };
}

/** Pass to MantineProvider as cssVariablesResolver */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: modeVariables("light"),
  dark: {
    ...Object.fromEntries(darkGreys().map((grey, i) => [`--mantine-color-dark-${i}`, grey])),
    ...modeVariables("dark"),
  },
});
