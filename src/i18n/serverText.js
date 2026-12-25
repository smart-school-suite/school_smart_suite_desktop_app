import i18n from "./index";

const SERVER_NS = "server";
const FIELD_NS = "serverFields";
const patternCache = new Map();

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const patternsFor = (language) => {
  if (patternCache.has(language)) return patternCache.get(language);
  const bundle = i18n.getResourceBundle(language, SERVER_NS) ?? {};
  const patterns = Object.keys(bundle)
    .filter((key) => key.includes("{{"))
    .map((key) => {
      const names = [];
      const source = key
        .split(/(\{\{\w+\}\})/)
        .map((part) => {
          const match = part.match(/^\{\{(\w+)\}\}$/);
          if (!match) return escapeRegExp(part);
          names.push(match[1]);
          return "(.+?)";
        })
        .join("");
      return { key, names, regex: new RegExp(`^${source}$`, "s") };
    })
    .sort((a, b) => b.key.length - a.key.length);
  patternCache.set(language, patterns);
  return patterns;
};

const lookup = (text, language) =>
  i18n.t(text, { ns: [SERVER_NS, "pages"], keySeparator: false, lng: language });

const fieldLabel = (name, language) =>
  i18n.exists(name, { ns: FIELD_NS, keySeparator: false, lng: language })
    ? i18n.t(name, { ns: FIELD_NS, keySeparator: false, lng: language })
    : null;

export function translateField(name) {
  if (typeof name !== "string" || !/^[\w *]+(\.[\w *]+)*$/.test(name.trim())) return null;
  const language = i18n.language;
  const parts = name.trim().split(".");
  const last = parts[parts.length - 1];
  const spaced = last.replace(/_/g, " ");
  const found = fieldLabel(last, language) ?? fieldLabel(spaced, language) ?? fieldLabel(spaced.toLowerCase(), language);
  if (!found) return null;
  const label = /^[A-Z]/.test(last) ? found.charAt(0).toUpperCase() + found.slice(1) : found;
  const index = [...parts].reverse().find((part) => /^\d+$/.test(part));
  if (index === undefined) return label;
  return i18n.t("{{field}} (row {{row}})", {
    ns: "pages",
    keySeparator: false,
    lng: language,
    field: label,
    row: Number(index) + 1,
  });
}

const translateValue = (value) => {
  const language = i18n.language;
  if (typeof value === "string" && i18n.exists(value.trim(), { ns: [SERVER_NS, "pages"], keySeparator: false, lng: language })) {
    return lookup(value.trim(), language);
  }
  const field = translateField(value);
  if (field) return field;
  if (typeof value === "string" && value.includes(", ")) {
    const parts = value.split(", ");
    const translated = parts.map(translateServer);
    if (translated.some((part, index) => part !== parts[index])) return translated.join(", ");
  }
  return translateServer(value);
};

export function translateServer(text) {
  if (typeof text !== "string" || !text.trim()) return text;
  const language = i18n.language;
  if (!i18n.hasResourceBundle(language, SERVER_NS)) return lookup(text, language);
  const trimmed = text.trim();
  if (i18n.exists(trimmed, { ns: [SERVER_NS, "pages"], keySeparator: false, lng: language })) {
    return lookup(trimmed, language);
  }
  for (const { key, names, regex } of patternsFor(language)) {
    const match = trimmed.match(regex);
    if (!match) continue;
    const values = Object.fromEntries(
      names.map((name, index) => [name, translateValue(match[index + 1])]),
    );
    return i18n.t(key, { ns: SERVER_NS, keySeparator: false, lng: language, ...values });
  }
  return text;
}

const titleCase = (value) => value.replace(/\b\w/g, (letter) => letter.toUpperCase());

export function translateName(value) {
  if (typeof value !== "string" || !value.trim()) return value;
  const language = i18n.language;
  const trimmed = value.trim();
  const candidate = [trimmed, trimmed.toLowerCase(), titleCase(trimmed.toLowerCase())].find((text) =>
    i18n.exists(text, { ns: [SERVER_NS, "pages"], keySeparator: false, lng: language }),
  );
  return candidate ? lookup(candidate, language) : value;
}

export const translateServerError = (error) =>
  error
    ? {
        ...error,
        title: translateServer(error.title),
        messages: error.messages?.map(translateServer),
      }
    : error;
