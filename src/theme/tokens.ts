/**
 * The colours of the VBP theme, for every VBP front end: the portal (its
 * Bootstrap 3 and 5 builds and VBP styles) and the Mantine apps. This is the
 * single definition: the portal generates its sass defaults from it
 * (themeDefaultsScss) and the Mantine theme reads the css variables.
 *
 * Each colour is a css variable (`--vbp-<name>`) on :root. Defaults per mode
 * come from defaultVariables(), a user's choice (settings.ts) is applied on
 * top of them by the init script (init-script.js).
 *
 * Variables per colour:
 * - `--vbp-<name>`: the colour
 * - `--vbp-<name>-rgb`: its channels as `r, g, b`, for Bootstrap 5's rgba(var(--bs-*-rgb), alpha)
 * - `--vbp-on-<name>` (primary and secondary only): black or white, for text on the colour
 */

export const THEME_COLORS = ["primary", "secondary", "link", "link-hover"] as const;
export type ThemeColorName = (typeof THEME_COLORS)[number];
export type ThemeColors = Record<ThemeColorName, string>;

/** Colours with a text colour (`--vbp-on-<name>`) */
export const BACKGROUND_COLORS: readonly ThemeColorName[] = ["primary", "secondary"];

/**
 * INBO house style
 * https://www.vlaanderen.be/vlaanderen-intern-communicatie/huisstijl-en-merkbeleid/overzicht-logos-kleuren-en-huisstijlcoordinatoren/logos-en-kleuren-beleidsdomein-omgeving#instituut-natuur-en-bosonderzoek
 */
export const DEFAULT_COLORS: ThemeColors = {
    primary: "#c04384",
    secondary: "#356196",
    link: "#c04384",
    "link-hover": "#356196",
};

/**
 * Colour modes. Each has its own neutral colours (below) and its own theme
 * colours: light brand colours do not stand out on a dark page.
 */
