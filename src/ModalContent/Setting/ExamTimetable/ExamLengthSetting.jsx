import { useState } from "react";
import { Check } from "lucide-react";
import { numberSchema } from "../../../utils/validation";
import { NumberInput } from "../../../components/FormComponents/InputComponents";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import { formatDuration } from "../../../utils/semesterTimetable/timeUtils";
import T, { tr } from "../../../i18n/T";

const PRESETS = [60, 90, 120, 150, 180, 240];

/**
 * The default exam length (examTimetable.session_duration): a common length
 * in one click, or any length from 30 minutes to 8 hours in steps of 15. The
 * API also checks the exam fits the exam day; that error shows in the banner.
 */
function ExamLengthSetting({ handleClose, rowData }) {
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError();
  const initial = Number(rowData?.value) || null;
  const [minutes, setMinutes] = useState(initial);
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState(null);

  const choose = (value) => {
    setMinutes(value);
    setIsValid(true);
    setError(null);
  };

  const handleUpdate = () => {
    const value = Number(minutes);
    if (!isValid || !value || value < 30 || value > 480 || value % 15 !== 0) {
      setError(tr("Choose a length from 30 minutes to 8 hours, in steps of 15 minutes."));
      return;
    }
    if (value === initial) {
      setError(tr("You haven't made any changes yet. Choose a different length to update."));
      return;
    }
    clearFormError();
    updateSetting({ payload: { setting_id: rowData.id, value } }, { onError: handleServerError });
  };

  return (
    <div className="w-100 d-flex flex-column h-100">
      <div className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center" style={{ height: "6dvh", background: "var(--surface-hover, #f9f9f9)" }}>
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="font-size-sm fw-semibold"><T>Default Exam Length</T></span>
          <CloseButton onClick={handleClose} disabled={isPending} />
        </div>
      </div>
      <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mx-2 mt-2 mb-0" />

      <div className="p-2 font-size-sm d-flex flex-column gap-3">
        {error && (
          <div className="bg-red-100 p-2 rounded-3 text-red-700">
            <p className="m-0">{error}</p>
          </div>
        )}

        <div className="d-flex flex-column gap-1">
          <span className="fw-medium"><T>Common lengths</T></span>
          <div className="d-flex flex-wrap gap-1" role="radiogroup" aria-label={tr("Common lengths")}>
            {PRESETS.map((value) => {
              const selected = Number(minutes) === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isPending}
                  onClick={() => choose(value)}
                  className={`rounded-pill px-2 py-1 font-size-xs border semester-choice d-inline-flex align-items-center gap-1 tabular-nums ${selected ? "semester-choice--selected fw-semibold" : ""}`}
                >
                  {selected && <Check size={11} strokeWidth={3} />}
                  {formatDuration(value)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="d-flex flex-column gap-1">
          <span className="fw-medium"><T>Length in minutes</T></span>
          <NumberInput
            placeholder={tr("E.g. 120")}
            value={minutes}
            onChange={(value) => {
              setMinutes(value);
              if (error) setError(null);
            }}
            onValidationChange={setIsValid}
            validationSchema={numberSchema({
              min: 30,
              max: 480,
              required: true,
              integerOnly: true,
              messages: {
                min: tr("An exam lasts at least 30 minutes."),
                max: tr("An exam lasts at most 8 hours (480 minutes)."),
              },
            })}
            step="15"
            disabled={isPending}
          />
          <span className="font-size-xs text-iron-500">
            <T>New exam and resit timetables start with this length. A course can still be given its own length in the timetable.</T>
          </span>
        </div>
      </div>

      <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
        <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100 h-100">
          <Button variant="secondary" className="w-50" onClick={handleClose} disabled={isPending}>
            <T>Cancel</T>
          </Button>
          <Button className="w-50" onClick={handleUpdate} loading={isPending}><T>Save Changes</T></Button>
        </div>
      </div>
    </div>
  );
}

export default ExamLengthSetting;
