import toast from "react-hot-toast";
import ToastWarning from "../../components/Toast/ToastWarning";
import { breaksIncomplete, usesBreaks } from "./breakMode";
import { constraintSnapshot } from "./constraintConfig";
import { buildRequestPayload, REQUEST_CONSTRAINTS } from "./requestedSlots";
import { tr } from "../../i18n/T";
export function handleGenerateTimetable(
  hardConstraints,
  generateTimetable,
  schoolSemester,
  timetableVersion,
  mutationOptions,
  softConstraints = {},
) {
  const breakPeriod = hardConstraints.break_period;
  const operationalPeriod = hardConstraints.operational_period;
  const periodDuration = hardConstraints.schedule_period_duration_minutes;
  if (
    !operationalPeriod.start_time.value ||
    !operationalPeriod.end_time.value
  ) {
    toast.custom(
      <ToastWarning
        title={tr("Operational Period Incomplete")}
        description={
          tr("Please ensure that both the start and end times for the operational period are set before generating the timetable.")
        }
      />,
    );
    return;
  }

  if (!periodDuration.duration_minutes) {
    toast.custom(
      <ToastWarning
        title={tr("Period Duration Incomplete")}
        description={
          tr("Please ensure that the duration for the schedule period is set before generating the timetable.")
        }
      />,
    );
    return;
  }
  // Breaks are optional; only a break the school started but didn't finish
  // stops generation.
  if (breaksIncomplete(breakPeriod)) {
    toast.custom(
      <ToastWarning
        title={tr("Break Period Not Finished")}
        description={
          tr("Set the default break's start and end time, or choose \"No break periods\" in the break period settings.")
        }
      />,
    );
    return;
  }
  generateTimetable(
    buildRequestBody(
      hardConstraints,
      schoolSemester,
      timetableVersion,
      softConstraints,
    ),
    mutationOptions,
  );
}

const timeValue = (field) =>
  field && typeof field === "object" ? field.value : field;

/** Requested free periods flattened to [{ day, start_time, end_time }]. */
const buildFreePeriods = (softConstraints) =>
  (softConstraints?.requested_free_periods?.slots ?? []).flatMap((dayEntry) =>
    (dayEntry.slots ?? [])
      .map((slot) => ({
        day: dayEntry.day,
        start_time: timeValue(slot.start_time),
        end_time: timeValue(slot.end_time),
      }))
      .filter((slot) => slot.start_time && slot.end_time),
  );

/** Soft constraints, each included only when it has at least one entry. */
const buildSoftConstraints = (softConstraints) => {
  const body = {};
  const freePeriods = buildFreePeriods(softConstraints);
  if (freePeriods.length) body.requested_free_periods = freePeriods;
  Object.values(REQUEST_CONSTRAINTS).forEach((config) => {
    const requests = buildRequestPayload(softConstraints, config);
    if (requests.length) body[config.key] = requests;
  });
  const dailyLimits = buildDailyClassLimits(softConstraints?.schedule_periods_per_day);
  if (dailyLimits) body.schedule_periods_per_day = dailyLimits;
  const weeklyHours = buildTeacherHours(softConstraints?.teacher_weekly_hours);
  if (weeklyHours) body.teacher_max_weekly_hours = weeklyHours;
  const dailyHours = buildTeacherHours(softConstraints?.teacher_daily_hours);
  if (dailyHours) body.teacher_max_daily_hours = dailyHours;
  const frequency = buildCourseFrequency(softConstraints?.course_daily_frequency);
  if (frequency) body.course_max_daily_frequency = frequency;
  return body;
};

/** Most periods of a course a day, with the courses that differ; null until saved. */
export const buildCourseFrequency = (limits) => {
  const isCount = (value) => Number.isInteger(value) && value >= 1;
  if (!limits?.enabled || !isCount(limits.max_frequency)) return null;
  const exceptions = (limits.course_exceptions ?? [])
    .filter((item) => item?.course_id && isCount(item.max_frequency))
    .map(({ course_id, max_frequency }) => ({ course_id, max_frequency }));
  return {
    max_frequency: limits.max_frequency,
    ...(exceptions.length > 0 && { course_exceptions: exceptions }),
  };
};

/** Most teaching hours a week or a day, with the teachers who differ; null until saved. */
export const buildTeacherHours = (hours) => {
  const isHours = (value) => Number.isInteger(value) && value >= 1;
  if (!hours?.enabled || !isHours(hours.max_hours)) return null;
  const exceptions = (hours.teacher_exceptions ?? [])
    .filter((item) => item?.teacher_id && isHours(item.max_hours))
    .map(({ teacher_id, max_hours }) => ({ teacher_id, max_hours }));
  return {
    max_hours: hours.max_hours,
    ...(exceptions.length > 0 && { teacher_exceptions: exceptions }),
  };
};

