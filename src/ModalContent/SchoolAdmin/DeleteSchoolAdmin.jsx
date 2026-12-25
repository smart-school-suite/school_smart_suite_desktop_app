import { useDeleteSchoolAdmin } from "../../hooks/schoolAdmin/useDeleteSchoolAdmin";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Their account and sign-in are removed; they lose access straight away."); } },
  { tone: "keep", get text() { return tr("Records they created, such as payments and announcements, are kept."); } },
  { tone: "info", get text() { return tr("To pause their access instead, deactivate them."); } },
];

function DeleteSchoolAdmin({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteSchoolAdmin(handleClose);
  return (
    <DeleteDialog
      noun={tr("school admin")}
      nouns={tr("school admins")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name", (a) => [a?.first_name, a?.last_name].filter(Boolean).join(" ")) }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete School Admin")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteSchoolAdmin;
