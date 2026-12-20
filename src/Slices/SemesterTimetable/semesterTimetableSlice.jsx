import { createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import ToastWarning from "../../components/Toast/ToastWarning";
import { CONSTRAINT_STATE } from "../../utils/semesterTimetable/constraintConfig";
import { tr } from "../../i18n/T";

const makeTimeField = () => ({ value: null, isValid: null });
const makeRequestConstraint = () => ({ days: [], slots: [] });

/**
 * Request-based soft constraints (teacher, hall, course windows and
 * requested assignments). State: { days: [day], slots: [{ day, slots: [req] }] }
 * where req = { id, start_time, end_time, teacher_id, hall_id, course_id }.
 * Persisted state from older versions may lack a key, so always go through
 * this helper.
 */
const requestEntry = (state, constraint) => {
  if (!state.soft_constraints[constraint]) {
    state.soft_constraints[constraint] = makeRequestConstraint();
  }
  return state.soft_constraints[constraint];
};
const makeDurationField = () => ({ value: null, isValid: null });
const makeDayException = (day) => ({
  day,
  start_time: makeTimeField(),
  end_time: makeTimeField(),
});

const makePeriodDurationException = (day) => ({
  day,
  duration_minutes: makeDurationField(),
});

const updateDayExceptions = (exceptions, patch) =>
  exceptions.map((exception) =>
    exception.day === patch.day
      ? {
          ...exception,
          ...(patch.start_time !== undefined && {
            start_time: patch.start_time,
          }),
          ...(patch.end_time !== undefined && { end_time: patch.end_time }),
        }
      : exception,
  );

const updatePeriodDurationExceptions = (exceptions, patch) =>
  exceptions.map((exception) =>
    exception.day === patch.day
      ? {
          ...exception,
          ...(patch.duration_minutes !== undefined && {
            duration_minutes: patch.duration_minutes,
          }),
        }
      : exception,
  );

// Fresh settings; a new object every call so state never shares them.
const makeHardConstraints = () => ({
  break_period: {
    // "breaks" or "none" once the school has chosen; null until then.
    // Breaks are optional: without one, classes run back to back.
    mode: null,
    start_time: makeTimeField(),
    end_time: makeTimeField(),
    day_exceptions: [],
    no_break_exceptions: [],
    // More breaks the same day: [{ id, name, start_time, end_time, days }].
    // Empty `days` means every school day. Older saved state may lack it.
    additional_breaks: [],
  },
  operational_period: {
    operational_days: [],
    start_time: makeTimeField(),
    end_time: makeTimeField(),
    day_exceptions: [],
  },
  schedule_period_duration_minutes: {
    duration_minutes: null,
    day_exceptions: [],
  },
});

const makeTeacherHours = () => ({ enabled: false, max_hours: null, teacher_exceptions: [] });

const makeSoftConstraints = () => ({
  requested_free_periods: {
    days: [],
    slots: [],
  },
  // Request-based constraints share one shape and one set of reducers
  // (see "requested time slots" below): days picked, then per-day requests.
  requested_assignments: makeRequestConstraint(),
  teacher_requested_time_windows: makeRequestConstraint(),
  hall_requested_time_windows: makeRequestConstraint(),
  course_requested_time_slots: makeRequestConstraint(),
  // Fewest and most classes a day (soft). Sent only once saved (enabled).
  schedule_periods_per_day: {
    enabled: false,
    min_periods: null,
    max_periods: null,
    day_exceptions: [],
  },
  // Most teaching hours a teacher may have in a week / a day (soft), counting
  // their lessons in other timetables. Sent only once saved (enabled).
  teacher_weekly_hours: makeTeacherHours(),
  teacher_daily_hours: makeTeacherHours(),
  // Most periods of a course a day (soft), with courses that differ.
  course_daily_frequency: { enabled: false, max_frequency: null, course_exceptions: [] },
});

const initialState = {
  schoolSemester: null,
  // The selected version as last returned by the API. Its scheduler_status
  // decides what the timetable page shows.
  timetableVersion: null,
  hard_constraints: makeHardConstraints(),
  soft_constraints: makeSoftConstraints(),
};

const dailyLimits = (state) => {
  state.soft_constraints ??= {};
  if (!state.soft_constraints.schedule_periods_per_day) {
    state.soft_constraints.schedule_periods_per_day = {
      enabled: false,
      min_periods: null,
      max_periods: null,
      day_exceptions: [],
    };
  }
  return state.soft_constraints.schedule_periods_per_day;
};

const TEACHER_HOUR_LIMITS = ["teacher_weekly_hours", "teacher_daily_hours"];

/** A teacher hours limit (weekly or daily), created when missing. */
const teacherHours = (state, constraint) => {
  if (!TEACHER_HOUR_LIMITS.includes(constraint)) return null;
  state.soft_constraints ??= {};
  state.soft_constraints[constraint] ??= makeTeacherHours();
  state.soft_constraints[constraint].teacher_exceptions ??= [];
  return state.soft_constraints[constraint];
};

const courseFrequency = (state) => {
  state.soft_constraints ??= {};
  state.soft_constraints.course_daily_frequency ??= { enabled: false, max_frequency: null, course_exceptions: [] };
  state.soft_constraints.course_daily_frequency.course_exceptions ??= [];
  return state.soft_constraints.course_daily_frequency;
};

const toCount = (value) =>
  value === null || value === undefined || value === "" ? null : Math.max(0, Math.round(Number(value)) || 0);

/** Saved settings over fresh defaults, so missing or newer fields still exist. */
const withDefaults = (defaults, saved) =>
  Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [
      key,
      saved?.[key] && typeof saved[key] === "object" ? { ...value, ...saved[key] } : value,
    ]),
  );

