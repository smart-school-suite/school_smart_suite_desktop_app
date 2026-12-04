import { useGetCardStats } from "../../hooks/operationalAnalytics/useGetCardStats";
import { DepartmentIcon, HallIcon, SpecialtyIcon } from "../../icons/Icons";
import { StatCards } from "../Dashboard/DashboardPanel";

function OperationalDashboardCard() {
  const { data: cardStats, isLoading, error } = useGetCardStats();
  return (
    <StatCards
      isLoading={isLoading}
      error={error}
      items={[
        { label: "Total Departments", value: cardStats?.data?.total_department, icon: <DepartmentIcon /> },
        { label: "Total Specialties", value: cardStats?.data?.total_specialty, icon: <SpecialtyIcon /> },
        { label: "Total Halls", value: cardStats?.data?.total_hall, icon: <HallIcon /> },
      ]}
    />
  );
}
export default OperationalDashboardCard;
