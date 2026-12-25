import { useDeleteEventCategory } from "../../hooks/eventCategory/useDeleteEventCategory";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The category is removed from the list."); } },
  { tone: "info", get text() { return tr("A category with events is kept: move or delete its events first, or deactivate it."); } },
];

function DeleteCategory({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteEventCategory(handleClose);
  return (
    <DeleteDialog
      noun={tr("event category")}
      nouns={tr("event categories")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Category")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteCategory;
