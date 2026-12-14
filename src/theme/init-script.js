// The colour theme and mode a user picked on the portal's profile page
// (settings.ts), applied before the page renders: an inline <script> in the
// <head> of every VBP page, see themeInitScript in ../vbp-theme.ts. Plain,
// self-contained ES5: it is not bundled, and runs before anything else.
// Keep the key and format in sync with settings.ts.
(function () {
    var KEY = "vbp-theme";
    var root = document.documentElement;
    var dark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    function stored() {
        try {
            return localStorage.getItem(KEY);
        } catch (e) {
            return null; // Storage disabled
        }
    }
    function apply(value) {
        var mode = "light";
        var variables = null;
        try {
            var theme = JSON.parse(value || "null");
            if (theme && theme.version === 2 && theme.variables) {
                if (theme.mode === "dark" || (theme.mode === "system" && dark && dark.matches)) {
                    mode = "dark";
                }
                variables = theme.variables[mode];
            } else if (theme && theme.version === 1) {
                variables = theme.variables;
            }
        } catch (e) {
            // Unreadable theme, keep the defaults
        }
        root.setAttribute("data-vbp-mode", mode);
        // Bootstrap 5 and Mantine colour modes
        root.setAttribute("data-bs-theme", mode);
        root.setAttribute("data-mantine-color-scheme", mode);
        var style = root.style;
        for (var i = style.length - 1; i >= 0; i--) {
            if (style[i].indexOf("--vbp-") === 0) {
                style.removeProperty(style[i]);
            }
        }
        if (variables) {
            for (var name in variables) {
                if (name.indexOf("--vbp-") === 0) {
                    style.setProperty(name, String(variables[name]));
                }
            }
        }
    }
    apply(stored());
    // Follow changes made in another tab
    window.addEventListener("storage", function (event) {
        if (event.key === KEY || event.key === null) {
            apply(event.newValue);
        }
    });
    // Follow the device when the mode is "system"
    if (dark && dark.addEventListener) {
        dark.addEventListener("change", function () {
            apply(stored());
        });
    }
})();
