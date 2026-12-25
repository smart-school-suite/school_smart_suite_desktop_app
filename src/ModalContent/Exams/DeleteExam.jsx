import { useDeleteExam } from "../../hooks/exam/useDeleteExam";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The exam and its candidate list are removed."); } },
  { tone: "info", get text() { return tr("An exam with recorded scores, or one another exam depends on, is kept."); } },
];

function DeleteExam({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteExam();
  return (
    <DeleteDialog
      noun={tr("exam")}
      nouns={tr("exams")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "exam_name", "exam_type") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Exam")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteExam;
