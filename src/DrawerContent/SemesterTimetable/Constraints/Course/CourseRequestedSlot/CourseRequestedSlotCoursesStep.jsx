import { RequestCoursesStep } from "../../RequestedSlots/RequestCoursesStep";
import { REQUEST_CONSTRAINTS } from "../../../../../utils/semesterTimetable/requestedSlots";

function CourseRequestedSlotCoursesStep(props) {
  return (
    <RequestCoursesStep
      config={REQUEST_CONSTRAINTS.course_requested_time_slots}
      {...props}
    />
  );
}

export default CourseRequestedSlotCoursesStep;
