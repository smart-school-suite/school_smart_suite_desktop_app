import { useDeleteCourse } from "../../hooks/course/useDeleteCourse";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The course, its specialty links and teacher preferences are removed."); } },
  { tone: "info", get text() { return tr("A course with exam scores, resits or timetable slots is kept: deactivate it instead to stop using it."); } },
];

function DeleteCourse({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteCourse(rowData?.id);
  return (
    <DeleteDialog
      noun={tr("course")}
      nouns={tr("courses")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "course_title", "course_code") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Course")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteCourse;
