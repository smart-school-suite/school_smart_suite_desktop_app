import { formatNumber } from "../../utils/functions";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useTuitionByLevel } from "../../hooks/dashboard/useDashboardData";
import T from "../../i18n/T";

const TITLE = "Tuition Fee Breakdown";

function TuitionFeeLevelBreakDown() {
  const { data: breakdown, isLoading, error } = useTuitionByLevel();
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  const rows = breakdown?.data ?? [];
  return (
    <DashboardPanel title={TITLE} description="Tuition paid and still owed at each level.">
      <div className="rounded-2 overflow-hidden">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>#</th>
              <th><T ns="dashboard">Level</T></th>
              <th><T ns="dashboard">Level name</T></th>
              <th><T ns="dashboard">Amount paid</T></th>
              <th><T ns="dashboard">Amount left</T></th>
              <th><T ns="dashboard">Payment rate</T></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => (
              <tr key={item.level_id}>
                <td>{index + 1}</td>
                <td>{item.level}</td>
                <td>{item.level_name}</td>
                <td>{formatNumber(item.tuition_fee_paid)}</td>
                <td>{formatNumber(item.tuition_fee_unpaid)}</td>
                <td>{item.payment_rate}%</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="text-iron-500"><T ns="dashboard">No tuition data for this year yet.</T></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardPanel>
  );
}
export default TuitionFeeLevelBreakDown;
