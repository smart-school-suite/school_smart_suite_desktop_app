import { useSelector } from "react-redux";
import { formatNumber } from "../../utils/functions";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useStudentRegistration } from "../../hooks/dashboard/useDashboardData";
import T from "../../i18n/T";

const TITLE = "Academic Enrollment";

/** Registered students this year, with the per-gender totals the API returns. */
function StudentRegistrationCard() {
  const { data: registration, isLoading, error } = useStudentRegistration();
  const darkMode = useSelector((state) => state.theme.darkMode);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  const breakdown = registration?.data?.breakdown ?? [];
  const strong = darkMode ? "text-iron-100" : "text-iron-800";
  return (
    <DashboardPanel title={TITLE} description="Students registered this academic year.">
      <div className="d-flex flex-column gap-2 h-100">
        <div className="d-flex flex-column px-1">
          <span className="font-size-xs text-iron-500"><T ns="dashboard">Total students</T></span>
          <span className={`fw-semibold ${strong}`} style={{ fontSize: "2.25rem", lineHeight: 1.1 }}>
            {formatNumber(registration?.data?.total_registered_students ?? 0)}
          </span>
        </div>
        {breakdown.length > 0 && (
          <div className="row g-2 mt-auto">
            {breakdown.map((item) => (
              <div key={item.gender_id} className="col-6">
                <div className={`h-100 d-flex flex-column p-2 rounded-2 ${darkMode ? "bg-iron-900" : "bg-iron-50"}`}>
                  <span className="font-size-xs text-iron-500 text-capitalize">{item.gender}</span>
                  <span className={`fw-semibold ${strong}`} style={{ fontSize: "1.25rem" }}>{formatNumber(item.total ?? 0)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardPanel>
  );
}
export default StudentRegistrationCard;
