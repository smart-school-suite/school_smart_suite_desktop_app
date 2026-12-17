import { useBulkDeleteStudent } from "../../hooks/student/useBulkDeleteStudent";
import { studentsFrom } from "./StudentActionDialog";
import StudentDeleteDialog from "./StudentDeleteDialog";

function BulkDeleteStudent({ handleClose, resetAll, rowData, bulkData }) {
  const students = studentsFrom(rowData, bulkData);
  const { mutate, isPending } = useBulkDeleteStudent(handleClose, resetAll);
  return (
    <StudentDeleteDialog
      students={students}
      onDelete={(ids, options) => mutate({ studentIds: ids.map((id) => ({ student_id: id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteStudent;
