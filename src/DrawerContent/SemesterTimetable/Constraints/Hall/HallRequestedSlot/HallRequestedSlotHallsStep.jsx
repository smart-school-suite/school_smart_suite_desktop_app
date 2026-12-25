import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../../../../components/Buttons/Button";
import HallCard from "../../../../../components/Card/HallCard";
import EmptyState from "../../../../../components/errors/EmptyState";
import SearchInput from "../../../../../components/FormComponents/InputComponents/SearchInput";
import { WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import RectangleSkeleton from "../../../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useDebounce } from "../../../../../hooks/common/useDebounce";
import { useGetSemesterHalls } from "../../../../../hooks/semesterTimetableHelper/useGetSemesterHalls";
import { setRequestHalls } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { REQUEST_CONSTRAINTS, requestEntryOf } from "../../../../../utils/semesterTimetable/requestedSlots";
import { isEmptyListError } from "../../../../../utils/teacher/teacherFilters";
import T, { tr } from "../../../../../i18n/T";
import { translateServer } from "../../../../../i18n/serverText";

const config = REQUEST_CONSTRAINTS.hall_requested_time_windows;
const MASCOT_HEIGHT = "6rem";

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

// Every word of the query must appear in the name, location or types.
const matches = (hall, query) => {
  const terms = (query ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = [hall.name, hall.location, ...(hall.types ?? []).map((type) => type?.name)].filter(Boolean).join(" ").toLowerCase();
  return terms.every((term) => text.includes(term));
};

/**
 * Pick the halls the windows are for, from the halls assigned to this
 * semester's specialty. A hall generation can't use (unavailable or with no
 * hall type) can't be picked. The next step only offers the picked halls.
 */
function HallRequestedSlotHallsStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const entry = useSelector((state) => requestEntryOf(state.semesterTimetable.soft_constraints, config.key));
  const query = useGetSemesterHalls(schoolSemester?.id);
  const halls = useMemo(() => listOf(query.data).filter(Boolean), [query.data]);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const visible = halls.filter((hall) => matches(hall, debouncedSearch));

  const selected = useMemo(() => new Set((entry.hall_ids ?? []).map(String)), [entry.hall_ids]);
  const save = (ids) => dispatch(setRequestHalls({ constraint: config.key, hallIds: [...ids] }));

  const toggle = (hall) => {
    const next = new Set(selected);
    const id = String(hall.id);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
  };

  const usable = (hall) => hall.usable !== false;
  const pickableIds = visible.filter(usable).map((hall) => String(hall.id));
  const allVisibleSelected = pickableIds.length > 0 && pickableIds.every((id) => selected.has(id));
  const toggleAllVisible = () => {
    const next = new Set(selected);
    pickableIds.forEach((id) => (allVisibleSelected ? next.delete(id) : next.add(id)));
    save(next);
  };

  const count = halls.filter((hall) => usable(hall) && selected.has(String(hall.id))).length;
  const hasHalls = !query.isLoading && halls.length > 0;

  let content;
  if (query.isLoading) {
    content = (
      <div className="teacher-card-grid">
        {[...Array(4)].map((_, index) => (
          <RectangleSkeleton key={index} height="10rem" />
        ))}
      </div>
    );
  } else if (query.error && !isEmptyListError(query.error)) {
    content = (
      <EmptyState
        mascot="error"
        height="100%"
        mascotHeight={MASCOT_HEIGHT}
        title={translateServer(query.error?.response?.data?.errors?.title) || tr("Unable to load halls")}
        description={translateServer(query.error?.response?.data?.errors?.description) || tr("Something went wrong while loading the halls.")}
      />
    );
  } else if (halls.length === 0) {
    content = (
      <EmptyState
        mascot="sad"
        height="100%"
        mascotHeight={MASCOT_HEIGHT}
        title={tr("No halls for this specialty")}
        description={tr("Assign halls to this specialty first, then come back to set their time windows.")}
      />
    );
  } else if (visible.length === 0) {
    content = (
      <EmptyState
        mascot="notFound"
        height="100%"
        mascotHeight={MASCOT_HEIGHT}
        title={tr("No matching halls")}
        description={tr("No hall matches \"{{debouncedSearch}}\". Try a name, location or hall type.", { debouncedSearch })}
        actions={
          <Button variant="secondary" onClick={() => setSearch("")}>
            <T>Clear search</T>
          </Button>
        }
      />
    );
  } else {
    content = (
      <div className="teacher-card-grid">
        {visible.map((hall) => (
          <HallCard
            key={hall.id}
            hall={hall}
            selected={selected.has(String(hall.id))}
            onSelect={toggle}
            disabled={!usable(hall)}
            note={usable(hall) ? null : hall.unusable_reason}
          />
        ))}
      </div>
    );
  }

  return (
    <WizardStep
      footer={<WizardFooter onBack={previousStep} onNext={nextStep} nextDisabled={count === 0} hint={tr("Select at least one hall")} />}
    >
      <div className="d-flex flex-column gap-3">
        <SearchInput
          placeholder={tr("Search by name, location or hall type")}
          value={search}
          onChange={(value) => setSearch(value ?? "")}
          enableShortcut={false}
          disabled={!hasHalls}
        />
        {hasHalls && (
          <div className="d-flex flex-row align-items-center justify-content-between font-size-sm">
            <span className="text-iron-400 fw-light">
              {count} of {halls.filter(usable).length} selected
            </span>
            <button
              type="button"
              className="border-none bg-none color-primary font-size-sm"
              onClick={toggleAllVisible}
              disabled={pickableIds.length === 0}
            >
              {allVisibleSelected ? tr("Deselect all") : tr("Select all")}
            </button>
          </div>
        )}
        {content}
      </div>
    </WizardStep>
  );
}

export default HallRequestedSlotHallsStep;
