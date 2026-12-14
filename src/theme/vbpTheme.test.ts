// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import colours from "./colours";
import { cssVariablesResolver, darkGreys, shades } from "./cssVariables";
import { STORAGE_KEY } from "./settings";
import { DEFAULT_COLORS, NEUTRAL_COLORS, PRESETS } from "./tokens";
import { vbpColorSchemeManager } from "./vbpTheme";

const stored = (mode: string) =>
  JSON.stringify({ version: 2, mode, light: {}, dark: {}, variables: { light: {}, dark: {} } });

afterEach(() => localStorage.clear());

describe("shades", () => {
  it("make the default colour shade 6 of the Mantine colour", () => {
    expect(colours["vbp-primary"][6]).toBe(DEFAULT_COLORS.primary);
    expect(colours["vbp-secondary"][6]).toBe(DEFAULT_COLORS.secondary);
    expect(shades("#356196")[0]).toBe("#e2e8f0");
  });
});

describe("cssVariablesResolver", () => {
  const { light, dark } = cssVariablesResolver({} as never);

  it("sets the default theme of each mode", () => {
    expect(light["--vbp-link"]).toBe(DEFAULT_COLORS.link);
    expect(light["--vbp-body-color"]).toBe(NEUTRAL_COLORS.light["body-color"]);
    expect(dark["--vbp-link"]).toBe(PRESETS[0].dark.link);
    expect(dark["--vbp-on-primary"]).toBe("#000000");
  });

  it("derives Mantine's colours from the theme variables", () => {
    for (const mode of [light, dark]) {
      expect(mode["--mantine-color-vbp-primary-6"]).toBe("var(--vbp-primary)");
      expect(mode["--mantine-color-vbp-primary-0"]).toBe(
        "color-mix(in srgb, var(--vbp-primary) 14.2857%, #fff)",
      );
      expect(mode["--mantine-color-text"]).toBe("var(--vbp-body-color)");
      expect(mode["--mantine-primary-color-contrast"]).toBe("var(--vbp-on-primary)");
    }
    expect(dark["--mantine-color-vbp-primary-filled-hover"]).toBe(
      "var(--mantine-color-vbp-primary-5)",
    );
  });

  it("uses the dark neutral colours as Mantine's dark greys, in dark mode only", () => {
    const greys = darkGreys();
    expect(greys).toHaveLength(10);
    expect(greys[0]).toBe(NEUTRAL_COLORS.dark["body-color"]);
    expect(greys[7]).toBe(NEUTRAL_COLORS.dark["body-bg"]);
    expect(dark["--mantine-color-dark-7"]).toBe(NEUTRAL_COLORS.dark["body-bg"]);
    expect(light["--mantine-color-dark-7"]).toBeUndefined();
  });
});

describe("vbpColorSchemeManager", () => {
  it("maps the portal mode to a Mantine colour scheme", () => {
    const manager = vbpColorSchemeManager();
    expect(manager.get("light")).toBe("light");
    localStorage.setItem(STORAGE_KEY, stored("system"));
    expect(manager.get("light")).toBe("auto");
    localStorage.setItem(STORAGE_KEY, stored("dark"));
    expect(manager.get("light")).toBe("dark");
  });

  it("follows changes made in another tab, and never writes the setting", () => {
    const manager = vbpColorSchemeManager();
    const onUpdate = vi.fn();
    manager.subscribe(onUpdate);
    localStorage.setItem(STORAGE_KEY, stored("dark"));
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    expect(onUpdate).toHaveBeenCalledWith("dark");
    manager.set("light");
    manager.clear();
    manager.unsubscribe();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(stored("dark"));
  });
});