export const THEME_MODES = ["light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];
/** What the user picks: a mode, or the mode of the device */
export type ModeSetting = ThemeMode | "system";
export const MODE_SETTINGS: readonly ModeSetting[] = ["light", "dark", "system"];

/** Neutral colours per mode, `--vbp-<name>`. Not editable, only the mode. */
export const NEUTRAL_COLOR_NAMES = [
    "body-bg",
    "body-color",
    "surface",
    "surface-alt",
    "border",
    "muted",
] as const;
export type NeutralColorName = (typeof NEUTRAL_COLOR_NAMES)[number];
export const NEUTRAL_COLORS: Record<ThemeMode, Record<NeutralColorName, string>> = {
    light: {
        "body-bg": "#ffffff",
        "body-color": "#333333",
        surface: "#ffffff",
        "surface-alt": "#f5f5f5",
        border: "#dddddd",
        muted: "#777777",
    },
    dark: {
        "body-bg": "#15181c",
        "body-color": "#dde1e5",
        surface: "#1e2227",
        "surface-alt": "#262b31",
        border: "#3b424a",
        muted: "#9aa3ad",
    },
};

/**
 * Backgrounds the theme colours are shown on as text: the page and panels.
 * Not the grey of wells and headings (surface-alt), on which the INBO pink
 * links have 4.2:1 in light mode.
 */
export function pageBackgrounds(mode: ThemeMode): string[] {
    const neutrals = NEUTRAL_COLORS[mode];
    return [...new Set([neutrals["body-bg"], neutrals.surface])];
}

/** Number of colour classes of the biocache hub's occurrence grid cells */
export const GRID_STEPS = 6;

export interface ThemePreset {
    /** Also the i18n key suffix: theme.preset.<id> */
    id: string;
    /** Dutch name, until i18next replaces it */
    label: string;
    /** Colours in light mode */
    colors: ThemeColors;
    /** Colours in dark mode: lighter shades, readable on the dark page */
    dark: ThemeColors;
    /**
     * Colours of the occurrence grid cells on biocache maps, from low to high
     * counts, in both modes (the map stays light).
     */
    grid: string[];
}

export const PRESETS: ThemePreset[] = [
    {
        id: "inbo",
        label: "INBO (standaard)",
        colors: DEFAULT_COLORS,
        dark: {
            primary: "#e27aae",
            secondary: "#7fa6d8",
            link: "#ec8fbd",
            "link-hover": "#9dbde6",
        },
        // A ramp of the INBO blue (secondary)
        grid: gridRamp(parseHex(DEFAULT_COLORS.secondary)!),
    },
    {
        id: "forest",
        label: "Bos",
        colors: {
            primary: "#2e7d32",
            secondary: "#5d4037",
            link: "#2e7d32",
            "link-hover": "#1b5e20",
        },
        dark: {
            primary: "#66bb6a",
            secondary: "#bc9a8c",
            link: "#81c784",
            "link-hover": "#a5d6a7",
        },
        // ColorBrewer Greens
        grid: ["#edf8e9", "#c7e9c0", "#a1d99b", "#74c476", "#31a354", "#006d2c"],
    },
    {
        id: "sea",
        label: "Zee",
        colors: {
            primary: "#00639a",
            secondary: "#00695c",
            link: "#00639a",
            "link-hover": "#00456b",
        },
        dark: {
            primary: "#4fa8e0",
            secondary: "#4db6ac",
            link: "#6cb8e8",
            "link-hover": "#9ccff0",
        },
        // ColorBrewer Blues
        grid: ["#eff3ff", "#c6dbef", "#9ecae1", "#6baed6", "#3182bd", "#08519c"],
    },
    {
        id: "heath",
        label: "Heide",
        colors: {
            primary: "#6a3d9a",
            secondary: "#8e3b5e",
            link: "#6a3d9a",
            "link-hover": "#8e3b5e",
        },
        dark: {
            primary: "#b48ae0",
            secondary: "#d987ab",
            link: "#c3a1e8",
            "link-hover": "#e0a3bf",
        },
        // ColorBrewer Purples
        grid: ["#f2f0f7", "#dadaeb", "#bcbddc", "#9e9ac8", "#756bb1", "#54278f"],
    },
    {
        // Okabe-Ito colours, distinguishable with colour vision deficiencies
        id: "colorblind",
        label: "Kleurenblindvriendelijk",
        colors: {
            primary: "#0072b2",
            secondary: "#d55e00",
            link: "#0072b2",
            "link-hover": "#9e4600",
        },
        dark: {
            primary: "#56b4e9",
            secondary: "#e69f00",
            link: "#56b4e9",
            "link-hover": "#f0e442",
        },
        // viridis, readable with colour vision deficiencies
        grid: ["#fde725", "#7ad151", "#22a884", "#2a788e", "#414487", "#440154"],
    },
    {
        id: "high-contrast",
        label: "Hoog contrast",
        colors: {
            primary: "#000000",
            secondary: "#1a1a1a",
            link: "#0000ee",
            "link-hover": "#551a8b",
        },
        dark: {
            primary: "#ffffff",
            secondary: "#e0e0e0",
            link: "#ffff00",
            "link-hover": "#00ffff",
        },
        // inferno, strong steps in lightness
        grid: ["#fcffa4", "#fac228", "#f57d15", "#d44842", "#9f2a63", "#65156e"],
    },
];

/** The colours of a preset in a mode */
export function presetColors(preset: ThemePreset, mode: ThemeMode): ThemeColors {
    return mode === "dark" ? preset.dark : preset.colors;
}

/** The default colours of a mode */
export function defaultColors(mode: ThemeMode): ThemeColors {
    return presetColors(PRESETS[0], mode);
}

export interface Rgb {
    r: number;
    g: number;
    b: number;
}

export const WHITE: Rgb = { r: 255, g: 255, b: 255 };
export const BLACK: Rgb = { r: 0, g: 0, b: 0 };

export function parseHex(hex: string): Rgb | undefined {
    const match = hex.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);
    if (!match) {
        return undefined;
    }
    let digits = match[1];
    if (digits.length === 3) {
        digits = [...digits].map((d) => d + d).join("");
    }
    return {
        r: parseInt(digits.slice(0, 2), 16),
        g: parseInt(digits.slice(2, 4), 16),
        b: parseInt(digits.slice(4, 6), 16),
    };
}

