import { useDeleteParent } from "../../hooks/parent/useDeleteParent";
import GuardianDeleteDialog from "./GuardianDeleteDialog";

function DeleteGuardian({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteParent(handleClose);
  return (
    <GuardianDeleteDialog
      guardians={[rowData]}
      onDelete={(ids, options) => mutate(ids[0], options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteGuardian;
