import { useDeleteAnnouncement } from "../../hooks/announcement/useDeleteAnnouncement.jsx";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The announcement and its recipient list are removed."); } },
  { tone: "info", get text() { return tr("Recipients no longer see it. If it was sent, the notification they received is not recalled."); } },
];

function DeleteAnnouncement({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteAnnouncement(handleClose, "active", rowData?.id);
  return (
    <DeleteDialog
      noun={tr("announcement")}
      nouns={tr("announcements")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "title") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Announcement")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteAnnouncement;
