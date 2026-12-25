import { useDeleteStudentResit } from "../../hooks/studentResit/useDeleteResit";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The resit and its unpaid fee are removed from the student's record."); } },
  { tone: "info", get text() { return tr("A resit with payments or resit scores is kept."); } },
];

function DeleteStudentResit({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteStudentResit();
  return (
    <DeleteDialog
      noun={tr("student resit")}
      nouns={tr("student resits")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Student Resit")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteStudentResit;
