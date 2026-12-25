import { ArrowRight, CalendarRange, Lock, TriangleAlert, Wand2 } from "lucide-react";
import Button from "../../components/Buttons/Button";
import { DialogHeader } from "../../components/Modals/ConfirmDialog";
import { formatExamDate } from "../../examTimetable/constraints/fields";
import { describeError } from "../../utils/jointCourseTimetable/recommendSlot";
import { useJointCourseKind } from "../jointCourseKinds";
import T, { tr } from "../../i18n/T";

const specialtyName = (label = "") => String(label).split(" · ")[0];

/** "25 Dec – 30 Dec 2026", or "25 – 30 Dec 2026" within one month. */
export const formatPeriod = (start, end) => {
  if (!start || !end) return tr("No dates");
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return `${formatExamDate(start, sameMonth ? "d" : "d MMM")} – ${formatExamDate(end, "d MMM yyyy")}`;
};

const dayCount = (start, end) => Math.round((new Date(end) - new Date(start)) / 86_400_000) + 1;

function Label({ children }) {
  return <span className="font-size-xs fw-semibold text-iron-500 text-uppercase" style={{ letterSpacing: "0.04em" }}>{children}</span>;
}

/**
 * How to make the exam periods of a joint exam's specialties overlap: each period, the steps to do it in
 * Exams, and, when the API finds dates that keep every exam rule, a one-click fix that moves them.
 */
