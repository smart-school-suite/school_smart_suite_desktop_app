import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetSemesterHalls } from "../../../../../hooks/semesterTimetableHelper/useGetSemesterHalls";
import { REQUEST_CONSTRAINTS, requestEntryOf } from "../../../../../utils/semesterTimetable/requestedSlots";
import { SafePeriodsStep } from "../../RequestedSlots/SafePeriodsStep";
import { tr } from "../../../../../i18n/T";

const config = REQUEST_CONSTRAINTS.hall_requested_time_windows;

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

/** "Lab A" -> "LA", "Amphi" -> "AM". */
const hallInitials = (name = "") => {
  const words = name.split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.slice(0, 2).map((word) => word[0]).join("") : name.slice(0, 2)).toUpperCase();
};

/**
 * Time windows, day by day and hall by hall, for the picked halls. A period
 * is offered only when the hall is free and a teacher of the class is free
 * then (the recommender checks both).
 */
function HallRequestedSlotBuilderStep(props) {
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const hallIds = useSelector((state) => requestEntryOf(state.semesterTimetable.soft_constraints, config.key).hall_ids);
  const query = useGetSemesterHalls(schoolSemester?.id);
  const subjects = useMemo(() => {
    const picked = new Set((hallIds ?? []).map(String));
    return listOf(query.data)
      .filter((hall) => hall && hall.usable !== false && picked.has(String(hall.id)))
      .map((hall) => ({
        id: hall.id,
        name: hall.name,
        initials: hallInitials(hall.name),
        caption: [hall.capacity != null ? `${hall.capacity} seats` : null, (hall.types ?? []).map((type) => type?.name).filter(Boolean).join(", ")]
          .filter(Boolean)
          .join(" · "),
      }));
  }, [query.data, hallIds]);

  return (
    <SafePeriodsStep
      {...props}
      config={config}
      field="hall_id"
      subjects={subjects}
      subjectsLoading={query.isLoading}
      noun={{ one: "hall", many: "halls" }}
      chooseStep="HALL_REQUESTED_SLOT_HALLS"
      chooseLabel={tr("Choose halls")}
    />
  );
}

export default HallRequestedSlotBuilderStep;
