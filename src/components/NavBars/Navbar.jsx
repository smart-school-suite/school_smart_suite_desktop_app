import { LayoutDashboard, Search } from "lucide-react";
import { useSelector } from "react-redux";
import NotificationDropdown from "../Dropdowns/NotificationDropdown";
import { HEAD_ACTION, HEAD_ACTION_SIZE, headActionTone } from "./headAction";
import { useGetSchoolBranchDetails } from "../../hooks/schoolBranch/useGetSchoolBranchDetail";
import { useGetAuthSchoolAdmin } from "../../hooks/schoolAdmin/useGetAuthSchoolAdmin";
import ProfileAvatar, { getAvatarSources, getInitials } from "../Profile/ProfileAvatar";

/**
 * Dashboard header: the app's page-head bar (flush with the sidebar) with
 * the title and branch and the header actions. The analysis tabs sit on the
 * page (DashboardTabs).
 */
function Navbar() {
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
