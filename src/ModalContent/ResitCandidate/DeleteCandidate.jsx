import { useDeleteResitCandidates } from "../../hooks/resitCandidate/useDeleteResitCandidate";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The student is taken off this resit exam's candidate list."); } },
  { tone: "keep", get text() { return tr("Their resit and its fee are not affected."); } },
  { tone: "info", get text() { return tr("A candidate with recorded resit scores is kept: delete their scores first."); } },
];

function DeleteCandidate({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteResitCandidates(handleClose);
  return (
    <DeleteDialog
      noun={tr("resit candidate")}
      nouns={tr("resit candidates")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Candidate")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteCandidate;
