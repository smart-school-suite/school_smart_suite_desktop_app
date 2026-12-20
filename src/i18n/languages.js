export const LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English", greeting: "Good morning", region: "en-GB" },
  { code: "fr", label: "French", nativeLabel: "Français", greeting: "Bonjour", region: "fr-FR" },
];

export const DEFAULT_LANGUAGE = "en";

export function getLanguage(code) {
  return LANGUAGES.find((language) => language.code === code) ?? LANGUAGES[0];
}
