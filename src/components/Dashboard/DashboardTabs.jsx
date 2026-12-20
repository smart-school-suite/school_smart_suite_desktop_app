import { Activity, GraduationCap, Wallet } from "lucide-react";
import { Fragment } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import VerticalDashedLine from "../DashedLine/VerticalDashedLine";
import T, { td } from "../../i18n/T";

export const DASHBOARD_TABS = [
  { path: "/", label: "Financial", icon: Wallet },
  { path: "/operational-analysis", label: "Operational", icon: Activity },
  { path: "/academic-analysis", label: "Academic", icon: GraduationCap },
];

/**
 * Financial / Operational / Academic switcher at the top of the dashboard
 * pages, with small vertical dividers between tabs. The selected tab is an
 * Iron grey on the white track. A divider next to the
 * selected tab is hidden, like a browser's tab strip.
 */
export default function DashboardTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const activeIndex = DASHBOARD_TABS.findIndex((tab) => tab.path === location.pathname);

  return (
    <div
      className={`d-inline-flex align-items-center gap-1 p-1 rounded-3 border align-self-start ${darkMode ? "dark-bg" : "bg-iron-50"}`}
      role="tablist"
      aria-label={td("Dashboard views")}
    >
      {DASHBOARD_TABS.map(({ path, label, icon: TabIcon }, index) => {
        const active = index === activeIndex;
        const showDivider = index > 0 && index !== activeIndex && index - 1 !== activeIndex;
        return (
          <Fragment key={path}>
            {index > 0 && (
              <span aria-hidden="true" className="d-inline-flex" style={{ visibility: showDivider ? "visible" : "hidden" }}>
                <VerticalDashedLine
                  dashed={false}
                  thickness={1}
                  height="1rem"
                  color={darkMode ? "var(--iron-800)" : "var(--iron-200)"}
                />
              </span>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => navigate(path)}
              className={`d-inline-flex align-items-center gap-2 px-2 py-1 rounded-2 font-size-sm text-nowrap transition-all ${
                active
                  ? darkMode
                    ? "dark-mode-active fw-medium"
                    : "bg-white text-iron-800 fw-medium"
                  : `bg-transparent text-iron-500 ${darkMode ? "hover-bg-iron-900 hover-text-iron-100" : "hover-bg-iron-50 hover-text-iron-800"}`
              }`}
              style={{ border: `1px solid ${active && !darkMode ? "var(--iron-200)" : "transparent"}` }}
            >
              <TabIcon size={14} aria-hidden="true" />
              <T ns="dashboard">{label}</T>
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
