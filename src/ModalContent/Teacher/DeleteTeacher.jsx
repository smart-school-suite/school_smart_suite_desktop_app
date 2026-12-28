import { useDeleteTeacher } from "../../hooks/teacher/useDeleteTeacher";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("They can no longer open this branch in the teacher app, and their courses and specialties here are unassigned."); } },
  { tone: "keep", get text() { return tr("Their account, their other branches and this branch's past timetables, exams and records are kept."); } },
  { tone: "info", get text() { return tr("A teacher who is still in a running timetable or has exams to supervise can't be removed: replace them there first, or deactivate them."); } },
];

function DeleteTeacher({ handleClose, rowData }) {
  const name = labelOf(rowData, "name", (t) => [t?.first_name, t?.last_name].filter(Boolean).join(" "));
  const { mutate, isPending } = useDeleteTeacher();
  return (
    <DeleteDialog
      noun={tr("teacher")}
      nouns={tr("teachers")}
      items={rowData ? [{ id: rowData.id, label: name }] : []}
      outcomes={OUTCOMES}
      title={tr("Remove from this branch")}
      description={tr("{{name}} will no longer work in this branch. You can add them again later.", { name: name || tr("This teacher") })}
      confirmLabel={tr("Remove")}
      errorTitle={tr("Failed To Remove Teacher")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteTeacher;
