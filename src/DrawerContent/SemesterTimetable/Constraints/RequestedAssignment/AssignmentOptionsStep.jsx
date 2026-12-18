import { useQuery } from "@tanstack/react-query";
import { Check, DoorOpen, User } from "lucide-react";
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

const config = REQUEST_CONSTRAINTS.requested_assignments;
const FIVE_MINUTES = 5 * 60 * 1000;
const PREVIEW = 8;

// Other requests that already claim a period of the class.
const OTHER_REQUESTS = [
  { key: "requested_free_periods", label: "Requested free period" },
  { key: "course_requested_time_slots", label: "Course time slot requested" },
  { key: "teacher_requested_time_windows", label: "Teacher time window requested" },
  { key: "hall_requested_time_windows", label: "Hall time window requested" },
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
    content = <EmptyState icon="lucide:clock-alert" title={`No periods on ${dayLabel(day)} yet`} text="Set the operating hours and period length first." />;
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
        title={options.error?.response?.data?.errors?.title ?? "Lessons couldn't be loaded"}
        text={options.error?.response?.data?.errors?.description ?? "Check your connection and try again."}
      />
    );
  } else if (listed.length === 0) {
    content = searching ? (
      <EmptyState icon="lucide:search-x" title="No matching lesson" text={`Nothing on ${dayLabel(day)} matches "${query}". Try a course, teacher or hall.`} />
    ) : (
      <EmptyState icon="lucide:calendar-x-2" title={`No lesson can be placed on ${dayLabel(day)}`} text={data?.summary?.message} />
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
                    option={{ course: { name: period.picked.course_name ?? "Requested lesson" }, teacher: { name: period.picked.teacher_name }, hall: { name: period.picked.hall_name } }}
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
        <WizardFooter onBack={previousStep} onNext={nextStep} nextLabel={`Review ${config.noun.many}`} nextDisabled={total === 0} hint="Pick at least one lesson" />
      }
    >
      {days.length === 0 ? (
        <EmptyState title="No days selected" text="Go back and choose the days these assignments apply to." />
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
              placeholder="Search by course, teacher or hall"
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
                  {closed.length === 1 ? "1 period isn't" : `${closed.length} periods aren't`} offered:{" "}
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

// One hue per course, the same in every period, so a course is found by colour.
const COURSE_TONES = ["#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e", "#14b8a6", "#6366f1", "#ec4899"];
const toneOf = (id) => {
  const text = String(id ?? "");
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  return COURSE_TONES[hash % COURSE_TONES.length];
};

function OptionCard({ option, picked = false, blocked = false, stale = false, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={picked}
      disabled={blocked}
      className={`cw-ao ${picked ? "is-picked" : ""} ${blocked ? "is-blocked" : ""} ${stale ? "is-stale" : ""}`}
      style={{ "--ao-tone": toneOf(option.course?.id ?? option.course?.name) }}
      title={option.course?.name}
      onClick={onClick}
    >
      <span className="cw-ao__top">
        <span className="cw-ao__code">{option.course?.code ?? "Course"}</span>
        {picked && (
          <span className="cw-period__check" aria-hidden="true">
            <Check size={11} strokeWidth={3.5} />
          </span>
        )}
      </span>
      <span className="cw-ao__name">{option.course?.name}</span>
      <span className="cw-ao__meta">
        <User size={12} aria-hidden="true" />
        <span className="text-truncate">{option.teacher?.name}</span>
      </span>
      <span className="cw-ao__meta">
        <DoorOpen size={12} aria-hidden="true" />
        <span className="text-truncate">{option.hall?.name}</span>
        {option.hall?.capacity ? <span className="cw-ao__seats">{option.hall.capacity} seats</span> : null}
      </span>
      {stale && <span className="cw-ao__stale">No longer free · click to remove</span>}
    </button>
  );
}

export default AssignmentOptionsStep;
