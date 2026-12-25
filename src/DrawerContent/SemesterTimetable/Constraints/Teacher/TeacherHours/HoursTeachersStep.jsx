import { useState } from "react";
import { useDispatch } from "react-redux";
import SearchInput from "../../../../../components/FormComponents/InputComponents/SearchInput";
import { DayList, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import TeacherSelectList from "../../../../../components/Teacher/TeacherSelectList";
import { useDebounce } from "../../../../../hooks/common/useDebounce";
import { setTeacherHoursException, toggleTeacherHoursException } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import HoursBar from "./HoursBar";
import TeacherHoursRow from "./TeacherHoursRow";
import { elsewhereDay, formatHours, isValidHours, maxFor, useTeacherHours } from "./teacherHours";
import { tr } from "../../../../../i18n/T";

const NONE = { hours: 0, day: null };

/**
 * Optional: teachers with their own maximum. Every card shows how much the
 * teacher already teaches elsewhere, so the busy ones stand out.
 */
export function HoursTeachersStep({ config, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { hours, teachers, query } = useTeacherHours(config);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);

  const exceptions = hours.teacher_exceptions ?? [];
  const byId = new Map(teachers.map((teacher) => [String(teacher.id), teacher]));
  const isCustom = (teacher) => exceptions.some((item) => String(item.teacher_id) === String(teacher.id));
  const allValid = exceptions.every((item) => isValidHours(item.max_hours));
  const hasTeachers = !query.isLoading && teachers.length > 0;
  const toggle = (teacher_id, teacher_name) => dispatch(toggleTeacherHoursException({ constraint: config.key, teacher_id, teacher_name }));

  return (
    <WizardStep
      title={tr("Teachers with their own maximum")}
      description={tr("Optional. Everyone else keeps {{isValidHours}} {{per}}.", { isValidHours: isValidHours(hours.max_hours) ? formatHours(hours.max_hours) : tr("the default"), per: config.per })}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review hours")}
          nextDisabled={!allValid}
          hint={tr("Each teacher needs a maximum of at least 1 hour")}
        />
      }
    >
      {exceptions.length > 0 && (
        <Section label={tr("Their maximum")}>
          <DayList>
            {exceptions.map((item) => {
              const teacher = byId.get(String(item.teacher_id));
              const elsewhere = teacher?.elsewhere ?? NONE;
              return (
                <TeacherHoursRow
                  key={item.teacher_id}
                  name={teacher?.name ?? item.teacher_name ?? tr("Teacher")}
                  max={item.max_hours}
                  elsewhere={elsewhere.hours}
                  elsewhereDay={elsewhereDay(elsewhere)}
                  per={config.per}
                  upTo={config.upTo}
                  onChange={(value) =>
                    dispatch(setTeacherHoursException({ constraint: config.key, teacher_id: item.teacher_id, max_hours: value }))
                  }
                  onRemove={() => toggle(item.teacher_id)}
                />
              );
            })}
          </DayList>
        </Section>
      )}

      <Section label={tr("Teachers")} hint={tr("Pick a teacher to give them their own maximum")}>
        <div className="d-flex flex-column gap-3">
          <SearchInput
            placeholder={tr("Search by name, qualification or level")}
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
            onSelect={(teacher) => toggle(teacher.id, teacher.name)}
            renderFooter={(teacher) => (
              <>
                <div className="teacher-card__divider" />
                <HoursBar
                  max={maxFor(hours, teacher.id).max}
                  elsewhere={teacher.elsewhere.hours}
                  elsewhereDay={elsewhereDay(teacher.elsewhere)}
                />
              </>
            )}
            empty={{
              title: tr("No teachers for this semester"),
              description: tr("Teachers appear here once they are assigned to this specialty and its courses."),
            }}
          />
        </div>
      </Section>
    </WizardStep>
  );
}

export default HoursTeachersStep;
