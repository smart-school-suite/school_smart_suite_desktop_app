import { useGetTuitionFeePaidVsUnpaidLevel } from "../../hooks/financialAnalytics/useGetTuitionFeePaidVsUnpaidLevel";
import { formatNumber } from "../../utils/functions";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";

const TITLE = "Tuition Fee Breakdown";

function TuitionFeeLevelBreakDown() {
  const { data: breakdown, isLoading, error } = useGetTuitionFeePaidVsUnpaidLevel(2025);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  const rows = breakdown?.data ?? [];
  return (
    <DashboardPanel title={TITLE} description="Tuition paid and still owed at each level.">
      <div className="border rounded-3 overflow-hidden">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Level</th>
              <th>Level name</th>
              <th>Amount paid</th>
              <th>Amount left</th>
              <th>Payment rate</th>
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
                <td colSpan={6} className="text-iron-500">No tuition data for this year yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardPanel>
  );
}
export default TuitionFeeLevelBreakDown;