/** Fewest and most classes a day, with the days that differ; null until saved. */
export const buildDailyClassLimits = (limits) => {
  const isPair = (item) =>
    Number.isInteger(item?.min_periods) && Number.isInteger(item?.max_periods) && item.min_periods <= item.max_periods;
  if (!limits?.enabled || !isPair(limits)) return null;
  const dayExceptions = (limits.day_exceptions ?? [])
    .filter(isPair)
    .map(({ day, min_periods, max_periods }) => ({ day, min_periods, max_periods }));
  return {
    min_periods: limits.min_periods,
    max_periods: limits.max_periods,
    ...(dayExceptions.length > 0 && { day_exceptions: dayExceptions }),
  };
};

/** The default break, its day exceptions and any further breaks. */
const buildBreaks = (breakPeriod) => {
  const dayExceptions = breakPeriod.day_exceptions.filter(
    (exception) => exception.start_time.value && exception.end_time.value,
  );
  const additional = (breakPeriod.additional_breaks ?? []).filter(
    (item) => item.start_time && item.end_time,
  );
  return {
    break_period: {
      start_time: breakPeriod.start_time.value,
      end_time: breakPeriod.end_time.value,
      ...(dayExceptions.length > 0 && {
        day_exceptions: dayExceptions.map((exception) => ({
          day: exception.day,
          start_time: exception.start_time.value,
          end_time: exception.end_time.value,
        })),
      }),
      ...(breakPeriod.no_break_exceptions.length > 0 && {
        // Stored as day names, which is what the API validates.
        no_break_exceptions: breakPeriod.no_break_exceptions,
      }),
    },
    // More breaks the same day; periods are laid out around every break.
    ...(additional.length > 0 && {
      additional_breaks: additional.map((item, index) => ({
        name: item.name?.trim() || `Break ${index + 2}`,
        start_time: item.start_time,
        end_time: item.end_time,
        ...(item.days?.length && { days: item.days }),
      })),
    }),
  };
};

const buildRequestBody = (
  hardConstraints,
  schoolSemester,
  timetableVersion,
  softConstraints,
) => ({
  school_semester_id: schoolSemester.id,
  version_id: timetableVersion?.id || null,
  // Without breaks nothing is sent: the generator fills the day back to back.
  ...(usesBreaks(hardConstraints.break_period) && buildBreaks(hardConstraints.break_period)),
  operational_period: {
    start_time: hardConstraints.operational_period.start_time.value,
    end_time: hardConstraints.operational_period.end_time.value,
    ...(hardConstraints.operational_period.day_exceptions.filter(
      (exception) => exception.start_time.value && exception.end_time.value,
    ).length > 0 && {
      day_exceptions: hardConstraints.operational_period.day_exceptions.map(
        (exception) => ({
          day: exception.day,
          start_time: exception.start_time.value,
          end_time: exception.end_time.value,
        }),
      ),
    }),
    ...(hardConstraints.operational_period.operational_days.length > 0 && {
      operational_days: hardConstraints.operational_period.operational_days,
    }),
  },
  schedule_period_duration_minutes: {
    duration_minutes:
      hardConstraints.schedule_period_duration_minutes.duration_minutes,
    // Custom durations are stored as plain minutes.
    ...(hardConstraints.schedule_period_duration_minutes.day_exceptions.filter(
      (exception) => timeValue(exception.duration_minutes),
    ).length > 0 && {
      day_exceptions:
        hardConstraints.schedule_period_duration_minutes.day_exceptions
          .filter((exception) => timeValue(exception.duration_minutes))
          .map((exception) => ({
            day: exception.day,
            duration_minutes: timeValue(exception.duration_minutes),
          })),
    }),
  },
  ...buildSoftConstraints(softConstraints),
  // Saved on the version as the settings this timetable is generated with.
  constraint_snapshot: constraintSnapshot(hardConstraints, softConstraints),
});

export function checkConfiguration(hardConstraints) {
  const breakPeriod = hardConstraints.break_period;
  const operationalPeriod = hardConstraints.operational_period;
  const periodDuration = hardConstraints.schedule_period_duration_minutes;
  if (
    !operationalPeriod.start_time.value ||
    !operationalPeriod.end_time.value
  ) {
    return false;
  }
  if (!periodDuration.duration_minutes) {
    return false;
  }
  return !breaksIncomplete(breakPeriod);
}
