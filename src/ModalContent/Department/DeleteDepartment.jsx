import { useDeleteDepartment } from "../../hooks/department/useDeleteDepartment";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The department and its description are removed."); } },
  { tone: "info", get text() { return tr("A department that still has specialties is kept: move or delete its specialties first. Deactivate it instead to stop using it."); } },
];

function DeleteDepartment({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteDepartment(handleClose);
  return (
    <DeleteDialog
      noun={tr("department")}
      nouns={tr("departments")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "department_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Department")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteDepartment;
