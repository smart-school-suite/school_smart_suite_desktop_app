import { useDispatch } from "react-redux";
import { TimetableResolution } from "../DrawerContent/SemesterTimetable/Error/SemesterTimetableError";
import { useKindState, useTimetableKind } from "./TimetableKindContext";
import { tr } from "../i18n/T";

// The exam API groups problems by date ("general" when not tied to one);
// the shared drawer reads days, so dates are presented as its days.
const withDayLabel = (item) => ({
  ...item,
  day: item.date ?? "general",
  day_label: item.date_label ?? tr("Whole exam period"),
});

// Exam hours share the semester's constraint key; renamed so the drawer words
// them as exam hours, not school hours.
const withExamType = (issue) =>
  /^operational_period(_violation)?$/.test(issue.type ?? "") ? { ...issue, type: `exam_${issue.type}` } : issue;

const EXAM_COPY = {
  get searchPlaceholder() { return tr("Search courses, halls, invigilators or problems…"); },
  get searchHint() { return tr("Try a course, hall, invigilator or problem name."); },
};

export const normalizeExamSolutions = (insight) =>
  insight && {
    ...insight,
    summary: { ...insight.summary, days_affected: insight.summary?.dates_affected ?? [] },
    days: (insight.dates ?? []).map((date) => ({
      ...withDayLabel(date),
      problems: (date.problems ?? []).map((problem) => ({
        ...withDayLabel(problem),
        issues: (problem.issues ?? []).map((issue) => withExamType(withDayLabel(issue))),
      })),
    })),
  };

/**
 * Drawer: problems of an exam timetable version and their solutions. Picking
 * solutions and applying them generates a new version; this one stays.
 */
function DiagnosticWrapper({ handleClose }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const version = useKindState((state) => state.timetableVersion);
  const query = kind.queries.useSolutions(version?.id);
  const apply = kind.mutations.useApplySolutions();

  return (
    <TimetableResolution
      version={version}
      query={query}
      apply={apply}
      normalize={normalizeExamSolutions}
      copy={EXAM_COPY}
      onOpenVersion={(newVersion) => dispatch(kind.actions.setVersion(newVersion))}
      handleClose={handleClose}
    />
  );
}
export default DiagnosticWrapper;
