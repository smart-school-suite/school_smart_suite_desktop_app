import { useDeleteRegistrationFee } from "../../hooks/registrationFee/useDeleteRegistrationFee";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The fee is removed from the student's charges."); } },
  { tone: "info", get text() { return tr("A fee with payments is kept: delete or reverse its payments first."); } },
];

function DeleteRegistrationFee({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteRegistrationFee(handleClose);
  return (
    <DeleteDialog
      noun={tr("registration fee")}
      nouns={tr("registration fees")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "student_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Registration Fee")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteRegistrationFee;
