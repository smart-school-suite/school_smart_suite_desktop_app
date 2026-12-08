import { RequestTeachersStep } from "../../RequestedSlots/RequestTeachersStep";
import { REQUEST_CONSTRAINTS } from "../../../../../utils/semesterTimetable/requestedSlots";

function TeacherRequestedSlotTeachersStep(props) {
  return (
    <RequestTeachersStep
      config={REQUEST_CONSTRAINTS.teacher_requested_time_windows}
      {...props}
    />
  );
}

export default TeacherRequestedSlotTeachersStep;
