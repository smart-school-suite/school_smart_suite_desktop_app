import { useDeleteTeacher } from "../../hooks/teacher/useDeleteTeacher";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Their account, sign-in and availability are removed."); } },
  { tone: "info", get text() { return tr("A teacher with timetable slots, preferences, levels or qualifications on record is kept: deactivate them instead to stop their access."); } },
];

function DeleteTeacher({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteTeacher();
  return (
    <DeleteDialog
      noun={tr("teacher")}
      nouns={tr("teachers")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "name", (t) => [t?.first_name, t?.last_name].filter(Boolean).join(" ")) }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Teacher")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteTeacher;
