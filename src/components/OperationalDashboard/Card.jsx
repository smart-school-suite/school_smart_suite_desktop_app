import { Boxes, Building2, DoorOpen, Users } from "lucide-react";
import { formatNumber } from "../../utils/functions";
import { StatCards } from "../Dashboard/DashboardPanel";
import { useOperationalCards, useStudentTotal } from "../../hooks/dashboard/useDashboardData";
import { td } from "../../i18n/T";

/** Operational headline figures: current students, then departments, specialties and halls. */
function OperationalDashboardCard() {
  const cards = useOperationalCards();
  const students = useStudentTotal();
  const stats = cards.data?.data ?? {};
  const total = students.data?.data ?? {};
  const enrolled = Number(total.enrolled_students) || 0;
  const current = Number(total.current_students) || 0;
  return (
    <StatCards
      isLoading={cards.isLoading || students.isLoading}
      error={cards.error || students.error}
      items={[
        {
          label: "Total Students",
          icon: Users,
          value: current,
          meter: { percent: enrolled > 0 ? (current / enrolled) * 100 : 0, color: "var(--fern-500)", label: "Still enrolled" },
          note: td("of {{enrolled}} enrolled · {{dropped}} dropped out", { enrolled: formatNumber(enrolled), dropped: formatNumber(total.dropout_students ?? 0) }),
        },
        { label: "Departments", icon: Building2, value: stats.total_department, note: "Departments in this branch" },
        { label: "Specialties", icon: Boxes, value: stats.total_specialty, note: "Specialties offered" },
        { label: "Halls", icon: DoorOpen, value: stats.total_hall, note: "Halls for classes and exams" },
      ]}
    />
  );
}
export default OperationalDashboardCard;
