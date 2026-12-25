import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LANGUAGE } from "./languages";
import en from "./locales/en";
import fr from "./locales/fr";

i18n.use(initReactI18next).init({
  resources: { en, fr },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: "common",
  ns: ["common", "nav", "settings", "pages", "dashboard", "server", "serverFields"],
  interpolation: { escapeValue: false },
  returnEmptyString: false,
  nsSeparator: false,
});

export default i18n;
