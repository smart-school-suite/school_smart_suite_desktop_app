import { useMemo, useState } from "react";
import { NotFoundError } from "../../../components/errors/Error";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetLevels } from "../../../hooks/level/useGetLevels";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
const toLevelIds = (raw) => {
  let parsed = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
};

/**
 * Pick a list of levels for a setting. By default: the levels that receive
 * automatically created records (semesters or academic years, named by
 * `noun`). Other level-list settings pass their own title and description;
 * `levelScope="system"` lists every level of the school's level system
 * (for "Levels Offered by the School"), and `requireOne` refuses an empty
 * selection.
 */
function AutoCreateLevelsSetting({
  handleClose = () => {},
  rowData,
  noun = "semester",
  title = tr("Applicable Academic Levels"),
  description,
  levelScope,
  requireOne = false,
}) {
  const { data: levels, isLoading, error: levelError } = useGetLevels(levelScope);
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();

  const initialIds = useMemo(() => toLevelIds(rowData?.value), [rowData?.value]);
  const [selectedIds, setSelectedIds] = useState(initialIds);
  const [error, setError] = useState(null);

  const levelList = Array.isArray(levels?.data) ? levels.data : [];

  const toggle = (id) => {
    setError(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleUpdate = () => {
    setError(null);
    // Ignore saved ids for levels this school no longer uses.
    const value = levelList.map((l) => l.id).filter((id) => selectedIds.includes(id));
    const unchanged =
      value.length === initialIds.length && value.every((id) => initialIds.includes(id));
    if (unchanged) {
      setError(tr("You haven't made any changes yet. Select or clear a level to update."));
      return;
    }
    if (requireOne && value.length === 0) {
      setError(tr("Select at least one level."));
      return;
    }
    clearFormError();
    updateSetting(
      { payload: { setting_id: rowData?.id, value } },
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
          <span className="font-size-sm fw-semibold">{title}</span>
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
          {description ?? (
            <>
              Only the selected levels receive automatically created {noun}s. The
              level {noun === "academic year" ? "an" : "a"} {noun} is created for always receives it.
            </>
          )}
        </span>
        {isLoading ? (
          [...Array(4)].map((_, i) => <RectangleSkeleton key={i} width="100%" height="4dvh" />)
        ) : levelError ? (
          <NotFoundError
            title={translateServer(levelError?.response?.data?.errors?.title) ?? tr("Error loading levels")}
            description={translateServer(levelError?.response?.data?.errors?.description) ?? tr("Unable to load levels.")}
          />
        ) : (
          levelList.map((l) => (
            <label
              key={l.id}
              className="d-flex align-items-center gap-2 rounded-3 p-2 border cursor-pointer"
            >
              <input
                type="checkbox"
                className="form-check-input m-0"
                checked={selectedIds.includes(l.id)}
                onChange={() => toggle(l.id)}
                disabled={isPending}
              />
              <span className="fw-medium">{translateServer(l.name)}</span>
              {l.level && <span className="text-iron-400">({l.level})</span>}
            </label>
          ))
        )}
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
          <Button
            className="w-50"
            onClick={handleUpdate}
            disabled={isLoading || !!levelError}
            loading={isPending}
          >
            <T>Save Changes</T>
          </Button>
        </div>
      </div>
    </div>
  );
}
export default AutoCreateLevelsSetting;