export default function ExamDateFixDialog({ course, handleClose, onFixed }) {
  const { hooks } = useJointCourseKind();
  const query = hooks.useDateFix?.(course?.id) ?? {};
  const apply = hooks.useApplyDateFix?.();
  const plan = query.data?.data;
  // Until the API answers (or without one, for resits), the periods come from the course.
  const periods =
    plan?.periods ??
    (course?.specialties ?? []).map((item) => ({
      exam_id: item.exam_id,
      specialty: item.label,
      start_date: item.exam_period?.start_date,
      end_date: item.exam_period?.end_date,
      movable: true,
    }));
  const fix = plan?.fix;
  const moving = new Set((fix?.changes ?? []).map((change) => change.exam_id));

  const runFix = () =>
    apply.mutate(
      { examJointCourseId: course.id, token: fix.token },
      {
        onSuccess: (response) => {
          onFixed?.(response?.data?.course);
          handleClose();
        },
      },
    );

  return (
    <div className="w-100 d-flex flex-column font-size-sm">
      <DialogHeader
        icon={CalendarRange}
        title={tr("Make the exam periods overlap")}
        description={[course?.course?.title, course?.exam_type?.name].filter(Boolean).join(" · ")}
        onClose={handleClose}
      />

      <div className="px-3 pt-2 d-flex flex-column gap-3 overflow-auto scroll-bar-sm" style={{ maxHeight: "60vh" }}>
        <section className="d-flex flex-column gap-1" aria-label={tr("Exam periods")}>
          <Label><T>Exam periods</T></Label>
          <ul className="list-unstyled m-0">
            {periods.map((period, index) => (
              <li key={period.exam_id} className={`d-flex flex-row align-items-center justify-content-between gap-3 py-2 ${index === periods.length - 1 ? "" : "border-bottom"}`}>
                <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                  <span className="fw-medium text-truncate">{specialtyName(period.specialty)}</span>
                  {period.exam_name && <span className="font-size-xs text-iron-500">{period.exam_name}</span>}
                </div>
                <div className="d-flex flex-row align-items-center gap-2 flex-shrink-0">
                  {!period.movable && (
                    <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-old-lace-700" title={period.reasons?.[0]}>
                      <Lock size={12} aria-hidden="true" /> <T>Locked</T>
                    </span>
                  )}
                  <span className={`tabular-nums ${moving.has(period.exam_id) ? "text-iron-500 text-decoration-line-through" : ""}`}>
                    {formatPeriod(period.start_date, period.end_date)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {query.isLoading && <span className="font-size-xs text-iron-500"><T>Checking whether the dates can be moved for you…</T></span>}

        {fix && (
          <section className="card rounded-4 border-1 border-solid border-iron-200 bg-white d-flex flex-column gap-2" style={{ padding: "0.875rem 1rem" }} aria-label={tr("Suggested fix")}>
            <span className="d-inline-flex align-items-center gap-2 fw-semibold">
              <Wand2 size={15} className="text-primary-500" aria-hidden="true" /> <T>Suggested fix</T>
            </span>
            <ul className="list-unstyled m-0 d-flex flex-column gap-1">
              {fix.changes.map((change) => (
                <li key={change.exam_id} className="d-flex flex-row flex-wrap align-items-center column-gap-2">
                  <span>
                    <T>Move</T> <span className="fw-medium">{specialtyName(change.specialty)}</span>
                    {change.exam_name ? `'s ${change.exam_name}` : ""}
                  </span>
                  <span className="d-inline-flex align-items-center gap-1 tabular-nums text-iron-500">
                    {formatPeriod(change.from.start_date, change.from.end_date)}
                    <ArrowRight size={12} aria-hidden="true" />
                    <span className="fw-medium text-iron-900">{formatPeriod(change.to.start_date, change.to.end_date)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <span className="font-size-xs text-iron-500" style={{ lineHeight: 1.5 }}>
              They&apos;ll share {formatPeriod(fix.shared.start_date, fix.shared.end_date)} ({dayCount(fix.shared.start_date, fix.shared.end_date)} day
              {dayCount(fix.shared.start_date, fix.shared.end_date) === 1 ? "" : "s"}). Each exam keeps its length, stays in its semester and
              keeps its timetabled papers and other joint exam times.
            </span>
          </section>
        )}

        {plan && !fix && plan.blocked?.length > 0 && (
          <section className="d-flex flex-row align-items-start gap-2 font-size-xs text-old-lace-700" style={{ lineHeight: 1.5 }} aria-label={tr("Why it can't be fixed for you")}>
            <TriangleAlert size={14} className="flex-shrink-0" style={{ marginTop: 2 }} aria-hidden="true" />
            <div className="d-flex flex-column gap-1">
              <span className="fw-semibold">These dates can&apos;t be moved for you:</span>
              {plan.blocked.map((reason) => (
                <span key={reason}>{reason}</span>
              ))}
            </div>
          </section>
        )}

        {plan?.shared && <span className="font-size-xs text-fern-600"><T>The exam periods already share a day. Close this and find times again.</T></span>}

        <section className="d-flex flex-column gap-1" aria-label={tr("Fix it yourself")}>
          <Label>{fix ? tr("Or fix it yourself") : tr("Fix it yourself")}</Label>
          <ol className="m-0 ps-3 d-flex flex-column gap-1 text-iron-500" style={{ lineHeight: 1.5 }}>
            <li><T>Open Exams and edit the exam of one of the specialties above.</T></li>
            <li>Move its start and end dates so they overlap every other period. An exam can&apos;t start in the past or leave its semester.</li>
            <li><T>Come back here and find free times again.</T></li>
          </ol>
        </section>

        {apply?.error && (
          <span className="d-flex flex-row align-items-start gap-2 font-size-xs text-red-500" role="alert">
            <TriangleAlert size={14} className="flex-shrink-0" style={{ marginTop: 2 }} aria-hidden="true" />
            {describeError(apply.error, tr("The dates couldn't be moved. Try again."))}
          </span>
        )}
      </div>

      <div className="border-top px-3 py-2 mt-2 d-flex flex-row justify-content-end gap-2">
        <Button variant="secondary" onClick={handleClose}>
          {fix ? tr("Cancel") : tr("Close")}
        </Button>
        {fix && (
          <Button variant="primary" icon={Wand2} disabled={apply.isPending} onClick={runFix}>
            {apply.isPending ? tr("Moving dates…") : tr("Fix the dates")}
          </Button>
        )}
      </div>
    </div>
  );
}
