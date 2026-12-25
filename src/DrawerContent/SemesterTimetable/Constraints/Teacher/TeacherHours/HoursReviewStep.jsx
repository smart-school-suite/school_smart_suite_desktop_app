import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import Button from "../../../../../components/Buttons/Button";
import { DayList, Note, Section, Stats, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setTeacherHoursEnabled } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { HoursLegend } from "./HoursBar";
import TeacherHoursRow from "./TeacherHoursRow";
import { elsewhereDay, formatHours, isValidHours, maxFor, teachersAtLimit, useTeacherHours } from "./teacherHours";
import T, { tr } from "../../../../../i18n/T";

export function HoursReviewStep({ config, handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { hours, teachers } = useTeacherHours(config);
  const exceptions = hours.teacher_exceptions ?? [];
  const valid = isValidHours(hours.max_hours) && exceptions.every((item) => isValidHours(item.max_hours));
  const usedUp = teachersAtLimit(teachers, hours);
  const isDaily = config.key === "teacher_daily_hours";

  // Every teacher of the semester, then exceptions for teachers no longer listed.
  const listed = new Set(teachers.map((teacher) => String(teacher.id)));
  const rows = [
    ...teachers.map((teacher) => ({ id: teacher.id, name: teacher.name, elsewhere: teacher.elsewhere, ...maxFor(hours, teacher.id) })),
    ...exceptions
      .filter((item) => !listed.has(String(item.teacher_id)))
      .map((item) => ({ id: item.teacher_id, name: item.teacher_name ?? "Teacher", elsewhere: { hours: 0, day: null }, max: item.max_hours, isCustom: true })),
  ];
  const scaleTo = Math.max(0, ...rows.map((row) => Math.max(Number(row.max) || 0, row.elsewhere.hours)));
  const setEnabled = (enabled) => dispatch(setTeacherHoursEnabled({ constraint: config.key, enabled }));

  const save = () => {
    setEnabled(true);
    handleClose();
    toast.custom(
      <ToastSuccess title={tr("Configuration Successful")} description={tr("Teacher {{name}} will be applied the next time you generate.", { name: config.name })} />,
    );
  };

  const turnOff = () => {
    setEnabled(false);
    handleClose();
  };

  return (
    <WizardStep
      title={tr("Review {{name}}", { name: config.name })}
      description={tr("Every teacher with their maximum and the hours they teach elsewhere{{value}}.", { value: isDaily ? " on their busiest day" : "" })}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel={`Save ${config.name}`}
          nextIcon="lucide:check"
          nextDisabled={!valid}
          hint={tr("Every maximum needs at least 1 hour")}
        />
      }
    >
      <Section>
        <Stats
          items={[
            { label: tr("Default maximum"), value: isValidHours(hours.max_hours) ? formatHours(hours.max_hours) : "—" },
            { label: tr("Own maximum"), value: exceptions.length },
            { label: tr("No hours left"), value: usedUp.length },
          ]}
        />
      </Section>

      {usedUp.length > 0 && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {usedUp.map((teacher) => teacher.name).join(", ")} already {usedUp.length === 1 ? "teaches" : "teach"} their
            maximum elsewhere{isDaily ? " on a school day" : ""}. Generation will flag {usedUp.length === 1 ? "them" : "each of them"} and
            give them no lessons {isDaily ? "that day" : "here"}.
          </Note>
        </Section>
      )}

      <Section
        label={tr("Teachers")}
        action={
          <Button variant="link" icon="lucide:pencil" onClick={() => goToStep("HOURS_TEACHERS")}>
            <T>Edit teachers</T>
          </Button>
        }
      >
        {rows.length > 0 ? (
          <>
            <DayList>
              {rows.map((row) => (
                <TeacherHoursRow
                  key={row.id}
                  name={row.name}
                  max={row.max}
                  elsewhere={row.elsewhere.hours}
                  elsewhereDay={elsewhereDay(row.elsewhere)}
                  isCustom={row.isCustom}
                  scaleTo={scaleTo}
                />
              ))}
            </DayList>
            <div className="pt-2">
              <HoursLegend />
            </div>
          </>
        ) : (
          <Note>Every teacher of this semester gets up to {formatHours(hours.max_hours)} {config.per}.</Note>
        )}
      </Section>

      {hours.enabled && (
        <Section>
          <Button variant="ghost" size="sm" icon="lucide:power" onClick={turnOff}>
            Stop limiting {config.name}
          </Button>
        </Section>
      )}
    </WizardStep>
  );
}

export default HoursReviewStep;
