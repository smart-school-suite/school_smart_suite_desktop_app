import { createSlice } from "@reduxjs/toolkit";

/**
 * Exam timetable page state: the exam being worked on, the selected version
 * (as last returned by the API; its scheduler_status decides what the page
 * shows) and the constraints the next generation is sent with.
 *
 * Constraint values are stored in the shape the API takes (see
 * utils/examTimetable/buildRequest), so the request is a direct copy.
 */
/** The built-in defaults, until the Exam Timetable Settings are loaded. */
export const BUILT_IN_DEFAULTS = Object.freeze({ start_time: "08:00", end_time: "17:00", duration: 120 });

/**
 * A fresh set of constraints. `defaults` are the school's Exam Timetable
 * Settings ({ start_time, end_time, duration }); the built-in ones otherwise.
 */
export const defaultConstraints = (defaults = BUILT_IN_DEFAULTS) => ({
  operational_period: {
    start_time: defaults?.start_time ?? BUILT_IN_DEFAULTS.start_time,
    end_time: defaults?.end_time ?? BUILT_IN_DEFAULTS.end_time,
    date_exceptions: [], // [{ date, start_time, end_time }]
    date_exclusions: [], // ["Y-m-d"]
  },
  session_duration: {
    duration: Number(defaults?.duration) || BUILT_IN_DEFAULTS.duration,
    course_exceptions: [], // [{ course_id, duration }]
  },
  student_daily_load_range: {
    enabled: false,
    min_sessions: 1,
    max_sessions: 2,
    date_exceptions: [], // [{ date, min_sessions, max_sessions }]
  },
  candidates_per_invigilator: null,
  // Request lists: entries carry a client id so rows can be edited and removed.
  course_requested_slot: [], // [{ id, course_id, date, start_time, end_time }]
  requested_assignment: [], // [{ id, course_id, date, start_time, end_time, hall_ids, invigilator_ids }]
  hall_requested_slot: [], // [{ id, hall_id, date, start_time, end_time }]
  invigilator_requested_slot: [], // [{ id, invigilator_id, date, start_time, end_time }]
});

export const REQUEST_LIST_KEYS = [
  "course_requested_slot",
  "requested_assignment",
  "hall_requested_slot",
  "invigilator_requested_slot",
];

const initialState = {
  exam: null,
  timetableVersion: null,
  // The school's Exam Timetable Settings once loaded; constraints start from them.
  defaults: null,
  constraints: defaultConstraints(),
};

let nextId = 0;
const newId = () => `req-${Date.now().toString(36)}-${(nextId++).toString(36)}`;

/**
 * The page state of a generated timetable of exams. The exam timetable and
 * the resit timetable use the same reducers; for resits `exam` holds the
 * selected resit exam.
 */
export const createExamTimetableSlice = (name) => createSlice({
  name,
  initialState,
  reducers: {
    setTimetableExam(state, action) {
      if (state.exam?.id !== action.payload?.id) {
        state.timetableVersion = null;
        // Requests and course or date specific settings belong to one exam.
        const kept = state.constraints ?? defaultConstraints(state.defaults ?? undefined);
        state.constraints = {
          ...defaultConstraints(state.defaults ?? undefined),
          operational_period: { ...kept.operational_period, date_exceptions: [], date_exclusions: [] },
          session_duration: { ...kept.session_duration, course_exceptions: [] },
          student_daily_load_range: { ...kept.student_daily_load_range, date_exceptions: [] },
          candidates_per_invigilator: kept.candidates_per_invigilator ?? null,
        };
      }
      state.exam = action.payload ?? null;
    },
    setExamTimetableVersion(state, action) {
      state.timetableVersion = action.payload ?? null;
    },
    /** Replaces one constraint's value, e.g. { key: "session_duration", value: {...} }. */
    setExamConstraint(state, action) {
      const { key, value } = action.payload;
      state.constraints ??= defaultConstraints();
      state.constraints[key] = value;
    },
    /** Merges fields into an object constraint. */
    patchExamConstraint(state, action) {
      const { key, patch } = action.payload;
      state.constraints ??= defaultConstraints();
      state.constraints[key] = { ...(state.constraints[key] ?? {}), ...patch };
    },
    addExamRequest(state, action) {
      const { key, entry } = action.payload;
      state.constraints[key] = [...(state.constraints[key] ?? []), { id: newId(), ...entry }];
    },
    updateExamRequest(state, action) {
      const { key, id, patch } = action.payload;
      state.constraints[key] = (state.constraints[key] ?? []).map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry,
      );
    },
    removeExamRequest(state, action) {
      const { key, id } = action.payload;
      state.constraints[key] = (state.constraints[key] ?? []).filter((entry) => entry.id !== id);
    },
    /**
     * Loads a version's saved settings: every constraint it saved, the rest
     * from the school's defaults.
     */
    loadExamConstraints(state, action) {
      state.constraints = { ...defaultConstraints(state.defaults ?? undefined), ...(action.payload ?? {}) };
    },
    resetExamConstraint(state, action) {
      state.constraints[action.payload] = defaultConstraints(state.defaults ?? undefined)[action.payload];
    },
    /**
     * Loads the Exam Timetable Settings ({ start_time, end_time, duration }).
     * The exam hours and exam length take them only while they still hold the
     * previous defaults, so a value changed in the workspace is kept.
     */
    setExamDefaults(state, action) {
      const next = action.payload;
      if (!next) return;
      const previous = state.defaults ?? BUILT_IN_DEFAULTS;
      state.constraints ??= defaultConstraints(next);
      const op = state.constraints.operational_period;
      if (op.start_time === previous.start_time && op.end_time === previous.end_time) {
        op.start_time = next.start_time;
        op.end_time = next.end_time;
      }
      if (Number(state.constraints.session_duration.duration) === Number(previous.duration)) {
        state.constraints.session_duration.duration = next.duration;
      }
      state.defaults = next;
    },
  },
});

const examTimetableSlice = createExamTimetableSlice("examTimetable");

export const {
  setTimetableExam,
  setExamTimetableVersion,
  setExamConstraint,
  patchExamConstraint,
  addExamRequest,
  updateExamRequest,
  removeExamRequest,
  resetExamConstraint,
  loadExamConstraints,
  setExamDefaults,
} = examTimetableSlice.actions;

export default examTimetableSlice.reducer;
