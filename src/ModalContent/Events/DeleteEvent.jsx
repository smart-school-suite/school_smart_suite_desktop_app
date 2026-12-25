import { useDeleteSchoolEvent } from "../../hooks/schoolEvent/useDeleteSchoolEvent";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The event, its invitee list and its likes are removed."); } },
  { tone: "info", get text() { return tr("Invitees no longer see it in their calendar."); } },
];

function DeleteEvent({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteSchoolEvent(handleClose);
  return (
    <DeleteDialog
      noun={tr("event")}
      nouns={tr("events")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "title", "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Event")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteEvent;
