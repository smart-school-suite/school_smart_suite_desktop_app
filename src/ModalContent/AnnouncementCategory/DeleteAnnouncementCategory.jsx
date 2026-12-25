import { useDeleteAnnouncementCategory } from "../../hooks/announcement/useDeleteAnnouncementCategory";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The category is removed from the list."); } },
  { tone: "info", get text() { return tr("A category with announcements is kept: delete or move its announcements first."); } },
];

function DeleteAnnouncementCategory({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteAnnouncementCategory();
  return (
    <DeleteDialog
      noun={tr("announcement category")}
      nouns={tr("announcement categories")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Announcement Category")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteAnnouncementCategory;
