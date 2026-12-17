import { useBulkDeleteParents } from "../../hooks/parent/useBulkDeleteParents";
import GuardianDeleteDialog from "./GuardianDeleteDialog";

function BulkDeleteGuardian({ handleClose, resetAll, rowData, bulkData }) {
  const guardians =
    rowData?.selectedParents ?? (Array.isArray(bulkData) ? bulkData : bulkData?.selectedParents) ?? [];
  const { mutate, isPending } = useBulkDeleteParents(resetAll, handleClose);
  return (
    <GuardianDeleteDialog
      guardians={guardians}
      onDelete={(ids, options) => mutate({ parentIds: ids.map((id) => ({ parent_id: id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteGuardian;
