import { useDeleteExamScores } from "../../hooks/examScore/useDeleteExamScores";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Every exam score recorded for this candidate and the exam result built from them are removed."); } },
  { tone: "keep", get text() { return tr("The candidate stays on the exam, so scores can be entered again."); } },
];

function DeleteExamScores({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteExamScores(handleClose, rowData?.id);
  return (
    <DeleteDialog
      noun={tr("exam scores")}
      nouns={tr("exam scores")}
      title={tr("Delete exam scores")}
      description={tr("All of {{name}}'s exam scores for this exam will be permanently deleted. This can't be undone.", { name: labelOf(rowData, "student_name") || tr("the candidate") })}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Exam Scores")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteExamScores;
