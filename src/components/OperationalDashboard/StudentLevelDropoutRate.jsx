import { formatNumber } from "../../utils/functions";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useDropoutByLevel } from "../../hooks/dashboard/useDashboardData";
import T from "../../i18n/T";

const TITLE = "Dropout By Level";

function StudentLevelDropoutRate() {
  const { data: dropoutRate, isLoading, error } = useDropoutByLevel();
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  const rows = dropoutRate?.data ?? [];
  return (
    <DashboardPanel title={TITLE} description="Enrollment and dropouts at each level.">
      <div className="rounded-2 overflow-hidden">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>#</th>
              <th><T ns="dashboard">Level</T></th>
              <th><T ns="dashboard">Enrollment</T></th>
              <th><T ns="dashboard">Dropout</T></th>
              <th><T ns="dashboard">Rate</T></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => (
              <tr key={item.level_id}>
                <td>{index + 1}</td>
                <td>{item.level_number}</td>
                <td>{formatNumber(item.total_enrollment)}</td>
                <td>{formatNumber(item.total_dropout)}</td>
                <td>{item.dropout_rate}%</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="text-iron-500"><T ns="dashboard">No dropout data for this year yet.</T></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardPanel>
  );
}
export default StudentLevelDropoutRate;
