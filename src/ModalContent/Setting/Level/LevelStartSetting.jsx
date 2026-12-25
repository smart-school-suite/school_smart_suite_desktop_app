import { useEffect, useState } from "react";
import CustomDropdown from "../../../components/Dropdowns/Dropdowns";
import { useGetLevelTypes } from "../../../hooks/levelType/useGetLevelType";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function LevelStartSetting({ handleClose = () => {}, rowData }){
  const {
    data: levelTypes,
    isLoading,
    error: levelTypesError,
  } = useGetLevelTypes();
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();

  const initialValue = rowData?.value ?? null;
  console.log(initialValue);

  const [levelStart, setLevelStart] = useState(null);
  const [levelStartError, setLevelStartError] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isLoading && Array.isArray(levelTypes?.data)) {
      const matchedStartLevel = levelTypes.data.find(
        (l) => l.program_name === initialValue
      );

      if (matchedStartLevel) {
        setLevelStart({
          id: matchedStartLevel.id,
        });
      }
    }
  }, [isLoading, levelTypes?.data, initialValue]);

  const handleUpdate = () => {
    setError(null);
    setLevelStartError(null);

    const selectedPeriod = levelTypes.data.find((l) => l.id === levelStart?.id);

    if (!levelStart?.id) {
      setError(tr("Please select a starting level for your school before saving."));
      setLevelStartError(tr("Start Level Required"));
      return;
    }

    const isUnchanged = selectedPeriod.key === initialValue;

    if (isUnchanged) {
      setError(
        tr("You haven't made any changes yet. Please select a different Starting Level to update.")
      );
      return;
    }

    clearFormError();
    updateSetting({
      payload: {
        setting_id: rowData?.id,
        value: levelStart?.id,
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
              <T>Level Start</T>
            </label>
            <CustomDropdown
              data={
                levelTypes?.data?.map((l) => ({
                  id: l.id,
                  name: l.name,
                  description: l.description
                })) || []
              }
              isLoading={isLoading}
              onSelect={(selectedObject) => {
                setLevelStart(selectedObject);
                setError(null);
                setLevelStartError(null);
              }}
              displayKey={["name", "description"]}
              valueKey={["id"]}
              direction="up"
              placeholder={tr("Select Start Level")}
              error={levelStartError}
              errorMessage={tr("Level Start Required")}
              onError={(msg) => setLevelStartError(msg)}
              value={levelStart?.id}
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
export default LevelStartSetting;