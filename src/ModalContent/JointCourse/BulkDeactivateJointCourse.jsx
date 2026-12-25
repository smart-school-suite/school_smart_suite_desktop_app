import { CircleOff } from "lucide-react";
import { useBulkDeactivateJointCourse } from "../../hooks/jointCourse/useBulkDeactivateJointCourse";
import JointCourseBulkConfirm, { selectedJointCourses } from "./JointCourseBulkConfirm";
import { tr } from "../../i18n/T";

function BulkDeactivateJointCourse({ handleClose, rowData, bulkData, resetAll }) {
  const courses = selectedJointCourses(rowData, bulkData);
  const { mutate, isPending } = useBulkDeactivateJointCourse(handleClose, resetAll);
  const alreadyInactive = courses.filter((course) => course.status !== "active").length;

  return (
    <JointCourseBulkConfirm
      courses={courses}
      title={tr("Deactivate Joint Courses")}
      icon={CircleOff}
      description={tr("Inactive joint courses can no longer be scheduled for any specialty that shares them. You can activate them again at any time.")}
      note={alreadyInactive > 0 ? tr("{{alreadyInactive}} of these {{value}} already inactive and will stay inactive.", { alreadyInactive, value: alreadyInactive === 1 ? tr("is") : tr("are") }) : null}
      confirmLabel={courses.length === 1 ? tr("Yes, Deactivate") : tr("Yes, Deactivate All")}
      errorTitle={tr("Failed To Deactivate Joint Courses")}
      mutate={mutate}
      isPending={isPending}
      handleClose={handleClose}
    />
  );
}
export default BulkDeactivateJointCourse;
