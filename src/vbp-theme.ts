/**
 * React-free entry (@inbo/vbp-branding/theme): the VBP colour theme, for the
 * portal's build and pages and for any other front end. See
 * src/theme/tokens.ts (the colours), src/theme/settings.ts (the user's choice)
 * and src/theme/init-script.js (applying it before the page renders).
 */
import initScript from "./theme/init-script.js?raw";

export * from "./theme/tokens";
export * from "./theme/settings";

/** The init script, to inline in the <head> of every page before the styles */
export const themeInitScript: string = initScript;

/** The init script as a <script> element */
export const themeInitHtml = `<!-- Colour theme and mode, see @inbo/vbp-branding/theme -->
<script>
${initScript}</script>`;
