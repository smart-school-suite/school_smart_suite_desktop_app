import { useMemo } from "react";
import CustomDropdown from "../../../../components/Dropdowns/Dropdowns";
import { useGetJointCourseHallAvailability } from "../../../../hooks/jointCourseTimetable/useGetJointCourseHallAvailability";
import { describeError } from "../../../../utils/jointCourseTimetable/recommendSlot";
import { slotDuration } from "../../../../utils/jointCourseTimetable/slotDraft";
import {
  MAX_SLOT_MINUTES,
  MIN_SLOT_MINUTES,
} from "../../../../utils/jointCourseTimetable/slotValidation";
import { dayLabel } from "../../../../utils/semesterTimetable/timeUtils";
import T, { tr } from "../../../../i18n/T";

const DISPLAY_KEY = ["name", "meta"];
const VALUE_KEY = ["id"];

/**
 * Searchable hall picker. Lists the school's available halls with capacity,
 * location and whether each is free: at the slot's exact time once it has
 * one, otherwise how many free times it has that day.
 */
function HallSelect({ courseId, teacherId, slot, periodMinutes, onSelect }) {
  const duration = slotDuration(slot);
  const exact = duration !== null && duration >= MIN_SLOT_MINUTES && duration <= MAX_SLOT_MINUTES;
  const minutes = exact ? duration : periodMinutes;
  const payload = minutes
    ? {
        duration_minutes: minutes,
        days: [slot.day],
        ...(teacherId ? { teacher_id: teacherId } : {}),
        ...(exact ? { start_time: slot.start_time, end_time: slot.end_time } : {}),
      }
    : null;
  const { data, isLoading, error } = useGetJointCourseHallAvailability(courseId, payload);

  const halls = useMemo(
    () =>
      (data?.data?.halls ?? []).map((hall) => {
        const free = hall.free_count > 0;
        const availability = exact
          ? free
            ? tr("Free at this time")
            : tr("Not free at this time")
          : free
            ? tr("{{free_count}} free time{{value}} on {{dayLabel}}", { free_count: hall.free_count, value: hall.free_count === 1 ? "" : tr("s"), dayLabel: dayLabel(slot.day) })
            : tr("No free time on {{dayLabel}}", { dayLabel: dayLabel(slot.day) });
        return {
          ...hall,
          meta: [hall.capacity ? `${hall.capacity} seats` : null, hall.location, availability]
            .filter(Boolean)
            .join(" · "),
        };
      }),
    [data, exact, slot.day],
  );

  const placeholder = !payload
    ? tr("Set a time to see halls")
    : isLoading
      ? tr("Loading halls…")
      : error
        ? tr("Could not load halls")
        : halls.length === 0
          ? tr("No available hall")
          : tr("Choose a hall");

  return (
    <div className="jcs-hall d-flex flex-column gap-1">
      <span className="jcs-label"><T>Hall</T></span>
      <CustomDropdown
        data={halls}
        displayKey={DISPLAY_KEY}
        valueKey={VALUE_KEY}
        value={slot.hall_id ?? null}
        isLoading={isLoading}
        placeholder={placeholder}
        optional
        dropdownWidth="24rem"
        onSelect={(selected, hall) => onSelect(selected.id, hall?.name ?? null)}
      />
      {error && (
        <span className="jcs-field-hint jcs-field-hint--danger">
          {describeError(error, tr("Could not load halls."))}
        </span>
      )}
      {!error && data?.data?.summary?.message && halls.length === 0 && (
        <span className="jcs-field-hint">{data.data.summary.message}</span>
      )}
    </div>
  );
}

export default HallSelect;
