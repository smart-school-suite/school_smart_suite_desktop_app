import { useEffect, useMemo, useState } from "react";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import { NotFoundError } from "../../../components/errors/Error";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetLevels } from "../../../hooks/level/useGetLevels";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
import { SCORE_ENTRY_OPTIONS } from "../../../ModalContent/Setting/Exam/ScoreEntrySetting";

const ADMIN = "admin";

/** The saved [{ level_id, score_entry }] (array or JSON string) as { level_id: score_entry }. */
const toEntryMap = (raw) => {
  let parsed = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  const map = {};
  if (Array.isArray(parsed)) {
    parsed.forEach((item) => {
      if (item?.level_id && SCORE_ENTRY_OPTIONS.some((option) => option.value === item?.score_entry)) {
        map[item.level_id] = item.score_entry;
      }
    });
  }
  return map;
};

/**
 * "Score Entry by Academic Level": for each level, whether the school
 * administration, the teachers, or both enter its CA and exam scores.
 */
function LevelScoreEntrySetting({ handleClose = () => {}, drawerData }) {
  const { data: levels, isLoading: isLevelLoading, error: levelError } = useGetLevels();
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError();

  const initialMap = useMemo(() => toEntryMap(drawerData?.value), [drawerData?.value]);
  const [entries, setEntries] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isLevelLoading || !levels?.data) return;
    const next = {};
    levels.data.forEach((level) => {
      next[level.id] = initialMap[level.id] ?? ADMIN;
    });
    setEntries(next);
  }, [isLevelLoading, levels?.data, initialMap]);

  const levelList = Array.isArray(levels?.data) ? levels.data : [];

  const handleUpdate = () => {
    setError(null);
    const unchanged = levelList.every(
      (level) => (initialMap[level.id] ?? ADMIN) === entries[level.id],
    );
    if (unchanged) {
      setError(tr("You haven't made any changes yet. Change at least one level to save."));
      return;
    }
    clearFormError();
    updateSetting(
      {
        payload: {
          setting_id: drawerData?.id,
          value: levelList.map((level) => ({
            level_id: level.id,
            score_entry: entries[level.id] ?? ADMIN,
          })),
        },
      },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom pb-2 font-size-sm p-2">
        <span className="fw-medium"><T>Score Entry by Academic Level</T></span>
        <CloseButton aria-label={tr("Close drawer")} onClick={handleClose} />
      </div>

      <div className="drawer-content pt-3 font-size-sm ps-2">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-2" />
        {error && (
          <div className="bg-red-100 p-2 rounded-3 text-red-700 mb-3">
            <p className="m-0">{error}</p>
          </div>
        )}
        <p className="text-iron-400 mb-3">
          <T>Teachers enter the scores of the courses they teach, in the teacher app. With Both, the school administration can also add, change and remove them.</T>
        </p>

        <div className="d-flex flex-column gap-3">
          {isLevelLoading ? (
            [...Array(4)].map((_, index) => (
              <div className="d-flex flex-column gap-2 w-100" key={index}>
                <RectangleSkeleton width="25%" height="1dvh" />
                <RectangleSkeleton width="100%" height="5dvh" />
              </div>
            ))
          ) : levelError ? (
            <NotFoundError
              title={translateServer(levelError?.response?.data?.errors?.title) ?? tr("An Error Occurred")}
              description={translateServer(levelError?.response?.data?.errors?.description) ?? tr("Unable to load levels.")}
            />
          ) : (
            levelList.map((level) => (
              <div className="d-flex flex-column gap-1" key={level.id}>
                <span className="fw-medium">{translateServer(level?.name)}</span>
                <div className="d-flex flex-row gap-2" role="radiogroup" aria-label={translateServer(level?.name)}>
                  {SCORE_ENTRY_OPTIONS.map((option) => (
                    <label
                      key={option.value}
                      className={`d-flex align-items-center gap-2 rounded-3 p-2 border cursor-pointer flex-grow-1 ${
                        entries[level.id] === option.value ? "border-primary-500" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`score-entry-${level.id}`}
                        className="form-check-input m-0"
                        checked={entries[level.id] === option.value}
                        onChange={() => {
                          setError(null);
                          setEntries((prev) => ({ ...prev, [level.id]: option.value }));
                        }}
                        disabled={isPending}
                      />
                      <span><T>{option.label}</T></span>
                    </label>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={handleClose}>
              <T>Cancel</T>
            </Button>
            <Button onClick={handleUpdate} loading={isPending}><T>Save Changes</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default LevelScoreEntrySetting;
