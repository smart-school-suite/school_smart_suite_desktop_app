import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SearchInput from "../../../../components/FormComponents/InputComponents/SearchInput";
import { EmptyState, Note, SegmentedTabs, TabPanel, WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { useDebounce } from "../../../../hooks/common/useDebounce";
import { getAssignmentOptions } from "../../../../services/semesterTimetableHelpers";
import { addRequestSlot, removeRequestSlot } from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLayoutFor } from "../../../../utils/semesterTimetable/periodEstimates";
import { allRequests, REQUEST_CONSTRAINTS, requestEntryOf, requestsForDay, timeOf } from "../../../../utils/semesterTimetable/requestedSlots";
import { dayLabel, dayShortLabel, formatTime, sortDays } from "../../../../utils/semesterTimetable/timeUtils";
import { availabilityPayload, usePeriodDurationId } from "../RequestedSlots/availability";
import T, { tr } from "../../../../i18n/T";
import { translateServer } from "../../../../i18n/serverText";

const config = REQUEST_CONSTRAINTS.requested_assignments;
const FIVE_MINUTES = 5 * 60 * 1000;
const PREVIEW = 8;

// Other requests that already claim a period of the class.
const OTHER_REQUESTS = [
  { key: "requested_free_periods", get label() { return tr("Requested free period"); } },
  { key: "course_requested_time_slots", get label() { return tr("Course time slot requested"); } },
  { key: "teacher_requested_time_windows", get label() { return tr("Teacher time window requested"); } },
  { key: "hall_requested_time_windows", get label() { return tr("Hall time window requested"); } },
];

const sameTime = (request, start, end) => timeOf(request.start_time) === start && timeOf(request.end_time) === end;
const optionIdOf = (request) => `${request.course_id}:${request.teacher_id}:${request.hall_id}`;
const rangeLabel = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;

