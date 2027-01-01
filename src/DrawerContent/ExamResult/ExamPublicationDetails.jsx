import { CalendarClock, FileText } from "lucide-react";
import { Badge, BADGE_CONTEXT } from "@/components/Renderer/badges";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetExamPublishDetails } from "../../hooks/examResult/useGetExamPublishDetails";
import { formatDate } from "../../utils/functions";
import { formatScheduleDate } from "../../utils/feeSchedule/scheduleRules";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/**
 * Where an exam's results stand: published, scheduled, ready or still being
 * evaluated. The API returns the publication record, or nothing before the
 * results are published; the exam row says whether they are ready.
 */
export const publicationStatusOf = (publication, exam) => {
  if (publication?.published_at) {
    return new Date(publication.published_at) > new Date() ? "scheduled" : "published";
  }
  return exam?.is_ready_to_publish ? "ready_to_publish" : "pending_evaluation";
};

const STATUS_NOTE = {
  get published() { return tr("Students can see their results."); },
  get scheduled() { return tr("Students will see their results at the time below."); },
  get ready_to_publish() { return tr("Every candidate is evaluated. The results can be published."); },
  get pending_evaluation() { return tr("Results can be published once every candidate is evaluated."); },
  // The school publishes before every candidate is evaluated.
  get pending_evaluation_publishable() { return tr("Some candidates are not evaluated yet. Your exam settings allow publishing now: each of them sees their result once evaluated."); },
};

/** The exam these details are for, as a quiet header. */
export function ExamResultHeader({ exam }) {
  const meta = [exam?.specialty_name, exam?.level_name, exam?.semester_name].filter(Boolean).join(" · ");
  return (
    <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
      <div
        className="d-flex align-items-center justify-content-center rounded-3 primary-background-50 color-primary flex-shrink-0"
        style={{ height: "2.25rem", width: "2.25rem" }}
        aria-hidden="true"
      >
        <FileText size={16} />
      </div>
      <div className="d-flex flex-column" style={{ minWidth: 0 }}>
        <span className="fw-semibold text-truncate">
          {[exam?.exam_name, exam?.school_year].filter(Boolean).join(" · ") || tr("Exam")}
        </span>
        {meta && <span className="font-size-xs text-iron-500 text-truncate text-capitalize">{meta}</span>}
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="d-flex flex-row align-items-baseline justify-content-between gap-3 py-2 border-top">
      <span className="text-iron-500 flex-shrink-0">{label}</span>
      <span className="text-end" style={{ minWidth: 0 }}>{children}</span>
    </div>
  );
}

function ExamPublicationDetails({ drawerData, handleClose }) {
  const exam = drawerData ?? {};
  const { data, isLoading, error } = useGetExamPublishDetails(exam.id);
  const publication = data?.data ?? null;
  const status = publicationStatusOf(publication, exam);
  const total = exam.total_candidates ?? 0;
  const evaluated = exam.evaluated_candidates ?? 0;
  const percent = total > 0 ? Math.round((evaluated / total) * 100) : 0;

  return (
    <>
      <div className="drawer-content px-2 pt-2 font-size-sm" style={{ paddingBottom: "4rem" }}>
        <div className="d-flex flex-column gap-3">
          <ExamResultHeader exam={exam} />

          {isLoading ? (
            <div className="d-flex flex-column gap-2">
              <RectangleSkeleton height="4.5rem" />
              {[...Array(6)].map((_, index) => (
                <RectangleSkeleton key={index} height="1.5rem" />
              ))}
            </div>
          ) : error ? (
            <NotFoundError
              title={translateServer(error?.response?.data?.errors?.title)}
              description={translateServer(error?.response?.data?.errors?.description)}
            />
          ) : (
            <>
              {/* The answer first: the status and what it means */}
              <div className="d-flex flex-column gap-1 p-2 border rounded-3">
                <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                  <span className="fw-semibold"><T>Publication</T></span>
                  <Badge status={status} context={BADGE_CONTEXT.RESULT_PUBLICATION} />
                </div>
                <span className="font-size-xs text-iron-500">
                  {tr(STATUS_NOTE[status === "pending_evaluation" && exam?.can_publish ? "pending_evaluation_publishable" : status])}
                </span>
                {publication?.published_at && (
                  <span className="d-inline-flex align-items-center gap-1 font-size-xs fw-medium text-iron-700 tabular-nums">
                    <CalendarClock size={13} className="flex-shrink-0" aria-hidden="true" />
                    {status === "scheduled" ? tr("Publishes") : tr("Published")} {formatDate(publication.published_at)}
                  </span>
                )}
              </div>

              <div className="d-flex flex-column gap-1">
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span className="text-iron-500">
                    {evaluated} / {total} <T>candidates evaluated</T>
                  </span>
                  <span className="fw-semibold tabular-nums">{percent}%</span>
                </div>
                <div className="rounded-pill bg-iron-100" style={{ height: "0.25rem" }}>
                  <div className="rounded-pill primary-background h-100" style={{ width: `${percent}%` }} />
                </div>
              </div>

              <div className="d-flex flex-column">
                <Row label={tr("Exam dates")}>
                  <span className="tabular-nums">
                    {formatScheduleDate(exam.start_date)} – {formatScheduleDate(exam.end_date)}
                  </span>
                </Row>
                <Row label={tr("Max score")}>{exam.max_score ?? "-"}</Row>
                <Row label={tr("Candidates")}>{total}</Row>
                <Row label={tr("Not evaluated")}>{exam.not_evaluated_candidates ?? total - evaluated}</Row>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="var(--bs-border-color)" thickness={0.5} />
          <div className="d-flex flex-row align-items-center p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ExamPublicationDetails;
