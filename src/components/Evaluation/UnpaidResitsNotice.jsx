import { useState } from "react";
import { ChevronDown, ChevronUp, Wallet } from "lucide-react";
import { formatNumber } from "../../utils/functions";

/**
 * The resits a candidate cannot be scored on yet. Shown in the resit score
 * dialog when the school's "Only Evaluate Paid Resits" setting is on: the
 * API leaves unpaid resits out of the courses to score and lists them here
 * with what is still owed for the attempt.
 */
export default function UnpaidResitsNotice({ courses, currency = "" }) {
  const list = Array.isArray(courses) ? courses : [];
  const [open, setOpen] = useState(list.length <= 3);
  if (list.length === 0) return null;

  const money = (value) => `${formatNumber(parseFloat(value ?? 0))} ${currency}`.trim();
  const count = list.length === 1 ? "1 resit is" : `${list.length} resits are`;

  return (
    <div
      role="status"
      className="rounded-3 border px-3 py-2 font-size-sm d-flex flex-column gap-2 flex-shrink-0"
      style={{ borderColor: "var(--bs-warning-border-subtle)", backgroundColor: "var(--bs-warning-bg-subtle)" }}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="border-0 bg-transparent p-0 d-flex flex-row align-items-start gap-2 text-start w-100"
        style={{ color: "inherit" }}
      >
        <Wallet size={16} className="flex-shrink-0 mt-1" color="#b26a00" />
        <span className="d-flex flex-column flex-grow-1">
          <span className="fw-semibold">{count} not paid, so not listed for scoring</span>
          <small className="text-muted">
            This school only evaluates paid resits. Record the payment to score them.
          </small>
        </span>
        {open ? <ChevronUp size={16} className="mt-1" /> : <ChevronDown size={16} className="mt-1" />}
      </button>
      {open && (
        <ul className="list-unstyled m-0 d-flex flex-column gap-1">
          {list.map((course) => (
            <li key={course.resit_id} className="d-flex flex-row align-items-center justify-content-between gap-2">
              <span className="text-truncate" title={course.course_title ?? ""}>
                <span className="fw-semibold">{course.course_code ?? "—"}</span>{" "}
                <span className="text-muted">{course.course_title ?? ""}</span>
                {course.attempt > 1 && <small className="text-muted"> · attempt {course.attempt}</small>}
              </span>
              <span className="text-nowrap tabular-numbers">
                {money(course.balance)} <small className="text-muted">owed</small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
