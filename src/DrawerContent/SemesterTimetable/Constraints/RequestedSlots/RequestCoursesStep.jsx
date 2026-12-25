import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import CourseCard from "../../../../components/Card/CourseCard";
import EmptyState from "../../../../components/errors/EmptyState";
import SearchInput from "../../../../components/FormComponents/InputComponents/SearchInput";
import { WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import RectangleSkeleton from "../../../../components/SkeletonPageLoader/RectangularSkeleton";
import Button from "../../../../components/Buttons/Button";
import { useDebounce } from "../../../../hooks/common/useDebounce";
import { useSemesterCourses } from "../../../../hooks/semesterTimetableHelper/useSlotSuggestions";
import { setRequestCourses } from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { isCourseAssigned } from "../../../../utils/course/courseFilters";
import { requestEntryOf } from "../../../../utils/semesterTimetable/requestedSlots";
import { isEmptyListError } from "../../../../utils/teacher/teacherFilters";
import T, { tr } from "../../../../i18n/T";
import { translateServer } from "../../../../i18n/serverText";

const MASCOT_HEIGHT = "6rem";

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

// Every word of the query must appear in the title, code, types or teachers.
export const matches = (course, query) => {
  const terms = (query ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = [
    course.course_title,
    course.course_code,
    ...(course.types ?? []).map((type) => type?.name),
    ...(course.teachers ?? []).flatMap((teacher) => [teacher?.name, teacher?.username]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return terms.every((term) => text.includes(term));
};

/**
 * Pick the courses the requests are for, from this semester's courses of the
 * specialty. A course with no teacher can't be scheduled, so it can't be
 * picked. The next step only offers the picked courses.
 */
export function RequestCoursesStep({ config, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const entry = useSelector((state) => requestEntryOf(state.semesterTimetable.soft_constraints, config.key));
  const query = useSemesterCourses(schoolSemester?.id);
  const courses = useMemo(() => listOf(query.data).filter(Boolean), [query.data]);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const visible = courses.filter((course) => matches(course, debouncedSearch));

  const selected = useMemo(() => new Set((entry.course_ids ?? []).map(String)), [entry.course_ids]);
  const save = (ids) => dispatch(setRequestCourses({ constraint: config.key, courseIds: [...ids] }));

  const toggle = (course) => {
    const next = new Set(selected);
    const id = String(course.id);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
  };

  const pickableIds = visible.filter(isCourseAssigned).map((course) => String(course.id));
  const allVisibleSelected = pickableIds.length > 0 && pickableIds.every((id) => selected.has(id));
  const toggleAllVisible = () => {
    const next = new Set(selected);
    pickableIds.forEach((id) => (allVisibleSelected ? next.delete(id) : next.add(id)));
    save(next);
  };

  // Only count courses still in the list that can be scheduled.
  const count = courses.filter((course) => isCourseAssigned(course) && selected.has(String(course.id))).length;
  const hasCourses = !query.isLoading && courses.length > 0;

  let content;
  if (query.isLoading) {
    content = (
      <div className="teacher-card-grid">
        {[...Array(6)].map((_, index) => (
          <RectangleSkeleton key={index} height="13rem" />
        ))}
      </div>
    );
  } else if (query.error && !isEmptyListError(query.error)) {
    content = (
      <EmptyState
        mascot="error"
        height="100%"
        mascotHeight={MASCOT_HEIGHT}
        title={translateServer(query.error?.response?.data?.errors?.title) || tr("Unable to load courses")}
        description={translateServer(query.error?.response?.data?.errors?.description) || tr("Something went wrong while loading the courses.")}
      />
    );
  } else if (courses.length === 0) {
    content = (
      <EmptyState
        mascot="sad"
        height="100%"
        mascotHeight={MASCOT_HEIGHT}
        title={tr("No courses for this semester")}
        description={tr("Courses appear here once they are added to this specialty and semester.")}
      />
    );
  } else if (visible.length === 0) {
    content = (
      <EmptyState
        mascot="notFound"
        height="100%"
        mascotHeight={MASCOT_HEIGHT}
        title={tr("No matching courses")}
        description={tr("No course matches \"{{debouncedSearch}}\". Try a title, code, type or teacher.", { debouncedSearch })}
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
        {visible.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            selected={selected.has(String(course.id))}
            onSelect={toggle}
            disabled={!isCourseAssigned(course)}
          />
        ))}
      </div>
    );
  }

  return (
    <WizardStep
      footer={
        <WizardFooter onBack={previousStep} onNext={nextStep} nextDisabled={count === 0} hint={tr("Select at least one course")} />
      }
    >
      <div className="d-flex flex-column gap-3">
        <SearchInput
          placeholder={tr("Search by title, code, type or teacher")}
          value={search}
          onChange={(value) => setSearch(value ?? "")}
          enableShortcut={false}
          disabled={!hasCourses}
        />
        {hasCourses && (
          <div className="d-flex flex-row align-items-center justify-content-between font-size-sm">
            <span className="text-iron-400 fw-light">
              {count} of {courses.filter(isCourseAssigned).length} selected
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

export default RequestCoursesStep;
