import { useTranslation } from "react-i18next";
import i18n from "./index";

export function tr(text, options) {
  return i18n.t(text, { ns: "pages", keySeparator: false, ...options });
}

export default function T({ children, ns = "pages", values }) {
  const { t } = useTranslation(ns);
  if (typeof children !== "string") return children ?? null;
  return t(children, { keySeparator: false, ...values });
}

export function td(text, values) {
  return i18n.t(text, { ns: "dashboard", keySeparator: false, ...values });
}
