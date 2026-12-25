import { useQueries } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../../../components/Buttons/Button";
import { EmptyState, Note, SegmentedTabs, TabPanel, WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { getRecommendedSlots } from "../../../../services/semesterTimetableHelpers";
import { addRequestSlot, removeRequestSlot } from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLayoutFor } from "../../../../utils/semesterTimetable/periodEstimates";
import { allRequests, requestEntryOf, requestsForDay, timeOf } from "../../../../utils/semesterTimetable/requestedSlots";
import { dayLabel, dayShortLabel, formatTime, fromMinutes, sortDays } from "../../../../utils/semesterTimetable/timeUtils";
import { availabilityPayload, busyReasons, usePeriodDurationId } from "./availability";
import T, { tr } from "../../../../i18n/T";

/**
 * Requests picked day by day and subject by subject (a teacher or a course).
 * Each picked subject gets the day's periods (laid out exactly as generation
 * lays them out) minus the ones the recommender marks unavailable (teacher
 * busy, no hall of the specialty free, the class already taken) and the
 * requested free periods: only safe periods are offered. A subject with no
 * safe period that day is left out. Picking a period saves a request for that
 * subject; picking it again removes it.
 *
 *   <SafePeriodsStep config field="course_id" subjects={[{ id, name, caption, initials }]}
 *     subjectsLoading noun={{ one, many }} chooseStep chooseLabel ... />
 */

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

