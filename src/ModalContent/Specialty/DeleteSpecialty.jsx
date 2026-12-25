import { useDeleteSpecialty } from "../../hooks/specialty/useDeleteSpecialty";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The specialty, its fees and its course links are removed."); } },
  { tone: "keep", get text() { return tr("The courses themselves are kept."); } },
  { tone: "info", get text() { return tr("A specialty with students, semesters, fees or results is kept: deactivate it instead to stop using it."); } },
];

function DeleteSpecialty({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteSpecialty(handleClose);
  return (
    <DeleteDialog
      noun={tr("specialty")}
      nouns={tr("specialties")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "specialty_name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Specialty")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteSpecialty;
