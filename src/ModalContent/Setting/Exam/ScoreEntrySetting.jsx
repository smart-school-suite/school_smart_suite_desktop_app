import { useState } from "react";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";

export const SCORE_ENTRY_OPTIONS = [
  {
    value: "admin",
    get label() { return tr("School administration"); },
    get description() { return tr("Scores are only entered here, on the exam candidates page."); },
  },
  {
    value: "teacher",
    get label() { return tr("Teachers"); },
    get description() { return tr("Each teacher enters the scores of the courses they teach, in the teacher app. The school administration can only view them."); },
  },
  {
    value: "both",
    get label() { return tr("Both"); },
    get description() { return tr("Teachers and the school administration can each add, change and remove scores."); },
  },
];

const OPTIONS = [
  ...SCORE_ENTRY_OPTIONS,
  {
    value: "by_level",
    get label() { return tr("By level"); },
    get description() { return tr("Each level follows the choice made for it in Score Entry by Academic Level. Levels not set there are left to the school administration."); },
  },
];

export const scoreEntryLabel = (value) =>
  (OPTIONS.find((option) => option.value === value) ?? OPTIONS[0]).label;

/** "Who Enters Exam Scores": the school administration, teachers, both, or by level. */
function ScoreEntrySetting({ handleClose = () => {}, rowData }) {
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError();

  const initial = OPTIONS.some((o) => o.value === rowData?.value)
    ? rowData.value
    : OPTIONS[0].value;
  const [selected, setSelected] = useState(initial);
  const [error, setError] = useState(null);

  const handleUpdate = () => {
    if (selected === initial) {
      setError(tr("You haven't made any changes yet. Pick another option to update."));
      return;
    }
    clearFormError();
    updateSetting(
      { payload: { setting_id: rowData?.id, value: selected } },
      { onError: handleServerError },
    );
  };

  return (
    <div className="w-100 d-flex flex-column h-100">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
        style={{ height: "6dvh", background: "#f9f9f9" }}
      >
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="font-size-sm fw-semibold"><T>Who Enters Exam Scores</T></span>
          <CloseButton onClick={handleClose} disabled={isPending} />
        </div>
      </div>
      <FormErrorBanner
        ref={errorBannerRef}
        error={formError}
        onDismiss={clearFormError}
        className="mx-2 mt-2 mb-0"
      />

      <div className="p-2 font-size-sm flex-grow-1 d-flex flex-column gap-2">
        {error && (
          <div className="bg-red-100 p-2 rounded-3 text-red-700">
            <p className="m-0">{error}</p>
          </div>
        )}
        <span className="text-iron-400">
          <T>Choose who enters the CA and exam scores of students. Scores already entered stay as they are. Resits are always evaluated by the school administration.</T>
        </span>
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`d-flex align-items-start gap-2 rounded-3 p-2 border cursor-pointer ${
              selected === option.value ? "border-primary-500" : ""
            }`}
          >
            <input
              type="radio"
              name="score-entry"
              className="form-check-input m-0 mt-1"
              checked={selected === option.value}
              onChange={() => {
                setSelected(option.value);
                setError(null);
              }}
              disabled={isPending}
            />
            <span className="d-flex flex-column">
              <span className="fw-medium"><T>{option.label}</T></span>
              <span className="text-iron-400"><T>{option.description}</T></span>
            </span>
          </label>
        ))}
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
export default ScoreEntrySetting;
