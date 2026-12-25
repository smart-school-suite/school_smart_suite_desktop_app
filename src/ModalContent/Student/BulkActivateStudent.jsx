import { CircleCheck } from "lucide-react";
import { useBulkActivateStudent } from "../../hooks/student/useBulkActivateStudent";
import { ACTIVATE_OUTCOMES } from "./ActivateStudent";
import StudentActionDialog, { plural, studentsFrom } from "./StudentActionDialog";
import { tr } from "../../i18n/T";

function BulkActivateStudent({ handleClose, resetAll, rowData, bulkData }) {
  const students = studentsFrom(rowData, bulkData);
  const { mutate, isPending } = useBulkActivateStudent(handleClose, resetAll);
  return (
    <StudentActionDialog
      students={students}
      title={tr("Activate students")}
      icon={CircleCheck}
      description={tr("Activating restores access to each student's account.")}
      outcomes={ACTIVATE_OUTCOMES}
      confirmLabel={tr("Activate {{items}}", { items: plural(students.length, "student") })}
      errorTitle={tr("Failed To Activate Students")}
      onConfirm={(options) =>
        mutate({ studentIds: students.map((s) => ({ student_id: s.id })) }, options)
      }
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkActivateStudent;
