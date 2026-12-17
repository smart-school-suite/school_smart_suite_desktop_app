import { useEffect } from "react";
import { useSelector } from "react-redux";

/*
 * Mirrors the dark mode setting onto <html data-bs-theme>, so Bootstrap and
 * the app's own styles (see "Dark theme" in global.css) follow it without
 * every component reading the setting.
 */
export default function ThemeSync() {
  const darkMode = useSelector((state) => state.theme.darkMode);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-bs-theme", darkMode ? "dark" : "light");
    return () => root.removeAttribute("data-bs-theme");
  }, [darkMode]);

  return null;
}
