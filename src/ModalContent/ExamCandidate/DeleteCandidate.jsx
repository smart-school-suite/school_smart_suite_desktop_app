import { useDeleteExamCandidate } from "../../hooks/examCandidate/useDeleteExamCandidate";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The student is taken off this exam's candidate list."); } },
  { tone: "keep", get text() { return tr("The student and their other exams are not affected."); } },
  { tone: "info", get text() { return tr("A candidate with recorded scores is kept: delete their scores first."); } },
];

function DeleteExamCandidate({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteExamCandidate();
  return (
    <DeleteDialog
      noun={tr("exam candidate")}
      nouns={tr("exam candidates")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Exam Candidate")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteExamCandidate;
