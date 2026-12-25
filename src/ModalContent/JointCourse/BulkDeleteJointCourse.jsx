import { Trash } from "lucide-react";
import { useBulkDeleteJointCourse } from "../../hooks/jointCourse/useBulkDeleteJointCourse";
import JointCourseBulkConfirm, { selectedJointCourses } from "./JointCourseBulkConfirm";
import { tr } from "../../i18n/T";

function BulkDeleteJointCourse({ handleClose, rowData, bulkData, resetAll }) {
  const courses = selectedJointCourses(rowData, bulkData);
  const { mutate, isPending } = useBulkDeleteJointCourse(handleClose, resetAll);
  const plural = courses.length === 1 ? "this joint course" : tr("these {{coursesCount}} joint courses", { coursesCount: courses.length });

  return (
    <JointCourseBulkConfirm
      courses={courses}
      title={tr("Delete Joint Courses")}
      icon={Trash}
      tone="danger"
      description={tr("This permanently deletes {{plural}} for every specialty that shares them. This cannot be undone.", { plural })}
      confirmLabel={courses.length === 1 ? tr("Yes, Delete") : tr("Yes, Delete All")}
      errorTitle={tr("Failed To Delete Joint Courses")}
      mutate={mutate}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeleteJointCourse;
