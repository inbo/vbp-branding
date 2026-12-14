// Components
export { Header } from "./components/Header";
export { Footer } from "./components/Footer";
export { IndigenousAcknowledgement } from "./components/IndigenousAcknowledgement";
export { LiteratureCard } from "./components/LiteratureCard";
export {
  ConservationStatus,
  type ConservationStatusKey,
} from "./components/ConservationStatus";

// Icons & logos
export * from "./components/icons";
export * from "./components/logos";

export { theme } from "./theme";
export { mainShades } from "./theme/colours";
export { cssVariablesResolver } from "./theme/cssVariables";
export { vbpColorSchemeManager } from "./theme/vbpTheme";

export { VBPIntlProviderWrapper, useVBPLocale } from "./components/I18n/VBPIntlProvider";
export { defaultMessages } from "./components/I18n";

export {
  VBPAuthProviderWrapper,
  useVBPAuth,
  AUTH_COOKIE_NAME,
  type VBPAuth,
} from "./components/auth/VBPAuthProvider";
