import { CalendarClock, Play, Zap } from "lucide-react";
import { useState } from "react";
import { dateTimeValidationSchema } from "../../utils/validation";
import { DateTimeInput } from "../../components/FormComponents/InputComponents";
import { useBulkPromotionRunAction } from "../../hooks/promotionRun/useBulkPromotionRunAction";
import PromotionRunBulkConfirm, { selectedPromotionRuns } from "./PromotionRunBulkConfirm";
import T, { tr } from "../../i18n/T";

const MODES = [
  { value: "active", get label() { return tr("Run now"); }, get hint() { return tr("Queue every run immediately."); }, icon: Zap },
  { value: "scheduled", get label() { return tr("Schedule"); }, get hint() { return tr("Start them all at a set time."); }, icon: CalendarClock },
];

function BulkTriggerPromotionRuns({ handleClose, rowData, bulkData, resetAll }) {
  const runs = selectedPromotionRuns(rowData, bulkData);
  const { mutate, isPending } = useBulkPromotionRunAction("trigger", handleClose, resetAll);
  const [mode, setMode] = useState("active");
  const [startAt, setStartAt] = useState("");
  const [startAtValid, setStartAtValid] = useState(false);

  const scheduled = mode === "scheduled";

  return (
    <PromotionRunBulkConfirm
      runs={runs}
      action="trigger"
      title={tr("Trigger Promotion Runs")}
      icon={Play}
      description={tr("Each run evaluates its students against the promotion rules and records who is promoted, retained or needs review.")}
      confirmLabel={scheduled ? tr("Schedule") : tr("Run")}
      errorTitle={tr("Failed To Trigger Promotion Runs")}
      mutate={mutate}
      isPending={isPending}
      handleClose={handleClose}
      canConfirm={!scheduled || (Boolean(startAt) && startAtValid)}
      buildPayload={(ids) => ({
        promotion_run_ids: ids,
        status: mode,
        ...(scheduled ? { initiate_at: startAt } : {}),
      })}
    >
      <div className="d-flex flex-column gap-2 pt-1">
        <span className="font-size-sm fw-semibold"><T>When should they run?</T></span>
        <div className="row g-2" role="radiogroup" aria-label={tr("When to run")}>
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
                  className={`w-100 h-100 text-start rounded-3 p-2 d-flex flex-row align-items-start gap-2 font-size-sm ${
                    selected ? "border border-primary-500 bg-primary-50 text-primary-600" : "border bg-white text-iron-700"
                  }`}
                >
                  <OptionIcon size={16} className="flex-shrink-0" style={{ marginTop: "0.15rem" }} />
                  <span className="d-flex flex-column">
                    <span className="fw-semibold">{option.label}</span>
                    <span className="font-size-xs text-iron-500">{option.hint}</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
        {scheduled && (
          <div className="d-flex flex-column gap-1">
            <label className="font-size-sm m-0"><T>Start at</T></label>
            <DateTimeInput
              value={startAt}
              onChange={setStartAt}
              onValidationChange={setStartAtValid}
              validationSchema={dateTimeValidationSchema({ required: true, futureOrToday: true })}
            />
          </div>
        )}
      </div>
    </PromotionRunBulkConfirm>
  );
}
export default BulkTriggerPromotionRuns;
