// Which constraints a timetable version has configured, how to clear one,
// and the snapshot of settings saved on the version (see
// useVersionConstraintSync). Keys are the constraint keys the API lists.

const hasDays = (entry) =>
  (entry?.days?.length ?? 0) > 0 || (entry?.slots ?? []).some((day) => (day.slots?.length ?? 0) > 0);

/** constraint key → where its settings live and when they count as set. */
export const CONSTRAINT_STATE = {
  operational_period: {
    group: "hard_constraints",
    field: "operational_period",
    isSet: (value) =>
      Boolean(value?.start_time?.value || value?.end_time?.value) ||
      (value?.operational_days?.length ?? 0) > 0 ||
      (value?.day_exceptions?.length ?? 0) > 0,
  },
  schedule_period_duration_minutes: {
    group: "hard_constraints",
    field: "schedule_period_duration_minutes",
    isSet: (value) => Boolean(value?.duration_minutes) || (value?.day_exceptions?.length ?? 0) > 0,
  },
  break_period: {
    group: "hard_constraints",
    field: "break_period",
    // "No break periods" is a choice too.
    isSet: (value) =>
      Boolean(value?.mode) ||
      Boolean(value?.start_time?.value || value?.end_time?.value) ||
      (value?.additional_breaks?.length ?? 0) > 0,
  },
  requested_free_period: {
    group: "soft_constraints",
    field: "requested_free_periods",
    isSet: hasDays,
  },
  teacher_requested_time_windows: {
    group: "soft_constraints",
    field: "teacher_requested_time_windows",
    isSet: hasDays,
  },
  hall_requested_time_windows: {
    group: "soft_constraints",
    field: "hall_requested_time_windows",
    isSet: hasDays,
  },
  course_requested_time_slots: {
    group: "soft_constraints",
    field: "course_requested_time_slots",
    isSet: hasDays,
  },
  requested_assignments: {
    group: "soft_constraints",
    field: "requested_assignments",
    isSet: hasDays,
  },
  schedule_periods_per_day: {
    group: "soft_constraints",
    field: "schedule_periods_per_day",
    isSet: (value) => Boolean(value?.enabled),
  },
  teacher_weekly_hours: {
    group: "soft_constraints",
    field: "teacher_weekly_hours",
    isSet: (value) => Boolean(value?.enabled),
  },
  course_daily_frequency: {
    group: "soft_constraints",
    field: "course_daily_frequency",
    isSet: (value) => Boolean(value?.enabled),
  },
  teacher_daily_hours: {
    group: "soft_constraints",
    field: "teacher_daily_hours",
    isSet: (value) => Boolean(value?.enabled),
  },
};

const groups = (hard, soft) => ({ hard_constraints: hard ?? {}, soft_constraints: soft ?? {} });

export const isConstraintConfigured = (key, hard, soft) => {
  const entry = CONSTRAINT_STATE[key];
  return Boolean(entry?.isSet(groups(hard, soft)[entry.group]?.[entry.field]));
};

export const configuredConstraintKeys = (hard, soft) =>
  Object.keys(CONSTRAINT_STATE).filter((key) => isConstraintConfigured(key, hard, soft));

/** What is saved on a version: its settings and which constraints are set. */
export const constraintSnapshot = (hard, soft) => ({
  hard_constraints: hard,
  soft_constraints: soft,
  configured: configuredConstraintKeys(hard, soft),
});

/** JSON with sorted keys: the database may reorder keys of saved settings. */
export const stableStringify = (value) => {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
};

/** The settings part of a snapshot, comparable across saves. */
export const settingsKey = (snapshot) =>
  snapshot
    ? stableStringify({
        hard_constraints: snapshot.hard_constraints ?? {},
        soft_constraints: snapshot.soft_constraints ?? {},
      })
    : null;
