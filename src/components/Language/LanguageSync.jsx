import dayjs from "dayjs";
import "dayjs/locale/fr";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import i18n from "../../i18n";

export default function LanguageSync() {
  const language = useSelector((state) => state.language?.language ?? "en");

  useEffect(() => {
    if (i18n.language !== language) i18n.changeLanguage(language);
    document.documentElement.setAttribute("lang", language);
    dayjs.locale(language);
  }, [language]);

  return null;
}
