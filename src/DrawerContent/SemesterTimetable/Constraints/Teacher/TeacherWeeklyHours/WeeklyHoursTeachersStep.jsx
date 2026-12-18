import { useState } from "react";
import { useDispatch } from "react-redux";
import SearchInput from "../../../../../components/FormComponents/InputComponents/SearchInput";
import { DayList, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import TeacherSelectList from "../../../../../components/Teacher/TeacherSelectList";
import { useDebounce } from "../../../../../hooks/common/useDebounce";
import {
  setTeacherWeeklyException,
  toggleTeacherWeeklyException,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import HoursBar from "./HoursBar";
import TeacherHoursRow from "./TeacherHoursRow";
import { formatHours, isValidHours, maxFor, useWeeklyHours } from "./weeklyHours";

/**
 * Optional: teachers with their own maximum. Every card shows the teacher's
 * week, so the ones already busy elsewhere stand out.
 */
function WeeklyHoursTeachersStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { hours, teachers, query } = useWeeklyHours();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);

  const exceptions = hours.teacher_exceptions ?? [];
  const byId = new Map(teachers.map((teacher) => [String(teacher.id), teacher]));
  const isCustom = (teacher) => exceptions.some((item) => String(item.teacher_id) === String(teacher.id));
  const allValid = exceptions.every((item) => isValidHours(item.max_hours));
  const hasTeachers = !query.isLoading && teachers.length > 0;

  return (
    <WizardStep
      title="Teachers with their own maximum"
      description={`Optional. Everyone else keeps ${isValidHours(hours.max_hours) ? formatHours(hours.max_hours) : "the default"} a week.`}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel="Review hours"
          nextDisabled={!allValid}
          hint="Each teacher needs a maximum of at least 1 hour"
        />
      }
    >
      {exceptions.length > 0 && (
        <Section label="Their maximum">
          <DayList>
            {exceptions.map((item) => {
              const teacher = byId.get(String(item.teacher_id));
              const name = teacher?.name ?? item.teacher_name ?? "Teacher";
              return (
                <TeacherHoursRow
                  key={item.teacher_id}
                  name={name}
                  max={item.max_hours}
                  elsewhere={teacher?.busy_hours_elsewhere ?? 0}
                  onChange={(value) => dispatch(setTeacherWeeklyException({ teacher_id: item.teacher_id, max_hours: value }))}
                  onRemove={() => dispatch(toggleTeacherWeeklyException({ teacher_id: item.teacher_id }))}
                />
              );
            })}
          </DayList>
        </Section>
      )}

      <Section label="Teachers" hint="Pick a teacher to give them their own maximum">
        <div className="d-flex flex-column gap-3">
          <SearchInput
            placeholder="Search by name, qualification or level"
            value={search}
            onChange={(value) => setSearch(value ?? "")}
            enableShortcut={false}
            disabled={!hasTeachers}
          />
          <TeacherSelectList
            teachers={teachers}
            isLoading={query.isLoading}
            error={query.error}
            search={debouncedSearch}
            onClearSearch={() => setSearch("")}
            isSelected={isCustom}
            onSelect={(teacher) =>
              dispatch(toggleTeacherWeeklyException({ teacher_id: teacher.id, teacher_name: teacher.name }))
            }
            renderFooter={(teacher) => (
              <>
                <div className="teacher-card__divider" />
                <HoursBar max={maxFor(hours, teacher.id).max} elsewhere={teacher.busy_hours_elsewhere} />
              </>
            )}
            empty={{
              title: "No teachers for this semester",
              description: "Teachers appear here once they are assigned to this specialty and its courses.",
            }}
          />
        </div>
      </Section>
    </WizardStep>
  );
}

export default WeeklyHoursTeachersStep;
