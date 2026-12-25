import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useGetSchoolBranchSetting } from "../schoolBranchSetting/useGetSchoolBranchSetting";

export const EXAM_TIMETABLE_DEFAULT_KEYS = Object.freeze({
  duration: "examTimetable.session_duration",
  start_time: "examTimetable.day_start",
  end_time: "examTimetable.day_end",
});

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * The Exam Timetable Settings from App Configuration: { start_time,
 * end_time, duration }, or null while loading, on error, or when a value is
 * missing or unusable (the workspace then keeps its built-in defaults).
 */
export function useExamTimetableDefaults() {
  const settings = useGetSchoolBranchSetting();
  const all = (settings.data?.data ?? []).flatMap((category) => category?.setting ?? []);
  const valueOf = (key) => all.find((item) => item?.key === key)?.value ?? null;
  const start = valueOf(EXAM_TIMETABLE_DEFAULT_KEYS.start_time);
  const end = valueOf(EXAM_TIMETABLE_DEFAULT_KEYS.end_time);
  const duration = Number(valueOf(EXAM_TIMETABLE_DEFAULT_KEYS.duration));
  const usable = TIME.test(String(start)) && TIME.test(String(end)) && start < end && duration > 0;
  return usable ? { start_time: start, end_time: end, duration } : null;
}

/** Loads the Exam Timetable Settings into a timetable kind's constraints whenever they change. */
export function useApplyExamTimetableDefaults(kind) {
  const dispatch = useDispatch();
  const defaults = useExamTimetableDefaults();
  const signature = defaults ? `${defaults.start_time}-${defaults.end_time}-${defaults.duration}` : null;
  useEffect(() => {
    if (defaults) dispatch(kind.actions.setDefaults(defaults));
    // Applied again only when a value changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, kind.id]);
}
