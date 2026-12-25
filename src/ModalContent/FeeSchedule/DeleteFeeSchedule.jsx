import { useDeleteFeeSchedule } from "../../hooks/feeSchedule/useDeleteFeeSchedule";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The fee schedule is removed."); } },
  { tone: "keep", get text() { return tr("Tuition fees and payments already recorded are kept."); } },
  { tone: "info", get text() { return tr("A schedule with instalments or students assigned to it is kept."); } },
];

function DeleteFeeScheduleSlot({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteFeeSchedule(handleClose);
  return (
    <DeleteDialog
      noun={tr("fee schedule")}
      nouns={tr("fee schedules")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "specialty_name", "title") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Fee Schedule Slot")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteFeeScheduleSlot;
