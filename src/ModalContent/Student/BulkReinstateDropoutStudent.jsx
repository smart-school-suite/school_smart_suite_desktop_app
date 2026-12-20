import { UserRoundCheck } from "lucide-react";
import { useBulkReinstateDropoutStudent } from "../../hooks/student/useBulkReinstateDropoutStudent";
import StudentActionDialog, { plural, studentsFrom } from "./StudentActionDialog";
import { tr } from "../../i18n/T";

export const REINSTATE_OUTCOMES = [
  { tone: "keep", text: "They return to the Students list and can sign in again if their account is active." },
  { tone: "keep", text: "They are billed tuition again from the next school year, and receive specialty notifications." },
  { tone: "info", text: "Fees, payments and results from before they dropped out are unchanged." },
];

function BulkReinstateDropoutStudent({ handleClose, resetAll, rowData, bulkData }) {
  const students = studentsFrom(rowData, bulkData);
  const { mutate, isPending } = useBulkReinstateDropoutStudent(handleClose, resetAll);
  return (
    <StudentActionDialog
      students={students}
      title={tr("Reinstate students")}
      icon={UserRoundCheck}
      description={tr("Reinstating brings drop-outs back as current students.")}
      outcomes={REINSTATE_OUTCOMES}
      confirmLabel={`Reinstate ${plural(students.length, "student")}`}
      errorTitle="Failed To Reinstate Students"
      onConfirm={(options) =>
        mutate({ studentIds: students.map((s) => ({ student_id: s.id })) }, options)
      }
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkReinstateDropoutStudent;
