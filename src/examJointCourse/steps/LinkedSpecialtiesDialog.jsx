import { CircleCheck, Clock, TriangleAlert, Users } from "lucide-react";
import Button from "../../components/Buttons/Button";
import { DialogHeader } from "../../components/Modals/ConfirmDialog";
import { formatExamDate } from "../../examTimetable/constraints/fields";
import T, { tr } from "../../i18n/T";

/** "CA" for a continuous assessment, "exam" otherwise: the word for what a specialty is still missing. */
export const examNoun = (examType) => (/\bCA\b/i.test(examType?.name ?? "") ? "CA" : "exam");

/** "Networking Engineering · Level One" → name and level. */
const splitLabel = (label = "") => {
  const [name, ...rest] = String(label).split(" · ");
  return { name, level: rest.join(" · ") };
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * Why a specialty that takes the course is not in the joint exam, from the API's `reason` (older responses
 * have none): its exam is for another academic year, it has none, or it exists but isn't linked yet.
 */
export function exclusionReason(item, noun) {
  return item?.message ?? tr("No {{noun}} yet.", { noun });
}

/** A short title for that reason. */
export function exclusionTitle(item, noun) {
  switch (item?.reason) {
    case "other_year":
      return `${noun} is for another year`;
    case "not_linked":
      return `${noun} not linked yet`;
    default:
      return `No ${noun} yet`;
  }
}

/** What to do about it. */
export function exclusionAction(item, noun) {
  switch (item?.reason) {
    case "other_year":
      return `Create its ${noun} for this academic year, then find times again.`;
    case "not_linked":
      return tr("Reload the page; it is linked when the joint exams are loaded.");
    default:
      return `Create its ${noun} for this academic year, then find times again.`;
  }
}

/**
 * Every specialty that takes the course: those still missing the exam
 * first (their students are not checked for free times: the API reads only
 * the linked exams' students), then those with it.
 */
export function linkedSpecialties(course) {
  const included = (course?.specialties ?? []).map((specialty) => ({
    key: specialty.exam_id,
    ...splitLabel(specialty.label),
    included: true,
    period: specialty.exam_period,
    candidates: specialty.candidate_count,
  }));
  const excluded = (course?.specialties_without_exam ?? []).map((item) => ({
    key: item.specialty_id,
    ...splitLabel(item.label),
    included: false,
    reason: item.reason,
    message: item.message,
  }));
  return { all: [...excluded, ...included], included, excluded };
}

export function SpecialtyRow({ specialty, noun, last }) {
  const { name, level, included, period, candidates } = specialty;
  if (!included) {
    return (
      <li className={`d-flex flex-row align-items-start gap-3 py-2 ${last ? "" : "border-bottom"}`}>
        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <span className="fw-medium text-truncate" title={name}>{name}</span>
          {level && <span className="font-size-xs text-iron-500 text-truncate">{level}</span>}
          <span className="font-size-xs text-old-lace-700" style={{ lineHeight: 1.5 }}>{exclusionReason(specialty, noun)}</span>
        </div>
        <span className="d-flex flex-row align-items-center gap-1 flex-shrink-0 font-size-xs fw-medium text-old-lace-700" style={{ marginTop: 2 }}>
          <Clock size={13} aria-hidden="true" />
          <T>Not included</T>
        </span>
      </li>
    );
  }
  const periodText =
    period?.start_date
      ? tr("Exam period {{formatExamDate}} – {{formatExamDate2}}", { formatExamDate: formatExamDate(period.start_date, "d MMM"), formatExamDate2: formatExamDate(period.end_date, "d MMM yyyy") })
      : null;
  return (
    <li className={`d-flex flex-row align-items-start gap-3 py-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-medium text-truncate" title={name}>{name}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[
            level,
            candidates != null ? `${candidates} candidate${candidates === 1 ? "" : "s"}` : null,
            periodText,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      <span className="d-flex flex-row align-items-center gap-1 flex-shrink-0 font-size-xs fw-medium text-fern-600" style={{ marginTop: 2 }}>
        <CircleCheck size={13} aria-hidden="true" />
        <T>Eligible</T>
      </span>
    </li>
  );
}

/**
 * The specialties sitting a joint exam, with whether each one's students
 * are part of the free-time search. Opened from the scheduling step.
 */
export default function LinkedSpecialtiesDialog({ course, handleClose, title = tr("Linked specialties") }) {
  const noun = examNoun(course?.exam_type);
  const { all, included, excluded } = linkedSpecialties(course);

  return (
    <div className="w-100 d-flex flex-column font-size-sm">
      <DialogHeader
        icon={Users}
        title={title}
        description={[course?.course?.title, course?.exam_type?.name].filter(Boolean).join(" · ")}
        onClose={handleClose}
      />
      <div className="px-3 pt-2 d-flex flex-column gap-1">
        <span className="font-size-xs text-iron-500">
          {plural(all.length, "specialty", "specialties")} · {included.length} of {all.length} in availability
        </span>
        {excluded.length > 0 && (
          <span className="d-flex flex-row align-items-start gap-2 font-size-xs text-old-lace-700" style={{ lineHeight: 1.5 }}>
            <TriangleAlert size={13} className="flex-shrink-0" style={{ marginTop: 2 }} aria-hidden="true" />
            <span>
              {excluded.length === 1 ? tr("This specialty isn't") : tr("These specialties aren't")} part of this joint {noun}, so{" "}
              {excluded.length === 1 ? "its" : "their"} students aren&apos;t checked when finding free times. The reason is under{" "}
              {excluded.length === 1 ? "it" : "each"}.
            </span>
          </span>
        )}
        <ul className="list-unstyled m-0 overflow-auto scroll-bar-sm" style={{ maxHeight: "50vh" }}>
          {all.map((specialty, index) => (
            <SpecialtyRow key={specialty.key} specialty={specialty} noun={noun} last={index === all.length - 1} />
          ))}
        </ul>
      </div>
      <div className="border-top px-3 py-2 mt-2 d-flex flex-row justify-content-end">
        <Button variant="secondary" onClick={handleClose}>
          <T>Close</T>
        </Button>
      </div>
    </div>
  );
}
