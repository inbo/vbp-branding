import type {
  MantineColorScheme,
  MantineColorSchemeManager,
} from "@mantine/core";
import { loadSettings, STORAGE_KEY } from "./settings";
import type { ModeSetting } from "./tokens";

/** The Mantine colour scheme of a mode setting: "system" follows the device */
export function colorSchemeOf(mode: ModeSetting): MantineColorScheme {
  return mode === "system" ? "auto" : mode;
}

/**
 * Mantine colour scheme manager for the VBP colour theme (settings.ts): the
 * mode comes from the setting made on the portal's profile page, changes made
 * in another tab apply straight away. Pass it with defaultColorScheme="light"
 * to MantineProvider, without ColorSchemeScript (that reads Mantine's own
 * key): the init script (themeInitScript, @inbo/vbp-branding/theme) sets the
 * colour scheme and the colours before the page renders.
 *
 * The mode is chosen on the portal's profile page only: set() and clear()
 * leave the stored setting alone.
 */
export function vbpColorSchemeManager(): MantineColorSchemeManager {
  let listener: ((event: StorageEvent) => void) | undefined;
  return {
    get: (defaultValue) =>
      typeof window === "undefined" ? defaultValue : colorSchemeOf(loadSettings().mode),
    set: () => {},
    subscribe: (onUpdate) => {
      listener = (event) => {
        if (event.key === STORAGE_KEY || event.key === null) {
          onUpdate(colorSchemeOf(loadSettings().mode));
        }
      };
      window.addEventListener("storage", listener);
    },
    unsubscribe: () => {
      if (listener) {
        window.removeEventListener("storage", listener);
      }
    },
    clear: () => {},
  };
}
