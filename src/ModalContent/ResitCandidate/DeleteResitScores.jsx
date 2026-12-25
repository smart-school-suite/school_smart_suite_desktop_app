import { useDeleteResitScores } from "../../hooks/resitScore/useDeleteResitScores";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Every resit score recorded for this candidate and the resit result built from them are removed."); } },
  { tone: "keep", get text() { return tr("The candidate stays on the resit exam, so scores can be entered again."); } },
];

function DeleteResitScores({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteResitScores(handleClose, rowData?.id);
  return (
    <DeleteDialog
      noun={tr("resit scores")}
      nouns={tr("resit scores")}
      title={tr("Delete resit scores")}
      description={tr("All of {{name}}'s resit scores will be permanently deleted. This can't be undone.", { name: labelOf(rowData, "student_name") || tr("the candidate") })}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Resit Scores")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteResitScores;
