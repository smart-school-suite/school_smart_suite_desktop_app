import { useBulkDeleteSchoolAdmins } from "../../hooks/schoolAdmin/useBulkDeleteSchoolAdmin";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Their accounts and sign-ins are removed; they lose access straight away."); } },
  { tone: "keep", get text() { return tr("Records they created, such as payments and announcements, are kept."); } },
  { tone: "info", get text() { return tr("To pause their access instead, deactivate them."); } },
];

function BulkDelete({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedAdmins");
  const { mutate, isPending } = useBulkDeleteSchoolAdmins(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("school admin")}
      nouns={tr("school admins")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "name", (a) => [a?.first_name, a?.last_name].filter(Boolean).join(" ")) }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete")}
      onDelete={(options) => mutate({ schoolAdminIds: items.map((item) => ({ school_admin_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDelete;
