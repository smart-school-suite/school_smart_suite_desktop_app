import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SearchInput from "../../../../components/FormComponents/InputComponents/SearchInput";
import { WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import TeacherSelectList from "../../../../components/Teacher/TeacherSelectList";
import { useDebounce } from "../../../../hooks/common/useDebounce";
import { useGetTeachersSemesterId } from "../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { setRequestTeachers } from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { requestEntryOf } from "../../../../utils/semesterTimetable/requestedSlots";
import { filterTeachers } from "../../../../utils/teacher/teacherFilters";
import { teacherCardsFrom } from "./useRequestOptions";
import { tr } from "../../../../i18n/T";

/**
 * Pick the teachers the requests are for, from the teachers who teach this
 * specialty in the selected semester. The next step only offers these.
 */
export function RequestTeachersStep({ config, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const entry = useSelector((state) => requestEntryOf(state.semesterTimetable.soft_constraints, config.key));
  const query = useGetTeachersSemesterId(schoolSemester?.id);
  const teachers = useMemo(() => teacherCardsFrom(query.data), [query.data]);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);

  const selected = useMemo(() => new Set((entry.teacher_ids ?? []).map(String)), [entry.teacher_ids]);
  const save = (ids) => dispatch(setRequestTeachers({ constraint: config.key, teacherIds: [...ids] }));

  const toggle = (teacher) => {
    const next = new Set(selected);
    const id = String(teacher.id);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
  };

  const visibleIds = filterTeachers(teachers, debouncedSearch).map((teacher) => String(teacher.id));
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id));
  const toggleAllVisible = () => {
    const next = new Set(selected);
    visibleIds.forEach((id) => (allVisibleSelected ? next.delete(id) : next.add(id)));
    save(next);
  };

  // Only count teachers still in the list (older saves may name others).
  const count = teachers.filter((teacher) => selected.has(String(teacher.id))).length;
  const hasTeachers = !query.isLoading && teachers.length > 0;

  return (
    <WizardStep
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextDisabled={count === 0}
          hint={tr("Select at least one teacher")}
        />
      }
    >
      <div className="d-flex flex-column gap-3">
        <SearchInput
          placeholder={tr("Search by name, qualification or level")}
          value={search}
          onChange={(value) => setSearch(value ?? "")}
          enableShortcut={false}
          disabled={!hasTeachers}
        />
        {hasTeachers && (
          <div className="d-flex flex-row align-items-center justify-content-between font-size-sm">
            <span className="text-iron-400 fw-light">
              {count} of {teachers.length} selected
            </span>
            <button
              type="button"
              className="border-none bg-none color-primary font-size-sm"
              onClick={toggleAllVisible}
              disabled={visibleIds.length === 0}
            >
              {allVisibleSelected ? tr("Deselect all") : tr("Select all")}
            </button>
          </div>
        )}
        <TeacherSelectList
          teachers={teachers}
          isLoading={query.isLoading}
          error={query.error}
          search={debouncedSearch}
          onClearSearch={() => setSearch("")}
          isSelected={(teacher) => selected.has(String(teacher.id))}
          onSelect={toggle}
          empty={{
            title: tr("No teachers for this semester"),
            description: tr("Teachers appear here once they are assigned to this specialty and its courses."),
          }}
        />
      </div>
    </WizardStep>
  );
}

export default RequestTeachersStep;
