import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import Button from "../../../../../components/Buttons/Button";
import DayTimeline from "../../../../../components/SemesterTimetable/ConstraintWizard/DayTimeline";
import { EmptyState, Note, SegmentedTabs, Section, TabPanel, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { useGetTeachersSemesterId } from "../../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { dayLayoutFor } from "../../../../../utils/semesterTimetable/periodEstimates";
import { REQUEST_CONSTRAINTS, allRequests, requestEntryOf, requestsForDay, timeOf } from "../../../../../utils/semesterTimetable/requestedSlots";
import { dayLabel, dayShortLabel, fromMinutes, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import { teacherCardsFrom } from "../../RequestedSlots/useRequestOptions";

const config = REQUEST_CONSTRAINTS.teacher_requested_time_windows;
const ALL = "all";
const BUILDER = "TEACHER_REQUESTED_SLOT_BUILDER_STEP";

const sameTime = (slot, start, end) => timeOf(slot.start_time) === start && timeOf(slot.end_time) === end;

/**
 * Each day with time windows, laid out in full as it will be generated: a
 * window shows the teacher's name in its period, requested free periods show
 * as free, breaks sit where they fall and every other period is a class.
 * "All" lists every such day; a day tab shows one.
 */
function TeacherRequestedSlotReviewStep({ handleClose, previousStep, goToStep }) {
  const { soft_constraints: soft, hard_constraints: hard, schoolSemester } = useSelector((state) => state.semesterTimetable);
  const entry = requestEntryOf(soft, config.key);
  const [tab, setTab] = useState(ALL);

  const teachersQuery = useGetTeachersSemesterId(schoolSemester?.id);
  const nameOf = useMemo(
    () => Object.fromEntries(teacherCardsFrom(teachersQuery.data).map((teacher) => [String(teacher.id), teacher.name])),
    [teachersQuery.data],
  );

  const layouts = Object.fromEntries(entry.days.map((day) => [day, dayLayoutFor(hard, day)]));
  const freeOn = (day) => soft.requested_free_periods?.slots?.find((item) => item.day === day)?.slots ?? [];

  // Windows that line up with one of the day's periods; anything else is skipped.
  const windowsFor = (day) => {
    const periods = layouts[day]?.periods ?? [];
    return requestsForDay(entry, day).filter(
      (request) =>
        request.teacher_id &&
        periods.some((period) => sameTime(request, fromMinutes(period.start), fromMinutes(period.end))),
    );
  };
  const days = sortDays(entry.days).filter((day) => windowsFor(day).length > 0);
  const placed = days.reduce((sum, day) => sum + windowsFor(day).length, 0);
  const skipped = allRequests(entry).length - placed;
  const teacherCount = new Set(days.flatMap((day) => windowsFor(day).map((request) => String(request.teacher_id)))).size;

  const active = tab === ALL || days.includes(tab) ? tab : ALL;
  const shown = active === ALL ? days : [active];

  const teacherAt = (day) => (period) => {
    const start = fromMinutes(period.start);
    const end = fromMinutes(period.end);
    const request = windowsFor(day).find((item) => sameTime(item, start, end));
    return request ? (nameOf[String(request.teacher_id)] ?? "Teacher") : false;
  };
  const freeAt = (day) => (period) =>
    freeOn(day).some((slot) => sameTime(slot, fromMinutes(period.start), fromMinutes(period.end))) ? "Free" : null;

  const save = () => {
    handleClose();
    toast.custom(<ToastSuccess title="Time windows saved" description="They will be applied the next time you generate." />);
  };

  return (
    <WizardStep
      footer={<WizardFooter onBack={previousStep} onNext={save} nextLabel="Save time windows" nextIcon="lucide:check" />}
    >
      {days.length === 0 ? (
        <EmptyState
          icon="lucide:calendar-x-2"
          title="No time windows yet"
          action={
            <Button variant="secondary" onClick={() => goToStep(BUILDER)}>
              Pick periods
            </Button>
          }
        />
      ) : (
        <>
          <SegmentedTabs
            tabs={[
              { key: ALL, label: "All", fullLabel: "All days", count: placed },
              ...days.map((day) => ({ key: day, label: dayShortLabel(day), fullLabel: dayLabel(day), count: windowsFor(day).length })),
            ]}
            activeKey={active}
            onChange={setTab}
          />

          <TabPanel panelKey={active}>
            <Section
              label={`${placed} ${placed === 1 ? "window" : "windows"} for ${teacherCount} ${teacherCount === 1 ? "teacher" : "teachers"}`}
              action={
                <Button variant="ghost" size="sm" icon="lucide:pencil" onClick={() => goToStep(BUILDER)}>
                  Change windows
                </Button>
              }
            >
              {shown.map((day) => (
                <div key={day} className="cw-tl-group">
                  {active === ALL && <h3 className="cw-tl-group__title">{dayLabel(day)}</h3>}
                  <DayTimeline
                    layout={layouts[day]}
                    highlight={teacherAt(day)}
                    muted={freeAt(day)}
                    baseLabel="Class"
                    label={dayLabel(day)}
                  />
                </div>
              ))}
            </Section>
          </TabPanel>
        </>
      )}

      {skipped > 0 && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {skipped} saved {skipped === 1 ? "window doesn't" : "windows don't"} match a period and will be skipped.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default TeacherRequestedSlotReviewStep;
