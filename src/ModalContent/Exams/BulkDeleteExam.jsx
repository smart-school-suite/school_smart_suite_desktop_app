import { useBulkDeleteExam } from "../../hooks/exam/useBulkDeleteExam";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each exam and its candidate list are removed."); } },
  { tone: "info", get text() { return tr("If any of them has recorded scores, or another exam depends on it, nothing is deleted."); } },
];

function BulkDeleteExam({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedExams");
  const { mutate, isPending } = useBulkDeleteExam(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("exam")}
      nouns={tr("exams")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "exam_name", "exam_type") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Exam")}
      onDelete={(options) => mutate({ examIds: items.map((item) => ({ exam_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteExam;
