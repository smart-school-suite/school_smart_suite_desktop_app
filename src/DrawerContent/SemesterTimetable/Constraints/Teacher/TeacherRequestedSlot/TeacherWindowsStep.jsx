import { useQueries } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../../../../components/Buttons/Button";
import { EmptyState, Note, SegmentedTabs, TabPanel, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { useGetTeachersSemesterId } from "../../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { getRecommendedSlots } from "../../../../../services/semesterTimetableHelpers";
import { addRequestSlot, removeRequestSlot } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLayoutFor } from "../../../../../utils/semesterTimetable/periodEstimates";
import { REQUEST_CONSTRAINTS, allRequests, requestEntryOf, requestsForDay, timeOf } from "../../../../../utils/semesterTimetable/requestedSlots";
import { dayLabel, dayShortLabel, formatTime, fromMinutes, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import { availabilityPayload, busyReasons, usePeriodDurationId } from "../../RequestedSlots/availability";
import { teacherCardsFrom } from "../../RequestedSlots/useRequestOptions";

/**
 * Time windows, day by day and teacher by teacher. Each picked teacher gets
 * the day's periods (laid out exactly as generation lays them out) minus the
 * ones they already teach elsewhere and the requested free periods: only safe
 * periods are offered. A teacher with no safe period that day is left out.
 * Picking a period saves a window for that teacher; picking it again removes it.
 */

const config = REQUEST_CONSTRAINTS.teacher_requested_time_windows;
const FIVE_MINUTES = 5 * 60 * 1000;

/** 60 -> "1 hour", 45 -> "45 minutes", 90 -> "1 hour 30 minutes". */
const spellDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} ${hours === 1 ? "hour" : "hours"}`, rest && `${rest} ${rest === 1 ? "minute" : "minutes"}`]
    .filter(Boolean)
    .join(" ");
};
const rangeLabel = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;
const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
const sameTime = (request, start, end) => timeOf(request.start_time) === start && timeOf(request.end_time) === end;

function TeacherWindowsStep({ nextStep, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { soft_constraints: soft, hard_constraints: hard, schoolSemester } = useSelector((state) => state.semesterTimetable);
  const entry = requestEntryOf(soft, config.key);
  const days = sortDays(entry.days);
  const [activeDay, setActiveDay] = useState(days[0] ?? "");
  const day = days.includes(activeDay) ? activeDay : (days[0] ?? "");
  const layout = dayLayoutFor(hard, day);
  const periodId = usePeriodDurationId(hard, day);

  // The teachers picked in the Teachers step, in list order.
  const teachersQuery = useGetTeachersSemesterId(schoolSemester?.id);
  const picked = useMemo(() => new Set((entry.teacher_ids ?? []).map(String)), [entry.teacher_ids]);
  const teachers = useMemo(
    () => teacherCardsFrom(teachersQuery.data).filter((teacher) => picked.has(String(teacher.id))),
    [teachersQuery.data, picked],
  );

  // One availability check per teacher for this day.
  const queries = useQueries({
    queries: teachers.map((teacher) => {
      const payload = layout
        ? availabilityPayload({ day, layout, hard, periodId, schoolSemesterId: schoolSemester?.id, teacher_id: teacher.id })
        : null;
      return {
        queryKey: ["semester-timetable-recommended-slots", payload],
        queryFn: () => getRecommendedSlots(payload),
        enabled: Boolean(payload && periodId),
        staleTime: FIVE_MINUTES,
        retry: false,
      };
    }),
  });

  // Periods asked to stay free can't hold a lesson, so no window goes there.
  const freePeriods = soft.requested_free_periods?.slots?.find((item) => item.day === day)?.slots ?? [];
  const isRequestedFree = (start, end) => freePeriods.some((slot) => sameTime(slot, start, end));

  const requests = requestsForDay(entry, day);
  const nameOf = Object.fromEntries(teachers.map((teacher) => [String(teacher.id), teacher.name]));

  const rows = teachers.map((teacher, index) => {
    const query = queries[index];
    const id = String(teacher.id);
    const own = requests.filter((request) => String(request.teacher_id) === id);
    const periods = (layout?.periods ?? []).map((period) => {
      const start = fromMinutes(period.start);
      const end = fromMinutes(period.end);
      const mine = own.find((request) => sameTime(request, start, end));
      const other = requests.find((request) => String(request.teacher_id) !== id && sameTime(request, start, end));
      return {
        ...period,
        startTime: start,
        endTime: end,
        request: mine,
        takenBy: other ? (nameOf[String(other.teacher_id)] ?? "another teacher") : null,
        safe: busyReasons(query.data?.data, period).length === 0 && !isRequestedFree(start, end),
      };
    });
    // A saved window stays visible even if it is no longer safe, so it can be removed.
    const shown = periods.filter((period) => period.safe || period.request);
    return { teacher, id, query, own, shown, unsafe: periods.filter((period) => period.request && !period.safe) };
  });

  const loading = teachersQuery.isLoading || rows.some((row) => row.query.isLoading);
  const visible = rows.filter((row) => row.query.isLoading || row.shown.length > 0);
  const total = allRequests(entry).filter((request) => request.teacher_id && picked.has(String(request.teacher_id))).length;

  const toggle = (row, period) => {
    if (period.request) {
      dispatch(removeRequestSlot({ constraint: config.key, day, slotId: period.request.id }));
    } else {
      dispatch(
        addRequestSlot({
          constraint: config.key,
          day,
          preset: { teacher_id: row.teacher.id, start_time: period.startTime, end_time: period.endTime },
        }),
      );
    }
  };

  return (
    <WizardStep
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel="Review time windows"
          nextDisabled={total === 0}
          hint="Pick at least one period"
        />
      }
    >
      {days.length === 0 ? (
        <EmptyState title="No days selected" text="Go back and choose the days these windows apply to." />
      ) : (
        <>
          <SegmentedTabs
            tabs={days.map((tabDay) => ({
              key: tabDay,
              label: dayShortLabel(tabDay),
              fullLabel: dayLabel(tabDay),
              count: requestsForDay(entry, tabDay).filter((request) => picked.has(String(request.teacher_id))).length,
            }))}
            activeKey={day}
            onChange={setActiveDay}
          />

          <TabPanel panelKey={day}>
            {!layout ? (
              <EmptyState icon="lucide:clock-alert" title={`No periods on ${dayLabel(day)} yet`} text="Set the operating hours and period length first." />
            ) : teachers.length === 0 && !teachersQuery.isLoading ? (
              <EmptyState
                icon="lucide:users"
                title="No teachers selected"
                action={
                  <Button variant="secondary" onClick={() => goToStep?.("TEACHER_REQUESTED_SLOT_TEACHERS")}>
                    Choose teachers
                  </Button>
                }
              />
            ) : !loading && visible.length === 0 ? (
              <EmptyState
                icon="lucide:calendar-x-2"
                title={`No selected teacher is free on ${dayLabel(day)}`}
                text="Every period is already taken for them. Try another day or other teachers."
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {visible.map((row) => (
                  <TeacherPeriods key={row.id} row={row} onToggle={(period) => toggle(row, period)} />
                ))}
              </div>
            )}
          </TabPanel>
        </>
      )}
    </WizardStep>
  );
}

function TeacherPeriods({ row, onToggle }) {
  const { teacher, query, own, shown, unsafe } = row;
  return (
    <section className="cw-request cw-tw" aria-label={teacher.name}>
      <header className="cw-tw__head">
        <span className="cw-tw__avatar" aria-hidden="true">
          {initials(teacher.name)}
        </span>
        <span className="cw-tw__name">{teacher.name}</span>
        {own.length > 0 && <span className="cw-tw__count">{own.length} picked</span>}
      </header>

      {query.isLoading ? (
        <ul className="cw-periods cw-periods--grid" aria-busy="true">
          {[0, 1, 2].map((key) => (
            <li key={key} className="cw-period cw-tw__skeleton" />
          ))}
        </ul>
      ) : (
        <>
          {query.error && <Note icon="lucide:circle-alert">Availability couldn't be checked, so every period is shown.</Note>}
          <ul className="cw-periods cw-periods--grid" aria-label={`Periods for ${teacher.name}`}>
            {shown.map((period) => {
              const blocked = Boolean(period.takenBy) && !period.request;
              return (
                <li key={period.start}>
                  <button
                    type="button"
                    aria-pressed={Boolean(period.request)}
                    disabled={blocked}
                    className={`cw-period cw-period--pick ${period.request ? "is-free" : ""} ${blocked ? "is-busy" : ""} ${period.request && !period.safe ? "is-stale" : ""}`}
                    onClick={() => onToggle(period)}
                  >
                    <span className="cw-period__text">
                      <span className="cw-period__range">{rangeLabel(period.startTime, period.endTime)}</span>
                      <span className="cw-period__length">
                        {period.request && !period.safe ? "No longer free" : blocked ? period.takenBy : spellDuration(period.end - period.start)}
                      </span>
                    </span>
                    {period.request && (
                      <span className="cw-period__check" aria-hidden="true">
                        <Check size={11} strokeWidth={3.5} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {unsafe.length > 0 && (
            <Note icon="lucide:triangle-alert">
              {teacher.name} is no longer free at {unsafe.length === 1 ? "one picked period" : `${unsafe.length} picked periods`}. Click {unsafe.length === 1 ? "it" : "them"} to remove.
            </Note>
          )}
        </>
      )}
    </section>
  );
}

export default TeacherWindowsStep;
