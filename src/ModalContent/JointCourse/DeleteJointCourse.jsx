import { useDeleteJointCourse } from "../../hooks/jointCourse/useDeleteJointCourse";
import DeleteDialog, { labelOf } from "../../components/Modals/DeleteDialog";
import { tr } from "../../i18n/T";

const OUTCOMES = [
  { tone: "lose", get text() { return tr("The joint course and its shared timetable slots are removed for every specialty that shares it."); } },
  { tone: "keep", get text() { return tr("The course itself and each specialty's own timetable are kept."); } },
];

function DeleteJointCourse({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteJointCourse(rowData?.id);
  return (
    <DeleteDialog
      noun={tr("joint course")}
      nouns={tr("joint courses")}
      items={rowData ? [{ id: rowData.id, label: labelOf(rowData, "course_title", "course_code") }] : []}
      outcomes={OUTCOMES}
      errorTitle={tr("Failed To Delete Joint Course")}
      onDelete={(options) => mutate(rowData?.id, options)}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default DeleteJointCourse;