export function toHex({ r, g, b }: Rgb): string {
    return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

/** Normalised #rrggbb, undefined for anything else */
export function normalizeHex(value: string): string | undefined {
    const rgb = parseHex(value);
    return rgb && toHex(rgb);
}

/** WCAG relative luminance */
export function luminance({ r, g, b }: Rgb): number {
    const channel = (c: number) => {
        const s = c / 255;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio, 1 to 21 */
export function contrastRatio(a: Rgb, b: Rgb): number {
    const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
}


/** WCAG AA for normal text, also Bootstrap 5's $min-contrast-ratio */
export const MIN_CONTRAST = 4.5;

/**
 * WCAG AA for large text and interface components: primary and secondary
 * are also used as text and borders on the white page (titles, banner)
 */
export const MIN_CONTRAST_LARGE = 3;

/**
 * Text colour on a background, chosen like Bootstrap 5's color-contrast():
 * white when it has enough contrast, else whichever has the most.
 */
export function textColorOn(background: Rgb): Rgb {
    if (contrastRatio(background, WHITE) >= MIN_CONTRAST) {
        return WHITE;
    }
    return contrastRatio(background, BLACK) >= contrastRatio(background, WHITE)
        ? BLACK
        : WHITE;
}

export function mix(a: Rgb, b: Rgb, weightOfA: number): Rgb {
    const channel = (x: number, y: number) => x * weightOfA + y * (1 - weightOfA);
    return { r: channel(a.r, b.r), g: channel(a.g, b.g), b: channel(a.b, b.b) };
}

/**
 * The bird of the logo, a shade of the flower colour: darker like in the
 * default logo (#873a62 on #c04684), lighter when the colour is too dark to
 * see a darker shade on it.
 */
export function logoBirdColor(flower: Rgb): Rgb {
    return luminance(flower) < 0.04 ? mix(flower, WHITE, 0.55) : mix(flower, BLACK, 0.7);
}

/** The css variables for a set of colours */
export function themeVariables(colors: ThemeColors): Record<string, string> {
    const variables: Record<string, string> = {};
    const rgbs = {} as Record<ThemeColorName, Rgb>;
    for (const name of THEME_COLORS) {
        const rgb = parseHex(colors[name]) ?? parseHex(DEFAULT_COLORS[name])!;
        rgbs[name] = rgb;
        variables[`--vbp-${name}`] = toHex(rgb);
        variables[`--vbp-${name}-rgb`] = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
        if (BACKGROUND_COLORS.includes(name)) {
            variables[`--vbp-on-${name}`] = toHex(textColorOn(rgb));
        }
    }
    // The logo (static/logo.svg): the flower, the bird, the flower when hovered
    variables["--vbp-logo-body"] = toHex(rgbs.primary);
    variables["--vbp-logo-base"] = toHex(logoBirdColor(rgbs.primary));
    variables["--vbp-logo-hover-body"] = toHex(rgbs.secondary);
    return variables;
}

/**
 * Grid cell colours from one colour: a light tint via the colour to a dark
 * shade of it, the same ramp the biocache hub makes of a configured
 * map.gridLayers.colour.
 */
export function gridRamp(primary: Rgb): string[] {
    const classes = GRID_STEPS;
    const baseIndex = Math.round((classes - 1) * 0.6);
    const lightestTint = 0.12;
    const darkestShade = 0.6;
    return Array.from({ length: classes }, (_, index) => {
        const channel = (value: number) =>
            index <= baseIndex
                ? 255 - (255 - value) * (lightestTint + ((1 - lightestTint) * index) / baseIndex)
                : value * (1 - (darkestShade * (index - baseIndex)) / (classes - 1 - baseIndex));
        return toHex({ r: channel(primary.r), g: channel(primary.g), b: channel(primary.b) });
    });
}

/**
 * The css variables of the grid cell colours, --vbp-grid-step-<n>: the
 * preset's ramp while its colours are unchanged, else a ramp of the primary
 * colour. The portal maps them on the hub's --biocache-hub-grid-step-<n>;
 * without a theme they are the INBO preset's ramp (defaultVariables).
 */
export function gridVariables(
    colors: ThemeColors,
    mode: ThemeMode,
    preset?: ThemePreset,
): Record<string, string> {
    const ramp =
        preset && sameColors(colors, presetColors(preset, mode))
            ? preset.grid
            : gridRamp(parseHex(colors.primary) ?? parseHex(DEFAULT_COLORS.primary)!);
    return gridStepVariables(ramp);
}

function gridStepVariables(ramp: string[]): Record<string, string> {
    return Object.fromEntries(ramp.map((color, index) => [`--vbp-grid-step-${index}`, color]));
}

export function sameColors(a: ThemeColors, b: ThemeColors): boolean {
    return THEME_COLORS.every(
        (name) => normalizeHex(a[name]) === normalizeHex(b[name]),
    );
}

/**
 * The logo's own colours, used while the theme has its default colours: the
 * "plum" colourway of static/logo.svg, the flower of the "blue" one when
 * hovered. Dark mode gives the flower the dark primary colour.
 */
export const LOGO_DEFAULTS: Record<ThemeMode, Record<"logo-body" | "logo-base" | "logo-hover-body", string>> = {
    light: { "logo-body": "#c04684", "logo-base": "#873a62", "logo-hover-body": "#5b7dbf" },
    dark: {
        "logo-body": PRESETS[0].dark.primary,
        "logo-base": "#873a62",
        "logo-hover-body": "#5b7dbf",
    },
};

/** All css variables of a mode without a stored theme, the page defaults */
export function defaultVariables(mode: ThemeMode): Record<string, string> {
    const variables = { ...themeVariables(defaultColors(mode)) };
    for (const [name, value] of Object.entries(NEUTRAL_COLORS[mode])) {
        variables[`--vbp-${name}`] = value;
    }
    for (const [name, value] of Object.entries(LOGO_DEFAULTS[mode])) {
        variables[`--vbp-${name}`] = value;
    }
    return { ...variables, ...gridStepVariables(PRESETS[0].grid) };
}

function scssMap(values: Record<string, string>, indent = "    "): string {
    const entries = Object.entries(values).map(([k, v]) => `${indent}"${k}": ${v},`);
    return `(\n${entries.join("\n")}\n${indent.slice(4)})`;
}

/**
 * The sass defaults of the portal's styles (vlaams-biodiversiteitsportaal
 * branding, src/portal/vbp-style/variables.scss imports the generated file).
 * `$inbo-default-*` are !default: its theme bridge compiles Bootstrap with
 * other values in their place.
 */
export function themeDefaultsScss(): string {
    const light = defaultVariables("light");
    const dark = defaultVariables("dark");
    const lines = [
        "// Generated from @inbo/vbp-branding/theme (src/theme/tokens.ts), do not edit",
        ...THEME_COLORS.map((name) => `$inbo-default-${name}: ${light[`--vbp-${name}`]} !default;`),
        ...BACKGROUND_COLORS.map(
            (name) => `$inbo-default-on-${name}: ${light[`--vbp-on-${name}`]} !default;`,
        ),
        `$vbp-neutral-colors: (`,
        ...THEME_MODES.map((mode) => `    "${mode}": ${scssMap(NEUTRAL_COLORS[mode], "        ")},`),
        `);`,
        `$vbp-dark-default-colors: ${scssMap(defaultColors("dark"))};`,
        `$vbp-dark-default-on-colors: ${scssMap(
            Object.fromEntries(BACKGROUND_COLORS.map((name) => [name, dark[`--vbp-on-${name}`]])),
        )};`,
        `$vbp-grid-defaults: (${PRESETS[0].grid.join(", ")});`,
        `$vbp-logo-defaults: (`,
        ...THEME_MODES.map((mode) => `    "${mode}": ${scssMap(LOGO_DEFAULTS[mode], "        ")},`),
        `);`,
    ];
    return lines.join("\n") + "\n";
}
