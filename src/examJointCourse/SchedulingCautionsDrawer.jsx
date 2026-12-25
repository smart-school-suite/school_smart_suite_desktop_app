import { Info, OctagonX, ShieldCheck, TriangleAlert } from "lucide-react";
import Button from "../components/Buttons/Button";
import { examNoun, exclusionAction, exclusionTitle } from "./steps/LinkedSpecialtiesDialog";
import T, { tr } from "../i18n/T";

/** How serious a caution is, most serious first. Only the levels a joint exam actually has are shown. */
export const SEVERITY = Object.freeze({
  blocking: { get label() { return tr("Blocking"); }, icon: OctagonX, className: "text-red-500" },
  warning: { get label() { return tr("Warnings"); }, icon: TriangleAlert, className: "text-old-lace-700" },
  info: { get label() { return tr("Notices"); }, icon: Info, className: "text-primary-500" },
});

/**
 * What still needs attention on a joint exam, from the data the API already sends:
 * - a specialty that takes the course but has no exam of this type: its students are left out;
 * - a generated timetable of a linked exam that predates the joint exam's time.
 * Neither stops the time from being set, so both are warnings. Nothing else is reported.
 */
export function schedulingCautions(course, copy) {
  const noun = examNoun(course?.exam_type);
  const examName = course?.exam_type?.name ?? noun;
  const title = course?.course?.title ?? "this course";

  const missing = (course?.specialties_without_exam ?? []).map((item) => ({
    key: `missing-${item.specialty_id}`,
    severity: "warning",
    title: exclusionTitle(item, noun),
    affects: item.label,
    explanation: item.message ? `Takes ${title}. ${item.message}` : tr("Takes {{title}} but has no {{examName}} yet.", { title, examName }),
    impact: tr("Its students are left out of the free-time search and don't sit this {{noun}}.", { noun: copy.noun }),
    action: exclusionAction(item, examName),
  }));

  const stale = (course?.affected_timetables ?? [])
    .filter((item) => item.needs_regeneration)
    .map((item) => ({
      key: `stale-${item.exam_id}`,
      severity: "warning",
      title: tr("Timetable out of date"),
      affects: item.label,
      explanation: tr("Generated before this {{noun}}'s time was set.", { noun: copy.noun }),
      impact: tr("It may not show the {{noun}} at its current time.", { noun: copy.noun }),
      action: tr("Generate this timetable again."),
    }));

  return [...missing, ...stale];
}

export function CautionRow({ caution, last }) {
  const { icon: SeverityIcon, className } = SEVERITY[caution.severity];
  return (
    <li className={`d-flex flex-row align-items-start gap-2 py-2 ${last ? "" : "border-bottom"}`}>
      <SeverityIcon size={16} strokeWidth={1.75} aria-hidden="true" className={`flex-shrink-0 ${className}`} style={{ marginTop: 2 }} />
      <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
        <div className="d-flex flex-column">
          <span className="fw-semibold">{caution.title}</span>
          <span className="font-size-xs fw-medium">{caution.affects}</span>
        </div>
        <span className="font-size-xs text-iron-500">{caution.explanation}</span>
        <dl className="m-0 d-flex flex-column font-size-xs" style={{ gap: 2 }}>
          <div className="d-flex flex-row gap-1">
            <dt className="fw-medium flex-shrink-0"><T>Impact:</T></dt>
            <dd className="m-0 text-iron-500">{caution.impact}</dd>
          </div>
          {caution.action && (
            <div className="d-flex flex-row gap-1">
              <dt className="fw-medium flex-shrink-0"><T>Next:</T></dt>
              <dd className="m-0 text-iron-500">{caution.action}</dd>
            </div>
          )}
        </dl>
      </div>
    </li>
  );
}

/** Every outstanding caution of a joint exam, grouped by how serious it is. */
export default function SchedulingCautionsDrawer({ drawerData, handleClose }) {
  const { course, copy } = drawerData;
  const cautions = schedulingCautions(course, copy);
  const groups = Object.entries(SEVERITY)
    .map(([severity, meta]) => ({ severity, meta, items: cautions.filter((caution) => caution.severity === severity) }))
    .filter((group) => group.items.length);

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        <div className="d-flex flex-column gap-3">
          <span className="font-size-xs text-iron-500">
            {[course.course?.title, course.exam_type?.name].filter(Boolean).join(" · ")}
          </span>
          {groups.length === 0 ? (
            <div className="d-flex flex-row align-items-center gap-2 text-fern-600">
              <ShieldCheck size={16} aria-hidden="true" />
              <T>Nothing needs attention.</T>
            </div>
          ) : (
            groups.map(({ severity, meta, items }) => (
              <section key={severity} className="d-flex flex-column" aria-label={meta.label}>
                <span className={`font-size-xs fw-semibold text-uppercase ${meta.className}`} style={{ letterSpacing: "0.04em" }}>
                  {meta.label} · {items.length}
                </span>
                <ul className="list-unstyled m-0">
                  {items.map((caution, index) => (
                    <CautionRow key={caution.key} caution={caution} last={index === items.length - 1} />
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-end w-100 p-2 border-top">
          <Button variant="ghost" onClick={() => handleClose?.()}>
            <T>Close</T>
          </Button>
        </div>
      </div>
    </>
  );
}
