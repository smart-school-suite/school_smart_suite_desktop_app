import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import Button from "../../../../../components/Buttons/Button";
import { DayList, Note, Section, Stats, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setTeacherWeeklyHoursEnabled } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { HoursLegend } from "./HoursBar";
import TeacherHoursRow from "./TeacherHoursRow";
import { formatHours, isValidHours, maxFor, teachersAtLimit, useWeeklyHours } from "./weeklyHours";

function WeeklyHoursReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { hours, teachers } = useWeeklyHours();
  const exceptions = hours.teacher_exceptions ?? [];
  const valid = isValidHours(hours.max_hours) && exceptions.every((item) => isValidHours(item.max_hours));
  const usedUp = teachersAtLimit(teachers, hours);

  // Every teacher of the semester, then exceptions for teachers no longer listed.
  const listed = new Set(teachers.map((teacher) => String(teacher.id)));
  const rows = [
    ...teachers.map((teacher) => ({
      id: teacher.id,
      name: teacher.name,
      elsewhere: teacher.busy_hours_elsewhere,
      ...maxFor(hours, teacher.id),
    })),
    ...exceptions
      .filter((item) => !listed.has(String(item.teacher_id)))
      .map((item) => ({ id: item.teacher_id, name: item.teacher_name ?? "Teacher", elsewhere: 0, max: item.max_hours, isCustom: true })),
  ];

  const scaleTo = Math.max(0, ...rows.map((row) => Math.max(Number(row.max) || 0, row.elsewhere)));

  const save = () => {
    dispatch(setTeacherWeeklyHoursEnabled(true));
    handleClose();
    toast.custom(
      <ToastSuccess title="Configuration Successful" description="Teacher weekly hours will be applied the next time you generate." />,
    );
  };

  const turnOff = () => {
    dispatch(setTeacherWeeklyHoursEnabled(false));
    handleClose();
  };

  return (
    <WizardStep
      title="Review weekly hours"
      description="Every teacher with their maximum and the hours they teach elsewhere."
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel="Save weekly hours"
          nextIcon="lucide:check"
          nextDisabled={!valid}
          hint="Every maximum needs at least 1 hour"
        />
      }
    >
      <Section>
        <Stats
          items={[
            { label: "Default maximum", value: isValidHours(hours.max_hours) ? formatHours(hours.max_hours) : "—" },
            { label: "Own maximum", value: exceptions.length },
            { label: "No hours left", value: usedUp.length },
          ]}
        />
      </Section>

      {usedUp.length > 0 && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {usedUp.map((teacher) => teacher.name).join(", ")} already {usedUp.length === 1 ? "teaches" : "teach"} their
            maximum elsewhere. Generation will flag {usedUp.length === 1 ? "them" : "each of them"} and give them no lessons here.
          </Note>
        </Section>
      )}

      <Section
        label="Teachers"
        action={
          <Button variant="link" icon="lucide:pencil" onClick={() => goToStep("WEEKLY_HOURS_TEACHERS")}>
            Edit teachers
          </Button>
        }
      >
        {rows.length > 0 ? (
          <>
            <DayList>
              {rows.map((row) => (
                <TeacherHoursRow key={row.id} name={row.name} max={row.max} elsewhere={row.elsewhere} isCustom={row.isCustom} scaleTo={scaleTo} />
              ))}
            </DayList>
            <div className="pt-2">
              <HoursLegend />
            </div>
          </>
        ) : (
          <Note>Every teacher of this semester gets up to {formatHours(hours.max_hours)} a week.</Note>
        )}
      </Section>

      {hours.enabled && (
        <Section>
          <Button variant="ghost" size="sm" icon="lucide:power" onClick={turnOff}>
            Stop limiting weekly hours
          </Button>
        </Section>
      )}
    </WizardStep>
  );
}

export default WeeklyHoursReviewStep;
