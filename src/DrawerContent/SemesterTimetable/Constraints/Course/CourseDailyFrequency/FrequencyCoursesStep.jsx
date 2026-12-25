import { useState } from "react";
import { useDispatch } from "react-redux";
import CourseCard from "../../../../../components/Card/CourseCard";
import EmptyState from "../../../../../components/errors/EmptyState";
import SearchInput from "../../../../../components/FormComponents/InputComponents/SearchInput";
import { DayList, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import RectangleSkeleton from "../../../../../components/SkeletonPageLoader/RectangularSkeleton";
import Button from "../../../../../components/Buttons/Button";
import { useDebounce } from "../../../../../hooks/common/useDebounce";
import { setCourseFrequencyException, toggleCourseFrequencyException } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { isEmptyListError } from "../../../../../utils/teacher/teacherFilters";
import { matches } from "../../RequestedSlots/RequestCoursesStep";
import CourseFrequencyRow from "./CourseFrequencyRow";
import FrequencyCells from "./FrequencyCells";
import { formatPeriods, isValidFrequency, maxFor, useCourseFrequency } from "./courseFrequency";
import T, { tr } from "../../../../../i18n/T";
import { translateServer } from "../../../../../i18n/serverText";

const MASCOT_HEIGHT = "6rem";

/** Optional: courses with their own maximum, like a lab that runs as a double. */
function FrequencyCoursesStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { limits, courses, query, dayPeriods } = useCourseFrequency();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const visible = courses.filter((course) => matches(course, debouncedSearch));

  const exceptions = limits.course_exceptions ?? [];
  const byId = new Map(courses.map((course) => [String(course.id), course]));
  const isCustom = (course) => exceptions.some((item) => String(item.course_id) === String(course.id));
  const allValid = exceptions.every((item) => isValidFrequency(item.max_frequency));
  const toggle = (course_id, course_title) => dispatch(toggleCourseFrequencyException({ course_id, course_title }));

  let content;
  if (query.isLoading) {
    content = (
      <div className="teacher-card-grid">
        {[...Array(4)].map((_, index) => (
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
          <CourseCard key={course.id} course={course} selected={isCustom(course)} onSelect={() => toggle(course.id, course.course_title)}>
            <FrequencyCells max={maxFor(limits, course.id).max} periods={dayPeriods} />
          </CourseCard>
        ))}
      </div>
    );
  }

  return (
    <WizardStep
      title={tr("Courses with their own maximum")}
      description={tr("Optional. Every other course keeps {{isValidFrequency}} a day.", { isValidFrequency: isValidFrequency(limits.max_frequency) ? formatPeriods(limits.max_frequency) : tr("the default") })}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review limits")}
          nextDisabled={!allValid}
          hint={tr("Each course needs a maximum of at least 1 period")}
        />
      }
    >
      {exceptions.length > 0 && (
        <Section label={tr("Their maximum")}>
          <DayList>
            {exceptions.map((item) => {
              const title = byId.get(String(item.course_id))?.course_title ?? item.course_title ?? "Course";
              return (
                <CourseFrequencyRow
                  key={item.course_id}
                  title={title}
                  max={item.max_frequency}
                  dayPeriods={dayPeriods}
                  onChange={(value) => dispatch(setCourseFrequencyException({ course_id: item.course_id, max_frequency: value }))}
                  onRemove={() => toggle(item.course_id)}
                />
              );
            })}
          </DayList>
        </Section>
      )}

      <Section label={tr("Courses")} hint={tr("Pick a course to give it its own maximum")}>
        <div className="d-flex flex-column gap-3">
          <SearchInput
            placeholder={tr("Search by title, code, type or teacher")}
            value={search}
            onChange={(value) => setSearch(value ?? "")}
            enableShortcut={false}
            disabled={query.isLoading || courses.length === 0}
          />
          {content}
        </div>
      </Section>
    </WizardStep>
  );
}

export default FrequencyCoursesStep;
