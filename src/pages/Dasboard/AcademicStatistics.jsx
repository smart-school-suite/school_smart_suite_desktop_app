import { RefreshCcw } from "lucide-react";
import AcademicCardStats from "../../components/AcademicDashboard/Card";
import SchoolAverageGpa from "../../components/AcademicDashboard/SchoolAverageGpa";
import { DashboardPanel } from "../../components/Dashboard/DashboardPanel";

/** Academic analysis. */
function AcademicStatistics() {
  return (
    <div className="d-flex flex-column gap-2 px-2 pb-2">
      <SchoolAverageGpa />
      <AcademicCardStats />
      <div className="row g-2">
        <div className="col-12 col-xl-6">
          <DashboardPanel title="Resit Success Rate" description="How many resit candidates pass their resit.">
            <div className="d-flex flex-column align-items-center justify-content-center gap-2 text-center text-iron-500 py-4">
              <RefreshCcw size={20} strokeWidth={1.5} aria-hidden="true" />
              <span className="font-size-sm">This chart is coming soon.</span>
            </div>
          </DashboardPanel>
        </div>
      </div>
    </div>
  );
}
export default AcademicStatistics;
