import { UserRoundArrowLeft } from "lucide-react";
import { useBulkMarkStudentAsDropout } from "../../hooks/student/useBulkMarkStudentAsDropout";
import { DROPOUT_OUTCOMES } from "./MarkAsDropout";
import StudentActionDialog, { plural, studentsFrom } from "./StudentActionDialog";
import { tr } from "../../i18n/T";

function BulkMarkStudentAsDropout({ resetAll, handleClose, rowData, bulkData }) {
  const students = studentsFrom(rowData, bulkData);
  const { mutate, isPending } = useBulkMarkStudentAsDropout(resetAll, handleClose);
  return (
    <StudentActionDialog
      students={students}
      title={tr("Mark as drop-outs")}
      icon={UserRoundArrowLeft}
      tone="danger"
      description={tr("Use this when the students have left the school. Nothing is deleted.")}
      outcomes={DROPOUT_OUTCOMES}
      confirmLabel={tr("Mark {{items}}", { items: plural(students.length, "student") })}
      errorTitle={tr("Failed To Mark Students As Drop-outs")}
      onConfirm={(options) =>
        mutate({ dropout_list: students.map((s) => ({ student_id: s.id })) }, options)
      }
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkMarkStudentAsDropout;
