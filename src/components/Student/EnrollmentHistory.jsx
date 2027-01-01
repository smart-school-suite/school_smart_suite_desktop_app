import { Badge, BADGE_VARIANT } from "../Renderer/badges";
import { DAY } from "../Details/DetailParts";
import { formatDate } from "../../DrawerContent/Finance/FeeTransactionDetails";
import { tr } from "../../i18n/T";

// Each status of an enrolment, as a badge.
export const ENROLLMENT_STATUS = {
  active: { variant: BADGE_VARIANT.SUCCESS, get label() { return tr("Active"); } },
  suspended: { variant: BADGE_VARIANT.WARNING, get label() { return tr("Suspended"); } },
  transferred: { variant: BADGE_VARIANT.PRIMARY, get label() { return tr("Transferred"); } },
  completed: { variant: BADGE_VARIANT.NEUTRAL, get label() { return tr("Completed"); } },
  withdrawn: { variant: BADGE_VARIANT.DANGER, get label() { return tr("Withdrawn"); } },
};

export function EnrollmentStatusBadge({ status }) {
  const config = ENROLLMENT_STATUS[status];
  return <Badge status={status} label={config?.label ?? status} variant={config?.variant} />;
}

const period = (enrollment) =>
  enrollment.ended_at
    ? `${formatDate(enrollment.enrolled_at, DAY)} – ${formatDate(enrollment.ended_at, DAY)}`
    : tr("Since {{date}}", { date: formatDate(enrollment.enrolled_at, DAY) });

/**
 * Where a student has studied, newest first: each enrolment's school branch,
 * specialty, level and academic year, how it stands and when it ran. The
 * current one is marked.
 */
export default function EnrollmentHistory({ enrollments = [], emptyText = tr("No enrolments recorded.") }) {
  if (!enrollments.length) {
    return <span className="border rounded-3 p-2 text-iron-500 font-size-sm">{emptyText}</span>;
  }

  const newestFirst = [...enrollments].reverse();
  return (
    <ol className="list-unstyled m-0 border rounded-3 d-flex flex-column font-size-sm">
      {newestFirst.map((enrollment, index) => {
        const branch = enrollment.school_branch ?? {};
        const where = [branch.school_name, branch.name].filter(Boolean);
        const what = [enrollment.specialty?.name, enrollment.specialty?.level_name, enrollment.academic_year?.name].filter(Boolean).join(" · ");
        return (
          <li
            key={enrollment.id}
            className={`d-flex flex-row align-items-start gap-2 p-2 ${index < newestFirst.length - 1 ? "border-bottom" : ""}`}
          >
            <span
              className={`rounded-circle flex-shrink-0 mt-1 ${enrollment.is_current ? "primary-background" : "bg-iron-100 border"}`}
              style={{ width: "0.5rem", height: "0.5rem" }}
              aria-hidden="true"
            />
            <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                <span className="fw-semibold text-truncate" title={where.join(" · ")}>
                  {where.length > 1 && branch.school_name !== branch.name ? where.join(" · ") : branch.name ?? "—"}
                </span>
                <EnrollmentStatusBadge status={enrollment.status} />
              </div>
              {what && <span className="text-iron-600 text-truncate" title={what}>{what}</span>}
              <span className="font-size-xs text-iron-500">{period(enrollment)}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
