import { motion } from "framer-motion";
import { ArrowRight, CalendarPlus, CalendarRange, CircleAlert, CircleCheck, CircleDashed, SearchX, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import EmptyState from "../../../components/errors/EmptyState";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import QueryErrorState from "../../../components/errors/QueryErrorState";
import SearchInput from "../../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useDebounce } from "../../../hooks/common/useDebounce";
import { useGetExamCreationOptions } from "../../../hooks/exam/useGetExamCreationOptions";
import { resetCreateExamState, setCreateExamValue } from "../../../Slices/exam/examSlice";
import {
  describeOptionsError,
  filterSemesters,
  ISSUE_ACTIONS,
  suggestedExamType,
} from "../../../utils/exam/examCreation";
import { formatScheduleDate } from "../../../utils/feeSchedule/scheduleRules";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
const GROUPS = [
  { key: "recommended", title: "Recommended", hint: "The next semester of each academic year that still needs exams." },
  { key: "available", title: "Other semesters", hint: "You can create exams here too." },
  { key: "unavailable", title: "Not available", hint: "These can't take a new exam; each says why." },
];

const groupOf = (semester) => (semester.recommended ? "recommended" : semester.available ? "available" : "unavailable");

// Short names for the two exam components; any other type keeps its own name.
const COMPONENT_LABEL = { ca: "CA", exam: "Exam" };
const PERIOD_LABEL = { upcoming: "Upcoming", ongoing: "Ongoing", ended: "Ended" };

/** One exam component as an icon and a few words: "CA created", "Exam not created". */
function ExamStatus({ type }) {
  const Icon = type.created ? CircleCheck : CircleDashed;
  const label = COMPONENT_LABEL[type.type] ?? type.name;
  return (
    <span
      className="d-inline-flex align-items-center gap-1 text-nowrap"
      title={type.created ? `${type.name} already exists` : type.reasons?.[0] ?? `${type.name} can be created`}
    >
      <Icon size={13} className={type.created ? "text-fern-600" : "text-iron-400"} aria-hidden="true" />
      <span className={type.created ? "text-iron-700" : "text-iron-500"}>
        {label} {type.created ? tr("created") : tr("not created")}
      </span>
    </span>
  );
}

/** A button for an issue's action code, or nothing when it has none. */
export function IssueAction({ action, onAction }) {
  const target = ISSUE_ACTIONS[action];
  if (!target) return null;
  return (
    <button
      type="button"
      className="border-none bg-none p-0 d-inline-flex align-items-center gap-1 fw-semibold text-primary-600 font-size-xs"
      onClick={(event) => {
        event.stopPropagation();
        onAction(target.path);
      }}
    >
      {target.label} <ArrowRight size={12} />
    </button>
  );
}

/** Why something can't be used: what was found, then what to do next. */
export function IssueNote({ issue, onAction }) {
  if (!issue) return null;
  return (
    <div className="bg-old-lace-50 rounded-3 p-2 d-flex flex-row gap-2 font-size-xs">
      <CircleAlert size={14} className="flex-shrink-0 text-old-lace-700 mt-1" />
      <div className="d-flex flex-column gap-1">
        <span className="fw-semibold text-old-lace-700">{issue.title}</span>
        <span className="text-iron-700">{issue.message}</span>
        <span className="text-iron-700">
          <span className="fw-medium"><T>Next step:</T></span> {issue.next_step}
        </span>
        <IssueAction action={issue.action} onAction={onAction} />
      </div>
    </div>
  );
}

/**
 * One semester, as three quiet bands: who it is for (name, specialty, level,
 * year), when it runs, and which exam components exist. Available and
 * unavailable semesters share the layout; only the status line differs.
 * An unavailable semester is not a control: it says why in one line and
 * offers the API's next action, if any.
 */
function SemesterCard({ semester, selected, onSelect, onAction }) {
  const year = semester.academic_year ?? {};
  const disabled = !semester.available;
  const issue = disabled ? semester.issue : null;
  const complete = issue?.code === "all_created";
  const types = semester.exam_types ?? [];
  const select = () => !disabled && onSelect(semester);

  return (
    <motion.div
      role={disabled ? undefined : "button"}
      tabIndex={disabled ? undefined : 0}
      aria-pressed={disabled ? undefined : selected}
      aria-disabled={disabled || undefined}
      data-unavailable={disabled || undefined}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      onClick={select}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          select();
        }
      }}
      className={`d-flex flex-row gap-2 p-2 border rounded-3 transition-all duration-200 ${
        disabled
          ? ""
          : selected
            ? "border-primary-300 bg-primary-50 pointer-cursor focus-ring-primary"
            : "pointer-cursor hover-bg-iron-50 hover-border-iron-300 focus-ring-primary"
      }`}
    >
      <div
        className={`d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 ${
          disabled ? "bg-iron-100 text-iron-500" : "primary-background-50 color-primary"
        }`}
        style={{ height: "2.25rem", width: "2.25rem" }}
        aria-hidden="true"
      >
        <CalendarRange size={16} />
      </div>

      <div className="d-flex flex-column flex-grow-1 gap-2" style={{ minWidth: 0 }}>
        {/* Identity */}
        <div className="d-flex flex-row align-items-start justify-content-between gap-2">
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className={`fw-semibold ${selected ? "color-primary" : ""}`}>{semester.name}</span>
            <span className="font-size-xs text-iron-500 text-truncate" title={[year.specialty, year.level, year.name].filter(Boolean).join(" · ")}>
              {[year.specialty, year.level, year.name].filter(Boolean).join(" · ") || "-"}
            </span>
          </div>
          {selected ? (
            <CircleCheck size={16} className="color-primary flex-shrink-0 mt-1" aria-hidden="true" />
          ) : complete ? (
            <span className="font-size-xs fw-medium rounded-pill bg-fern-50 text-fern-700 text-nowrap flex-shrink-0" style={{ paddingInline: "0.375rem" }}>
              <T>Complete</T>
            </span>
          ) : semester.recommended ? (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-600 text-nowrap border rounded-pill flex-shrink-0" style={{ paddingInline: "0.375rem" }}>
              <Sparkles size={11} className="color-primary" aria-hidden="true" /> <T>Recommended</T>
            </span>
          ) : null}
        </div>

        {/* Dates and exam components, under one hairline */}
        <div className="d-flex flex-column gap-1 border-top pt-2 font-size-xs">
          <span className="d-flex flex-row align-items-baseline flex-wrap column-gap-2">
            <span className="fw-medium tabular-nums">
              {formatScheduleDate(semester.start_date)} – {formatScheduleDate(semester.end_date)}
            </span>
            {PERIOD_LABEL[semester.status] && <span className="text-iron-500">{tr(PERIOD_LABEL[semester.status])}</span>}
          </span>
          {types.length > 0 && (
            <span className="d-flex flex-row flex-wrap column-gap-3 row-gap-1">
              {types.map((type) => (
                <ExamStatus key={type.id} type={type} />
              ))}
            </span>
          )}
        </div>

        {/* Why it can't be picked, in one line, with the next action */}
        {issue && (
          <div className="d-flex flex-row align-items-baseline flex-wrap column-gap-2 font-size-xs">
            <span className={complete ? "text-iron-500" : "text-old-lace-700"} title={issue.message}>
              {complete ? completeText(types) : issue.title}
            </span>
            <IssueAction action={issue.action} onAction={onAction} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** "Both exam components already exist", in the fewest words for the count. */
const completeText = (types) =>
  types.length === 2
    ? tr("Both exam components already exist.")
    : types.length === 1
      ? tr("This exam already exists.")
      : tr("All exam components already exist.");

/**
 * The semesters at a glance, in two short lines instead of a panel:
 *   [calendar] 8 semesters                       View exams →
 *   [check]    3 available · 5 fully created · 1 unavailable
 * Counts come from each semester's own `available` and `issue.code`, so a
 * semester blocked for another reason (no students, ended) is never counted
 * as fully created.
 */
function AvailabilitySummary({ semesters, onAction }) {
  const total = semesters.length;
  const available = semesters.filter((semester) => semester.available).length;
  const complete = semesters.filter((semester) => !semester.available && semester.issue?.code === "all_created").length;
  const other = total - available - complete;
  const anyCreated = semesters.some((semester) => (semester.exam_types ?? []).some((type) => type.created));
  const AvailableIcon = available > 0 ? CircleCheck : CircleDashed;

  return (
    <div className="d-flex flex-column font-size-xs" style={{ rowGap: "0.125rem" }}>
      <div className="d-flex flex-row align-items-center gap-2">
        <CalendarRange size={13} className="text-iron-500 flex-shrink-0" aria-hidden="true" />
        <span className="fw-medium">
          {total} {total === 1 ? tr("semester") : tr("semesters")}
        </span>
        {anyCreated && (
          <span className="ms-auto">
            <IssueAction action="view_exams" onAction={onAction} />
          </span>
        )}
      </div>
      <div className="d-flex flex-row align-items-center gap-2">
        <AvailableIcon size={13} className={`flex-shrink-0 ${available > 0 ? "text-fern-600" : "text-iron-400"}`} aria-hidden="true" />
        <span className="d-flex flex-row flex-wrap align-items-baseline">
          <span className={`fw-semibold ${available > 0 ? "text-fern-700" : "text-iron-600"}`}>
            {available} {tr("available")}
          </span>
          {complete > 0 && (
            <span className="text-iron-500">
              <span aria-hidden="true">&nbsp;·&nbsp;</span>
              {complete} {tr("fully created")}
            </span>
          )}
          {other > 0 && (
            <span className="text-iron-500">
              <span aria-hidden="true">&nbsp;·&nbsp;</span>
              {other} {tr("unavailable")}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

function SelectSchoolSemester({ handleClose, nextStep, stepBar }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const moduleState = useSelector((state) => state.exam.createExam);
  const { data, isLoading, error, refetch, isFetching } = useGetExamCreationOptions();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [stepError, setStepError] = useState(null);

  const semesters = Array.isArray(data?.data?.semesters) ? data.data.semesters : [];
  const summary = data?.data?.summary;
  const visible = useMemo(() => filterSemesters(semesters, debouncedQuery), [semesters, debouncedQuery]);
  const selectedId = moduleState?.schoolSemester?.id;

  const close = () => {
    dispatch(resetCreateExamState());
    handleClose();
  };
  const goTo = (path) => {
    close();
    navigate(path);
  };
  const goToSemesters = () => goTo("/semesters");

  const handleSelect = (semester) => {
    setStepError(null);
    dispatch(setCreateExamValue({ value: semester, field: "schoolSemester" }));
    // Start the next step on the recommended exam type.
    dispatch(setCreateExamValue({ value: suggestedExamType(semester), field: "examType" }));
  };

  const handleNext = () => {
    const current = semesters.find((semester) => semester.id === selectedId);
    if (!current?.available) {
      setStepError({
        title: "No semester selected.",
        messages: ["Pick the semester the exam is for to continue."],
      });
      return;
    }
    // Keep the freshest copy of the selected semester.
    dispatch(setCreateExamValue({ value: current, field: "schoolSemester" }));
    nextStep();
  };

  const renderList = () => {
    if (isLoading) {
      return [...Array(4)].map((_, index) => <RectangleSkeleton key={index} height="9rem" width="100%" />);
    }
    if (error) {
      const known = describeOptionsError(error);
      return (
        <QueryErrorState
          error={error}
          fallbackTitle="Couldn't load the semesters"
          title={known?.title}
          description={known?.description}
          onRetry={refetch}
          isRetrying={isFetching}
          height="60dvh"
        />
      );
    }
    if (semesters.length === 0) {
      return (
        <EmptyState
          mascot="sad"
          title={tr("No school semesters yet")}
          description={
            summary?.findings?.[0]
              ? `${summary.findings[0].text} ${summary.findings[0].next_step}`
              : "Exams are created for a school semester, which also sets the academic year. Create the semesters of your academic years first."
          }
          height="60dvh"
          mascotHeight="7rem"
          actions={
            summary?.findings?.[0]?.action === "create_academic_year" ? (
              <Button icon={CalendarPlus} onClick={() => goTo("/academic-year")}><T>Create an academic year</T></Button>
            ) : (
              <Button icon={CalendarPlus} onClick={goToSemesters}><T>Create semesters</T></Button>
            )
          }
        />
      );
    }
    if (visible.length === 0) {
      return (
        <EmptyState
          mascot="notFound"
          title={tr("No matching semesters")}
          description={`Nothing matches "${debouncedQuery}".`}
          height="40dvh"
          mascotHeight="6rem"
          actions={<Button variant="secondary" icon={SearchX} onClick={() => setQuery("")}><T>Clear search</T></Button>}
        />
      );
    }
    return GROUPS.map((group) => {
      const items = visible.filter((semester) => groupOf(semester) === group.key);
      if (items.length === 0) return null;
      return (
        <div key={group.key} className="d-flex flex-column gap-2">
          <div className="d-flex flex-column">
            <span className="fw-medium">
              {group.title} <span className="text-iron-400 fw-normal">({items.length})</span>
            </span>
            <span className="font-size-xs text-iron-400">{group.hint}</span>
          </div>
          {items.map((semester) => (
            <SemesterCard key={semester.id} semester={semester} selected={semester.id === selectedId} onSelect={handleSelect} onAction={goTo} />
          ))}
        </div>
      );
    });
  };

  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <span className="fw-medium"><T>Create Exam</T></span>
        <CloseButton aria-label={tr("Close drawer")} onClick={close} />
      </div>
      {stepBar}
      <div className="drawer-content px-2 font-size-sm pt-2 pb-5">
        <FormErrorBanner error={stepError} onDismiss={() => setStepError(null)} />
        <div className="d-flex flex-column gap-3">
          {/* Heading, summary and search read as one compact block above the list. */}
          <div className="d-flex flex-column gap-2">
            <div className="d-flex flex-column">
              <span className="fw-semibold"><T>Which semester is the exam for?</T></span>
              <span className="font-size-xs text-iron-400">
                <T>Exam dates must fall within the semester dates.</T>
              </span>
            </div>
            {!isLoading && !error && semesters.length > 0 && <AvailabilitySummary semesters={semesters} onAction={goTo} />}
            <div className="d-flex flex-row align-items-center gap-2">
              <div className="flex-grow-1">
                <SearchInput
                  placeholder={tr("Search semester, specialty, level or year...")}
                  value={query}
                  onChange={setQuery}
                  disabled={isLoading || !!error || semesters.length === 0}
                />
              </div>
              {!isLoading && !error && semesters.length > 0 && (
                <small className="text-iron-400 text-nowrap">
                  {visible.length} of {semesters.length}
                </small>
              )}
            </div>
          </div>
          {renderList()}
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-end p-2">
            <Button onClick={handleNext} disabled={isLoading || !!error || !selectedId}>
              <T>Next</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default SelectSchoolSemester;
