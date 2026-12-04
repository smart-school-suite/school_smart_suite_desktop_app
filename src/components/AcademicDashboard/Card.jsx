import { FileText, GraduationCap, RotateCcw, UserCheck } from "lucide-react";
import { StatCards } from "../Dashboard/DashboardPanel";
import { useAcademicCards, useAverageGpa } from "../../hooks/dashboard/useDashboardData";

/** Academic headline figures: average GPA, then evaluated students, exams and resits. */
function AcademicCardStats() {
  const cards = useAcademicCards();
  const gpa = useAverageGpa();
  const stats = cards.data?.data ?? {};
  return (
    <StatCards
      isLoading={cards.isLoading || gpa.isLoading}
      error={cards.error || gpa.error}
      items={[
        { label: "Average GPA", icon: GraduationCap, value: gpa.data?.data?.average_gpa, decimals: 2, note: "Across all evaluated students" },
        { label: "Evaluated Students", icon: UserCheck, value: stats.total_evaluated_candidate, note: "Students with exam results" },
        { label: "Exams", icon: FileText, value: stats.total_exams, note: "Exams held this year" },
        { label: "Resits", icon: RotateCcw, value: stats.total_resits, note: "Resit exams registered" },
      ]}
    />
  );
}
export default AcademicCardStats;
