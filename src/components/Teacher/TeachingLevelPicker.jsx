import RectangleSkeleton from "../SkeletonPageLoader/RectangularSkeleton";
import Button from "../Buttons/Button";
import { useGetLevels } from "../../hooks/level/useGetLevels";
import T, { tr } from "../../i18n/T";

/**
 * The levels a teacher may teach in this branch, as toggles.
 *
 *   <TeachingLevelPicker value={levelIds} onChange={setLevelIds} invalid={…} />
 */
export default function TeachingLevelPicker({ value, onChange, invalid = false }) {
  const { data, isLoading, error } = useGetLevels();
  const levels = data?.data ?? [];
  const allSelected = levels.length > 0 && levels.every((level) => value.includes(level.id));

  return (
    <div className="d-flex flex-column gap-2">
      <div className="d-flex flex-row align-items-center justify-content-between gap-2" style={{ minHeight: "2rem" }}>
        <div className="d-flex flex-row align-items-center gap-2">
          <span className="fw-semibold"><T>Teaching Levels</T></span>
          {value.length > 0 && (
            <span className="text-iron-500 font-size-xs">{tr("{{count}} selected", { count: value.length })}</span>
          )}
        </div>
        {levels.length > 1 && (
          <Button variant="ghost" size="sm" onClick={() => onChange(allSelected ? [] : levels.map((level) => level.id))}>
            {allSelected ? tr("Deselect all") : tr("Select all")}
          </Button>
        )}
      </div>
      {isLoading ? (
        <RectangleSkeleton width="100%" height="2.5rem" />
      ) : error ? (
        <span className="text-red-700">
          <T>An error occurred when fetching levels. Please try refreshing again.</T>
        </span>
      ) : (
        <div className="d-flex flex-row flex-wrap gap-2" role="group" aria-label={tr("Teaching Levels")}>
          {levels.map((level) => {
            const selected = value.includes(level.id);
            return (
              <button
                key={level.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(selected ? value.filter((id) => id !== level.id) : [...value, level.id])}
                className={`font-size-sm px-3 py-2 border rounded-pill ${
                  selected ? "primary-background-100 color-primary" : "bg-transparent"
                }`}
              >
                {level.name}
              </button>
            );
          })}
        </div>
      )}
      {invalid && value.length === 0 && (
        <span className="text-danger"><T>At Least One Level Is Required</T></span>
      )}
    </div>
  );
}
