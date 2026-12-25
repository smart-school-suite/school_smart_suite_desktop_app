import { useBulkDeleteHall } from "../../hooks/hall/useBulkDeleteHall";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each hall and its specialty assignments are removed."); } },
  { tone: "info", get text() { return tr("If any of them is used by exam sessions or timetable slots, nothing is deleted: deactivate those instead."); } },
];

function BulkDeleteHall({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedHalls");
  const { mutate, isPending } = useBulkDeleteHall(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("hall")}
      nouns={tr("halls")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "name") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Halls")}
      onDelete={(options) => mutate({ hallIds: items.map((item) => ({ hall_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteHall;
