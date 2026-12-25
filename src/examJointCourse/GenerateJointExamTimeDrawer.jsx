import { eachDayOfInterval, format, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import ConstraintWizard from "../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { useJointCourseKind } from "./jointCourseKinds";
import "../styles/jointCourseSlots.css";
import ChooseDurationStep from "./steps/ChooseDurationStep";
import PickTimeStep from "./steps/PickTimeStep";
import ReviewTimeStep from "./steps/ReviewTimeStep";
import { tr } from "../i18n/T";

const FLOW = [
  { step: "CHOOSE", get label() { return tr("Dates, length and hours"); }, component: ChooseDurationStep },
  { step: "PICK", get label() { return tr("Pick a time"); }, component: PickTimeStep },
  { step: "REVIEW", get label() { return tr("Review and save"); }, component: ReviewTimeStep },
];

/** The dates inside the exam period of every linked specialty. */
export const sharedExamDates = (specialties = []) => {
  const periods = specialties.map((item) => item.exam_period ?? {});
  if (!periods.length || periods.some((period) => !period.start_date || !period.end_date)) return [];
  const start = periods.map((period) => period.start_date).sort().at(-1);
  const end = periods.map((period) => period.end_date).sort()[0];
  if (start > end) return [];
  return eachDayOfInterval({ start: parseISO(start), end: parseISO(end) }).map((day) => format(day, "yyyy-MM-dd"));
};

/**
 * Finds the times a joint exam can take place for every linked specialty
 * and saves the one the user picks, like the semester joint course drawer.
 */
function GenerateJointExamTimeDrawer({ handleClose, drawerData }) {
  // After "Fix the dates" the course comes back with the moved exam periods.
  const [fixedCourse, setFixedCourse] = useState(null);
  const course = fixedCourse ?? drawerData?.course;
  const dates = useMemo(() => sharedExamDates(course?.specialties), [course?.specialties]);
  const [form, setForm] = useState(() => ({
    dates,
    duration: course?.slot?.duration_minutes ?? 120,
    start_time: "08:00",
    end_time: "17:00",
  }));
  const [proposal, setProposal] = useState(null);
  const [pick, setPick] = useState(null);
  const kind = useJointCourseKind();
  const generate = kind.hooks.useGenerate();

  const updateForm = (changes) => {
    setForm((current) => ({ ...current, ...changes }));
    setProposal(null);
    setPick(null);
  };

  const runGenerate = (onDone) =>
    generate.mutate(
      {
        examJointCourseId: course.id,
        payload: {
          duration: Number(form.duration),
          start_time: form.start_time,
          end_time: form.end_time,
          // Every shared date is the default, so only narrow when some are left out.
          ...(form.dates.length && form.dates.length < dates.length ? { dates: [...form.dates].sort() } : {}),
        },
      },
      {
        onSuccess: (response) => {
          const data = response?.data ?? null;
          // When the results arrived, so step 2 can show how much of their life is left.
          setProposal(data && { ...data, received_at: Date.now() });
          // Start on the recommended time.
          const recommended = data?.dates?.flatMap((date) => date.times).find((time) => time.option_id === data.recommended_option_id);
          setPick(recommended ?? null);
          onDone?.();
        },
      },
    );

  const onDatesFixed = (updated) => {
    if (!updated) return;
    setFixedCourse(updated);
    updateForm({ dates: sharedExamDates(updated.specialties) });
  };

  if (!course) return null;

  return (
    <ConstraintWizard
      flow={FLOW}
      title={course.course?.title}
      category={[kind.copy.category, course.course?.code].filter(Boolean).join(" · ")}
      meta={<CourseMeta course={course} />}
      handleClose={handleClose}
      drawerData={{ course, dates, form, updateForm, proposal, pick, setPick, generate, runGenerate, onDatesFixed }}
    />
  );
}

/** "First Semester CA · 3 credits": the specialties are summarised in step 1. */
function CourseMeta({ course }) {
  const details = [course.exam_type?.name, course.course?.credit ? `${course.course.credit} credits` : null].filter(Boolean);
  if (!details.length) return null;
  return (
    <span className="font-size-xs" style={{ color: "var(--cw-ink-3)" }}>
      {details.join(" · ")}
    </span>
  );
}

export default GenerateJointExamTimeDrawer;
