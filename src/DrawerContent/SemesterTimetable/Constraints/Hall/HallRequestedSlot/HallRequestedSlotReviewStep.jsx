import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetSemesterHalls } from "../../../../../hooks/semesterTimetableHelper/useGetSemesterHalls";
import { REQUEST_CONSTRAINTS } from "../../../../../utils/semesterTimetable/requestedSlots";
import { TimelineReviewStep } from "../../RequestedSlots/TimelineReviewStep";
import { tr } from "../../../../../i18n/T";

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

/** Each day with time windows, in full, with the hall's name in each window. */
function HallRequestedSlotReviewStep(props) {
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const query = useGetSemesterHalls(schoolSemester?.id);
  const nameOf = useMemo(
    () => Object.fromEntries(listOf(query.data).filter(Boolean).map((hall) => [String(hall.id), hall.name])),
    [query.data],
  );

  return (
    <TimelineReviewStep
      {...props}
      config={REQUEST_CONSTRAINTS.hall_requested_time_windows}
      field="hall_id"
      nameOf={nameOf}
      noun={{ one: "hall", many: "halls" }}
      builderStep="HALL_REQUESTED_SLOT_BUILDER_STEP"
      savedTitle={tr("Time windows saved")}
    />
  );
}

export default HallRequestedSlotReviewStep;
