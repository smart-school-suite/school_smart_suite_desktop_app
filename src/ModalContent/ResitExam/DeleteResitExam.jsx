import { useDeleteResitExam } from "../../hooks/resitExam/useDeleteResitExam";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The resit exam, its candidates, timetable versions and invigilators are removed."); } },
  { tone: "info", get text() { return tr("A resit exam with recorded scores is kept."); } },
];

function DeleteResitExam({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteResitExam();
  return (
    <DeleteDialog
      noun={tr("resit exam")}
      nouns={tr("resit exams")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "exam_name", "exam_type") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Resit Exam")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteResitExam;
