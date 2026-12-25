import { useEffect, useState } from "react";
import CustomDropdown from "../../../components/Dropdowns/Dropdowns";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import { useGetSemesterTimetablePeriods } from "../../../hooks/semesterTimetable/useSemesterTimetablePeriodDuration";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function PeriodDurationSetting({ handleClose = () => {}, rowData }) {
  const {
    data: periods,
    isLoading,
    error: periodsError,
  } = useGetSemesterTimetablePeriods();
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();

  const initialValue = rowData?.value ?? null;

  const [duration, setDuration] = useState(null);
  const [durationError, setDurationError] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isLoading && Array.isArray(periods?.data)) {
      const matchedPeriod = periods.data.find(
        (p) => p.minutes === initialValue
      );

      if (matchedPeriod) {
        setDuration({
          id: matchedPeriod.id,
        });
      }
    }
  }, [isLoading, periods?.data, initialValue]);

  const handleUpdate = () => {
    setError(null);
    setDurationError(null);

    const selectedPeriod = periods.data.find((p) => p.id === duration?.id);

    if (!duration?.id) {
      setError(tr("Please select a period duration before saving."));
      setDurationError(tr("Period Duration Required"));
      return;
    }

    const isUnchanged = selectedPeriod.minutes === initialValue;

    if (isUnchanged) {
      setError(
        tr("You haven't made any changes yet. Please select a different period duration to update.")
      );
      return;
    }

    clearFormError();
    updateSetting({
      payload: {
        setting_id: rowData?.id,
        value: duration?.id,
      },
    }, { onError: handleServerError });
  };

  return (
    <>
      <div className="w-100 d-flex flex-column h-100">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold"><T>Period Duration</T></span>
            </div>
            <CloseButton onClick={handleClose} disabled={isPending} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mt-2 mb-0"
        />

        <div className="p-2 font-size-sm flex-grow-1">
          {error && (
            <div className="bg-red-100 p-2 rounded-3 text-red-700 mb-3">
              <p className="m-0">{error}</p>
            </div>
          )}

          <div className="d-flex flex-column gap-1">
            <label
              htmlFor="periodDurationSelect"
              className="font-size-sm fw-medium"
            >
              <T>Period Duration</T>
            </label>
            <CustomDropdown
              data={
                periods?.data?.map((p) => ({
                  id: p.id,
                  key: p.key,
                  name: p.name,
                  minutes: `${p.minutes} minutes`,
                })) || []
              }
              isLoading={isLoading}
              onSelect={(selectedObject) => {
                setDuration(selectedObject);
                setError(null);
                setDurationError(null);
              }}
              displayKey={["name", "minutes"]}
              valueKey={["id"]}
              direction="up"
              placeholder={tr("Select Period Duration")}
              error={durationError}
              errorMessage={tr("Period Duration Required")}
              onError={(msg) => setDurationError(msg)}
              value={duration?.id}
              disabled={isPending}
            />
          </div>
        </div>

        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100 h-100">
            <Button
              variant="secondary"
              className="w-50"
              onClick={handleClose}
              disabled={isPending}
            >
              <T>Cancel</T>
            </Button>
            <Button className="w-50" onClick={handleUpdate} loading={isPending}><T>Save Changes</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default PeriodDurationSetting;