import { useBulkDeleteTeacher } from "../../hooks/teacher/useBulkDeleteTeacher";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Their accounts, sign-ins and availability are removed."); } },
  { tone: "info", get text() { return tr("If any of them has timetable slots, preferences, levels or qualifications on record, nothing is deleted: deactivate those teachers instead."); } },
];

function BulkDeleteTeacher({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedTeachers");
  const { mutate, isPending } = useBulkDeleteTeacher(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("teacher")}
      nouns={tr("teachers")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "name", (t) => [t?.first_name, t?.last_name].filter(Boolean).join(" ")) }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Teacher")}
      onDelete={(options) => mutate({ teacherIds: items.map((item) => ({ teacher_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteTeacher;
