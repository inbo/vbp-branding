import {
    defaultColors,
    MODE_SETTINGS,
    normalizeHex,
    PRESETS,
    sameColors,
    THEME_COLORS,
    THEME_MODES,
    themeVariables,
    gridVariables,
    type ModeSetting,
    type ThemeColors,
    type ThemeMode,
} from "./tokens";

/**
 * The colour theme chosen by the user, kept in the browser (localStorage).
 * All VBP pages share the origin, so the choice applies to every service.
 *
 * A theme is a mode setting (light, dark or the mode of the device) and the
 * colours of each mode. The css variables of both modes are stored along with
 * the colours, so the init script (init-script.js) only has to pick the mode
 * and set them, before the page renders. Keep the key and format in sync with
 * that script.
 */
export const STORAGE_KEY = "vbp-theme";
const VERSION = 2;

export interface ModeColors {
    /** Id of the preset the colours come from, null when edited */
    preset: string | null;
    colors: ThemeColors;
}

export interface ThemeSettings {
    mode: ModeSetting;
    light: ModeColors;
    dark: ModeColors;
}

interface StoredTheme extends ThemeSettings {
    version: typeof VERSION;
    /** Per mode, empty for the default colours (set by the stylesheets) */
    variables: Record<ThemeMode, Record<string, string>>;
}

export function defaultModeColors(mode: ThemeMode): ModeColors {
    return { preset: PRESETS[0].id, colors: { ...defaultColors(mode) } };
}

export function defaultSettings(): ThemeSettings {
    return {
        mode: "light",
        light: defaultModeColors("light"),
        dark: defaultModeColors("dark"),
    };
}

function readModeColors(value: unknown, mode: ThemeMode): ModeColors {
    const stored = (value ?? {}) as {
        preset?: unknown;
        colors?: Record<string, unknown>;
    };
    if (typeof stored.colors !== "object" || stored.colors === null) {
        return defaultModeColors(mode);
    }
    const defaults = defaultColors(mode);
    const colors = Object.fromEntries(
        THEME_COLORS.map((name) => [
            name,
            normalizeHex(String(stored.colors![name])) ?? defaults[name],
        ]),
    ) as ThemeColors;
    const preset = PRESETS.find((p) => p.id === stored.preset);
    return { preset: preset ? preset.id : null, colors };
}

/** The stored settings, the defaults when there are none */
export function loadSettings(): ThemeSettings {
    let stored: Record<string, unknown> | null = null;
    try {
        stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    } catch {
        // Storage disabled or unreadable theme
    }
    if (stored?.version === 1) {
        // Light colours only, from before the dark mode
        return { ...defaultSettings(), light: readModeColors(stored, "light") };
    }
    if (stored?.version !== VERSION) {
        return defaultSettings();
    }
    return {
        mode: MODE_SETTINGS.includes(stored.mode as ModeSetting)
            ? (stored.mode as ModeSetting)
            : "light",
        light: readModeColors(stored.light, "light"),
        dark: readModeColors(stored.dark, "dark"),
    };
}

function hasDefaultColors(settings: ThemeSettings, mode: ThemeMode): boolean {
    return sameColors(settings[mode].colors, defaultColors(mode));
}

/** The css variables a mode sets on the page, none for the default colours */
export function modeVariables(
    settings: ThemeSettings,
    mode: ThemeMode,
): Record<string, string> {
    if (hasDefaultColors(settings, mode)) {
        return {};
    }
    const { colors, preset } = settings[mode];
    return {
        ...themeVariables(colors),
        ...gridVariables(colors, mode, PRESETS.find((p) => p.id === preset)),
    };
}

export function isDefault(settings: ThemeSettings): boolean {
    return (
        settings.mode === "light" &&
        THEME_MODES.every((mode) => hasDefaultColors(settings, mode))
    );
}

/** Stores and applies the settings, the defaults are stored as no theme */
export function saveSettings(settings: ThemeSettings): void {
    try {
        if (isDefault(settings)) {
            localStorage.removeItem(STORAGE_KEY);
        } else {
            const theme: StoredTheme = {
                version: VERSION,
                ...settings,
                variables: {
                    light: modeVariables(settings, "light"),
                    dark: modeVariables(settings, "dark"),
                },
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
        }
    } catch {
        // Storage disabled or full: the theme only applies to this page
    }
    applySettings(settings);
}

export function clearSettings(): void {
    saveSettings(defaultSettings());
}

function darkQuery(): MediaQueryList | undefined {
    return typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : undefined;
}

/** The mode a setting comes down to on this device */
export function resolveMode(setting: ModeSetting): ThemeMode {
    if (setting === "system") {
        return darkQuery()?.matches ? "dark" : "light";
    }
    return setting;
}

/** Calls back when the mode of the device changes */
export function onSystemModeChange(callback: () => void): void {
    darkQuery()?.addEventListener?.("change", callback);
}

/** Same as init-script.js, for changes made on the page */
export function applySettings(settings: ThemeSettings): void {
    const mode = resolveMode(settings.mode);
    const root = document.documentElement;
    root.setAttribute("data-vbp-mode", mode);
    // Bootstrap 5 and Mantine colour modes
    root.setAttribute("data-bs-theme", mode);
    root.setAttribute("data-mantine-color-scheme", mode);
    const style = root.style;
    for (let i = style.length - 1; i >= 0; i--) {
        if (style[i].startsWith("--vbp-")) {
            style.removeProperty(style[i]);
        }
    }
    for (const [name, value] of Object.entries(modeVariables(settings, mode))) {
        style.setProperty(name, value);
    }
}
