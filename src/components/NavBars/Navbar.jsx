import { Activity, GraduationCap, LayoutDashboard, Search, Wallet } from "lucide-react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import NotificationDropdown from "../Dropdowns/NotificationDropdown";
import { HEAD_ACTION, HEAD_ACTION_SIZE, headActionTone } from "./headAction";
import { useGetSchoolBranchDetails } from "../../hooks/schoolBranch/useGetSchoolBranchDetail";
import { useGetAuthSchoolAdmin } from "../../hooks/schoolAdmin/useGetAuthSchoolAdmin";
import ProfileAvatar, { getAvatarSources, getInitials } from "../Profile/ProfileAvatar";

const TABS = [
  { path: "/", label: "Financial", icon: Wallet },
  { path: "/operational-analysis", label: "Operational", icon: Activity },
  { path: "/academic-analysis", label: "Academic", icon: GraduationCap },
];

/**
 * Dashboard header: the app's page-head bar (flush with the sidebar) with
 * the title and branch, the analysis tabs and the header actions.
 */
function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: schoolBranchDetails, isLoading } = useGetSchoolBranchDetails();
  const userData = useSelector((state) => state.auth.user);
  const { data: authSchoolAdmin } = useGetAuthSchoolAdmin();
  const admin = authSchoolAdmin?.data?.authSchoolAdmin ?? userData?.authSchoolAdmin;
  const darkMode = useSelector((state) => state.theme.darkMode);
  const branch = schoolBranchDetails?.data;
  const branchLine = isLoading ? null : [branch?.abbreviation, branch?.city].filter(Boolean).join(" · ");

  return (
    <div className="page-head page-head--bar">
      <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
        <div className={`${darkMode ? "dark-mode-active" : "light-mode-active"} d-flex justify-content-center align-items-center`}>
          <LayoutDashboard />
        </div>
        <span className="fw-semibold font-size-sm text-nowrap">Dashboard</span>
        {branchLine && (
          <span className="font-size-xs text-iron-500 text-truncate" title={branchLine}>
            {branchLine}
          </span>
        )}
      </div>

      <div
        className={`d-inline-flex gap-1 p-1 rounded-3 border ${darkMode ? "dark-bg" : "bg-white"}`}
        role="tablist"
        aria-label="Dashboard views"
      >
        {TABS.map(({ path, label, icon: TabIcon }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => navigate(path)}
              className={`d-inline-flex align-items-center gap-2 px-2 py-1 rounded-2 font-size-sm text-nowrap transition-all ${
                active
                  ? darkMode
                    ? "dark-mode-active fw-medium"
                    : "bg-primary-50 text-primary-700 fw-medium"
                  : `bg-transparent text-iron-500 ${darkMode ? "hover-bg-iron-900" : "hover-bg-primary-50"} hover-text-primary-600`
              }`}
              style={{ border: `1px solid ${active && !darkMode ? "var(--primary-color-100)" : "transparent"}` }}
            >
              <TabIcon size={14} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="d-flex flex-row align-items-center gap-2">
        <button type="button" className={`${HEAD_ACTION} ${headActionTone(darkMode)} p-0`} style={HEAD_ACTION_SIZE} aria-label="Search">
          <Search size={15} />
        </button>
        <NotificationDropdown />
        <ProfileAvatar
          src={getAvatarSources(admin)}
          initials={getInitials(admin?.first_name, admin?.last_name, admin?.name)}
          size="2rem"
          alt={admin?.name ? `${admin.name}'s profile photo` : ""}
        />
      </div>
    </div>
  );
}
export default Navbar;