export function SafePeriodsStep({ config, field, subjects, subjectsLoading, noun, chooseStep, chooseLabel, nextStep, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { soft_constraints: soft, hard_constraints: hard, schoolSemester } = useSelector((state) => state.semesterTimetable);
  const entry = requestEntryOf(soft, config.key);
  const days = sortDays(entry.days);
  const [activeDay, setActiveDay] = useState(days[0] ?? "");
  const day = days.includes(activeDay) ? activeDay : (days[0] ?? "");
  const layout = dayLayoutFor(hard, day);
  const periodId = usePeriodDurationId(hard, day);

  // Only the subjects picked in the previous step (the wrapper passes them in list order).
  const picked = useMemo(() => new Set(subjects.map((subject) => String(subject.id))), [subjects]);

  // One availability check per subject for this day.
  const queries = useQueries({
    queries: subjects.map((subject) => {
      const payload = layout
        ? availabilityPayload({ day, layout, hard, periodId, schoolSemesterId: schoolSemester?.id, [field]: subject.id })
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

  // Periods asked to stay free can't hold a lesson, so no request goes there.
  const freePeriods = soft.requested_free_periods?.slots?.find((item) => item.day === day)?.slots ?? [];
  const isRequestedFree = (start, end) => freePeriods.some((slot) => sameTime(slot, start, end));

  const requests = requestsForDay(entry, day);
  const nameOf = Object.fromEntries(subjects.map((subject) => [String(subject.id), subject.name]));

  const rows = subjects.map((subject, index) => {
    const query = queries[index];
    const id = String(subject.id);
    const own = requests.filter((request) => String(request[field]) === id);
    const periods = (layout?.periods ?? []).map((period) => {
      const start = fromMinutes(period.start);
      const end = fromMinutes(period.end);
      const mine = own.find((request) => sameTime(request, start, end));
      const other = requests.find((request) => String(request[field]) !== id && sameTime(request, start, end));
      return {
        ...period,
        startTime: start,
        endTime: end,
        request: mine,
        takenBy: other ? (nameOf[String(other[field])] ?? `another ${noun.one}`) : null,
        safe: busyReasons(query.data?.data, period).length === 0 && !isRequestedFree(start, end),
      };
    });
    // A saved request stays visible even if it is no longer safe, so it can be removed.
    const shown = periods.filter((period) => period.safe || period.request);
    return { subject, id, query, own, shown, unsafe: periods.filter((period) => period.request && !period.safe) };
  });

  const loading = subjectsLoading || rows.some((row) => row.query.isLoading);
  const visible = rows.filter((row) => row.query.isLoading || row.shown.length > 0);
  const total = allRequests(entry).filter((request) => request[field] && picked.has(String(request[field]))).length;

  const toggle = (row, period) => {
    if (period.request) {
      dispatch(removeRequestSlot({ constraint: config.key, day, slotId: period.request.id }));
    } else {
      dispatch(
        addRequestSlot({
          constraint: config.key,
          day,
          preset: { [field]: row.subject.id, start_time: period.startTime, end_time: period.endTime },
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
          nextLabel={`Review ${config.noun.many}`}
          nextDisabled={total === 0}
          hint={tr("Pick at least one period")}
        />
      }
    >
      {days.length === 0 ? (
        <EmptyState title={tr("No days selected")} text={tr("Go back and choose the days these {{many}} apply to.", { many: config.noun.many })} />
      ) : (
        <>
          <SegmentedTabs
            tabs={days.map((tabDay) => ({
              key: tabDay,
              label: dayShortLabel(tabDay),
              fullLabel: dayLabel(tabDay),
              count: requestsForDay(entry, tabDay).filter((request) => picked.has(String(request[field]))).length,
            }))}
            activeKey={day}
            onChange={setActiveDay}
          />

          <TabPanel panelKey={day}>
            {!layout ? (
              <EmptyState icon="lucide:clock-alert" title={tr("No periods on {{dayLabel}} yet", { dayLabel: dayLabel(day) })} text={tr("Set the operating hours and period length first.")} />
            ) : subjects.length === 0 && !subjectsLoading ? (
              <EmptyState
                icon="lucide:list-checks"
                title={tr("No {{many}} selected", { many: noun.many })}
                action={
                  <Button variant="secondary" onClick={() => goToStep?.(chooseStep)}>
                    {chooseLabel}
                  </Button>
                }
              />
            ) : !loading && visible.length === 0 ? (
              <EmptyState
                icon="lucide:calendar-x-2"
                title={tr("No selected {{one}} has a free period on {{dayLabel}}", { one: noun.one, dayLabel: dayLabel(day) })}
                text={tr("Every period is already taken for them. Try another day or other {{many}}.", { many: noun.many })}
              />
            ) : (
              <div className="d-flex flex-column gap-3">
                {visible.map((row) => (
                  <SubjectPeriods key={row.id} row={row} onToggle={(period) => toggle(row, period)} />
                ))}
              </div>
            )}
          </TabPanel>
        </>
      )}
    </WizardStep>
  );
}

function SubjectPeriods({ row, onToggle }) {
  const { subject, query, own, shown, unsafe } = row;
  return (
    <section className="cw-request cw-tw" aria-label={subject.name}>
      <header className="cw-tw__head">
        <span className="cw-tw__avatar" aria-hidden="true">
          {subject.initials ?? initials(subject.name)}
        </span>
        <span className="cw-tw__title">
          <span className="cw-tw__name">{subject.name}</span>
          {subject.caption && <span className="cw-tw__caption">{subject.caption}</span>}
        </span>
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
          {query.error && <Note icon="lucide:circle-alert"><T>Availability couldn't be checked, so every period is shown.</T></Note>}
          <ul className="cw-periods cw-periods--grid" aria-label={tr("Periods for {{name}}", { name: subject.name })}>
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
                        {period.request && !period.safe ? tr("No longer free") : blocked ? period.takenBy : spellDuration(period.end - period.start)}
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
              {unsafe.length === 1 ? tr("One picked period is") : tr("{{unsafeCount}} picked periods are", { unsafeCount: unsafe.length })} no longer free for {subject.name}. Click {unsafe.length === 1 ? "it" : "them"} to remove.
            </Note>
          )}
        </>
      )}
    </section>
  );
}

export default SafePeriodsStep;
