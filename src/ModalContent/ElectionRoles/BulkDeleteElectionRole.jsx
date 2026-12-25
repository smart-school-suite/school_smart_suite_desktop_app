import { useBulkDeleteElectionRole } from "../../hooks/electionRole/useBulkDeleteElectionRole";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each role and its office terms are removed."); } },
  { tone: "info", get text() { return tr("To stop using them without losing their history, deactivate them instead."); } },
];

function BulkDeleteElectionRole({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedElectionRoles");
  const { mutate, isPending } = useBulkDeleteElectionRole(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("election role")}
      nouns={tr("election roles")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "name") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Election Role")}
      onDelete={(options) => mutate({ electionRoleIds: items.map((item) => ({ election_role_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteElectionRole;
