import { useDeleteElectionRole } from "../../hooks/electionRole/useDeleteElectionRole";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The role and its office terms are removed."); } },
  { tone: "info", get text() { return tr("To stop using it without losing its history, deactivate it instead."); } },
];

function DeleteElectionRole({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteElectionRole(handleClose);
  return (
    <DeleteDialog
      noun={tr("election role")}
      nouns={tr("election roles")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Election Role")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteElectionRole;
