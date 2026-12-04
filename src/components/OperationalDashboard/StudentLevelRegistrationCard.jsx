import { useGetStudentLevelRegistration } from "../../hooks/operationalAnalytics/useGetStudentLevelRegistration";
import BarChart from "../chartcomponents/barChart";
import { CHART_HEIGHT, DashboardPanel, LegendDot, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";

const TITLE = "Student Registrations By Level";

function StudentRegistrationLevelCard() {
  const { data: registration, isLoading, error } = useGetStudentLevelRegistration(2025);
  if (isLoading) return <PanelSkeleton />;
  if (error) return <PanelError title={TITLE} />;
  return (
    <DashboardPanel
      title={TITLE}
      description="How many students registered at each level."
      aside={<LegendDot color="#38bff8" label="Registered students" />}
    >
      <div style={{ height: CHART_HEIGHT }}>
        <BarChart
          height="100%"
          config={{
            backgroundColor: "#bae7fd",
            borderColor: "#38bff8",
            labels: registration?.data?.map((item) => item.level) || [],
            data: registration?.data?.map((item) => item.registered_students) || [],
          }}
        />
      </div>
    </DashboardPanel>
  );
}
export default StudentRegistrationLevelCard;
