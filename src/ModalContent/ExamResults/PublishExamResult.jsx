import { CalendarClock, Megaphone, Zap } from "lucide-react";
import { useState } from "react";
import { dateTimeValidationSchema } from "../../utils/validation";
import { DateTimeInput } from "../../components/FormComponents/InputComponents";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { useFormError } from "../../hooks/form/useFormError";
import { usePublishExamResult } from "../../hooks/examResult/usePublishExamResult";
import T, { tr } from "../../i18n/T";

const MODES = [
  { value: "active", get label() { return tr("Publish now"); }, get hint() { return tr("Students see their results right away."); }, icon: Zap },
  { value: "scheduled", get label() { return tr("Schedule"); }, get hint() { return tr("Release them at a set time."); }, icon: CalendarClock },
];

/**
 * Publishes an exam's results, now or at a set time. Offered once every
 * candidate is evaluated, or earlier when the school turned on "Publish
 * Results Before Every Candidate Is Evaluated" (the exam row's can_publish);
 * the API checks again.
 */
function PublishExamResult({ handleClose, rowData }) {
  const { mutate: publish, isPending } = usePublishExamResult(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Publish Exam Result"));
  const [mode, setMode] = useState("active");
  const [publishAt, setPublishAt] = useState("");
  const [publishAtValid, setPublishAtValid] = useState(false);

  const scheduled = mode === "scheduled";
  const pending = rowData?.not_evaluated_candidates ?? 0;
  const status = rowData?.publication_status;
  const rescheduling = status === "scheduled";
  const published = status === "published";
  const ready = Boolean(rowData?.can_publish ?? rowData?.is_ready_to_publish) && !published;
  const total = rowData?.total_candidates ?? 0;
  const early = ready && pending > 0;

  const handleConfirm = () => {
    clearFormError();
    publish(
      { exam_id: rowData?.id, status: mode, ...(scheduled ? { published_at: publishAt } : {}) },
      { onError: handleServerError },
    );
  };

  return (
    <ConfirmDialog
      title={rescheduling ? tr("Reschedule Exam Results") : tr("Publish Exam Results")}
      icon={Megaphone}
      description={
        published
          ? tr("These results are already published. Students can see them.")
          : early
          ? tr("{{pending}} of {{total}} candidates are not evaluated yet. Those evaluated see their results when they're released; each of the others sees theirs, and is notified, once their last mark is entered.", { pending, total })
          : ready
          ? tr("Results of {{value}} for {{value2}} candidates will be released to students. Once released, they stay published.", { value: rowData?.exam_name ?? tr("this exam"), value2: total })
          : total === 0
          ? tr("This exam has no candidates, so there are no results to publish.")
          : tr("{{pending}} {{value}} not been evaluated yet. Evaluate every candidate before publishing, or turn on Publish Results Before Every Candidate Is Evaluated in the exam settings.", { pending, value: pending === 1 ? tr("candidate has") : tr("candidates have") })
      }
      confirmLabel={scheduled ? tr("Schedule") : tr("Publish")}
      onConfirm={handleConfirm}
      onCancel={handleClose}
      isPending={isPending}
      confirmDisabled={!ready || (scheduled && (!publishAt || !publishAtValid))}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      {ready && (
        <div className="d-flex flex-column gap-2 pt-1">
          <span className="font-size-sm fw-semibold"><T>When should students see them?</T></span>
          <div className="row g-2" role="radiogroup" aria-label={tr("When to publish")}>
            {MODES.map((option) => {
              const selected = mode === option.value;
              const OptionIcon = option.icon;
              return (
                <div key={option.value} className="col-6">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMode(option.value)}
                    className={`w-100 h-100 text-start rounded-3 p-2 d-flex flex-row align-items-start gap-2 font-size-sm transition-all duration-200 ${
                      selected ? "border border-primary-300 bg-primary-50 text-primary-600" : "border bg-transparent text-iron-700 hover-bg-iron-50"
                    }`}
                  >
                    <OptionIcon size={16} className="flex-shrink-0" style={{ marginTop: "0.15rem" }} />
                    <span className="d-flex flex-column">
                      <span className="fw-semibold">{tr(option.label)}</span>
                      <span className="font-size-xs text-iron-500">{tr(option.hint)}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          {scheduled && (
            <div className="d-flex flex-column gap-1">
              <label className="font-size-sm m-0"><T>Publish at</T></label>
              <DateTimeInput
                value={publishAt}
                onChange={setPublishAt}
                onValidationChange={setPublishAtValid}
                validationSchema={dateTimeValidationSchema({ required: true, futureOrToday: true })}
              />
            </div>
          )}
        </div>
      )}
    </ConfirmDialog>
  );
}
export default PublishExamResult;
