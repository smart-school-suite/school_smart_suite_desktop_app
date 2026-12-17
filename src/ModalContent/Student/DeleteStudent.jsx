import { useDeleteStudent } from "../../hooks/student/useDeleteStudent";
import StudentDeleteDialog from "./StudentDeleteDialog";

function DeleteStudent({ handleClose, rowData }) {
  const studentId = rowData.id;
  const { mutate, isPending } = useDeleteStudent(handleClose, studentId);
  return (
    <StudentDeleteDialog
      students={[rowData]}
      onDelete={(ids, options) => mutate(ids[0], options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteStudent;