/** A saved snapshot in the store's current shape, for loading and comparing. */
export const normalizeConstraintSettings = (snapshot) => ({
  hard_constraints: withDefaults(makeHardConstraints(), snapshot?.hard_constraints),
  soft_constraints: withDefaults(makeSoftConstraints(), snapshot?.soft_constraints),
});

const semesterTimetableSlice = createSlice({
  name: "semesterTimetable",
  initialState,
  reducers: {
    setSchoolSemester(state, action) {
      if (state.schoolSemester?.id !== action.payload?.id) {
        state.timetableVersion = null;
      }
      state.schoolSemester = action.payload;
    },

    setTimetableVersion(state, action) {
      state.timetableVersion = action.payload ?? null;
    },

    // Settings are kept per version: loaded when a version is selected.
    // null (a version saved before settings were kept) leaves them as they are.
    loadConstraints(state, action) {
      const snapshot = action.payload;
      if (!snapshot) return;
      const settings = normalizeConstraintSettings(snapshot);
      state.hard_constraints = settings.hard_constraints;
      state.soft_constraints = settings.soft_constraints;
    },
    clearConstraint(state, action) {
      const entry = CONSTRAINT_STATE[action.payload];
      if (!entry) return;
      const defaults = entry.group === "hard_constraints" ? makeHardConstraints() : makeSoftConstraints();
      state[entry.group][entry.field] = defaults[entry.field];
    },
    // Puts back one constraint's settings, as they were before it was cleared.
    restoreConstraint(state, action) {
      const { key, value } = action.payload ?? {};
      const entry = CONSTRAINT_STATE[key];
      if (!entry || value === undefined) return;
      state[entry.group][entry.field] = value;
    },
    clearAllConstraints(state) {
      state.hard_constraints = makeHardConstraints();
      state.soft_constraints = makeSoftConstraints();
    },

    //hard constraint reducers
    setOperationalPeriodField(state, action) {
      const { field, value } = action.payload;
      const op = state.hard_constraints.operational_period;

      if (field === "operational_days") {
        const day = value;
        const index = op.operational_days.indexOf(day);

        if (index !== -1) {
          op.operational_days.splice(index, 1);
        } else {
          op.operational_days.push(day);
        }
        return;
      }

      if (field === "day_exceptions") {
        const existingDayIndex = op.day_exceptions.findIndex(
          (exception) => exception.day === value.day,
        );
        const existingDay =
          existingDayIndex !== -1 ? op.day_exceptions[existingDayIndex] : null;

        if (existingDay) {
          // A payload with only `day` toggles the exception off. An empty
          // string means the user cleared an input, which must not remove it.
          if (value.start_time === undefined && value.end_time === undefined) {
            op.day_exceptions.splice(existingDayIndex, 1);
            return;
          }

          if (value.start_time !== undefined) {
            existingDay.start_time = {
              value: value.start_time,
              isValid: value.isValid ?? null,
            };
          }
          if (value.end_time !== undefined) {
            existingDay.end_time = {
              value: value.end_time,
              isValid: value.isValid ?? null,
            };
          }
          return;
        }

        if (!existingDay) {
          const newDay = {
            day: value.day,
            start_time: makeTimeField(),
            end_time: makeTimeField(),
          };

          if (value.start_time) {
            newDay.start_time = {
              value: value.start_time,
              isValid: value.isValid ?? null,
            };
          }
          if (value.end_time) {
            newDay.end_time = {
              value: value.end_time,
              isValid: value.isValid ?? null,
            };
          }

          op.day_exceptions.push(newDay);
          return;
        }
      }
      if (op[field]) {
        op[field].value = value;
      }
    },
    setOperationalPeriodValidation(state, action) {
      const { field, value } = action.payload;
      const op = state.hard_constraints.operational_period;

      if (field === "day_exceptions") {
        op.day_exceptions = updateDayExceptions(op.day_exceptions, value);
        return;
      }

      if (op[field]) {
        op[field].isValid = value;
      }
    },
    setBreakPeriodField(state, action) {
      const { field, value } = action.payload;
      const bp = state.hard_constraints.break_period;
      if (bp.mode === "none") bp.mode = "breaks";
      if (field === "day_exceptions") {
        bp.day_exceptions = updateDayExceptions(bp.day_exceptions, value);
        return;
      }
      if (field === "no_break_exceptions") {
        bp.no_break_exceptions = value;
        return;
      }
      if (bp[field]) {
        bp[field].value = value;
      }
    },
    addAdditionalBreak(state, action) {
      const bp = state.hard_constraints.break_period;
      if (bp.mode === "none") bp.mode = "breaks";
      bp.additional_breaks ??= [];
      bp.additional_breaks.push({
        id: `break-${Date.now().toString(36)}-${bp.additional_breaks.length}`,
        name: action.payload?.name ?? "",
        start_time: action.payload?.start_time ?? null,
        end_time: action.payload?.end_time ?? null,
        days: action.payload?.days ?? [],
      });
    },
    updateAdditionalBreak(state, action) {
      const { id, patch } = action.payload;
      const bp = state.hard_constraints.break_period;
      bp.additional_breaks = (bp.additional_breaks ?? []).map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      );
    },
    removeAdditionalBreak(state, action) {
      const bp = state.hard_constraints.break_period;
      bp.additional_breaks = (bp.additional_breaks ?? []).filter(
        (item) => item.id !== action.payload.id,
      );
    },
    setBreakPeriodValidation(state, action) {
      const { field, value } = action.payload;
      const bp = state.hard_constraints.break_period;

      if (field === "day_exceptions") {
        bp.day_exceptions = updateDayExceptions(bp.day_exceptions, value);
        return;
      }
      if (bp[field]) {
        bp[field].isValid = value;
      }
    },

    //period duration
    setDefaultPeriodDuration(state, action) {
      const { duration } = action.payload;
      state.hard_constraints.schedule_period_duration_minutes.duration_minutes =
        duration;
    },
    setPeriodDurationField(state, action) {
      const { field, value } = action.payload;
      const periodDuration =
        state.hard_constraints.schedule_period_duration_minutes;
      if (field == "day_exceptions") {
        periodDuration.day_exceptions = updatePeriodDurationExceptions(
          periodDuration.day_exceptions,
          value,
        );
        return;
      }
      if (periodDuration[field]) {
        periodDuration[field].value = value;
      }
    },
    setPeriodDurationValidation(state, action) {
      const { field, value } = action.payload;
      const periodDuration =
        state.hard_constraints.schedule_period_duration_minutes;

      if (field === "day_exceptions") {
        periodDuration.day_exceptions = updatePeriodDurationExceptions(
          periodDuration.day_exceptions,
          value,
        );
        return;
      }
      if (periodDuration[field]) {
        periodDuration[field].isValid = value;
      }
    },
    addCustomPeriodDurationDays(state, action) {
      const { day } = action.payload;
      const cPds =
        state.hard_constraints.schedule_period_duration_minutes.day_exceptions;
      const eCpd = cPds.find((cPd) => cPd.day === day);
      if (eCpd) {
        toast.custom(
          <ToastWarning
            title={"Existing Day"}
            description={tr("{{day}} as already been added as the custom break day", { day })}
          />,
        );
        return;
      }
      cPds.push({
        day: day,
        duration_minutes: null,
      });
    },
    removeCustomPeriodDurationDays(state, action) {
      const { day } = action.payload;
      const cPds =
        state.hard_constraints.schedule_period_duration_minutes.day_exceptions;
      const dayIndex = cPds.findIndex((item) => item.day === day);
      if (dayIndex !== -1) {
        cPds.splice(dayIndex, 1);
      }
    },
    setCustomPeriodDuration(state, action) {
      const { day, value } = action.payload;
      const cPds =
        state.hard_constraints.schedule_period_duration_minutes.day_exceptions;
      const eCpd = cPds.find((cPd) => cPd.day === day);
      eCpd.duration_minutes = value;
    },

    //break period
    // "none" clears every break so nothing stale is sent with the timetable.
    setBreakPeriodMode(state, action) {
      const bp = state.hard_constraints.break_period;
      bp.mode = action.payload;
      if (action.payload === "none") {
        bp.start_time = makeTimeField();
        bp.end_time = makeTimeField();
        bp.day_exceptions = [];
        bp.no_break_exceptions = [];
        bp.additional_breaks = [];
      }
    },
    setDefaultBreakPeriodField(state, action) {
      const { field, value } = action.payload;
      const breakPeriod = state.hard_constraints.break_period;
      // Setting a break time means the school has breaks after all.
      if (value && breakPeriod.mode === "none") breakPeriod.mode = "breaks";
      if (field === "start_time") {
        breakPeriod.start_time.value = value;
      }
      if (field === "end_time") {
        breakPeriod.end_time.value = value;
      }
    },
    setDefaultBreakPeriodFieldValidation(state, action) {
      const { field, value } = action.payload;
      const breakPeriod = state.hard_constraints.break_period;
      if (field === "start_time") {
        breakPeriod.start_time.isValid = value;
      }
      if (field === "end_time") {
        breakPeriod.end_time.isValid = value;
      }
    },
    addNoBreakPeriodDays(state, action) {
      const { day } = action.payload;
      const noBreakDays =
        state.hard_constraints.break_period.no_break_exceptions;
      if (!noBreakDays.includes(day)) {
        noBreakDays.push(day);
      } else {
        toast.custom(
          <ToastWarning
            title={"Existing Day"}
            description={tr("{{day}} already exists you can only add days that has not been already added", { day })}
          />,
        );
      }
    },
    removeNoBreakPeriodDays(state, action) {
      const { day } = action.payload;
      const noBreakDays =
        state.hard_constraints.break_period.no_break_exceptions;

      const dayIndex = noBreakDays.indexOf(day);
      if (dayIndex !== -1) {
        noBreakDays.splice(dayIndex, 1);
      }
    },
    addCustomBreakDays(state, action) {
      const { day } = action.payload;
      const cBreakDays = state.hard_constraints.break_period.day_exceptions;
      const eCBDay = cBreakDays.find((cBreakDay) => cBreakDay.day == day);
      if (eCBDay) {
        toast.custom(
          <ToastWarning
            title={"Existing Day"}
            description={tr("{{day}} as already been added as the custom break day", { day })}
          />,
        );
        return;
      }
      cBreakDays.push({
        day: day,
        start_time: makeTimeField(),
        end_time: makeTimeField(),
      });
    },
    removeCustomBreakDays(state, action) {
      const { day } = action.payload;
      const customBreakDays =
        state.hard_constraints.break_period.day_exceptions;
      const dayIndex = customBreakDays.findIndex((item) => item.day === day);
      if (dayIndex !== -1) {
        customBreakDays.splice(dayIndex, 1);
      }
    },
    setCustomBreakPeriod(state, action) {
      const { day, value, field } = action.payload;
      const cBreakDays = state.hard_constraints.break_period.day_exceptions;
      const existingCBreakDays = cBreakDays.find(
        (cBreakDay) => cBreakDay.day === day,
      );
      if (!existingCBreakDays) {
        return;
      }
      if (existingCBreakDays) {
        if (field === "start_time") {
          existingCBreakDays.start_time.value = value;
        }
        if (field === "end_time") {
          existingCBreakDays.end_time.value = value;
        }
      }
    },
    setCustomBreakPeriodValidation(state, action) {
      const { day, value, field } = action.payload;
      const cBreakDays = state.hard_constraints.break_period.day_exceptions;
      const cBreakDay = cBreakDays.find((cBreakDay) => cBreakDay.day === day);
      if (!cBreakDay) {
        return;
      }
      if (field === "start_time") {
        cBreakDay.start_time.isValid = value;
      }

      if (field === "end_time") {
        cBreakDay.end_time.isValid = value;
      }
    },

    //soft constraint reducers
    addRequestedFreePeriodDays(state, action) {
      const { day } = action.payload;
      const rF = state.soft_constraints.requested_free_periods;
      if (!rF.days.includes(day)) {
        rF.days.push(day);
      } else {
        toast.custom(
          <ToastWarning
            title={"Existing Day"}
            description={tr("{{day}} already exists you can only add days that has not been already added", { day })}
          />,
        );
      }
    },
    removeRequestedFreePeriodDays(state, action) {
      const { day } = action.payload;
      const rF = state.soft_constraints.requested_free_periods;

      const dayIndex = rF.days.indexOf(day);
      if (dayIndex !== -1) {
        rF.days.splice(dayIndex, 1);
      }

      const slotIndex = rF.slots.findIndex((item) => item.day === day);
      if (slotIndex !== -1) {
        rF.slots.splice(slotIndex, 1);
      }
    },
    addRequestedFreePeriodSlot(state, action) {
      const { day } = action.payload;
      const rFSlots = state.soft_constraints.requested_free_periods.slots;
      const rF = state.soft_constraints.requested_free_periods;
      const existingDaySlot = rFSlots.find((item) => item.day === day);

      if (!rF.days.includes(day)) {
        toast.custom(
          <ToastWarning
            title={"Day Not Found"}
            description={tr("{{day}} has not been added as one of the free period days add it before creating slot", { day })}
          />,
        );
      }
      const newSlotDetail = {
        id: `slot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        start_time: makeTimeField(),
        end_time: makeTimeField(),
      };

      if (existingDaySlot) {
        existingDaySlot.slots.push(newSlotDetail);
      } else {
        rFSlots.push({
          day: day,
          slots: [newSlotDetail],
        });
      }
    },
    removeRequestedFreePeriodSlot(state, action) {
      const { day, slotId } = action.payload;
      const rFSlots = state.soft_constraints.requested_free_periods.slots;
      const existingDaySlot = rFSlots.find((item) => item.day === day);

      if (existingDaySlot) {
        existingDaySlot.slots = existingDaySlot.slots.filter(
          (slot) => slot.id !== slotId,
        );

        if (existingDaySlot.slots.length === 0) {
          const index = rFSlots.indexOf(existingDaySlot);
          rFSlots.splice(index, 1);
        }
      }
    },
    setRequestedFreePeriodSlot(state, action) {
      const { day, slotId, field, value } = action.payload;
      const rFSlots = state.soft_constraints.requested_free_periods.slots;
      const existingDaySlot = rFSlots.find((item) => item.day === day);

      if (existingDaySlot) {
        const targetSlot = existingDaySlot.slots.find(
          (slot) => slot.id === slotId,
        );

        if (targetSlot) {
          if (field === "start_time") {
            targetSlot.start_time.value = value;
          }

          if (field === "end_time") {
            targetSlot.end_time.value = value;
          }
        }
      }
    },
    setRequestedFreePeriodValidation(state, action) {
      const { day, slotId, field, value } = action.payload;
      const rFSlots = state.soft_constraints.requested_free_periods.slots;
      const existingDaySlot = rFSlots.find((item) => item.day === day);

      if (existingDaySlot) {
        const targetSlot = existingDaySlot.slots.find(
          (slot) => slot.id === slotId,
        );

        if (targetSlot) {
          if (field === "start_time") {
            targetSlot.start_time.isValid = value;
          }

          if (field === "end_time") {
            targetSlot.end_time.isValid = value;
          }
        }
      }
    },
    /** Make a generated period free on a day, or no longer free if it already is. */
    toggleRequestedFreePeriod(state, action) {
      const { day, start_time, end_time } = action.payload;
      const rF = state.soft_constraints.requested_free_periods;
      if (!rF.days.includes(day)) rF.days.push(day);
      let entry = rF.slots.find((item) => item.day === day);
      if (!entry) {
        entry = { day, slots: [] };
        rF.slots.push(entry);
      }
      const index = entry.slots.findIndex(
        (slot) => slot.start_time?.value === start_time && slot.end_time?.value === end_time,
      );
      if (index !== -1) {
        entry.slots.splice(index, 1);
        return;
      }
      entry.slots.push({
        id: `slot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        start_time: { value: start_time, isValid: true },
        end_time: { value: end_time, isValid: true },
      });
    },
    removeAllRequestedFreePeriodSlotsByDay(state, action) {
      const { day } = action.payload;
      const rFSlots = state.soft_constraints.requested_free_periods.slots;
      const existingDaySlot = rFSlots.find((item) => item.day === day);
      existingDaySlot.slots = [];
    },

    //requested assignment
    addRequestedAssignmentDays(state, action) {
      const { day } = action.payload;
      const rF = state.soft_constraints.requested_assignments;
      if (!rF.days.includes(day)) {
        rF.days.push(day);
      } else {
        toast.custom(
          <ToastWarning
            title={"Existing Day"}
            description={tr("{{day}} already exists you can only add days that has not been already added", { day })}
          />,
        );
      }
    },
    removeRequestedAssignmentDays(state, action) {
      const { day } = action.payload;
      const rF = state.soft_constraints.requested_assignments;

      const dayIndex = rF.days.indexOf(day);
      if (dayIndex !== -1) {
        rF.days.splice(dayIndex, 1);
      }

      const slotIndex = rF.slots.findIndex((item) => item.day === day);
      if (slotIndex !== -1) {
        rF.slots.splice(slotIndex, 1);
      }
    },
    addRequestedAssigmentSlot(state, action) {
      const { day } = action.payload;
      const rASlots = state.soft_constraints.requested_assignments.slots;
      const rA = state.soft_constraints.requested_assignments;
      const existingDaySlot = rASlots.find((item) => item.day === day);

      if (!rA.days.includes(day)) {
        toast.custom(
          <ToastWarning
            title={"Day Not Found"}
            description={tr("{{day}} has not been added as one of the free period days add it before creating slot", { day })}
          />,
        );
      }
      const newSlotDetail = {
        id: `slot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        start_time: makeTimeField(),
        end_time: makeTimeField(),
        course_id: null,
        hall_id: null,
        teacher_id: null,
      };

      if (existingDaySlot) {
        existingDaySlot.slots.push(newSlotDetail);
      } else {
        rASlots.push({
          day: day,
          slots: [newSlotDetail],
        });
      }
    },
    removeRequestedAssignmentSlot(state, action) {
      const { day, slotId } = action.payload;
      const rASlots = state.soft_constraints.requested_assignments.slots;
      const existingDaySlot = rASlots.find((item) => item.day === day);

      if (existingDaySlot) {
        existingDaySlot.slots = existingDaySlot.slots.filter(
          (slot) => slot.id !== slotId,
        );

        if (existingDaySlot.slots.length === 0) {
          const index = rASlots.indexOf(existingDaySlot);
          rASlots.splice(index, 1);
        }
      }
    },
    setRequestedAssignmentSlot(state, action) {
      const { day, slotId, field, value } = action.payload;
      const rASlots = state.soft_constraints.requested_assignments.slots;
      const existingDaySlot = rASlots.find((item) => item.day === day);

      if (existingDaySlot) {
        const targetSlot = existingDaySlot.slots.find(
          (slot) => slot.id === slotId,
        );

        if (targetSlot) {
          if (field === "start_time") {
            targetSlot.start_time.value = value;
          }

          if (field === "end_time") {
            targetSlot.end_time.value = value;
          }
          if (field === "course_id") {
            targetSlot.course_id = value;
          }
          if (field === "hall_id") {
            targetSlot.hall_id = value;
          }
          if (field === "teacher_id") {
            targetSlot.teacher = value;
          }
        }
      }
    },
    setRequestedAssignmentValidation(state, action) {
      const { day, slotId, field, value } = action.payload;
      const rASlots = state.soft_constraints.requested_assignments.slots;
      const existingDaySlot = rASlots.find((item) => item.day === day);

      if (existingDaySlot) {
        const targetSlot = existingDaySlot.slots.find(
          (slot) => slot.id === slotId,
        );

        if (targetSlot) {
          if (field === "start_time") {
            targetSlot.start_time.isValid = value;
          }

          if (field === "end_time") {
            targetSlot.end_time.isValid = value;
          }
        }
      }
    },
    removeAllRequestedAssignmentSlotsByDay(state, action) {
      const { day } = action.payload;
      const rASlots = state.soft_constraints.requested_assignments.slots;
      const existingDaySlot = rASlots.find((item) => item.day === day);
      existingDaySlot.slots = [];
    },

    //requested time slots (teacher, hall, course, assignment)
    addRequestDay(state, action) {
      const { constraint, day } = action.payload;
      const entry = requestEntry(state, constraint);
      if (!entry.days.includes(day)) entry.days.push(day);
    },
    removeRequestDay(state, action) {
      const { constraint, day } = action.payload;
      const entry = requestEntry(state, constraint);
      entry.days = entry.days.filter((item) => item !== day);
      entry.slots = entry.slots.filter((item) => item.day !== day);
    },
    addRequestSlot(state, action) {
      const { constraint, day, preset = {} } = action.payload;
      const entry = requestEntry(state, constraint);
      if (!entry.days.includes(day)) entry.days.push(day);
      const request = {
        id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        start_time: null,
        end_time: null,
        teacher_id: null,
        hall_id: null,
        course_id: null,
        ...preset,
      };
      const dayEntry = entry.slots.find((item) => item.day === day);
      if (dayEntry) dayEntry.slots.push(request);
      else entry.slots.push({ day, slots: [request] });
    },
    updateRequestSlot(state, action) {
      const { constraint, day, slotId, changes } = action.payload;
      const dayEntry = requestEntry(state, constraint).slots.find(
        (item) => item.day === day,
      );
      const request = dayEntry?.slots.find((item) => item.id === slotId);
      if (request) Object.assign(request, changes);
    },
    removeRequestSlot(state, action) {
      const { constraint, day, slotId } = action.payload;
      const entry = requestEntry(state, constraint);
      const dayEntry = entry.slots.find((item) => item.day === day);
      if (!dayEntry) return;
      dayEntry.slots = dayEntry.slots.filter((item) => item.id !== slotId);
      if (dayEntry.slots.length === 0) {
        entry.slots = entry.slots.filter((item) => item.day !== day);
      }
    },
    clearRequestDay(state, action) {
      const { constraint, day } = action.payload;
      const entry = requestEntry(state, constraint);
      entry.slots = entry.slots.filter((item) => item.day !== day);
    },
    /**
     * The teachers a constraint's requests may name (teacher time windows).
     * Dropping a teacher removes the windows saved for them.
     */
    setRequestTeachers(state, action) {
      const { constraint, teacherIds } = action.payload;
      const entry = requestEntry(state, constraint);
      const keep = new Set(teacherIds.map(String));
      entry.teacher_ids = [...keep];
      entry.slots = entry.slots
        .map((dayEntry) => ({
          ...dayEntry,
          slots: dayEntry.slots.filter((request) => !request.teacher_id || keep.has(String(request.teacher_id))),
        }))
        .filter((dayEntry) => dayEntry.slots.length > 0);
    },

    /**
     * The courses a constraint's requests may name (course time slots).
     * Dropping a course removes the slots saved for it.
     */
    setRequestCourses(state, action) {
      const { constraint, courseIds } = action.payload;
      const entry = requestEntry(state, constraint);
      const keep = new Set(courseIds.map(String));
      entry.course_ids = [...keep];
      entry.slots = entry.slots
        .map((dayEntry) => ({
          ...dayEntry,
          slots: dayEntry.slots.filter((request) => !request.course_id || keep.has(String(request.course_id))),
        }))
        .filter((dayEntry) => dayEntry.slots.length > 0);
    },

    /**
     * The halls a constraint's requests may name (hall time windows).
     * Dropping a hall removes the windows saved for it.
     */
    setRequestHalls(state, action) {
      const { constraint, hallIds } = action.payload;
      const entry = requestEntry(state, constraint);
      const keep = new Set(hallIds.map(String));
      entry.hall_ids = [...keep];
      entry.slots = entry.slots
        .map((dayEntry) => ({
          ...dayEntry,
          slots: dayEntry.slots.filter((request) => !request.hall_id || keep.has(String(request.hall_id))),
        }))
        .filter((dayEntry) => dayEntry.slots.length > 0);
    },

    /* Classes per day (schedule_periods_per_day) ------------------------- */
    setDailyClassLimits(state, action) {
      const limits = dailyLimits(state);
      const { min_periods, max_periods } = action.payload;
      if (min_periods !== undefined) limits.min_periods = toCount(min_periods);
      if (max_periods !== undefined) limits.max_periods = toCount(max_periods);
    },
    addDailyClassLimitDay(state, action) {
      const limits = dailyLimits(state);
      const { day } = action.payload;
      if (limits.day_exceptions.some((item) => item.day === day)) return;
      // Starts from the default so only what differs has to change.
      limits.day_exceptions.push({ day, min_periods: limits.min_periods, max_periods: limits.max_periods });
    },
    removeDailyClassLimitDay(state, action) {
      const limits = dailyLimits(state);
      limits.day_exceptions = limits.day_exceptions.filter((item) => item.day !== action.payload.day);
    },
    setDailyClassLimitDay(state, action) {
      const { day, min_periods, max_periods } = action.payload;
      const exception = dailyLimits(state).day_exceptions.find((item) => item.day === day);
      if (!exception) return;
      if (min_periods !== undefined) exception.min_periods = toCount(min_periods);
      if (max_periods !== undefined) exception.max_periods = toCount(max_periods);
    },
    setDailyClassLimitsEnabled(state, action) {
      dailyLimits(state).enabled = Boolean(action.payload);
    },

    /* Teacher weekly and daily hours: payload names the `constraint` ------ */
    setTeacherHoursMax(state, action) {
      const hours = teacherHours(state, action.payload.constraint);
      if (hours) hours.max_hours = toCount(action.payload.value);
    },
    toggleTeacherHoursException(state, action) {
      const hours = teacherHours(state, action.payload.constraint);
      if (!hours) return;
      const { teacher_id, teacher_name } = action.payload;
      const id = String(teacher_id);
      if (hours.teacher_exceptions.some((item) => String(item.teacher_id) === id)) {
        hours.teacher_exceptions = hours.teacher_exceptions.filter((item) => String(item.teacher_id) !== id);
        return;
      }
      // Starts from the default so only what differs has to change.
      hours.teacher_exceptions.push({ teacher_id, teacher_name: teacher_name ?? null, max_hours: hours.max_hours });
    },
    setTeacherHoursException(state, action) {
      const { constraint, teacher_id, max_hours } = action.payload;
      const exception = teacherHours(state, constraint)?.teacher_exceptions.find((item) => String(item.teacher_id) === String(teacher_id));
      if (exception) exception.max_hours = toCount(max_hours);
    },
    /* Course daily frequency (course_daily_frequency) -------------------- */
    setCourseFrequencyMax(state, action) {
      courseFrequency(state).max_frequency = toCount(action.payload);
    },
    toggleCourseFrequencyException(state, action) {
      const limits = courseFrequency(state);
      const { course_id, course_title } = action.payload;
      const id = String(course_id);
      if (limits.course_exceptions.some((item) => String(item.course_id) === id)) {
        limits.course_exceptions = limits.course_exceptions.filter((item) => String(item.course_id) !== id);
        return;
      }
      // Starts from the default so only what differs has to change.
      limits.course_exceptions.push({ course_id, course_title: course_title ?? null, max_frequency: limits.max_frequency });
    },
    setCourseFrequencyException(state, action) {
      const { course_id, max_frequency } = action.payload;
      const exception = courseFrequency(state).course_exceptions.find((item) => String(item.course_id) === String(course_id));
      if (exception) exception.max_frequency = toCount(max_frequency);
    },
    setCourseFrequencyEnabled(state, action) {
      courseFrequency(state).enabled = Boolean(action.payload);
    },
    setTeacherHoursEnabled(state, action) {
      const hours = teacherHours(state, action.payload.constraint);
      if (hours) hours.enabled = Boolean(action.payload.enabled);
    },
  },
});

export const {
  loadConstraints,
  clearConstraint,
  setTeacherHoursMax,
  setCourseFrequencyMax,
  toggleCourseFrequencyException,
  setCourseFrequencyException,
  setCourseFrequencyEnabled,
  toggleTeacherHoursException,
  setTeacherHoursException,
  setTeacherHoursEnabled,
  clearAllConstraints,
  restoreConstraint,
  addRequestDay,
  removeRequestDay,
  addRequestSlot,
  updateRequestSlot,
  removeRequestSlot,
  clearRequestDay,
  setRequestTeachers,
  setRequestCourses,
  setRequestHalls,
  setSchoolSemester,
  setBreakPeriodMode,
  setTimetableVersion,
  setOperationalPeriodField,
  setOperationalPeriodValidation,
  setBreakPeriodField,
  setBreakPeriodValidation,
  addAdditionalBreak,
  updateAdditionalBreak,
  removeAdditionalBreak,
  setPeriodDurationField,
  setPeriodDurationValidation,
  addRequestedFreePeriodDays,
  removeRequestedFreePeriodDays,
  addRequestedFreePeriodSlot,
  removeRequestedFreePeriodSlot,
  setRequestedFreePeriodSlot,
  setRequestedFreePeriodValidation,
  removeAllRequestedFreePeriodSlotsByDay,
  toggleRequestedFreePeriod,
  setDefaultBreakPeriodField,
  setDefaultBreakPeriodFieldValidation,
  removeNoBreakPeriodDays,
  addNoBreakPeriodDays,
  addCustomBreakDays,
  removeCustomBreakDays,
  setCustomBreakPeriodValidation,
  setCustomBreakPeriod,
  setDefaultPeriodDuration,
  addCustomPeriodDurationDays,
  removeCustomPeriodDurationDays,
  setCustomPeriodDuration,
  addRequestedAssignmentDays,
  removeRequestedAssignmentDays,
  addRequestedAssigmentSlot,
  removeRequestedAssignmentSlot,
  setRequestedAssignmentSlot,
  setRequestedAssignmentValidation,
  removeAllRequestedAssignmentSlotsByDay,
  setDailyClassLimits,
  addDailyClassLimitDay,
  removeDailyClassLimitDay,
  setDailyClassLimitDay,
  setDailyClassLimitsEnabled,
} = semesterTimetableSlice.actions;

export default semesterTimetableSlice.reducer;
