import { CircleOff } from "lucide-react";
import { useBulkDeactivateStudent } from "../../hooks/student/useBulkDeactivateStudent";
import { DEACTIVATE_OUTCOMES } from "./DeactivateStudent";
import StudentActionDialog, { plural, studentsFrom } from "./StudentActionDialog";
import { tr } from "../../i18n/T";

function BulkDeactivateStudent({ handleClose, resetAll, rowData, bulkData }) {
  const students = studentsFrom(rowData, bulkData);
  const { mutate, isPending } = useBulkDeactivateStudent(handleClose, resetAll);
  return (
    <StudentActionDialog
      students={students}
      title={tr("Deactivate students")}
      icon={CircleOff}
      tone="danger"
      description={tr("Deactivating blocks each student's account without removing anything.")}
      outcomes={DEACTIVATE_OUTCOMES}
      confirmLabel={tr("Deactivate {{items}}", { items: plural(students.length, "student") })}
      errorTitle={tr("Failed To Deactivate Students")}
      onConfirm={(options) =>
        mutate({ studentIds: students.map((s) => ({ student_id: s.id })) }, options)
      }
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeactivateStudent;
