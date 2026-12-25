import { useDeleteHall } from "../../hooks/hall/useDeleteHall";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The hall and its specialty assignments are removed."); } },
  { tone: "info", get text() { return tr("A hall used by exam sessions or timetable slots is kept: deactivate it instead to stop using it."); } },
];

function DeleteHall({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteHall(handleClose);
  return (
    <DeleteDialog
      noun={tr("hall")}
      nouns={tr("halls")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Hall")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteHall;
