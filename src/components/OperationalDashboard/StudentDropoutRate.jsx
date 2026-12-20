import { useSelector } from "react-redux";
import { formatNumber } from "../../utils/functions";
import GuageChart from "../chartcomponents/GuageChart";
import { DashboardPanel, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import VerticalDashedLine from "../DashedLine/VerticalDashedLine";
import { useDropoutRate } from "../../hooks/dashboard/useDashboardData";
import T from "../../i18n/T";

const TITLE = "School Dropout Rate";

function StudentDropoutRate() {
  const { data: dropoutRate, isLoading, error } = useDropoutRate();
  const darkMode = useSelector((state) => state.theme.darkMode);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  const strong = darkMode ? "text-iron-100" : "text-iron-800";
  const figure = (label, value) => (
    <div className="flex-grow-1 d-flex flex-column align-items-center">
      <span className="font-size-xs text-iron-500"><T ns="dashboard">{label}</T></span>
      <span className={`fw-semibold ${strong}`} style={{ fontSize: "1.5rem" }}>{formatNumber(value ?? 0)}</span>
    </div>
  );
  return (
    <DashboardPanel title={TITLE} description="Share of enrolled students who dropped out.">
      <div className="d-flex flex-column gap-2 h-100">
        <div className="mx-auto w-100" style={{ maxWidth: "22rem" }}>
          <GuageChart value={dropoutRate?.data?.dropout_rate ?? 0} colors={["#58d073", "#ffe60d", "#f57779"]} />
        </div>
        <div className="d-flex flex-row align-items-center mt-auto pt-2 border-top">
          {figure("Dropout", dropoutRate?.data?.student_dropout)}
          <VerticalDashedLine dashed={false} thickness={1} height="2.5rem" color={darkMode ? "var(--iron-800)" : "var(--iron-200)"} />
          {figure("Enrolled", dropoutRate?.data?.enrolled_students)}
        </div>
      </div>
    </DashboardPanel>
  );
}
export default StudentDropoutRate;
