import { useDeleteElectionType } from "../../hooks/electionType/useDeleteElectionType";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The election type, its roles and their office terms are removed."); } },
  { tone: "info", get text() { return tr("An election type with elections or winners on record is kept: deactivate it instead."); } },
];

function DeleteElectionType({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteElectionType(handleClose);
  return (
    <DeleteDialog
      noun={tr("election type")}
      nouns={tr("election types")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "election_title", "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Election Type")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteElectionType;
