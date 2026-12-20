import { useCallback } from "react";
import { useSelector } from "react-redux";
import { formatTime } from "../utils/theme/themeSchedule";
import { getLanguage } from "./languages";

export function hour12For(timeFormat) {
  if (timeFormat === "h12") return true;
  if (timeFormat === "h24") return false;
  return undefined;
}

export default function useLocaleFormat() {
  const language = useSelector((state) => state.language?.language ?? "en");
  const timeFormat = useSelector((state) => state.language?.timeFormat ?? "auto");
  const locale = getLanguage(language).region;
  const hour12 = hour12For(timeFormat);

  const time = useCallback((value) => formatTime(value, { locale, hour12 }), [locale, hour12]);

  const date = useCallback(
    (value, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
      new Intl.DateTimeFormat(locale, options).format(value),
    [locale],
  );

  const clock = useCallback(
    (value) => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12 }).format(value),
    [locale, hour12],
  );

  return { locale, language, timeFormat, time, date, clock };
}
