import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import useNow from "../../hooks/ui/useNow";
import useSystemDarkMode from "../../hooks/ui/useSystemDarkMode";
import { applyDarkMode } from "../../Slices/Asynslices/ThemeSlice";
import { resolveDarkMode } from "../../utils/theme/themeSchedule";

export default function ThemeSync() {
  const theme = useSelector((state) => state.theme);
  const dispatch = useDispatch();
  const { t } = useTranslation("settings");
  const now = useNow(30000);
  const systemDark = useSystemDarkMode();
  const lastSource = useRef(null);

  const targetDark = resolveDarkMode(theme, now, systemDark);
  const source = theme.syncWithTime ? "schedule" : theme.mode;

  useEffect(() => {
    if (targetDark === theme.darkMode) {
      lastSource.current = source;
      return;
    }
    const automatic = lastSource.current === source && (source === "schedule" || source === "system");
    dispatch(applyDarkMode(targetDark));
    if (automatic && theme.notifyOnAutoSwitch) {
      const message =
        source === "schedule"
          ? t(targetDark ? "display.toastScheduleDark" : "display.toastScheduleLight")
          : t("display.toastSystem", { theme: t(targetDark ? "display.status.dark" : "display.status.light") });
      toast(message, {
        icon: targetDark ? "🌙" : "☀️",
      });
    }
    lastSource.current = source;
  }, [targetDark, theme.darkMode, source, theme.notifyOnAutoSwitch, dispatch, t]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-bs-theme", theme.darkMode ? "dark" : "light");
    return () => root.removeAttribute("data-bs-theme");
  }, [theme.darkMode]);

  return null;
}
