import { useDeleteBatch } from "../../hooks/studentBatch/useDeleteBatch";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The batch is removed from the list."); } },
  { tone: "info", get text() { return tr("A batch with students, semesters or results is kept: deactivate it instead to stop using it."); } },
];

function DeleteStudentBatch({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteBatch(handleClose);
  return (
    <DeleteDialog
      noun={tr("student batch")}
      nouns={tr("student batches")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Student Batch")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteStudentBatch;
