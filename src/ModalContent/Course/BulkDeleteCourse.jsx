import { useBulkDeleteCourse } from "../../hooks/course/useBulkDeleteCourse";
import DeleteDialog, { labelOf, selectedFrom } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("Each course, its specialty links and teacher preferences are removed."); } },
  { tone: "info", get text() { return tr("If any of them has exam scores, resits or timetable slots, nothing is deleted: deactivate those instead."); } },
];

function BulkDeleteCourse({ handleClose, resetAll, rowData, bulkData }) {
  const items = selectedFrom(rowData, bulkData, "selectedCourses");
  const { mutate, isPending } = useBulkDeleteCourse(handleClose, resetAll);
  return (
    <DeleteDialog
      noun={tr("course")}
      nouns={tr("courses")}
      items={items.map((item) => ({ id: item.id, label: labelOf(item, "course_title", "course_code") }))}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Bulk Delete Course")}
      onDelete={(options) => mutate({ courseIds: items.map((item) => ({ course_id: item.id })) }, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteCourse;
