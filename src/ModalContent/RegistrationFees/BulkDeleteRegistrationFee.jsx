import { useBulkDeleteRegistrationFee } from "../../hooks/registrationFee/useBulkDeleteRegistrationFee";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each fee is removed from its student's charges."); } },
  { tone: "info", get text() { return tr("If any of them has payments, nothing is deleted: delete or reverse those payments first."); } },
];

function BulkDeleteRegistrationFee({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedRegistrationFee");
  const { mutate, isPending } = useBulkDeleteRegistrationFee(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("registration fee")}
      nouns={tr("registration fees")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "student_name") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Registration Fee")}
      onDelete={(options) => mutate({ registrationFeeIds: items.map((item) => ({ registration_fee_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteRegistrationFee;
