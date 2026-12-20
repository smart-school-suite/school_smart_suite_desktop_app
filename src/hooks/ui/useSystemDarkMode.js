import { useEffect, useState } from "react";
import { prefersDarkScheme } from "../../utils/theme/themeSchedule";

export default function useSystemDarkMode() {
  const [systemDark, setSystemDark] = useState(prefersDarkScheme);

  useEffect(() => {
    const query = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!query) return undefined;
    const update = (event) => setSystemDark(event.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return systemDark;
}
