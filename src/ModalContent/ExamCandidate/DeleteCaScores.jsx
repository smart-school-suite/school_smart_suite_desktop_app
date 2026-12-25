import { useDeleteCaExamScores } from "../../hooks/examScore/useDeleteCaScores";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Every CA score recorded for this candidate is removed."); } },
  { tone: "keep", get text() { return tr("The candidate stays on the exam, so scores can be entered again."); } },
];

function DeleteCaScores({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteCaExamScores(handleClose, rowData?.id);
  return (
    <DeleteDialog
      noun={tr("CA scores")}
      nouns={tr("CA scores")}
      title={tr("Delete CA scores")}
      description={tr("All of {{name}}'s CA scores for this exam will be permanently deleted. This can't be undone.", { name: labelOf(rowData, "student_name") || tr("the candidate") })}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Ca Scores")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteCaScores;
