// @vitest-environment happy-dom
import { beforeEach, describe, expect, test, vi } from "vitest";
import { themeInitScript as initScript } from "../vbp-theme";
import {
    applySettings,
    defaultSettings,
    loadSettings,
    resolveMode,
    saveSettings,
    STORAGE_KEY,
    type ThemeSettings,
} from "./settings";
import { PRESETS } from "./tokens";

let deviceDark = false;
const listeners: (() => void)[] = [];

beforeEach(() => {
    localStorage.clear();
    deviceDark = false;
    listeners.length = 0;
    const root = document.documentElement;
    root.removeAttribute("style");
    root.removeAttribute("data-vbp-mode");
    root.removeAttribute("data-bs-theme");
    root.removeAttribute("data-mantine-color-scheme");
    vi.stubGlobal(
        "matchMedia",
        (query: string) =>
            ({
                media: query,
                get matches() {
                    return deviceDark;
                },
                addEventListener: (_: string, listener: () => void) =>
                    listeners.push(listener),
            }) as unknown as MediaQueryList,
    );
});

const sea = PRESETS.find((p) => p.id === "sea")!;
const seaSettings = (mode: ThemeSettings["mode"]): ThemeSettings => ({
    mode,
    light: { preset: "sea", colors: { ...sea.colors } },
    dark: { preset: "sea", colors: { ...sea.dark } },
});

const runInitScript = () => new Function(initScript)();
const root = () => document.documentElement;
const variable = (name: string) => root().style.getPropertyValue(name);

describe("theme settings", () => {
    test("the defaults are not stored", () => {
        saveSettings(defaultSettings());
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(loadSettings()).toEqual(defaultSettings());
    });

    test("dark mode with the default colours is stored", () => {
        saveSettings({ ...defaultSettings(), mode: "dark" });
        expect(loadSettings().mode).toBe("dark");
        expect(root().getAttribute("data-vbp-mode")).toBe("dark");
        expect(root().getAttribute("data-bs-theme")).toBe("dark");
        // The default dark colours come from the stylesheets
        expect(variable("--vbp-primary")).toBe("");
        // and so are the grid overlay colours
        expect(variable("--vbp-grid-step-0")).toBe("");
    });

    test("a preset is stored for both modes", () => {
        saveSettings(seaSettings("light"));
        expect(loadSettings()).toEqual(seaSettings("light"));
        expect(variable("--vbp-primary")).toBe(sea.colors.primary);
        expect(variable("--vbp-grid-step-5")).toBe(sea.grid![5]);
        applySettings({ ...seaSettings("dark") });
        expect(variable("--vbp-primary")).toBe(sea.dark.primary);
    });

    test("system follows the device", () => {
        expect(resolveMode("system")).toBe("light");
        deviceDark = true;
        expect(resolveMode("system")).toBe("dark");
    });

    test("a theme from before the dark mode keeps its colours", () => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ version: 1, preset: "sea", colors: sea.colors, variables: {} }),
        );
        expect(loadSettings()).toEqual({
            ...defaultSettings(),
            light: { preset: "sea", colors: sea.colors },
        });
    });
});

describe("init script", () => {
    test("without a theme the page is light", () => {
        runInitScript();
        expect(root().getAttribute("data-vbp-mode")).toBe("light");
        expect(root().getAttribute("data-bs-theme")).toBe("light");
        expect(root().getAttribute("data-mantine-color-scheme")).toBe("light");
    });

    test("applies the mode and the colours of the mode", () => {
        saveSettings(seaSettings("dark"));
        root().removeAttribute("style");
        root().removeAttribute("data-vbp-mode");
        runInitScript();
        expect(root().getAttribute("data-vbp-mode")).toBe("dark");
        expect(variable("--vbp-primary")).toBe(sea.dark.primary);
        expect(variable("--vbp-on-primary")).toBe("#000000");
    });

    test("follows the device in system mode", () => {
        saveSettings(seaSettings("system"));
        runInitScript();
        expect(root().getAttribute("data-vbp-mode")).toBe("light");
        expect(variable("--vbp-primary")).toBe(sea.colors.primary);

        deviceDark = true;
        listeners.forEach((listener) => listener());
        expect(root().getAttribute("data-vbp-mode")).toBe("dark");
        expect(variable("--vbp-primary")).toBe(sea.dark.primary);
    });

    test("keeps a theme from before the dark mode", () => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ version: 1, variables: { "--vbp-primary": "#00639a" } }),
        );
        runInitScript();
        expect(root().getAttribute("data-vbp-mode")).toBe("light");
        expect(variable("--vbp-primary")).toBe("#00639a");
    });
});
