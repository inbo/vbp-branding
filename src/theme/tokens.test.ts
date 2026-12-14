import * as sass from "sass-embedded";
import { describe, expect, test } from "vitest";
import {
    BACKGROUND_COLORS,
    contrastRatio,
    DEFAULT_COLORS,
    defaultVariables,
    logoBirdColor,
    MIN_CONTRAST,
    MIN_CONTRAST_LARGE,
    NEUTRAL_COLORS,
    pageBackgrounds,
    parseHex,
    PRESETS,
    presetColors,
    textColorOn,
    THEME_MODES,
    themeDefaultsScss,
    themeVariables,
} from "./tokens";

describe("presets", () => {
    const modesOfPresets = PRESETS.flatMap((preset) =>
        THEME_MODES.map((mode) => ({ id: preset.id, mode, colors: presetColors(preset, mode) })),
    );
    test.each(modesOfPresets)("preset $id has readable text in $mode mode", ({ mode, colors }) => {
        const backgrounds = pageBackgrounds(mode).map((hex) => parseHex(hex)!);
        for (const name of BACKGROUND_COLORS) {
            const color = parseHex(colors[name])!;
            expect(contrastRatio(color, textColorOn(color)), `text on ${name}`).toBeGreaterThanOrEqual(
                MIN_CONTRAST,
            );
            for (const background of backgrounds) {
                expect(contrastRatio(color, background), `${name} on the page`).toBeGreaterThanOrEqual(
                    MIN_CONTRAST_LARGE,
                );
            }
        }
        for (const name of ["link", "link-hover"] as const) {
            for (const background of backgrounds) {
                expect(
                    contrastRatio(parseHex(colors[name])!, background),
                    `${name} on the page`,
                ).toBeGreaterThanOrEqual(MIN_CONTRAST);
            }
        }
    });

    test("preset ids are unique", () => {
        const ids = PRESETS.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(PRESETS[0].colors).toBe(DEFAULT_COLORS);
    });

    test.each(THEME_MODES)("text is readable on the %s neutral colours", (mode) => {
        const neutrals = NEUTRAL_COLORS[mode];
        for (const background of pageBackgrounds(mode)) {
            expect(
                contrastRatio(parseHex(neutrals["body-color"])!, parseHex(background)!),
            ).toBeGreaterThanOrEqual(MIN_CONTRAST);
        }
        if (mode === "dark") {
            // In light mode it is Bootstrap 3's own @text-muted (4.48:1 on white)
            for (const background of [neutrals["body-bg"], neutrals.surface]) {
                expect(
                    contrastRatio(parseHex(neutrals.muted)!, parseHex(background)!),
                ).toBeGreaterThanOrEqual(MIN_CONTRAST);
            }
        }
    });
});

describe("defaults", () => {
    test("white text on the light defaults, black on the dark ones", () => {
        expect(defaultVariables("light")["--vbp-on-primary"]).toBe("#ffffff");
        expect(defaultVariables("light")["--vbp-on-secondary"]).toBe("#ffffff");
        expect(defaultVariables("dark")["--vbp-on-primary"]).toBe("#000000");
        expect(defaultVariables("dark")["--vbp-on-secondary"]).toBe("#000000");
    });

    test("every mode sets the same variables, with the logo's own colours", () => {
        expect(Object.keys(defaultVariables("dark")).sort()).toEqual(
            Object.keys(defaultVariables("light")).sort(),
        );
        expect(defaultVariables("light")["--vbp-logo-body"]).toBe("#c04684");
        expect(defaultVariables("light")["--vbp-body-color"]).toBe("#333333");
        expect(defaultVariables("dark")["--vbp-link"]).toBe("#ec8fbd");
    });

    test("the sass defaults compile, with the default colours", () => {
        const css = sass.compileString(
            `${themeDefaultsScss()}
            @use "sass:map";
            a {
                primary: $inbo-default-primary;
                link-hover: $inbo-default-link-hover;
                muted-dark: map.get($vbp-neutral-colors, "dark", "muted");
                dark-link: map.get($vbp-dark-default-colors, "link");
                dark-on-primary: map.get($vbp-dark-default-on-colors, "primary");
                logo: map.get($vbp-logo-defaults, "light", "logo-body");
            }`,
        ).css;
        expect(css).toContain(`primary: ${DEFAULT_COLORS.primary}`);
        expect(css).toContain(`link-hover: ${DEFAULT_COLORS["link-hover"]}`);
        expect(css).toContain(`muted-dark: ${NEUTRAL_COLORS.dark.muted}`);
        expect(css).toContain(`dark-link: ${PRESETS[0].dark.link}`);
        expect(css).toContain("dark-on-primary: #000000");
        expect(css).toContain("logo: #c04684");
    });

    test("the sass defaults give way to other values", () => {
        const css = sass.compileString(
            `$inbo-default-primary: red;\n${themeDefaultsScss()}\na { b: $inbo-default-primary; }`,
        ).css;
        expect(css).toContain("b: red");
    });
});

describe("logo", () => {
    test("a theme sets the logo colours", () => {
        const variables = themeVariables(PRESETS.find((p) => p.id === "forest")!.colors);
        expect(variables["--vbp-logo-body"]).toBe("#2e7d32");
        expect(variables["--vbp-logo-hover-body"]).toBe("#5d4037");
        expect(variables["--vbp-logo-base"]).not.toBe(variables["--vbp-logo-body"]);
    });

    test("the bird stands out on a very dark flower", () => {
        const black = { r: 0, g: 0, b: 0 };
        expect(contrastRatio(logoBirdColor(black), black)).toBeGreaterThan(MIN_CONTRAST_LARGE);
    });
});
