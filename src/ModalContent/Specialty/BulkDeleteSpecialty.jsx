import { useBulkDeleteSpecialty } from "../../hooks/specialty/useBulkDeleteSpecialties";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each specialty, its fees and its course links are removed."); } },
  { tone: "keep", get text() { return tr("The courses themselves are kept."); } },
  { tone: "info", get text() { return tr("If any of them has students, semesters, fees or results, nothing is deleted: deactivate those instead."); } },
];

function BulkDeleteSpecialty({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedSpecialties");
  const { mutate, isPending } = useBulkDeleteSpecialty({ handleClose, resetAll });
  return (
    <DeleteDialog
      noun={tr("specialty")}
      nouns={tr("specialties")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "specialty_name") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Specialty")}
      onDelete={(options) => mutate({ specialtyIds: items.map((item) => ({ specialty_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteSpecialty;
