import OperationalDashboardCard from "../../components/OperationalDashboard/Card";
import StudentDropoutRate from "../../components/OperationalDashboard/StudentDropoutRate";
import StudentLevelDropoutRate from "../../components/OperationalDashboard/StudentLevelDropoutRate";
import StudentRegistrationLevelCard from "../../components/OperationalDashboard/StudentLevelRegistrationCard";
import StudentRegistrationCard from "../../components/OperationalDashboard/StudentRegistrationCard";

/** Operational analysis. */
function OperationalStatistics() {
  return (
    <div className="d-flex flex-column gap-2 px-2 pb-2">
      <OperationalDashboardCard />
      <div className="row g-2">
        <div className="col-12 col-xl-5"><StudentRegistrationCard /></div>
        <div className="col-12 col-xl-7"><StudentRegistrationLevelCard /></div>
      </div>
      <div className="row g-2">
        <div className="col-12 col-xl-7"><StudentLevelDropoutRate /></div>
        <div className="col-12 col-xl-5"><StudentDropoutRate /></div>
      </div>
    </div>
  );
}
export default OperationalStatistics;