// Every word of the query must appear in the course, its code, the teacher, the hall or its types.
const matches = (option, query) => {
  const terms = (query ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = [option.course?.name, option.course?.code, option.teacher?.name, option.hall?.name, ...(option.hall?.types ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return terms.every((term) => text.includes(term));
};

/**
 * Requested assignments, day by day. For the day's periods the API returns
 * ready-made lessons: a course of the class, one of its teachers and a hall
 * the class can use, all free then. Picking one requests that exact lesson;
 * the class has one lesson per period, so the period's other lessons are then
 * off. A period another request already claims (a free period, a course time
 * slot, a teacher or hall window) can't take an assignment.
 */
function AssignmentOptionsStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { soft_constraints: soft, hard_constraints: hard, schoolSemester } = useSelector((state) => state.semesterTimetable);
  const entry = requestEntryOf(soft, config.key);
  const days = sortDays(entry.days);
  const [activeDay, setActiveDay] = useState(days[0] ?? "");
  const day = days.includes(activeDay) ? activeDay : (days[0] ?? "");
  const layout = dayLayoutFor(hard, day);
  const periodId = usePeriodDurationId(hard, day);
  const [search, setSearch] = useState("");
  const query = useDebounce(search, 200);
  const [expanded, setExpanded] = useState({});

  const payload = layout && schoolSemester?.id ? availabilityPayload({ day, layout, hard, periodId, schoolSemesterId: schoolSemester.id }) : null;
  const options = useQuery({
    queryKey: ["semester-timetable-assignment-options", payload],
    queryFn: () => getAssignmentOptions(payload),
    enabled: Boolean(payload && periodId),
    staleTime: FIVE_MINUTES,
    retry: false,
  });
  const data = options.data?.data;

  const requests = requestsForDay(entry, day);
  const claimedBy = (start, end) =>
    OTHER_REQUESTS.find(({ key }) => (soft[key]?.slots?.find((item) => item.day === day)?.slots ?? []).some((slot) => sameTime(slot, start, end)))?.label ?? null;

  const periods = useMemo(
    () =>
      (data?.periods ?? []).map((period) => {
        const picked = requests.find((request) => sameTime(request, period.start_time, period.end_time));
        const pickedOption = picked && period.options.find((option) => option.id === optionIdOf(picked));
        return {
          ...period,
          picked,
          // A saved assignment that is no longer offered stays visible so it can be removed.
          stale: Boolean(picked && !pickedOption),
          claimedBy: claimedBy(period.start_time, period.end_time),
          // The picked lesson stays visible whatever the search, so it can be changed.
          shown: period.options.filter((option) => option === pickedOption || matches(option, query)),
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, requests, query, soft],
  );

  const total = allRequests(entry).length;
  const searching = query.trim() !== "";
  const listed = periods.filter((period) => period.picked || (!period.claimedBy && period.shown.length > 0));

  const toggle = (period, option) => {
    if (period.picked) {
      dispatch(removeRequestSlot({ constraint: config.key, day, slotId: period.picked.id }));
      if (optionIdOf(period.picked) === option?.id) return;
    }
    if (!option) return;
    dispatch(
      addRequestSlot({
        constraint: config.key,
        day,
        preset: {
          course_id: option.course.id,
          teacher_id: option.teacher.id,
          hall_id: option.hall.id,
          start_time: period.start_time,
          end_time: period.end_time,
          // Names for the review; only the ids are sent to generation.
          course_name: option.course.name,
          teacher_name: option.teacher.name,
          hall_name: option.hall.name,
        },
      }),
    );
  };

  let content;
  if (!layout) {
    content = <EmptyState icon="lucide:clock-alert" title={tr("No periods on {{dayLabel}} yet", { dayLabel: dayLabel(day) })} text={tr("Set the operating hours and period length first.")} />;
  } else if (options.isLoading) {
    content = (
      <div className="cw-ao__list" aria-busy="true">
        {[0, 1].map((key) => (
          <div key={key} className="cw-ao__grid">
            {[0, 1, 2].map((item) => (
              <span key={item} className="cw-period cw-tw__skeleton" />
            ))}
          </div>
        ))}
      </div>
    );
  } else if (options.error) {
    content = (
      <EmptyState
        icon="lucide:circle-alert"
        title={translateServer(options.error?.response?.data?.errors?.title) ?? tr("Lessons couldn't be loaded")}
        text={translateServer(options.error?.response?.data?.errors?.description) ?? tr("Check your connection and try again.")}
      />
    );
  } else if (listed.length === 0) {
    content = searching ? (
      <EmptyState icon="lucide:search-x" title={tr("No matching lesson")} text={tr("Nothing on {{dayLabel}} matches \"{{query}}\". Try a course, teacher or hall.", { dayLabel: dayLabel(day), query })} />
    ) : (
      <EmptyState icon="lucide:calendar-x-2" title={tr("No lesson can be placed on {{dayLabel}}", { dayLabel: dayLabel(day) })} text={data?.summary?.message} />
    );
  } else {
    content = (
      <div className="cw-ao__list">
        {listed.map((period) => {
          const open = expanded[period.start_time] || searching;
          const shown = open ? period.shown : period.shown.slice(0, PREVIEW);
          return (
            <section key={period.start_time} className="cw-ao__period" aria-label={rangeLabel(period.start_time, period.end_time)}>
              <header className="cw-ao__head">
                <span className="cw-ao__time">{rangeLabel(period.start_time, period.end_time)}</span>
                <span className="cw-tw__count">
                  {period.picked ? "1 picked" : `${period.options.length} ${period.options.length === 1 ? "lesson" : "lessons"}`}
                </span>
              </header>
              {period.stale && (
                <div className="cw-ao__grid">
                  <OptionCard
                    option={{ course: { name: period.picked.course_name ?? tr("Requested lesson") }, teacher: { name: period.picked.teacher_name }, hall: { name: period.picked.hall_name } }}
                    picked
                    stale
                    onClick={() => toggle(period, null)}
                  />
                </div>
              )}
              <div className="cw-ao__grid">
                {shown.map((option) => {
                  const picked = period.picked && optionIdOf(period.picked) === option.id;
                  return (
                    <OptionCard
                      key={option.id}
                      option={option}
                      picked={picked}
                      blocked={Boolean(period.picked) && !picked}
                      onClick={() => toggle(period, option)}
                    />
                  );
                })}
              </div>
              {!open && period.shown.length > PREVIEW && (
                <button type="button" className="cw-ao__more" onClick={() => setExpanded((current) => ({ ...current, [period.start_time]: true }))}>
                  Show {period.shown.length - PREVIEW} more
                </button>
              )}
            </section>
          );
        })}
      </div>
    );
  }

  const closed = periods.filter((period) => !period.picked && (period.claimedBy || period.options.length === 0));

  return (
    <WizardStep
      footer={
        <WizardFooter onBack={previousStep} onNext={nextStep} nextLabel={`Review ${config.noun.many}`} nextDisabled={total === 0} hint={tr("Pick at least one lesson")} />
      }
    >
      {days.length === 0 ? (
        <EmptyState title={tr("No days selected")} text={tr("Go back and choose the days these assignments apply to.")} />
      ) : (
        <>
          <SegmentedTabs
            tabs={days.map((tabDay) => ({
              key: tabDay,
              label: dayShortLabel(tabDay),
              fullLabel: dayLabel(tabDay),
              count: requestsForDay(entry, tabDay).length,
            }))}
            activeKey={day}
            onChange={setActiveDay}
          />
          <div className="cw-ao__search">
            <SearchInput
              placeholder={tr("Search by course, teacher or hall")}
              value={search}
              onChange={(value) => setSearch(value ?? "")}
              enableShortcut={false}
              disabled={!data}
            />
          </div>
          <TabPanel panelKey={day}>
            <div className="d-flex flex-column gap-3">
              {content}
              {!options.isLoading && closed.length > 0 && (
                <Note icon="lucide:info">
                  {closed.length === 1 ? "1 period isn't" : tr("{{closedCount}} periods aren't", { closedCount: closed.length })} offered:{" "}
                  {closed
                    .map((period) => `${rangeLabel(period.start_time, period.end_time)} (${period.claimedBy ?? period.reasons?.[0] ?? "nothing is free"})`)
                    .join(", ")}
                  .
                </Note>
              )}
            </div>
          </TabPanel>
        </>
      )}
    </WizardStep>
  );
}

/**
 * One ready-made lesson. Read top to bottom in order of importance: the
 * course, who teaches it, where. No borders or icons: the fill marks the
 * card, and the round marker on the right works like a radio button, since
 * a period takes one lesson.
 */
function OptionCard({ option, picked = false, blocked = false, stale = false, onClick }) {
  const where = [option.hall?.name, option.hall?.capacity ? `${option.hall.capacity} seats` : null].filter(Boolean).join(" · ");
  return (
    <button
      type="button"
      aria-pressed={picked}
      disabled={blocked}
      className={`cw-ao ${picked ? "is-picked" : ""} ${blocked ? "is-blocked" : ""} ${stale ? "is-stale" : ""}`}
      title={[option.course?.name, option.course?.code].filter(Boolean).join(" · ")}
      onClick={onClick}
    >
      <span className="cw-ao__top">
        <span className="cw-ao__name">{option.course?.name}</span>
        <span className="cw-ao__mark" aria-hidden="true">
          {picked && <Check size={10} strokeWidth={3.5} />}
        </span>
      </span>
      {/* Who and where, grouped apart from the course and kept at the bottom. */}
      <span className="cw-ao__details">
        <span className="cw-ao__teacher text-truncate">{option.teacher?.name}</span>
        <span className="cw-ao__where">
          <span className="text-truncate">{where}</span>
          {option.course?.code && <span className="cw-ao__code">{option.course.code}</span>}
        </span>
      </span>
      {stale && <span className="cw-ao__stale"><T>No longer free · click to remove</T></span>}
    </button>
  );
}

export default AssignmentOptionsStep;
