import { useGetCardStats } from "../../hooks/academicAnalytics/useGetCardStats";
import { RepeatIcon } from "../../icons/ActionIcons";
import { ExamCandidateIcon, ExamIcon } from "../../icons/Icons";
import { StatCards } from "../Dashboard/DashboardPanel";

function AcademicCardStats() {
  const { data: cardStats, isLoading, error } = useGetCardStats(2026);
  return (
    <StatCards
      isLoading={isLoading}
      error={error}
      items={[
        { label: "Total Evaluated Students", value: cardStats?.data?.total_evaluated_candidate, icon: <ExamCandidateIcon /> },
        { label: "Total Exams", value: cardStats?.data?.total_exams, icon: <ExamIcon /> },
        { label: "Total Resits", value: cardStats?.data?.total_resits, icon: <RepeatIcon /> },
      ]}
    />
  );
}
export default AcademicCardStats;
