import { useGetStudentDropoutRateLevel } from "../../hooks/operationalAnalytics/useGetStudentDropoutRateLevel";
import { formatNumber } from "../../utils/functions";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";

const TITLE = "Dropout By Level";

function StudentLevelDropoutRate() {
  const { data: dropoutRate, isLoading, error } = useGetStudentDropoutRateLevel(2025);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  const rows = dropoutRate?.data ?? [];
  return (
    <DashboardPanel title={TITLE} description="Enrollment and dropouts at each level.">
      <div className="border rounded-3 overflow-hidden">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Level</th>
              <th>Enrollment</th>
              <th>Dropout</th>
              <th>Rate</th>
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
                <td colSpan={5} className="text-iron-500">No dropout data for this year yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardPanel>
  );
}
export default StudentLevelDropoutRate;
