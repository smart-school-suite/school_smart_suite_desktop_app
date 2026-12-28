import { useBulkDeleteTeacher } from "../../hooks/teacher/useBulkDeleteTeacher";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("They can no longer open this branch in the teacher app, and their courses and specialties here are unassigned."); } },
  { tone: "keep", get text() { return tr("Their account, their other branches and this branch's past timetables, exams and records are kept."); } },
  { tone: "info", get text() { return tr("A teacher who is still in a running timetable or has exams to supervise can't be removed: replace them there first, or deactivate them."); } },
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
      title={tr("Remove teachers from this branch")}
      description={tr("{{count}} teachers will no longer work in this branch. You can add them again later.", { count: items.length })}
      confirmLabel={tr("Remove {{count}} teachers", { count: items.length })}
      errorTitle={tr("Failed To Remove Teachers")}
      onDelete={(options) => mutate({ teacherIds: items.map((item) => ({ teacher_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteTeacher;
