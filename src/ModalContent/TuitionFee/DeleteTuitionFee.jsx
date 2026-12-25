import { useDeleteFeePaid } from "../../hooks/FeePayment/useDeleteFeePaid";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const studentName = (fee) =>
  labelOf(fee, "name", (f) => [f?.first_name, f?.last_name].filter(Boolean).join(" "));

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The tuition fee is removed from the student's charges for this year."); } },
  { tone: "info", get text() { return tr("A tuition fee with payments or a payment schedule is kept."); } },
];

const BLOCKED = [
  { tone: "keep", get text() { return tr("The fee and its payments stay as they are."); } },
  { tone: "info", get text() { return tr("To correct a payment, reverse it in Tuition Fee Transactions."); } },
];

/**
 * A tuition fee is the student's charge for the year. Once anything has been
 * paid towards it, it is kept with its payments; the server checks again.
 */
function DeleteTuitionFee({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteFeePaid(handleClose);
  const paid = Number(rowData?.amount_paid) > 0;
  const name = studentName(rowData);
  return (
    <DeleteDialog
      noun={tr("tuition fee")}
      nouns={tr("tuition fees")}
      items={rowData ? [{ id: rowData.id, label: name }] : []}
      outcomes={paid ? BLOCKED : OUTCOMES}
      blocked={
        paid ? tr("{{name}}'s tuition fee can't be deleted: payments have been made towards it.", { name: name || tr("This student") }) : undefined
      }
      errorTitle={tr("Failed To Delete Tuition Fee")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteTuitionFee;
