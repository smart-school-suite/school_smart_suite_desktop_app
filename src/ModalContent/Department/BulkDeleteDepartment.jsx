import { useBulkDeleteDepartment } from "../../hooks/department/useBulkDeleteDepartment";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each department and its description are removed."); } },
  { tone: "info", get text() { return tr("If any of them still has specialties, nothing is deleted: move or delete those specialties first. Deactivate them instead to stop using them."); } },
];

function BulkDeleteDepartment({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedDepartments");
  const { mutate, isPending } = useBulkDeleteDepartment(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("department")}
      nouns={tr("departments")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "department_name") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Department")}
      onDelete={(options) => mutate({ departmentIds: items.map((item) => ({ department_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteDepartment;
